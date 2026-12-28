import React, { useEffect, useState } from 'react';
import { Grid2X2, Grid3X3, Layers, List, RotateCw, Trash2, X } from 'lucide-react';
import { DANH_MUC_CHI_TIET, type LoaiChiTiet } from '../cokhi/kieu_du_lieu';
import { DANH_SACH_BAI_MAU } from '../cokhi/bai_mau';
import { BieuTuongBaiMau, BieuTuongChiTiet } from './BieuTuongChiTiet';

type SoCotLuoi = 1 | 2 | 3;

const KHOA_COT = 'co_hoc_vn_so_cot_thu_vien';

interface Props {
  on_them_chi_tiet: (loai: LoaiChiTiet) => void;
  on_nap_bai_mau: (id: string) => void;
  on_xoa_sach: () => void;
  on_dong?: () => void;
  bai_mau_dang_mo: string | null;
}

export const BangThuVien: React.FC<Props> = ({
  on_them_chi_tiet,
  on_nap_bai_mau,
  on_xoa_sach,
  on_dong,
  bai_mau_dang_mo,
}) => {
  const [tab, set_tab] = useState<'chi_tiet' | 'bai_mau'>('chi_tiet');
  const [nhom_mau, set_nhom_mau] = useState<string>('Tất cả');
  const [so_cot, set_so_cot] = useState<SoCotLuoi>(() => {
    try {
      const saved = Number(localStorage.getItem(KHOA_COT));
      if (saved === 1 || saved === 2 || saved === 3) return saved;
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }
    return 2;
  });

  useEffect(() => {
    try {
      localStorage.setItem(KHOA_COT, String(so_cot));
    } catch {
      // Bỏ qua
    }
  }, [so_cot]);

  const cac_nhom = Array.from(new Set(DANH_MUC_CHI_TIET.map((m) => m.nhom)));

  const lop_luoi =
    so_cot === 1
      ? 'grid-cols-1 gap-1.5'
      : so_cot === 2
      ? 'grid-cols-2 gap-2'
      : 'grid-cols-3 gap-1.5';

  return (
    <aside className="flex h-full w-full lg:w-[276px] shrink-0 flex-col border-r border-[#D8DFE6] bg-white">
      {/* Thanh tiêu đề nhỏ gọn + nút đóng */}
      <div className="flex items-center gap-2 border-b border-[#D8DFE6] px-2.5 py-2">
        <div className="grid flex-1 grid-cols-2 gap-1 rounded-md bg-[#F2F4F7] p-1">
          <button
            type="button"
            onClick={() => set_tab('chi_tiet')}
            className={`rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'chi_tiet'
                ? 'bg-white text-[#17202A] shadow-xs'
                : 'text-[#51606E] hover:text-[#17202A]'
            }`}
          >
            Linh kiện ({DANH_MUC_CHI_TIET.length})
          </button>
          <button
            type="button"
            onClick={() => set_tab('bai_mau')}
            className={`rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'bai_mau'
                ? 'bg-white text-[#17202A] shadow-xs'
                : 'text-[#51606E] hover:text-[#17202A]'
            }`}
          >
            Bài mẫu ({DANH_SACH_BAI_MAU.length})
          </button>
        </div>
        {on_dong && (
          <button
            type="button"
            onClick={on_dong}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#51606E] transition-colors hover:bg-[#F2F4F7] hover:text-[#17202A]"
            aria-label="Đóng thư viện"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {tab === 'chi_tiet' ? (
        <>
          {/* Thanh tùy chỉnh bố cục lưới 1 / 2 / 3 cột */}
          <div className="flex items-center justify-between border-b border-[#E6ECF2] bg-[#F8FAFC] px-3 py-1.5">
            <span className="text-[11px] font-medium text-[#51606E]">Bố cục hiển thị</span>
            <div className="flex items-center gap-0.5 rounded-md border border-[#D8DFE6] bg-white p-0.5">
              {(
                [
                  [1, List, '1 cột'],
                  [2, Grid2X2, '2 cột'],
                  [3, Grid3X3, '3 cột'],
                ] as const
              ).map(([cot, Icon, nhan]) => (
                <button
                  key={cot}
                  type="button"
                  onClick={() => set_so_cot(cot)}
                  title={nhan}
                  className={`flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium transition-colors ${
                    so_cot === cot
                      ? 'bg-[#E8F2FC] text-[#0B63B6]'
                      : 'text-[#51606E] hover:text-[#17202A]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{cot}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
            <div className="space-y-3.5">
              {cac_nhom.map((nhom) => (
                <div key={nhom}>
                  <h3 className="mb-1.5 px-0.5 text-[11px] font-semibold text-[#51606E]">
                    {nhom}
                  </h3>
                  <div className={`grid ${lop_luoi}`}>
                    {DANH_MUC_CHI_TIET.filter((m) => m.nhom === nhom).map((muc) =>
                      so_cot === 1 ? (
                        <button
                          key={muc.loai}
                          type="button"
                          onClick={() => on_them_chi_tiet(muc.loai)}
                          className="group flex w-full items-center gap-2.5 rounded-lg border border-[#E6ECF2] bg-white p-2 text-left transition-colors hover:border-[#0B63B6] hover:bg-[#F7F9FB]"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#F4F7FA]">
                            <BieuTuongChiTiet loai={muc.loai} className="h-9 w-9" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold text-[#17202A] group-hover:text-[#0B63B6]">
                              {muc.ten}
                            </div>
                            <div className="truncate text-[11px] text-[#7A8794]">
                              {muc.mo_ta_ngan}
                            </div>
                          </div>
                        </button>
                      ) : (
                        <button
                          key={muc.loai}
                          type="button"
                          onClick={() => on_them_chi_tiet(muc.loai)}
                          title={`${muc.ten} — ${muc.mo_ta_ngan}`}
                          className="group flex flex-col items-center justify-between rounded-lg border border-[#E6ECF2] bg-white p-1.5 text-center transition-colors hover:border-[#0B63B6] hover:bg-[#F7F9FB]"
                        >
                          <div
                            className={`flex w-full items-center justify-center rounded-md bg-[#F4F7FA] ${
                              so_cot === 2 ? 'h-14' : 'h-12'
                            }`}
                          >
                            <BieuTuongChiTiet
                              loai={muc.loai}
                              className={so_cot === 2 ? 'h-11 w-11' : 'h-9 w-9'}
                            />
                          </div>
                          <span
                            className={`mt-1 line-clamp-2 leading-tight font-medium text-[#17202A] group-hover:text-[#0B63B6] ${
                              so_cot === 2 ? 'text-[11px]' : 'text-[10px]'
                            }`}
                          >
                            {muc.ten}
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#E6ECF2] pt-3">
              <button
                type="button"
                onClick={on_xoa_sach}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#D8DFE6] px-3 py-2 text-xs font-medium text-[#51606E] transition-colors hover:border-[#C43B29] hover:text-[#C43B29]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Mở bàn trống mới
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex gap-1 overflow-x-auto border-b border-[#E6ECF2] bg-[#F8FAFC] px-2.5 py-1.5">
            {['Tất cả', ...Array.from(new Set(DANH_SACH_BAI_MAU.map((m) => m.nhom)))].map((nhom) => {
              const active_n = nhom_mau === nhom;
              return (
                <button
                  key={nhom}
                  type="button"
                  onClick={() => set_nhom_mau(nhom)}
                  className={`rounded px-2 py-1 text-[10px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active_n
                      ? 'bg-[#0B63B6] text-white'
                      : 'border border-[#D8DFE6] bg-white text-[#51606E] hover:text-[#17202A]'
                  }`}
                >
                  {nhom}
                </button>
              );
            })}
          </div>
          <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
            <div className="space-y-3">
              {Array.from(new Set(DANH_SACH_BAI_MAU.map((m) => m.nhom)))
                .filter((nhom) => nhom_mau === 'Tất cả' || nhom_mau === nhom)
                .map((nhom) => (
                  <div key={nhom}>
                    <h3 className="mb-1.5 px-0.5 text-[11px] font-semibold text-[#51606E]">
                      {nhom}
                    </h3>
                    <div className="space-y-1.5">
                      {DANH_SACH_BAI_MAU.filter((m) => m.nhom === nhom).map((mau) => {
                        const active = bai_mau_dang_mo === mau.id;
                        return (
                          <button
                            key={mau.id}
                            type="button"
                            onClick={() => on_nap_bai_mau(mau.id)}
                            className={`flex w-full items-center gap-2.5 rounded-lg border px-2 py-2 text-left transition-colors ${
                              active
                                ? 'border-[#0B63B6] bg-[#E8F2FC]'
                                : 'border-[#E6ECF2] bg-white hover:border-[#B6C5D4] hover:bg-[#F7F9FB]'
                            }`}
                          >
                            <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md bg-[#F4F7FA]">
                              <BieuTuongBaiMau id={mau.id} className="h-10 w-14" />
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`truncate text-xs font-semibold ${
                                  active ? 'text-[#0B63B6]' : 'text-[#17202A]'
                                }`}
                              >
                                {mau.ten}
                              </div>
                              <div className="mt-0.5 truncate text-[11px] text-[#51606E]">
                                {mau.nhan}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Ghi chú ngắn gọn */}
      <div className="border-t border-[#E6ECF2] bg-[#F7F9FB] px-3 py-2 text-[11px] text-[#51606E]">
        <div className="flex items-center gap-1.5">
          <RotateCw className="h-3 w-3 shrink-0 text-[#B47012]" />
          <span>Bấm biểu tượng để thêm ngay</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <Layers className="h-3 w-3 shrink-0 text-[#0B63B6]" />
          <span>Tự động tách lớp tránh va chạm 3D</span>
        </div>
      </div>
    </aside>
  );
};
