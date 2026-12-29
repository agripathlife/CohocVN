// Bộ kiểm tra va chạm vật rắn cùng lớp Z theo thời gian thực (Đợt 2)
// Dùng hình học 2D chuẩn xác (tròn & viên nang/đoạn thẳng) + giao khoảng Z thực tế

import { tach_tham_chieu, tim_nhom_chot_chung, tinh_ban_kinh_cam } from './bo_giai_dong_hoc';
import {
  tinh_ban_kinh_chia_banh_rang,
  type ChiTietCoKhi,
  type DuAnCoKhi,
  type KetQuaChiTietDongHoc,
  type KetQuaDongHoc,
  type ToaDo2D,
} from './kieu_du_lieu';
import type { KetQuaTangZ } from '../engine3d/giai_tang_z';

export interface CapVaChamThucTe {
  a_id: string;
  b_id: string;
  ten_a: string;
  ten_b: string;
  diem_va_cham: ToaDo2D;
  do_xuyen_mm: number;
  z_giao_mm: number;
  ly_do?: string;
}

type HinhVaCham =
  | { loai: 'tron'; cx: number; cy: number; r: number }
  | { loai: 'doan'; ax: number; ay: number; bx: number; by: number; r: number };

interface KetQuaGiaoHinh {
  xuyen_mm: number;
  diem: ToaDo2D;
}

const NGUONG_GIAO_Z_MM = 0.6;
const NGUONG_XUYEN_MM = 2.0;

function diem_tren_doan_gan_nhat(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): ToaDo2D {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  if (len2 < 1e-6) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / len2));
  return { x: ax + vx * t, y: ay + vy * t };
}

function kiem_tra_hai_doan_cat(
  a: Extract<HinhVaCham, { loai: 'doan' }>,
  b: Extract<HinhVaCham, { loai: 'doan' }>,
): ToaDo2D | null {
  const s1x = a.bx - a.ax;
  const s1y = a.by - a.ay;
  const s2x = b.bx - b.ax;
  const s2y = b.by - b.ay;
  const denom = -s2x * s1y + s1x * s2y;
  if (Math.abs(denom) < 1e-6) return null;
  const s = (-s1y * (a.ax - b.ax) + s1x * (a.ay - b.ay)) / denom;
  const t = (s2x * (a.ay - b.ay) - s2y * (a.ax - b.ax)) / denom;
  if (s >= 0 && s <= 1 && t >= 0 && t <= 1) {
    return { x: a.ax + t * s1x, y: a.ay + t * s1y };
  }
  return null;
}

