// Bộ giải cao độ lớp Z và kiểm tra chống va chạm 3D thực tế
// Tự động tách lớp, cắt ngắn trục đồng tâm và tính độ dài chốt khớp khít từng chi tiết

import { tach_tham_chieu } from '../cokhi/bo_giai_dong_hoc';
import {
  tinh_ban_kinh_chia_banh_rang,
  type ChiTietCoKhi,
  type DuAnCoKhi,
} from '../cokhi/kieu_du_lieu';

export interface ViTriTangZ {
  id: string;
  // Cao độ đáy và đỉnh của chi tiết theo mm (tính từ mặt bảng Z = 0)
  z_day_mm: number;
  z_dinh_mm: number;
  // Dành riêng cho truc_tron: chiều dài trục dừng khít mặt chi tiết ngoài cùng gắn đồng tâm
  chieu_dai_truc_mm?: number;
  // Dành riêng cho tay_quay: có thanh truyền gắn vào chốt hay không
  co_thanh_noi_gan_chot?: boolean;
  // Nếu có thanh truyền gắn vào chốt, đỉnh của thanh đó là bao nhiêu mm để chốt kết thúc khít
  z_dinh_chot_mm?: number;
  // Danh sách các cổng chốt đang thực sự có mối nối (ví dụ 'chot', 'chot_doi')
  cong_chot_dang_dung?: string[];
}

export interface KetQuaTangZ {
  chi_tiet: Record<string, ViTriTangZ>;
  so_va_cham_da_xu_ly: number;
  so_cap_va_cham_con_lai: string[];
  // Cao độ Z lớn nhất của toàn bộ cơ cấu để đặt đường quỹ đạo phía trước rõ ràng
  z_mat_truoc_mm: number;
}

const KHE_HO_MM = 2.6; // Khe hở vòng đệm giữa hai lớp chuyển động sát nhau
const KHE_HO_BANG_MM = 2.0; // Khoảng hở từ mặt bảng đến lớp chuyển động đầu tiên

// Ước lượng bán kính vùng quét tròn 2D bảo thủ khi chi tiết quay trọn vòng
export function tinh_ban_kinh_quet_2d(ct: ChiTietCoKhi): number {
  const ts = ct.thong_so;
  switch (ct.loai) {
    case 'truc_tron':
      return (ts.duong_kinh ?? 16) * 0.55;
    case 'tay_quay':
      return (ts.chieu_dai ?? 55) + 10;
    case 'thanh_noi':
      return (ts.chieu_dai ?? 120) * 0.6 + 10;
    case 'don_bay':
      return Math.max(ts.chieu_dai ?? 100, ts.chieu_dai_nhanh ?? 56) * 0.62 + 10;
    case 'banh_rang_tru':
    case 'banh_rang_khuyet':
    case 'banh_rang_ellip':
    case 'banh_xich':
    case 'cap_banh_rang_cheo':
      return tinh_ban_kinh_chia_banh_rang(ct) + (ts.mo_dun ?? 4) * 1.4;
    case 'banh_rang_trong':
      return tinh_ban_kinh_chia_banh_rang(ct) + (ts.be_day_vanh ?? 12);
    case 'bo_hanh_tinh':
      return tinh_ban_kinh_chia_banh_rang(ct) + 10;
    case 'banh_rang_con':
    case 'truc_vit_banh_vit':
      return tinh_ban_kinh_chia_banh_rang(ct) + 16;
    case 'thanh_rang':
      return (ts.chieu_dai_rang ?? 150) * 0.5;
    case 'puly_tron':
    case 'puly_con_bac':
    case 'con_lan_cang_dai':
    case 'rong_roc_cap':
    case 'banh_ma_sat':
    case 'ly_hop_voc':
    case 'phanh_dai_guoc':
      return (ts.duong_kinh_puly ?? 74) * 0.5 + 6;
    case 'dia_cam':
      return (ts.ban_kinh_co_so ?? 36) + (ts.bien_do_nang ?? 20) + 2;
    case 'cam_tru_ranh':
      return (ts.chieu_dai_cam_tru ?? 92) * 0.55;
    case 'can_day_cam':
      return (ts.chieu_dai_can ?? 70) * 0.5;
    case 'vit_me_dai_oc':
      return (ts.chieu_dai_vit ?? 136) * 0.52;
    case 'co_cau_geneva':
      return (ts.ban_kinh_geneva ?? 64) + 2;
    case 'banh_coc':
      return (ts.ban_kinh_coc ?? 48) + 4;
    case 'chot_ham_coc':
      return 38;
    case 'khop_thoat_neo':
      return 44;
    case 'khop_cac_dang':
      return 46;
    case 'banh_da':
      return (ts.ban_kinh_banh_da ?? 56) + 2;
    case 'con_truot':
      return (ts.kich_thuoc_khoi ?? 28) * 0.85;
    case 'lo_xo':
      return (ts.chieu_dai_lo_xo ?? 70) * 0.5;
    case 'lo_xo_xoan':
      return (ts.ban_kinh_lo_xo ?? 34) + 4;
    case 'doi_trong':
      return (ts.ban_kinh_doi_trong ?? 24) + 4;
    case 'xy_lanh_piston':
    case 'van_truot':
      return (ts.hanh_trinh_mm ?? 64) * 0.65;
    case 'bo_dieu_toc_watt':
      return 48;
    case 'vat_nang':
      return Math.max(ts.rong_vat_mm ?? 34, ts.cao_vat_mm ?? 36) * 0.6;
  }
}

