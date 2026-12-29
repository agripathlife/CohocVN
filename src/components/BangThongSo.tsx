import React from 'react';
import { RotateCcw, RotateCw, Trash2, AlertTriangle, FlipVertical2, Lock, Unlock, Layers, X } from 'lucide-react';
import {
  DANH_MUC_VAT_LIEU,
  DANH_SACH_CHI_TIET_CO_CHOT_LECH_TAM,
  DANH_SACH_CHI_TIET_KHONG_QUAY_DAU_VAO,
  type BienDangCam,
  type ChiTietCoKhi,
  type ChotDangChon,
  type CongNoi,
  type DauCongTacTruot,
  type DayThungCoKhi,
  type DuAnCoKhi,
  type KetQuaDongHoc,
  type KieuDonBay,
  type MatPhangLamViec,
  type NguonDongCoKhi,
  type RangBuocCoKhi,
  type TrucChuyenDong,
  type VatLieuCoKhi,
} from '../cokhi/kieu_du_lieu';
import { tim_nhom_chot_chung } from '../cokhi/bo_giai_dong_hoc';
import type { KetQuaTangZ } from '../engine3d/giai_tang_z';
import type { CapVaChamThucTe } from '../cokhi/bo_kiem_tra_va_cham';

interface Props {
  du_an: DuAnCoKhi;
  dong_hoc: KetQuaDongHoc;
  ket_qua_z?: KetQuaTangZ | null;
  va_cham_thuc_te?: CapVaChamThucTe[];
  chi_tiet_chon: ChiTietCoKhi | null;
  rang_buoc_chon: RangBuocCoKhi | null;
  chot_chon?: ChotDangChon | null;
  on_chon_chot?: (chot: ChotDangChon | null) => void;
  on_sua_chot?: (ct_id: string, cong_id: string, patch: Partial<CongNoi>) => void;
  on_sua_chi_tiet: (id: string, patch: Partial<ChiTietCoKhi>, thong_so_patch?: Partial<ChiTietCoKhi['thong_so']>) => void;
  on_xoa_chi_tiet: (id: string) => void;
  on_dat_lam_nguon_dong: (chi_tiet_id: string) => void;
  on_sua_nguon_dong: (id: string, patch: Partial<NguonDongCoKhi>) => void;
  on_sua_rang_buoc: (id: string, patch: Partial<RangBuocCoKhi>) => void;
  on_xoa_rang_buoc: (id: string) => void;
  on_them_day_thung?: () => void;
  on_sua_day_thung?: (id: string, patch: Partial<DayThungCoKhi>) => void;
  on_xoa_day_thung?: (id: string) => void;
  on_khoa_chot?: (chi_tiet_id?: string) => void;
  on_tach_lop_chot?: (chi_tiet_id: string) => void;
  on_dong?: () => void;
}

const TEN_LOAI_RB: Record<RangBuocCoKhi['loai'], string> = {
  dong_tam: 'Đồng tâm',
  an_khop_rang: 'Ăn khớp răng',
  day_dai: 'Dây đai',
  khop_chot: 'Khớp chốt',
  theo_cam: 'Theo cam',
  khop_geneva: 'Khớp Geneva',
};

const TEN_BIEN_DANG_CAM: Record<BienDangCam, string> = {
  lech_tam: 'Tròn lệch tâm',
  trai_tim: 'Trái tim (đều)',
  qua_trung: 'Quả trứng (nghỉ đỉnh)',
  xoan_oc: 'Ốc sên (rơi bậc)',
};

// Ô nhập số trực tiếp: gõ tự do không bị nhảy con trỏ, chốt giá trị khi bấm Enter hoặc rời ô (blur)
interface ONhapSoProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  className?: string;
  on_commit: (val: number) => void;
}

const ONhapSo: React.FC<ONhapSoProps> = ({
  value,
  min,
  max,
  step = 1,
  unit,
  className = '',
  on_commit,
}) => {
  const format = (n: number) => (Number.isInteger(step) ? String(Math.round(n)) : Number(n.toFixed(1)).toString());
  const [nhap, set_nhap] = React.useState(() => format(value));
  const [dang_sua, set_dang_sua] = React.useState(false);

  React.useEffect(() => {
    if (!dang_sua) set_nhap(format(value));
  }, [value, dang_sua]);

  const chot = () => {
    set_dang_sua(false);
    const num = Number(nhap.replace(',', '.'));
    if (Number.isNaN(num)) {
      set_nhap(format(value));
      return;
    }
    let kq = num;
    if (min !== undefined) kq = Math.max(min, kq);
    if (max !== undefined) kq = Math.min(max, kq);
    set_nhap(format(kq));
    if (Math.abs(kq - value) > 1e-4) on_commit(kq);
  };

  return (
    <div className={`inline-flex items-center gap-0.5 ${className}`}>
      <input
        type="number"
        step={step}
        value={nhap}
        onFocus={() => set_dang_sua(true)}
        onChange={(e) => set_nhap(e.target.value)}
        onBlur={chot}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            (e.target as HTMLInputElement).blur();
          } else if (e.key === 'Escape') {
            set_nhap(format(value));
            set_dang_sua(false);
            (e.target as HTMLInputElement).blur();
          }
        }}
        className="w-14 rounded border border-[#D8DFE6] bg-white px-1 py-0.5 text-right font-mono text-[11px] font-semibold text-[#17202A] tabular-nums focus:border-[#0B63B6] focus:outline-none"
      />
      {unit && <span className="text-[10px] text-[#7A8794]">{unit}</span>}
    </div>
  );
};

