// Định nghĩa cấu trúc dữ liệu thuần cơ khí cho tệp .cokhi phiên bản 1.1
// Bộ 38 chi tiết lõi tham số hóa phủ các nhóm nguyên lý cơ khí chính

export type VatLieuCoKhi =
  | 'thep_xuoc'
  | 'dong_thau'
  | 'nhom_anod'
  | 'nhua_delrin'
  | 'go_ep';

export type LoaiChiTiet =
  // 16 chi tiết hiện có
  | 'truc_tron'
  | 'tay_quay'
  | 'banh_rang_tru'
  | 'banh_rang_trong'
  | 'thanh_rang'
  | 'puly_tron'
  | 'puly_con_bac'
  | 'thanh_noi'
  | 'con_truot'
  | 'dia_cam'
  | 'can_day_cam'
  | 'co_cau_geneva'
  | 'banh_coc'
  | 'banh_da'
  | 'lo_xo'
  | 'doi_trong'
  // Nhóm A: 11 chi tiết phẳng 2D lõi
  | 'chot_ham_coc'
  | 'don_bay'
  | 'con_lan_cang_dai'
  | 'banh_rang_khuyet'
  | 'banh_rang_ellip'
  | 'banh_xich'
  | 'rong_roc_cap'
  | 'bo_hanh_tinh'
  | 'khop_thoat_neo'
  | 'ly_hop_voc'
  | 'banh_ma_sat'
  // Nhóm B: 7 chi tiết không gian 3D & Ren
  | 'banh_rang_con'
  | 'truc_vit_banh_vit'
  | 'vit_me_dai_oc'
  | 'cam_tru_ranh'
  | 'khop_cac_dang'
  | 'cap_banh_rang_cheo'
  | 'lo_xo_xoan'
  // Nhóm C: 4 chi tiết Van, Thủy lực & Đặc thù
  | 'xy_lanh_piston'
  | 'van_truot'
  | 'bo_dieu_toc_watt'
  | 'phanh_dai_guoc'
  // Nhóm D: Hệ ròng rọc – vật nặng treo
  | 'vat_nang';

export type MatPhangLamViec = 'XY' | 'XZ' | 'YZ';
export type TrucChuyenDong = 'X' | 'Y' | 'Z';

export interface ChotDangChon {
  chi_tiet_id: string;
  cong_id: string;
}

export type LoaiRangBuoc =
  | 'dong_tam'
  | 'an_khop_rang'
  | 'day_dai'
  | 'khop_chot'
  | 'theo_cam'
  | 'khop_geneva';

export type BienDangCam = 'lech_tam' | 'trai_tim' | 'qua_trung' | 'xoan_oc';

export type KieuDayDai = 'thang' | 'cheo';

export type KieuAnKhopRang = 'ngoai' | 'trong';

export type CheDoNguonDong = 'lien_tuc' | 'lac_goc';

export type KieuDonBay = 'thang' | 'chu_l' | 'chu_t';

export type DauCongTacTruot = 'khong' | 'luoi_cua' | 'dau_bua' | 'kim_khau' | 'thanh_day';

export interface ToaDo2D {
  x: number;
  y: number;
}

export interface CongNoi {
  id: string;
  ten: string;
  loai: 'tam' | 'chot' | 'lo_phu';
  // Tọa độ cục bộ (mm) tính từ tâm chi tiết khi góc quay = 0
  rx: number;
  ry: number;
  // Chốt độc lập: khi true sẽ KHÔNG tự bị kéo theo lúc đổi chiều dài L của thanh chính
  doc_lap?: boolean;
  // Bán kính chốt & góc pha chốt riêng (tùy chọn)
  ban_kinh_chot?: number;
  goc_chot_do?: number;
}