function giao_hai_hinh(a: HinhVaCham, b: HinhVaCham): KetQuaGiaoHinh | null {
  if (a.loai === 'tron' && b.loai === 'tron') {
    const dx = b.cx - a.cx;
    const dy = b.cy - a.cy;
    const d = Math.hypot(dx, dy);
    const xuyen = a.r + b.r - d;
    if (xuyen <= NGUONG_XUYEN_MM) return null;
    if (d < 1e-4) {
      return { xuyen_mm: xuyen, diem: { x: a.cx, y: a.cy } };
    }
    const ti_le = Math.max(0, Math.min(1, a.r / (a.r + b.r)));
    return { xuyen_mm: xuyen, diem: { x: a.cx + dx * ti_le, y: a.cy + dy * ti_le } };
  }

  if (a.loai === 'tron' && b.loai === 'doan') {
    const q = diem_tren_doan_gan_nhat(a.cx, a.cy, b.ax, b.ay, b.bx, b.by);
    const d = Math.hypot(a.cx - q.x, a.cy - q.y);
    const xuyen = a.r + b.r - d;
    if (xuyen <= NGUONG_XUYEN_MM) return null;
    return { xuyen_mm: xuyen, diem: { x: (a.cx + q.x) * 0.5, y: (a.cy + q.y) * 0.5 } };
  }

  if (a.loai === 'doan' && b.loai === 'tron') {
    return giao_hai_hinh(b, a);
  }

  // Hai đoạn thẳng / thanh viên nang
  const da = a as Extract<HinhVaCham, { loai: 'doan' }>;
  const db = b as Extract<HinhVaCham, { loai: 'doan' }>;
  const cat = kiem_tra_hai_doan_cat(da, db);
  if (cat) {
    return { xuyen_mm: da.r + db.r, diem: cat };
  }

  const ung_vien = [
    { p: { x: da.ax, y: da.ay }, q: diem_tren_doan_gan_nhat(da.ax, da.ay, db.ax, db.ay, db.bx, db.by) },
    { p: { x: da.bx, y: da.by }, q: diem_tren_doan_gan_nhat(da.bx, da.by, db.ax, db.ay, db.bx, db.by) },
    { p: { x: db.ax, y: db.ay }, q: diem_tren_doan_gan_nhat(db.ax, db.ay, da.ax, da.ay, da.bx, da.by) },
    { p: { x: db.bx, y: db.by }, q: diem_tren_doan_gan_nhat(db.bx, db.by, da.ax, da.ay, da.bx, da.by) },
  ];
  let min_d = Infinity;
  let diem_tot: ToaDo2D = { x: da.ax, y: da.ay };
  for (const uv of ung_vien) {
    const d = Math.hypot(uv.p.x - uv.q.x, uv.p.y - uv.q.y);
    if (d < min_d) {
      min_d = d;
      diem_tot = { x: (uv.p.x + uv.q.x) * 0.5, y: (uv.p.y + uv.q.y) * 0.5 };
    }
  }
  const xuyen = da.r + db.r - min_d;
  if (xuyen <= NGUONG_XUYEN_MM) return null;
  return { xuyen_mm: xuyen, diem: diem_tot };
}

function xoay_diem(cx: number, cy: number, goc: number, rx: number, ry: number): ToaDo2D {
  const c = Math.cos(goc);
  const s = Math.sin(goc);
  return {
    x: cx + rx * c - ry * s,
    y: cy + rx * s + ry * c,
  };
}

