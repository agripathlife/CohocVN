import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Cog,
  Copy,
  Disc,
  Download,
  Hand,
  Layers,
  Link2,
  Lock,
  Magnet,
  MousePointer2,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  SlidersHorizontal,
  Spline,
  Trash2,
  Undo2,
  Upload,
  Video,
  Waypoints,
  X,
} from 'lucide-react';
import {
  giai_dong_hoc,
  tach_tham_chieu,
  tim_nhom_chot_chung,
  tinh_khoang_cach_an_khop_rang,
  type GoiYBatDinh,
} from './cokhi/bo_giai_dong_hoc';
import {
  cap_nhat_cong_noi,
  tao_chi_tiet_mac_dinh,
  tao_id_ngan,
  type ChiTietCoKhi,
  type ChotDangChon,
  type CongNoi,
  type DayThungCoKhi,
  type DuAnCoKhi,
  type KetQuaDongHoc,
  type LoaiChiTiet,
  type MatPhangLamViec,
  type NguonDongCoKhi,
  type RangBuocCoKhi,
  type ToaDo2D,
} from './cokhi/kieu_du_lieu';
import { DANH_SACH_BAI_MAU, tao_ban_ve_trong } from './cokhi/bai_mau';
import {
  doc_du_an_cuc_bo,
  luu_du_an_cuc_bo,
  nhap_tep_cokhi,
  xuat_tep_cokhi,
} from './cokhi/luu_tru_cokhi';
import { SanKhau2D, type CongCu2D } from './components/SanKhau2D';
import { SanKhau3D, type TayCam3D } from './components/SanKhau3D';
import { BangThuVien } from './components/BangThuVien';
import { BangThongSo } from './components/BangThongSo';
import { giai_tang_z_chong_va_cham } from './engine3d/giai_tang_z';
import { kiem_tra_va_cham_thuc_te } from './cokhi/bo_kiem_tra_va_cham';

type CheDoKhungNhin = '2d' | 'song_song' | '3d';

const MAX_DIEM_QUY_DAO = 280;
const MAX_LICH_SU = 40;

function sao_chep_du_an(da: DuAnCoKhi): DuAnCoKhi {
  return typeof structuredClone === 'function'
    ? structuredClone(da)
    : (JSON.parse(JSON.stringify(da)) as DuAnCoKhi);
}

function lay_co_man_hinh_lon(): boolean {
  if (typeof window === 'undefined') return true;
  return window.innerWidth >= 1024;
}