export interface ThongSoChiTiet {
  vat_lieu: VatLieuCoKhi;
  // Thông số cho trục tròn
  duong_kinh?: number;
  // Thông số cho bánh răng trụ / vành răng trong / khuyết / elip / côn / chéo
  so_rang?: number;
  mo_dun?: number;
  be_day_vanh?: number;
  goc_cung_rang_do?: number; // Dành cho bánh răng khuyết (60°–270°)
  ti_le_elip?: number; // Dành cho bánh răng elip (1.1–1.8)
  goc_con_do?: number; // Dành cho bánh răng côn (25°–65°)
  goc_cheo_do?: number; // Dành cho bánh răng xoắn chéo (15°–45°)
  // Thông số cho thanh răng
  chieu_dai_rang?: number;
  goc_thanh_rang_do?: number;
  // Thông số cho puly / puly côn bậc / con lăn / ròng rọc / ma sát
  duong_kinh_puly?: number;
  do_sau_ranh?: number;
  so_bac_puly?: number;
  kieu_rong_roc?: 'co_dinh' | 'di_dong';
  // Thông số cho vật nặng treo
  rong_vat_mm?: number;
  cao_vat_mm?: number;
  // Thông số cho tay quay / thanh nối / đòn bẩy
  chieu_dai?: number;
  chieu_dai_nhanh?: number;
  kieu_don_bay?: KieuDonBay;
  co_tay_nam?: boolean;
  // Thông số cho con trượt & phụ kiện đầu công tác
  goc_ranh_do?: number;
  huong_truot_truc?: TrucChuyenDong;
  chieu_dai_ranh?: number;
  kich_thuoc_khoi?: number;
  dau_cong_tac?: DauCongTacTruot;
  huong_dau_cong_tac?: 1 | -1;
  chieu_dai_dau_cong_tac?: number;
  // Thông số cho đĩa cam / cam trụ
  bien_dang_cam?: BienDangCam;
  ban_kinh_co_so?: number;
  bien_do_nang?: number;
  chieu_dai_cam_tru?: number;
  // Thông số cho cần đẩy cam
  goc_day_do?: number;
  chieu_dai_can?: number;
  kieu_dau_tiep_xuc?: 'con_lan' | 'de_phang' | 'mui_nhon';
  // Thông số cho cơ cấu Geneva
  so_ranh_geneva?: number;
  ban_kinh_geneva?: number;
  vai_tro_geneva?: 'banh_chu_dong' | 'dia_chu_thap';
  // Thông số cho bánh cóc & chốt hãm cóc
  so_rang_coc?: number;
  ban_kinh_coc?: number;
  che_do_ham_coc?: 'mot_chieu' | 'dao_chieu' | 'mo_khoa';
  // Thông số cho bánh đà
  ban_kinh_banh_da?: number;
  khoi_luong_kg?: number;
  // Thông số cho lò xo cơ khí / lò xo xoắn
  chieu_dai_lo_xo?: number;
  so_vong_lo_xo?: number;
  ban_kinh_lo_xo?: number;
  // Thông số cho quả nặng đối trọng
  ban_kinh_doi_trong?: number;
  // Thông số cho bộ hành tinh
  so_rang_mat_troi?: number;
  so_rang_hanh_tinh?: number;
  so_hanh_tinh?: number;
  // Thông số cho trục vít - bánh vít / vít me
  buoc_ren_mm?: number;
  so_dau_moi?: number;
  chieu_dai_vit?: number;
  // Thông số cho ly hợp vấu & phanh
  so_vau?: number;
  dang_dong_khop?: boolean;
  // Thông số cho khớp các-đăng
  goc_lech_do?: number;
  // Thông số cho xi-lanh / van trượt / điều tốc
  duong_kinh_xy_lanh?: number;
  hanh_trinh_mm?: number;
  so_cua_van?: number;
  ban_kinh_qua_vang?: number;
  // Thông số cho thoát mỏ neo
  so_rang_thoat?: number;
  // Thông số cho đĩa xích
  so_mat_xich?: number;
}

export interface ChiTietCoKhi {
  id: string;
  ten: string;
  loai: LoaiChiTiet;
  vi_tri: ToaDo2D;
  goc_pha_rad: number;
  lop_z: number;
  do_day_mm: number;
  co_dinh: boolean;
  // Ghi đè thủ công từ 2D/3D để tinh chỉnh đầy đủ X, Y, Z & mặt phẳng lắp ghép
  vi_tri_z_mm?: number;
  bu_z_mm?: number;
  chieu_dai_truc_tay_mm?: number;
  chieu_dai_chot_tay_mm?: number;
  xoay_truc_x_do?: number;
  xoay_truc_y_do?: number;
  xoay_truc_z_do?: number;
  mat_phang_lap?: MatPhangLamViec;
  // Khi false/undefined, đổi chiều dài L của thanh chính giữ nguyên vị trí các chốt độc lập/đã khóa
  tu_cap_nhat_chot_theo_l?: boolean;
  lat_mat_3d?: boolean;
  thong_so: ThongSoChiTiet;
  cong_noi: CongNoi[];
}

export interface RangBuocCoKhi {
  id: string;
  loai: LoaiRangBuoc;
  a: string;
  b: string;
  kieu_an_khop?: KieuAnKhopRang;
  kieu_day_dai?: KieuDayDai;
  do_dai?: number;
  nhanh_nghiem?: 1 | -1;
  khoa_chot?: boolean;
  // Mặc định true (mọi mối nối hiện có đều đã khóa truyền động); false = Mở (không truyền động)
  da_khoa?: boolean;
}

export interface NguonDongCoKhi {
  id: string;
  ten: string;
  gan_vao: string;
  che_do: CheDoNguonDong;
  toc_do_rpm: number;
  chieu: 1 | -1;
  bien_do_lac_do?: number;
  goc_trung_tam_do?: number;
  dang_bat: boolean;
}

export interface DayThungCoKhi {
  id: string;
  ten: string;
  // Chuỗi các điểm theo thứ tự đi dây: [neo_hoac_tay_quay, rong_roc_1, rong_roc_2, ..., vat_nang_hoac_neo]
  cac_diem: string[];
  chieu_dai_mm: number;
  da_khoa?: boolean;
  mau_sac?: string;
}

export interface KetQuaDayThung {
  id: string;
  chieu_dai_thuc_mm: number;
  do_chung_mm: number;
  cang_day: boolean;
  bi_loi: boolean;
  ly_do?: string;
  ty_so_loi_luc: number;
  luc_cang_n: number;
  diem_duong_day: ToaDo2D[];
  diem_duong_day_3d: Array<{ x: number; y: number; z: number }>;
  huong_keo: 'nang' | 'ha' | 'dung_yen';
}

export interface DuAnCoKhi {
  phien_ban: '1.1';
  he_don_vi: 'mm';
  ten_co_cau: string;
  mo_ta: string;
  ghi_chu_goi_y?: string;
  chi_tiet: ChiTietCoKhi[];
  rang_buoc: RangBuocCoKhi[];
  nguon_dong: NguonDongCoKhi[];
  theo_doi_quy_dao: string[];
  day_thung?: DayThungCoKhi[];
}

export interface ChanDoanKet {
  rb_id?: string;
  chi_tiet_ids: string[];
  tham_so: string;
  gia_tri_hien_tai: string;
  khoang_hop_le: string;
  thong_diep: string;
  nghiem_trong: 'ket' | 'canh_bao';
  diem_ket?: ToaDo2D;
}