// Sinh danh sách hình va chạm gọn sát hình dáng thực của từng chi tiết
function lay_hinh_va_cham(ct: ChiTietCoKhi, kq: KetQuaChiTietDongHoc): HinhVaCham[] {
  const ts = ct.thong_so;
  const x = kq.x;
  const y = kq.y;
  const g = kq.goc_rad;

  switch (ct.loai) {
    case 'truc_tron':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.duong_kinh ?? 16) * 0.45 }];
    case 'tay_quay': {
      const L = ts.chieu_dai ?? 55;
      const p2 = xoay_diem(x, y, g, L, 0);
      return [{ loai: 'doan', ax: x, ay: y, bx: p2.x, by: p2.y, r: 6.5 }];
    }
    case 'thanh_noi': {
      const L = ts.chieu_dai ?? 120;
      const p2 = xoay_diem(x, y, g, L, 0);
      return [{ loai: 'doan', ax: x, ay: y, bx: p2.x, by: p2.y, r: 6.0 }];
    }
    case 'don_bay': {
      const L = (ts.chieu_dai ?? 100) * 0.5;
      const p1 = xoay_diem(x, y, g, -L, 0);
      const p2 = xoay_diem(x, y, g, L, 0);
      const ds: HinhVaCham[] = [{ loai: 'doan', ax: p1.x, ay: p1.y, bx: p2.x, by: p2.y, r: 6.0 }];
      if (ts.kieu_don_bay === 'chu_l' || ts.kieu_don_bay === 'chu_t') {
        const pn = xoay_diem(x, y, g, 0, ts.chieu_dai_nhanh ?? 56);
        ds.push({ loai: 'doan', ax: x, ay: y, bx: pn.x, by: pn.y, r: 5.5 });
      }
      return ds;
    }
    case 'thanh_rang': {
      const half = (ts.chieu_dai_rang ?? 150) * 0.5;
      const p1 = xoay_diem(x, y, g, -half, 0);
      const p2 = xoay_diem(x, y, g, half, 0);
      return [{ loai: 'doan', ax: p1.x, ay: p1.y, bx: p2.x, by: p2.y, r: (ts.mo_dun ?? 4) * 1.9 }];
    }
    case 'can_day_cam': {
      const L = ts.chieu_dai_can ?? 70;
      const p2 = xoay_diem(x, y, g, L, 0);
      return [{ loai: 'doan', ax: x, ay: y, bx: p2.x, by: p2.y, r: 4.5 }];
    }
    case 'lo_xo': {
      const L = kq.chieu_dai_thuc_mm ?? ts.chieu_dai_lo_xo ?? 76;
      const p2 = xoay_diem(x, y, g, L, 0);
      return [{ loai: 'doan', ax: x, ay: y, bx: p2.x, by: p2.y, r: 4.5 }];
    }
    case 'banh_rang_tru':
    case 'banh_rang_khuyet':
    case 'banh_rang_ellip':
    case 'banh_xich':
    case 'cap_banh_rang_cheo':
      return [{ loai: 'tron', cx: x, cy: y, r: tinh_ban_kinh_chia_banh_rang(ct) + (ts.mo_dun ?? 4) * 0.75 }];
    case 'banh_rang_trong':
      // Vành răng trong có lõi rỗng nên bỏ qua kiểm tra đặc tránh báo nhầm
      return [];
    case 'bo_hanh_tinh':
    case 'banh_rang_con':
    case 'truc_vit_banh_vit':
      return [{ loai: 'tron', cx: x, cy: y, r: tinh_ban_kinh_chia_banh_rang(ct) + 6 }];
    case 'puly_tron':
    case 'puly_con_bac':
    case 'con_lan_cang_dai':
    case 'rong_roc_cap':
    case 'banh_ma_sat':
    case 'ly_hop_voc':
    case 'phanh_dai_guoc':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.duong_kinh_puly ?? 68) * 0.48 }];
    case 'dia_cam': {
      const r_max = tinh_ban_kinh_cam(ts.bien_dang_cam ?? 'lech_tam', ts.ban_kinh_co_so ?? 36, ts.bien_do_nang ?? 20, 0);
      const r_avg = (ts.ban_kinh_co_so ?? 36) + (ts.bien_do_nang ?? 20) * 0.62;
      return [{ loai: 'tron', cx: x, cy: y, r: Math.max(r_avg, r_max * 0.85) }];
    }
    case 'co_cau_geneva':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.ban_kinh_geneva ?? 64) * 0.92 }];
    case 'banh_coc':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.ban_kinh_coc ?? 48) * 0.92 }];
    case 'banh_da':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.ban_kinh_banh_da ?? 56) * 0.95 }];
    case 'doi_trong':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.ban_kinh_doi_trong ?? 24) * 0.92 }];
    case 'con_truot': {
      const k = (ts.kich_thuoc_khoi ?? 28) * 0.48;
      return [{ loai: 'tron', cx: x, cy: y, r: k }];
    }
    case 'lo_xo_xoan':
      return [{ loai: 'tron', cx: x, cy: y, r: (ts.ban_kinh_lo_xo ?? 34) * 0.9 }];
    case 'chot_ham_coc': {
      const p2 = xoay_diem(x, y, g, 28, 0);
      return [{ loai: 'doan', ax: x, ay: y, bx: p2.x, by: p2.y, r: 4.5 }];
    }
    case 'khop_thoat_neo':
      return [{ loai: 'tron', cx: x, cy: y, r: 24 }];
    case 'khop_cac_dang':
      return [{ loai: 'tron', cx: x, cy: y, r: 22 }];
    case 'cam_tru_ranh':
    case 'vit_me_dai_oc':
    case 'xy_lanh_piston':
    case 'van_truot': {
      const len =
        ct.loai === 'cam_tru_ranh'
          ? ts.chieu_dai_cam_tru ?? 92
          : ct.loai === 'vit_me_dai_oc'
          ? ts.chieu_dai_vit ?? 136
          : ts.hanh_trinh_mm ?? 64;
      const half = len * 0.45;
      const p1 = xoay_diem(x, y, g, -half, 0);
      const p2 = xoay_diem(x, y, g, half, 0);
      return [{ loai: 'doan', ax: p1.x, ay: p1.y, bx: p2.x, by: p2.y, r: 10 }];
    }
    case 'bo_dieu_toc_watt':
      return [{ loai: 'tron', cx: x, cy: y, r: 30 }];
    case 'vat_nang':
      return [{ loai: 'tron', cx: x, cy: y, r: Math.max(ts.rong_vat_mm ?? 34, ts.cao_vat_mm ?? 36) * 0.45 }];
  }
}