export const BangThongSo: React.FC<Props> = ({
  du_an,
  dong_hoc,
  ket_qua_z,
  va_cham_thuc_te,
  chi_tiet_chon,
  rang_buoc_chon,
  chot_chon,
  on_chon_chot,
  on_sua_chot,
  on_sua_chi_tiet,
  on_xoa_chi_tiet,
  on_dat_lam_nguon_dong,
  on_sua_nguon_dong,
  on_sua_rang_buoc,
  on_xoa_rang_buoc,
  on_them_day_thung,
  on_sua_day_thung,
  on_xoa_day_thung,
  on_khoa_chot,
  on_tach_lop_chot,
  on_dong,
}) => {
  const nguon_chinh = du_an.nguon_dong[0] ?? null;
  const kq_chon = chi_tiet_chon ? dong_hoc.chi_tiet[chi_tiet_chon.id] : null;
  const [truc_xoay_chon, set_truc_xoay_chon] = React.useState<'z' | 'x' | 'y'>('z');
  const nhom_chot_chung = React.useMemo(() => tim_nhom_chot_chung(du_an), [du_an]);
  const ten_ct = (ref: string) => {
    const id = ref.split('.')[0];
    return du_an.chi_tiet.find((c) => c.id === id)?.ten ?? id;
  };

  return (
    <aside className="flex h-full w-full lg:w-72 shrink-0 flex-col border-l border-[#D8DFE6] bg-white">
      <div className="flex items-start justify-between gap-2 border-b border-[#D8DFE6] px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="text-xs font-semibold text-[#17202A]">Thông số & Điều khiển quay</h2>
          <p className="mt-0.5 truncate text-[11px] text-[#51606E]">{du_an.ten_co_cau}</p>
        </div>
        {on_dong && (
          <button
            type="button"
            onClick={on_dong}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#51606E] transition-colors hover:bg-[#F2F4F7] hover:text-[#17202A]"
            aria-label="Đóng bảng thông số"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
        {/* Chẩn đoán kẹt ràng buộc (No-cheat Solver), tự hãm & va chạm vật rắn thực tế */}
        {(dong_hoc.chan_doan_ket.length > 0 ||
          dong_hoc.canh_bao_chung.length > 0 ||
          (va_cham_thuc_te?.length ?? 0) > 0 ||
          (ket_qua_z?.so_cap_va_cham_con_lai.length ?? 0) > 0) && (
          <div className="rounded-md border border-[#F0B8B0] bg-[#FCECE9] p-2.5 text-xs text-[#9C2B1C]">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {dong_hoc.bi_ket ? 'Khóa kẹt cơ khí & Chẩn đoán' : 'Lưu ý hình học & Va chạm'}
            </div>
            {dong_hoc.chan_doan_ket.length > 0 && (
              <div className="mb-1.5 space-y-1.5">
                {dong_hoc.chan_doan_ket.slice(0, 4).map((cd, i) => (
                  <div key={`cd_${i}`} className="rounded border border-[#F0B8B0] bg-white/80 p-1.5 text-[11px] leading-snug">
                    <div className="font-semibold text-[#9C2B1C]">{cd.tham_so}</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 text-[10px] text-[#7A271A]">
                      <span>Hiện tại: <b className="font-mono">{cd.gia_tri_hien_tai}</b></span>
                      <span>Hợp lệ: <b className="font-mono">{cd.khoang_hop_le}</b></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ul className="space-y-1 pl-4 list-disc text-[11px] leading-snug">
              {(va_cham_thuc_te ?? []).slice(0, 3).map((vc, i) => (
                <li key={`vc_${i}`}>
                  {vc.ly_do ? `${vc.ly_do}` : `Va chạm: ${vc.ten_a} ↔ ${vc.ten_b}`}
                </li>
              ))}
              {dong_hoc.chan_doan_ket.length === 0 &&
                dong_hoc.canh_bao_chung.slice(0, 3).map((msg, i) => (
                  <li key={`dh_${i}`}>{msg}</li>
                ))}
              {(va_cham_thuc_te?.length ?? 0) === 0 &&
                ket_qua_z?.so_cap_va_cham_con_lai.slice(0, 3).map((cap, i) => (
                  <li key={`z_${i}`}>Va chạm lớp Z 3D: {cap}</li>
                ))}
            </ul>
          </div>
        )}

        {/* Khối điều khiển tốc độ và chiều quay trực tiếp */}
        {nguon_chinh && (
          <section className="space-y-3 border-b border-[#E6ECF2] pb-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#17202A]">Đầu vào chuyển động</span>
              <span className="text-[11px] text-[#51606E]">{ten_ct(nguon_chinh.gan_vao)}</span>
            </div>

            {/* Nút chọn chiều quay trái / phải rõ ràng */}
            <div>
              <div className="mb-1.5 text-[11px] text-[#51606E]">Chiều quay</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => on_sua_nguon_dong(nguon_chinh.id, { chieu: -1 })}
                  className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                    nguon_chinh.chieu === -1
                      ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                      : 'border-[#D8DFE6] bg-white text-[#51606E] hover:bg-[#F7F9FB]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Quay trái
                </button>
                <button
                  type="button"
                  onClick={() => on_sua_nguon_dong(nguon_chinh.id, { chieu: 1 })}
                  className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                    nguon_chinh.chieu === 1
                      ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                      : 'border-[#D8DFE6] bg-white text-[#51606E] hover:bg-[#F7F9FB]'
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Quay phải
                </button>
              </div>
            </div>

            {/* Thanh chỉnh tốc độ RPM kèm ô nhập số trực tiếp */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-[#51606E]">Tốc độ đặt</span>
                <ONhapSo
                  value={nguon_chinh.toc_do_rpm}
                  min={1}
                  max={180}
                  step={1}
                  unit="RPM"
                  on_commit={(v) => on_sua_nguon_dong(nguon_chinh.id, { toc_do_rpm: v })}
                />
              </div>
              <input
                type="range"
                min={2}
                max={90}
                step={1}
                value={Math.min(90, nguon_chinh.toc_do_rpm)}
                onChange={(e) =>
                  on_sua_nguon_dong(nguon_chinh.id, { toc_do_rpm: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>

            {/* Chế độ quay liên tục hoặc lắc qua lại */}
            <div>
              <div className="mb-1.5 text-[11px] text-[#51606E]">Kiểu chuyển động</div>
              <div className="grid grid-cols-2 gap-1 rounded-md bg-[#F2F4F7] p-1">
                <button
                  type="button"
                  onClick={() => on_sua_nguon_dong(nguon_chinh.id, { che_do: 'lien_tuc' })}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    nguon_chinh.che_do === 'lien_tuc'
                      ? 'bg-white text-[#17202A] shadow-xs'
                      : 'text-[#51606E]'
                  }`}
                >
                  Liên tục
                </button>
                <button
                  type="button"
                  onClick={() => on_sua_nguon_dong(nguon_chinh.id, { che_do: 'lac_goc' })}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    nguon_chinh.che_do === 'lac_goc'
                      ? 'bg-white text-[#17202A] shadow-xs'
                      : 'text-[#51606E]'
                  }`}
                >
                  Lắc góc
                </button>
              </div>
            </div>

            {nguon_chinh.che_do === 'lac_goc' && (
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[#51606E]">Biên độ lắc</span>
                  <span className="font-mono text-[#17202A] tabular-nums">
                    ±{nguon_chinh.bien_do_lac_do ?? 45}°
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={150}
                  step={5}
                  value={nguon_chinh.bien_do_lac_do ?? 45}
                  onChange={(e) =>
                    on_sua_nguon_dong(nguon_chinh.id, { bien_do_lac_do: Number(e.target.value) })
                  }
                  className="w-full"
                />
              </div>
            )}
          </section>
        )}

        {/* Thẻ chỉnh sửa Chốt độc lập đang chọn trên 2D hoặc 3D */}
        {chot_chon && (() => {
          const ct_c = du_an.chi_tiet.find((c) => c.id === chot_chon.chi_tiet_id);
          const cong = ct_c?.cong_noi.find((p) => p.id === chot_chon.cong_id);
          if (!ct_c || !cong) return null;
          const pt_tg = dong_hoc.chi_tiet[ct_c.id]?.cong_the_gioi[cong.id];
          return (
            <section className="space-y-2 rounded-md border border-[#0284C7] bg-[#F0F9FF] p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 truncate">
                  <span className="font-semibold text-[#0369A1]">Chốt: </span>
                  <span className="font-mono font-semibold text-[#0C4A6E]">{cong.id}</span>
                  <span className="ml-1 text-[10px] text-[#0284C7]">({ct_c.ten})</span>
                </div>
                {on_chon_chot && (
                  <button
                    type="button"
                    onClick={() => on_chon_chot(null)}
                    className="rounded px-1 text-[#0369A1] hover:bg-[#E0F2FE]"
                    title="Bỏ chọn chốt"
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#0369A1]">
                <span>{cong.ten}</span>
                {pt_tg && (
                  <span className="font-mono tabular-nums">
                    ({pt_tg.x.toFixed(1)}, {pt_tg.y.toFixed(1)})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="block">
                  <span className="text-[10px] text-[#51606E]">rx cục bộ (mm)</span>
                  <ONhapSo
                    value={Number(cong.rx.toFixed(1))}
                    step={0.5}
                    className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                    on_commit={(v) => on_sua_chot?.(ct_c.id, cong.id, { rx: v, doc_lap: true })}
                  />
                </div>
                <div className="block">
                  <span className="text-[10px] text-[#51606E]">ry cục bộ (mm)</span>
                  <ONhapSo
                    value={Number(cong.ry.toFixed(1))}
                    step={0.5}
                    className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                    on_commit={(v) => on_sua_chot?.(ct_c.id, cong.id, { ry: v, doc_lap: true })}
                  />
                </div>
                <div className="block">
                  <span className="text-[10px] text-[#51606E]">Bán kính chốt</span>
                  <ONhapSo
                    value={cong.ban_kinh_chot ?? 4}
                    min={1}
                    max={20}
                    step={0.5}
                    className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                    on_commit={(v) => on_sua_chot?.(ct_c.id, cong.id, { ban_kinh_chot: v })}
                  />
                </div>
                <div className="block">
                  <span className="text-[10px] text-[#51606E]">Góc chốt (°)</span>
                  <ONhapSo
                    value={cong.goc_chot_do ?? 0}
                    min={-180}
                    max={180}
                    step={5}
                    className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                    on_commit={(v) => on_sua_chot?.(ct_c.id, cong.id, { goc_chot_do: v })}
                  />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#0C4A6E]">
                <input
                  type="checkbox"
                  checked={cong.doc_lap === true}
                  onChange={(e) => on_sua_chot?.(ct_c.id, cong.id, { doc_lap: e.target.checked })}
                  className="h-3.5 w-3.5 accent-[#0284C7]"
                />
                <span>Chốt độc lập (giữ nguyên khi đổi L)</span>
              </label>
            </section>
          );
        })()}

        {/* Chỉnh sửa chi tiết đang chọn */}
        {chi_tiet_chon ? (
          <section className="space-y-3 border-b border-[#E6ECF2] pb-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#17202A]">Chi tiết đang chọn</span>
              <button
                type="button"
                onClick={() => on_xoa_chi_tiet(chi_tiet_chon.id)}
                className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-[#C43B29] hover:bg-[#FCECE9]"
              >
                <Trash2 className="h-3 w-3" />
                Xóa
              </button>
            </div>

            <label className="block">
              <span className="text-[11px] text-[#51606E]">Tên hiển thị</span>
              <input
                type="text"
                value={chi_tiet_chon.ten}
                onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, { ten: e.target.value })}
                className="mt-1 w-full rounded border border-[#D8DFE6] px-2.5 py-1.5 text-xs text-[#17202A] focus:border-[#0B63B6] focus:outline-none"
              />
            </label>

            {/* Số liệu động học thời gian thực */}
            {kq_chon && (
              <div className="grid grid-cols-2 gap-2 rounded-md bg-[#F7F9FB] p-2.5 text-[11px]">
                <div>
                  <div className="text-[#7A8794]">Vòng tua thực</div>
                  <div className="font-mono font-semibold text-[#17202A] tabular-nums">
                    {kq_chon.rpm_thuc.toFixed(1)} RPM
                  </div>
                </div>
                <div>
                  <div className="text-[#7A8794]">Góc quay</div>
                  <div className="font-mono font-semibold text-[#17202A] tabular-nums">
                    {((((kq_chon.goc_rad * 180) / Math.PI) % 360) + 360) % 360 > 0
                      ? (((((kq_chon.goc_rad * 180) / Math.PI) % 360) + 360) % 360).toFixed(0)
                      : '0'}
                    °
                  </div>
                </div>
                <div>
                  <div className="text-[#7A8794]">Tỷ số truyền</div>
                  <div className="font-mono font-semibold text-[#17202A] tabular-nums">
                    {kq_chon.ty_so_truyen === 0 ? '—' : kq_chon.ty_so_truyen.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[#7A8794]">Vận tốc trượt</div>
                  <div className="font-mono font-semibold text-[#17202A] tabular-nums">
                    {kq_chon.van_toc_dai_mm_s.toFixed(0)} mm/s
                  </div>
                </div>
              </div>
            )}

            {/* Vật liệu & lớp Z */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[11px] text-[#51606E]">Vật liệu</span>
                <select
                  value={chi_tiet_chon.thong_so.vat_lieu}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, { vat_lieu: e.target.value as VatLieuCoKhi })
                  }
                  className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                >
                  {Object.values(DANH_MUC_VAT_LIEU).map((vl) => (
                    <option key={vl.id} value={vl.id}>
                      {vl.ten}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#51606E]">Lớp cao độ Z</span>
                <select
                  value={chi_tiet_chon.lop_z}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, { lop_z: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                >
                  {[0, 1, 2, 3, 4].map((z) => (
                    <option key={z} value={z}>
                      Lớp {z}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Cụm chỉnh tay tọa độ 2D & cao độ/trục/chốt 3D */}
            {(() => {
              const goc_do = Math.round((chi_tiet_chon.goc_pha_rad * 180) / Math.PI);
              const bu_z = chi_tiet_chon.bu_z_mm ?? 0;
              const do_day = chi_tiet_chon.do_day_mm ?? 8;
              const z_ct = ket_qua_z?.chi_tiet[chi_tiet_chon.id];
              const dai_truc_auto = Math.round(z_ct?.chieu_dai_truc_mm ?? 18);
              const dai_chot_auto = z_ct?.z_dinh_chot_mm !== undefined
                ? Math.max(6, Math.round(z_ct.z_dinh_chot_mm - z_ct.z_day_mm))
                : 18;
              const co_chot_lech_tam = DANH_SACH_CHI_TIET_CO_CHOT_LECH_TAM.has(chi_tiet_chon.loai);

              return (
                <div className="space-y-2.5 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                  <div className="text-[11px] font-semibold text-[#17202A]">Vị trí & Chỉnh tay 3D</div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="block">
                      <span className="text-[10px] text-[#51606E]">X (mm)</span>
                      <ONhapSo
                        value={Number(chi_tiet_chon.vi_tri.x.toFixed(1))}
                        step={0.5}
                        className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                        on_commit={(x) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, {
                            vi_tri: { x, y: chi_tiet_chon.vi_tri.y },
                          })
                        }
                      />
                    </div>
                    <div className="block">
                      <span className="text-[10px] text-[#51606E]">Y (mm)</span>
                      <ONhapSo
                        value={Number(chi_tiet_chon.vi_tri.y.toFixed(1))}
                        step={0.5}
                        className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                        on_commit={(y) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, {
                            vi_tri: { x: chi_tiet_chon.vi_tri.x, y },
                          })
                        }
                      />
                    </div>
                    <div className="block">
                      <span className="text-[10px] text-[#51606E]">Z (mm)</span>
                      <ONhapSo
                        value={Number((chi_tiet_chon.vi_tri_z_mm ?? chi_tiet_chon.lop_z * 16 + 8).toFixed(1))}
                        step={1}
                        className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                        on_commit={(z) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, {
                            vi_tri_z_mm: z,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="block">
                      <span className="text-[10px] text-[#51606E]">Pha 2D (°)</span>
                      <ONhapSo
                        value={goc_do}
                        step={1}
                        className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                        on_commit={(deg) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, {
                            goc_pha_rad: (deg * Math.PI) / 180,
                          })
                        }
                      />
                    </div>
                    <label className="block">
                      <span className="text-[10px] text-[#51606E]">Mặt phẳng lắp</span>
                      <select
                        value={chi_tiet_chon.mat_phang_lap ?? 'XY'}
                        onChange={(e) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, {
                            mat_phang_lap: e.target.value as MatPhangLamViec,
                          })
                        }
                        className="mt-0.5 w-full rounded border border-[#D8DFE6] bg-white px-1.5 py-1 text-[11px] font-medium focus:border-[#0B63B6] focus:outline-none"
                      >
                        <option value="XY">Mặt XY (ngang)</option>
                        <option value="XZ">Mặt XZ (đứng trước)</option>
                        <option value="YZ">Mặt YZ (đứng bên)</option>
                      </select>
                    </label>
                  </div>

                  {/* Chọn trục xoay 3D (Z: trong mặt phẳng, X/Y: nghiêng hoặc lật úp mặt) */}
                  {chi_tiet_chon.loai !== 'truc_tron' && (() => {
                    const gx = Math.round(chi_tiet_chon.xoay_truc_x_do ?? 0);
                    const gy = Math.round(chi_tiet_chon.xoay_truc_y_do ?? (chi_tiet_chon.lat_mat_3d ? 180 : 0));
                    const gz = Math.round(chi_tiet_chon.xoay_truc_z_do ?? (chi_tiet_chon.goc_pha_rad * 180) / Math.PI);
                    const gia_tri_hien_tai =
                      truc_xoay_chon === 'x' ? gx : truc_xoay_chon === 'y' ? gy : gz;
                    const dat_goc_truc = (deg: number) => {
                      const chuan_hoa = ((deg % 360) + 540) % 360 - 180;
                      if (truc_xoay_chon === 'x') {
                        on_sua_chi_tiet(chi_tiet_chon.id, { xoay_truc_x_do: chuan_hoa });
                      } else if (truc_xoay_chon === 'y') {
                        on_sua_chi_tiet(chi_tiet_chon.id, {
                          xoay_truc_y_do: chuan_hoa,
                          lat_mat_3d: false,
                        });
                      } else {
                        on_sua_chi_tiet(chi_tiet_chon.id, {
                          xoay_truc_z_do: chuan_hoa,
                          goc_pha_rad: (deg * Math.PI) / 180,
                        });
                      }
                    };
                    return (
                      <div className="space-y-1.5 rounded border border-[#E6ECF2] bg-white p-2">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-medium text-[#51606E]">Trục xoay 3D</span>
                          <div className="flex rounded border border-[#D8DFE6] bg-[#F7F9FB] p-0.5 text-[10px]">
                            {([
                              ['z', 'Z (mặt)', gz],
                              ['x', 'X (dọc)', gx],
                              ['y', 'Y (ngang)', gy],
                            ] as const).map(([truc, nhan, gt]) => (
                              <button
                                key={truc}
                                type="button"
                                onClick={() => set_truc_xoay_chon(truc)}
                                className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                                  truc_xoay_chon === truc
                                    ? 'bg-[#0B63B6] text-white'
                                    : gt !== 0 && truc !== 'z'
                                    ? 'text-[#B47012]'
                                    : 'text-[#51606E] hover:text-[#17202A]'
                                }`}
                              >
                                {truc.toUpperCase()}
                                {gt !== 0 && truc !== 'z' ? '•' : ''}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-[#7A8794]">
                            {truc_xoay_chon === 'z'
                              ? 'Quay trong mặt phẳng 2D'
                              : truc_xoay_chon === 'x'
                              ? 'Lật trên–dưới quanh trục X'
                              : 'Lật trái–phải quanh trục Y'}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-semibold text-[#17202A] tabular-nums">
                              {gia_tri_hien_tai}°
                            </span>
                            {gia_tri_hien_tai !== 0 && (
                              <button
                                type="button"
                                onClick={() => dat_goc_truc(0)}
                                className="rounded border border-[#D8DFE6] px-1 text-[9px] text-[#51606E] hover:text-[#17202A]"
                              >
                                0°
                              </button>
                            )}
                          </div>
                        </div>

                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={5}
                          value={Math.max(-180, Math.min(180, gia_tri_hien_tai))}
                          onChange={(e) => dat_goc_truc(Number(e.target.value))}
                          className="w-full"
                        />

                        <div className="flex flex-wrap items-center gap-1">
                          {([-90, 45, 90, 180] as const).map((delta) => (
                            <button
                              key={delta}
                              type="button"
                              onClick={() => dat_goc_truc(gia_tri_hien_tai + delta)}
                              className="rounded border border-[#D8DFE6] bg-[#F7F9FB] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#51606E] hover:border-[#0B63B6] hover:text-[#0B63B6]"
                            >
                              {delta > 0 ? `+${delta}°` : `${delta}°`}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {
                                xoay_truc_y_do: gy === 180 ? 0 : 180,
                                lat_mat_3d: false,
                              })
                            }
                            className={`ml-auto flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                              gy !== 0 || gx !== 0
                                ? 'border-[#B47012] bg-[#FDF5E7] text-[#9A5D0A]'
                                : 'border-[#D8DFE6] bg-white text-[#51606E] hover:border-[#B47012] hover:text-[#B47012]'
                            }`}
                            title="Lật nhanh 180° quanh trục Y để ghép 2 chi tiết úp mặt"
                          >
                            <FlipVertical2 className="h-3 w-3" />
                            {gy === 180 ? 'Đang úp' : 'Úp 180°'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  <div>
                    <div className="mb-0.5 flex justify-between text-[11px]">
                      <span className="text-[#51606E]">Độ dày (mm)</span>
                      <span className="font-mono font-semibold tabular-nums">{do_day} mm</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={36}
                      step={1}
                      value={do_day}
                      onChange={(e) =>
                        on_sua_chi_tiet(chi_tiet_chon.id, { do_day_mm: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>

                  {chi_tiet_chon.loai !== 'truc_tron' && (
                    <div>
                      <div className="mb-0.5 flex items-center justify-between text-[11px]">
                        <span className="text-[#51606E]">Bù cao độ Z (mm)</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-semibold tabular-nums">
                            {bu_z > 0 ? `+${bu_z}` : bu_z} mm
                          </span>
                          {bu_z !== 0 && (
                            <button
                              type="button"
                              onClick={() => on_sua_chi_tiet(chi_tiet_chon.id, { bu_z_mm: 0 })}
                              className="rounded border border-[#D8DFE6] bg-white px-1 py-0 text-[10px] text-[#51606E] hover:text-[#17202A]"
                              title="Đưa bù Z về 0"
                            >
                              0
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="range"
                        min={-30}
                        max={60}
                        step={1}
                        value={bu_z}
                        onChange={(e) =>
                          on_sua_chi_tiet(chi_tiet_chon.id, { bu_z_mm: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>
                  )}

                  {chi_tiet_chon.loai === 'truc_tron' && (
                    <div className="space-y-1.5 border-t border-[#E6ECF2] pt-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#51606E]">Chiều dài trục</span>
                        <div className="flex rounded border border-[#D8DFE6] bg-white p-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, { chieu_dai_truc_tay_mm: undefined })
                            }
                            className={`rounded px-1.5 py-0.5 font-medium ${
                              chi_tiet_chon.chieu_dai_truc_tay_mm === undefined
                                ? 'bg-[#E8F2FC] text-[#0B63B6]'
                                : 'text-[#51606E]'
                            }`}
                          >
                            Tự động
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {
                                chieu_dai_truc_tay_mm: chi_tiet_chon.chieu_dai_truc_tay_mm ?? dai_truc_auto,
                              })
                            }
                            className={`rounded px-1.5 py-0.5 font-medium ${
                              chi_tiet_chon.chieu_dai_truc_tay_mm !== undefined
                                ? 'bg-[#E8F2FC] text-[#0B63B6]'
                                : 'text-[#51606E]'
                            }`}
                          >
                            Thủ công
                          </button>
                        </div>
                      </div>
                      {chi_tiet_chon.chieu_dai_truc_tay_mm === undefined ? (
                        <div className="text-[10px] text-[#7A8794]">
                          Đang tự tính: <span className="font-mono font-semibold text-[#17202A]">{dai_truc_auto} mm</span>
                        </div>
                      ) : (
                        <div>
                          <div className="mb-0.5 flex justify-between text-[11px]">
                            <span className="text-[#51606E]">Dài thủ công</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {chi_tiet_chon.chieu_dai_truc_tay_mm} mm
                            </span>
                          </div>
                          <input
                            type="range"
                            min={8}
                            max={120}
                            step={1}
                            value={chi_tiet_chon.chieu_dai_truc_tay_mm}
                            onChange={(e) =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {
                                chieu_dai_truc_tay_mm: Number(e.target.value),
                              })
                            }
                            className="w-full"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {co_chot_lech_tam && (
                    <div className="space-y-1.5 border-t border-[#E6ECF2] pt-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#51606E]">Chiều dài chốt</span>
                        <div className="flex rounded border border-[#D8DFE6] bg-white p-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, { chieu_dai_chot_tay_mm: undefined })
                            }
                            className={`rounded px-1.5 py-0.5 font-medium ${
                              chi_tiet_chon.chieu_dai_chot_tay_mm === undefined
                                ? 'bg-[#E8F2FC] text-[#0B63B6]'
                                : 'text-[#51606E]'
                            }`}
                          >
                            Tự động
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {
                                chieu_dai_chot_tay_mm: chi_tiet_chon.chieu_dai_chot_tay_mm ?? dai_chot_auto,
                              })
                            }
                            className={`rounded px-1.5 py-0.5 font-medium ${
                              chi_tiet_chon.chieu_dai_chot_tay_mm !== undefined
                                ? 'bg-[#E8F2FC] text-[#0B63B6]'
                                : 'text-[#51606E]'
                            }`}
                          >
                            Thủ công
                          </button>
                        </div>
                      </div>
                      {chi_tiet_chon.chieu_dai_chot_tay_mm === undefined ? (
                        <div className="text-[10px] text-[#7A8794]">
                          Đang tự tính: <span className="font-mono font-semibold text-[#17202A]">{dai_chot_auto} mm</span>
                        </div>
                      ) : (
                        <div>
                          <div className="mb-0.5 flex justify-between text-[11px]">
                            <span className="text-[#51606E]">Dài thủ công</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {chi_tiet_chon.chieu_dai_chot_tay_mm} mm
                            </span>
                          </div>
                          <input
                            type="range"
                            min={6}
                            max={80}
                            step={1}
                            value={chi_tiet_chon.chieu_dai_chot_tay_mm}
                            onChange={(e) =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {
                                chieu_dai_chot_tay_mm: Number(e.target.value),
                              })
                            }
                            className="w-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Tham số riêng cho bánh răng trụ & vành răng trong */}
            {(chi_tiet_chon.loai === 'banh_rang_tru' || chi_tiet_chon.loai === 'banh_rang_trong') && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Số răng (Z)</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.so_rang ?? (chi_tiet_chon.loai === 'banh_rang_trong' ? 32 : 18)}
                      min={chi_tiet_chon.loai === 'banh_rang_trong' ? 18 : 6}
                      max={80}
                      step={1}
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_rang: Math.round(v) })}
                    />
                  </div>
                  <input
                    type="range"
                    min={chi_tiet_chon.loai === 'banh_rang_trong' ? 18 : 8}
                    max={chi_tiet_chon.loai === 'banh_rang_trong' ? 60 : 48}
                    step={1}
                    value={Math.min(chi_tiet_chon.loai === 'banh_rang_trong' ? 60 : 48, chi_tiet_chon.thong_so.so_rang ?? (chi_tiet_chon.loai === 'banh_rang_trong' ? 32 : 18))}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_rang: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Mô-đun (m)</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.mo_dun ?? 4}
                      min={1}
                      max={10}
                      step={0.5}
                      unit="mm"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { mo_dun: v })}
                    />
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={7}
                    step={0.5}
                    value={Math.min(7, Math.max(2, chi_tiet_chon.thong_so.mo_dun ?? 4))}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { mo_dun: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                {chi_tiet_chon.loai === 'banh_rang_trong' && (
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[#51606E]">Bề dày vành</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {chi_tiet_chon.thong_so.be_day_vanh ?? 12} mm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={24}
                      step={1}
                      value={chi_tiet_chon.thong_so.be_day_vanh ?? 12}
                      onChange={(e) =>
                        on_sua_chi_tiet(chi_tiet_chon.id, {}, { be_day_vanh: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Tham số riêng cho Thanh răng */}
            {chi_tiet_chon.loai === 'thanh_rang' && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Chiều dài thanh</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.chieu_dai_rang ?? 160} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={280}
                    step={10}
                    value={chi_tiet_chon.thong_so.chieu_dai_rang ?? 160}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai_rang: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Mô-đun (m)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.mo_dun ?? 4} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={7}
                    step={0.5}
                    value={chi_tiet_chon.thong_so.mo_dun ?? 4}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { mo_dun: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Tham số riêng cho Puly & Puly côn bậc */}
            {(chi_tiet_chon.loai === 'puly_tron' || chi_tiet_chon.loai === 'puly_con_bac') && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Đường kính ngoài</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.duong_kinh_puly ?? 74}
                      min={20}
                      max={220}
                      step={1}
                      unit="mm"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { duong_kinh_puly: v })}
                    />
                  </div>
                  <input
                    type="range"
                    min={32}
                    max={130}
                    step={2}
                    value={Math.min(130, Math.max(32, chi_tiet_chon.thong_so.duong_kinh_puly ?? 74))}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { duong_kinh_puly: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                {chi_tiet_chon.loai === 'puly_con_bac' && (
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[#51606E]">Số bậc tốc độ</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {chi_tiet_chon.thong_so.so_bac_puly ?? 3} bậc
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={4}
                      step={1}
                      value={chi_tiet_chon.thong_so.so_bac_puly ?? 3}
                      onChange={(e) =>
                        on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_bac_puly: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Tham số riêng cho Bánh cóc */}
            {chi_tiet_chon.loai === 'banh_coc' && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Số răng cóc</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.so_rang_coc ?? 16}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={30}
                    step={1}
                    value={chi_tiet_chon.thong_so.so_rang_coc ?? 16}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_rang_coc: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Bán kính ngoài</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.ban_kinh_coc ?? 48} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={28}
                    max={85}
                    step={2}
                    value={chi_tiet_chon.thong_so.ban_kinh_coc ?? 48}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { ban_kinh_coc: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Tham số riêng cho Lò xo cơ khí */}
            {chi_tiet_chon.loai === 'lo_xo' && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Chiều dài tự do</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.chieu_dai_lo_xo ?? 76} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={36}
                    max={180}
                    step={4}
                    value={chi_tiet_chon.thong_so.chieu_dai_lo_xo ?? 76}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai_lo_xo: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Số vòng xoắn</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.so_vong_lo_xo ?? 7}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={14}
                    step={1}
                    value={chi_tiet_chon.thong_so.so_vong_lo_xo ?? 7}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_vong_lo_xo: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Tham số riêng cho Đối trọng */}
            {chi_tiet_chon.loai === 'doi_trong' && (
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#51606E]">Bán kính quả nặng</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {chi_tiet_chon.thong_so.ban_kinh_doi_trong ?? 24} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={52}
                  step={2}
                  value={chi_tiet_chon.thong_so.ban_kinh_doi_trong ?? 24}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, { ban_kinh_doi_trong: Number(e.target.value) })
                  }
                  className="w-full"
                />
              </div>
            )}

            {/* Tham số riêng cho Tay quay / Thanh nối */}
            {(chi_tiet_chon.loai === 'tay_quay' || chi_tiet_chon.loai === 'thanh_noi') && (
              <div className="space-y-1.5">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[#51606E]">Chiều dài tâm (L)</span>
                  <ONhapSo
                    value={chi_tiet_chon.thong_so.chieu_dai ?? 100}
                    min={20}
                    max={360}
                    step={1}
                    unit="mm"
                    on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai: v })}
                  />
                </div>
                <input
                  type="range"
                  min={25}
                  max={220}
                  step={1}
                  value={Math.min(220, Math.max(25, chi_tiet_chon.thong_so.chieu_dai ?? 100))}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai: Number(e.target.value) })
                  }
                  className="w-full"
                />
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#51606E]">
                  <input
                    type="checkbox"
                    checked={chi_tiet_chon.tu_cap_nhat_chot_theo_l === true}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, { tu_cap_nhat_chot_theo_l: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#0B63B6]"
                  />
                  <span>Cập nhật chốt theo L (tắt để giữ chốt độc lập)</span>
                </label>
              </div>
            )}

            {/* Tham số riêng cho Ròng rọc cáp */}
            {chi_tiet_chon.loai === 'rong_roc_cap' && (
              <div className="space-y-2 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                <div className="text-[11px] font-semibold text-[#17202A]">Ròng rọc cáp</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    ['co_dinh', 'Cố định'],
                    ['di_dong', 'Di động (Pa-lăng)'],
                  ] as const).map(([kieu, nhan]) => (
                    <button
                      key={kieu}
                      type="button"
                      onClick={() =>
                        on_sua_chi_tiet(chi_tiet_chon.id, {}, { kieu_rong_roc: kieu })
                      }
                      className={`rounded border px-2 py-1 text-[11px] font-medium ${
                        (chi_tiet_chon.thong_so.kieu_rong_roc ?? 'co_dinh') === kieu
                          ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                          : 'border-[#D8DFE6] bg-white text-[#51606E]'
                      }`}
                    >
                      {nhan}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#51606E]">Đường kính rãnh</span>
                  <ONhapSo
                    value={chi_tiet_chon.thong_so.duong_kinh_puly ?? 56}
                    min={24}
                    max={120}
                    step={2}
                    unit="mm"
                    on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { duong_kinh_puly: v })}
                  />
                </div>
              </div>
            )}

            {/* Tham số riêng cho Vật nặng treo */}
            {chi_tiet_chon.loai === 'vat_nang' && (
              <div className="space-y-2 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                <div className="text-[11px] font-semibold text-[#17202A]">Vật nặng treo</div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#51606E]">Khối lượng</span>
                  <ONhapSo
                    value={chi_tiet_chon.thong_so.khoi_luong_kg ?? 10}
                    min={0.5}
                    max={500}
                    step={0.5}
                    unit="kg"
                    on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { khoi_luong_kg: v })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-[#51606E]">Rộng (mm)</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.rong_vat_mm ?? 34}
                      min={18}
                      max={80}
                      step={2}
                      className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { rong_vat_mm: v })}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#51606E]">Cao (mm)</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.cao_vat_mm ?? 36}
                      min={18}
                      max={90}
                      step={2}
                      className="mt-0.5 flex w-full [&>input]:w-full [&>input]:py-1 [&>input]:text-left"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { cao_vat_mm: v })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tham số riêng cho Trục vít – Bánh vít & Vít me (kèm kiểm tra tự hãm thực tế) */}
            {(chi_tiet_chon.loai === 'truc_vit_banh_vit' || chi_tiet_chon.loai === 'vit_me_dai_oc') && (() => {
              const buoc_ren = chi_tiet_chon.thong_so.buoc_ren_mm ?? 10;
              const so_dau_moi = chi_tiet_chon.thong_so.so_dau_moi ?? 1;
              const d_vit =
                chi_tiet_chon.loai === 'truc_vit_banh_vit'
                  ? Math.max(16, (chi_tiet_chon.thong_so.mo_dun ?? 3.5) * 9.7)
                  : Math.max(10, chi_tiet_chon.thong_so.duong_kinh ?? 16);
              const gamma_do = (Math.atan((so_dau_moi * buoc_ren) / (Math.PI * d_vit)) * 180) / Math.PI;
              const tu_ham = gamma_do <= 6.0;
              return (
                <div className="space-y-2 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#17202A]">Thông số ren</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        tu_ham ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#EBF7F2] text-[#1D7A56]'
                      }`}
                    >
                      γ={gamma_do.toFixed(1)}° · {tu_ham ? 'Tự hãm' : 'Không tự hãm'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Bước ren</span>
                    <ONhapSo
                      value={buoc_ren}
                      min={2}
                      max={40}
                      step={0.5}
                      unit="mm"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { buoc_ren_mm: v })}
                    />
                  </div>
                  {chi_tiet_chon.loai === 'truc_vit_banh_vit' && (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#51606E]">Số đầu mối</span>
                        <ONhapSo
                          value={so_dau_moi}
                          min={1}
                          max={6}
                          step={1}
                          on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_dau_moi: Math.round(v) })}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#51606E]">Số răng bánh vít</span>
                        <ONhapSo
                          value={chi_tiet_chon.thong_so.so_rang ?? 20}
                          min={10}
                          max={60}
                          step={1}
                          on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_rang: Math.round(v) })}
                        />
                      </div>
                    </>
                  )}
                </div>
              );
            })()}

            {/* Tham số riêng cho Con trượt & Đầu công tác */}
            {chi_tiet_chon.loai === 'con_truot' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#51606E]">Hướng trượt trục</span>
                  <div className="flex rounded border border-[#D8DFE6] bg-[#F7F9FB] p-0.5 text-[10px]">
                    {(['X', 'Y', 'Z'] as TrucChuyenDong[]).map((truc) => (
                      <button
                        key={truc}
                        type="button"
                        onClick={() =>
                          on_sua_chi_tiet(
                            chi_tiet_chon.id,
                            {},
                            {
                              huong_truot_truc: truc,
                              ...(truc === 'X' ? { goc_ranh_do: 0 } : truc === 'Y' ? { goc_ranh_do: 90 } : {}),
                            },
                          )
                        }
                        className={`rounded px-2 py-0.5 font-semibold ${
                          (chi_tiet_chon.thong_so.huong_truot_truc ?? 'X') === truc
                            ? 'bg-[#0B63B6] text-white'
                            : 'text-[#51606E] hover:text-[#17202A]'
                        }`}
                      >
                        {truc}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Góc nghiêng rãnh</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.goc_ranh_do ?? 0}
                      min={-180}
                      max={180}
                      step={1}
                      unit="°"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { goc_ranh_do: v })}
                    />
                  </div>
                  <input
                    type="range"
                    min={-90}
                    max={90}
                    step={5}
                    value={Math.min(90, Math.max(-90, chi_tiet_chon.thong_so.goc_ranh_do ?? 0))}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { goc_ranh_do: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#51606E]">Chiều dài rãnh</span>
                    <ONhapSo
                      value={chi_tiet_chon.thong_so.chieu_dai_ranh ?? 180}
                      min={40}
                      max={400}
                      step={5}
                      unit="mm"
                      on_commit={(v) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai_ranh: v })}
                    />
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={260}
                    step={5}
                    value={Math.min(260, Math.max(80, chi_tiet_chon.thong_so.chieu_dai_ranh ?? 180))}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai_ranh: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                {/* Đầu công tác (phụ kiện gắn vào đầu trượt) */}
                <div className="space-y-2 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                  <div className="text-[11px] font-semibold text-[#17202A]">Đầu công tác (Phụ kiện)</div>
                  <select
                    value={chi_tiet_chon.thong_so.dau_cong_tac ?? 'khong'}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { dau_cong_tac: e.target.value as DauCongTacTruot })
                    }
                    className="w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                  >
                    <option value="khong">Mặc định (không gắn)</option>
                    <option value="luoi_cua">Lưỡi cưa thẳng (cưa kiếm / lọng)</option>
                    <option value="dau_bua">Đầu búa / chày dập</option>
                    <option value="kim_khau">Kim khâu / mũi khoan</option>
                    <option value="thanh_day">Thanh đẩy / piston</option>
                  </select>
                  {(chi_tiet_chon.thong_so.dau_cong_tac ?? 'khong') !== 'khong' && (
                    <>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            [-1, 'Hướng trái'],
                            [1, 'Hướng phải'],
                          ] as const
                        ).map(([huong, nhan]) => (
                          <button
                            key={huong}
                            type="button"
                            onClick={() =>
                              on_sua_chi_tiet(chi_tiet_chon.id, {}, { huong_dau_cong_tac: huong })
                            }
                            className={`rounded border px-2 py-1 text-[11px] font-medium ${
                              (chi_tiet_chon.thong_so.huong_dau_cong_tac ?? 1) === huong
                                ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                                : 'border-[#D8DFE6] bg-white text-[#51606E]'
                            }`}
                          >
                            {nhan}
                          </button>
                        ))}
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-[11px]">
                          <span className="text-[#51606E]">Chiều dài phụ kiện</span>
                          <span className="font-mono font-semibold tabular-nums">
                            {chi_tiet_chon.thong_so.chieu_dai_dau_cong_tac ?? 64} mm
                          </span>
                        </div>
                        <input
                          type="range"
                          min={34}
                          max={120}
                          step={2}
                          value={chi_tiet_chon.thong_so.chieu_dai_dau_cong_tac ?? 64}
                          onChange={(e) =>
                            on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai_dau_cong_tac: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Tham số riêng cho Đĩa cam */}
            {chi_tiet_chon.loai === 'dia_cam' && (
              <div className="space-y-2.5">
                <label className="block">
                  <span className="text-[11px] text-[#51606E]">Biên dạng cam</span>
                  <select
                    value={chi_tiet_chon.thong_so.bien_dang_cam ?? 'lech_tam'}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { bien_dang_cam: e.target.value as BienDangCam })
                    }
                    className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                  >
                    {(Object.keys(TEN_BIEN_DANG_CAM) as BienDangCam[]).map((k) => (
                      <option key={k} value={k}>
                        {TEN_BIEN_DANG_CAM[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Biên độ nâng</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {chi_tiet_chon.thong_so.bien_do_nang ?? 20} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={40}
                    step={1}
                    value={chi_tiet_chon.thong_so.bien_do_nang ?? 20}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { bien_do_nang: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Tham số riêng cho Cần đẩy cam */}
            {chi_tiet_chon.loai === 'can_day_cam' && (
              <label className="block">
                <span className="text-[11px] text-[#51606E]">Đầu tiếp xúc</span>
                <select
                  value={chi_tiet_chon.thong_so.kieu_dau_tiep_xuc ?? 'con_lan'}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, {
                      kieu_dau_tiep_xuc: e.target.value as 'con_lan' | 'de_phang' | 'mui_nhon',
                    })
                  }
                  className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                >
                  <option value="con_lan">Con lăn</option>
                  <option value="de_phang">Đế phẳng</option>
                  <option value="mui_nhon">Mũi nhọn</option>
                </select>
              </label>
            )}

            {/* Tham số riêng cho Geneva */}
            {chi_tiet_chon.loai === 'co_cau_geneva' && (
              <div className="space-y-2">
                <label className="block">
                  <span className="text-[11px] text-[#51606E]">Vai trò</span>
                  <select
                    value={chi_tiet_chon.thong_so.vai_tro_geneva ?? 'dia_chu_thap'}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, {
                        vai_tro_geneva: e.target.value as 'banh_chu_dong' | 'dia_chu_thap',
                      })
                    }
                    className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                  >
                    <option value="dia_chu_thap">Đĩa chữ thập bị động</option>
                    <option value="banh_chu_dong">Đĩa chốt gạt chủ động</option>
                  </select>
                </label>
                {chi_tiet_chon.thong_so.vai_tro_geneva !== 'banh_chu_dong' && (
                  <label className="block">
                    <span className="text-[11px] text-[#51606E]">Số rãnh chia</span>
                    <select
                      value={chi_tiet_chon.thong_so.so_ranh_geneva ?? 4}
                      onChange={(e) =>
                        on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_ranh_geneva: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                    >
                      {[4, 5, 6, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} rãnh ({Math.round(360 / n)}°/bước)
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}

            {/* Tham số cho Đòn bẩy đa chốt */}
            {chi_tiet_chon.loai === 'don_bay' && (
              <div className="space-y-2.5">
                <label className="block">
                  <span className="text-[11px] text-[#51606E]">Kiểu đòn bẩy</span>
                  <select
                    value={chi_tiet_chon.thong_so.kieu_don_bay ?? 'chu_l'}
                    onChange={(e) =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {}, { kieu_don_bay: e.target.value as KieuDonBay })
                    }
                    className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                  >
                    <option value="thang">Chữ I (thẳng)</option>
                    <option value="chu_l">Chữ L (bẻ góc 90°)</option>
                    <option value="chu_t">Chữ T (3 nhánh)</option>
                  </select>
                </label>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Chiều dài chính</span>
                    <span className="font-mono font-semibold tabular-nums">{chi_tiet_chon.thong_so.chieu_dai ?? 100} mm</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={180}
                    step={5}
                    value={chi_tiet_chon.thong_so.chieu_dai ?? 100}
                    onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { chieu_dai: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Tham số cho Bánh răng khuyết / elip */}
            {chi_tiet_chon.loai === 'banh_rang_khuyet' && (
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#51606E]">Góc cung có răng</span>
                  <span className="font-mono font-semibold tabular-nums">{chi_tiet_chon.thong_so.goc_cung_rang_do ?? 140}°</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={270}
                  step={10}
                  value={chi_tiet_chon.thong_so.goc_cung_rang_do ?? 140}
                  onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { goc_cung_rang_do: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}
            {chi_tiet_chon.loai === 'banh_rang_ellip' && (
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#51606E]">Độ dẹt elip</span>
                  <span className="font-mono font-semibold tabular-nums">{(chi_tiet_chon.thong_so.ti_le_elip ?? 1.38).toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.1}
                  max={1.8}
                  step={0.04}
                  value={chi_tiet_chon.thong_so.ti_le_elip ?? 1.38}
                  onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { ti_le_elip: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}

            {/* Tham số cho Bộ hành tinh */}
            {chi_tiet_chon.loai === 'bo_hanh_tinh' && (
              <div className="space-y-2.5">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Răng mặt trời</span>
                    <span className="font-mono font-semibold tabular-nums">{chi_tiet_chon.thong_so.so_rang_mat_troi ?? 12}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={24}
                    step={1}
                    value={chi_tiet_chon.thong_so.so_rang_mat_troi ?? 12}
                    onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_rang_mat_troi: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#51606E]">Số bánh hành tinh</span>
                    <span className="font-mono font-semibold tabular-nums">{chi_tiet_chon.thong_so.so_hanh_tinh ?? 3}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={4}
                    step={1}
                    value={chi_tiet_chon.thong_so.so_hanh_tinh ?? 3}
                    onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_hanh_tinh: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Chế độ cho Chốt hãm cóc */}
            {chi_tiet_chon.loai === 'chot_ham_coc' && (
              <label className="block">
                <span className="text-[11px] text-[#51606E]">Chế độ hãm cóc</span>
                <select
                  value={chi_tiet_chon.thong_so.che_do_ham_coc ?? 'mot_chieu'}
                  onChange={(e) =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, {
                      che_do_ham_coc: e.target.value as 'mot_chieu' | 'dao_chieu' | 'mo_khoa',
                    })
                  }
                  className="mt-1 w-full rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-xs focus:border-[#0B63B6] focus:outline-none"
                >
                  <option value="mot_chieu">Khóa một chiều</option>
                  <option value="dao_chieu">Đảo chiều khóa</option>
                  <option value="mo_khoa">Nhả tự do</option>
                </select>
              </label>
            )}

            {/* Điều khiển số vấu & đặt so le cho Ly hợp vấu */}
            {chi_tiet_chon.loai === 'ly_hop_voc' && (() => {
              const so_vau = Math.max(2, Math.min(6, chi_tiet_chon.thong_so.so_vau ?? 4));
              const goc_so_le = 180 / so_vau;
              return (
                <div className="space-y-2 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[#51606E]">Số vấu</span>
                      <span className="font-mono font-semibold tabular-nums">{so_vau}</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={6}
                      step={1}
                      value={so_vau}
                      onChange={(e) =>
                        on_sua_chi_tiet(chi_tiet_chon.id, {}, { so_vau: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      on_sua_chi_tiet(chi_tiet_chon.id, {
                        goc_pha_rad: chi_tiet_chon.goc_pha_rad + (goc_so_le * Math.PI) / 180,
                      })
                    }
                    className="w-full rounded border border-[#D8DFE6] bg-white px-2 py-1 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6]"
                  >
                    Xoay so le nửa bước (+{goc_so_le.toFixed(0)}°)
                  </button>
                  <div className="text-[10px] leading-snug text-[#51606E]">
                    Ghép 2 ly hợp vấu: bật <b>Lật mặt</b> ở nửa trên, chỉnh bù Z tiến sát và xoay so le +{goc_so_le.toFixed(0)}° để các vấu cài vào nhau.
                  </div>
                </div>
              );
            })()}

            {/* Nút đóng/ngắt cho Ly hợp vấu và Phanh guốc */}
            {(chi_tiet_chon.loai === 'ly_hop_voc' || chi_tiet_chon.loai === 'phanh_dai_guoc') && (() => {
              const dang_bat =
                chi_tiet_chon.loai === 'ly_hop_voc'
                  ? chi_tiet_chon.thong_so.dang_dong_khop !== false
                  : chi_tiet_chon.thong_so.dang_dong_khop === true;
              return (
                <button
                  type="button"
                  onClick={() =>
                    on_sua_chi_tiet(chi_tiet_chon.id, {}, { dang_dong_khop: !dang_bat })
                  }
                  className={`w-full rounded-md border px-3 py-1.5 text-xs font-medium ${
                    chi_tiet_chon.loai === 'phanh_dai_guoc' && dang_bat
                      ? 'border-[#C43B29] bg-[#FCECE9] text-[#9C2B1C]'
                      : chi_tiet_chon.loai === 'ly_hop_voc' && dang_bat
                      ? 'border-[#1D7A56] bg-[#EBF7F2] text-[#1D7A56]'
                      : 'border-[#D8DFE6] bg-[#F7F9FB] text-[#17202A]'
                  }`}
                >
                  {chi_tiet_chon.loai === 'phanh_dai_guoc'
                    ? dang_bat
                      ? 'Đang hãm phanh (bấm để nhả)'
                      : 'Đang nhả phanh (bấm để hãm)'
                    : dang_bat
                    ? 'Đang đóng khớp (bấm để ngắt)'
                    : 'Đang ngắt khớp (bấm để đóng)'}
                </button>
              );
            })()}

            {/* Góc lệch cho Khớp các-đăng */}
            {chi_tiet_chon.loai === 'khop_cac_dang' && (
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#51606E]">Góc lệch trục (α)</span>
                  <span className="font-mono font-semibold tabular-nums">{chi_tiet_chon.thong_so.goc_lech_do ?? 25}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={45}
                  step={5}
                  value={chi_tiet_chon.thong_so.goc_lech_do ?? 25}
                  onChange={(e) => on_sua_chi_tiet(chi_tiet_chon.id, {}, { goc_lech_do: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}

            {/* Khóa khớp chung chốt & Tách lớp Z cho các thanh dùng chung 1 chốt */}
            {(on_khoa_chot || on_tach_lop_chot) &&
              chi_tiet_chon.loai !== 'truc_tron' &&
              (() => {
                const cac_nhom = Array.from(nhom_chot_chung.values()).filter(
                  (n) =>
                    n.chi_tiet_id === chi_tiet_chon.id ||
                    n.chi_tiet_lien_ket.includes(chi_tiet_chon.id),
                );
                const co_nhieu_thanh = cac_nhom.some((n) => n.chi_tiet_lien_ket.length >= 2);
                const da_khoa_chot = cac_nhom.some((n) => n.da_khoa);
                return (
                  <div className="space-y-1.5 rounded-md border border-[#E6ECF2] bg-[#F7F9FB] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#17202A]">Khóa khớp chung chốt</span>
                      {da_khoa_chot && (
                        <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-semibold text-[#92400E]">
                          Đã khóa
                        </span>
                      )}
                    </div>
                    {cac_nhom.length > 0 && (
                      <div className="text-[10px] leading-snug text-[#51606E]">
                        {cac_nhom.map((n) => (
                          <div key={n.ref}>
                            Chốt <span className="font-mono font-medium">{n.cong_id}</span> trên{' '}
                            <span className="font-medium text-[#17202A]">{ten_ct(n.ref)}</span>:{' '}
                            {n.chi_tiet_lien_ket.length} thanh nối
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-1.5">
                      {on_khoa_chot && (
                        <button
                          type="button"
                          onClick={() => on_khoa_chot(chi_tiet_chon.id)}
                          className={`flex flex-1 items-center justify-center gap-1 rounded border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                            da_khoa_chot
                              ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6] hover:bg-[#DCEAF9]'
                          }`}
                        >
                          <Lock className="h-3 w-3" />
                          {da_khoa_chot ? 'Gộp & khóa lại' : 'Khóa chốt'}
                        </button>
                      )}
                      {on_tach_lop_chot && co_nhieu_thanh && (
                        <button
                          type="button"
                          onClick={() => on_tach_lop_chot(chi_tiet_chon.id)}
                          className="flex items-center justify-center gap-1 rounded border border-[#D8DFE6] bg-white px-2 py-1.5 text-[11px] font-medium text-[#17202A] hover:border-[#0B63B6] hover:text-[#0B63B6]"
                          title="Tự động xếp các thanh chung chốt sang các lớp Z riêng biệt để không đè mặt trong 3D"
                        >
                          <Layers className="h-3 w-3" />
                          Tách Z
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

            {/* Gắn làm đầu vào quay chính */}
            {!DANH_SACH_CHI_TIET_KHONG_QUAY_DAU_VAO.has(chi_tiet_chon.loai) && (
              <button
                type="button"
                onClick={() => on_dat_lam_nguon_dong(chi_tiet_chon.id)}
                className="w-full rounded-md border border-[#D8DFE6] bg-[#F7F9FB] px-3 py-1.5 text-xs font-medium text-[#17202A] transition-colors hover:border-[#0B63B6] hover:text-[#0B63B6]"
              >
                Đặt làm trục quay đầu vào
              </button>
            )}
          </section>
        ) : rang_buoc_chon ? (
          <section className="space-y-3 border-b border-[#E6ECF2] pb-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#17202A]">
                {TEN_LOAI_RB[rang_buoc_chon.loai]}
              </span>
              <button
                type="button"
                onClick={() => on_xoa_rang_buoc(rang_buoc_chon.id)}
                className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-[#C43B29] hover:bg-[#FCECE9]"
              >
                <Trash2 className="h-3 w-3" />
                Gỡ bỏ
              </button>
            </div>
            <p className="text-[11px] text-[#51606E]">
              {ten_ct(rang_buoc_chon.a)} ↔ {ten_ct(rang_buoc_chon.b)}
            </p>
            {/* Trạng thái khóa truyền động rõ ràng: Mở / Đã khóa / Khóa chung chốt */}
            <button
              type="button"
              onClick={() =>
                on_sua_rang_buoc(rang_buoc_chon.id, { da_khoa: rang_buoc_chon.da_khoa === false })
              }
              className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                rang_buoc_chon.da_khoa === false
                  ? 'border-[#D8DFE6] bg-[#F7F9FB] text-[#51606E] hover:border-[#0B63B6] hover:text-[#0B63B6]'
                  : 'border-[#1D7A56] bg-[#EBF7F2] text-[#1D7A56]'
              }`}
            >
              {rang_buoc_chon.da_khoa === false ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              {rang_buoc_chon.da_khoa === false
                ? 'Đang Mở (không truyền động) — bấm để khóa'
                : 'Đã khóa truyền động (bấm để mở)'}
            </button>
            {rang_buoc_chon.loai === 'day_dai' && (
              <div className="grid grid-cols-2 gap-1.5">
                {(['thang', 'cheo'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => on_sua_rang_buoc(rang_buoc_chon.id, { kieu_day_dai: k })}
                    className={`rounded-md border px-2 py-1.5 text-xs font-medium ${
                      (rang_buoc_chon.kieu_day_dai ?? 'thang') === k
                        ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                        : 'border-[#D8DFE6] bg-white text-[#51606E]'
                    }`}
                  >
                    {k === 'thang' ? 'Mắc thẳng' : 'Mắc chéo'}
                  </button>
                ))}
              </div>
            )}
            {rang_buoc_chon.loai === 'an_khop_rang' && (
              <div className="grid grid-cols-2 gap-1.5">
                {(['ngoai', 'trong'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => on_sua_rang_buoc(rang_buoc_chon.id, { kieu_an_khop: k })}
                    className={`rounded-md border px-2 py-1.5 text-xs font-medium ${
                      (rang_buoc_chon.kieu_an_khop ?? 'ngoai') === k
                        ? 'border-[#0B63B6] bg-[#E8F2FC] text-[#0B63B6]'
                        : 'border-[#D8DFE6] bg-white text-[#51606E]'
                    }`}
                  >
                    {k === 'ngoai' ? 'Ăn khớp ngoài' : 'Ăn khớp trong'}
                  </button>
                ))}
              </div>
            )}
            {rang_buoc_chon.loai === 'khop_chot' && (
              <button
                type="button"
                onClick={() =>
                  on_sua_rang_buoc(rang_buoc_chon.id, {
                    khoa_chot: !rang_buoc_chon.khoa_chot,
                    da_khoa: true,
                  })
                }
                className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  rang_buoc_chon.khoa_chot
                    ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                    : 'border-[#D8DFE6] bg-white text-[#51606E] hover:border-[#0B63B6] hover:text-[#0B63B6]'
                }`}
              >
                {rang_buoc_chon.khoa_chot ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {rang_buoc_chon.khoa_chot ? 'Đã khóa chốt chung (bấm để bỏ gộp)' : 'Gộp & khóa chốt chung'}
              </button>
            )}
          </section>
        ) : (
          <section className="rounded-md bg-[#F7F9FB] p-3 text-xs leading-relaxed text-[#51606E]">
            {du_an.ghi_chu_goi_y ??
              'Chạm vào chi tiết hoặc dây đai trên bản vẽ 2D để chỉnh thông số và vật liệu.'}
          </section>
        )}

        {/* Danh sách các mối nối hiện có kèm trạng thái Khóa rõ ràng */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#17202A]">
              Mối nối ({du_an.rang_buoc.length})
            </h3>
          </div>
          {du_an.rang_buoc.length === 0 ? (
            <p className="text-[11px] text-[#7A8794]">
              Chưa có mối nối nào. Hãy dùng các nút công cụ phía trên bản vẽ 2D để nối thanh, đi dây đai hoặc ăn khớp răng.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {du_an.rang_buoc.map((rb) => {
                const loi = dong_hoc.rang_buoc_loi[rb.id];
                const da_khoa = rb.da_khoa !== false;
                const nhom_chung =
                  nhom_chot_chung.get(rb.a) ?? nhom_chot_chung.get(rb.b) ?? null;
                const la_chung_chot =
                  da_khoa &&
                  rb.loai === 'khop_chot' &&
                  Boolean(rb.khoa_chot || (nhom_chung && nhom_chung.chi_tiet_lien_ket.length >= 2));
                const so_thanh_chung = nhom_chung?.chi_tiet_lien_ket.length ?? 0;

                return (
                  <li
                    key={rb.id}
                    className={`rounded border px-2 py-1.5 text-[11px] ${
                      loi
                        ? 'border-[#F0B8B0] bg-[#FCECE9] text-[#9C2B1C]'
                        : !da_khoa
                        ? 'border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                        : 'border-[#E6ECF2] bg-white text-[#51606E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold text-[#17202A]">{TEN_LOAI_RB[rb.loai]}:</span>{' '}
                        {ten_ct(rb.a)} ↔ {ten_ct(rb.b)}
                      </span>
                      <button
                        type="button"
                        onClick={() => on_xoa_rang_buoc(rb.id)}
                        className="shrink-0 text-[#7A8794] hover:text-[#C43B29]"
                        title="Gỡ mối nối"
                      >
                        ×
                      </button>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => on_sua_rang_buoc(rb.id, { da_khoa: !da_khoa })}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                          !da_khoa
                            ? 'bg-[#E2E8F0] text-[#475569] hover:bg-[#CBD5E1]'
                            : la_chung_chot
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#EBF7F2] text-[#1D7A56]'
                        }`}
                        title="Bấm để chuyển trạng thái Mở / Đã khóa truyền động"
                      >
                        {da_khoa ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
                        {!da_khoa
                          ? 'Mở'
                          : la_chung_chot
                          ? `Khóa chung chốt${so_thanh_chung >= 2 ? ` (${so_thanh_chung})` : ''}`
                          : 'Đã khóa'}
                      </button>
                      {loi && <span className="truncate text-[10px] font-medium text-[#C43B29]">Kẹt</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Hệ thống Dây thừng / Cáp & Pa-lăng */}
        <section className="border-t border-[#E6ECF2] pt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#17202A]">
              Dây thừng / Cáp ({(du_an.day_thung ?? []).length})
            </h3>
            {on_them_day_thung && (
              <button
                type="button"
                onClick={on_them_day_thung}
                className="rounded border border-[#0B63B6] bg-[#E8F2FC] px-2 py-0.5 text-[10px] font-medium text-[#0B63B6] hover:bg-[#DCEAF9]"
              >
                + Thêm dây
              </button>
            )}
          </div>
          {(du_an.day_thung ?? []).length === 0 ? (
            <p className="text-[11px] text-[#7A8794]">
              Chưa có dây cáp. Thêm ròng rọc cố định / di động và vật nặng rồi bấm "+ Thêm dây" để lắp pa-lăng thực.
            </p>
          ) : (
            <ul className="space-y-2">
              {(du_an.day_thung ?? []).map((day) => {
                const kq_day = dong_hoc.day_thung?.[day.id];
                const da_khoa = day.da_khoa !== false;
                return (
                  <li
                    key={day.id}
                    className={`space-y-1.5 rounded border p-2 text-[11px] ${
                      kq_day?.bi_loi
                        ? 'border-[#F0B8B0] bg-[#FCECE9] text-[#9C2B1C]'
                        : !da_khoa
                        ? 'border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                        : 'border-[#E6ECF2] bg-white text-[#51606E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <input
                        type="text"
                        value={day.ten}
                        onChange={(e) => on_sua_day_thung?.(day.id, { ten: e.target.value })}
                        className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 font-semibold text-[#17202A] hover:border-[#D8DFE6] focus:border-[#0B63B6] focus:bg-white focus:outline-none"
                      />
                      {on_xoa_day_thung && (
                        <button
                          type="button"
                          onClick={() => on_xoa_day_thung(day.id)}
                          className="shrink-0 text-[#7A8794] hover:text-[#C43B29]"
                          title="Xóa dây"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px]">Dài dây:</span>
                      <ONhapSo
                        value={day.chieu_dai_mm}
                        min={40}
                        max={2000}
                        step={5}
                        unit="mm"
                        on_commit={(v) => on_sua_day_thung?.(day.id, { chieu_dai_mm: v })}
                      />
                      <button
                        type="button"
                        onClick={() => on_sua_day_thung?.(day.id, { da_khoa: !da_khoa })}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          da_khoa
                            ? 'bg-[#EBF7F2] text-[#1D7A56]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {da_khoa ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
                        {da_khoa ? 'Đã khóa' : 'Mở'}
                      </button>
                    </div>

                    {kq_day && (
                      <div className="text-[10px] leading-snug">
                        {kq_day.bi_loi ? (
                          <span className="font-medium text-[#C43B29]">{kq_day.ly_do}</span>
                        ) : (
                          <span>
                            Thực: <b className="font-mono">{kq_day.chieu_dai_thuc_mm.toFixed(0)}</b> mm ·{' '}
                            {kq_day.cang_day ? (
                              <span className="font-medium text-[#1D7A56]">
                                Căng ({kq_day.luc_cang_n.toFixed(0)} N)
                              </span>
                            ) : (
                              <span className="font-medium text-[#B45309]">
                                Chùng {kq_day.do_chung_mm.toFixed(0)} mm
                              </span>
                            )}{' '}
                            · {kq_day.ty_so_loi_luc}:1
                          </span>
                        )}
                      </div>
                    )}

                    {/* Chuỗi điểm đi dây */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {day.cac_diem.map((pt, idx) => (
                        <span
                          key={`${pt}_${idx}`}
                          className="inline-flex items-center gap-0.5 rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[10px] text-[#17202A]"
                        >
                          {pt}
                          <button
                            type="button"
                            onClick={() =>
                              on_sua_day_thung?.(day.id, {
                                cac_diem: day.cac_diem.filter((_, i) => i !== idx),
                              })
                            }
                            className="ml-0.5 text-[#7A8794] hover:text-[#C43B29]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        on_sua_day_thung?.(day.id, {
                          cac_diem: [...day.cac_diem, val],
                        });
                        e.target.value = '';
                      }}
                      className="w-full rounded border border-[#D8DFE6] bg-white px-1.5 py-1 text-[10px] text-[#51606E] focus:border-[#0B63B6] focus:outline-none"
                    >
                      <option value="">+ Thêm điểm neo / ròng rọc...</option>
                      {du_an.chi_tiet.flatMap((ct) =>
                        ct.cong_noi.map((c) => (
                          <option key={`${ct.id}.${c.id}`} value={`${ct.id}.${c.id}`}>
                            {ct.ten} ({ct.id}.{c.id})
                          </option>
                        )),
                      )}
                    </select>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
};