export function giai_tang_z_chong_va_cham(du_an: DuAnCoKhi): KetQuaTangZ {
  const map_ct = new Map<string, ChiTietCoKhi>();
  for (const ct of du_an.chi_tiet) map_ct.set(ct.id, ct);

  // Tập các cặp chi tiết bắt buộc nằm CÙNG mặt phẳng Z để ăn khớp / tiếp xúc thực
  const nhom_cung_mat = new Set<string>();
  const key_cap = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  for (const rb of du_an.rang_buoc) {
    if (
      rb.loai === 'an_khop_rang' ||
      rb.loai === 'day_dai' ||
      rb.loai === 'theo_cam' ||
      rb.loai === 'khop_geneva'
    ) {
      const a = tach_tham_chieu(rb.a).chi_tiet_id;
      const b = tach_tham_chieu(rb.b).chi_tiet_id;
      nhom_cung_mat.add(key_cap(a, b));
    }
  }

  // Tính bản đồ các chi tiết chuyển động gắn đồng tâm lên từng trục cố định & các thanh chung một cổng chốt
  const gan_vao_truc = new Map<string, string[]>();
  const thanh_gan_vao_chot = new Map<string, string[]>();
  const thanh_theo_cong_chot = new Map<string, string[]>();
  const cong_chot_theo_ct = new Map<string, Set<string>>();

  const them_cong_chot = (ct_id: string, cong_id: string, thanh_id: string) => {
    const ref = `${ct_id}.${cong_id}`;
    const list_ref = thanh_theo_cong_chot.get(ref) ?? [];
    if (!list_ref.includes(thanh_id)) list_ref.push(thanh_id);
    thanh_theo_cong_chot.set(ref, list_ref);

    const set_cong = cong_chot_theo_ct.get(ct_id) ?? new Set<string>();
    set_cong.add(cong_id);
    cong_chot_theo_ct.set(ct_id, set_cong);
  };

  for (const rb of du_an.rang_buoc) {
    const ta = tach_tham_chieu(rb.a);
    const tb = tach_tham_chieu(rb.b);
    const cta = map_ct.get(ta.chi_tiet_id);
    const ctb = map_ct.get(tb.chi_tiet_id);
    if (!cta || !ctb) continue;

    if (rb.loai === 'dong_tam') {
      if (cta.loai === 'truc_tron' && ctb.loai !== 'truc_tron') {
        const list = gan_vao_truc.get(cta.id) ?? [];
        list.push(ctb.id);
        gan_vao_truc.set(cta.id, list);
      } else if (ctb.loai === 'truc_tron' && cta.loai !== 'truc_tron') {
        const list = gan_vao_truc.get(ctb.id) ?? [];
        list.push(cta.id);
        gan_vao_truc.set(ctb.id, list);
      }
    } else if (rb.loai === 'khop_chot') {
      // Ghi nhận thanh nối gắn vào chốt lệch tâm của tay quay, bánh răng, puly, đĩa xích, bánh cóc, bánh đà
      if (ctb.loai === 'thanh_noi' && cta.loai !== 'thanh_noi') {
        const list = thanh_gan_vao_chot.get(cta.id) ?? [];
        if (!list.includes(ctb.id)) list.push(ctb.id);
        thanh_gan_vao_chot.set(cta.id, list);
        them_cong_chot(cta.id, ta.cong_id, ctb.id);
      } else if (cta.loai === 'thanh_noi' && ctb.loai !== 'thanh_noi') {
        const list = thanh_gan_vao_chot.get(ctb.id) ?? [];
        if (!list.includes(cta.id)) list.push(cta.id);
        thanh_gan_vao_chot.set(ctb.id, list);
        them_cong_chot(ctb.id, tb.cong_id, cta.id);
      }
    }
  }

  // Bước 1: Tính tầng Z gốc dựa trên lop_z của từng chi tiết không phải trục cố định
  const cac_ct_dong = du_an.chi_tiet
    .filter((c) => c.loai !== 'truc_tron')
    .sort((a, b) => a.lop_z - b.lop_z || a.id.localeCompare(b.id));

  // Lưu độ dày lớn nhất của mỗi lớp logic
  const max_day_theo_lop = new Map<number, number>();
  for (const ct of cac_ct_dong) {
    const cur = max_day_theo_lop.get(ct.lop_z) ?? 0;
    max_day_theo_lop.set(ct.lop_z, Math.max(cur, Math.max(5, ct.do_day_mm)));
  }

  const lop_ton_tai = Array.from(max_day_theo_lop.keys()).sort((a, b) => a - b);
  const z_day_lop = new Map<number, number>();
  let z_cursor = KHE_HO_BANG_MM;
  for (const lop of lop_ton_tai) {
    z_day_lop.set(lop, z_cursor);
    z_cursor += (max_day_theo_lop.get(lop) ?? 10) + KHE_HO_MM;
  }

  const ket_qua: Record<string, ViTriTangZ> = {};
  for (const ct of cac_ct_dong) {
    const z_day = z_day_lop.get(ct.lop_z) ?? KHE_HO_BANG_MM;
    const day = Math.max(5, ct.do_day_mm);
    ket_qua[ct.id] = {
      id: ct.id,
      z_day_mm: z_day,
      z_dinh_mm: z_day + day,
    };
  }

  // Bước 2: Phát hiện & tách lớp tự động các chi tiết va chạm X-Y nhưng KHÔNG được thiết kế ăn khớp
  let so_va_cham_da_xu_ly = 0;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < cac_ct_dong.length; i++) {
      for (let j = i + 1; j < cac_ct_dong.length; j++) {
        const a = cac_ct_dong[i];
        const b = cac_ct_dong[j];
        if (nhom_cung_mat.has(key_cap(a.id, b.id))) continue;

        const za = ket_qua[a.id];
        const zb = ket_qua[b.id];
        const giao_z = za.z_day_mm < zb.z_dinh_mm + 0.5 && zb.z_day_mm < za.z_dinh_mm + 0.5;
        if (!giao_z) continue;

        // Tránh tách 2 chi tiết không hề giao nhau trong mặt phẳng X-Y
        const dist = Math.hypot(a.vi_tri.x - b.vi_tri.x, a.vi_tri.y - b.vi_tri.y);
        const r_sum = tinh_ban_kinh_quet_2d(a) + tinh_ban_kinh_quet_2d(b);
        if (dist >= r_sum * 0.92) continue;

        // Đặc biệt: bánh đà / puly / bánh răng / tay quay đồng tâm hoặc chồng nhau -> đẩy cái sau ra trước
        const day_b = Math.max(5, b.do_day_mm);
        if (zb.z_day_mm < za.z_dinh_mm + KHE_HO_MM) {
          zb.z_day_mm = za.z_dinh_mm + KHE_HO_MM;
          zb.z_dinh_mm = zb.z_day_mm + day_b;
          so_va_cham_da_xu_ly++;
        }
      }
    }
  }

  // Bước 2b: Đảm bảo nhiều thanh truyền dùng chung 1 chốt luôn xếp tầng Z riêng biệt (không bao giờ z-fighting)
  const tap_anh_em_chung_chot = new Set<string>();
  thanh_theo_cong_chot.forEach((ds_thanh, ref) => {
    if (ds_thanh.length < 2) return;
    const [chu_id] = ref.split('.');
    const z_chu = ket_qua[chu_id];
    const sap_xep = [...ds_thanh].sort((a_id, b_id) => {
      const ca = map_ct.get(a_id);
      const cb = map_ct.get(b_id);
      return (ca?.lop_z ?? 0) - (cb?.lop_z ?? 0) || a_id.localeCompare(b_id);
    });
    for (let i = 0; i < sap_xep.length; i++) {
      for (let j = i + 1; j < sap_xep.length; j++) {
        tap_anh_em_chung_chot.add(key_cap(sap_xep[i], sap_xep[j]));
      }
    }
    let z_san = z_chu ? z_chu.z_dinh_mm + KHE_HO_MM : KHE_HO_BANG_MM;
    for (const tid of sap_xep) {
      const zt = ket_qua[tid];
      const ct_t = map_ct.get(tid);
      if (!zt || !ct_t) continue;
      if (zt.z_day_mm < z_san) {
        const day = Math.max(5, ct_t.do_day_mm);
        zt.z_day_mm = z_san;
        zt.z_dinh_mm = z_san + day;
        so_va_cham_da_xu_ly++;
      }
      z_san = zt.z_dinh_mm + KHE_HO_MM;
    }
  });

  // Bước 3: Giữ các cặp ăn khớp / đai / cam / Geneva nằm thật sự thẳng mặt phẳng Z với nhau
  for (const rb of du_an.rang_buoc) {
    if (
      rb.loai !== 'an_khop_rang' &&
      rb.loai !== 'day_dai' &&
      rb.loai !== 'theo_cam' &&
      rb.loai !== 'khop_geneva'
    ) {
      continue;
    }
    const a_id = tach_tham_chieu(rb.a).chi_tiet_id;
    const b_id = tach_tham_chieu(rb.b).chi_tiet_id;
    const za = ket_qua[a_id];
    const zb = ket_qua[b_id];
    const ctb = map_ct.get(b_id);
    if (!za || !zb || !ctb) continue;

    // Căn giữa cao độ Z của chi tiết bị động với chi tiết chủ động
    const z_mid_a = (za.z_day_mm + za.z_dinh_mm) * 0.5;
    const day_b = Math.max(5, ctb.do_day_mm);
    zb.z_day_mm = Math.max(KHE_HO_BANG_MM, z_mid_a - day_b * 0.5);
    zb.z_dinh_mm = zb.z_day_mm + day_b;
  }

  // Bước 4: Áp dụng độ lệch Z thủ công (bu_z_mm) và vị trí Z tuyệt đối (vi_tri_z_mm)
  for (const ct of cac_ct_dong) {
    const bu = ct.bu_z_mm ?? 0;
    const zt = ket_qua[ct.id];
    if (!zt) continue;
    if (ct.vi_tri_z_mm !== undefined) {
      const day = Math.max(5, ct.do_day_mm);
      zt.z_day_mm = ct.vi_tri_z_mm + bu;
      zt.z_dinh_mm = zt.z_day_mm + day;
    } else if (bu !== 0) {
      zt.z_day_mm += bu;
      zt.z_dinh_mm += bu;
    }
  }

  // Bước 5: Kiểm tra lại thực tế các cặp va chạm còn lại sau khi căn phẳng Z & bù tay
  const tap_chung_chot = new Set<string>();
  for (const rb of du_an.rang_buoc) {
    if (rb.loai === 'khop_chot' || rb.loai === 'dong_tam') {
      const a = tach_tham_chieu(rb.a).chi_tiet_id;
      const b = tach_tham_chieu(rb.b).chi_tiet_id;
      tap_chung_chot.add(key_cap(a, b));
    }
  }
  const so_cap_va_cham_con_lai: string[] = [];
  for (let i = 0; i < cac_ct_dong.length; i++) {
    for (let j = i + 1; j < cac_ct_dong.length; j++) {
      const a = cac_ct_dong[i];
      const b = cac_ct_dong[j];
      const k = key_cap(a.id, b.id);
      if (nhom_cung_mat.has(k) || tap_chung_chot.has(k) || tap_anh_em_chung_chot.has(k)) continue;
      const za = ket_qua[a.id];
      const zb = ket_qua[b.id];
      if (!za || !zb) continue;
      const giao_z = za.z_day_mm < zb.z_dinh_mm - 0.2 && zb.z_day_mm < za.z_dinh_mm - 0.2;
      if (!giao_z) continue;
      const dist = Math.hypot(a.vi_tri.x - b.vi_tri.x, a.vi_tri.y - b.vi_tri.y);
      const r_sum = tinh_ban_kinh_quet_2d(a) + tinh_ban_kinh_quet_2d(b);
      if (dist < r_sum * 0.72) {
        so_cap_va_cham_con_lai.push(`${a.ten} ↔ ${b.ten}`);
      }
    }
  }

  // Bước 6: Tính chiều dài chốt (ưu tiên giá trị chỉnh tay nếu người dùng đặt)
  for (const ct of cac_ct_dong) {
    const ds_thanh = thanh_gan_vao_chot.get(ct.id) ?? [];
    const kq_ct = ket_qua[ct.id];
    const cong_dung = cong_chot_theo_ct.get(ct.id);
    if (cong_dung && cong_dung.size > 0) {
      kq_ct.cong_chot_dang_dung = Array.from(cong_dung);
    }
    if (ct.chieu_dai_chot_tay_mm !== undefined) {
      kq_ct.co_thanh_noi_gan_chot = ds_thanh.length > 0;
      kq_ct.z_dinh_chot_mm = kq_ct.z_day_mm + Math.max(4, ct.chieu_dai_chot_tay_mm);
    } else if (ds_thanh.length > 0) {
      let max_dinh = kq_ct.z_dinh_mm;
      for (const tid of ds_thanh) {
        if (ket_qua[tid]) max_dinh = Math.max(max_dinh, ket_qua[tid].z_dinh_mm);
      }
      kq_ct.co_thanh_noi_gan_chot = true;
      kq_ct.z_dinh_chot_mm = max_dinh + 1.8;
    } else if (ct.loai === 'tay_quay') {
      kq_ct.co_thanh_noi_gan_chot = false;
      kq_ct.z_dinh_chot_mm = kq_ct.z_dinh_mm + 16;
    }
  }

  // Bước 7: Tính chiều dài từng trục cố định (ưu tiên chỉnh tay; tự dò thêm chi tiết trùng tâm dù thiếu liên kết dong_tam)
  for (const ct of du_an.chi_tiet) {
    if (ct.loai !== 'truc_tron') continue;
    const ds_gan = new Set(gan_vao_truc.get(ct.id) ?? []);
    if (ds_gan.size === 0) {
      for (const khac of cac_ct_dong) {
        const d = Math.hypot(khac.vi_tri.x - ct.vi_tri.x, khac.vi_tri.y - ct.vi_tri.y);
        if (d <= 2.5) ds_gan.add(khac.id);
      }
    }
    let z_max = 12;
    ds_gan.forEach((id_gan) => {
      const kq_gan = ket_qua[id_gan];
      if (kq_gan) {
        z_max = Math.max(z_max, kq_gan.z_dinh_mm);
      }
    });
    const dai_chot =
      ct.chieu_dai_truc_tay_mm !== undefined
        ? Math.max(4, ct.chieu_dai_truc_tay_mm)
        : z_max + 2.4;
    ket_qua[ct.id] = {
      id: ct.id,
      z_day_mm: 0,
      z_dinh_mm: dai_chot,
      chieu_dai_truc_mm: dai_chot,
    };
  }

  let z_mat_truoc_mm = 20;
  Object.values(ket_qua).forEach((v) => {
    z_mat_truoc_mm = Math.max(z_mat_truoc_mm, v.z_dinh_chot_mm ?? v.z_dinh_mm);
  });

  return {
    chi_tiet: ket_qua,
    so_va_cham_da_xu_ly,
    so_cap_va_cham_con_lai,
    z_mat_truoc_mm: z_mat_truoc_mm + 4.5,
  };
}
