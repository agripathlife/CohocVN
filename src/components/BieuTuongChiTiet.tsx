import React from 'react';
import type { LoaiChiTiet } from '../cokhi/kieu_du_lieu';
import { ve_bieu_tuong_bo_sung } from './BieuTuongBoSung';

// Hình minh họa SVG kỹ thuật trực quan cho đủ 38 chi tiết cơ khí lõi
// Giúp người học nhìn là nhận ra ngay linh kiện mà không cần đọc nhiều chữ

export const BieuTuongChiTiet: React.FC<{ loai: LoaiChiTiet; className?: string }> = ({
  loai,
  className = 'h-12 w-12',
}) => {
  const s = 'stroke-[#334155]';

  switch (loai) {
    case 'truc_tron':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="20" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <circle cx="32" cy="32" r="11" fill="#BAC4CF" stroke="#334155" strokeWidth="2" />
          <circle cx="32" cy="32" r="3" fill="#334155" />
          <path d="M10 32h12M42 32h12M32 10v12M32 42v12" stroke="#0B63B6" strokeWidth="1.4" strokeDasharray="3 2" />
        </svg>
      );

    case 'tay_quay':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="11" y="24" width="42" height="16" rx="8" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" />
          <circle cx="19" cy="32" r="4.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
          <circle cx="45" cy="32" r="7" fill="#B47012" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="45" cy="32" r="2.2" fill="#FDF4E7" />
        </svg>
      );

    case 'banh_rang_tru': {
      const teeth: string[] = [];
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const a1 = a - 0.16;
        const a2 = a - 0.08;
        const a3 = a + 0.08;
        const a4 = a + 0.16;
        teeth.push(
          `${i === 0 ? 'M' : 'L'} ${(32 + 18 * Math.cos(a1)).toFixed(1)} ${(32 + 18 * Math.sin(a1)).toFixed(1)}`,
        );
        teeth.push(`L ${(32 + 24 * Math.cos(a2)).toFixed(1)} ${(32 + 24 * Math.sin(a2)).toFixed(1)}`);
        teeth.push(`L ${(32 + 24 * Math.cos(a3)).toFixed(1)} ${(32 + 24 * Math.sin(a3)).toFixed(1)}`);
        teeth.push(`L ${(32 + 18 * Math.cos(a4)).toFixed(1)} ${(32 + 18 * Math.sin(a4)).toFixed(1)}`);
      }
      teeth.push('Z');
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d={teeth.join(' ')} fill="#C9D2DC" className={s} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="7" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
          <circle cx="43" cy="32" r="2.6" fill="#B47012" />
        </svg>
      );
    }

    case 'banh_rang_trong': {
      const pts: string[] = [];
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const a1 = a - 0.13;
        const a2 = a - 0.06;
        const a3 = a + 0.06;
        const a4 = a + 0.13;
        pts.push(
          `${i === 0 ? 'M' : 'L'} ${(32 + 19 * Math.cos(a1)).toFixed(1)} ${(32 + 19 * Math.sin(a1)).toFixed(1)}`,
        );
        pts.push(`L ${(32 + 14.5 * Math.cos(a2)).toFixed(1)} ${(32 + 14.5 * Math.sin(a2)).toFixed(1)}`);
        pts.push(`L ${(32 + 14.5 * Math.cos(a3)).toFixed(1)} ${(32 + 14.5 * Math.sin(a3)).toFixed(1)}`);
        pts.push(`L ${(32 + 19 * Math.cos(a4)).toFixed(1)} ${(32 + 19 * Math.sin(a4)).toFixed(1)}`);
      }
      pts.push('Z');
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d={`M32 6 A26 26 0 1 0 31.99 6 Z ${pts.join(' ')}`}
            fill="#86B8E3"
            fillRule="evenodd"
            stroke="#1B558A"
            strokeWidth="1.8"
          />
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" stroke="#1B558A" strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );
    }

    case 'thanh_rang':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M8 42 V30 H12 L14 22 H20 L22 30 H26 L28 22 H34 L36 30 H40 L42 22 H48 L50 30 H56 V42 Z"
            fill="#C9D2DC"
            stroke="#475569"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 46 H52" stroke="#0B63B6" strokeWidth="1.5" strokeDasharray="3 2" />
        </svg>
      );

    case 'puly_tron':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#86B8E3" stroke="#1B558A" strokeWidth="2" />
          <circle cx="32" cy="32" r="16" fill="#F1F5F9" stroke="#1B558A" strokeWidth="1.5" />
          <path d="M32 16v32M16 32h32" stroke="#1B558A" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
          <circle cx="32" cy="32" r="6" fill="#E2E8F0" stroke="#1B558A" strokeWidth="1.8" />
        </svg>
      );

    case 'puly_con_bac':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="10" y="34" width="44" height="14" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.8" />
          <rect x="16" y="22" width="32" height="12" rx="2" fill="#A7CBEB" stroke="#1B558A" strokeWidth="1.8" />
          <rect x="22" y="13" width="20" height="9" rx="2" fill="#CBE1F5" stroke="#1B558A" strokeWidth="1.8" />
          <line x1="32" y1="9" x2="32" y2="54" stroke="#334155" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );

    case 'thanh_noi':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <g transform="rotate(-24 32 32)">
            <rect x="6" y="25" width="52" height="14" rx="7" fill="#C9D2DC" stroke="#475569" strokeWidth="2" />
            <circle cx="14" cy="32" r="3.6" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
            <circle cx="32" cy="32" r="2.8" fill="#0B63B6" />
            <circle cx="50" cy="32" r="3.6" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
          </g>
        </svg>
      );

    case 'con_truot':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="22" width="52" height="20" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
          <line x1="12" y1="32" x2="52" y2="32" stroke="#0B63B6" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="22" y="18" width="20" height="28" rx="3" fill="#3E4C59" stroke="#1F2933" strokeWidth="2" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" stroke="#B47012" strokeWidth="2" />
        </svg>
      );

    case 'dia_cam':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 10 C42 10 50 20 50 34 C50 46 42 54 32 54 C22 54 14 46 14 34 C14 20 22 10 32 10 Z"
            fill="#E2BD76"
            stroke="#7A5416"
            strokeWidth="2"
          />
          <circle cx="32" cy="36" r="6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
          <circle cx="32" cy="36" r="2.2" fill="#334155" />
        </svg>
      );

    case 'can_day_cam':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="27" y="10" width="10" height="36" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.8" />
          <rect x="20" y="20" width="24" height="10" rx="2" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.6" />
          <circle cx="32" cy="48" r="6.5" fill="#B47012" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="32" cy="10" r="3" fill="#0B63B6" />
        </svg>
      );

    case 'co_cau_geneva':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M27 8 H37 V23 Q41 25 45 27 H56 V37 H41 Q39 41 37 45 V56 H27 V41 Q23 39 19 37 H8 V27 H23 Q25 23 27 19 Z"
            fill="#E2BD76"
            stroke="#7A5416"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
        </svg>
      );

    case 'banh_coc': {
      const pts: string[] = [];
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 0.72) / n) * Math.PI * 2;
        pts.push(
          `${i === 0 ? 'M' : 'L'} ${(32 + 23 * Math.cos(a0)).toFixed(1)} ${(32 + 23 * Math.sin(a0)).toFixed(1)}`,
        );
        pts.push(`L ${(32 + 16 * Math.cos(a1)).toFixed(1)} ${(32 + 16 * Math.sin(a1)).toFixed(1)}`);
      }
      pts.push('Z');
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d={pts.join(' ')} fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="5.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
        </svg>
      );
    }

    case 'banh_da':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#C9D2DC" stroke="#475569" strokeWidth="2" />
          <circle cx="32" cy="32" r="15" fill="#F8FAFC" stroke="#475569" strokeWidth="1.5" />
          <path d="M32 15v34M17 24l30 16M47 24L17 40" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="32" cy="32" r="5.5" fill="#334155" />
          <rect x="46" y="30" width="6" height="4" fill="#B47012" />
        </svg>
      );

    case 'lo_xo':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M8 32 H14 L18 18 L24 46 L30 18 L36 46 L42 18 L48 46 L52 32 H56"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="32" r="3.5" fill="#B47012" />
          <circle cx="56" cy="32" r="3.5" fill="#B47012" />
        </svg>
      );

    case 'doi_trong':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M25 14 H39 L47 50 H17 Z" fill="#C6A176" stroke="#7D5B35" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="14" r="5" fill="#B47012" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M24 38 H40" stroke="#7D5B35" strokeWidth="1.8" opacity="0.5" />
        </svg>
      );
    default:
      return ve_bieu_tuong_bo_sung(loai, className);
  }
};

