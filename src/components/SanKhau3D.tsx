import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { TrinhDungHinh3D, type TuyChonHienThi3D } from '../engine3d/dung_hinh_3d';
import type { ChotDangChon, DuAnCoKhi, KetQuaDongHoc, ToaDo2D } from '../cokhi/kieu_du_lieu';
import type { CapVaChamThucTe } from '../cokhi/bo_kiem_tra_va_cham';

export interface TayCam3D {
  chup_png: () => void;
  bat_tat_quay_webm: () => boolean;
}

interface Props {
  du_an: DuAnCoKhi;
  dong_hoc: KetQuaDongHoc;
  lich_su_quy_dao: Record<string, ToaDo2D[]>;
  va_cham_thuc_te?: CapVaChamThucTe[];
  tuy_chon: TuyChonHienThi3D;
  chot_chon?: ChotDangChon | null;
  on_chon_chot?: (chot: ChotDangChon | null) => void;
  on_bat_tat_nen?: () => void;
}

export const SanKhau3D = React.forwardRef<TayCam3D, Props>(
  ({ du_an, dong_hoc, lich_su_quy_dao, va_cham_thuc_te, tuy_chon, chot_chon, on_chon_chot, on_bat_tat_nen }, ref) => {
    const mount_ref = useRef<HTMLDivElement | null>(null);
    const engine_ref = useRef<TrinhDungHinh3D | null>(null);
    const recorder_ref = useRef<MediaRecorder | null>(null);
    const chunks_ref = useRef<Blob[]>([]);
    const [loi_webgl, set_loi_webgl] = useState<string | null>(null);
    const [dang_ghi, set_dang_ghi] = useState(false);

    // Giữ bản tham chiếu mới nhất để vòng vẽ không cần khởi tạo lại canvas
    const data_ref = useRef({ du_an, dong_hoc, lich_su_quy_dao, va_cham_thuc_te, tuy_chon, chot_chon, on_chon_chot });
    data_ref.current = { du_an, dong_hoc, lich_su_quy_dao, va_cham_thuc_te, tuy_chon, chot_chon, on_chon_chot };

    useEffect(() => {
      const container = mount_ref.current;
      if (!container) return;

      let engine: TrinhDungHinh3D | null = null;
      try {
        engine = new TrinhDungHinh3D(container);
        engine_ref.current = engine;
      } catch {
        set_loi_webgl('Trình duyệt hiện tại không khởi tạo được WebGL 3D. Bạn vẫn dùng được đầy đủ bản vẽ 2D.');
        return;
      }

      const canvas = engine.lay_canvas();
      const on_lost = (e: Event) => {
        e.preventDefault();
        set_loi_webgl('Kết nối đồ họa 3D tạm gián đoạn. Hãy tải lại khung nhìn.');
      };
      const on_restored = () => {
        set_loi_webgl(null);
      };
      canvas.addEventListener('webglcontextlost', on_lost);
      canvas.addEventListener('webglcontextrestored', on_restored);

      const resize_observer = new ResizeObserver(() => {
        engine?.thay_doi_kich_thuoc();
      });
      resize_observer.observe(container);

      const la_sw = engine.la_software_gl();
      let raf_id = 0;
      let timer_id = 0;
      let active = true;

      const tick = () => {
        if (!active || !engine) return;
        const d = data_ref.current;
        engine.cap_nhat_tuy_chon({ ...d.tuy_chon, chot_chon: d.chot_chon ?? null });
        engine.dong_bo_trang_thai(d.du_an, d.dong_hoc, d.lich_su_quy_dao, d.va_cham_thuc_te);
        engine.ve_mot_khung();
        if (la_sw) {
          timer_id = window.setTimeout(tick, 90);
        } else {
          raf_id = requestAnimationFrame(tick);
        }
      };
      tick();

      return () => {
        active = false;
        cancelAnimationFrame(raf_id);
        window.clearTimeout(timer_id);
        resize_observer.disconnect();
        canvas.removeEventListener('webglcontextlost', on_lost);
        canvas.removeEventListener('webglcontextrestored', on_restored);
        engine?.huy();
        engine_ref.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({
      chup_png: () => {
        const engine = engine_ref.current;
        if (!engine) return;
        const url = engine.chup_anh_png();
        const a = document.createElement('a');
        a.href = url;
        a.download = 'co_hoc_vn_3d.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      },
      bat_tat_quay_webm: () => {
        const engine = engine_ref.current;
        if (!engine) return false;
        if (recorder_ref.current && recorder_ref.current.state === 'recording') {
          recorder_ref.current.stop();
          set_dang_ghi(false);
          return false;
        }
        try {
          const canvas = engine.lay_canvas();
          const stream = canvas.captureStream(30);
          const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm';
          const recorder = new MediaRecorder(stream, { mimeType: mime });
          chunks_ref.current = [];
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks_ref.current.push(ev.data);
          };
          recorder.onstop = () => {
            const blob = new Blob(chunks_ref.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'co_hoc_vn_mo_phong.webm';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          };
          recorder.start();
          recorder_ref.current = recorder;
          set_dang_ghi(true);
          return true;
        } catch {
          set_dang_ghi(false);
          return false;
        }
      },
    }));

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#EEF2F6]">
        {/* Vùng gắn WebGL canvas tách biệt hoàn toàn với UI React */}
        <div
          ref={mount_ref}
          className="h-full w-full"
          onPointerDown={(e) => {
            if (!engine_ref.current || !on_chon_chot) return;
            const chot = engine_ref.current.chon_chot_tai_diem(e.clientX, e.clientY);
            if (chot) {
              on_chon_chot(chot);
            }
          }}
        />

        {loi_webgl && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#EEF2F6] p-6 text-center">
            <p className="max-w-sm rounded-md border border-[#D8DFE6] bg-white px-4 py-3 text-xs text-[#51606E]">
              {loi_webgl}
            </p>
          </div>
        )}

        {/* Nhãn góc trái & nút chọn góc nhìn camera không bao giờ chồng lấp */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 rounded border border-[#D8DFE6]/80 bg-white/92 px-2 py-1 text-xs text-[#51606E]">
            <span className="truncate font-semibold text-[#17202A]">3D Tương tác</span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="hidden md:inline whitespace-nowrap">Kéo để xoay, cuộn để phóng</span>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-md border border-[#D8DFE6] bg-white p-0.5">
            {(
              [
                ['phoi_canh', '3D'],
                ['mat_truoc', 'XY'],
                ['tren_xuong', 'XZ'],
                ['ben_canh', 'YZ'],
              ] as const
            ).map(([id, nhan]) => (
              <button
                key={id}
                type="button"
                onClick={() => engine_ref.current?.dat_lai_goc_nhin(id)}
                className="rounded px-2 py-1 text-[11px] sm:text-xs font-medium text-[#51606E] transition-colors hover:bg-[#E8F2FC] hover:text-[#0B63B6] whitespace-nowrap"
              >
                {nhan}
              </button>
            ))}
            {on_bat_tat_nen && (
              <>
                <span className="mx-0.5 h-3.5 w-px bg-[#D8DFE6]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={on_bat_tat_nen}
                  title={tuy_chon.hien_nen_3d !== false ? 'Ẩn mặt bảng và sàn nền 3D' : 'Hiện mặt bảng và sàn nền 3D'}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap ${
                    tuy_chon.hien_nen_3d !== false
                      ? 'text-[#51606E] hover:bg-[#E8F2FC] hover:text-[#0B63B6]'
                      : 'bg-[#E8F2FC] text-[#0B63B6]'
                  }`}
                >
                  {tuy_chon.hien_nen_3d !== false ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  <span>Nền</span>
                </button>
              </>
            )}
          </div>
        </div>

        {!dang_ghi &&
          (() => {
            const ket_dau = dong_hoc.chan_doan_ket.find((c) => c.nghiem_trong === 'ket');
            if (ket_dau) {
              return (
                <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex justify-center">
                  <div className="max-w-lg truncate rounded-md border border-[#F0B8B0] bg-[#FCECE9]/96 px-3 py-1.5 text-[11px] font-medium text-[#9C2B1C]">
                    Kẹt: {ket_dau.tham_so} · {ket_dau.gia_tri_hien_tai} · cần {ket_dau.khoang_hop_le}
                  </div>
                </div>
              );
            }
            if (va_cham_thuc_te && va_cham_thuc_te.length > 0) {
              return (
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md border border-[#F0B8B0] bg-[#FCECE9]/95 px-2.5 py-1 text-[11px] font-medium text-[#9C2B1C] whitespace-nowrap">
                  Va chạm: {va_cham_thuc_te[0].ly_do ?? `${va_cham_thuc_te[0].ten_a} ↔ ${va_cham_thuc_te[0].ten_b}`}
                  {va_cham_thuc_te.length > 1 ? ` (+${va_cham_thuc_te.length - 1})` : ''}
                </div>
              );
            }
            return null;
          })()}

        {dang_ghi && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md border border-[#C43B29] bg-white px-3 py-1.5 text-xs font-medium text-[#C43B29]">
            Đang ghi video WebM — bấm lại nút Ghi WebM để dừng và tải về
          </div>
        )}
      </div>
    );
  },
);

SanKhau3D.displayName = 'SanKhau3D';