export interface KetQuaChiTietDongHoc {
  id: string;
  x: number;
  y: number;
  goc_rad: number;
  rpm_thuc: number;
  ty_so_truyen: number;
  van_toc_dai_mm_s: number;
  dich_chuyen_mm?: number;
  // Chiều dài thực tế cho lò xo động khi nối giữa 2 chốt
  chieu_dai_thuc_mm?: number;
  // Độ mở ly tâm của bộ điều tốc hoặc góc lắc mỏ neo
  trang_thai_phu?: number;
  cong_the_gioi: Record<string, ToaDo2D>;
  duoc_dan_dong: boolean;
  canh_bao?: string;
  bi_ket?: boolean;
}

export interface KetQuaDongHoc {
  chi_tiet: Record<string, KetQuaChiTietDongHoc>;
  canh_bao_chung: string[];
  rang_buoc_loi: Record<string, string>;
  diem_quy_dao: Record<string, ToaDo2D>;
  chan_doan_ket: ChanDoanKet[];
  bi_ket: boolean;
  day_thung?: Record<string, KetQuaDayThung>;
}

export interface ThongTinVatLieu {
  id: VatLieuCoKhi;
  ten: string;
  mau_2d: string;
  vien_2d: string;
  mau_3d: number;
  kim_loai: number;
  do_nham: number;
}

export const DANH_MUC_VAT_LIEU: Record<VatLieuCoKhi, ThongTinVatLieu> = {
  thep_xuoc: {
    id: 'thep_xuoc',
    ten: 'Thép xước',
    mau_2d: '#C9D2DC',
    vien_2d: '#4A5868',
    mau_3d: 0xbac4cf,
    kim_loai: 0.88,
    do_nham: 0.28,
  },
  dong_thau: {
    id: 'dong_thau',
    ten: 'Đồng thau',
    mau_2d: '#E2BD76',
    vien_2d: '#7A5416',
    mau_3d: 0xcfa04f,
    kim_loai: 0.92,
    do_nham: 0.24,
  },
  nhom_anod: {
    id: 'nhom_anod',
    ten: 'Nhôm xanh kỹ thuật',
    mau_2d: '#86B8E3',
    vien_2d: '#1B558A',
    mau_3d: 0x4f8fc4,
    kim_loai: 0.72,
    do_nham: 0.34,
  },
  nhua_delrin: {
    id: 'nhua_delrin',
    ten: 'Nhựa kỹ thuật',
    mau_2d: '#3E4C59',
    vien_2d: '#1F2933',
    mau_3d: 0x35424f,
    kim_loai: 0.08,
    do_nham: 0.58,
  },
  go_ep: {
    id: 'go_ep',
    ten: 'Gỗ ép cắt laser',
    mau_2d: '#D9BC96',
    vien_2d: '#7D5B35',
    mau_3d: 0xc6a176,
    kim_loai: 0.02,
    do_nham: 0.78,
  },
};

export interface MucThuVienChiTiet {
  loai: LoaiChiTiet;
  ten: string;
  nhom: string;
  mo_ta_ngan: string;
}