// Hình minh họa SVG nhỏ gọn cho các bài mẫu gợi ý
export const BieuTuongBaiMau: React.FC<{ id: string; className?: string }> = ({
  id,
  className = 'h-11 w-16 shrink-0',
}) => {
  switch (id) {
    case 'tay_quay_con_truot':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="40" y="18" width="34" height="12" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="52" y="16" width="12" height="16" rx="2" fill="#4F8FC4" stroke="#1B558A" strokeWidth="1.4" />
          <line x1="18" y1="24" x2="26" y2="12" stroke="#B47012" strokeWidth="5" strokeLinecap="round" />
          <line x1="26" y1="12" x2="58" y2="24" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="18" cy="24" r="3" fill="#334155" />
          <circle cx="26" cy="12" r="2.5" fill="#FFFFFF" stroke="#B47012" strokeWidth="1.5" />
        </svg>
      );
    case 'co_cau_4_khau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <path d="M28 16 C36 4 50 10 46 22 C42 30 22 24 28 16 Z" stroke="#0B63B6" strokeWidth="1.3" strokeDasharray="2 2" />
          <line x1="18" y1="36" x2="22" y2="18" stroke="#B47012" strokeWidth="5" strokeLinecap="round" />
          <line x1="22" y1="18" x2="54" y2="14" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="36" x2="54" y2="14" stroke="#4F8FC4" strokeWidth="5" strokeLinecap="round" />
          <circle cx="18" cy="36" r="3" fill="#334155" />
          <circle cx="60" cy="36" r="3" fill="#334155" />
        </svg>
      );
    case 'bo_truyen_banh_rang':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="20" cy="24" r="11" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="43" cy="24" r="14" fill="#C9D2DC" stroke="#475569" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="64" cy="24" r="9" fill="#86B8E3" stroke="#1B558A" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="20" cy="24" r="3" fill="#334155" />
          <circle cx="43" cy="24" r="3" fill="#334155" />
          <circle cx="64" cy="24" r="2.5" fill="#334155" />
        </svg>
      );
    case 'bo_truyen_day_dai':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <path d="M22 10 L58 14 A10 10 0 0 1 58 34 L22 38 A14 14 0 0 1 22 10 Z" fill="none" stroke="#334155" strokeWidth="2.8" />
          <circle cx="22" cy="24" r="11" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" />
          <circle cx="58" cy="24" r="7" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" />
        </svg>
      );
    case 'cam_can_day':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="36" y="4" width="8" height="20" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
          <ellipse cx="40" cy="31" rx="13" ry="11" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <circle cx="40" cy="34" r="3" fill="#334155" />
          <circle cx="40" cy="21" r="3" fill="#B47012" />
        </svg>
      );
    case 'co_cau_geneva':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="25" cy="24" r="10" fill="#C9D2DC" stroke="#475569" strokeWidth="1.6" />
          <path d="M25 24 L37 24" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M51 9 H57 V21 H69 V27 H57 V39 H51 V27 H39 V21 H51 Z" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="37" cy="24" r="2.6" fill="#B47012" />
        </svg>
      );
    case 'tay_quay_lech_tam':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="40" y="10" width="34" height="10" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
          <rect x="52" y="8" width="12" height="14" rx="2" fill="#4F8FC4" stroke="#1B558A" strokeWidth="1.3" />
          <line x1="18" y1="34" x2="26" y2="20" stroke="#B47012" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="26" y1="20" x2="58" y2="15" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="18" cy="34" r="3" fill="#334155" />
        </svg>
      );
    case 'an_khop_trong':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="40" cy="24" r="18" fill="#E2E8F0" stroke="#475569" strokeWidth="4" strokeDasharray="4 2" />
          <circle cx="48" cy="24" r="8" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" strokeDasharray="3 1.5" />
          <circle cx="48" cy="24" r="2.2" fill="#334155" />
        </svg>
      );
    case 'banh_rang_thanh_rang':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="40" cy="18" r="10" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="40" cy="18" r="2.8" fill="#334155" />
          <rect x="12" y="30" width="56" height="9" rx="1.5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
        </svg>
      );
    case 'banh_rang_khuyet_nhip':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <path d="M27 12 A12 12 0 0 1 27 36 L27 24 Z" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <circle cx="27" cy="24" r="12" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="2 2" />
          <circle cx="53" cy="24" r="12" fill="#86B8E3" stroke="#1B558A" strokeWidth="2" strokeDasharray="3.5 2" />
          <circle cx="27" cy="24" r="2.5" fill="#334155" />
          <circle cx="53" cy="24" r="2.5" fill="#334155" />
        </svg>
      );
    case 'dai_cheo_dao_chieu':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <line x1="22" y1="13" x2="58" y2="33" stroke="#334155" strokeWidth="2.5" />
          <line x1="22" y1="35" x2="58" y2="15" stroke="#334155" strokeWidth="2.5" />
          <circle cx="22" cy="24" r="11" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.5" />
          <circle cx="58" cy="24" r="9" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.5" />
        </svg>
      );
    case 'ly_hop_voc_up_mat':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="20" y="10" width="12" height="28" rx="2" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.4" />
          <rect x="32" y="13" width="7" height="6" rx="1" fill="#B47012" />
          <rect x="32" y="29" width="7" height="6" rx="1" fill="#B47012" />
          <rect x="48" y="10" width="12" height="28" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
          <rect x="41" y="21" width="7" height="6" rx="1" fill="#4F8FC4" />
          <line x1="12" y1="24" x2="68" y2="24" stroke="#475569" strokeWidth="2.2" />
        </svg>
      );
    case 'phanh_guoc_co_hoc':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="40" cy="24" r="14" fill="#C9D2DC" stroke="#475569" strokeWidth="2" />
          <path d="M22 14 A19 19 0 0 0 22 34" stroke="#C43B29" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M58 14 A19 19 0 0 1 58 34" stroke="#C43B29" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="40" cy="24" r="4" fill="#334155" />
        </svg>
      );
    case 'banh_coc_mot_chieu':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="36" cy="26" r="13" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="36" cy="26" r="3" fill="#334155" />
          <path d="M62 12 L47 18" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="62" cy="12" r="2.8" fill="#B47012" />
        </svg>
      );
    case 'banh_rang_con_90':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <polygon points="18,12 40,20 40,30 18,38" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="44,18 64,6 64,42 44,30" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="10" y1="25" x2="42" y2="25" stroke="#334155" strokeWidth="2.2" />
          <line x1="54" y1="6" x2="54" y2="42" stroke="#334155" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );
    case 'truc_vit_banh_vit_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="14" y="10" width="52" height="10" rx="3" fill="#C9D2DC" stroke="#475569" strokeWidth="1.5" />
          <path d="M22 10 L28 20 M32 10 L38 20 M42 10 L48 20 M52 10 L58 20" stroke="#334155" strokeWidth="2" />
          <circle cx="40" cy="31" r="12" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="3.5 2" />
          <circle cx="40" cy="31" r="3" fill="#334155" />
        </svg>
      );
    case 'vit_me_dai_oc_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="10" y="20" width="60" height="8" rx="2" fill="#C9D2DC" stroke="#475569" strokeWidth="1.5" />
          <path d="M18 20 L22 28 M26 20 L30 28 M34 20 L38 28 M50 20 L54 28 M58 20 L62 28" stroke="#475569" strokeWidth="1.4" />
          <rect x="34" y="13" width="16" height="22" rx="2.5" fill="#4F8FC4" stroke="#1B558A" strokeWidth="1.5" />
          <path d="M56 11 L66 11 M62 8 L66 11 L62 14" stroke="#B47012" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'khop_cac_dang_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <line x1="10" y1="24" x2="32" y2="24" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 14 C40 14 40 34 32 34" stroke="#B47012" strokeWidth="3.5" fill="none" />
          <circle cx="40" cy="24" r="5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" />
          <path d="M48 14 C40 14 40 34 48 34" stroke="#1B558A" strokeWidth="3.5" fill="none" />
          <line x1="48" y1="24" x2="68" y2="14" stroke="#4F8FC4" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bo_hanh_tinh_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="40" cy="24" r="18" fill="#E2E8F0" stroke="#475569" strokeWidth="2.4" strokeDasharray="4 2" />
          <circle cx="40" cy="24" r="6" fill="#B47012" stroke="#7A5416" strokeWidth="1.5" />
          <circle cx="40" cy="12" r="5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
          <circle cx="29" cy="30" r="5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
          <circle cx="51" cy="30" r="5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
        </svg>
      );
    case 'banh_rang_ellip_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <ellipse cx="26" cy="24" rx="14" ry="9" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" strokeDasharray="3.5 2" />
          <ellipse cx="54" cy="24" rx="9" ry="14" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.8" strokeDasharray="3.5 2" />
          <circle cx="26" cy="24" r="2.5" fill="#334155" />
          <circle cx="54" cy="24" r="2.5" fill="#334155" />
        </svg>
      );
    case 'cam_tru_ranh_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <rect x="16" y="12" width="48" height="24" rx="6" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <path d="M18 24 C28 10, 52 38, 62 24" stroke="#7A5416" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="24" r="3" fill="#4F8FC4" stroke="#1B558A" strokeWidth="1.4" />
        </svg>
      );
    case 'khop_thoat_neo_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <path d="M24 18 A18 14 0 0 1 56 18 L48 18 L40 9 L32 18 Z" fill="#C9D2DC" stroke="#334155" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="40" cy="11" r="2.2" fill="#B47012" />
          <circle cx="40" cy="31" r="11" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="40" cy="31" r="2.6" fill="#334155" />
        </svg>
      );
    case 'bo_dieu_toc_watt_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <line x1="40" y1="7" x2="40" y2="41" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="10" x2="21" y2="25" stroke="#475569" strokeWidth="2.2" />
          <line x1="40" y1="10" x2="59" y2="25" stroke="#475569" strokeWidth="2.2" />
          <line x1="21" y1="25" x2="40" y2="34" stroke="#475569" strokeWidth="1.6" />
          <line x1="59" y1="25" x2="40" y2="34" stroke="#475569" strokeWidth="1.6" />
          <circle cx="21" cy="25" r="4.8" fill="#B47012" stroke="#7A5416" strokeWidth="1.4" />
          <circle cx="59" cy="25" r="4.8" fill="#B47012" stroke="#7A5416" strokeWidth="1.4" />
          <rect x="35" y="31" width="10" height="6" rx="1.5" fill="#4F8FC4" />
        </svg>
      );
    case 'may_cua_kiem_mau':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="16" cy="24" r="10" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <line x1="22" y1="18" x2="44" y2="24" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <rect x="40" y="18" width="11" height="12" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.4" />
          <path d="M51 21 L72 22 L72 26 L68 29 L64 26 L60 29 L56 26 L51 26 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="22" cy="18" r="2.6" fill="#D97706" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
      );
    case 'hai_ray_chung_chot':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="16" cy="24" r="9" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" />
          <line x1="24" y1="24" x2="54" y2="12" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="24" y1="24" x2="54" y2="36" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="52" y="7" width="18" height="10" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.2" />
          <rect x="52" y="31" width="18" height="10" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.2" />
          <circle cx="24" cy="24" r="4" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );
    case 'hai_ray_keo_day':
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="40" cy="24" r="11" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.7" />
          <line x1="31" y1="24" x2="14" y2="24" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="49" y1="24" x2="66" y2="24" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="6" y="18" width="11" height="12" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
          <rect x="63" y="18" width="11" height="12" rx="2" fill="#4F8FC4" stroke="#1B558A" strokeWidth="1.2" />
          <circle cx="31" cy="24" r="2.8" fill="#D97706" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="49" cy="24" r="2.8" fill="#D97706" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 48" className={className} fill="none">
          <circle cx="19" cy="26" r="10" fill="#C9D2DC" stroke="#475569" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="41" cy="26" r="12" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <rect x="41" y="6" width="6" height="12" rx="1.5" fill="#4F8FC4" />
          <line x1="48" y1="26" x2="68" y2="26" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <rect x="64" y="20" width="9" height="12" rx="2" fill="#4F8FC4" />
        </svg>
      );
  }
};
