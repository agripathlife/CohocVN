import React, { useMemo, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  Copy,
  Crosshair,
  FlipVertical2,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import type { CapVaChamThucTe } from '../cokhi/bo_kiem_tra_va_cham';
import {
  lay_diem_bien_dang_cam,
  tach_tham_chieu,
  tao_diem_vong_day_dai,
  tao_tham_chieu,
  tim_nhom_chot_chung,
  tinh_bat_dinh_2d,
  type GoiYBatDinh,
} from '../cokhi/bo_giai_dong_hoc';
import {
  DANH_MUC_VAT_LIEU,
  tinh_ban_kinh_chia_banh_rang,
  type ChiTietCoKhi,
  type ChotDangChon,
  type DuAnCoKhi,
  type KetQuaDongHoc,
  type MatPhangLamViec,
  type ToaDo2D,
} from '../cokhi/kieu_du_lieu';
import { ve_chi_tiet_2d_bo_sung } from './VeChiTiet2DBoSung';

export type CongCu2D =
  | 'quay_tay'
  | 'chon_keo'
  | 'noi_thanh'
  | 'day_dai'
  | 'an_khop_rang'
  | 'theo_cam'
  | 'quy_dao';

interface Props {
  du_an: DuAnCoKhi;
  dong_hoc: KetQuaDongHoc;
  lich_su_quy_dao: Record<string, ToaDo2D[]>;
  cong_cu: CongCu2D;
  chi_tiet_chon_id: string | null;
  danh_sach_chon_ids: string[];
  rang_buoc_chon_id: string | null;
  hien_quy_dao: boolean;
  bat_smart_snap: boolean;
  va_cham_thuc_te?: CapVaChamThucTe[];
  on_chon_chi_tiet: (id: string | null) => void;
  on_chon_nhieu: (ids: string[]) => void;
  on_chon_rang_buoc: (id: string | null) => void;
  on_bat_dau_keo: () => void;
  on_cap_nhat_vi_tri: (id: string, x: number, y: number, goi_y?: GoiYBatDinh) => void;
  on_di_chuyen_nhom: (id_chinh: string, dx: number, dy: number) => void;
  on_nhan_doi: () => void;
  on_xoay_nhom: (goc_do: number) => void;
  on_lat_mat_chon: () => void;
  on_can_giong: (kieu: 'ngang' | 'doc' | 'dong_tam') => void;
  on_xoa_nhom: () => void;
  on_quay_tay: (chi_tiet_id: string, goc_rad: number) => void;
  on_ket_thuc_quay_tay: () => void;
  on_chon_cong_noi: (ref: string) => void;
  on_bam_chi_tiet_cong_cu: (chi_tiet_id: string) => void;
  cho_ket_noi_tu: string | null;
  thong_bao_cong_cu: string | null;
  mat_phang?: MatPhangLamViec;
  on_doi_mat_phang?: (mp: MatPhangLamViec) => void;
  chot_chon?: ChotDangChon | null;
  on_chon_chot?: (chot: ChotDangChon | null) => void;
  on_di_chuyen_chot?: (ct_id: string, cong_id: string, rx: number, ry: number) => void;
  on_cap_nhat_vi_tri_z?: (ct_id: string, z_mm: number) => void;
}

// Tạo chuỗi path SVG cho bánh răng trụ răng thẳng
function tao_duong_banh_rang(so_rang: number, mo_dun: number): string {
  const z = Math.max(6, Math.min(80, Math.round(so_rang)));
  const r_pitch = (mo_dun * z) / 2;
  const r_add = r_pitch + mo_dun * 0.92;
  const r_ded = Math.max(6, r_pitch - mo_dun * 1.15);
  const step = (Math.PI * 2) / z;
  const parts: string[] = [];

  for (let i = 0; i < z; i++) {
    const base = i * step;
    const a1 = base - step * 0.34;
    const a2 = base - step * 0.19;
    const a3 = base + step * 0.19;
    const a4 = base + step * 0.34;
    const p1x = r_ded * Math.cos(a1);
    const p1y = r_ded * Math.sin(a1);
    const p2x = r_add * Math.cos(a2);
    const p2y = r_add * Math.sin(a2);
    const p3x = r_add * Math.cos(a3);
    const p3y = r_add * Math.sin(a3);
    const p4x = r_ded * Math.cos(a4);
    const p4y = r_ded * Math.sin(a4);
    if (i === 0) {
      parts.push(`M ${p1x.toFixed(2)} ${p1y.toFixed(2)}`);
    } else {
      parts.push(`L ${p1x.toFixed(2)} ${p1y.toFixed(2)}`);
    }
    parts.push(`L ${p2x.toFixed(2)} ${p2y.toFixed(2)}`);
    parts.push(`L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`);
    parts.push(`L ${p4x.toFixed(2)} ${p4y.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

// Tạo đường SVG đĩa chữ thập Geneva chân thực
function tao_duong_dia_geneva(so_ranh: number, ban_kinh: number): string {
  const n = Math.max(3, Math.min(12, Math.round(so_ranh)));
  const r_ngoai = ban_kinh;
  const r_ranh_sau = ban_kinh * 0.32;
  const w_ranh = Math.max(5.5, ban_kinh * 0.085);
  const step = (Math.PI * 2) / n;
  const half_ang = Math.asin(Math.min(0.45, w_ranh / r_ngoai));
  const cmds: string[] = [];

  for (let i = 0; i < n; i++) {
    const center = i * step;
    const a_start = center - half_ang;
    const a_end = center + half_ang;
    const a_next = (i + 1) * step - half_ang;
    const ux = Math.cos(center);
    const uy = Math.sin(center);
    const nx = -uy;
    const ny = ux;

    const p_in1x = ux * r_ngoai * Math.cos(half_ang) - nx * w_ranh;
    const p_in1y = uy * r_ngoai * Math.cos(half_ang) - ny * w_ranh;
    const p_bot1x = ux * r_ranh_sau - nx * w_ranh;
    const p_bot1y = uy * r_ranh_sau - ny * w_ranh;
    const p_bot2x = ux * r_ranh_sau + nx * w_ranh;
    const p_bot2y = uy * r_ranh_sau + ny * w_ranh;
    const p_in2x = ux * r_ngoai * Math.cos(half_ang) + nx * w_ranh;
    const p_in2y = uy * r_ngoai * Math.cos(half_ang) + ny * w_ranh;

    const p_next_x = r_ngoai * Math.cos(a_next);
    const p_next_y = r_ngoai * Math.sin(a_next);

    if (i === 0) {
      cmds.push(`M ${p_in1x.toFixed(2)} ${p_in1y.toFixed(2)}`);
    } else {
      cmds.push(`L ${p_in1x.toFixed(2)} ${p_in1y.toFixed(2)}`);
    }
    cmds.push(`L ${p_bot1x.toFixed(2)} ${p_bot1y.toFixed(2)}`);
    cmds.push(
      `A ${w_ranh.toFixed(2)} ${w_ranh.toFixed(2)} 0 0 0 ${p_bot2x.toFixed(2)} ${p_bot2y.toFixed(2)}`,
    );
    cmds.push(`L ${p_in2x.toFixed(2)} ${p_in2y.toFixed(2)}`);
    // Cung khóa lõm giữa hai cánh chữ thập
    const mid = (a_end + a_next) / 2;
    const r_lom = r_ngoai * 0.72;
    cmds.push(
      `Q ${(Math.cos(mid) * r_lom).toFixed(2)} ${(Math.sin(mid) * r_lom).toFixed(2)} ${p_next_x.toFixed(2)} ${p_next_y.toFixed(2)}`,
    );
    void a_start;
  }
  cmds.push('Z');
  return cmds.join(' ');
}

// Tạo đường SVG vành răng trong (mặt cắt rỗng có răng hướng vào tâm)
function tao_duong_vanh_rang_trong(so_rang: number, mo_dun: number, be_day_vanh: number): string {
  const z = Math.max(12, Math.min(90, Math.round(so_rang)));
  const r_pitch = (mo_dun * z) / 2;
  const r_ngoai = r_pitch + be_day_vanh;
  const r_din = Math.max(10, r_pitch - mo_dun * 0.9);
  const r_day = r_pitch + mo_dun * 1.1;
  const step = (Math.PI * 2) / z;
  const outer = `M ${r_ngoai.toFixed(2)} 0 A ${r_ngoai.toFixed(2)} ${r_ngoai.toFixed(2)} 0 1 0 ${(-r_ngoai).toFixed(2)} 0 A ${r_ngoai.toFixed(2)} ${r_ngoai.toFixed(2)} 0 1 0 ${r_ngoai.toFixed(2)} 0 Z`;

  const inner: string[] = [];
  for (let i = 0; i < z; i++) {
    const base = i * step;
    const a1 = base - step * 0.34;
    const a2 = base - step * 0.18;
    const a3 = base + step * 0.18;
    const a4 = base + step * 0.34;
    const p1x = r_day * Math.cos(a1);
    const p1y = r_day * Math.sin(a1);
    const p2x = r_din * Math.cos(a2);
    const p2y = r_din * Math.sin(a2);
    const p3x = r_din * Math.cos(a3);
    const p3y = r_din * Math.sin(a3);
    const p4x = r_day * Math.cos(a4);
    const p4y = r_day * Math.sin(a4);
    inner.push(`${i === 0 ? 'M' : 'L'} ${p1x.toFixed(2)} ${p1y.toFixed(2)}`);
    inner.push(`L ${p2x.toFixed(2)} ${p2y.toFixed(2)}`);
    inner.push(`L ${p3x.toFixed(2)} ${p3y.toFixed(2)}`);
    inner.push(`L ${p4x.toFixed(2)} ${p4y.toFixed(2)}`);
  }
  inner.push('Z');
  return `${outer} ${inner.join(' ')}`;
}

// Tạo đường SVG bánh cóc răng nghiêng một chiều (đồng bộ góc nghiêng với 3D)
function tao_duong_banh_coc(so_rang: number, ban_kinh: number): string {
  const n = Math.max(8, Math.min(36, Math.round(so_rang)));
  const r_ngoai = ban_kinh;
  const r_day = Math.max(12, ban_kinh * 0.74);
  const step = (Math.PI * 2) / n;
  const parts: string[] = [];

  for (let i = 0; i < n; i++) {
    const a0 = i * step;
    const a_root = a0 + step * 0.72;
    const p_tip_x = r_ngoai * Math.cos(a0);
    const p_tip_y = r_ngoai * Math.sin(a0);
    const p_root_x = r_day * Math.cos(a_root);
    const p_root_y = r_day * Math.sin(a_root);
    parts.push(`${i === 0 ? 'M' : 'L'} ${p_tip_x.toFixed(2)} ${p_tip_y.toFixed(2)}`);
    parts.push(`L ${p_root_x.toFixed(2)} ${p_root_y.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

// Tạo đường SVG thanh răng thẳng
function tao_duong_thanh_rang(chieu_dai: number, mo_dun: number): string {
  const h_than = 14;
  const p = Math.PI * mo_dun;
  const so_rang = Math.max(3, Math.floor(chieu_dai / p));
  const len_thuc = so_rang * p;
  const x0 = -len_thuc / 2;
  const y_day_rang = -4;
  const y_dinh_rang = y_day_rang - mo_dun * 1.8;
  const parts: string[] = [`M ${(-chieu_dai / 2).toFixed(2)} ${h_than}`];
  parts.push(`L ${(chieu_dai / 2).toFixed(2)} ${h_than}`);
  parts.push(`L ${(chieu_dai / 2).toFixed(2)} ${y_day_rang}`);
  parts.push(`L ${(x0 + len_thuc).toFixed(2)} ${y_day_rang}`);

  for (let i = so_rang - 1; i >= 0; i--) {
    const xb = x0 + i * p;
    parts.push(`L ${(xb + p * 0.78).toFixed(2)} ${y_day_rang}`);
    parts.push(`L ${(xb + p * 0.65).toFixed(2)} ${y_dinh_rang}`);
    parts.push(`L ${(xb + p * 0.35).toFixed(2)} ${y_dinh_rang}`);
    parts.push(`L ${(xb + p * 0.22).toFixed(2)} ${y_day_rang}`);
  }

  parts.push(`L ${(-chieu_dai / 2).toFixed(2)} ${y_day_rang}`);
  parts.push('Z');
  return parts.join(' ');
}

// Tạo đường SVG lò xo xoắn ziczac
function tao_duong_lo_xo(chieu_dai: number, so_vong: number, ban_kinh: number): string {
  const n = Math.max(3, Math.min(18, Math.round(so_vong)));
  const dau_vao = 8;
  const len_xoan = Math.max(12, chieu_dai - dau_vao * 2);
  const step = len_xoan / (n * 2);
  const parts: string[] = [`M 0 0`, `L ${dau_vao.toFixed(1)} 0`];
  for (let i = 0; i < n * 2; i++) {
    const x = dau_vao + (i + 0.5) * step;
    const y = i % 2 === 0 ? -ban_kinh : ban_kinh;
    parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  parts.push(`L ${(chieu_dai - dau_vao).toFixed(1)} 0`, `L ${chieu_dai.toFixed(1)} 0`);
  return parts.join(' ');
}

function la_chi_tiet_quay_duoc(ct: ChiTietCoKhi): boolean {
  return (
    ct.loai === 'tay_quay' ||
    ct.loai === 'banh_rang_tru' ||
    ct.loai === 'banh_rang_trong' ||
    ct.loai === 'banh_rang_khuyet' ||
    ct.loai === 'banh_rang_ellip' ||
    ct.loai === 'banh_xich' ||
    ct.loai === 'bo_hanh_tinh' ||
    ct.loai === 'banh_rang_con' ||
    ct.loai === 'truc_vit_banh_vit' ||
    ct.loai === 'cap_banh_rang_cheo' ||
    ct.loai === 'puly_tron' ||
    ct.loai === 'puly_con_bac' ||
    ct.loai === 'rong_roc_cap' ||
    ct.loai === 'banh_ma_sat' ||
    ct.loai === 'dia_cam' ||
    ct.loai === 'cam_tru_ranh' ||
    ct.loai === 'banh_coc' ||
    ct.loai === 'banh_da' ||
    ct.loai === 'ly_hop_voc' ||
    ct.loai === 'khop_cac_dang' ||
    ct.loai === 'bo_dieu_toc_watt' ||
    ct.loai === 'lo_xo_xoan' ||
    (ct.loai === 'co_cau_geneva' && ct.thong_so.vai_tro_geneva === 'banh_chu_dong')
  );
}

const MAU_QUY_DAO = ['#0B63B6', '#B47012', '#1D7A56', '#9D3B68'];

export const SanKhau2D: React.FC<Props> = ({
  du_an,
  dong_hoc,
  lich_su_quy_dao,
  cong_cu,
  chi_tiet_chon_id,
  danh_sach_chon_ids,
  rang_buoc_chon_id,
  hien_quy_dao,
  bat_smart_snap,
  va_cham_thuc_te,
  on_chon_chi_tiet,
  on_chon_nhieu,
  on_chon_rang_buoc,
  on_bat_dau_keo,
  on_cap_nhat_vi_tri,
  on_di_chuyen_nhom,
  on_nhan_doi,
  on_xoay_nhom,
  on_lat_mat_chon,
  on_can_giong,
  on_xoa_nhom,
  on_quay_tay,
  on_ket_thuc_quay_tay,
  on_chon_cong_noi,
  on_bam_chi_tiet_cong_cu,
  cho_ket_noi_tu,
  thong_bao_cong_cu,
  mat_phang = 'XY',
  on_doi_mat_phang,
  chot_chon = null,
  on_chon_chot,
  on_di_chuyen_chot,
  on_cap_nhat_vi_tri_z,
}) => {
  const svg_ref = useRef<SVGSVGElement | null>(null);
  const da_ghi_undo_keo_ref = useRef(false);
  const [view_box, set_view_box] = useState({ x: 0, y: 20, w: 460, h: 380 });
  const [dang_keo_pan, set_dang_keo_pan] = useState<{ start_x: number; start_y: number; vx: number; vy: number } | null>(null);
  const [dang_keo_ct, set_dang_keo_ct] = useState<{
    id: string;
    dx: number;
    dy: number;
    prev_x: number;
    prev_y: number;
    la_nhom: boolean;
  } | null>(null);
  const [dang_keo_chot, set_dang_keo_chot] = useState<{ ct_id: string; cong_id: string } | null>(null);
  const [dang_keo_z, set_dang_keo_z] = useState<{ ct_id: string; start_h: number; start_v: number; orig_h: number; orig_z: number } | null>(null);
  const [khung_quet, set_khung_quet] = useState<{
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    giu_chon: boolean;
  } | null>(null);
  const [dang_quay, set_dang_quay] = useState<{ id: string; tam_x: number; tam_y: number; goc_offset: number } | null>(null);
  const [goi_y_snap, set_goi_y_snap] = useState<GoiYBatDinh | null>(null);
  const [hover_ct_id, set_hover_ct_id] = useState<string | null>(null);

  const da_chon_set = useMemo(() => {
    if (danh_sach_chon_ids.length > 0) return new Set(danh_sach_chon_ids);
    if (chi_tiet_chon_id) return new Set([chi_tiet_chon_id]);
    return new Set<string>();
  }, [danh_sach_chon_ids, chi_tiet_chon_id]);

  const id_va_cham_set = useMemo(() => {
    const s = new Set<string>();
    (va_cham_thuc_te ?? []).forEach((vc) => {
      s.add(vc.a_id);
      s.add(vc.b_id);
    });
    return s;
  }, [va_cham_thuc_te]);

  const id_ket_set = useMemo(() => {
    const s = new Set<string>();
    dong_hoc.chan_doan_ket.forEach((cd) => {
      if (cd.nghiem_trong === 'ket') {
        cd.chi_tiet_ids.forEach((id) => s.add(id));
      }
    });
    return s;
  }, [dong_hoc.chan_doan_ket]);

  const rb_ket_set = useMemo(() => {
    const s = new Set<string>();
    dong_hoc.chan_doan_ket.forEach((cd) => {
      if (cd.nghiem_trong === 'ket' && cd.rb_id) s.add(cd.rb_id);
    });
    return s;
  }, [dong_hoc.chan_doan_ket]);

  const chan_doan_ket_dau = useMemo(
    () => dong_hoc.chan_doan_ket.find((c) => c.nghiem_trong === 'ket') ?? null,
    [dong_hoc.chan_doan_ket],
  );

  const chuyen_toa_do_svg = (clientX: number, clientY: number): ToaDo2D => {
    const svg = svg_ref.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scale_x = view_box.w / Math.max(1, rect.width);
    const scale_y = view_box.h / Math.max(1, rect.height);
    // Preserve aspect ratio meet logic
    const scale = Math.max(scale_x, scale_y);
    const offset_x = (rect.width - view_box.w / scale) * 0.5;
    const offset_y = (rect.height - view_box.h / scale) * 0.5;
    return {
      x: view_box.x + (clientX - rect.left - offset_x) * scale,
      y: view_box.y + (clientY - rect.top - offset_y) * scale,
    };
  };

  // Sắp xếp chi tiết theo lớp Z để vẽ đúng thứ tự chồng lớp
  const danh_sach_sap_xep = useMemo(
    () => [...du_an.chi_tiet].sort((a, b) => a.lop_z - b.lop_z),
    [du_an.chi_tiet],
  );

  // Dây đai 2D dùng chung công thức tiếp tuyến với 3D
  const cac_day_dai = useMemo(() => {
    return du_an.rang_buoc
      .filter((rb) => rb.loai === 'day_dai')
      .map((rb) => {
        const a_id = tach_tham_chieu(rb.a).chi_tiet_id;
        const b_id = tach_tham_chieu(rb.b).chi_tiet_id;
        const cta = du_an.chi_tiet.find((c) => c.id === a_id);
        const ctb = du_an.chi_tiet.find((c) => c.id === b_id);
        const kqa = dong_hoc.chi_tiet[a_id];
        const kqb = dong_hoc.chi_tiet[b_id];
        if (!cta || !ctb || !kqa || !kqb) return null;
        const r1 = (cta.thong_so.duong_kinh_puly ?? 70) / 2 - 2;
        const r2 = (ctb.thong_so.duong_kinh_puly ?? 70) / 2 - 2;
        const pts = tao_diem_vong_day_dai(
          { x: kqa.x, y: kqa.y },
          r1,
          { x: kqb.x, y: kqb.y },
          r2,
          rb.kieu_day_dai ?? 'thang',
        );
        if (pts.length === 0) return null;
        const d =
          pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
        return {
          id: rb.id,
          d,
          kieu: rb.kieu_day_dai ?? 'thang',
          goc_a: kqa.goc_rad,
          da_khoa: rb.da_khoa !== false,
          duoc_dan_dong: kqa.duoc_dan_dong && Math.abs(kqa.rpm_thuc) > 0.01,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [du_an, dong_hoc]);

  const xu_ly_wheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.1 : 0.91;
    const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
    set_view_box((prev) => {
      const w = Math.max(140, Math.min(1200, prev.w * factor));
      const h = Math.max(120, Math.min(1000, prev.h * factor));
      const rx = (pt.x - prev.x) / prev.w;
      const ry = (pt.y - prev.y) / prev.h;
      return { x: pt.x - rx * w, y: pt.y - ry * h, w, h };
    });
  };

  const xu_ly_pointer_down_nen = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.target === svg_ref.current || (e.target as Element).getAttribute('data-nen') === '1') {
      on_chon_rang_buoc(null);
      if (cong_cu === 'chon_keo' && e.button === 0 && !e.altKey) {
        const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
        set_khung_quet({ x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y, giu_chon: e.shiftKey });
        svg_ref.current?.setPointerCapture(e.pointerId);
        return;
      }
      on_chon_chi_tiet(null);
      set_dang_keo_pan({ start_x: e.clientX, start_y: e.clientY, vx: view_box.x, vy: view_box.y });
      svg_ref.current?.setPointerCapture(e.pointerId);
    }
  };

  const xu_ly_pointer_down_ct = (e: React.PointerEvent<Element>, ct: ChiTietCoKhi, ep_quay = false) => {
    e.stopPropagation();
    const kq = dong_hoc.chi_tiet[ct.id];
    const pt = chuyen_toa_do_svg(e.clientX, e.clientY);

    if (cong_cu === 'day_dai' || cong_cu === 'an_khop_rang' || cong_cu === 'theo_cam') {
      on_chon_chi_tiet(ct.id);
      on_bam_chi_tiet_cong_cu(ct.id);
      return;
    }

    if (cong_cu === 'noi_thanh' || cong_cu === 'quy_dao') {
      on_chon_chi_tiet(ct.id);
      return;
    }

    if (cong_cu === 'chon_keo' && !ep_quay) {
      on_chon_rang_buoc(null);
      if (e.shiftKey) {
        const moi = new Set(da_chon_set);
        if (moi.has(ct.id)) moi.delete(ct.id);
        else moi.add(ct.id);
        on_chon_nhieu(Array.from(moi));
        return;
      }
      const la_nhom = da_chon_set.has(ct.id) && da_chon_set.size > 1;
      if (!la_nhom) {
        on_chon_chi_tiet(ct.id);
      }
      da_ghi_undo_keo_ref.current = false;
      set_dang_keo_ct({
        id: ct.id,
        dx: pt.x - ct.vi_tri.x,
        dy: pt.y - ct.vi_tri.y,
        prev_x: pt.x,
        prev_y: pt.y,
        la_nhom,
      });
      svg_ref.current?.setPointerCapture(e.pointerId);
      return;
    }

    on_chon_chi_tiet(ct.id);
    on_chon_rang_buoc(null);

    if (ep_quay || (cong_cu === 'quay_tay' && la_chi_tiet_quay_duoc(ct))) {
      const tam_x = kq?.x ?? ct.vi_tri.x;
      const tam_y = kq?.y ?? ct.vi_tri.y;
      const goc_con_tro = Math.atan2(pt.y - tam_y, pt.x - tam_x);
      const goc_hien_tai = kq?.goc_rad ?? ct.goc_pha_rad;
      set_dang_quay({ id: ct.id, tam_x, tam_y, goc_offset: goc_hien_tai - goc_con_tro });
      svg_ref.current?.setPointerCapture(e.pointerId);
    }
  };

  const xu_ly_pointer_move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dang_quay) {
      const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
      const goc_moi = Math.atan2(pt.y - dang_quay.tam_y, pt.x - dang_quay.tam_x) + dang_quay.goc_offset;
      on_quay_tay(dang_quay.id, goc_moi);
      return;
    }

    if (khung_quet) {
      const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
      set_khung_quet((prev) => (prev ? { ...prev, x1: pt.x, y1: pt.y } : null));
      return;
    }

    if (dang_keo_chot && on_di_chuyen_chot) {
      const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
      const ct = du_an.chi_tiet.find((c) => c.id === dang_keo_chot.ct_id);
      const kq = dong_hoc.chi_tiet[dang_keo_chot.ct_id];
      if (!ct || !kq) return;
      const dx = pt.x - kq.x;
      const dy = pt.y - kq.y;
      const cos = Math.cos(-kq.goc_rad);
      const sin = Math.sin(-kq.goc_rad);
      let rx = dx * cos - dy * sin;
      let ry = dx * sin + dy * cos;
      if (bat_smart_snap && !e.altKey) {
        rx = Math.round(rx);
        ry = Math.round(ry);
      } else {
        rx = Math.round(rx * 2) / 2;
        ry = Math.round(ry * 2) / 2;
      }
      if (!da_ghi_undo_keo_ref.current) {
        on_bat_dau_keo();
        da_ghi_undo_keo_ref.current = true;
      }
      on_di_chuyen_chot(ct.id, dang_keo_chot.cong_id, rx, ry);
      return;
    }

    if (dang_keo_z) {
      const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
      const ct = du_an.chi_tiet.find((c) => c.id === dang_keo_z.ct_id);
      if (!ct) return;
      const dh = pt.x - dang_keo_z.start_h;
      const dv = pt.y - dang_keo_z.start_v;
      const snap = (v: number) => (bat_smart_snap && !e.altKey ? Math.round(v / 2) * 2 : Math.round(v * 2) / 2);
      if (!da_ghi_undo_keo_ref.current) {
        on_bat_dau_keo();
        da_ghi_undo_keo_ref.current = true;
      }
      const next_h = snap(dang_keo_z.orig_h + dh);
      const next_z = Math.max(-40, Math.min(200, snap(dang_keo_z.orig_z - dv)));
      if (mat_phang === 'XZ') {
        on_cap_nhat_vi_tri(ct.id, next_h, ct.vi_tri.y);
      } else {
        on_cap_nhat_vi_tri(ct.id, ct.vi_tri.x, next_h);
      }
      on_cap_nhat_vi_tri_z?.(ct.id, next_z);
      return;
    }

    if (dang_keo_ct) {
      const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
      if (dang_keo_ct.la_nhom) {
        const dx = pt.x - dang_keo_ct.prev_x;
        const dy = pt.y - dang_keo_ct.prev_y;
        if (Math.hypot(dx, dy) > 0.15) {
          if (!da_ghi_undo_keo_ref.current) {
            on_bat_dau_keo();
            da_ghi_undo_keo_ref.current = true;
          }
          on_di_chuyen_nhom(dang_keo_ct.id, dx, dy);
          set_dang_keo_ct((prev) => (prev ? { ...prev, prev_x: pt.x, prev_y: pt.y } : null));
        }
        return;
      }

      const ct = du_an.chi_tiet.find((c) => c.id === dang_keo_ct.id);
      if (!ct) return;
      const goi_y = tinh_bat_dinh_2d(
        ct,
        { x: pt.x - dang_keo_ct.dx, y: pt.y - dang_keo_ct.dy },
        du_an.chi_tiet,
        10,
        bat_smart_snap && !e.altKey,
      );
      if (Math.hypot(goi_y.x - ct.vi_tri.x, goi_y.y - ct.vi_tri.y) > 0.25) {
        if (!da_ghi_undo_keo_ref.current) {
          on_bat_dau_keo();
          da_ghi_undo_keo_ref.current = true;
        }
        set_goi_y_snap(goi_y);
        on_cap_nhat_vi_tri(ct.id, goi_y.x, goi_y.y, goi_y);
      }
      return;
    }

    if (dang_keo_pan) {
      const svg = svg_ref.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const scale = Math.max(view_box.w / Math.max(1, rect.width), view_box.h / Math.max(1, rect.height));
      set_view_box((prev) => ({
        ...prev,
        x: dang_keo_pan.vx - (e.clientX - dang_keo_pan.start_x) * scale,
        y: dang_keo_pan.vy - (e.clientY - dang_keo_pan.start_y) * scale,
      }));
    }
  };

  const xu_ly_pointer_up = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dang_quay) {
      set_dang_quay(null);
      on_ket_thuc_quay_tay();
    }
    if (khung_quet) {
      const minX = Math.min(khung_quet.x0, khung_quet.x1);
      const maxX = Math.max(khung_quet.x0, khung_quet.x1);
      const minY = Math.min(khung_quet.y0, khung_quet.y1);
      const maxY = Math.max(khung_quet.y0, khung_quet.y1);
      if (maxX - minX < 4 && maxY - minY < 4) {
        if (!khung_quet.giu_chon) on_chon_chi_tiet(null);
      } else {
        const trong_khung = du_an.chi_tiet
          .filter((ct) => {
            const kq = dong_hoc.chi_tiet[ct.id];
            const px = kq?.x ?? ct.vi_tri.x;
            const py = kq?.y ?? ct.vi_tri.y;
            return (
              (px >= minX && px <= maxX && py >= minY && py <= maxY) ||
              (ct.vi_tri.x >= minX && ct.vi_tri.x <= maxX && ct.vi_tri.y >= minY && ct.vi_tri.y <= maxY)
            );
          })
          .map((ct) => ct.id);
        if (khung_quet.giu_chon) {
          const hop = new Set([...da_chon_set, ...trong_khung]);
          on_chon_nhieu(Array.from(hop));
        } else {
          on_chon_nhieu(trong_khung);
        }
      }
      set_khung_quet(null);
    }
    if (dang_keo_chot) {
      set_dang_keo_chot(null);
      da_ghi_undo_keo_ref.current = false;
    }
    if (dang_keo_z) {
      set_dang_keo_z(null);
      da_ghi_undo_keo_ref.current = false;
    }
    if (dang_keo_ct) {
      set_dang_keo_ct(null);
      set_goi_y_snap(null);
      da_ghi_undo_keo_ref.current = false;
    }
    if (dang_keo_pan) {
      set_dang_keo_pan(null);
    }
    if (svg_ref.current?.hasPointerCapture(e.pointerId)) {
      svg_ref.current.releasePointerCapture(e.pointerId);
    }
  };

  const reset_khung_nhin = () => {
    set_view_box({ x: 0, y: 20, w: 460, h: 380 });
  };

  const nhom_chot_chung = useMemo(() => tim_nhom_chot_chung(du_an), [du_an]);

  const can_hien_cong =
    cong_cu === 'noi_thanh' || cong_cu === 'quy_dao' || Boolean(cho_ket_noi_tu);

  return (
    <div className="relative h-full w-full bg-[#F8FAFC] select-none overflow-hidden">
      <svg
        ref={svg_ref}
        className={`h-full w-full touch-none ${
          dang_quay
            ? 'cursor-grabbing'
            : dang_keo_pan
            ? 'cursor-grabbing'
            : cong_cu === 'quay_tay'
            ? 'cursor-default'
            : 'cursor-crosshair'
        }`}
        viewBox={`${view_box.x} ${view_box.y} ${view_box.w} ${view_box.h}`}
        onWheel={xu_ly_wheel}
        onPointerDown={xu_ly_pointer_down_nen}
        onPointerMove={xu_ly_pointer_move}
        onPointerUp={xu_ly_pointer_up}
        onPointerCancel={xu_ly_pointer_up}
      >
        <defs>
          <pattern id="luoi_nho" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E6ECF2" strokeWidth="0.5" />
          </pattern>
          <pattern id="luoi_lon" width="50" height="50" patternUnits="userSpaceOnUse">
            <rect width="50" height="50" fill="url(#luoi_nho)" />
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#CBD5E1" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Nền lưới bản vẽ mm */}
        <rect
          data-nen="1"
          x={view_box.x - 1000}
          y={view_box.y - 1000}
          width={view_box.w + 2000}
          height={view_box.h + 2000}
          fill="url(#luoi_lon)"
        />

        {/* Gợi ý rãnh trượt cố định (vẽ dưới các chi tiết chuyển động) */}
        {danh_sach_sap_xep
          .filter((ct) => ct.loai === 'con_truot')
          .map((ct) => {
            const len = ct.thong_so.chieu_dai_ranh ?? 180;
            const goc_deg = ct.thong_so.goc_ranh_do ?? 0;
            return (
              <g
                key={`rail_${ct.id}`}
                transform={`translate(${ct.vi_tri.x} ${ct.vi_tri.y}) rotate(${goc_deg})`}
              >
                <rect
                  x={-len / 2 - 14}
                  y={-18}
                  width={len + 28}
                  height={36}
                  rx={5}
                  fill="#EDF2F7"
                  stroke="#94A3B8"
                  strokeWidth={1.1}
                />
                <line
                  x1={-len / 2}
                  y1={0}
                  x2={len / 2}
                  y2={0}
                  stroke="#64748B"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.35}
                />
                <line
                  x1={-len / 2 - 6}
                  y1={0}
                  x2={len / 2 + 6}
                  y2={0}
                  stroke="#0B63B6"
                  strokeWidth={0.7}
                  strokeDasharray="4 4"
                  opacity={0.55}
                />
              </g>
            );
          })}

        {/* Vỏ dẫn hướng cố định cho cần đẩy cam */}
        {danh_sach_sap_xep
          .filter((ct) => ct.loai === 'can_day_cam')
          .map((ct) => {
            const goc = ct.thong_so.goc_day_do ?? -90;
            return (
              <g
                key={`guide_${ct.id}`}
                transform={`translate(${ct.vi_tri.x} ${ct.vi_tri.y}) rotate(${goc})`}
              >
                <rect
                  x={26}
                  y={-11}
                  width={26}
                  height={22}
                  rx={2}
                  fill="#E2E8F0"
                  stroke="#64748B"
                  strokeWidth={1}
                />
              </g>
            );
          })}

        {/* Đường dây đai tiếp tuyến */}
        {cac_day_dai.map((dd) => {
          const chon = rang_buoc_chon_id === dd.id;
          const bi_ket = rb_ket_set.has(dd.id);
          return (
            <g
              key={dd.id}
              onClick={(e) => {
                e.stopPropagation();
                on_chon_rang_buoc(dd.id);
                on_chon_chi_tiet(null);
              }}
              className="cursor-pointer"
              opacity={dd.da_khoa ? 1 : 0.45}
            >
              <path
                d={dd.d}
                fill="none"
                stroke={bi_ket ? '#C43B29' : chon ? '#0B63B6' : dd.da_khoa ? '#2D3748' : '#94A3B8'}
                strokeWidth={bi_ket ? 5.6 : chon ? 5.5 : 4.2}
                strokeLinejoin="round"
                strokeDasharray={dd.da_khoa ? undefined : '7 5'}
              />
              <path
                d={dd.d}
                fill="none"
                stroke={bi_ket ? '#FCECE9' : dd.kieu === 'cheo' ? '#E2B45A' : '#94A3B8'}
                strokeWidth={1.1}
                strokeDasharray="5 7"
                strokeDashoffset={dd.da_khoa && dd.duoc_dan_dong ? -dd.goc_a * 32 : 0}
              />
            </g>
          );
        })}

        {/* Đường quỹ đạo (Trace Path / Locus) */}
        {hien_quy_dao &&
          Object.entries(lich_su_quy_dao).map(([ref, pts], idx) => {
            if (pts.length < 2) return null;
            const d = pts
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(' ');
            const mau = MAU_QUY_DAO[idx % MAU_QUY_DAO.length];
            const cuoi = pts[pts.length - 1];
            return (
              <g key={`trace_${ref}`} pointerEvents="none">
                <path
                  d={d}
                  fill="none"
                  stroke={mau}
                  strokeWidth={1.6}
                  strokeOpacity={0.8}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <circle cx={cuoi.x} cy={cuoi.y} r={3.2} fill={mau} stroke="#FFFFFF" strokeWidth={1} />
              </g>
            );
          })}

        {/* Đường dây thừng / cáp hệ ròng rọc – vật nặng */}
        {mat_phang === 'XY' &&
          (du_an.day_thung ?? []).map((day) => {
            const kq_day = dong_hoc.day_thung?.[day.id];
            const pts = kq_day?.diem_duong_day ?? [];
            if (pts.length < 2) return null;
            const d = pts
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(' ');
            const da_khoa = day.da_khoa !== false;
            const mau = kq_day?.bi_loi
              ? '#C43B29'
              : !da_khoa
              ? '#94A3B8'
              : kq_day?.cang_day
              ? '#1E293B'
              : '#D97706';
            const mid = pts[Math.floor(pts.length * 0.5)];
            return (
              <g key={`rope_${day.id}`} pointerEvents="none">
                <path
                  d={d}
                  fill="none"
                  stroke={mau}
                  strokeWidth={kq_day?.bi_loi ? 3.8 : 2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={!da_khoa ? '6 4' : kq_day && !kq_day.cang_day ? '5 3' : undefined}
                />
                {mid && kq_day && (
                  <g transform={`translate(${mid.x.toFixed(1)} ${(mid.y - 12).toFixed(1)})`}>
                    <rect x={-32} y={-9} width={64} height={15} rx={3} fill="#FFFFFF" fillOpacity={0.9} stroke={mau} strokeWidth={0.9} />
                    <text
                      x={0}
                      y={2}
                      textAnchor="middle"
                      fontSize={7.6}
                      fontWeight={700}
                      fill={mau}
                      className="font-mono"
                    >
                      {kq_day.ty_so_loi_luc > 1 ? `${kq_day.ty_so_loi_luc}:1 · ` : ''}
                      {kq_day.bi_loi ? 'Quá ngắn' : kq_day.cang_day ? `${kq_day.luc_cang_n.toFixed(0)}N` : 'Chùng'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

        {/* Chế độ mặt phẳng chiếu đứng XZ / YZ để căn chỉnh cao độ Z trực tiếp */}
        {mat_phang !== 'XY' && (
          <g>
            <line x1={-1000} y1={280} x2={1500} y2={280} stroke="#475569" strokeWidth={2} />
            <text x={32} y={294} fontSize={9.5} fill="#475569" className="font-mono" fontWeight={700}>
              Mặt bàn Z = 0 mm
            </text>
            {danh_sach_sap_xep.map((ct) => {
              const kq = dong_hoc.chi_tiet[ct.id];
              const h_val = mat_phang === 'XZ' ? (kq?.x ?? ct.vi_tri.x) : (kq?.y ?? ct.vi_tri.y);
              const z_val = (ct.vi_tri_z_mm ?? ct.lop_z * 16 + 2) + (ct.bu_z_mm ?? 0);
              const day = Math.max(5, ct.do_day_mm);
              const y_top = 280 - (z_val + day) * 2.2;
              const rect_h = Math.max(8, day * 2.2);
              const rect_w = Math.max(24, Math.min(120, (ct.thong_so.chieu_dai ?? ct.thong_so.duong_kinh_puly ?? 56) * 0.9));
              const vl = DANH_MUC_VAT_LIEU[ct.thong_so.vat_lieu];
              const chon = da_chon_set.has(ct.id);
              return (
                <g
                  key={`elev_${ct.id}`}
                  className="cursor-move"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const pt = chuyen_toa_do_svg(e.clientX, e.clientY);
                    on_chon_chi_tiet(ct.id);
                    da_ghi_undo_keo_ref.current = false;
                    set_dang_keo_z({
                      ct_id: ct.id,
                      start_h: pt.x,
                      start_v: pt.y,
                      orig_h: mat_phang === 'XZ' ? ct.vi_tri.x : ct.vi_tri.y,
                      orig_z: ct.vi_tri_z_mm ?? ct.lop_z * 16 + 2,
                    });
                    svg_ref.current?.setPointerCapture(e.pointerId);
                  }}
                >
                  <rect
                    x={h_val - rect_w * 0.5}
                    y={y_top}
                    width={rect_w}
                    height={rect_h}
                    rx={3}
                    fill={vl.mau_2d}
                    stroke={chon ? '#0B63B6' : vl.vien_2d}
                    strokeWidth={chon ? 2.2 : 1.2}
                  />
                  <text
                    x={h_val}
                    y={y_top - 4}
                    textAnchor="middle"
                    fontSize={8}
                    fontWeight={600}
                    fill={chon ? '#0B63B6' : '#334155'}
                    className="font-mono"
                  >
                    {ct.ten.slice(0, 14)} · Z={Math.round(z_val)}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Các chi tiết cơ khí (mặt phẳng XY) */}
        {mat_phang === 'XY' && danh_sach_sap_xep.map((ct) => {
          const kq = dong_hoc.chi_tiet[ct.id];
          const x = kq?.x ?? ct.vi_tri.x;
          const y = kq?.y ?? ct.vi_tri.y;
          const la_than_co_dinh =
            ct.loai === 'cam_tru_ranh' ||
            ct.loai === 'bo_dieu_toc_watt' ||
            ct.loai === 'khop_thoat_neo' ||
            ct.loai === 'truc_vit_banh_vit';
          const goc_deg =
            ((la_than_co_dinh ? ct.goc_pha_rad : (kq?.goc_rad ?? ct.goc_pha_rad)) * 180) / Math.PI;
          const vl = DANH_MUC_VAT_LIEU[ct.thong_so.vat_lieu];
          const dang_chon = da_chon_set.has(ct.id);
          const co_canh_bao = Boolean(kq?.canh_bao) || id_va_cham_set.has(ct.id) || id_ket_set.has(ct.id);
          const dang_hover = hover_ct_id === ct.id;
          const vien = co_canh_bao
            ? '#C43B29'
            : dang_chon
            ? '#0B63B6'
            : dang_hover
            ? '#3B82F6'
            : vl.vien_2d;

          return (
            <g
              key={ct.id}
              transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${goc_deg.toFixed(2)})`}
              onPointerDown={(e) => xu_ly_pointer_down_ct(e, ct)}
              onPointerEnter={() => set_hover_ct_id(ct.id)}
              onPointerLeave={() => set_hover_ct_id(null)}
              className="cursor-pointer"
            >
              {/* Vòng đánh dấu khi chọn nhóm nhiều chi tiết */}
              {dang_chon && da_chon_set.size > 1 && (
                <circle
                  r={22}
                  fill="#0B63B6"
                  fillOpacity={0.08}
                  stroke="#0B63B6"
                  strokeWidth={1.3}
                  strokeDasharray="4 3"
                  pointerEvents="none"
                />
              )}
              {/* Ký hiệu tinh tế khi chi tiết đang được xoay nghiêng / lật úp mặt 3D */}
              {(ct.lat_mat_3d || (ct.xoay_truc_x_do ?? 0) !== 0 || (ct.xoay_truc_y_do ?? 0) !== 0) && (
                <circle
                  r={13}
                  fill="none"
                  stroke="#B47012"
                  strokeWidth={1.4}
                  strokeDasharray="3 2.5"
                  pointerEvents="none"
                />
              )}
              {/* Trục cố định */}
              {ct.loai === 'truc_tron' && (
                <>
                  <circle
                    r={(ct.thong_so.duong_kinh ?? 16) / 2 + 4}
                    fill="#E2E8F0"
                    stroke={vien}
                    strokeWidth={dang_chon ? 2 : 1.1}
                  />
                  <circle r={(ct.thong_so.duong_kinh ?? 16) / 2} fill={vl.mau_2d} stroke={vl.vien_2d} strokeWidth={1.1} />
                  <line x1={-5} y1={0} x2={5} y2={0} stroke="#475569" strokeWidth={0.9} />
                  <line x1={0} y1={-5} x2={0} y2={5} stroke="#475569" strokeWidth={0.9} />
                </>
              )}

              {/* Bánh răng trụ */}
              {ct.loai === 'banh_rang_tru' && (() => {
                const z = ct.thong_so.so_rang ?? 18;
                const m = ct.thong_so.mo_dun ?? 4;
                const r_pitch = tinh_ban_kinh_chia_banh_rang(ct);
                const r_inner = Math.max(8, r_pitch - m * 2.6);
                const r_hub = Math.min(11, r_inner * 0.45);
                return (
                  <>
                    <path
                      d={tao_duong_banh_rang(z, m)}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2 : 1.2}
                      strokeLinejoin="round"
                    />
                    <circle
                      r={r_pitch}
                      fill="none"
                      stroke="#0B63B6"
                      strokeWidth={0.65}
                      strokeDasharray="3 3"
                      opacity={0.55}
                    />
                    {r_inner > 15 && (
                      <>
                        {[0, 1, 2, 3, 4].map((idx) => {
                          const ang = (idx / 5) * Math.PI * 2;
                          return (
                            <circle
                              key={idx}
                              cx={Math.cos(ang) * r_inner * 0.62}
                              cy={Math.sin(ang) * r_inner * 0.62}
                              r={r_inner * 0.21}
                              fill="#F8FAFC"
                              stroke={vl.vien_2d}
                              strokeWidth={0.8}
                            />
                          );
                        })}
                      </>
                    )}
                    <circle r={r_hub} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
                    <circle r={3.6} fill="#334155" />
                    {/* Chốt lệch tâm để nối thanh truyền tùy thích */}
                    <circle
                      cx={Math.round(r_pitch * 0.6)}
                      cy={0}
                      r={4.2}
                      fill="#B47012"
                      stroke="#FFFFFF"
                      strokeWidth={1.1}
                    />
                  </>
                );
              })()}

              {/* Vành răng trong */}
              {ct.loai === 'banh_rang_trong' && (() => {
                const z = ct.thong_so.so_rang ?? 32;
                const m = ct.thong_so.mo_dun ?? 4;
                const day_vanh = ct.thong_so.be_day_vanh ?? 12;
                const r_pitch = tinh_ban_kinh_chia_banh_rang(ct);
                return (
                  <>
                    <path
                      d={tao_duong_vanh_rang_trong(z, m, day_vanh)}
                      fill={vl.mau_2d}
                      fillRule="evenodd"
                      stroke={vien}
                      strokeWidth={dang_chon ? 2 : 1.2}
                      strokeLinejoin="round"
                    />
                    <circle
                      r={r_pitch}
                      fill="none"
                      stroke="#0B63B6"
                      strokeWidth={0.65}
                      strokeDasharray="3 3"
                      opacity={0.55}
                    />
                    <circle
                      cx={r_pitch + day_vanh * 0.5}
                      cy={0}
                      r={3.5}
                      fill="#B47012"
                      stroke="#FFFFFF"
                      strokeWidth={1}
                    />
                  </>
                );
              })()}

              {/* Thanh răng thẳng */}
              {ct.loai === 'thanh_rang' && (() => {
                const L = ct.thong_so.chieu_dai_rang ?? 160;
                const m = ct.thong_so.mo_dun ?? 4;
                return (
                  <>
                    <path
                      d={tao_duong_thanh_rang(L, m)}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2 : 1.2}
                      strokeLinejoin="round"
                    />
                    <line
                      x1={-L / 2 + 6}
                      y1={4}
                      x2={L / 2 - 6}
                      y2={4}
                      stroke="#0B63B6"
                      strokeWidth={0.7}
                      strokeDasharray="4 3"
                      opacity={0.55}
                    />
                    <circle cx={-L * 0.48} cy={0} r={3.5} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
                    <circle cx={L * 0.48} cy={0} r={3.5} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
                  </>
                );
              })()}

              {/* Puly rãnh V */}
              {ct.loai === 'puly_tron' && (() => {
                const r = (ct.thong_so.duong_kinh_puly ?? 74) / 2;
                return (
                  <>
                    <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={dang_chon ? 2.1 : 1.3} />
                    <circle r={r - 5} fill="#F1F5F9" stroke={vl.vien_2d} strokeWidth={0.9} />
                    {[0, 1, 2, 3].map((i) => {
                      const a = (i * Math.PI) / 2;
                      return (
                        <line
                          key={i}
                          x1={0}
                          y1={0}
                          x2={Math.cos(a) * (r - 6)}
                          y2={Math.sin(a) * (r - 6)}
                          stroke={vl.vien_2d}
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          opacity={0.7}
                        />
                      );
                    })}
                    <circle r={9} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1.1} />
                    <circle r={3.6} fill="#334155" />
                    <circle cx={Math.round(r * 0.55)} cy={0} r={3.5} fill="#B47012" stroke="#FFF" strokeWidth={1} />
                  </>
                );
              })()}

              {/* Puly côn bậc nhiều cấp tốc độ */}
              {ct.loai === 'puly_con_bac' && (() => {
                const r = (ct.thong_so.duong_kinh_puly ?? 84) / 2;
                const so_bac = Math.max(2, Math.min(4, ct.thong_so.so_bac_puly ?? 3));
                return (
                  <>
                    {Array.from({ length: so_bac }).map((_, i) => {
                      const ti_le = 1 - i * (0.58 / so_bac);
                      return (
                        <circle
                          key={i}
                          r={r * ti_le}
                          fill={i % 2 === 0 ? vl.mau_2d : '#D9E8F6'}
                          stroke={i === 0 ? vien : vl.vien_2d}
                          strokeWidth={i === 0 && dang_chon ? 2.1 : 1.05}
                        />
                      );
                    })}
                    <line x1={-r * 0.85} y1={0} x2={r * 0.85} y2={0} stroke={vl.vien_2d} strokeWidth={0.7} strokeDasharray="3 2" opacity={0.5} />
                    <circle r={8} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1.1} />
                    <circle r={3.6} fill="#334155" />
                    <circle cx={Math.round(r * 0.55)} cy={0} r={3.5} fill="#B47012" stroke="#FFF" strokeWidth={1} />
                  </>
                );
              })()}

              {/* Bánh đà */}
              {ct.loai === 'banh_da' && (() => {
                const r = ct.thong_so.ban_kinh_banh_da ?? 56;
                return (
                  <>
                    <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={dang_chon ? 2.1 : 1.3} />
                    <circle r={r * 0.78} fill="#F8FAFC" stroke={vl.vien_2d} strokeWidth={1} opacity={0.85} />
                    {[0, 1, 2, 3, 4, 5].map((i) => {
                      const a = (i * Math.PI) / 3;
                      return (
                        <line
                          key={i}
                          x1={0}
                          y1={0}
                          x2={Math.cos(a) * r * 0.8}
                          y2={Math.sin(a) * r * 0.8}
                          stroke={vl.mau_2d}
                          strokeWidth={7}
                        />
                      );
                    })}
                    <line x1={r * 0.62} y1={0} x2={r * 0.94} y2={0} stroke="#B47012" strokeWidth={2.5} />
                    <circle r={10} fill={vl.mau_2d} stroke={vl.vien_2d} strokeWidth={1.2} />
                    <circle r={3.5} fill="#1E293B" />
                  </>
                );
              })()}

              {/* Đĩa cam biên dạng */}
              {ct.loai === 'dia_cam' && (() => {
                const pts = lay_diem_bien_dang_cam(ct, 90);
                const d =
                  pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + ' Z';
                return (
                  <>
                    <path d={d} fill={vl.mau_2d} stroke={vien} strokeWidth={dang_chon ? 2.1 : 1.3} />
                    <line x1={0} y1={0} x2={(ct.thong_so.ban_kinh_co_so ?? 36) * 0.82} y2={0} stroke="#7A5416" strokeWidth={1.2} strokeDasharray="3 2" />
                    <circle r={10} fill="#F1F5F9" stroke={vl.vien_2d} strokeWidth={1.1} />
                    <circle r={3.6} fill="#334155" />
                  </>
                );
              })()}

              {/* Cần đẩy cam */}
              {ct.loai === 'can_day_cam' && (() => {
                const len = ct.thong_so.chieu_dai_can ?? 70;
                const kieu = ct.thong_so.kieu_dau_tiep_xuc ?? 'con_lan';
                return (
                  <>
                    <rect
                      x={4}
                      y={-4.5}
                      width={len}
                      height={9}
                      rx={2}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 1.9 : 1.1}
                    />
                    {kieu === 'con_lan' && (
                      <circle cx={0} cy={0} r={6} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.3} />
                    )}
                    {kieu === 'de_phang' && (
                      <rect x={-3} y={-14} width={6} height={28} rx={1.5} fill="#B47012" stroke={vien} strokeWidth={1} />
                    )}
                    {kieu === 'mui_nhon' && (
                      <polygon points="-2,0 8,-7 8,7" fill="#B47012" stroke={vien} strokeWidth={1} />
                    )}
                    <circle cx={len} cy={0} r={3.5} fill="#0B63B6" stroke="#FFFFFF" strokeWidth={1} />
                  </>
                );
              })()}

              {/* Cơ cấu Geneva */}
              {ct.loai === 'co_cau_geneva' && (() => {
                const r = ct.thong_so.ban_kinh_geneva ?? 64;
                if (ct.thong_so.vai_tro_geneva === 'banh_chu_dong') {
                  const r_pin = r * 0.72;
                  return (
                    <>
                      <circle r={r * 0.56} fill={vl.mau_2d} stroke={vien} strokeWidth={dang_chon ? 2 : 1.2} />
                      <path
                        d={`M 0 -10 L ${r_pin} -8 A 8 8 0 0 1 ${r_pin} 8 L 0 10 Z`}
                        fill={vl.mau_2d}
                        stroke={vien}
                        strokeWidth={1.1}
                      />
                      <circle r={7} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
                      <circle cx={r_pin} cy={0} r={5.2} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.2} />
                    </>
                  );
                }
                return (
                  <>
                    <path
                      d={tao_duong_dia_geneva(ct.thong_so.so_ranh_geneva ?? 4, r)}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2 : 1.3}
                      strokeLinejoin="round"
                    />
                    <circle r={9} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1.1} />
                    <circle r={3.6} fill="#334155" />
                  </>
                );
              })()}

              {/* Con trượt & Phụ kiện đầu công tác */}
              {ct.loai === 'con_truot' && (() => {
                const s = ct.thong_so.kich_thuoc_khoi ?? 28;
                const dau = ct.thong_so.dau_cong_tac ?? 'khong';
                const huong = ct.thong_so.huong_dau_cong_tac ?? 1;
                const len = Math.max(32, ct.thong_so.chieu_dai_dau_cong_tac ?? 64);
                const x_bat_dau = s * 0.68;
                return (
                  <>
                    {dau !== 'khong' && (
                      <g transform={huong === -1 ? 'scale(-1, 1)' : undefined}>
                        {dau === 'luoi_cua' && (() => {
                          const so_rang = Math.max(4, Math.floor((len - 12) / 9));
                          const step = (len - 10) / so_rang;
                          const rang_path = Array.from({ length: so_rang }, (_, i) => {
                            const tx = x_bat_dau + len - (i + 0.5) * step;
                            const bx = x_bat_dau + len - (i + 1) * step;
                            return `L ${tx.toFixed(1)} 9.5 L ${bx.toFixed(1)} 4.5`;
                          }).join(' ');
                          return (
                            <g>
                              <rect x={x_bat_dau - 1} y={-5.5} width={12} height={11} rx={2} fill="#334155" />
                              <path
                                d={`M ${x_bat_dau + 10} -6 L ${x_bat_dau + len} -3.5 L ${x_bat_dau + len} 4.5 ${rang_path} Z`}
                                fill="#CBD5E1"
                                stroke="#334155"
                                strokeWidth={1.15}
                                strokeLinejoin="round"
                              />
                              <line x1={x_bat_dau + 14} y1={-1.5} x2={x_bat_dau + len - 6} y2={-0.8} stroke="#FFFFFF" strokeWidth={1.1} opacity={0.7} />
                            </g>
                          );
                        })()}
                        {dau === 'dau_bua' && (
                          <g>
                            <rect x={x_bat_dau - 1} y={-4} width={len * 0.72} height={8} rx={1.5} fill="#94A3B8" stroke="#334155" strokeWidth={1.1} />
                            <rect x={x_bat_dau + len * 0.66} y={-16} width={18} height={32} rx={3} fill="#D97706" stroke="#78350F" strokeWidth={1.3} />
                            <line x1={x_bat_dau + len * 0.66 + 14} y1={-14} x2={x_bat_dau + len * 0.66 + 14} y2={14} stroke="#FEF3C7" strokeWidth={1.5} opacity={0.75} />
                          </g>
                        )}
                        {dau === 'kim_khau' && (
                          <g>
                            <rect x={x_bat_dau - 1} y={-6} width={16} height={12} rx={2} fill="#475569" stroke="#1E293B" strokeWidth={1.1} />
                            <polygon
                              points={`${x_bat_dau + 14},-3.2 ${x_bat_dau + len},0 ${x_bat_dau + 14},3.2`}
                              fill="#E2E8F0"
                              stroke="#334155"
                              strokeWidth={1.1}
                              strokeLinejoin="round"
                            />
                            <ellipse cx={x_bat_dau + len - 14} cy={0} rx={3.5} ry={1.1} fill="#FFFFFF" stroke="#475569" strokeWidth={0.7} />
                          </g>
                        )}
                        {dau === 'thanh_day' && (
                          <g>
                            <rect x={x_bat_dau - 1} y={-4.2} width={len - 10} height={8.4} rx={2} fill="#94A3B8" stroke="#334155" strokeWidth={1.1} />
                            <rect x={x_bat_dau + len - 12} y={-13} width={10} height={26} rx={2.5} fill="#0B63B6" stroke="#1B558A" strokeWidth={1.2} />
                          </g>
                        )}
                      </g>
                    )}
                    <rect
                      x={-s * 0.68}
                      y={-s * 0.48}
                      width={s * 1.36}
                      height={s * 0.96}
                      rx={4}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2.1 : 1.3}
                    />
                    <circle r={5.2} fill="#FFFFFF" stroke={vien} strokeWidth={1.3} />
                    <circle r={2.3} fill="#334155" />
                  </>
                );
              })()}

              {/* Thanh truyền / Thanh nối */}
              {ct.loai === 'thanh_noi' && (() => {
                const L = Math.max(25, ct.thong_so.chieu_dai ?? 120);
                return (
                  <>
                    <rect
                      x={-9}
                      y={-8.5}
                      width={L + 18}
                      height={17}
                      rx={8.5}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2.1 : 1.2}
                    />
                    <line
                      x1={14}
                      y1={0}
                      x2={L - 14}
                      y2={0}
                      stroke="#FFFFFF"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      opacity={0.45}
                    />
                    <circle cx={0} cy={0} r={4.2} fill="#FFFFFF" stroke={vl.vien_2d} strokeWidth={1.2} />
                    <circle cx={L * 0.5} cy={0} r={3.4} fill="#0B63B6" stroke="#FFFFFF" strokeWidth={1} />
                    <circle cx={L} cy={0} r={4.2} fill="#FFFFFF" stroke={vl.vien_2d} strokeWidth={1.2} />
                  </>
                );
              })()}

              {/* Bánh cóc răng nghiêng */}
              {ct.loai === 'banh_coc' && (() => {
                const r = ct.thong_so.ban_kinh_coc ?? 48;
                const n = ct.thong_so.so_rang_coc ?? 16;
                return (
                  <>
                    <path
                      d={tao_duong_banh_coc(n, r)}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2.1 : 1.2}
                      strokeLinejoin="round"
                    />
                    <circle r={r * 0.62} fill="#F8FAFC" stroke={vl.vien_2d} strokeWidth={0.9} opacity={0.5} />
                    <circle r={9} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1.1} />
                    <circle r={3.6} fill="#334155" />
                    <circle cx={Math.round(r * 0.58)} cy={0} r={3.5} fill="#B47012" stroke="#FFF" strokeWidth={1} />
                  </>
                );
              })()}

              {/* Lò xo cơ khí (tự co giãn động theo chiều dài thực tế nếu nối 2 chốt) */}
              {ct.loai === 'lo_xo' && (() => {
                const L = kq?.chieu_dai_thuc_mm ?? ct.thong_so.chieu_dai_lo_xo ?? 76;
                const n = ct.thong_so.so_vong_lo_xo ?? 7;
                const r = ct.thong_so.ban_kinh_lo_xo ?? 10;
                return (
                  <>
                    <rect
                      x={-2}
                      y={-r - 4}
                      width={L + 4}
                      height={(r + 4) * 2}
                      fill="transparent"
                    />
                    <path
                      d={tao_duong_lo_xo(L, n, r)}
                      fill="none"
                      stroke={vien}
                      strokeWidth={dang_chon ? 3.2 : 2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={0} cy={0} r={4.2} fill="#FFFFFF" stroke={vien} strokeWidth={1.3} />
                    <circle cx={L} cy={0} r={4.2} fill="#FFFFFF" stroke={vien} strokeWidth={1.3} />
                  </>
                );
              })()}

              {/* Đối trọng quay */}
              {ct.loai === 'doi_trong' && (() => {
                const r = ct.thong_so.ban_kinh_doi_trong ?? 24;
                return (
                  <>
                    <path
                      d={`M 0 0 L ${(-r * 0.92).toFixed(1)} ${(-r * 0.35).toFixed(1)} A ${r} ${r} 0 0 1 ${(r * 0.92).toFixed(1)} ${(-r * 0.35).toFixed(1)} Z`}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2.1 : 1.3}
                      strokeLinejoin="round"
                    />
                    <circle cx={0} cy={0} r={r * 0.44} fill="#E2E8F0" stroke={vien} strokeWidth={1.2} />
                    <circle cx={0} cy={0} r={3.6} fill="#334155" />
                    <circle cx={0} cy={-r * 0.62} r={2.8} fill="#7A5416" opacity={0.7} />
                  </>
                );
              })()}

              {/* 22 chi tiết cơ khí lõi bổ sung */}
              {ve_chi_tiet_2d_bo_sung(ct, kq, vl, vien, dang_chon)}

              {/* Tay quay cầm tay trực tiếp */}
              {ct.loai === 'tay_quay' && (() => {
                const L = Math.max(20, ct.thong_so.chieu_dai ?? 55);
                return (
                  <>
                    <rect
                      x={-10}
                      y={-8.5}
                      width={L + 20}
                      height={17}
                      rx={8.5}
                      fill={vl.mau_2d}
                      stroke={vien}
                      strokeWidth={dang_chon ? 2.1 : 1.2}
                    />
                    <circle cx={0} cy={0} r={4.5} fill="#FFFFFF" stroke={vl.vien_2d} strokeWidth={1.3} />
                    {/* Núm tay quay đồng thau có vòng gợi ý cầm nắm kéo quay bất cứ lúc nào */}
                    <g
                      onPointerDown={(e) => xu_ly_pointer_down_ct(e, ct, true)}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <circle
                        cx={L}
                        cy={0}
                        r={12.5}
                        fill="#0B63B6"
                        opacity={cong_cu === 'quay_tay' || dang_hover || dang_quay?.id === ct.id ? 0.16 : 0.06}
                      />
                      <circle
                        cx={L}
                        cy={0}
                        r={7.5}
                        fill="#B47012"
                        stroke="#FFFFFF"
                        strokeWidth={1.8}
                      />
                      <circle cx={L} cy={0} r={2.4} fill="#FDF4E7" />
                    </g>
                  </>
                );
              })()}
            </g>
          );
        })}

        {/* Hiển thị cổng nối / chốt độc lập: chọn trực tiếp, kéo riêng và hiện tên chốt */}
        {mat_phang === 'XY' &&
          du_an.chi_tiet
            .filter(
              (ct) =>
                can_hien_cong ||
                da_chon_set.has(ct.id) ||
                chot_chon?.chi_tiet_id === ct.id ||
                hover_ct_id === ct.id,
            )
            .map((ct) => {
              const kq = dong_hoc.chi_tiet[ct.id];
              if (!kq) return null;
              return ct.cong_noi.map((cong) => {
                const ref = tao_tham_chieu(ct.id, cong.id);
                const pt = kq.cong_the_gioi[cong.id];
                if (!pt) return null;
                const dang_chon_tu = cho_ket_noi_tu === ref;
                const dang_theo_doi = du_an.theo_doi_quy_dao.includes(ref);
                const dang_chon_chot =
                  chot_chon?.chi_tiet_id === ct.id && chot_chon?.cong_id === cong.id;
                const r_pin = cong.ban_kinh_chot ? Math.max(4.5, Math.min(10, cong.ban_kinh_chot)) : 5.4;
                const mau_vien = dang_chon_chot
                  ? '#0284C7'
                  : cong.doc_lap
                  ? '#D97706'
                  : '#0B63B6';
                return (
                  <g key={ref}>
                    {dang_chon_chot && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={r_pin + 5.5}
                        fill="#38BDF8"
                        fillOpacity={0.22}
                        stroke="#0284C7"
                        strokeWidth={1.8}
                        strokeDasharray="3 2"
                        pointerEvents="none"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={dang_chon_tu ? 7.5 : dang_chon_chot ? r_pin + 1.5 : r_pin}
                      fill={
                        dang_chon_tu
                          ? '#0B63B6'
                          : dang_chon_chot
                          ? '#0284C7'
                          : dang_theo_doi
                          ? '#B47012'
                          : cong.doc_lap
                          ? '#FEF3C7'
                          : '#FFFFFF'
                      }
                      stroke={dang_chon_tu || dang_chon_chot ? '#FFFFFF' : mau_vien}
                      strokeWidth={2}
                      className={cong_cu === 'chon_keo' && cong.loai !== 'tam' ? 'cursor-move' : 'cursor-pointer'}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        if (can_hien_cong) {
                          on_chon_cong_noi(ref);
                          return;
                        }
                        on_chon_chi_tiet(ct.id);
                        on_chon_chot?.({ chi_tiet_id: ct.id, cong_id: cong.id });
                        if (cong_cu === 'chon_keo' && cong.loai !== 'tam' && on_di_chuyen_chot) {
                          da_ghi_undo_keo_ref.current = false;
                          set_dang_keo_chot({ ct_id: ct.id, cong_id: cong.id });
                          svg_ref.current?.setPointerCapture(e.pointerId);
                        }
                      }}
                    />
                    {(dang_chon_chot || (da_chon_set.has(ct.id) && cong.loai !== 'tam')) && (
                      <text
                        x={pt.x}
                        y={pt.y - r_pin - 6}
                        textAnchor="middle"
                        fontSize={7.8}
                        fontWeight={700}
                        fill={dang_chon_chot ? '#0369A1' : '#475569'}
                        className="font-mono pointer-events-none"
                      >
                        {cong.id}
                      </text>
                    )}
                  </g>
                );
              });
            })}

        {/* Đánh dấu đường nét đứt cho các mối nối đang Mở (chưa khóa truyền động) */}
        {du_an.rang_buoc
          .filter((rb) => rb.da_khoa === false && rb.loai !== 'day_dai')
          .map((rb) => {
            const ta = tach_tham_chieu(rb.a);
            const tb = tach_tham_chieu(rb.b);
            const pa = dong_hoc.chi_tiet[ta.chi_tiet_id]?.cong_the_gioi[ta.cong_id];
            const pb = dong_hoc.chi_tiet[tb.chi_tiet_id]?.cong_the_gioi[tb.cong_id];
            if (!pa || !pb) return null;
            return (
              <line
                key={`mo_${rb.id}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke="#64748B"
                strokeWidth={1.6}
                strokeDasharray="4 4"
                opacity={0.75}
                pointerEvents="none"
              />
            );
          })}

        {/* Đánh dấu các chốt đang dùng chung hoặc đã Khóa chốt (luôn hiển thị rõ để dễ kiểm tra) */}
        {Array.from(nhom_chot_chung.values()).map((nhom) => {
          const pt = dong_hoc.chi_tiet[nhom.chi_tiet_id]?.cong_the_gioi[nhom.cong_id];
          if (!pt) return null;
          const mau_vien = nhom.da_khoa ? '#D97706' : '#0B63B6';
          const mau_nen = nhom.da_khoa ? '#FEF3C7' : '#E8F2FC';
          return (
            <g key={`lock_${nhom.ref}`} pointerEvents="none">
              <circle cx={pt.x} cy={pt.y} r={10.5} fill={mau_nen} fillOpacity={0.55} stroke={mau_vien} strokeWidth={1.7} strokeDasharray={nhom.da_khoa ? undefined : '3 2'} />
              <circle cx={pt.x} cy={pt.y} r={4.6} fill={mau_vien} stroke="#FFFFFF" strokeWidth={1.2} />
              {nhom.chi_tiet_lien_ket.length >= 2 && (
                <g transform={`translate(${pt.x + 11}, ${pt.y - 11})`}>
                  <circle r={6.5} fill={mau_vien} stroke="#FFFFFF" strokeWidth={1} />
                  <text
                    x={0}
                    y={2.4}
                    textAnchor="middle"
                    fontSize={7.2}
                    fontWeight={700}
                    fill="#FFFFFF"
                    className="font-mono"
                  >
                    {nhom.chi_tiet_lien_ket.length}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Vòng bắt dính Smart Snap khi đang kéo chi tiết */}
        {goi_y_snap && goi_y_snap.loai !== 'luoi' && (
          <g pointerEvents="none">
            <circle
              cx={goi_y_snap.x}
              cy={goi_y_snap.y}
              r={18}
              fill="none"
              stroke={goi_y_snap.loai === 'an_khop_rang' ? '#1D7A56' : '#0B63B6'}
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
            <circle
              cx={goi_y_snap.x}
              cy={goi_y_snap.y}
              r={4}
              fill={goi_y_snap.loai === 'an_khop_rang' ? '#1D7A56' : '#0B63B6'}
            />
          </g>
        )}
        {/* Khung quét chọn nhiều đối tượng */}
        {khung_quet && (
          <rect
            x={Math.min(khung_quet.x0, khung_quet.x1)}
            y={Math.min(khung_quet.y0, khung_quet.y1)}
            width={Math.abs(khung_quet.x1 - khung_quet.x0)}
            height={Math.abs(khung_quet.y1 - khung_quet.y0)}
            fill="#0B63B6"
            fillOpacity={0.1}
            stroke="#0B63B6"
            strokeWidth={1.2}
            strokeDasharray="4 3"
            pointerEvents="none"
          />
        )}
        {/* Điểm cảnh báo đỏ tại các vị trí va chạm cùng lớp Z */}
        {(va_cham_thuc_te ?? []).map((vc, idx) => (
          <g key={`vc_${idx}`} pointerEvents="none">
            <circle
              cx={vc.diem_va_cham.x}
              cy={vc.diem_va_cham.y}
              r={11}
              fill="#D93829"
              fillOpacity={0.18}
              stroke="#C43B29"
              strokeWidth={1.6}
            />
            <line
              x1={vc.diem_va_cham.x - 4.5}
              y1={vc.diem_va_cham.y - 4.5}
              x2={vc.diem_va_cham.x + 4.5}
              y2={vc.diem_va_cham.y + 4.5}
              stroke="#C43B29"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <line
              x1={vc.diem_va_cham.x + 4.5}
              y1={vc.diem_va_cham.y - 4.5}
              x2={vc.diem_va_cham.x - 4.5}
              y2={vc.diem_va_cham.y + 4.5}
              stroke="#C43B29"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Điểm đánh dấu đỏ tại các khớp/ràng buộc bị kẹt hình học hoặc tự hãm */}
        {dong_hoc.chan_doan_ket
          .filter((cd) => cd.nghiem_trong === 'ket' && cd.diem_ket)
          .map((cd, idx) => (
            <g key={`ket_${idx}`} pointerEvents="none">
              <circle
                cx={cd.diem_ket!.x}
                cy={cd.diem_ket!.y}
                r={14}
                fill="#C43B29"
                fillOpacity={0.16}
                stroke="#C43B29"
                strokeWidth={2}
                strokeDasharray="4 2"
              />
              <circle cx={cd.diem_ket!.x} cy={cd.diem_ket!.y} r={4.5} fill="#C43B29" stroke="#FFFFFF" strokeWidth={1.2} />
            </g>
          ))}
      </svg>

      {/* Thẻ chẩn đoán kẹt cụ thể ở góc trên bên dưới thanh nhãn */}
      {chan_doan_ket_dau && (
        <div className="pointer-events-none absolute top-11 right-2.5 left-2.5 flex justify-center">
          <div className="max-w-lg rounded-md border border-[#F0B8B0] bg-[#FCECE9]/96 px-3 py-1.5 text-[11px] text-[#9C2B1C] shadow-xs">
            <span className="font-semibold">Kẹt khớp: {chan_doan_ket_dau.tham_so}</span>
            <span className="mx-1.5 text-[#C43B29]">·</span>
            <span>Hiện tại: <b className="font-mono">{chan_doan_ket_dau.gia_tri_hien_tai}</b></span>
            <span className="mx-1.5 text-[#C43B29]">·</span>
            <span>Hợp lệ: <b className="font-mono">{chan_doan_ket_dau.khoang_hop_le}</b></span>
          </div>
        </div>
      )}

      {/* Thanh nhãn, chuyển mặt phẳng làm việc XY/XZ/YZ & nút căn giữa */}
      <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5 rounded border border-[#D8DFE6]/80 bg-white/92 px-2 py-1 text-xs text-[#51606E]">
          <span className="truncate font-semibold text-[#17202A]">2D</span>
          {on_doi_mat_phang && (
            <div className="flex rounded border border-[#D8DFE6] bg-[#F7F9FB] p-0.5 text-[10px]">
              {(['XY', 'XZ', 'YZ'] as const).map((mp) => (
                <button
                  key={mp}
                  type="button"
                  onClick={() => on_doi_mat_phang(mp)}
                  className={`rounded px-1.5 py-0.5 font-mono font-semibold transition-colors ${
                    mat_phang === mp
                      ? 'bg-[#0B63B6] text-white'
                      : 'text-[#51606E] hover:text-[#17202A]'
                  }`}
                  title={`Chuyển mặt phẳng làm việc ${mp}`}
                >
                  {mp}
                </button>
              ))}
            </div>
          )}
          <span className="hidden sm:inline tabular-nums whitespace-nowrap text-[11px]">mm</span>
        </div>

        <button
          type="button"
          onClick={reset_khung_nhin}
          className="pointer-events-auto shrink-0 rounded border border-[#D8DFE6] bg-white px-2.5 py-1 text-xs font-medium text-[#51606E] transition-colors hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
        >
          Căn giữa
        </button>
      </div>

      {/* Thanh thao tác nhanh khi chọn đối tượng (hoặc hướng dẫn ngữ cảnh gọn nhẹ) */}
      {da_chon_set.size > 0 && cong_cu === 'chon_keo' ? (
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex justify-center">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-[#D8DFE6] bg-white/96 px-2.5 py-1.5 text-xs text-[#17202A] shadow-sm">
            <span className="font-semibold text-[#0B63B6] tabular-nums whitespace-nowrap pr-0.5">
              {da_chon_set.size} chọn
            </span>
            {da_chon_set.size >= 2 && (
              <>
                <button
                  type="button"
                  onClick={() => on_can_giong('ngang')}
                  className="flex items-center gap-0.5 rounded border border-[#D8DFE6] bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
                  title="Căn thẳng hàng ngang (cùng tọa độ Y)"
                >
                  <AlignCenterHorizontal className="h-3 w-3" />
                  Ngang
                </button>
                <button
                  type="button"
                  onClick={() => on_can_giong('doc')}
                  className="flex items-center gap-0.5 rounded border border-[#D8DFE6] bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
                  title="Căn thẳng hàng dọc (cùng tọa độ X)"
                >
                  <AlignCenterVertical className="h-3 w-3" />
                  Dọc
                </button>
                <button
                  type="button"
                  onClick={() => on_can_giong('dong_tam')}
                  className="flex items-center gap-0.5 rounded border border-[#D8DFE6] bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
                  title="Gom đồng tâm cùng một trục (rất tiện ghép ly hợp vấu, bánh răng)"
                >
                  <Crosshair className="h-3 w-3" />
                  Đồng tâm
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => on_xoay_nhom(90)}
              className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
              title="Xoay +90° (phím R)"
            >
              <RotateCw className="h-3 w-3" />
              90°
            </button>
            <button
              type="button"
              onClick={() => on_xoay_nhom(180)}
              className="rounded border border-[#D8DFE6] px-1.5 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
              title="Xoay 180°"
            >
              180°
            </button>
            <button
              type="button"
              onClick={on_lat_mat_chon}
              className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#B47012] hover:text-[#B47012] whitespace-nowrap"
              title="Lật úp mặt 3D (ghép 2 chi tiết đối mặt)"
            >
              <FlipVertical2 className="h-3 w-3" />
              Lật
            </button>
            <button
              type="button"
              onClick={on_nhan_doi}
              className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2 py-0.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
              title="Nhân đôi (Ctrl+D)"
            >
              <Copy className="h-3 w-3" />
              Nhân đôi
            </button>
            <button
              type="button"
              onClick={on_xoa_nhom}
              className="flex items-center gap-1 rounded border border-[#F3C8C2] bg-[#FCECE9] px-2 py-0.5 text-[11px] font-medium text-[#C43B29] hover:bg-[#F9DDD8] whitespace-nowrap"
              title="Xóa (Delete)"
            >
              <Trash2 className="h-3 w-3" />
              Xóa
            </button>
            <button
              type="button"
              onClick={() => on_chon_chi_tiet(null)}
              className="flex h-6 w-6 items-center justify-center rounded text-[#51606E] hover:bg-[#F2F4F7]"
              title="Bỏ chọn (Esc)"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        (thong_bao_cong_cu || goi_y_snap?.nhan || cong_cu === 'quay_tay' || cong_cu === 'chon_keo') && (
          <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex justify-center">
            <div className="max-w-md rounded-md border border-[#D8DFE6] bg-white/95 px-2.5 py-1 text-center text-[11px] sm:text-xs text-[#17202A] shadow-xs">
              {goi_y_snap?.nhan ??
                thong_bao_cong_cu ??
                (cong_cu === 'chon_keo'
                  ? 'Quét nền để chọn nhiều, giữ Shift bấm chọn thêm, kéo để dời nhóm'
                  : 'Kéo núm đồng thau hoặc bánh quay để xoay trái / phải')}
            </div>
          </div>
        )
      )}
    </div>
  );
};
