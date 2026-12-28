// Bộ giải động học thuần 2D (tỷ số tuyến tính + vòng kín giải tích + cam + Geneva)
// Tách hoàn toàn khỏi React và Three.js để chạy tức thì và ổn định

import {
  tinh_ban_kinh_chia_banh_rang,
  type BienDangCam,
  type ChiTietCoKhi,
  type DuAnCoKhi,
  type KetQuaChiTietDongHoc,
  type KetQuaDongHoc,
  type KieuDayDai,
  type ToaDo2D,
} from './kieu_du_lieu';

export interface ThamChieuCong {
  chi_tiet_id: string;
  cong_id: string;
}

export function tach_tham_chieu(ref: string): ThamChieuCong {
  const idx = ref.indexOf('.');
  if (idx === -1) return { chi_tiet_id: ref, cong_id: 'tam' };
  return {
    chi_tiet_id: ref.slice(0, idx),
    cong_id: ref.slice(idx + 1),
  };
}

export function tao_tham_chieu(chi_tiet_id: string, cong_id: string): string {
  return `${chi_tiet_id}.${cong_id}`;
}

export function bien_doi_diem_cuc_bo(
  tam: ToaDo2D,
  goc_rad: number,
  rx: number,
  ry: number,
): ToaDo2D {
  const c = Math.cos(goc_rad);
  const s = Math.sin(goc_rad);
  return {
    x: tam.x + rx * c - ry * s,
    y: tam.y + rx * s + ry * c,
  };
}

export function tinh_cong_the_gioi(
  chi_tiet: ChiTietCoKhi,
  x: number,
  y: number,
  goc_rad: number,
): Record<string, ToaDo2D> {
  const res: Record<string, ToaDo2D> = {};
  for (const cong of chi_tiet.cong_noi) {
    res[cong.id] = bien_doi_diem_cuc_bo({ x, y }, goc_rad, cong.rx, cong.ry);
  }
  return res;
}