// Kiểm tra mặt chi tiết có đang lật úp về hướng -Z sau khi xoay trục X/Y hay không
export function la_chi_tiet_lat_nguoc(ct: ChiTietCoKhi): boolean {
  const rx = ((ct.xoay_truc_x_do ?? 0) * Math.PI) / 180;
  const ry = ((ct.xoay_truc_y_do ?? (ct.lat_mat_3d ? 180 : 0)) * Math.PI) / 180;
  return Math.cos(rx) * Math.cos(ry) < -0.5;
}

// Chuẩn hóa góc chênh lệch vào [0, step/2] để kiểm tra hai ly hợp vấu có cấn răng vấu không
function kiem_tra_can_vau_ly_hop(
  a: ChiTietCoKhi,
  b: ChiTietCoKhi,
  ka: KetQuaChiTietDongHoc,
  kb: KetQuaChiTietDongHoc,
): { bi_can: boolean; buoc_do: number } {
  const n = Math.max(2, Math.min(a.thong_so.so_vau ?? 4, b.thong_so.so_vau ?? 4));
  const step = (Math.PI * 2) / n;
  const goc_a = ka.goc_rad;
  const goc_b = kb.goc_rad;
  let diff = ((goc_a - goc_b) % step + step) % step;
  if (diff > step * 0.5) diff = step - diff;
  // Mỗi vấu chiếm khoảng 34% chu kỳ bước răng
  const bi_can = diff < step * 0.34;
  return { bi_can, buoc_do: (step * 180) / Math.PI };
}