export const DANH_MUC_CHI_TIET: MucThuVienChiTiet[] = [
  // Khung & Trục
  { loai: 'truc_tron', ten: 'Trục cố định', nhom: 'Khung & Trục', mo_ta_ngan: 'Chốt tâm gối quay' },
  { loai: 'tay_quay', ten: 'Tay quay', nhom: 'Khung & Trục', mo_ta_ngan: 'Cầm quay trực tiếp' },
  { loai: 'khop_cac_dang', ten: 'Khớp các-đăng', nhom: 'Khung & Trục', mo_ta_ngan: 'Truyền góc lệch trục' },
  { loai: 'ly_hop_voc', ten: 'Ly hợp vấu', nhom: 'Khung & Trục', mo_ta_ngan: 'Đóng ngắt mô-men' },
  { loai: 'phanh_dai_guoc', ten: 'Phanh guốc', nhom: 'Khung & Trục', mo_ta_ngan: 'Hãm dừng tang trống' },
  // Bánh răng & Xích
  { loai: 'banh_rang_tru', ten: 'Bánh răng trụ', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Ăn khớp theo Z và m' },
  { loai: 'banh_rang_trong', ten: 'Vành răng trong', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Truyền cùng chiều gọn nhẹ' },
  { loai: 'thanh_rang', ten: 'Thanh răng', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Đổi quay thành tịnh tiến' },
  { loai: 'banh_rang_khuyet', ten: 'Bánh răng khuyết', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Truyền ngắt quãng cung răng' },
  { loai: 'banh_rang_ellip', ten: 'Bánh răng elip', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Vận tốc biến thiên chu kỳ' },
  { loai: 'bo_hanh_tinh', ten: 'Bộ hành tinh', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Mặt trời + hành tinh + vành' },
  { loai: 'banh_rang_con', ten: 'Bánh răng côn', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Truyền góc vuông 90°' },
  { loai: 'truc_vit_banh_vit', ten: 'Trục vít – Bánh vít', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Giảm tốc lớn tự hãm' },
  { loai: 'cap_banh_rang_cheo', ten: 'Bánh răng chéo', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Răng nghiêng trục chéo' },
  { loai: 'banh_xich', ten: 'Đĩa xích', nhom: 'Bánh răng & Xích', mo_ta_ngan: 'Truyền dương không trượt' },
  // Đai, Puly & Cáp
  { loai: 'puly_tron', ten: 'Puly rãnh V', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Căng dây đai thẳng/chéo' },
  { loai: 'puly_con_bac', ten: 'Puly côn bậc', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Đổi nhiều cấp tốc độ' },
  { loai: 'con_lan_cang_dai', ten: 'Con lăn tăng đơ', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Dẫn hướng & căng đai' },
  { loai: 'rong_roc_cap', ten: 'Ròng rọc cáp', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Cố định / di động / pa-lăng' },
  { loai: 'vat_nang', ten: 'Vật nặng treo', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Quả cân kéo cáp theo kg' },
  { loai: 'banh_ma_sat', ten: 'Bánh ma sát', nhom: 'Đai, Puly & Cáp', mo_ta_ngan: 'Truyền động bằng ép tiếp xúc' },
  // Cam, Đòn & Ren
  { loai: 'thanh_noi', ten: 'Thanh truyền', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Tay biên 3 lỗ nối' },
  { loai: 'don_bay', ten: 'Đòn bẩy đa chốt', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Đòn I / L / T 3 chốt' },
  { loai: 'con_truot', ten: 'Con trượt rãnh', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Trượt tuyến tính theo ray' },
  { loai: 'dia_cam', ten: 'Đĩa cam', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Lệch tâm, tim, trứng, ốc' },
  { loai: 'can_day_cam', ten: 'Cần đẩy cam', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Con lăn bám mặt cam' },
  { loai: 'cam_tru_ranh', ten: 'Cam trụ rãnh', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Rãnh xoắn đổi hướng trục' },
  { loai: 'vit_me_dai_oc', ten: 'Vít me – Đai ốc', nhom: 'Cam, Đòn & Ren', mo_ta_ngan: 'Biến quay thành tiến chính xác' },
  // Gián đoạn & Cóc
  { loai: 'co_cau_geneva', ten: 'Chữ thập Geneva', nhom: 'Gián đoạn & Cóc', mo_ta_ngan: 'Quay từng bước ngắt quãng' },
  { loai: 'banh_coc', ten: 'Bánh cóc', nhom: 'Gián đoạn & Cóc', mo_ta_ngan: 'Răng nghiêng một chiều' },
  { loai: 'chot_ham_coc', ten: 'Chốt hãm cóc', nhom: 'Gián đoạn & Cóc', mo_ta_ngan: 'Lẫy chặn chiều quay ngược' },
  { loai: 'khop_thoat_neo', ten: 'Bộ thoát mỏ neo', nhom: 'Gián đoạn & Cóc', mo_ta_ngan: 'Dao động nhịp đồng hồ' },
  // Tích năng & Cân bằng
  { loai: 'banh_da', ten: 'Bánh đà', nhom: 'Tích năng', mo_ta_ngan: 'Tích động năng ổn nhịp' },
  { loai: 'lo_xo', ten: 'Lò xo cơ khí', nhom: 'Tích năng', mo_ta_ngan: 'Kéo/nén đàn hồi' },
  { loai: 'lo_xo_xoan', ten: 'Lò xo xoắn ốc', nhom: 'Tích năng', mo_ta_ngan: 'Tích năng dây cót quay' },
  { loai: 'doi_trong', ten: 'Đối trọng', nhom: 'Tích năng', mo_ta_ngan: 'Quả nặng cân bằng quay' },
  // Van & Điều tốc
  { loai: 'xy_lanh_piston', ten: 'Xi-lanh piston', nhom: 'Van & Điều tốc', mo_ta_ngan: 'Vỏ kín, cửa nạp xả' },
  { loai: 'van_truot', ten: 'Van trượt', nhom: 'Van & Điều tốc', mo_ta_ngan: 'Đóng mở cửa dòng lưu chất' },
  { loai: 'bo_dieu_toc_watt', ten: 'Điều tốc Watt', nhom: 'Van & Điều tốc', mo_ta_ngan: 'Hai quả văng ly tâm' },
];

export const DANH_SACH_CHI_TIET_CO_CHOT_LECH_TAM = new Set<LoaiChiTiet>([
  'tay_quay',
  'banh_rang_tru',
  'banh_rang_khuyet',
  'banh_rang_ellip',
  'banh_xich',
  'puly_tron',
  'puly_con_bac',
  'banh_coc',
  'banh_da',
  'banh_ma_sat',
]);

export const DANH_SACH_CHI_TIET_CO_DINH_MAC_DINH = new Set<LoaiChiTiet>([
  'truc_tron',
  'con_truot',
  'can_day_cam',
  'thanh_rang',
  'con_lan_cang_dai',
  'chot_ham_coc',
  'khop_thoat_neo',
  'phanh_dai_guoc',
  'xy_lanh_piston',
  'van_truot',
  'vit_me_dai_oc',
]);

export const DANH_SACH_CHI_TIET_KHONG_QUAY_DAU_VAO = new Set<LoaiChiTiet>([
  'truc_tron',
  'con_truot',
  'can_day_cam',
  'thanh_rang',
  'lo_xo',
  'doi_trong',
  'chot_ham_coc',
  'con_lan_cang_dai',
  'xy_lanh_piston',
  'van_truot',
  'phanh_dai_guoc',
  'vat_nang',
]);

export function tao_id_ngan(tien_to: string): string {
  return `${tien_to}_${Math.random().toString(36).slice(2, 7)}`;
}

// Tạo cổng nối cục bộ chuẩn theo từng loại chi tiết (bảo toàn chốt độc lập khi ep_theo_l = false)
export function cap_nhat_cong_noi(chi_tiet: ChiTietCoKhi, ep_theo_l = false): CongNoi[] {
  const mau_chuan = tao_cong_noi_mac_dinh(chi_tiet);
  if (ep_theo_l || chi_tiet.tu_cap_nhat_chot_theo_l === true) {
    return mau_chuan;
  }
  const cu = chi_tiet.cong_noi;
  if (!cu || cu.length === 0) return mau_chuan;
  const map_cu = new Map(cu.map((c) => [c.id, c]));
  return mau_chuan.map((m) => {
    const c = map_cu.get(m.id);
    if (!c) return m;
    if (c.doc_lap) {
      return { ...m, rx: c.rx, ry: c.ry, doc_lap: true, ban_kinh_chot: c.ban_kinh_chot, goc_chot_do: c.goc_chot_do };
    }
    return { ...m, ban_kinh_chot: c.ban_kinh_chot, goc_chot_do: c.goc_chot_do };
  });
}

function tao_cong_noi_mac_dinh(chi_tiet: ChiTietCoKhi): CongNoi[] {
  const ts = chi_tiet.thong_so;
  switch (chi_tiet.loai) {
    case 'truc_tron':
      return [{ id: 'tam', ten: 'Tâm trục', loai: 'tam', rx: 0, ry: 0 }];
    case 'vat_nang': {
      const h = ts.cao_vat_mm ?? 36;
      return [
        { id: 'moc_treo', ten: 'Móc treo cáp', loai: 'chot', rx: 0, ry: -h * 0.5 },
        { id: 'tam', ten: 'Trọng tâm vật', loai: 'tam', rx: 0, ry: 0 },
      ];
    }
    case 'tay_quay': {
      const L = Math.max(20, ts.chieu_dai ?? 55);
      return [
        { id: 'tam', ten: 'Tâm quay', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt tay quay', loai: 'chot', rx: L, ry: 0 },
      ];
    }
    case 'banh_rang_tru':
    case 'banh_rang_khuyet':
    case 'banh_rang_ellip':
    case 'banh_xich':
    case 'cap_banh_rang_cheo': {
      const m = ts.mo_dun ?? 4;
      const Z = ts.so_rang ?? 18;
      const r_pitch = (m * Z) / 2;
      const r_chot = Math.round(r_pitch * 0.6);
      return [
        { id: 'tam', ten: 'Tâm răng', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt lệch tâm', loai: 'chot', rx: r_chot, ry: 0 },
        { id: 'chot_doi', ten: 'Chốt đối 180°', loai: 'chot', rx: -r_chot, ry: 0 },
      ];
    }
    case 'banh_rang_trong': {
      const m = ts.mo_dun ?? 4;
      const Z = ts.so_rang ?? 32;
      const r_pitch = (m * Z) / 2;
      return [
        { id: 'tam', ten: 'Tâm vành', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt vành', loai: 'lo_phu', rx: r_pitch + (ts.be_day_vanh ?? 12) * 0.5, ry: 0 },
      ];
    }
    case 'bo_hanh_tinh': {
      const m = ts.mo_dun ?? 3.5;
      const zs = ts.so_rang_mat_troi ?? 14;
      const zp = ts.so_rang_hanh_tinh ?? 10;
      const r_can = (m * (zs + zp)) / 2;
      return [
        { id: 'tam', ten: 'Tâm mặt trời', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt cần dẫn', loai: 'chot', rx: Math.round(r_can), ry: 0 },
      ];
    }
    case 'banh_rang_con':
      return [
        { id: 'tam', ten: 'Tâm trục côn', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Đầu ra vuông góc', loai: 'chot', rx: 32, ry: 0 },
      ];
    case 'truc_vit_banh_vit':
      return [
        { id: 'tam', ten: 'Tâm bánh vít', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Trục vít', loai: 'chot', rx: 0, ry: -34 },
      ];
    case 'thanh_rang': {
      const L = ts.chieu_dai_rang ?? 150;
      return [
        { id: 'tam', ten: 'Tâm thanh răng', loai: 'tam', rx: 0, ry: 0 },
        { id: 'dau_trai', ten: 'Đầu trái', loai: 'chot', rx: -L * 0.48, ry: 0 },
        { id: 'dau_phai', ten: 'Đầu phải', loai: 'chot', rx: L * 0.48, ry: 0 },
      ];
    }
    case 'puly_tron':
    case 'puly_con_bac':
    case 'con_lan_cang_dai':
    case 'rong_roc_cap':
    case 'banh_ma_sat': {
      const r = (ts.duong_kinh_puly ?? 70) / 2;
      const r_chot = Math.round(r * 0.55);
      return [
        { id: 'tam', ten: 'Tâm bánh', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt gắn', loai: 'chot', rx: r_chot, ry: 0 },
        { id: 'chot_doi', ten: 'Chốt đối 180°', loai: 'chot', rx: -r_chot, ry: 0 },
      ];
    }
    case 'thanh_noi': {
      const L = Math.max(25, ts.chieu_dai ?? 120);
      return [
        { id: 'lo_a', ten: 'Đầu A', loai: 'chot', rx: 0, ry: 0 },
        { id: 'lo_giua', ten: 'Lỗ giữa', loai: 'lo_phu', rx: L * 0.5, ry: 0 },
        { id: 'lo_b', ten: 'Đầu B', loai: 'chot', rx: L, ry: 0 },
      ];
    }
    case 'don_bay': {
      const L = Math.max(40, ts.chieu_dai ?? 110);
      const ln = Math.max(25, ts.chieu_dai_nhanh ?? 55);
      const kieu = ts.kieu_don_bay ?? 'chu_l';
      if (kieu === 'thang') {
        return [
          { id: 'tam', ten: 'Điểm tựa O', loai: 'tam', rx: 0, ry: 0 },
          { id: 'lo_a', ten: 'Đầu trái', loai: 'chot', rx: -L * 0.5, ry: 0 },
          { id: 'lo_b', ten: 'Đầu phải', loai: 'chot', rx: L * 0.5, ry: 0 },
        ];
      }
      if (kieu === 'chu_t') {
        return [
          { id: 'tam', ten: 'Điểm tựa O', loai: 'tam', rx: 0, ry: 0 },
          { id: 'lo_a', ten: 'Đầu trái', loai: 'chot', rx: -L * 0.5, ry: 0 },
          { id: 'lo_b', ten: 'Đầu phải', loai: 'chot', rx: L * 0.5, ry: 0 },
          { id: 'lo_c', ten: 'Nhánh đứng', loai: 'chot', rx: 0, ry: -ln },
        ];
      }
      return [
        { id: 'tam', ten: 'Góc tựa O', loai: 'tam', rx: 0, ry: 0 },
        { id: 'lo_a', ten: 'Nhánh ngang', loai: 'chot', rx: L * 0.6, ry: 0 },
        { id: 'lo_b', ten: 'Nhánh đứng', loai: 'chot', rx: 0, ry: -ln },
      ];
    }
    case 'con_truot':
      return [{ id: 'tam', ten: 'Chốt trượt', loai: 'chot', rx: 0, ry: 0 }];
    case 'dia_cam': {
      const r0 = ts.ban_kinh_co_so ?? 38;
      return [
        { id: 'tam', ten: 'Tâm cam', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt tham chiếu', loai: 'lo_phu', rx: r0 * 0.5, ry: 0 },
      ];
    }
    case 'cam_tru_ranh': {
      const L = ts.chieu_dai_cam_tru ?? 96;
      return [
        { id: 'tam', ten: 'Tâm trụ', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt rãnh', loai: 'chot', rx: 0, ry: -L * 0.32 },
      ];
    }
    case 'can_day_cam':
      return [
        { id: 'dau_tiep_xuc', ten: 'Đầu tiếp xúc', loai: 'chot', rx: 0, ry: 0 },
        { id: 'duoi', ten: 'Đuôi cần đẩy', loai: 'lo_phu', rx: ts.chieu_dai_can ?? 65, ry: 0 },
      ];
    case 'vit_me_dai_oc': {
      const L = ts.chieu_dai_vit ?? 130;
      return [
        { id: 'tam', ten: 'Đai ốc', loai: 'chot', rx: 0, ry: 0 },
        { id: 'dau_trai', ten: 'Đầu trục trái', loai: 'lo_phu', rx: -L * 0.5, ry: 0 },
        { id: 'dau_phai', ten: 'Đầu trục phải', loai: 'lo_phu', rx: L * 0.5, ry: 0 },
      ];
    }
    case 'co_cau_geneva': {
      const r = ts.ban_kinh_geneva ?? 62;
      if (ts.vai_tro_geneva === 'banh_chu_dong') {
        return [
          { id: 'tam', ten: 'Tâm chủ động', loai: 'tam', rx: 0, ry: 0 },
          { id: 'chot', ten: 'Chốt gạt', loai: 'chot', rx: r * 0.72, ry: 0 },
        ];
      }
      return [
        { id: 'tam', ten: 'Tâm chữ thập', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Điểm đánh dấu', loai: 'lo_phu', rx: r * 0.7, ry: 0 },
      ];
    }
    case 'banh_coc': {
      const r = ts.ban_kinh_coc ?? 48;
      return [
        { id: 'tam', ten: 'Tâm bánh cóc', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt lệch tâm', loai: 'chot', rx: r * 0.58, ry: 0 },
      ];
    }
    case 'chot_ham_coc':
      return [
        { id: 'tam', ten: 'Trục lẫy', loai: 'tam', rx: 0, ry: 0 },
        { id: 'mui', ten: 'Mũi hãm', loai: 'chot', rx: 42, ry: 0 },
      ];
    case 'khop_thoat_neo':
      return [
        { id: 'tam', ten: 'Trục neo', loai: 'tam', rx: 0, ry: 0 },
        { id: 'duoi', ten: 'Đuôi cần neo', loai: 'chot', rx: 0, ry: 40 },
      ];
    case 'khop_cac_dang':
      return [
        { id: 'tam', ten: 'Tâm chữ thập', loai: 'tam', rx: 0, ry: 0 },
        { id: 'dau_a', ten: 'Trục vào', loai: 'chot', rx: -42, ry: 0 },
        { id: 'dau_b', ten: 'Trục ra', loai: 'chot', rx: 42, ry: 0 },
      ];
    case 'ly_hop_voc':
      return [
        { id: 'tam', ten: 'Tâm ly hợp', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt vấu', loai: 'chot', rx: 24, ry: 0 },
      ];
    case 'banh_da': {
      const r = ts.ban_kinh_banh_da ?? 55;
      const r_chot = Math.round(r * 0.62);
      return [
        { id: 'tam', ten: 'Tâm bánh đà', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Chốt lệch tâm', loai: 'chot', rx: r_chot, ry: 0 },
        { id: 'chot_doi', ten: 'Chốt đối 180°', loai: 'chot', rx: -r_chot, ry: 0 },
      ];
    }
    case 'lo_xo': {
      const L = ts.chieu_dai_lo_xo ?? 76;
      return [
        { id: 'dau_a', ten: 'Đầu lò xo A', loai: 'chot', rx: 0, ry: 0 },
        { id: 'dau_b', ten: 'Đầu lò xo B', loai: 'chot', rx: L, ry: 0 },
      ];
    }
    case 'lo_xo_xoan': {
      const r = ts.ban_kinh_lo_xo ?? 32;
      return [
        { id: 'tam', ten: 'Tâm cót', loai: 'tam', rx: 0, ry: 0 },
        { id: 'chot', ten: 'Đầu ngoài cót', loai: 'chot', rx: r, ry: 0 },
      ];
    }
    case 'doi_trong':
      return [
        { id: 'tam', ten: 'Điểm treo', loai: 'tam', rx: 0, ry: 0 },
        { id: 'trong_tam', ten: 'Trọng tâm', loai: 'lo_phu', rx: 0, ry: 22 },
      ];
    case 'xy_lanh_piston': {
      const h = ts.hanh_trinh_mm ?? 60;
      return [
        { id: 'tam', ten: 'Chốt piston', loai: 'chot', rx: 0, ry: 0 },
        { id: 'dau_can', ten: 'Đầu cần piston', loai: 'chot', rx: h * 0.8, ry: 0 },
      ];
    }
    case 'van_truot':
      return [
        { id: 'tam', ten: 'Con van trượt', loai: 'chot', rx: 0, ry: 0 },
        { id: 'dau_can', ten: 'Cần kéo van', loai: 'chot', rx: 46, ry: 0 },
      ];
    case 'bo_dieu_toc_watt':
      return [
        { id: 'tam', ten: 'Trục điều tốc', loai: 'tam', rx: 0, ry: 0 },
        { id: 'vong_truot', ten: 'Vòng trượt ga', loai: 'chot', rx: 0, ry: 34 },
      ];
    case 'phanh_dai_guoc':
      return [
        { id: 'tam', ten: 'Tâm tang trống', loai: 'tam', rx: 0, ry: 0 },
        { id: 'can_phanh', ten: 'Tay bóp phanh', loai: 'chot', rx: 48, ry: -26 },
      ];
  }
}

export function tao_chi_tiet_mac_dinh(
  loai: LoaiChiTiet,
  vi_tri: ToaDo2D,
  lop_z = 1,
): ChiTietCoKhi {
  const id = tao_id_ngan(loai);
  const co_ban: ChiTietCoKhi = {
    id,
    ten: DANH_MUC_CHI_TIET.find((m) => m.loai === loai)?.ten ?? loai,
    loai,
    vi_tri: { x: Math.round(vi_tri.x), y: Math.round(vi_tri.y) },
    goc_pha_rad: 0,
    lop_z,
    do_day_mm: 10,
    co_dinh: DANH_SACH_CHI_TIET_CO_DINH_MAC_DINH.has(loai),
    thong_so: { vat_lieu: 'thep_xuoc' },
    cong_noi: [],
  };

  switch (loai) {
    case 'truc_tron':
      co_ban.do_day_mm = 12;
      co_ban.lop_z = 0;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', duong_kinh: 16 };
      break;
    case 'tay_quay':
      co_ban.do_day_mm = 8;
      co_ban.thong_so = { vat_lieu: 'dong_thau', chieu_dai: 55, co_tay_nam: true };
      break;
    case 'banh_rang_tru':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', so_rang: 18, mo_dun: 4 };
      break;
    case 'banh_rang_trong':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = { vat_lieu: 'nhom_anod', so_rang: 32, mo_dun: 4, be_day_vanh: 12 };
      break;
    case 'banh_rang_khuyet':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = { vat_lieu: 'dong_thau', so_rang: 18, mo_dun: 4, goc_cung_rang_do: 140 };
      break;
    case 'banh_rang_ellip':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = { vat_lieu: 'nhom_anod', so_rang: 20, mo_dun: 3.5, ti_le_elip: 1.38 };
      break;
    case 'banh_xich':
      co_ban.do_day_mm = 9;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', so_rang: 16, mo_dun: 4, so_mat_xich: 24 };
      break;
    case 'bo_hanh_tinh':
      co_ban.do_day_mm = 14;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        mo_dun: 3.5,
        so_rang_mat_troi: 12,
        so_rang_hanh_tinh: 10,
        so_hanh_tinh: 3,
      };
      break;
    case 'banh_rang_con':
      co_ban.do_day_mm = 18;
      co_ban.thong_so = { vat_lieu: 'dong_thau', so_rang: 16, mo_dun: 3.5, goc_con_do: 45 };
      break;
    case 'truc_vit_banh_vit':
      co_ban.do_day_mm = 18;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_rang: 20,
        mo_dun: 3.5,
        so_dau_moi: 1,
        buoc_ren_mm: 10,
      };
      break;
    case 'cap_banh_rang_cheo':
      co_ban.do_day_mm = 14;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', so_rang: 16, mo_dun: 4, goc_cheo_do: 28 };
      break;
    case 'thanh_rang':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        mo_dun: 4,
        chieu_dai_rang: 160,
        goc_thanh_rang_do: 0,
      };
      break;
    case 'puly_tron':
      co_ban.do_day_mm = 14;
      co_ban.thong_so = { vat_lieu: 'nhom_anod', duong_kinh_puly: 74, do_sau_ranh: 8 };
      break;
    case 'puly_con_bac':
      co_ban.do_day_mm = 22;
      co_ban.thong_so = {
        vat_lieu: 'nhom_anod',
        duong_kinh_puly: 84,
        so_bac_puly: 3,
      };
      break;
    case 'con_lan_cang_dai':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = { vat_lieu: 'nhua_delrin', duong_kinh_puly: 38 };
      break;
    case 'rong_roc_cap':
      co_ban.do_day_mm = 13;
      co_ban.thong_so = { vat_lieu: 'dong_thau', duong_kinh_puly: 56, kieu_rong_roc: 'co_dinh' };
      break;
    case 'vat_nang':
      co_ban.do_day_mm = 22;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', khoi_luong_kg: 10, rong_vat_mm: 34, cao_vat_mm: 36 };
      break;
    case 'banh_ma_sat':
      co_ban.do_day_mm = 14;
      co_ban.thong_so = { vat_lieu: 'nhua_delrin', duong_kinh_puly: 68 };
      break;
    case 'thanh_noi':
      co_ban.do_day_mm = 7;
      co_ban.lop_z = 2;
      co_ban.thong_so = { vat_lieu: 'thep_xuoc', chieu_dai: 135 };
      break;
    case 'don_bay':
      co_ban.do_day_mm = 9;
      co_ban.lop_z = 2;
      co_ban.thong_so = {
        vat_lieu: 'nhom_anod',
        kieu_don_bay: 'chu_l',
        chieu_dai: 100,
        chieu_dai_nhanh: 56,
      };
      break;
    case 'con_truot':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = {
        vat_lieu: 'nhua_delrin',
        goc_ranh_do: 0,
        chieu_dai_ranh: 180,
        kich_thuoc_khoi: 28,
      };
      break;
    case 'dia_cam':
      co_ban.do_day_mm = 12;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        bien_dang_cam: 'lech_tam',
        ban_kinh_co_so: 36,
        bien_do_nang: 20,
      };
      break;
    case 'cam_tru_ranh':
      co_ban.do_day_mm = 26;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        ban_kinh_co_so: 28,
        chieu_dai_cam_tru: 92,
      };
      break;
    case 'can_day_cam':
      co_ban.do_day_mm = 10;
      co_ban.thong_so = {
        vat_lieu: 'nhom_anod',
        goc_day_do: -90,
        chieu_dai_can: 70,
        kieu_dau_tiep_xuc: 'con_lan',
      };
      break;
    case 'vit_me_dai_oc':
      co_ban.do_day_mm = 18;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        chieu_dai_vit: 136,
        buoc_ren_mm: 8,
        duong_kinh: 16,
      };
      break;
    case 'co_cau_geneva':
      co_ban.do_day_mm = 11;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_ranh_geneva: 4,
        ban_kinh_geneva: 64,
        vai_tro_geneva: 'dia_chu_thap',
      };
      break;
    case 'banh_coc':
      co_ban.do_day_mm = 11;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_rang_coc: 16,
        ban_kinh_coc: 48,
      };
      break;
    case 'chot_ham_coc':
      co_ban.do_day_mm = 9;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        che_do_ham_coc: 'mot_chieu',
      };
      break;
    case 'khop_thoat_neo':
      co_ban.do_day_mm = 10;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_rang_thoat: 15,
      };
      break;
    case 'khop_cac_dang':
      co_ban.do_day_mm = 18;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        goc_lech_do: 25,
      };
      break;
    case 'ly_hop_voc':
      co_ban.do_day_mm = 18;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_vau: 4,
        dang_dong_khop: true,
        duong_kinh_puly: 58,
      };
      break;
    case 'banh_da':
      co_ban.do_day_mm = 16;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        ban_kinh_banh_da: 56,
        khoi_luong_kg: 4.5,
      };
      break;
    case 'lo_xo':
      co_ban.do_day_mm = 10;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        chieu_dai_lo_xo: 76,
        so_vong_lo_xo: 7,
        ban_kinh_lo_xo: 10,
      };
      break;
    case 'lo_xo_xoan':
      co_ban.do_day_mm = 10;
      co_ban.thong_so = {
        vat_lieu: 'thep_xuoc',
        so_vong_lo_xo: 4,
        ban_kinh_lo_xo: 34,
      };
      break;
    case 'doi_trong':
      co_ban.do_day_mm = 14;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        ban_kinh_doi_trong: 24,
        khoi_luong_kg: 2.5,
      };
      break;
    case 'xy_lanh_piston':
      co_ban.do_day_mm = 22;
      co_ban.thong_so = {
        vat_lieu: 'nhom_anod',
        duong_kinh_xy_lanh: 42,
        hanh_trinh_mm: 64,
        goc_ranh_do: 0,
      };
      break;
    case 'van_truot':
      co_ban.do_day_mm = 16;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        so_cua_van: 3,
        hanh_trinh_mm: 36,
      };
      break;
    case 'bo_dieu_toc_watt':
      co_ban.do_day_mm = 22;
      co_ban.thong_so = {
        vat_lieu: 'dong_thau',
        ban_kinh_qua_vang: 36,
      };
      break;
    case 'phanh_dai_guoc':
      co_ban.do_day_mm = 16;
      co_ban.thong_so = {
        vat_lieu: 'nhua_delrin',
        duong_kinh_puly: 66,
        dang_dong_khop: false,
      };
      break;
  }

  co_ban.cong_noi = cap_nhat_cong_noi(co_ban);
  return co_ban;
}

export function tinh_ban_kinh_chia_banh_rang(chi_tiet: ChiTietCoKhi): number {
  if (chi_tiet.loai === 'bo_hanh_tinh') {
    const m = chi_tiet.thong_so.mo_dun ?? 3.5;
    const zs = chi_tiet.thong_so.so_rang_mat_troi ?? 12;
    const zp = chi_tiet.thong_so.so_rang_hanh_tinh ?? 10;
    return (m * (zs + 2 * zp)) / 2;
  }
  const m = chi_tiet.thong_so.mo_dun ?? 4;
  const Z = chi_tiet.thong_so.so_rang ?? 18;
  return (m * Z) / 2;
}