// Chuẩn hóa góc về khoảng (-PI, PI]
export function chuan_hoa_goc(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

// Tính bán kính biên dạng đĩa cam theo góc cực cục bộ theta
export function tinh_ban_kinh_cam(
  bien_dang: BienDangCam,
  ban_kinh_co_so: number,
  bien_do_nang: number,
  theta_cuc_bo: number,
): number {
  const a = ((theta_cuc_bo % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  switch (bien_dang) {
    case 'lech_tam':
      // Hình tròn lệch tâm e = bien_do_nang / 2 để hành trình nâng tổng bằng bien_do_nang
      return ban_kinh_co_so + bien_do_nang * 0.5 * (1 + Math.cos(a));
    case 'trai_tim': {
      // Cam trái tim cho chuyển động đi–về vận tốc đều (hình học cardioid tuyến tính)
      const u = a <= Math.PI ? a / Math.PI : (Math.PI * 2 - a) / Math.PI;
      return ban_kinh_co_so + bien_do_nang * u;
    }
    case 'qua_trung': {
      // Cam nâng nhanh – nghỉ đỉnh – hạ êm (hàm sin bậc hai không âm)
      const s = Math.sin(a * 0.5);
      return ban_kinh_co_so + bien_do_nang * Math.pow(Math.max(0, s), 2.4);
    }
    case 'xoan_oc': {
      // Cam ốc sên (snail cam) nâng tuyến tính rồi rơi bậc đột ngột
      const frac = a / (Math.PI * 2);
      if (frac < 0.88) {
        return ban_kinh_co_so + bien_do_nang * (frac / 0.88);
      }
      // Đoạn rơi mượt ngắn để hình học 2D/3D khép kín đẹp
      const t = (frac - 0.88) / 0.12;
      return ban_kinh_co_so + bien_do_nang * (1 - t * t);
    }
  }
}

export function lay_diem_bien_dang_cam(
  chi_tiet: ChiTietCoKhi,
  so_diem = 96,
): ToaDo2D[] {
  const bien_dang = chi_tiet.thong_so.bien_dang_cam ?? 'lech_tam';
  const r0 = chi_tiet.thong_so.ban_kinh_co_so ?? 36;
  const h = chi_tiet.thong_so.bien_do_nang ?? 20;
  const pts: ToaDo2D[] = [];
  for (let i = 0; i < so_diem; i++) {
    const theta = (i / so_diem) * Math.PI * 2;
    const r = tinh_ban_kinh_cam(bien_dang, r0, h, theta);
    pts.push({ x: r * Math.cos(theta), y: r * Math.sin(theta) });
  }
  return pts;
}

// Giao hai đường tròn (A, r1) và (B, r2) — trả về tối đa 2 nghiệm
function giao_hai_duong_tron(
  a: ToaDo2D,
  r1: number,
  b: ToaDo2D,
  r2: number,
): ToaDo2D[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6 || d > r1 + r2 + 1e-4 || d < Math.abs(r1 - r2) - 1e-4) {
    return [];
  }
  const d_clamped = Math.min(r1 + r2, Math.max(Math.abs(r1 - r2), d));
  const l = (r1 * r1 - r2 * r2 + d_clamped * d_clamped) / (2 * d_clamped);
  const h_sq = Math.max(0, r1 * r1 - l * l);
  const h = Math.sqrt(h_sq);
  const ux = dx / d;
  const uy = dy / d;
  const px = a.x + l * ux;
  const py = a.y + l * uy;
  if (h < 1e-5) return [{ x: px, y: py }];
  return [
    { x: px - h * uy, y: py + h * ux },
    { x: px + h * uy, y: py - h * ux },
  ];
}

// Giao đường tròn (tam, r) với đường thẳng đi qua p0 theo vector đơn vị (ux, uy)
function giao_tron_duong_thang(
  tam: ToaDo2D,
  r: number,
  p0: ToaDo2D,
  ux: number,
  uy: number,
): ToaDo2D[] {
  const fx = p0.x - tam.x;
  const fy = p0.y - tam.y;
  const b = 2 * (fx * ux + fy * uy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < -1e-4) return [];
  const sqrt_d = Math.sqrt(Math.max(0, disc));
  const t1 = (-b + sqrt_d) * 0.5;
  const t2 = (-b - sqrt_d) * 0.5;
  const p1 = { x: p0.x + t1 * ux, y: p0.y + t1 * uy };
  if (sqrt_d < 1e-4) return [p1];
  const p2 = { x: p0.x + t2 * ux, y: p0.y + t2 * uy };
  return [p1, p2];
}

// Tính tọa độ tiếp điểm ngoài hoặc chéo giữa hai puly để vẽ dây đai khít 2D & 3D
export interface DuongDayDai {
  doan_1: [ToaDo2D, ToaDo2D];
  doan_2: [ToaDo2D, ToaDo2D];
  // Góc bắt đầu & kết thúc của cung ôm quanh puly A và B
  goc_tiep_a1: number;
  goc_tiep_a2: number;
  goc_tiep_b1: number;
  goc_tiep_b2: number;
  r1: number;
  r2: number;
  hop_le: boolean;
}

export function tinh_day_dai_tiep_tuyen(
  a: ToaDo2D,
  r1: number,
  b: ToaDo2D,
  r2: number,
  kieu: KieuDayDai,
): DuongDayDai {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const base_angle = Math.atan2(dy, dx);

  if (d < 1e-3 || (kieu === 'thang' && d <= Math.abs(r1 - r2)) || (kieu === 'cheo' && d <= r1 + r2)) {
    return {
      doan_1: [a, b],
      doan_2: [a, b],
      goc_tiep_a1: 0,
      goc_tiep_a2: Math.PI,
      goc_tiep_b1: 0,
      goc_tiep_b2: Math.PI,
      r1,
      r2,
      hop_le: false,
    };
  }

  if (kieu === 'thang') {
    const phi = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
    const a1 = base_angle + phi;
    const a2 = base_angle - phi;
    const p1a = { x: a.x + r1 * Math.cos(a1), y: a.y + r1 * Math.sin(a1) };
    const p1b = { x: b.x + r2 * Math.cos(a1), y: b.y + r2 * Math.sin(a1) };
    const p2a = { x: a.x + r1 * Math.cos(a2), y: a.y + r1 * Math.sin(a2) };
    const p2b = { x: b.x + r2 * Math.cos(a2), y: b.y + r2 * Math.sin(a2) };
    return {
      doan_1: [p1a, p1b],
      doan_2: [p2b, p2a],
      goc_tiep_a1: a1,
      goc_tiep_a2: a2,
      goc_tiep_b1: a1,
      goc_tiep_b2: a2,
      r1,
      r2,
      hop_le: true,
    };
  } else {
    const phi = Math.acos(Math.max(-1, Math.min(1, (r1 + r2) / d)));
    const a1 = base_angle + phi;
    const a2 = base_angle - phi;
    const b1 = a1 + Math.PI;
    const b2 = a2 + Math.PI;
    const p1a = { x: a.x + r1 * Math.cos(a1), y: a.y + r1 * Math.sin(a1) };
    const p1b = { x: b.x + r2 * Math.cos(b1), y: b.y + r2 * Math.sin(b1) };
    const p2a = { x: a.x + r1 * Math.cos(a2), y: a.y + r1 * Math.sin(a2) };
    const p2b = { x: b.x + r2 * Math.cos(b2), y: b.y + r2 * Math.sin(b2) };
    return {
      doan_1: [p1a, p1b],
      doan_2: [p2b, p2a],
      goc_tiep_a1: a1,
      goc_tiep_a2: a2,
      goc_tiep_b1: b1,
      goc_tiep_b2: b2,
      r1,
      r2,
      hop_le: true,
    };
  }
}

// Tính danh sách điểm khép kín của dây đai để vẽ cả 2D và đùn/quét 3D
export function tao_diem_vong_day_dai(
  a: ToaDo2D,
  r1: number,
  b: ToaDo2D,
  r2: number,
  kieu: KieuDayDai,
  buoc_cung = 18,
): ToaDo2D[] {
  const geo = tinh_day_dai_tiep_tuyen(a, r1, b, r2, kieu);
  if (!geo.hop_le) return [];
  const pts: ToaDo2D[] = [];

  const them_cung = (tam: ToaDo2D, r: number, start: number, end: number, ccw: boolean) => {
    let s = start;
    let e = end;
    if (ccw) {
      while (e < s) e += Math.PI * 2;
      while (e - s > Math.PI * 2) e -= Math.PI * 2;
    } else {
      while (e > s) e -= Math.PI * 2;
      while (s - e > Math.PI * 2) e += Math.PI * 2;
    }
    for (let i = 0; i <= buoc_cung; i++) {
      const ang = s + (e - s) * (i / buoc_cung);
      pts.push({ x: tam.x + r * Math.cos(ang), y: tam.y + r * Math.sin(ang) });
    }
  };

  if (kieu === 'thang') {
    // Đi quanh A (cung lớn phía ngoài) rồi thẳng sang B, quanh B (cung nhỏ/phía ngoài) rồi thẳng về A
    them_cung(a, r1, geo.goc_tiep_a1, geo.goc_tiep_a2, true);
    them_cung(b, r2, geo.goc_tiep_b2, geo.goc_tiep_b1, true);
  } else {
    // Mắc chéo hình số 8
    them_cung(a, r1, geo.goc_tiep_a1, geo.goc_tiep_a2, true);
    them_cung(b, r2, geo.goc_tiep_b2, geo.goc_tiep_b1, false);
  }
  return pts;
}

// Tính góc quay chữ thập Geneva từ góc đầu vào bánh chủ động (0 -> liên tục)
export function tinh_goc_geneva(
  goc_chu_dong: number,
  so_ranh: number,
  goc_doi_chieu_chu_thap: number,
): { goc_chu_thap: number; dang_an_khop: boolean } {
  const n = Math.max(3, Math.min(12, Math.round(so_ranh)));
  const alpha_half = Math.PI / n; // Nửa góc chia của đĩa chữ thập
  const buoc_chu_thap = (Math.PI * 2) / n;
  const nua_vung_gap = Math.PI / 2 - alpha_half; // Nửa góc quay chủ động trong 1 lần gạt

  const sin_alpha = Math.sin(alpha_half);
  const k = 1 / sin_alpha; // Tỷ lệ d / r_chot = 1 / sin(pi/n)

  const two_pi = Math.PI * 2;
  const so_vong = Math.floor((goc_chu_dong + Math.PI) / two_pi);
  const pha = goc_chu_dong - so_vong * two_pi; // [-PI, PI)

  let goc_buoc = 0;
  let dang_an_khop = false;

  if (Math.abs(pha) <= nua_vung_gap) {
    // Đang trong hành trình chốt gạt đẩy rãnh chữ thập
    const beta = -Math.atan2(Math.sin(pha), k - Math.cos(pha));
    goc_buoc = beta;
    dang_an_khop = true;
  } else if (pha > nua_vung_gap) {
    goc_buoc = -alpha_half;
  } else {
    goc_buoc = alpha_half;
  }

  return {
    goc_chu_thap: goc_doi_chieu_chu_thap - so_vong * buoc_chu_thap + goc_buoc,
    dang_an_khop,
  };
}

// Tìm khoảng cách chuẩn để 2 bánh răng ăn khớp hoàn hảo
export function tinh_khoang_cach_an_khop_rang(a: ChiTietCoKhi, b: ChiTietCoKhi): number {
  const ra = tinh_ban_kinh_chia_banh_rang(a);
  const rb = tinh_ban_kinh_chia_banh_rang(b);
  return ra + rb;
}

// Kiểm tra điều kiện Grashof cho cơ cấu 4 khâu để cảnh báo trực quan
export function kiem_tra_grashof(
  d_dat: number,
  l_tay_quay: number,
  l_thanh_truyen: number,
  l_can_lac: number,
): string | null {
  const arr = [d_dat, l_tay_quay, l_thanh_truyen, l_can_lac].sort((x, y) => x - y);
  if (arr[0] + arr[3] > arr[1] + arr[2]) {
    return 'Cơ cấu 4 khâu không thỏa điều kiện quay trọn vòng (Grashof) — nên dùng kéo tay hoặc chế độ lắc góc.';
  }
  return null;
}

export interface TuyChonGiaiDongHoc {
  // Góc tích lũy (rad) tính từ đầu vào chính tại thời điểm t
  thoi_gian_giay: number;
  // Khi người dùng cầm tay quay trực tiếp: map id_chi_tiet -> góc hiện tại
  ghi_de_goc_tay?: Record<string, number>;
  // Lưu nghiệm frame trước để bảo đảm liên tục nhánh nghiệm (chống nhảy hình)
  trang_thai_truoc?: KetQuaDongHoc | null;
}

export function giai_dong_hoc(
  du_an: DuAnCoKhi,
  tuy_chon: TuyChonGiaiDongHoc,
): KetQuaDongHoc {
  const map_ct = new Map<string, ChiTietCoKhi>();
  for (const ct of du_an.chi_tiet) map_ct.set(ct.id, ct);

  const ket_qua: Record<string, KetQuaChiTietDongHoc> = {};
  const canh_bao_chung: string[] = [];
  const rang_buoc_loi: Record<string, string> = {};
  const diem_quy_dao: Record<string, ToaDo2D> = {};

  // Bước 0: Khởi tạo mọi chi tiết ở vị trí gốc
  for (const ct of du_an.chi_tiet) {
    ket_qua[ct.id] = {
      id: ct.id,
      x: ct.vi_tri.x,
      y: ct.vi_tri.y,
      goc_rad: ct.goc_pha_rad,
      rpm_thuc: 0,
      ty_so_truyen: 0,
      van_toc_dai_mm_s: 0,
      cong_the_gioi: tinh_cong_the_gioi(ct, ct.vi_tri.x, ct.vi_tri.y, ct.goc_pha_rad),
      duoc_dan_dong: false,
    };
  }

  // Hỗ trợ đồng bộ vị trí khi 2 chi tiết có ràng buộc đồng tâm
  const nhom_dong_tam: Array<[string, string]> = [];
  for (const rb of du_an.rang_buoc) {
    if (rb.loai === 'dong_tam') {
      const ta = tach_tham_chieu(rb.a);
      const tb = tach_tham_chieu(rb.b);
      nhom_dong_tam.push([ta.chi_tiet_id, tb.chi_tiet_id]);
    }
  }

  // Bước 1: Áp đặt góc cho các nguồn động hoặc tay quay đang cầm kéo trực tiếp
  const hang_doi: string[] = [];
  const da_xet_goc = new Set<string>();
  const ghi_de = tuy_chon.ghi_de_goc_tay ?? {};

  const cap_nhat_ct = (id: string, x: number, y: number, goc_rad: number) => {
    const ct = map_ct.get(id);
    if (!ct) return;
    const kq = ket_qua[id];
    kq.x = x;
    kq.y = y;
    kq.goc_rad = goc_rad;
    kq.cong_the_gioi = tinh_cong_the_gioi(ct, x, y, goc_rad);
  };

  // Ưu tiên 1: Áp đặt góc cho các chi tiết người dùng đang cầm tay quay kéo trực tiếp
  for (const [id, goc_tay] of Object.entries(ghi_de)) {
    if (!map_ct.has(id)) continue;
    const truoc = tuy_chon.trang_thai_truoc?.chi_tiet[id];
    let rpm_tay = 0;
    if (truoc) {
      const d_goc = chuan_hoa_goc(goc_tay - truoc.goc_rad);
      rpm_tay = (d_goc / (Math.PI * 2)) * 60 * 60;
    }
    cap_nhat_ct(id, ket_qua[id].x, ket_qua[id].y, goc_tay);
    ket_qua[id].rpm_thuc = rpm_tay;
    ket_qua[id].ty_so_truyen = 1;
    ket_qua[id].duoc_dan_dong = true;
    da_xet_goc.add(id);
    hang_doi.push(id);
  }

  // Ưu tiên 2: Áp đặt góc cho nguồn động (bỏ qua nếu đang quay tay ở chi tiết khác)
  const co_quay_tay = Object.keys(ghi_de).length > 0;
  if (!co_quay_tay) {
    for (const nd of du_an.nguon_dong) {
      const ct = map_ct.get(nd.gan_vao);
      if (!ct || da_xet_goc.has(ct.id)) continue;
      const id = ct.id;
      let goc = ct.goc_pha_rad;
      let rpm_hien_tai = 0;

      if (nd.dang_bat) {
        const omega = (nd.toc_do_rpm * Math.PI * 2) / 60;
        if (nd.che_do === 'lac_goc') {
          const amp = ((nd.bien_do_lac_do ?? 45) * Math.PI) / 180;
          const center = ((nd.goc_trung_tam_do ?? 0) * Math.PI) / 180;
          const pha = omega * tuy_chon.thoi_gian_giay;
          goc = ct.goc_pha_rad + center + amp * Math.sin(pha) * nd.chieu;
          rpm_hien_tai = Math.cos(pha) * nd.toc_do_rpm * nd.chieu * (amp / Math.PI);
        } else {
          goc = ct.goc_pha_rad + omega * tuy_chon.thoi_gian_giay * nd.chieu;
          rpm_hien_tai = nd.toc_do_rpm * nd.chieu;
        }
      } else if (tuy_chon.trang_thai_truoc?.chi_tiet[id]) {
        goc = tuy_chon.trang_thai_truoc.chi_tiet[id].goc_rad;
      }

      cap_nhat_ct(id, ket_qua[id].x, ket_qua[id].y, goc);
      ket_qua[id].rpm_thuc = rpm_hien_tai;
      ket_qua[id].ty_so_truyen = 1;
      ket_qua[id].duoc_dan_dong = true;
      da_xet_goc.add(id);
      hang_doi.push(id);
    }
  }

  // Đồng bộ vị trí đồng tâm trước khi lan truyền quay (ưu tiên chi tiết cố định / trục)
  for (let lap = 0; lap < 3; lap++) {
    for (const [a_id, b_id] of nhom_dong_tam) {
      const a = map_ct.get(a_id);
      const b = map_ct.get(b_id);
      if (!a || !b) continue;
      if (a.co_dinh && !b.co_dinh) {
        cap_nhat_ct(b_id, ket_qua[a_id].x, ket_qua[a_id].y, ket_qua[b_id].goc_rad);
      } else if (b.co_dinh && !a.co_dinh) {
        cap_nhat_ct(a_id, ket_qua[b_id].x, ket_qua[b_id].y, ket_qua[a_id].goc_rad);
      } else {
        cap_nhat_ct(b_id, ket_qua[a_id].x, ket_qua[a_id].y, ket_qua[b_id].goc_rad);
      }
    }
  }

  // Tiền xử lý khóa phanh guốc (phanh_dai_guoc), ngắt ly hợp vấu (ly_hop_voc) và chốt hãm cóc (chot_ham_coc)
  const id_bi_phanh = new Set<string>();
  const ten_phanh_ham = new Map<string, string>();
  const id_ly_hop_ngat = new Set<string>();
  const che_do_coc_theo_banh = new Map<string, { che_do: 'mot_chieu' | 'dao_chieu'; ten_chot: string }>();

  for (const ct of du_an.chi_tiet) {
    if (ct.loai === 'phanh_dai_guoc' && ct.thong_so.dang_dong_khop === true) {
      id_bi_phanh.add(ct.id);
      ten_phanh_ham.set(ct.id, ct.ten);
    }
    if (ct.loai === 'ly_hop_voc' && ct.thong_so.dang_dong_khop === false) {
      id_ly_hop_ngat.add(ct.id);
    }
    if (ct.loai === 'chot_ham_coc' && (ct.thong_so.che_do_ham_coc ?? 'mot_chieu') !== 'mo_khoa') {
      const che_do = (ct.thong_so.che_do_ham_coc ?? 'mot_chieu') as 'mot_chieu' | 'dao_chieu';
      for (const khac of du_an.chi_tiet) {
        if (khac.loai !== 'banh_coc') continue;
        const co_lien_ket = du_an.rang_buoc.some(
          (r) =>
            (tach_tham_chieu(r.a).chi_tiet_id === ct.id && tach_tham_chieu(r.b).chi_tiet_id === khac.id) ||
            (tach_tham_chieu(r.b).chi_tiet_id === ct.id && tach_tham_chieu(r.a).chi_tiet_id === khac.id),
        );
        const gan_nhau =
          Math.hypot(ct.vi_tri.x - khac.vi_tri.x, ct.vi_tri.y - khac.vi_tri.y) <=
          (khac.thong_so.ban_kinh_coc ?? 48) + 52;
        if (co_lien_ket || gan_nhau) {
          che_do_coc_theo_banh.set(khac.id, { che_do, ten_chot: ct.ten });
        }
      }
    }
  }
  // Lan dấu khóa phanh sang các chi tiết đồng tâm trực tiếp với tang phanh
  for (const [a_id, b_id] of nhom_dong_tam) {
    if (id_bi_phanh.has(a_id)) {
      id_bi_phanh.add(b_id);
      ten_phanh_ham.set(b_id, ten_phanh_ham.get(a_id) ?? 'Phanh guốc');
    } else if (id_bi_phanh.has(b_id)) {
      id_bi_phanh.add(a_id);
      ten_phanh_ham.set(a_id, ten_phanh_ham.get(b_id) ?? 'Phanh guốc');
    }
  }

  // Nếu nguồn động đặt ngay trên bánh bị phanh hoặc bánh cóc bị chặn chiều -> khóa góc cũ & báo rõ
  for (const id_in of [...hang_doi]) {
    if (id_bi_phanh.has(id_in)) {
      const goc_giu = tuy_chon.trang_thai_truoc?.chi_tiet[id_in]?.goc_rad ?? map_ct.get(id_in)?.goc_pha_rad ?? 0;
      cap_nhat_ct(id_in, ket_qua[id_in].x, ket_qua[id_in].y, goc_giu);
      ket_qua[id_in].rpm_thuc = 0;
      const msg = `${ten_phanh_ham.get(id_in) ?? 'Phanh guốc'} đang hãm — trục truyền bị khóa.`;
      ket_qua[id_in].canh_bao = msg;
      if (!canh_bao_chung.includes(msg)) canh_bao_chung.push(msg);
    } else if (che_do_coc_theo_banh.has(id_in)) {
      const info_coc = che_do_coc_theo_banh.get(id_in)!;
      const rpm_in = ket_qua[id_in].rpm_thuc;
      const bi_chan =
        (info_coc.che_do === 'mot_chieu' && rpm_in < -0.05) ||
        (info_coc.che_do === 'dao_chieu' && rpm_in > 0.05);
      if (bi_chan) {
        const goc_giu = tuy_chon.trang_thai_truoc?.chi_tiet[id_in]?.goc_rad ?? map_ct.get(id_in)?.goc_pha_rad ?? 0;
        cap_nhat_ct(id_in, ket_qua[id_in].x, ket_qua[id_in].y, goc_giu);
        ket_qua[id_in].rpm_thuc = 0;
        const msg = `${info_coc.ten_chot} đang chặn chiều quay ngược của bánh cóc.`;
        ket_qua[id_in].canh_bao = msg;
        if (!canh_bao_chung.includes(msg)) canh_bao_chung.push(msg);
      }
    }
  }

  // Bước 2: Lan truyền chuyển động quay (BFS) qua đồng tâm, bánh răng, dây đai, Geneva
  const get_canh_truyen = (id: string) =>
    du_an.rang_buoc.filter((rb) => {
      if (
        rb.loai !== 'dong_tam' &&
        rb.loai !== 'an_khop_rang' &&
        rb.loai !== 'day_dai' &&
        rb.loai !== 'khop_geneva'
      ) {
        return false;
      }
      const ta = tach_tham_chieu(rb.a).chi_tiet_id;
      const tb = tach_tham_chieu(rb.b).chi_tiet_id;
      return ta === id || tb === id;
    });

  let idx_q = 0;
  while (idx_q < hang_doi.length) {
    const cur_id = hang_doi[idx_q++];
    const cur_ct = map_ct.get(cur_id);
    const cur_kq = ket_qua[cur_id];
    if (!cur_ct) continue;

    // Ly hợp vấu đang ngắt khớp -> chặn truyền chuyển động sang phía sau
    if (id_ly_hop_ngat.has(cur_id)) {
      const msg = `"${cur_ct.ten}" đang ngắt khớp — phía sau không nhận truyền động.`;
      cur_kq.canh_bao = msg;
      if (!canh_bao_chung.includes(msg)) canh_bao_chung.push(msg);
      continue;
    }

    for (const rb of get_canh_truyen(cur_id)) {
      const ta = tach_tham_chieu(rb.a).chi_tiet_id;
      const tb = tach_tham_chieu(rb.b).chi_tiet_id;
      const next_id = ta === cur_id ? tb : ta;
      const next_ct = map_ct.get(next_id);
      if (!next_ct || da_xet_goc.has(next_id)) continue;

      // Không lan truyền quay vào trục cố định trơn (chỉ dùng làm tâm định vị)
      if (rb.loai === 'dong_tam' && next_ct.loai === 'truc_tron') {
        continue;
      }

      // Phanh guốc đang hãm -> khóa cứng chi tiết bị động
      if (id_bi_phanh.has(next_id)) {
        const goc_giu = tuy_chon.trang_thai_truoc?.chi_tiet[next_id]?.goc_rad ?? next_ct.goc_pha_rad;
        cap_nhat_ct(next_id, ket_qua[next_id].x, ket_qua[next_id].y, goc_giu);
        ket_qua[next_id].rpm_thuc = 0;
        const msg = `${ten_phanh_ham.get(next_id) ?? 'Phanh guốc'} đang hãm — đã khóa quay.`;
        ket_qua[next_id].canh_bao = msg;
        if (!canh_bao_chung.includes(msg)) canh_bao_chung.push(msg);
        da_xet_goc.add(next_id);
        continue;
      }

      const d_theta = cur_kq.goc_rad - cur_ct.goc_pha_rad;
      const cur_truoc = tuy_chon.trang_thai_truoc?.chi_tiet[cur_id];
      const next_truoc = tuy_chon.trang_thai_truoc?.chi_tiet[next_id];

      if (rb.loai === 'dong_tam') {
        const next_goc = next_ct.goc_pha_rad + d_theta;
        cap_nhat_ct(next_id, cur_kq.x, cur_kq.y, next_goc);
        ket_qua[next_id].rpm_thuc = cur_kq.rpm_thuc;
        ket_qua[next_id].ty_so_truyen = cur_kq.ty_so_truyen;
        ket_qua[next_id].duoc_dan_dong = cur_kq.rpm_thuc !== 0;
        da_xet_goc.add(next_id);
        hang_doi.push(next_id);
      } else if (rb.loai === 'an_khop_rang') {
        // Hỗ trợ bánh răng trụ, vành răng trong, thanh răng, bánh răng khuyết, elip, trục vít, đĩa xích
        if (next_ct.loai === 'thanh_rang' && (cur_ct.loai === 'banh_rang_tru' || cur_ct.loai === 'banh_rang_khuyet')) {
          const r_pitch = tinh_ban_kinh_chia_banh_rang(cur_ct);
          const goc_rack_rad = ((next_ct.thong_so.goc_thanh_rang_do ?? 0) * Math.PI) / 180;
          const dich = d_theta * r_pitch;
          const nx = next_ct.vi_tri.x + Math.cos(goc_rack_rad) * dich;
          const ny = next_ct.vi_tri.y + Math.sin(goc_rack_rad) * dich;
          cap_nhat_ct(next_id, nx, ny, goc_rack_rad);
          ket_qua[next_id].dich_chuyen_mm = dich;
          ket_qua[next_id].van_toc_dai_mm_s = Math.abs((cur_kq.rpm_thuc * Math.PI * 2) / 60) * r_pitch;
          ket_qua[next_id].duoc_dan_dong = true;
          da_xet_goc.add(next_id);
          hang_doi.push(next_id);
        } else {
          let ratio = -1;
          const z_cur = Math.max(4, cur_ct.thong_so.so_rang ?? 18);
          const z_next = Math.max(4, next_ct.thong_so.so_rang ?? 18);
          const la_trong =
            rb.kieu_an_khop === 'trong' ||
            cur_ct.loai === 'banh_rang_trong' ||
            next_ct.loai === 'banh_rang_trong';
          let next_goc: number;

          if (cur_ct.loai === 'banh_rang_khuyet') {
            // Tích lũy góc liên tục từ khung trước để tránh nhảy cóc khi cung răng ăn khớp lại
            const cung_rad = ((cur_ct.thong_so.goc_cung_rang_do ?? 140) * Math.PI) / 180;
            const pha = ((cur_kq.goc_rad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            const dang_an = pha <= cung_rad;
            const sign = la_trong ? 1 : -1;
            ratio = dang_an ? (z_cur / z_next) * sign : 0;
            const prev_next_goc = next_truoc?.goc_rad ?? next_ct.goc_pha_rad;
            const d_in = cur_truoc ? chuan_hoa_goc(cur_kq.goc_rad - cur_truoc.goc_rad) : 0;
            next_goc = dang_an ? prev_next_goc + d_in * ratio : prev_next_goc;
          } else {
            if (cur_ct.loai === 'truc_vit_banh_vit') {
              ratio = (cur_ct.thong_so.so_dau_moi ?? 1) / z_next;
            } else if (next_ct.loai === 'truc_vit_banh_vit') {
              ratio = -1 / Math.max(4, z_next);
            } else {
              const sign = la_trong ? 1 : -1;
              ratio = (z_cur / z_next) * sign;
            }
            const bu_rang = la_trong ? 0 : Math.PI / z_next;
            const goc_noi = Math.atan2(
              next_ct.vi_tri.y - cur_ct.vi_tri.y,
              next_ct.vi_tri.x - cur_ct.vi_tri.x,
            );
            next_goc = goc_noi + Math.PI + bu_rang + (cur_kq.goc_rad - goc_noi) * ratio;
          }

          // Kiểm tra chốt hãm cóc nếu bánh bị động là bánh cóc
          const rpm_du_kien = cur_kq.rpm_thuc * ratio;
          const info_coc = che_do_coc_theo_banh.get(next_id);
          const bi_chan_coc =
            info_coc &&
            ((info_coc.che_do === 'mot_chieu' && rpm_du_kien < -0.05) ||
              (info_coc.che_do === 'dao_chieu' && rpm_du_kien > 0.05));
          if (bi_chan_coc && info_coc) {
            next_goc = next_truoc?.goc_rad ?? next_ct.goc_pha_rad;
            ket_qua[next_id].rpm_thuc = 0;
            const msg = `${info_coc.ten_chot} đang chặn chiều quay ngược.`;
            ket_qua[next_id].canh_bao = msg;
            if (!canh_bao_chung.includes(msg)) canh_bao_chung.push(msg);
          } else {
            ket_qua[next_id].rpm_thuc = rpm_du_kien;
          }

          cap_nhat_ct(next_id, ket_qua[next_id].x, ket_qua[next_id].y, next_goc);
          ket_qua[next_id].ty_so_truyen = cur_kq.ty_so_truyen * ratio;
          ket_qua[next_id].duoc_dan_dong = ket_qua[next_id].rpm_thuc !== 0;
          da_xet_goc.add(next_id);
          hang_doi.push(next_id);
        }
      } else if (rb.loai === 'day_dai') {
        const d_cur = Math.max(12, cur_ct.thong_so.duong_kinh_puly ?? 70);
        const d_next = Math.max(12, next_ct.thong_so.duong_kinh_puly ?? 70);
        const sign = rb.kieu_day_dai === 'cheo' ? -1 : 1;
        const ratio = (d_cur / d_next) * sign;
        const next_goc = next_ct.goc_pha_rad + d_theta * ratio;

        cap_nhat_ct(next_id, ket_qua[next_id].x, ket_qua[next_id].y, next_goc);
        ket_qua[next_id].rpm_thuc = cur_kq.rpm_thuc * ratio;
        ket_qua[next_id].ty_so_truyen = cur_kq.ty_so_truyen * ratio;
        ket_qua[next_id].duoc_dan_dong = true;
        da_xet_goc.add(next_id);
        hang_doi.push(next_id);
      } else if (rb.loai === 'khop_geneva') {
        if (
          cur_ct.thong_so.vai_tro_geneva === 'banh_chu_dong' &&
          next_ct.thong_so.vai_tro_geneva !== 'banh_chu_dong'
        ) {
          const n = next_ct.thong_so.so_ranh_geneva ?? 4;
          const goc_truc = Math.atan2(next_ct.vi_tri.y - cur_ct.vi_tri.y, next_ct.vi_tri.x - cur_ct.vi_tri.x);
          const { goc_chu_thap, dang_an_khop } = tinh_goc_geneva(
            cur_kq.goc_rad - goc_truc,
            n,
            goc_truc + Math.PI,
          );
          cap_nhat_ct(next_id, ket_qua[next_id].x, ket_qua[next_id].y, goc_chu_thap);
          ket_qua[next_id].rpm_thuc = dang_an_khop ? -cur_kq.rpm_thuc * (1 / n) : 0;
          ket_qua[next_id].ty_so_truyen = cur_kq.ty_so_truyen / n;
          ket_qua[next_id].duoc_dan_dong = true;
          da_xet_goc.add(next_id);
          hang_doi.push(next_id);
        }
      }
    }
  }

  // Bước 3: Giải cam → cần đẩy tuyến tính (theo_cam)
  for (const rb of du_an.rang_buoc) {
    if (rb.loai !== 'theo_cam') continue;
    const cam_id = tach_tham_chieu(rb.a).chi_tiet_id;
    const fol_id = tach_tham_chieu(rb.b).chi_tiet_id;
    const cam_ct = map_ct.get(cam_id);
    const fol_ct = map_ct.get(fol_id);
    if (!cam_ct || !fol_ct) continue;

    const cam_kq = ket_qua[cam_id];
    const goc_day_rad = ((fol_ct.thong_so.goc_day_do ?? -90) * Math.PI) / 180;
    const huong_x = Math.cos(goc_day_rad);
    const huong_y = Math.sin(goc_day_rad);

    // Góc cực cục bộ trên đĩa cam tương ứng với phương cần đẩy
    const theta_cuc_bo = goc_day_rad - cam_kq.goc_rad;
    const r0 = cam_ct.thong_so.ban_kinh_co_so ?? 36;
    const h = cam_ct.thong_so.bien_do_nang ?? 20;
    const bien_dang = cam_ct.thong_so.bien_dang_cam ?? 'lech_tam';
    const r_cam = tinh_ban_kinh_cam(bien_dang, r0, h, theta_cuc_bo);

    const kieu_dau = fol_ct.thong_so.kieu_dau_tiep_xuc ?? 'con_lan';
    const bu_con_lan = kieu_dau === 'con_lan' ? 6 : 0;
    const tx = cam_kq.x + huong_x * (r_cam + bu_con_lan);
    const ty = cam_kq.y + huong_y * (r_cam + bu_con_lan);

    const fol_kq = ket_qua[fol_id];
    const truoc = tuy_chon.trang_thai_truoc?.chi_tiet[fol_id];
    if (truoc) {
      fol_kq.van_toc_dai_mm_s = Math.hypot(tx - truoc.x, ty - truoc.y) * 60;
    }
    fol_kq.dich_chuyen_mm = r_cam - r0;
    fol_kq.duoc_dan_dong = cam_kq.duoc_dan_dong;
    fol_kq.ty_so_truyen = cam_kq.ty_so_truyen;
    fol_kq.rpm_thuc = cam_kq.rpm_thuc;
    cap_nhat_ct(fol_id, tx, ty, goc_day_rad);
  }

  // Bước 4: Giải cơ cấu vòng kín qua thanh truyền (khop_chot)
  // Hỗ trợ tự động nhận diện:
  // (a) Tay quay – Con trượt (một đầu thanh nối gắn vào chi tiết đã giải, đầu kia gắn con trượt)
  // (b) Cơ cấu 4 khâu bản lề (hai đầu thanh nối hoặc thanh nối + cần lắc quay quanh chốt đất)
  const rb_chot = du_an.rang_buoc.filter((rb) => rb.loai === 'khop_chot');
  const thanh_da_giai = new Set<string>();

  // Nhóm các ràng buộc chốt theo thanh nối
  const cong_theo_thanh = new Map<string, Array<{ rb_id: string; cong_thanh: string; kia_id: string; cong_kia: string; nhanh?: 1 | -1 }>>();
  for (const rb of rb_chot) {
    const ta = tach_tham_chieu(rb.a);
    const tb = tach_tham_chieu(rb.b);
    const cta = map_ct.get(ta.chi_tiet_id);
    const ctb = map_ct.get(tb.chi_tiet_id);
    if (!cta || !ctb) continue;

    if (cta.loai === 'thanh_noi' && ctb.loai !== 'thanh_noi') {
      const list = cong_theo_thanh.get(cta.id) ?? [];
      list.push({ rb_id: rb.id, cong_thanh: ta.cong_id, kia_id: ctb.id, cong_kia: tb.cong_id, nhanh: rb.nhanh_nghiem });
      cong_theo_thanh.set(cta.id, list);
    } else if (ctb.loai === 'thanh_noi' && cta.loai !== 'thanh_noi') {
      const list = cong_theo_thanh.get(ctb.id) ?? [];
      list.push({ rb_id: rb.id, cong_thanh: tb.cong_id, kia_id: cta.id, cong_kia: ta.cong_id, nhanh: rb.nhanh_nghiem });
      cong_theo_thanh.set(ctb.id, list);
    } else if (cta.loai === 'thanh_noi' && ctb.loai === 'thanh_noi') {
      // Hai thanh nối trực tiếp (ví dụ cơ cấu 4 khâu: tay truyền nối với cần lắc!)
      const listA = cong_theo_thanh.get(cta.id) ?? [];
      listA.push({ rb_id: rb.id, cong_thanh: ta.cong_id, kia_id: ctb.id, cong_kia: tb.cong_id, nhanh: rb.nhanh_nghiem });
      cong_theo_thanh.set(cta.id, listA);

      const listB = cong_theo_thanh.get(ctb.id) ?? [];
      listB.push({ rb_id: rb.id, cong_thanh: tb.cong_id, kia_id: cta.id, cong_kia: ta.cong_id, nhanh: rb.nhanh_nghiem });
      cong_theo_thanh.set(ctb.id, listB);
    }
  }

  // Duyệt nhiều vòng để lan truyền tự do các chuỗi liên hoàn
  for (let pass = 0; pass < 4; pass++) {
    for (const [thanh_id, ds_noi] of cong_theo_thanh.entries()) {
      if (thanh_da_giai.has(thanh_id)) continue;
      const thanh_ct = map_ct.get(thanh_id);
      if (!thanh_ct) continue;
      const L = Math.max(20, thanh_ct.thong_so.chieu_dai ?? 120);

      const noi_a = ds_noi.find((n) => n.cong_thanh === 'lo_a');
      const noi_b = ds_noi.find((n) => n.cong_thanh === 'lo_b');
      if (!noi_a || !noi_b) continue;

      const ct_a = map_ct.get(noi_a.kia_id);
      const ct_b = map_ct.get(noi_b.kia_id);
      if (!ct_a || !ct_b) continue;

      // Trường hợp 1: đầu A biết tọa độ (đã dẫn động / cố định), đầu B là con trượt
      const xu_ly_tay_quay_con_truot = (
        id_nguon: string,
        cong_nguon: string,
        id_truot: string,
        rb_id: string,
        dao_chieu_thanh: boolean,
        nhanh?: 1 | -1,
      ) => {
        if (!da_xet_goc.has(id_nguon) && !map_ct.get(id_nguon)?.co_dinh) return false;
        const truot_ct = map_ct.get(id_truot);
        if (!truot_ct) return false;
        const p_a = ket_qua[id_nguon].cong_the_gioi[cong_nguon] ?? ket_qua[id_nguon].cong_the_gioi['tam'];
        if (!p_a) return false;

        const goc_ranh_rad = ((truot_ct.thong_so.goc_ranh_do ?? 0) * Math.PI) / 180;
        const ux = Math.cos(goc_ranh_rad);
        const uy = Math.sin(goc_ranh_rad);
        const p0 = truot_ct.vi_tri;

        const nghiem = giao_tron_duong_thang(p_a, L, p0, ux, uy);
        if (nghiem.length === 0) {
          const msg = `Thanh truyền "${thanh_ct.ten}" quá ngắn để tới rãnh trượt "${truot_ct.ten}".`;
          rang_buoc_loi[rb_id] = msg;
          ket_qua[thanh_id].canh_bao = msg;
          canh_bao_chung.push(msg);
          return false;
        }

        // Chọn nghiệm liên tục với frame trước để không bao giờ bị nhảy phía
        let p_b = nghiem[0];
        const truoc_truot = tuy_chon.trang_thai_truoc?.chi_tiet[id_truot];
        if (nghiem.length === 2) {
          if (truoc_truot) {
            const d0 = Math.hypot(nghiem[0].x - truoc_truot.x, nghiem[0].y - truoc_truot.y);
            const d1 = Math.hypot(nghiem[1].x - truoc_truot.x, nghiem[1].y - truoc_truot.y);
            p_b = d0 <= d1 ? nghiem[0] : nghiem[1];
          } else {
            p_b = (nhanh ?? 1) === 1 ? nghiem[0] : nghiem[1];
          }
        }

        const goc_thanh = dao_chieu_thanh
          ? Math.atan2(p_a.y - p_b.y, p_a.x - p_b.x)
          : Math.atan2(p_b.y - p_a.y, p_b.x - p_a.x);
        const origin_thanh = dao_chieu_thanh ? p_b : p_a;

        const dich_truot = (p_b.x - p0.x) * ux + (p_b.y - p0.y) * uy;
        const max_dich = (truot_ct.thong_so.chieu_dai_ranh ?? 180) * 0.5;
        if (Math.abs(dich_truot) > max_dich + 4) {
          ket_qua[id_truot].canh_bao = `Con trượt "${truot_ct.ten}" vượt chiều dài rãnh (nên tăng rãnh).`;
        }

        const truoc_b = tuy_chon.trang_thai_truoc?.chi_tiet[id_truot];
        const v_dai = truoc_b ? Math.hypot(p_b.x - truoc_b.x, p_b.y - truoc_b.y) * 60 : 0;

        cap_nhat_ct(id_truot, p_b.x, p_b.y, goc_ranh_rad);
        ket_qua[id_truot].dich_chuyen_mm = dich_truot;
        ket_qua[id_truot].van_toc_dai_mm_s = v_dai;
        ket_qua[id_truot].duoc_dan_dong = ket_qua[id_nguon].duoc_dan_dong;

        cap_nhat_ct(thanh_id, origin_thanh.x, origin_thanh.y, goc_thanh);
        ket_qua[thanh_id].duoc_dan_dong = ket_qua[id_nguon].duoc_dan_dong;
        ket_qua[thanh_id].van_toc_dai_mm_s = v_dai;

        thanh_da_giai.add(thanh_id);
        return true;
      };

      if (ct_b.loai === 'con_truot' && xu_ly_tay_quay_con_truot(ct_a.id, noi_a.cong_kia, ct_b.id, noi_b.rb_id, false, noi_b.nhanh)) {
        continue;
      }
      if (ct_a.loai === 'con_truot' && xu_ly_tay_quay_con_truot(ct_b.id, noi_b.cong_kia, ct_a.id, noi_a.rb_id, true, noi_a.nhanh)) {
        continue;
      }

      // Trường hợp 2: Cơ cấu 4 khâu bản lề — thanh nối này nối từ tay quay A tới cần lắc B (là 1 thanh_noi khác đã ghim vào trục cố định)
      const thu_giai_4_khau = (
        id_nguon: string,
        cong_nguon: string,
        id_can_lac: string,
        cong_can_lac: string,
        rb_id: string,
        dao_chieu: boolean,
        nhanh?: 1 | -1,
      ) => {
        if (!da_xet_goc.has(id_nguon)) return false;
        const can_lac_ct = map_ct.get(id_can_lac);
        if (!can_lac_ct || can_lac_ct.loai !== 'thanh_noi' || thanh_da_giai.has(id_can_lac)) return false;

        // Tìm chốt cố định (trục tròn) gắn với đầu còn lại của cần lắc
        const ds_can_lac = cong_theo_thanh.get(id_can_lac) ?? [];
        const cong_kia_can = cong_can_lac === 'lo_a' ? 'lo_b' : 'lo_a';
        const neo_dat = ds_can_lac.find((n) => n.cong_thanh === cong_kia_can && map_ct.get(n.kia_id)?.co_dinh);
        if (!neo_dat) return false;

        const p_a = ket_qua[id_nguon].cong_the_gioi[cong_nguon] ?? ket_qua[id_nguon].cong_the_gioi['tam'];
        const p_o4 = ket_qua[neo_dat.kia_id].cong_the_gioi[neo_dat.cong_kia] ?? ket_qua[neo_dat.kia_id].cong_the_gioi['tam'];
        if (!p_a || !p_o4) return false;

        const r_can_lac = Math.max(20, can_lac_ct.thong_so.chieu_dai ?? 90);
        const nghiem = giao_hai_duong_tron(p_a, L, p_o4, r_can_lac);
        if (nghiem.length === 0) {
          const msg = `Cơ cấu 4 khâu vượt tầm với giữa "${thanh_ct.ten}" (${L}mm) và "${can_lac_ct.ten}" (${r_can_lac}mm).`;
          rang_buoc_loi[rb_id] = msg;
          ket_qua[thanh_id].canh_bao = msg;
          canh_bao_chung.push(msg);
          return false;
        }

        let p_b = nghiem[0];
        const truoc_can = tuy_chon.trang_thai_truoc?.chi_tiet[id_can_lac]?.cong_the_gioi[cong_can_lac];
        if (nghiem.length === 2) {
          if (truoc_can) {
            const d0 = Math.hypot(nghiem[0].x - truoc_can.x, nghiem[0].y - truoc_can.y);
            const d1 = Math.hypot(nghiem[1].x - truoc_can.x, nghiem[1].y - truoc_can.y);
            p_b = d0 <= d1 ? nghiem[0] : nghiem[1];
          } else {
            p_b = (nhanh ?? 1) === 1 ? nghiem[0] : nghiem[1];
          }
        }

        // Đặt thanh truyền
        const origin_thanh = dao_chieu ? p_b : p_a;
        const goc_thanh = dao_chieu
          ? Math.atan2(p_a.y - p_b.y, p_a.x - p_b.x)
          : Math.atan2(p_b.y - p_a.y, p_b.x - p_a.x);
        cap_nhat_ct(thanh_id, origin_thanh.x, origin_thanh.y, goc_thanh);
        ket_qua[thanh_id].duoc_dan_dong = ket_qua[id_nguon].duoc_dan_dong;

        // Đặt cần lắc
        const origin_can = cong_kia_can === 'lo_a' ? p_o4 : p_b;
        const goc_can =
          cong_kia_can === 'lo_a'
            ? Math.atan2(p_b.y - p_o4.y, p_b.x - p_o4.x)
            : Math.atan2(p_o4.y - p_b.y, p_o4.x - p_b.x);
        cap_nhat_ct(id_can_lac, origin_can.x, origin_can.y, goc_can);
        ket_qua[id_can_lac].duoc_dan_dong = ket_qua[id_nguon].duoc_dan_dong;

        const truoc_goc_can = tuy_chon.trang_thai_truoc?.chi_tiet[id_can_lac]?.goc_rad;
        if (truoc_goc_can !== undefined) {
          ket_qua[id_can_lac].rpm_thuc = (chuan_hoa_goc(goc_can - truoc_goc_can) / (Math.PI * 2)) * 60 * 60;
        }

        // Kiểm tra Grashof (chỉ cảnh báo thông tin nếu không quay trọn vòng)
        const nguon_ct = map_ct.get(id_nguon);
        if (nguon_ct?.loai === 'tay_quay') {
          const d_dat = Math.hypot(p_o4.x - ket_qua[id_nguon].x, p_o4.y - ket_qua[id_nguon].y);
          const l_tq = nguon_ct.thong_so.chieu_dai ?? 50;
          const canh_bao_g = kiem_tra_grashof(d_dat, l_tq, L, r_can_lac);
          if (canh_bao_g && !canh_bao_chung.includes(canh_bao_g)) {
            canh_bao_chung.push(canh_bao_g);
          }
        }

        thanh_da_giai.add(thanh_id);
        thanh_da_giai.add(id_can_lac);
        da_xet_goc.add(id_can_lac);
        return true;
      };

      if (thu_giai_4_khau(ct_a.id, noi_a.cong_kia, ct_b.id, noi_b.cong_kia, noi_b.rb_id, false, noi_b.nhanh)) {
        continue;
      }
      if (thu_giai_4_khau(ct_b.id, noi_b.cong_kia, ct_a.id, noi_a.cong_kia, noi_a.rb_id, true, noi_a.nhanh)) {
        continue;
      }

      // Trường hợp 3: Thanh nối bất kỳ giữa 2 điểm đã biết vị trí (tự do kéo)
      const p_a = ket_qua[ct_a.id]?.cong_the_gioi[noi_a.cong_kia];
      const p_b = ket_qua[ct_b.id]?.cong_the_gioi[noi_b.cong_kia];
      if (p_a && p_b) {
        const goc_ab = Math.atan2(p_b.y - p_a.y, p_b.x - p_a.x);
        const d_thuc = Math.hypot(p_b.x - p_a.x, p_b.y - p_a.y);
        cap_nhat_ct(thanh_id, p_a.x, p_a.y, goc_ab);
        if (Math.abs(d_thuc - L) > 10) {
          const msg = `Khoảng cách hai chốt (${Math.round(d_thuc)}mm) lệch khỏi chiều dài thanh "${thanh_ct.ten}" (${L}mm).`;
          rang_buoc_loi[noi_b.rb_id] = msg;
          ket_qua[thanh_id].canh_bao = msg;
        }
        thanh_da_giai.add(thanh_id);
      }
    }
  }

  // Bước 4b: Cập nhật động học đặc thù cho điều tốc Watt, thoát mỏ neo, vít me, xi-lanh/van và lò xo co giãn động
  const goc_ref_dau_vao = du_an.nguon_dong[0]
    ? (ket_qua[du_an.nguon_dong[0].gan_vao]?.goc_rad ?? 0)
    : tuy_chon.thoi_gian_giay;
  for (const ct of du_an.chi_tiet) {
    const kq = ket_qua[ct.id];
    if (!kq) continue;
    if (ct.loai === 'bo_dieu_toc_watt') {
      const toc_do_abs = Math.abs(kq.rpm_thuc || du_an.nguon_dong[0]?.toc_do_rpm || 18);
      kq.trang_thai_phu = Math.min(1, Math.max(0.08, toc_do_abs / 75));
    } else if (ct.loai === 'khop_thoat_neo') {
      const so_rang = ct.thong_so.so_rang_thoat ?? 15;
      kq.trang_thai_phu = Math.sin(goc_ref_dau_vao * (so_rang * 0.5)) * 0.24;
    } else if (ct.loai === 'vit_me_dai_oc') {
      const buoc = ct.thong_so.buoc_ren_mm ?? 8;
      const L = (ct.thong_so.chieu_dai_vit ?? 136) * 0.35;
      kq.dich_chuyen_mm = Math.sin(goc_ref_dau_vao * 0.5) * Math.min(L, buoc * 5);
    } else if (ct.loai === 'van_truot' && !kq.dich_chuyen_mm) {
      const h = (ct.thong_so.hanh_trinh_mm ?? 36) * 0.38;
      kq.dich_chuyen_mm = Math.sin(goc_ref_dau_vao) * h;
    } else if (ct.loai === 'xy_lanh_piston' && !kq.dich_chuyen_mm) {
      const h = (ct.thong_so.hanh_trinh_mm ?? 64) * 0.34;
      kq.dich_chuyen_mm = Math.sin(goc_ref_dau_vao) * h;
    } else if (ct.loai === 'lo_xo') {
      // Nếu lò xo được nối 2 đầu qua khop_chot thì tự co giãn đúng khoảng cách 2 chốt
      const ds = rb_chot.filter(
        (r) =>
          tach_tham_chieu(r.a).chi_tiet_id === ct.id ||
          tach_tham_chieu(r.b).chi_tiet_id === ct.id,
      );
      let p_a: ToaDo2D | null = null;
      let p_b: ToaDo2D | null = null;
      for (const r of ds) {
        const ta = tach_tham_chieu(r.a);
        const tb = tach_tham_chieu(r.b);
        const cong_lx = ta.chi_tiet_id === ct.id ? ta.cong_id : tb.cong_id;
        const kia = ta.chi_tiet_id === ct.id ? tb : ta;
        const pt = ket_qua[kia.chi_tiet_id]?.cong_the_gioi[kia.cong_id];
        if (!pt) continue;
        if (cong_lx === 'dau_a') p_a = pt;
        if (cong_lx === 'dau_b') p_b = pt;
      }
      if (p_a && p_b) {
        const dai = Math.max(18, Math.hypot(p_b.x - p_a.x, p_b.y - p_a.y));
        const goc = Math.atan2(p_b.y - p_a.y, p_b.x - p_a.x);
        kq.chieu_dai_thuc_mm = dai;
        cap_nhat_ct(ct.id, p_a.x, p_a.y, goc);
        kq.duoc_dan_dong = true;
      }
    }
  }

  // Bước 5: Ghi nhận tọa độ các điểm cần vẽ vệt quỹ đạo (Trace Path)
  for (const ref of du_an.theo_doi_quy_dao) {
    const t = tach_tham_chieu(ref);
    const kq = ket_qua[t.chi_tiet_id];
    const diem = kq?.cong_the_gioi[t.cong_id];
    if (diem) {
      diem_quy_dao[ref] = { x: diem.x, y: diem.y };
    }
  }

  return {
    chi_tiet: ket_qua,
    canh_bao_chung,
    rang_buoc_loi,
    diem_quy_dao,
  };
}

// Tính danh sách gợi ý bắt dính khi di chuyển chi tiết trong sân khấu 2D
export interface GoiYBatDinh {
  x: number;
  y: number;
  loai: 'dong_tam' | 'an_khop_rang' | 'luoi';
  muc_tieu_id?: string;
  nhan?: string;
}

const TAP_BANH_RANG_SNAP = new Set([
  'banh_rang_tru',
  'banh_rang_khuyet',
  'banh_rang_ellip',
  'banh_xich',
  'cap_banh_rang_cheo',
  'banh_rang_con',
]);

export function tinh_bat_dinh_2d(
  chi_tiet_dang_keo: ChiTietCoKhi,
  vi_tri_muon: ToaDo2D,
  tat_ca: ChiTietCoKhi[],
  buoc_luoi = 10,
  bat_snap = true,
): GoiYBatDinh {
  // Khi tắt bắt dính (hoặc giữ Alt khi kéo) -> di chuyển tự do bước mịn 0.5 mm, không tự tạo liên kết
  if (!bat_snap) {
    return {
      x: Math.round(vi_tri_muon.x * 2) / 2,
      y: Math.round(vi_tri_muon.y * 2) / 2,
      loai: 'luoi',
    };
  }

  const nguong_dong_tam = 22;
  const nguong_an_khop = 20;

  // 1. Ưu tiên bắt đồng tâm vào trục hoặc chi tiết quay gần nhất
  for (const other of tat_ca) {
    if (other.id === chi_tiet_dang_keo.id) continue;
    const d = Math.hypot(vi_tri_muon.x - other.vi_tri.x, vi_tri_muon.y - other.vi_tri.y);
    if (d <= nguong_dong_tam && other.loai !== 'thanh_noi' && other.loai !== 'con_truot') {
      return {
        x: other.vi_tri.x,
        y: other.vi_tri.y,
        loai: 'dong_tam',
        muc_tieu_id: other.id,
        nhan: `Đồng tâm với ${other.ten}`,
      };
    }
  }

  // 2. Tự động căn khoảng cách ăn khớp (Auto-Pitch) cho các loại bánh răng phổ biến
  if (TAP_BANH_RANG_SNAP.has(chi_tiet_dang_keo.loai)) {
    for (const other of tat_ca) {
      if (other.id === chi_tiet_dang_keo.id || !TAP_BANH_RANG_SNAP.has(other.loai)) continue;
      const d_chuan = tinh_khoang_cach_an_khop_rang(chi_tiet_dang_keo, other);
      const dx = vi_tri_muon.x - other.vi_tri.x;
      const dy = vi_tri_muon.y - other.vi_tri.y;
      const d = Math.hypot(dx, dy);
      if (Math.abs(d - d_chuan) <= nguong_an_khop && d > 1) {
        const angle = Math.atan2(dy, dx);
        const angle_snap = Math.round(angle / (Math.PI / 12)) * (Math.PI / 12);
        return {
          x: Math.round(other.vi_tri.x + Math.cos(angle_snap) * d_chuan),
          y: Math.round(other.vi_tri.y + Math.sin(angle_snap) * d_chuan),
          loai: 'an_khop_rang',
          muc_tieu_id: other.id,
          nhan: `Ăn khớp ${other.ten} (d = ${d_chuan.toFixed(1)} mm)`,
        };
      }
    }
  }

  // 3. Tự căn thanh răng sát vòng chia của bánh răng trụ gần nhất
  if (chi_tiet_dang_keo.loai === 'thanh_rang') {
    for (const other of tat_ca) {
      if (other.id === chi_tiet_dang_keo.id || other.loai !== 'banh_rang_tru') continue;
      const m_p = other.thong_so.mo_dun ?? 4;
      const r_pitch = tinh_ban_kinh_chia_banh_rang(other);
      const y_chuan = other.vi_tri.y + r_pitch + m_p * 1.4;
      if (
        Math.abs(vi_tri_muon.x - other.vi_tri.x) <= 60 &&
        Math.abs(vi_tri_muon.y - y_chuan) <= 18
      ) {
        return {
          x: other.vi_tri.x,
          y: Math.round(y_chuan),
          loai: 'an_khop_rang',
          muc_tieu_id: other.id,
          nhan: `Ăn khớp thanh răng với ${other.ten}`,
        };
      }
    }
  }

  // 4. Bắt lưới tọa độ mm
  return {
    x: Math.round(vi_tri_muon.x / buoc_luoi) * buoc_luoi,
    y: Math.round(vi_tri_muon.y / buoc_luoi) * buoc_luoi,
    loai: 'luoi',
  };
}