export default function App() {
  const [la_desktop, set_la_desktop] = useState<boolean>(() => lay_co_man_hinh_lon());
  const [du_an, set_du_an] = useState<DuAnCoKhi>(
    () => doc_du_an_cuc_bo() ?? DANH_SACH_BAI_MAU[0].tao(),
  );
  const [bai_mau_dang_mo, set_bai_mau_dang_mo] = useState<string | null>(
    () => (doc_du_an_cuc_bo() ? null : DANH_SACH_BAI_MAU[0].id),
  );
  // Desktop mở song song 2D + 3D; điện thoại/màn nhỏ mặc định mở 3D toàn màn hình để luôn rõ nét
  const [che_do_xem, set_che_do_xem] = useState<CheDoKhungNhin>(() =>
    lay_co_man_hinh_lon() ? 'song_song' : '3d',
  );
  // Trên màn hình nhỏ, các bảng luôn đóng mặc định và mở dạng ngăn phủ không bóp méo sân khấu
  const [hien_thu_vien, set_hien_thu_vien] = useState<boolean>(() => lay_co_man_hinh_lon());
  const [hien_thong_so, set_hien_thong_so] = useState<boolean>(() => lay_co_man_hinh_lon());
  const [mo_tuy_chon_nho, set_mo_tuy_chon_nho] = useState(false);

  const [cong_cu, set_cong_cu] = useState<CongCu2D>('quay_tay');
  const [mat_phang, set_mat_phang] = useState<MatPhangLamViec>('XY');
  const [chot_chon, set_chot_chon] = useState<ChotDangChon | null>(null);
  const [danh_sach_chon_ids, set_danh_sach_chon_ids] = useState<string[]>(['tay_quay_01']);
  const [rang_buoc_chon_id, set_rang_buoc_chon_id] = useState<string | null>(null);
  const chi_tiet_chon_id =
    danh_sach_chon_ids.length > 0 ? danh_sach_chon_ids[danh_sach_chon_ids.length - 1] : null;

  const chon_mot_chi_tiet = useCallback((id: string | null) => {
    set_danh_sach_chon_ids(id ? [id] : []);
    if (!id) set_chot_chon(null);
    else set_chot_chon((prev) => (prev && prev.chi_tiet_id !== id ? null : prev));
  }, []);

  // Lịch sử Hoàn tác / Làm lại (Undo / Redo)
  const undo_stack_ref = useRef<DuAnCoKhi[]>([]);
  const redo_stack_ref = useRef<DuAnCoKhi[]>([]);
  const du_an_ref = useRef<DuAnCoKhi>(du_an);
  du_an_ref.current = du_an;
  const last_param_undo_ref = useRef(0);
  const [thong_ke_lich_su, set_thong_ke_lich_su] = useState({ undo: 0, redo: 0 });

  // Trạng thái mô phỏng & điều khiển tay
  const [dang_chay, set_dang_chay] = useState(true);
  const [he_so_toc_do, set_he_so_toc_do] = useState(1.0);
  const [thoi_gian_giay, set_thoi_gian_giay] = useState(0);
  const [step_tick, set_step_tick] = useState(0);
  const goc_tich_luy_ref = useRef<Record<string, number>>({});
  const pha_tich_luy_ref = useRef<Record<string, number>>({});
  const dt_buoc_ref = useRef(0);
  const prev_bi_ket_ref = useRef(false);
  const [ghi_de_goc_tay, set_ghi_de_goc_tay] = useState<Record<string, number>>({});
  const [hien_quy_dao, set_hien_quy_dao] = useState(true);
  const [x_ray, set_x_ray] = useState(false);
  const [hien_nen_3d, set_hien_nen_3d] = useState<boolean>(() => {
    try {
      const luu = localStorage.getItem('co_hoc_vn_hien_nen_3d');
      return luu === null ? true : luu === '1';
    } catch {
      return true;
    }
  });
  const [phan_lop_z, set_phan_lop_z] = useState(0);
  const [dang_ghi_video, set_dang_ghi_video] = useState(false);
  const [bat_smart_snap, set_bat_smart_snap] = useState<boolean>(() => {
    try {
      const luu = localStorage.getItem('co_hoc_vn_smart_snap');
      return luu === null ? true : luu === '1';
    } catch {
      return true;
    }
  });
  const [chan_khi_va_cham, set_chan_khi_va_cham] = useState<boolean>(() => {
    try {
      const luu = localStorage.getItem('co_hoc_vn_chan_va_cham');
      return luu === null ? true : luu === '1';
    } catch {
      return true;
    }
  });
  const [thong_bao, set_thong_bao] = useState<string | null>(null);
  const prev_so_va_cham_ref = useRef(0);

  // Trạng thái nối 2 chạm (thanh nối, dây đai, ăn khớp răng, cam)
  const [cho_ket_noi_tu, set_cho_ket_noi_tu] = useState<string | null>(null);

  const san_khau_3d_ref = useRef<TayCam3D | null>(null);
  const file_input_ref = useRef<HTMLInputElement | null>(null);
  const trang_thai_truoc_ref = useRef<KetQuaDongHoc | null>(null);
  const lich_su_quy_dao_ref = useRef<Record<string, ToaDo2D[]>>({});

  // Theo dõi thay đổi kích thước màn hình để chuyển bố cục mượt mà
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const cap_nhat = () => {
      const lon = mq.matches;
      set_la_desktop(lon);
      if (!lon) {
        set_che_do_xem((prev) => (prev === 'song_song' ? '3d' : prev));
        set_hien_thu_vien(false);
        set_hien_thong_so(false);
      } else {
        set_mo_tuy_chon_nho(false);
      }
    };
    mq.addEventListener('change', cap_nhat);
    return () => mq.removeEventListener('change', cap_nhat);
  }, []);

  // Tự động lưu cục bộ mỗi khi thay đổi thiết kế
  useEffect(() => {
    luu_du_an_cuc_bo(du_an);
  }, [du_an]);

  useEffect(() => {
    try {
      localStorage.setItem('co_hoc_vn_smart_snap', bat_smart_snap ? '1' : '0');
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [bat_smart_snap]);

  useEffect(() => {
    try {
      localStorage.setItem('co_hoc_vn_chan_va_cham', chan_khi_va_cham ? '1' : '0');
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [chan_khi_va_cham]);

  useEffect(() => {
    try {
      localStorage.setItem('co_hoc_vn_hien_nen_3d', hien_nen_3d ? '1' : '0');
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [hien_nen_3d]);

  const hien_thong_bao = useCallback((msg: string) => {
    set_thong_bao(msg);
  }, []);

  useEffect(() => {
    if (!thong_bao) return;
    const t = window.setTimeout(() => set_thong_bao(null), 2600);
    return () => window.clearTimeout(t);
  }, [thong_bao]);

  // Vòng lặp tích phân từng bước (incremental stepping) — dừng ngay khi kẹt hoặc va chạm
  useEffect(() => {
    if (!dang_chay || Object.keys(ghi_de_goc_tay).length > 0) {
      dt_buoc_ref.current = 0;
      return;
    }
    let raf_id = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)) * he_so_toc_do;
      last = now;
      dt_buoc_ref.current = dt;
      set_step_tick((prev) => prev + 1);
      set_thoi_gian_giay((prev) => prev + dt);
      raf_id = requestAnimationFrame(step);
    };
    raf_id = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf_id);
      dt_buoc_ref.current = 0;
    };
  }, [dang_chay, he_so_toc_do, ghi_de_goc_tay]);

  // Tính tầng Z chống va chạm (chỉ phụ thuộc cấu trúc dự án)
  const ket_qua_z = useMemo(() => giai_tang_z_chong_va_cham(du_an), [du_an]);

  // Giải ràng buộc động học thực tế tại bước hiện tại (No-cheat Solver)
  const { dong_hoc, va_cham_thuc_te } = useMemo(() => {
    void step_tick;
    const dt_nay = dang_chay && Object.keys(ghi_de_goc_tay).length === 0 ? dt_buoc_ref.current : 0;
    const kq = giai_dong_hoc(du_an, {
      thoi_gian_giay,
      dt_giay: dt_nay,
      goc_tich_luy: goc_tich_luy_ref.current,
      pha_tich_luy: pha_tich_luy_ref.current,
      ghi_de_goc_tay,
      trang_thai_truoc: trang_thai_truoc_ref.current,
    });
    const vc = kiem_tra_va_cham_thuc_te(du_an, kq, ket_qua_z);
    const bi_chan_buoc = kq.bi_ket || (chan_khi_va_cham && vc.length > 0);

    // Chỉ tích lũy góc mới khi KHÔNG bị kẹt ràng buộc/tự hãm và KHÔNG va chạm
    if (dt_nay > 0 && !bi_chan_buoc) {
      for (const nd of du_an.nguon_dong) {
        if (!nd.dang_bat) continue;
        const omega = (nd.toc_do_rpm * Math.PI * 2) / 60;
        if (nd.che_do === 'lac_goc') {
          pha_tich_luy_ref.current[nd.gan_vao] = (pha_tich_luy_ref.current[nd.gan_vao] ?? 0) + omega * dt_nay;
        } else {
          goc_tich_luy_ref.current[nd.gan_vao] = (goc_tich_luy_ref.current[nd.gan_vao] ?? 0) + omega * dt_nay * nd.chieu;
        }
      }
    }

    // Lưu trạng thái tham chiếu để lần sau giữ nguyên tư thế khi bị khóa/kẹt
    if (!bi_chan_buoc || !trang_thai_truoc_ref.current) {
      trang_thai_truoc_ref.current = kq;
    }
    return { dong_hoc: kq, va_cham_thuc_te: vc };
  }, [du_an, step_tick, thoi_gian_giay, ghi_de_goc_tay, dang_chay, ket_qua_z, chan_khi_va_cham]);

  // Tự động dừng ngay tại điểm kẹt ràng buộc / tự hãm trục vít hoặc va chạm vật rắn
  useEffect(() => {
    const so_moi = va_cham_thuc_te.length;
    if (dong_hoc.bi_ket && dang_chay && !prev_bi_ket_ref.current) {
      const cd = dong_hoc.chan_doan_ket.find((c) => c.nghiem_trong === 'ket');
      set_dang_chay(false);
      hien_thong_bao(
        cd
          ? `Đã khóa chuyển động: ${cd.thong_diep}`
          : 'Đã khóa chuyển động do mất điều kiện lắp ghép.',
      );
    } else if (chan_khi_va_cham && dang_chay && so_moi > 0 && prev_so_va_cham_ref.current === 0) {
      const dau = va_cham_thuc_te[0];
      set_dang_chay(false);
      hien_thong_bao(
        dau.ly_do
          ? `Đã tự dừng: ${dau.ly_do}`
          : `Đã tự dừng do va chạm: ${dau.ten_a} ↔ ${dau.ten_b}`,
      );
    }
    prev_bi_ket_ref.current = dong_hoc.bi_ket;
    prev_so_va_cham_ref.current = so_moi;
  }, [dong_hoc.bi_ket, dong_hoc.chan_doan_ket, va_cham_thuc_te, chan_khi_va_cham, dang_chay, hien_thong_bao]);

  // Ghi nhận vệt quỹ đạo (Trace Path / Locus) — tự reset nhánh nếu bước nhảy bất thường
  useEffect(() => {
    const hist = lich_su_quy_dao_ref.current;
    Object.keys(hist).forEach((k) => {
      if (!du_an.theo_doi_quy_dao.includes(k)) delete hist[k];
    });
    Object.entries(dong_hoc.diem_quy_dao).forEach(([ref, pt]) => {
      const arr = hist[ref] ?? [];
      const cuoi = arr[arr.length - 1];
      if (!cuoi) {
        hist[ref] = [{ x: pt.x, y: pt.y }];
        return;
      }
      const dist = Math.hypot(pt.x - cuoi.x, pt.y - cuoi.y);
      if (dist > 35) {
        // Khi đổi mẫu, kéo tay nhanh hoặc đảo nhánh, tránh vẽ đường thẳng cắt ngang không gian
        hist[ref] = [{ x: pt.x, y: pt.y }];
        return;
      }
      if (dist > 1.2) {
        arr.push({ x: pt.x, y: pt.y });
        if (arr.length > MAX_DIEM_QUY_DAO) arr.shift();
        hist[ref] = arr;
      }
    });
  }, [dong_hoc, du_an.theo_doi_quy_dao]);

  const xoa_vet_quy_dao = useCallback(() => {
    lich_su_quy_dao_ref.current = {};
  }, []);

  const cap_nhat_dem_lich_su = useCallback(() => {
    set_thong_ke_lich_su({
      undo: undo_stack_ref.current.length,
      redo: redo_stack_ref.current.length,
    });
  }, []);

  const ghi_moc_lich_su = useCallback(() => {
    const stack = undo_stack_ref.current;
    stack.push(sao_chep_du_an(du_an_ref.current));
    if (stack.length > MAX_LICH_SU) stack.shift();
    redo_stack_ref.current = [];
    cap_nhat_dem_lich_su();
  }, [cap_nhat_dem_lich_su]);

  const ghi_moc_lich_su_thong_so = useCallback(() => {
    const now = performance.now();
    if (now - last_param_undo_ref.current > 650) {
      ghi_moc_lich_su();
    }
    last_param_undo_ref.current = now;
  }, [ghi_moc_lich_su]);

  const xu_ly_undo = useCallback(() => {
    const truoc = undo_stack_ref.current.pop();
    if (!truoc) return;
    redo_stack_ref.current.push(sao_chep_du_an(du_an_ref.current));
    trang_thai_truoc_ref.current = null;
    lich_su_quy_dao_ref.current = {};
    set_du_an(truoc);
    set_ghi_de_goc_tay({});
    set_cho_ket_noi_tu(null);
    const ton_tai = new Set(truoc.chi_tiet.map((c) => c.id));
    set_danh_sach_chon_ids((prev) => prev.filter((id) => ton_tai.has(id)));
    set_rang_buoc_chon_id((prev) => (prev && truoc.rang_buoc.some((r) => r.id === prev) ? prev : null));
    cap_nhat_dem_lich_su();
    hien_thong_bao('Đã hoàn tác thao tác vừa rồi.');
  }, [cap_nhat_dem_lich_su, hien_thong_bao]);

  const xu_ly_redo = useCallback(() => {
    const sau = redo_stack_ref.current.pop();
    if (!sau) return;
    undo_stack_ref.current.push(sao_chep_du_an(du_an_ref.current));
    trang_thai_truoc_ref.current = null;
    lich_su_quy_dao_ref.current = {};
    set_du_an(sau);
    set_ghi_de_goc_tay({});
    set_cho_ket_noi_tu(null);
    const ton_tai = new Set(sau.chi_tiet.map((c) => c.id));
    set_danh_sach_chon_ids((prev) => prev.filter((id) => ton_tai.has(id)));
    set_rang_buoc_chon_id((prev) => (prev && sau.rang_buoc.some((r) => r.id === prev) ? prev : null));
    cap_nhat_dem_lich_su();
    hien_thong_bao('Đã làm lại thao tác.');
  }, [cap_nhat_dem_lich_su, hien_thong_bao]);

  const nap_du_an_moi = useCallback(
    (moi: DuAnCoKhi, id_mau: string | null) => {
      ghi_moc_lich_su();
      trang_thai_truoc_ref.current = null;
      lich_su_quy_dao_ref.current = {};
      goc_tich_luy_ref.current = {};
      pha_tich_luy_ref.current = {};
      dt_buoc_ref.current = 0;
      prev_bi_ket_ref.current = false;
      set_du_an(moi);
      set_bai_mau_dang_mo(id_mau);
      set_thoi_gian_giay(0);
      set_step_tick(0);
      set_ghi_de_goc_tay({});
      set_cho_ket_noi_tu(null);
      const id_mac_dinh =
        moi.chi_tiet.find((c) => c.loai === 'tay_quay')?.id ?? moi.chi_tiet[0]?.id ?? null;
      chon_mot_chi_tiet(id_mac_dinh);
      set_rang_buoc_chon_id(null);
      set_dang_chay(moi.nguon_dong.length > 0);
      if (!la_desktop) {
        set_hien_thu_vien(false);
      }
    },
    [chon_mot_chi_tiet, ghi_moc_lich_su, la_desktop],
  );

  // Xóa 1 hoặc nhiều chi tiết (hoặc xóa ràng buộc đang chọn)
  const xu_ly_xoa_nhom = useCallback(
    (ids_cu_the?: string[]) => {
      const muc_tieu = ids_cu_the ?? danh_sach_chon_ids;
      if (muc_tieu.length === 0) {
        if (rang_buoc_chon_id) {
          ghi_moc_lich_su();
          set_du_an((prev) => ({
            ...prev,
            rang_buoc: prev.rang_buoc.filter((rb) => rb.id !== rang_buoc_chon_id),
          }));
          set_rang_buoc_chon_id(null);
          xoa_vet_quy_dao();
          hien_thong_bao('Đã xóa liên kết đang chọn.');
        }
        return;
      }
      const xoa_set = new Set(muc_tieu);
      ghi_moc_lich_su();
      set_du_an((prev) => ({
        ...prev,
        chi_tiet: prev.chi_tiet.filter((c) => !xoa_set.has(c.id)),
        rang_buoc: prev.rang_buoc.filter(
          (rb) =>
            !xoa_set.has(tach_tham_chieu(rb.a).chi_tiet_id) &&
            !xoa_set.has(tach_tham_chieu(rb.b).chi_tiet_id),
        ),
        nguon_dong: prev.nguon_dong.filter((nd) => !xoa_set.has(nd.gan_vao)),
        theo_doi_quy_dao: prev.theo_doi_quy_dao.filter(
          (ref) => !xoa_set.has(tach_tham_chieu(ref).chi_tiet_id),
        ),
      }));
      set_danh_sach_chon_ids((prev) => prev.filter((id) => !xoa_set.has(id)));
      xoa_vet_quy_dao();
      set_bai_mau_dang_mo(null);
      hien_thong_bao(muc_tieu.length > 1 ? `Đã xóa ${muc_tieu.length} chi tiết.` : 'Đã xóa chi tiết.');
    },
    [danh_sach_chon_ids, ghi_moc_lich_su, hien_thong_bao, rang_buoc_chon_id, xoa_vet_quy_dao],
  );

  // Nhân đôi 1 hoặc nhiều chi tiết kèm toàn bộ liên kết nội bộ trong nhóm chọn
  const xu_ly_nhan_doi = useCallback(() => {
    if (danh_sach_chon_ids.length === 0) return;
    const goc_set = new Set(danh_sach_chon_ids);
    const map_id = new Map<string, string>();
    const chi_tiet_moi: ChiTietCoKhi[] = [];
    const bu_dich = 28;

    for (const ct of du_an_ref.current.chi_tiet) {
      if (!goc_set.has(ct.id)) continue;
      const id_moi = tao_id_ngan(ct.loai);
      map_id.set(ct.id, id_moi);
      const ban_sao: ChiTietCoKhi = sao_chep_du_an({ ...du_an_ref.current, chi_tiet: [ct], rang_buoc: [], nguon_dong: [], theo_doi_quy_dao: [] }).chi_tiet[0];
      ban_sao.id = id_moi;
      ban_sao.vi_tri = { x: ct.vi_tri.x + bu_dich, y: ct.vi_tri.y + bu_dich };
      ban_sao.cong_noi = cap_nhat_cong_noi(ban_sao);
      chi_tiet_moi.push(ban_sao);
    }

    if (chi_tiet_moi.length === 0) return;

    const rang_buoc_moi: RangBuocCoKhi[] = [];
    for (const rb of du_an_ref.current.rang_buoc) {
      const ta = tach_tham_chieu(rb.a);
      const tb = tach_tham_chieu(rb.b);
      const id_a = map_id.get(ta.chi_tiet_id);
      const id_b = map_id.get(tb.chi_tiet_id);
      if (id_a && id_b) {
        rang_buoc_moi.push({
          ...rb,
          id: tao_id_ngan('rb'),
          a: `${id_a}.${ta.cong_id}`,
          b: `${id_b}.${tb.cong_id}`,
        });
      }
    }

    ghi_moc_lich_su();
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: [...prev.chi_tiet, ...chi_tiet_moi],
      rang_buoc: [...prev.rang_buoc, ...rang_buoc_moi],
    }));
    set_danh_sach_chon_ids(chi_tiet_moi.map((c) => c.id));
    set_cong_cu('chon_keo');
    set_bai_mau_dang_mo(null);
    xoa_vet_quy_dao();
    hien_thong_bao(
      chi_tiet_moi.length > 1
        ? `Đã nhân đôi ${chi_tiet_moi.length} chi tiết.`
        : `Đã nhân đôi "${chi_tiet_moi[0].ten}".`,
    );
  }, [danh_sach_chon_ids, ghi_moc_lich_su, hien_thong_bao, xoa_vet_quy_dao]);

  // Xoay pha một hoặc nhiều chi tiết đang chọn
  const xu_ly_xoay_nhom = useCallback(
    (goc_do: number) => {
      if (danh_sach_chon_ids.length === 0) return;
      const chon_set = new Set(danh_sach_chon_ids);
      const rad = (goc_do * Math.PI) / 180;
      ghi_moc_lich_su();
      set_du_an((prev) => ({
        ...prev,
        chi_tiet: prev.chi_tiet.map((c) => {
          if (!chon_set.has(c.id)) return c;
          return { ...c, goc_pha_rad: c.goc_pha_rad + rad };
        }),
      }));
      set_bai_mau_dang_mo(null);
      xoa_vet_quy_dao();
      hien_thong_bao(`Đã xoay ${goc_do > 0 ? `+${goc_do}` : goc_do}° cho chi tiết đang chọn.`);
    },
    [danh_sach_chon_ids, ghi_moc_lich_su, hien_thong_bao, xoa_vet_quy_dao],
  );

  // Lật úp mặt 3D (180° quanh trục Y) cho các chi tiết đang chọn (vd: ghép 2 ly hợp vấu úp mặt)
  const xu_ly_lat_mat_chon = useCallback(() => {
    if (danh_sach_chon_ids.length === 0) return;
    const chon_set = new Set(danh_sach_chon_ids);
    ghi_moc_lich_su();
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: prev.chi_tiet.map((c) => {
        if (!chon_set.has(c.id) || c.loai === 'truc_tron') return c;
        const gy_hien_tai = c.xoay_truc_y_do ?? (c.lat_mat_3d ? 180 : 0);
        return { ...c, xoay_truc_y_do: gy_hien_tai === 180 ? 0 : 180, lat_mat_3d: false };
      }),
    }));
    set_bai_mau_dang_mo(null);
    hien_thong_bao('Đã lật úp 180° quanh trục Y (xem rõ trong khung 3D).');
  }, [danh_sach_chon_ids, ghi_moc_lich_su, hien_thong_bao]);

  // Căn gióng nhanh nhóm chi tiết đang chọn: thẳng hàng ngang, dọc, hoặc gom đồng tâm
  const xu_ly_can_giong = useCallback(
    (kieu: 'ngang' | 'doc' | 'dong_tam') => {
      if (danh_sach_chon_ids.length < 2) return;
      const chon_set = new Set(danh_sach_chon_ids);
      const muc_tieu = du_an_ref.current.chi_tiet.filter((c) => chon_set.has(c.id));
      if (muc_tieu.length < 2) return;
      ghi_moc_lich_su();
      if (kieu === 'ngang') {
        const y_tb = Math.round(muc_tieu.reduce((s, c) => s + c.vi_tri.y, 0) / muc_tieu.length);
        set_du_an((prev) => ({
          ...prev,
          chi_tiet: prev.chi_tiet.map((c) =>
            chon_set.has(c.id) ? { ...c, vi_tri: { x: c.vi_tri.x, y: y_tb } } : c,
          ),
        }));
        hien_thong_bao(`Đã căn thẳng hàng ngang ${muc_tieu.length} chi tiết.`);
      } else if (kieu === 'doc') {
        const x_tb = Math.round(muc_tieu.reduce((s, c) => s + c.vi_tri.x, 0) / muc_tieu.length);
        set_du_an((prev) => ({
          ...prev,
          chi_tiet: prev.chi_tiet.map((c) =>
            chon_set.has(c.id) ? { ...c, vi_tri: { x: x_tb, y: c.vi_tri.y } } : c,
          ),
        }));
        hien_thong_bao(`Đã căn thẳng hàng dọc ${muc_tieu.length} chi tiết.`);
      } else {
        // Ưu tiên lấy tâm của truc_tron nếu có trong nhóm chọn
        const neo = muc_tieu.find((c) => c.loai === 'truc_tron') ?? muc_tieu[0];
        const x_neo = Math.round(neo.vi_tri.x);
        const y_neo = Math.round(neo.vi_tri.y);
        set_du_an((prev) => ({
          ...prev,
          chi_tiet: prev.chi_tiet.map((c) =>
            chon_set.has(c.id) ? { ...c, vi_tri: { x: x_neo, y: y_neo } } : c,
          ),
        }));
        hien_thong_bao(`Đã gom đồng tâm ${muc_tieu.length} chi tiết về "${neo.ten}".`);
      }
      set_bai_mau_dang_mo(null);
      xoa_vet_quy_dao();
    },
    [danh_sach_chon_ids, ghi_moc_lich_su, hien_thong_bao, xoa_vet_quy_dao],
  );

  // Phím tắt toàn cục: Space, Ctrl+Z, Ctrl+Shift+Z/Ctrl+Y, Ctrl+D, Ctrl+A, Delete, Esc
  useEffect(() => {
    const on_key = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) xu_ly_redo();
        else xu_ly_undo();
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        xu_ly_redo();
        return;
      }
      if (mod && key === 'd') {
        e.preventDefault();
        xu_ly_nhan_doi();
        return;
      }
      if (mod && key === 'a') {
        e.preventDefault();
        set_cong_cu('chon_keo');
        set_danh_sach_chon_ids(du_an_ref.current.chi_tiet.map((c) => c.id));
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        set_dang_chay((v) => !v);
      } else if (!mod && key === 'r' && danh_sach_chon_ids.length > 0) {
        e.preventDefault();
        xu_ly_xoay_nhom(e.shiftKey ? -90 : 90);
      } else if (e.code === 'Delete' || e.code === 'Backspace') {
        if (danh_sach_chon_ids.length > 0 || rang_buoc_chon_id) {
          e.preventDefault();
          xu_ly_xoa_nhom();
        }
      } else if (e.code === 'Escape') {
        set_cho_ket_noi_tu(null);
        set_mo_tuy_chon_nho(false);
        chon_mot_chi_tiet(null);
        if (!la_desktop) {
          set_hien_thu_vien(false);
          set_hien_thong_so(false);
        }
      }
    };
    window.addEventListener('keydown', on_key);
    return () => window.removeEventListener('keydown', on_key);
  });

  const xu_ly_them_chi_tiet = (loai: LoaiChiTiet) => {
    ghi_moc_lich_su();
    const lech = (du_an.chi_tiet.length % 5) * 18;
    const ct = tao_chi_tiet_mac_dinh(loai, { x: 210 + lech, y: 190 + lech });
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: [...prev.chi_tiet, ct],
    }));
    chon_mot_chi_tiet(ct.id);
    set_cong_cu('chon_keo');
    set_bai_mau_dang_mo(null);
    if (!la_desktop) {
      set_hien_thu_vien(false);
      set_che_do_xem('2d');
    }
    hien_thong_bao(`Đã thêm "${ct.ten}" — kéo để đặt vị trí.`);
  };

  const xu_ly_sua_chi_tiet = (
    id: string,
    patch: Partial<ChiTietCoKhi>,
    thong_so_patch?: Partial<ChiTietCoKhi['thong_so']>,
  ) => {
    ghi_moc_lich_su_thong_so();
    if (
      (patch.goc_pha_rad !== undefined || patch.vi_tri !== undefined || patch.vi_tri_z_mm !== undefined) &&
      trang_thai_truoc_ref.current?.chi_tiet[id]
    ) {
      delete trang_thai_truoc_ref.current.chi_tiet[id];
    }
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: prev.chi_tiet.map((ct) => {
        if (ct.id !== id) return ct;
        const cap_nhat: ChiTietCoKhi = {
          ...ct,
          ...patch,
          thong_so: { ...ct.thong_so, ...(thong_so_patch ?? {}) },
        };
        cap_nhat.cong_noi = cap_nhat_cong_noi(cap_nhat);
        return cap_nhat;
      }),
    }));
    set_bai_mau_dang_mo(null);
  };

  const xu_ly_xoa_chi_tiet = (id: string) => {
    xu_ly_xoa_nhom([id]);
  };

  const xu_ly_cap_nhat_vi_tri = (id: string, x: number, y: number, goi_y?: GoiYBatDinh) => {
    set_du_an((prev) => {
      const moi_rb = [...prev.rang_buoc];
      if (goi_y?.muc_tieu_id && goi_y.loai === 'dong_tam') {
        const da_co = moi_rb.some(
          (r) =>
            r.loai === 'dong_tam' &&
            ((tach_tham_chieu(r.a).chi_tiet_id === id && tach_tham_chieu(r.b).chi_tiet_id === goi_y.muc_tieu_id) ||
              (tach_tham_chieu(r.b).chi_tiet_id === id && tach_tham_chieu(r.a).chi_tiet_id === goi_y.muc_tieu_id)),
        );
        if (!da_co) {
          moi_rb.push({
            id: tao_id_ngan('rb'),
            loai: 'dong_tam',
            a: `${goi_y.muc_tieu_id}.tam`,
            b: `${id}.tam`,
          });
        }
      } else if (goi_y?.muc_tieu_id && goi_y.loai === 'an_khop_rang') {
        const da_co = moi_rb.some(
          (r) =>
            r.loai === 'an_khop_rang' &&
            ((tach_tham_chieu(r.a).chi_tiet_id === id && tach_tham_chieu(r.b).chi_tiet_id === goi_y.muc_tieu_id) ||
              (tach_tham_chieu(r.b).chi_tiet_id === id && tach_tham_chieu(r.a).chi_tiet_id === goi_y.muc_tieu_id)),
        );
        if (!da_co) {
          moi_rb.push({
            id: tao_id_ngan('rb'),
            loai: 'an_khop_rang',
            a: `${goi_y.muc_tieu_id}.tam`,
            b: `${id}.tam`,
            kieu_an_khop: 'ngoai',
          });
        }
      }

      return {
        ...prev,
        chi_tiet: prev.chi_tiet.map((c) => (c.id === id ? { ...c, vi_tri: { x, y } } : c)),
        rang_buoc: moi_rb,
      };
    });
    xoa_vet_quy_dao();
  };

  const xu_ly_di_chuyen_nhom = (id_chinh: string, dx: number, dy: number) => {
    const chon_set = new Set(danh_sach_chon_ids.length > 0 ? danh_sach_chon_ids : [id_chinh]);
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: prev.chi_tiet.map((c) =>
        chon_set.has(c.id)
          ? { ...c, vi_tri: { x: c.vi_tri.x + dx, y: c.vi_tri.y + dy } }
          : c,
      ),
    }));
    xoa_vet_quy_dao();
  };

  const xu_ly_quay_tay = (chi_tiet_id: string, goc_rad: number) => {
    set_dang_chay(false);
    set_ghi_de_goc_tay({ [chi_tiet_id]: goc_rad });
  };

  const xu_ly_ket_thuc_quay_tay = () => {};

  const xu_ly_dat_lam_nguon_dong = (chi_tiet_id: string) => {
    const ct = du_an.chi_tiet.find((c) => c.id === chi_tiet_id);
    if (!ct) return;
    ghi_moc_lich_su();
    set_du_an((prev) => ({
      ...prev,
      nguon_dong: [
        {
          id: prev.nguon_dong[0]?.id ?? tao_id_ngan('nd'),
          ten: ct.ten,
          gan_vao: chi_tiet_id,
          che_do: prev.nguon_dong[0]?.che_do ?? 'lien_tuc',
          toc_do_rpm: prev.nguon_dong[0]?.toc_do_rpm ?? 28,
          chieu: prev.nguon_dong[0]?.chieu ?? 1,
          dang_bat: true,
        },
      ],
    }));
    set_ghi_de_goc_tay({});
    set_dang_chay(true);
    hien_thong_bao(`Đã đặt "${ct.ten}" làm trục quay đầu vào.`);
  };

  const xu_ly_sua_nguon_dong = (id: string, patch: Partial<NguonDongCoKhi>) => {
    ghi_moc_lich_su_thong_so();
    set_ghi_de_goc_tay({});
    set_du_an((prev) => ({
      ...prev,
      nguon_dong: prev.nguon_dong.map((nd) => (nd.id === id ? { ...nd, ...patch } : nd)),
    }));
  };

  const xu_ly_sua_rang_buoc = (id: string, patch: Partial<RangBuocCoKhi>) => {
    ghi_moc_lich_su_thong_so();
    dt_buoc_ref.current = 0;
    set_du_an((prev) => ({
      ...prev,
      rang_buoc: prev.rang_buoc.map((rb) => (rb.id === id ? { ...rb, ...patch } : rb)),
    }));
    set_step_tick((prev) => prev + 1);
    xoa_vet_quy_dao();
  };

  const xu_ly_xoa_rang_buoc = (id: string) => {
    ghi_moc_lich_su();
    dt_buoc_ref.current = 0;
    set_du_an((prev) => ({
      ...prev,
      rang_buoc: prev.rang_buoc.filter((rb) => rb.id !== id),
    }));
    if (rang_buoc_chon_id === id) set_rang_buoc_chon_id(null);
    set_step_tick((prev) => prev + 1);
    xoa_vet_quy_dao();
  };

  // Chỉnh sửa độc lập từng chốt/lỗ (rx, ry, bán kính, góc chốt, cờ độc lập)
  const xu_ly_sua_chot = (ct_id: string, cong_id: string, patch: Partial<CongNoi>) => {
    ghi_moc_lich_su_thong_so();
    dt_buoc_ref.current = 0;
    if (trang_thai_truoc_ref.current?.chi_tiet[ct_id]) {
      delete trang_thai_truoc_ref.current.chi_tiet[ct_id];
    }
    set_du_an((prev) => ({
      ...prev,
      chi_tiet: prev.chi_tiet.map((ct) => {
        if (ct.id !== ct_id) return ct;
        return {
          ...ct,
          cong_noi: ct.cong_noi.map((c) => (c.id === cong_id ? { ...c, ...patch } : c)),
        };
      }),
    }));
    set_step_tick((prev) => prev + 1);
    set_bai_mau_dang_mo(null);
    xoa_vet_quy_dao();
  };

  const xu_ly_di_chuyen_chot = (ct_id: string, cong_id: string, rx: number, ry: number) => {
    xu_ly_sua_chot(ct_id, cong_id, { rx, ry, doc_lap: true });
  };

  const xu_ly_cap_nhat_vi_tri_z = (ct_id: string, z_mm: number) => {
    xu_ly_sua_chi_tiet(ct_id, { vi_tri_z_mm: z_mm });
  };

  // Quản lý dây thừng / cáp pa-lăng
  const xu_ly_them_day_thung = () => {
    ghi_moc_lich_su();
    const rr_dau = du_an.chi_tiet.find((c) => c.loai === 'rong_roc_cap');
    const vn_dau = du_an.chi_tiet.find((c) => c.loai === 'vat_nang');
    const neo_dau = du_an.chi_tiet.find((c) => c.co_dinh && c.id !== rr_dau?.id);
    const mac_dinh: string[] = [];
    if (vn_dau) mac_dinh.push(`${vn_dau.id}.moc_treo`);
    if (rr_dau) mac_dinh.push(`${rr_dau.id}.tam`);
    if (neo_dau) mac_dinh.push(`${neo_dau.id}.tam`);
    const day_moi: DayThungCoKhi = {
      id: tao_id_ngan('day'),
      ten: `Dây cáp ${(du_an.day_thung?.length ?? 0) + 1}`,
      cac_diem: mac_dinh,
      chieu_dai_mm: 480,
      da_khoa: true,
    };
    set_du_an((prev) => ({
      ...prev,
      day_thung: [...(prev.day_thung ?? []), day_moi],
    }));
    set_bai_mau_dang_mo(null);
    hien_thong_bao('Đã thêm dây cáp — chọn thêm điểm neo hoặc ròng rọc ở bảng Thông số.');
  };

  const xu_ly_sua_day_thung = (id: string, patch: Partial<DayThungCoKhi>) => {
    ghi_moc_lich_su_thong_so();
    dt_buoc_ref.current = 0;
    set_du_an((prev) => ({
      ...prev,
      day_thung: (prev.day_thung ?? []).map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    set_step_tick((prev) => prev + 1);
    set_bai_mau_dang_mo(null);
  };

  const xu_ly_xoa_day_thung = (id: string) => {
    ghi_moc_lich_su();
    dt_buoc_ref.current = 0;
    set_du_an((prev) => ({
      ...prev,
      day_thung: (prev.day_thung ?? []).filter((d) => d.id !== id),
    }));
    set_step_tick((prev) => prev + 1);
    set_bai_mau_dang_mo(null);
  };

  const xu_ly_chon_cong_noi = (ref: string) => {
    if (cong_cu === 'quy_dao') {
      set_du_an((prev) => {
        const da_co = prev.theo_doi_quy_dao.includes(ref);
        return {
          ...prev,
          theo_doi_quy_dao: da_co
            ? prev.theo_doi_quy_dao.filter((x) => x !== ref)
            : [...prev.theo_doi_quy_dao, ref],
        };
      });
      hien_thong_bao('Đã cập nhật điểm vẽ vệt quỹ đạo.');
      return;
    }

    if (!cho_ket_noi_tu) {
      set_cho_ket_noi_tu(ref);
      return;
    }
    if (cho_ket_noi_tu === ref) {
      set_cho_ket_noi_tu(null);
      return;
    }

    const ta = tach_tham_chieu(cho_ket_noi_tu);
    const tb = tach_tham_chieu(ref);
    const pa = dong_hoc.chi_tiet[ta.chi_tiet_id]?.cong_the_gioi[ta.cong_id];
    const pb = dong_hoc.chi_tiet[tb.chi_tiet_id]?.cong_the_gioi[tb.cong_id];
    if (!pa || !pb) {
      set_cho_ket_noi_tu(null);
      return;
    }
    const chieu_dai = Math.max(25, Math.round(Math.hypot(pb.x - pa.x, pb.y - pa.y)));
    const thanh = tao_chi_tiet_mac_dinh('thanh_noi', pa, 2);
    thanh.thong_so.chieu_dai = chieu_dai;
    thanh.cong_noi = cap_nhat_cong_noi(thanh);
    const nhanh_b: 1 | -1 = pb.x >= pa.x ? 1 : -1;

    ghi_moc_lich_su();
    set_du_an((prev) => {
      // Nếu cổng đích/nguồn đã có thanh nối khác thì tự động tăng lớp Z để tránh z-fighting trong 3D
      const so_thanh_co_san = prev.rang_buoc.filter(
        (r) => r.loai === 'khop_chot' && (r.a === cho_ket_noi_tu || r.b === cho_ket_noi_tu),
      ).length;
      if (so_thanh_co_san > 0) {
        thanh.lop_z = Math.min(4, 2 + so_thanh_co_san);
      }
      return {
        ...prev,
        chi_tiet: [...prev.chi_tiet, thanh],
        rang_buoc: [
          ...prev.rang_buoc,
          { id: tao_id_ngan('rb'), loai: 'khop_chot', a: cho_ket_noi_tu, b: `${thanh.id}.lo_a`, nhanh_nghiem: 1 },
          { id: tao_id_ngan('rb'), loai: 'khop_chot', a: `${thanh.id}.lo_b`, b: ref, nhanh_nghiem: nhanh_b },
        ],
      };
    });
    set_cho_ket_noi_tu(null);
    chon_mot_chi_tiet(thanh.id);
    hien_thong_bao(`Đã nối thanh truyền (${chieu_dai} mm).`);
  };

  // Gộp và khóa cứng các đầu thanh truyền gần nhau vào chung 1 tâm chốt, tự tách lớp Z chống đè mặt
  const xu_ly_khoa_chot = (id_uu_tien?: string) => {
    const NGUONG_GOP_MM = 26;
    const prev = du_an_ref.current;
    const ung_vien_pin: Array<{ ref: string; ct: ChiTietCoKhi; cong_id: string; pt: ToaDo2D }> = [];

    for (const ct of prev.chi_tiet) {
      if (ct.loai === 'thanh_noi' || ct.loai === 'truc_tron') continue;
      if (id_uu_tien && ct.id !== id_uu_tien) {
        const dang_chon_thanh = prev.chi_tiet.find((x) => x.id === id_uu_tien)?.loai === 'thanh_noi';
        if (!dang_chon_thanh) continue;
      }
      const kq_ct = dong_hoc.chi_tiet[ct.id];
      for (const c of ct.cong_noi) {
        if (c.loai !== 'chot') continue;
        const pt = kq_ct?.cong_the_gioi[c.id];
        if (pt) {
          ung_vien_pin.push({ ref: `${ct.id}.${c.id}`, ct, cong_id: c.id, pt });
        }
      }
    }

    if (ung_vien_pin.length === 0) {
      hien_thong_bao('Hãy chọn bánh quay, tay quay hoặc thanh truyền cần khóa chung chốt.');
      return;
    }

    const moi_rb = [...prev.rang_buoc];
    let so_lien_ket_moi = 0;
    let so_rb_da_khoa = 0;
    const cap_lop_z = new Map<string, number>();

    for (const pin of ung_vien_pin) {
      const ds_rb_hien_co = moi_rb.filter(
        (r) => r.loai === 'khop_chot' && (r.a === pin.ref || r.b === pin.ref),
      );
      const da_noi_ids = new Set(
        ds_rb_hien_co.map((r) => {
          const kia = r.a === pin.ref ? r.b : r.a;
          return tach_tham_chieu(kia).chi_tiet_id;
        }),
      );

      // Dò thêm các đầu thanh truyền nằm sát tâm chốt này nhưng chưa được ràng buộc
      for (const ct of prev.chi_tiet) {
        if (ct.loai !== 'thanh_noi' || da_noi_ids.has(ct.id)) continue;
        const kq_t = dong_hoc.chi_tiet[ct.id];
        if (!kq_t) continue;
        for (const dau of ['lo_a', 'lo_b'] as const) {
          const pt_dau = kq_t.cong_the_gioi[dau];
          if (!pt_dau) continue;
          const d = Math.hypot(pt_dau.x - pin.pt.x, pt_dau.y - pin.pt.y);
          if (d <= NGUONG_GOP_MM) {
            moi_rb.push({
              id: tao_id_ngan('rb'),
              loai: 'khop_chot',
              a: pin.ref,
              b: `${ct.id}.${dau}`,
              nhanh_nghiem: 1,
              khoa_chot: true,
              da_khoa: true,
            });
            da_noi_ids.add(ct.id);
            so_lien_ket_moi++;
            break;
          }
        }
      }

      const tat_ca_rb_pin = moi_rb.filter(
        (r) => r.loai === 'khop_chot' && (r.a === pin.ref || r.b === pin.ref),
      );
      if (tat_ca_rb_pin.length >= 2) {
        for (const rb of tat_ca_rb_pin) {
          const idx = moi_rb.findIndex((x) => x.id === rb.id);
          if (idx >= 0 && (!moi_rb[idx].khoa_chot || moi_rb[idx].da_khoa === false)) {
            moi_rb[idx] = { ...moi_rb[idx], khoa_chot: true, da_khoa: true };
            so_rb_da_khoa++;
          }
        }
        // Tự động gán lớp Z tách biệt cho từng thanh bám chung chốt
        const ds_thanh_id = Array.from(da_noi_ids);
        ds_thanh_id.forEach((tid, idx) => {
          cap_lop_z.set(tid, Math.min(4, Math.max(pin.ct.lop_z + 1, 2) + idx));
        });
      } else if (tat_ca_rb_pin.length === 1 && id_uu_tien) {
        const idx = moi_rb.findIndex((x) => x.id === tat_ca_rb_pin[0].id);
        if (idx >= 0 && (!moi_rb[idx].khoa_chot || moi_rb[idx].da_khoa === false)) {
          moi_rb[idx] = { ...moi_rb[idx], khoa_chot: true, da_khoa: true };
          so_rb_da_khoa++;
        }
      }
    }

    if (so_lien_ket_moi === 0 && so_rb_da_khoa === 0 && cap_lop_z.size === 0) {
      hien_thong_bao('Không tìm thấy thêm đầu thanh gần chốt. Đưa đầu thanh sát chốt (<26mm) rồi bấm lại Khóa chốt.');
      return;
    }

    ghi_moc_lich_su();
    set_du_an((cu) => ({
      ...cu,
      rang_buoc: moi_rb,
      chi_tiet: cu.chi_tiet.map((ct) =>
        cap_lop_z.has(ct.id) ? { ...ct, lop_z: cap_lop_z.get(ct.id)! } : ct,
      ),
    }));
    xoa_vet_quy_dao();
    if (cap_lop_z.size >= 2) {
      hien_thong_bao(`Đã khóa chung chốt cho ${cap_lop_z.size} thanh và tự tách lớp Z chống đè mặt 3D.`);
    } else {
      hien_thong_bao(`Đã khóa chốt (${so_lien_ket_moi + so_rb_da_khoa} mối nối).`);
    }
  };

  const xu_ly_tach_lop_chot = (chi_tiet_id: string) => {
    const nhom_map = tim_nhom_chot_chung(du_an_ref.current);
    const cap_lop_z = new Map<string, number>();
    nhom_map.forEach((nhom) => {
      if (nhom.chi_tiet_id === chi_tiet_id || nhom.chi_tiet_lien_ket.includes(chi_tiet_id)) {
        const chu = du_an_ref.current.chi_tiet.find((c) => c.id === nhom.chi_tiet_id);
        const lop_goc = Math.max((chu?.lop_z ?? 1) + 1, 2);
        nhom.chi_tiet_lien_ket.forEach((tid, idx) => {
          cap_lop_z.set(tid, Math.min(4, lop_goc + idx));
        });
      }
    });
    if (cap_lop_z.size === 0) return;
    ghi_moc_lich_su();
    set_du_an((cu) => ({
      ...cu,
      chi_tiet: cu.chi_tiet.map((ct) =>
        cap_lop_z.has(ct.id) ? { ...ct, lop_z: cap_lop_z.get(ct.id)! } : ct,
      ),
    }));
    hien_thong_bao(`Đã tách lớp Z đều cho ${cap_lop_z.size} thanh chung chốt.`);
  };

  const xu_ly_bam_chi_tiet_cong_cu = (id: string) => {
    if (!cho_ket_noi_tu) {
      set_cho_ket_noi_tu(id);
      return;
    }
    if (cho_ket_noi_tu === id) {
      set_cho_ket_noi_tu(null);
      return;
    }
    const cta = du_an.chi_tiet.find((c) => c.id === cho_ket_noi_tu);
    const ctb = du_an.chi_tiet.find((c) => c.id === id);
    if (!cta || !ctb) {
      set_cho_ket_noi_tu(null);
      return;
    }

    if (cong_cu === 'day_dai') {
      const la_puly = (loai: LoaiChiTiet) =>
        loai === 'puly_tron' ||
        loai === 'puly_con_bac' ||
        loai === 'con_lan_cang_dai' ||
        loai === 'rong_roc_cap' ||
        loai === 'banh_xich' ||
        loai === 'banh_ma_sat';
      if (!la_puly(cta.loai) || !la_puly(ctb.loai)) {
        hien_thong_bao('Hãy chọn 2 bánh đai, ròng rọc, đĩa xích hoặc bánh ma sát.');
        set_cho_ket_noi_tu(null);
        return;
      }
      ghi_moc_lich_su();
      const rb_id = tao_id_ngan('rb');
      set_du_an((prev) => ({
        ...prev,
        rang_buoc: [
          ...prev.rang_buoc,
          { id: rb_id, loai: 'day_dai', a: `${cta.id}.tam`, b: `${ctb.id}.tam`, kieu_day_dai: 'thang' },
        ],
      }));
      set_rang_buoc_chon_id(rb_id);
      hien_thong_bao('Đã căng dây đai / xích (đổi Thẳng ↔ Chéo ở bảng Thông số).');
    } else if (cong_cu === 'an_khop_rang') {
      const la_rang = (loai: LoaiChiTiet) =>
        loai === 'banh_rang_tru' ||
        loai === 'banh_rang_trong' ||
        loai === 'banh_rang_khuyet' ||
        loai === 'banh_rang_ellip' ||
        loai === 'banh_rang_con' ||
        loai === 'truc_vit_banh_vit' ||
        loai === 'cap_banh_rang_cheo' ||
        loai === 'thanh_rang';
      if (!la_rang(cta.loai) || !la_rang(ctb.loai)) {
        hien_thong_bao('Hãy chọn 2 chi tiết bánh răng / trục vít / thanh răng để ăn khớp.');
        set_cho_ket_noi_tu(null);
        return;
      }
      const co_vanh_trong = cta.loai === 'banh_rang_trong' || ctb.loai === 'banh_rang_trong';
      const co_thanh_rang = cta.loai === 'thanh_rang' || ctb.loai === 'thanh_rang';
      const co_truc_vit = cta.loai === 'truc_vit_banh_vit' || ctb.loai === 'truc_vit_banh_vit';
      if (co_thanh_rang) {
        ghi_moc_lich_su();
        const rack = cta.loai === 'thanh_rang' ? cta : ctb;
        const pinion = cta.loai === 'thanh_rang' ? ctb : cta;
        const m_p = pinion.thong_so.mo_dun ?? 4;
        const z_p = pinion.thong_so.so_rang ?? 18;
        const r_pitch = (m_p * z_p) / 2;
        set_du_an((prev) => ({
          ...prev,
          chi_tiet: prev.chi_tiet.map((c) =>
            c.id === rack.id
              ? { ...c, vi_tri: { x: Math.round(pinion.vi_tri.x), y: Math.round(pinion.vi_tri.y + r_pitch + m_p * 1.4) } }
              : c,
          ),
          rang_buoc: [
            ...prev.rang_buoc,
            { id: tao_id_ngan('rb'), loai: 'an_khop_rang', a: `${pinion.id}.tam`, b: `${rack.id}.tam`, kieu_an_khop: 'ngoai' },
          ],
        }));
        hien_thong_bao(`Đã tự căn thanh răng sát vòng chia R = ${r_pitch.toFixed(1)} mm.`);
      } else if (co_vanh_trong || co_truc_vit) {
        ghi_moc_lich_su();
        set_du_an((prev) => ({
          ...prev,
          rang_buoc: [
            ...prev.rang_buoc,
            {
              id: tao_id_ngan('rb'),
              loai: 'an_khop_rang',
              a: `${cta.id}.tam`,
              b: `${ctb.id}.tam`,
              kieu_an_khop: co_vanh_trong ? 'trong' : 'ngoai',
            },
          ],
        }));
        hien_thong_bao(
          co_vanh_trong ? 'Đã ghép ăn khớp trong (quay cùng chiều).' : 'Đã ghép bộ truyền trục vít – bánh vít.',
        );
      } else {
        ghi_moc_lich_su();
        const d = tinh_khoang_cach_an_khop_rang(cta, ctb);
        const ang = Math.atan2(ctb.vi_tri.y - cta.vi_tri.y, ctb.vi_tri.x - cta.vi_tri.x);
        const nx = Math.round(cta.vi_tri.x + Math.cos(ang) * d);
        const ny = Math.round(cta.vi_tri.y + Math.sin(ang) * d);
        set_du_an((prev) => ({
          ...prev,
          chi_tiet: prev.chi_tiet.map((c) => (c.id === ctb.id ? { ...c, vi_tri: { x: nx, y: ny } } : c)),
          rang_buoc: [
            ...prev.rang_buoc,
            { id: tao_id_ngan('rb'), loai: 'an_khop_rang', a: `${cta.id}.tam`, b: `${ctb.id}.tam`, kieu_an_khop: 'ngoai' },
          ],
        }));
        hien_thong_bao(`Đã căn khoảng cách ăn khớp d = ${d.toFixed(1)} mm.`);
      }
    } else if (cong_cu === 'theo_cam') {
      const cam = cta.loai === 'dia_cam' ? cta : ctb.loai === 'dia_cam' ? ctb : null;
      const fol = cta.loai === 'can_day_cam' ? cta : ctb.loai === 'can_day_cam' ? ctb : null;
      if (!cam || !fol) {
        hien_thong_bao('Hãy chọn 1 đĩa cam và 1 cần đẩy cam.');
        set_cho_ket_noi_tu(null);
        return;
      }
      ghi_moc_lich_su();
      set_du_an((prev) => ({
        ...prev,
        rang_buoc: [
          ...prev.rang_buoc,
          { id: tao_id_ngan('rb'), loai: 'theo_cam', a: `${cam.id}.tam`, b: `${fol.id}.dau_tiep_xuc` },
        ],
      }));
      hien_thong_bao('Đã ghép cần đẩy bám theo biên dạng cam.');
    }

    set_cho_ket_noi_tu(null);
  };

  const xu_ly_nhap_file = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const moi = await nhap_tep_cokhi(file);
      nap_du_an_moi(moi, null);
      hien_thong_bao(`Đã mở tệp "${moi.ten_co_cau}".`);
    } catch (err) {
      hien_thong_bao(err instanceof Error ? err.message : 'Không đọc được tệp .cokhi.');
    } finally {
      e.target.value = '';
    }
  };

  const mo_thu_vien = () => {
    set_hien_thu_vien((v) => {
      const moi = !v;
      if (moi && !la_desktop) {
        set_hien_thong_so(false);
        set_mo_tuy_chon_nho(false);
      }
      return moi;
    });
  };

  const mo_thong_so = () => {
    set_hien_thong_so((v) => {
      const moi = !v;
      if (moi && !la_desktop) {
        set_hien_thu_vien(false);
        set_mo_tuy_chon_nho(false);
      }
      return moi;
    });
  };

  const nguon_chinh = du_an.nguon_dong[0] ?? null;
  const chi_tiet_chon = du_an.chi_tiet.find((c) => c.id === chi_tiet_chon_id) ?? null;
  const rang_buoc_chon = du_an.rang_buoc.find((r) => r.id === rang_buoc_chon_id) ?? null;
  const goc_dau_vao_rad = nguon_chinh
    ? (dong_hoc.chi_tiet[nguon_chinh.gan_vao]?.goc_rad ?? 0)
    : 0;
  const goc_scrubber = ((((goc_dau_vao_rad * 180) / Math.PI) % 360) + 360) % 360;

  const thong_bao_cong_cu = (() => {
    if (thong_bao) return thong_bao;
    if (cong_cu === 'noi_thanh') {
      return cho_ket_noi_tu ? 'Bấm chốt thứ hai để tạo thanh truyền' : 'Bấm chốt đầu tiên để nối thanh';
    }
    if (cong_cu === 'day_dai') {
      return cho_ket_noi_tu ? 'Bấm puly thứ hai để căng dây đai' : 'Bấm puly đầu tiên để đi dây đai';
    }
    if (cong_cu === 'an_khop_rang') {
      return cho_ket_noi_tu ? 'Bấm bánh răng thứ hai để tự căn khoảng cách' : 'Bấm bánh răng đầu tiên';
    }
    if (cong_cu === 'theo_cam') {
      return cho_ket_noi_tu ? 'Bấm cần đẩy hoặc đĩa cam còn lại' : 'Bấm đĩa cam rồi bấm cần đẩy';
    }
    if (cong_cu === 'quy_dao') {
      return 'Bấm vào lỗ hoặc chốt bất kỳ để bật / tắt vệt quỹ đạo';
    }
    return null;
  })();

  const nut_cong_cu: Array<{ id: CongCu2D; nhan: string; icon: React.ReactNode }> = [
    { id: 'quay_tay', nhan: 'Quay tay', icon: <Hand className="h-3.5 w-3.5" /> },
    { id: 'chon_keo', nhan: 'Chọn kéo', icon: <MousePointer2 className="h-3.5 w-3.5" /> },
    { id: 'noi_thanh', nhan: 'Nối thanh', icon: <Link2 className="h-3.5 w-3.5" /> },
    { id: 'day_dai', nhan: 'Dây đai', icon: <Disc className="h-3.5 w-3.5" /> },
    { id: 'an_khop_rang', nhan: 'Khớp răng', icon: <Cog className="h-3.5 w-3.5" /> },
    { id: 'theo_cam', nhan: 'Ghép cam', icon: <Waypoints className="h-3.5 w-3.5" /> },
    { id: 'quy_dao', nhan: 'Quỹ đạo', icon: <Spline className="h-3.5 w-3.5" /> },
  ];

  const hien_2d = che_do_xem === '2d' || (la_desktop && che_do_xem === 'song_song');
  const hien_3d = che_do_xem === '3d' || (la_desktop && che_do_xem === 'song_song');

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F2F4F7] text-[#17202A]">
      {/* Input chọn tệp .cokhi ẩn */}
      <input
        ref={file_input_ref}
        type="file"
        accept=".cokhi,.json"
        onChange={xu_ly_nhap_file}
        className="hidden"
      />

      {/* Thanh tiêu đề trên cùng — luôn gọn gàng 1 hàng từ điện thoại 360px đến desktop */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[#D8DFE6] bg-white px-3 lg:px-4">
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="text-sm sm:text-base font-bold tracking-tight text-[#17202A] whitespace-nowrap shrink-0"
        >
          Cơ Học VN
        </a>

        {/* Chuyển đổi độc lập 2D (Thiết kế) / 3D (Tương tác) — desktop có thêm Song song */}
        <div className="flex items-center gap-0.5 rounded-md bg-[#EEF2F6] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => set_che_do_xem('2d')}
            className={`rounded px-2 sm:px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              che_do_xem === '2d'
                ? 'bg-white text-[#0B63B6] shadow-xs'
                : 'text-[#51606E] hover:text-[#17202A]'
            }`}
          >
            {la_desktop ? '2D Thiết kế' : '2D'}
          </button>
          {la_desktop && (
            <button
              type="button"
              onClick={() => set_che_do_xem('song_song')}
              className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                che_do_xem === 'song_song'
                  ? 'bg-white text-[#0B63B6] shadow-xs'
                  : 'text-[#51606E] hover:text-[#17202A]'
              }`}
            >
              Song song
            </button>
          )}
          <button
            type="button"
            onClick={() => set_che_do_xem('3d')}
            className={`rounded px-2 sm:px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              che_do_xem === '3d'
                ? 'bg-white text-[#0B63B6] shadow-xs'
                : 'text-[#51606E] hover:text-[#17202A]'
            }`}
          >
            {la_desktop ? '3D Tương tác' : '3D'}
          </button>
        </div>

        {/* Nút điều khiển phải — trên mobile giữ tối giản để không bao giờ tràn */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-2.5 text-xs font-medium text-[#51606E] mr-1">
            <div className="flex items-center gap-0.5 rounded border border-[#D8DFE6] p-0.5">
              <button
                type="button"
                onClick={xu_ly_undo}
                disabled={thong_ke_lich_su.undo === 0}
                className="flex h-6 w-6 items-center justify-center rounded text-[#51606E] hover:bg-[#F2F4F7] hover:text-[#17202A] disabled:opacity-35"
                title="Hoàn tác (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={xu_ly_redo}
                disabled={thong_ke_lich_su.redo === 0}
                className="flex h-6 w-6 items-center justify-center rounded text-[#51606E] hover:bg-[#F2F4F7] hover:text-[#17202A] disabled:opacity-35"
                title="Làm lại (Ctrl+Y)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={mo_thu_vien}
              className={`flex items-center gap-1 transition-colors whitespace-nowrap ${
                hien_thu_vien ? 'text-[#0B63B6]' : 'hover:text-[#17202A]'
              }`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
              Thư viện
            </button>
            <button
              type="button"
              onClick={mo_thong_so}
              className={`flex items-center gap-1 transition-colors whitespace-nowrap ${
                hien_thong_so ? 'text-[#0B63B6]' : 'hover:text-[#17202A]'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" />
              Thông số
            </button>
            <button
              type="button"
              onClick={() => file_input_ref.current?.click()}
              className="flex items-center gap-1 transition-colors hover:text-[#17202A] whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Mở
            </button>
            <button
              type="button"
              onClick={() => xuat_tep_cokhi(du_an)}
              className="flex items-center gap-1 transition-colors hover:text-[#17202A] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Lưu
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              set_ghi_de_goc_tay({});
              set_dang_chay((v) => !v);
            }}
            className="flex items-center gap-1.5 rounded-md bg-[#0B63B6] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#094F92] whitespace-nowrap shrink-0"
          >
            {dang_chay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{dang_chay ? 'Dừng' : 'Chạy'}</span>
          </button>
        </div>
      </header>

      {/* Khu vực làm việc chính */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Bảng Thư viện trên Desktop (gắn cạnh trái, có thể đóng hoàn toàn) */}
        {la_desktop && hien_thu_vien && (
          <BangThuVien
            on_them_chi_tiet={xu_ly_them_chi_tiet}
            on_nap_bai_mau={(id) => {
              const mau = DANH_SACH_BAI_MAU.find((m) => m.id === id);
              if (mau) nap_du_an_moi(mau.tao(), id);
            }}
            on_xoa_sach={() => nap_du_an_moi(tao_ban_ve_trong(), null)}
            on_dong={() => set_hien_thu_vien(false)}
            bai_mau_dang_mo={bai_mau_dang_mo}
          />
        )}

        {/* Vùng sân khấu trung tâm */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Thanh công cụ thiết kế 2D — chỉ hiện khi đang mở bản vẽ 2D để 3D luôn thoáng hết cỡ */}
          {hien_2d && (
            <div className="flex h-10 shrink-0 items-center gap-1 border-b border-[#D8DFE6] bg-[#F7F9FB] px-2 overflow-x-auto">
              {nut_cong_cu.map((cc) => {
                const active = cong_cu === cc.id;
                return (
                  <button
                    key={cc.id}
                    type="button"
                    onClick={() => {
                      set_cong_cu(cc.id);
                      set_cho_ket_noi_tu(null);
                    }}
                    className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0B63B6] text-white'
                        : 'text-[#51606E] hover:bg-white hover:text-[#17202A]'
                    }`}
                  >
                    {cc.icon}
                    {cc.nhan}
                  </button>
                );
              })}

              <div className="mx-1 h-5 w-px shrink-0 bg-[#D8DFE6]" />

              <button
                type="button"
                onClick={xu_ly_undo}
                disabled={thong_ke_lich_su.undo === 0}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#51606E] hover:bg-white hover:text-[#17202A] disabled:opacity-35"
                title="Hoàn tác (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={xu_ly_redo}
                disabled={thong_ke_lich_su.redo === 0}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#51606E] hover:bg-white hover:text-[#17202A] disabled:opacity-35"
                title="Làm lại (Ctrl+Y)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>

              <div className="mx-1 h-5 w-px shrink-0 bg-[#D8DFE6]" />

              <button
                type="button"
                onClick={() => set_bat_smart_snap((v) => !v)}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  bat_smart_snap
                    ? 'bg-[#E8F2FC] text-[#0B63B6]'
                    : 'text-[#51606E] hover:bg-white hover:text-[#17202A]'
                }`}
                title="Bật / tắt bắt dính thông minh (giữ Alt khi kéo để tạm tắt)"
              >
                <Magnet className="h-3.5 w-3.5" />
                Bắt dính
              </button>

              <button
                type="button"
                onClick={() => xu_ly_khoa_chot(chi_tiet_chon_id ?? undefined)}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#92400E] bg-[#FEF3C7]/75 transition-colors hover:bg-[#FEF3C7] whitespace-nowrap shrink-0"
                title="Khóa cứng các thanh truyền gắn vào chung 1 chốt quay và tự tách lớp Z chống đè mặt"
              >
                <Lock className="h-3.5 w-3.5" />
                Khóa chốt
              </button>

              <button
                type="button"
                onClick={() => set_chan_khi_va_cham((v) => !v)}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chan_khi_va_cham
                    ? 'bg-[#FCECE9] text-[#C43B29]'
                    : 'text-[#51606E] hover:bg-white hover:text-[#17202A]'
                }`}
                title="Tự động dừng chuyển động khi 2 chi tiết cùng lớp Z va chạm nhau"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Chặn va chạm
              </button>
            </div>
          )}

          {/* Sân khấu 2D và 3D độc lập hoặc song song */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {hien_2d && (
              <div
                className={`min-w-0 flex-1 overflow-hidden ${
                  hien_3d ? 'border-r border-[#D8DFE6]' : ''
                }`}
              >
                <SanKhau2D
                  du_an={du_an}
                  dong_hoc={dong_hoc}
                  lich_su_quy_dao={lich_su_quy_dao_ref.current}
                  cong_cu={cong_cu}
                  chi_tiet_chon_id={chi_tiet_chon_id}
                  danh_sach_chon_ids={danh_sach_chon_ids}
                  rang_buoc_chon_id={rang_buoc_chon_id}
                  hien_quy_dao={hien_quy_dao}
                  bat_smart_snap={bat_smart_snap}
                  va_cham_thuc_te={va_cham_thuc_te}
                  on_chon_chi_tiet={chon_mot_chi_tiet}
                  on_chon_nhieu={set_danh_sach_chon_ids}
                  on_chon_rang_buoc={set_rang_buoc_chon_id}
                  on_bat_dau_keo={ghi_moc_lich_su}
                  on_cap_nhat_vi_tri={xu_ly_cap_nhat_vi_tri}
                  on_di_chuyen_nhom={xu_ly_di_chuyen_nhom}
                  on_nhan_doi={xu_ly_nhan_doi}
                  on_xoay_nhom={xu_ly_xoay_nhom}
                  on_lat_mat_chon={xu_ly_lat_mat_chon}
                  on_can_giong={xu_ly_can_giong}
                  on_xoa_nhom={() => xu_ly_xoa_nhom()}
                  on_quay_tay={xu_ly_quay_tay}
                  on_ket_thuc_quay_tay={xu_ly_ket_thuc_quay_tay}
                  on_chon_cong_noi={xu_ly_chon_cong_noi}
                  on_bam_chi_tiet_cong_cu={xu_ly_bam_chi_tiet_cong_cu}
                  cho_ket_noi_tu={cho_ket_noi_tu}
                  thong_bao_cong_cu={thong_bao_cong_cu}
                  mat_phang={mat_phang}
                  on_doi_mat_phang={set_mat_phang}
                  chot_chon={chot_chon}
                  on_chon_chot={(c) => {
                    set_chot_chon(c);
                    if (c) chon_mot_chi_tiet(c.chi_tiet_id);
                  }}
                  on_di_chuyen_chot={xu_ly_di_chuyen_chot}
                  on_cap_nhat_vi_tri_z={xu_ly_cap_nhat_vi_tri_z}
                />
              </div>
            )}

            {hien_3d && (
              <div className="min-w-0 flex-1 overflow-hidden">
                <SanKhau3D
                  ref={san_khau_3d_ref}
                  du_an={du_an}
                  dong_hoc={dong_hoc}
                  lich_su_quy_dao={lich_su_quy_dao_ref.current}
                  va_cham_thuc_te={va_cham_thuc_te}
                  tuy_chon={{ x_ray, phan_lop_z, hien_quy_dao, hien_nen_3d, chot_chon }}
                  chot_chon={chot_chon}
                  on_chon_chot={(c) => {
                    set_chot_chon(c);
                    if (c) chon_mot_chi_tiet(c.chi_tiet_id);
                  }}
                  on_bat_tat_nen={() => set_hien_nen_3d((v) => !v)}
                />
              </div>
            )}
          </div>
        </main>

        {/* Bảng Thông số trên Desktop (gắn cạnh phải, có thể đóng hoàn toàn) */}
        {la_desktop && hien_thong_so && (
          <BangThongSo
            du_an={du_an}
            dong_hoc={dong_hoc}
            ket_qua_z={ket_qua_z}
            va_cham_thuc_te={va_cham_thuc_te}
            chi_tiet_chon={chi_tiet_chon}
            rang_buoc_chon={rang_buoc_chon}
            chot_chon={chot_chon}
            on_chon_chot={set_chot_chon}
            on_sua_chot={xu_ly_sua_chot}
            on_sua_chi_tiet={xu_ly_sua_chi_tiet}
            on_xoa_chi_tiet={xu_ly_xoa_chi_tiet}
            on_dat_lam_nguon_dong={xu_ly_dat_lam_nguon_dong}
            on_sua_nguon_dong={xu_ly_sua_nguon_dong}
            on_sua_rang_buoc={xu_ly_sua_rang_buoc}
            on_xoa_rang_buoc={xu_ly_xoa_rang_buoc}
            on_them_day_thung={xu_ly_them_day_thung}
            on_sua_day_thung={xu_ly_sua_day_thung}
            on_xoa_day_thung={xu_ly_xoa_day_thung}
            on_khoa_chot={xu_ly_khoa_chot}
            on_tach_lop_chot={xu_ly_tach_lop_chot}
            on_dong={() => set_hien_thong_so(false)}
          />
        )}

        {/* Ngăn kéo phủ (Overlay Drawer) trên điện thoại & màn hình nhỏ — KHÔNG BAO GIỜ ép hẹp 2D/3D */}
        {!la_desktop && (hien_thu_vien || hien_thong_so) && (
          <div
            className="absolute inset-0 z-40 flex bg-[#0F172A]/35"
            onClick={() => {
              set_hien_thu_vien(false);
              set_hien_thong_so(false);
            }}
          >
            {hien_thu_vien && (
              <div
                className="h-full w-[min(85vw,310px)] bg-white shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <BangThuVien
                  on_them_chi_tiet={xu_ly_them_chi_tiet}
                  on_nap_bai_mau={(id) => {
                    const mau = DANH_SACH_BAI_MAU.find((m) => m.id === id);
                    if (mau) nap_du_an_moi(mau.tao(), id);
                  }}
                  on_xoa_sach={() => nap_du_an_moi(tao_ban_ve_trong(), null)}
                  on_dong={() => set_hien_thu_vien(false)}
                  bai_mau_dang_mo={bai_mau_dang_mo}
                />
              </div>
            )}

            {hien_thong_so && (
              <div
                className="ml-auto h-full w-[min(88vw,320px)] bg-white shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <BangThongSo
                  du_an={du_an}
                  dong_hoc={dong_hoc}
                  ket_qua_z={ket_qua_z}
                  va_cham_thuc_te={va_cham_thuc_te}
                  chi_tiet_chon={chi_tiet_chon}
                  rang_buoc_chon={rang_buoc_chon}
                  chot_chon={chot_chon}
                  on_chon_chot={set_chot_chon}
                  on_sua_chot={xu_ly_sua_chot}
                  on_sua_chi_tiet={xu_ly_sua_chi_tiet}
                  on_xoa_chi_tiet={xu_ly_xoa_chi_tiet}
                  on_dat_lam_nguon_dong={xu_ly_dat_lam_nguon_dong}
                  on_sua_nguon_dong={xu_ly_sua_nguon_dong}
                  on_sua_rang_buoc={xu_ly_sua_rang_buoc}
                  on_xoa_rang_buoc={xu_ly_xoa_rang_buoc}
                  on_them_day_thung={xu_ly_them_day_thung}
                  on_sua_day_thung={xu_ly_sua_day_thung}
                  on_xoa_day_thung={xu_ly_xoa_day_thung}
                  on_khoa_chot={xu_ly_khoa_chot}
                  on_tach_lop_chot={xu_ly_tach_lop_chot}
                  on_dong={() => set_hien_thong_so(false)}
                />
              </div>
            )}
          </div>
        )}

        {/* Bảng tùy chọn mở rộng dạng popover gọn trên điện thoại (gọi từ nút "Thêm") */}
        {!la_desktop && mo_tuy_chon_nho && (
          <div className="absolute right-2 bottom-2 left-2 z-30 rounded-xl border border-[#D8DFE6] bg-white p-3.5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#17202A]">Điều khiển nâng cao</span>
              <button
                type="button"
                onClick={() => set_mo_tuy_chon_nho(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#51606E] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tua góc quay bằng tay (rất tiện ngay trong chế độ 3D trên điện thoại!) */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-[#51606E]">
                <span>Tua góc quay</span>
                <span className="font-mono font-semibold text-[#17202A] tabular-nums">
                  {Math.round(goc_scrubber)}°
                </span>
              </div>
              <input
                type="range"
                value={goc_scrubber}
                onChange={(e) => {
                  const deg = Number(e.target.value);
                  set_dang_chay(false);
                  set_ghi_de_goc_tay({});
                  if (nguon_chinh) {
                    const rad = (deg * Math.PI) / 180;
                    if (nguon_chinh.che_do === 'lac_goc') {
                      pha_tich_luy_ref.current[nguon_chinh.gan_vao] = rad;
                    } else {
                      goc_tich_luy_ref.current[nguon_chinh.gan_vao] = rad;
                    }
                  }
                  set_step_tick((prev) => prev + 1);
                  set_thoi_gian_giay(deg / 60);
                }}
                min={0}
                max={360}
                step={1}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#51606E]">
                  <span>Tốc độ</span>
                  <span className="font-mono font-semibold tabular-nums">{he_so_toc_do.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={2.0}
                  step={0.1}
                  value={he_so_toc_do}
                  onChange={(e) => set_he_so_toc_do(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#51606E]">
                  <span>Tách lớp Z</span>
                  <span className="font-mono font-semibold tabular-nums">{Math.round(phan_lop_z * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={phan_lop_z}
                  onChange={(e) => set_phan_lop_z(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={xu_ly_undo}
                disabled={thong_ke_lich_su.undo === 0}
                className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E] disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Hoàn tác
              </button>
              <button
                type="button"
                onClick={xu_ly_redo}
                disabled={thong_ke_lich_su.redo === 0}
                className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E] disabled:opacity-40"
              >
                <Redo2 className="h-3.5 w-3.5" />
                Làm lại
              </button>
              <button
                type="button"
                onClick={xu_ly_nhan_doi}
                disabled={danh_sach_chon_ids.length === 0}
                className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E] disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                Nhân đôi
              </button>
              <button
                type="button"
                onClick={() => xu_ly_xoa_nhom()}
                disabled={danh_sach_chon_ids.length === 0 && !rang_buoc_chon_id}
                className="flex items-center gap-1 rounded border border-[#F3C8C2] bg-[#FCECE9] px-2.5 py-1.5 text-xs font-medium text-[#C43B29] disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa
              </button>
              <button
                type="button"
                onClick={() => set_hien_quy_dao((v) => !v)}
                className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
                  hien_quy_dao ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]' : 'border-[#D8DFE6] text-[#51606E]'
                }`}
              >
                Quỹ đạo
              </button>
              <button
                type="button"
                onClick={() => set_x_ray((v) => !v)}
                className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
                  x_ray ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]' : 'border-[#D8DFE6] text-[#51606E]'
                }`}
              >
                X-Ray
              </button>
              <button
                type="button"
                onClick={() => set_hien_nen_3d((v) => !v)}
                className={`rounded border px-2.5 py-1.5 text-xs font-medium ${
                  hien_nen_3d ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]' : 'border-[#D8DFE6] text-[#51606E]'
                }`}
              >
                Nền 3D
              </button>
              <button
                type="button"
                onClick={() => set_bat_smart_snap((v) => !v)}
                className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium ${
                  bat_smart_snap ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]' : 'border-[#D8DFE6] text-[#51606E]'
                }`}
              >
                <Magnet className="h-3.5 w-3.5" />
                Bắt dính
              </button>
              <button
                type="button"
                onClick={() => set_chan_khi_va_cham((v) => !v)}
                className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium ${
                  chan_khi_va_cham ? 'border-[#C43B29] bg-[#FCECE9] text-[#C43B29]' : 'border-[#D8DFE6] text-[#51606E]'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Chặn va chạm
              </button>
              <button
                type="button"
                onClick={() => {
                  goc_tich_luy_ref.current = {};
                  pha_tich_luy_ref.current = {};
                  dt_buoc_ref.current = 0;
                  trang_thai_truoc_ref.current = null;
                  set_ghi_de_goc_tay({});
                  set_thoi_gian_giay(0);
                  set_step_tick((prev) => prev + 1);
                  xoa_vet_quy_dao();
                }}
                className="rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E]"
              >
                Đặt lại
              </button>
              <button
                type="button"
                onClick={() => file_input_ref.current?.click()}
                className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E]"
              >
                <Upload className="h-3.5 w-3.5" />
                Mở .cokhi
              </button>
              <button
                type="button"
                onClick={() => xuat_tep_cokhi(du_an)}
                className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E]"
              >
                <Download className="h-3.5 w-3.5" />
                Lưu .cokhi
              </button>
              {hien_3d && (
                <>
                  <button
                    type="button"
                    onClick={() => san_khau_3d_ref.current?.chup_png()}
                    className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs font-medium text-[#51606E]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const kq = san_khau_3d_ref.current?.bat_tat_quay_webm() ?? false;
                      set_dang_ghi_video(kq);
                    }}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium ${
                      dang_ghi_video ? 'border-[#C43B29] bg-[#FCECE9] text-[#C43B29]' : 'border-[#D8DFE6] text-[#51606E]'
                    }`}
                  >
                    <Video className="h-3.5 w-3.5" />
                    {dang_ghi_video ? 'Dừng' : 'WebM'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Thanh đáy thích ứng — Mobile gọn 1 hàng vừa ngón tay, Desktop đủ thanh công cụ */}
      {!la_desktop ? (
        <footer className="grid h-13 shrink-0 grid-cols-5 items-center border-t border-[#D8DFE6] bg-white px-1">
          <button
            type="button"
            onClick={mo_thu_vien}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              hien_thu_vien ? 'text-[#0B63B6]' : 'text-[#51606E]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Thư viện</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (nguon_chinh) xu_ly_sua_nguon_dong(nguon_chinh.id, { chieu: -1 });
            }}
            disabled={!nguon_chinh}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium disabled:opacity-40 ${
              nguon_chinh?.chieu === -1 ? 'text-[#0B63B6]' : 'text-[#51606E]'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Trái</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (nguon_chinh) xu_ly_sua_nguon_dong(nguon_chinh.id, { chieu: 1 });
            }}
            disabled={!nguon_chinh}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium disabled:opacity-40 ${
              nguon_chinh?.chieu === 1 ? 'text-[#0B63B6]' : 'text-[#51606E]'
            }`}
          >
            <RotateCw className="h-4 w-4" />
            <span>Phải</span>
          </button>

          <button
            type="button"
            onClick={mo_thong_so}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              hien_thong_so ? 'text-[#0B63B6]' : 'text-[#51606E]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Thông số</span>
          </button>

          <button
            type="button"
            onClick={() => {
              set_mo_tuy_chon_nho((v) => !v);
              set_hien_thu_vien(false);
              set_hien_thong_so(false);
            }}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              mo_tuy_chon_nho ? 'text-[#0B63B6]' : 'text-[#51606E]'
            }`}
          >
            <PanelRight className="h-4 w-4" />
            <span>Thêm</span>
          </button>
        </footer>
      ) : (
        <footer className="flex h-12 shrink-0 items-center justify-between gap-4 border-t border-[#D8DFE6] bg-white px-4">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                set_ghi_de_goc_tay({});
                set_dang_chay((v) => !v);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D8DFE6] bg-[#F7F9FB] text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6]"
              title={dang_chay ? 'Tạm dừng (Space)' : 'Chạy (Space)'}
            >
              {dang_chay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            {nguon_chinh && (
              <div className="flex items-center rounded-md border border-[#D8DFE6] p-0.5">
                <button
                  type="button"
                  onClick={() => xu_ly_sua_nguon_dong(nguon_chinh.id, { chieu: -1 })}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium whitespace-nowrap ${
                    nguon_chinh.chieu === -1
                      ? 'bg-[#E8F2FC] text-[#0B63B6]'
                      : 'text-[#51606E] hover:text-[#17202A]'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  Trái
                </button>
                <button
                  type="button"
                  onClick={() => xu_ly_sua_nguon_dong(nguon_chinh.id, { chieu: 1 })}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium whitespace-nowrap ${
                    nguon_chinh.chieu === 1
                      ? 'bg-[#E8F2FC] text-[#0B63B6]'
                      : 'text-[#51606E] hover:text-[#17202A]'
                  }`}
                >
                  <RotateCw className="h-3 w-3" />
                  Phải
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                goc_tich_luy_ref.current = {};
                pha_tich_luy_ref.current = {};
                dt_buoc_ref.current = 0;
                trang_thai_truoc_ref.current = null;
                set_ghi_de_goc_tay({});
                set_thoi_gian_giay(0);
                set_step_tick((prev) => prev + 1);
                xoa_vet_quy_dao();
              }}
              className="rounded px-2 py-1 text-xs font-medium text-[#51606E] hover:bg-[#F2F4F7] hover:text-[#17202A] whitespace-nowrap"
            >
              Đặt lại
            </button>
          </div>

          <div className="flex flex-1 max-w-md items-center gap-3 min-w-[200px]">
            <span className="w-9 text-right font-mono text-[11px] text-[#51606E] tabular-nums shrink-0">
              {Math.round(goc_scrubber)}°
            </span>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={goc_scrubber}
              onChange={(e) => {
                const deg = Number(e.target.value);
                set_dang_chay(false);
                set_ghi_de_goc_tay({});
                if (nguon_chinh) {
                  const rad = (deg * Math.PI) / 180;
                  if (nguon_chinh.che_do === 'lac_goc') {
                    pha_tich_luy_ref.current[nguon_chinh.gan_vao] = rad;
                  } else {
                    goc_tich_luy_ref.current[nguon_chinh.gan_vao] = rad;
                  }
                }
                set_step_tick((prev) => prev + 1);
                set_thoi_gian_giay(deg / 60);
              }}
              className="w-full"
              aria-label="Tua pha chuyển động"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[11px] text-[#51606E] tabular-nums">
                {he_so_toc_do.toFixed(1)}x
              </span>
              <input
                type="range"
                min={0.1}
                max={2.0}
                step={0.1}
                value={he_so_toc_do}
                onChange={(e) => set_he_so_toc_do(Number(e.target.value))}
                className="w-16"
                aria-label="Hệ số tốc độ"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-[#51606E]">
              <span className="whitespace-nowrap">Tách lớp Z</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={phan_lop_z}
                onChange={(e) => set_phan_lop_z(Number(e.target.value))}
                className="w-16"
              />
            </div>

            <button
              type="button"
              onClick={() => set_hien_quy_dao((v) => !v)}
              className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                hien_quy_dao
                  ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                  : 'border-[#D8DFE6] text-[#51606E]'
              }`}
            >
              Quỹ đạo
            </button>

            <button
              type="button"
              onClick={() => set_x_ray((v) => !v)}
              className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                x_ray
                  ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                  : 'border-[#D8DFE6] text-[#51606E]'
              }`}
            >
              X-Ray
            </button>

            <button
              type="button"
              onClick={() => set_hien_nen_3d((v) => !v)}
              title="Bật hoặc tắt mặt bảng và sàn lưới nền phía sau trong khung 3D"
              className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                hien_nen_3d
                  ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                  : 'border-[#D8DFE6] text-[#51606E]'
              }`}
            >
              Nền 3D
            </button>

            <button
              type="button"
              onClick={() => set_chan_khi_va_cham((v) => !v)}
              className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium whitespace-nowrap ${
                chan_khi_va_cham
                  ? 'border-[#C43B29] bg-[#FCECE9] text-[#C43B29]'
                  : 'border-[#D8DFE6] text-[#51606E]'
              }`}
              title="Tự động dừng khi phát hiện va chạm vật rắn cùng lớp Z"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Chặn va chạm
            </button>

            {hien_3d && (
              <>
                <button
                  type="button"
                  onClick={() => san_khau_3d_ref.current?.chup_png()}
                  className="flex items-center gap-1 rounded border border-[#D8DFE6] px-2 py-1 text-xs font-medium text-[#51606E] hover:border-[#0B63B6] hover:text-[#0B63B6] whitespace-nowrap"
                  title="Chụp ảnh mô hình 3D"
                >
                  <Camera className="h-3.5 w-3.5" />
                  PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const kq = san_khau_3d_ref.current?.bat_tat_quay_webm() ?? false;
                    set_dang_ghi_video(kq);
                  }}
                  className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium whitespace-nowrap ${
                    dang_ghi_video
                      ? 'border-[#C43B29] bg-[#FCECE9] text-[#C43B29]'
                      : 'border-[#D8DFE6] text-[#51606E] hover:border-[#0B63B6] hover:text-[#0B63B6]'
                  }`}
                  title="Ghi video mô phỏng WebM"
                >
                  <Video className="h-3.5 w-3.5" />
                  {dang_ghi_video ? 'Dừng' : 'WebM'}
                </button>
              </>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