export function kiem_tra_va_cham_thuc_te(
  du_an: DuAnCoKhi,
  dong_hoc: KetQuaDongHoc,
  ket_qua_z: KetQuaTangZ,
): CapVaChamThucTe[] {
  const danh_sach = du_an.chi_tiet;
  const key_cap = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  // Các cặp được thiết kế nối/ăn khớp trực tiếp với nhau
  const cap_bo_qua = new Set<string>();
  const cap_dong_tam = new Set<string>();
  for (const rb of du_an.rang_buoc) {
    const a_id = tach_tham_chieu(rb.a).chi_tiet_id;
    const b_id = tach_tham_chieu(rb.b).chi_tiet_id;
    const k = key_cap(a_id, b_id);
    if (rb.loai === 'dong_tam') {
      cap_dong_tam.add(k);
    }
    if (
      rb.loai === 'dong_tam' ||
      rb.loai === 'khop_chot' ||
      rb.loai === 'an_khop_rang' ||
      rb.loai === 'day_dai' ||
      rb.loai === 'theo_cam' ||
      rb.loai === 'khop_geneva'
    ) {
      cap_bo_qua.add(k);
    }
  }

  // Hai hoặc nhiều thanh truyền / tay đòn dùng chung 1 chốt quay -> KHÔNG bao giờ coi là va chạm khóa đứng
  const nhom_chot_chung = tim_nhom_chot_chung(du_an);
  nhom_chot_chung.forEach((nhom) => {
    const ds = nhom.chi_tiet_lien_ket;
    for (let i = 0; i < ds.length; i++) {
      for (let j = i + 1; j < ds.length; j++) {
        cap_bo_qua.add(key_cap(ds[i], ds[j]));
      }
    }
  });

  // Tạo sẵn bản đồ hình va chạm theo thời gian thực
  const map_hinh = new Map<string, HinhVaCham[]>();
  for (const ct of danh_sach) {
    const kq = dong_hoc.chi_tiet[ct.id];
    if (!kq) continue;
    map_hinh.set(ct.id, lay_hinh_va_cham(ct, kq));
  }

  const ket_qua: CapVaChamThucTe[] = [];
  for (let i = 0; i < danh_sach.length; i++) {
    for (let j = i + 1; j < danh_sach.length; j++) {
      const a = danh_sach[i];
      const b = danh_sach[j];
      if (a.loai === 'truc_tron' && b.loai === 'truc_tron') continue;

      const za = ket_qua_z.chi_tiet[a.id];
      const zb = ket_qua_z.chi_tiet[b.id];
      const ka = dong_hoc.chi_tiet[a.id];
      const kb = dong_hoc.chi_tiet[b.id];
      if (!za || !zb || !ka || !kb) continue;

      // Chỉ xét va chạm nếu khoảng cao độ Z thực sự chồng lấp
      const giao_z = za.z_day_mm < zb.z_dinh_mm - NGUONG_GIAO_Z_MM && zb.z_day_mm < za.z_dinh_mm - NGUONG_GIAO_Z_MM;
      if (!giao_z) continue;

      const z_giao_mm = (Math.max(za.z_day_mm, zb.z_day_mm) + Math.min(za.z_dinh_mm, zb.z_dinh_mm)) * 0.5;
      const k = key_cap(a.id, b.id);

      // Trường hợp đặc biệt: 2 ly hợp vấu đồng tâm đặt úp mặt đối diện nhau (xoay trục X hoặc Y ~180°)
      if (a.loai === 'ly_hop_voc' && b.loai === 'ly_hop_voc') {
        const dist = Math.hypot(ka.x - kb.x, ka.y - kb.y);
        const doi_mat = la_chi_tiet_lat_nguoc(a) !== la_chi_tiet_lat_nguoc(b);
        if (doi_mat && dist <= 8) {
          const check = kiem_tra_can_vau_ly_hop(a, b, ka, kb);
          if (check.bi_can) {
            ket_qua.push({
              a_id: a.id,
              b_id: b.id,
              ten_a: a.ten,
              ten_b: b.ten,
              diem_va_cham: { x: (ka.x + kb.x) * 0.5, y: (ka.y + kb.y) * 0.5 },
              do_xuyen_mm: Math.min(za.z_dinh_mm, zb.z_dinh_mm) - Math.max(za.z_day_mm, zb.z_day_mm),
              z_giao_mm,
              ly_do: `Cấn vấu ly hợp — xoay lệch ${(check.buoc_do * 0.5).toFixed(0)}° để đặt so le`,
            });
          }
          continue;
        }
      }

      if (cap_bo_qua.has(k) || cap_dong_tam.has(k)) continue;

      // Bỏ qua trục cố định nằm ngay đúng tâm chi tiết chuyển động (kể cả khi thiếu liên kết dong_tam)
      if (
        (a.loai === 'truc_tron' || b.loai === 'truc_tron') &&
        Math.hypot(ka.x - kb.x, ka.y - kb.y) <= 3.0
      ) {
        continue;
      }

      const ha_list = map_hinh.get(a.id) ?? [];
      const hb_list = map_hinh.get(b.id) ?? [];
      if (ha_list.length === 0 || hb_list.length === 0) continue;

      let tot_nhat: KetQuaGiaoHinh | null = null;
      for (const ha of ha_list) {
        for (const hb of hb_list) {
          const kq_g = giao_hai_hinh(ha, hb);
          if (kq_g && (!tot_nhat || kq_g.xuyen_mm > tot_nhat.xuyen_mm)) {
            tot_nhat = kq_g;
          }
        }
      }

      if (tot_nhat) {
        ket_qua.push({
          a_id: a.id,
          b_id: b.id,
          ten_a: a.ten,
          ten_b: b.ten,
          diem_va_cham: tot_nhat.diem,
          do_xuyen_mm: tot_nhat.xuyen_mm,
          z_giao_mm,
        });
      }
    }
  }

  return ket_qua;
}
