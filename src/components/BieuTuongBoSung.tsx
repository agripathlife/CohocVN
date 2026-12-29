import React from 'react';
import type { LoaiChiTiet } from '../cokhi/kieu_du_lieu';

// Bộ hình SVG kỹ thuật trực quan cho 22 chi tiết lõi bổ sung (Nhóm A + B + C)
export function ve_bieu_tuong_bo_sung(
  loai: LoaiChiTiet,
  className: string,
): React.ReactElement | null {
  switch (loai) {
    case 'chot_ham_coc':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 22 L44 36 L52 44 L39 43 L10 31 Z" fill="#C9D2DC" stroke="#334155" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="15" cy="27" r="5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <path d="M18 14 Q28 14 34 22" stroke="#0B63B6" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
        </svg>
      );

    case 'don_bay':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 12 V46 H52" stroke="#86B8E3" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 12 V46 H52" stroke="#1B558A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="46" r="4.5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" />
          <circle cx="18" cy="12" r="3.6" fill="#FFFFFF" stroke="#1B558A" strokeWidth="1.6" />
          <circle cx="52" cy="46" r="3.6" fill="#FFFFFF" stroke="#1B558A" strokeWidth="1.6" />
        </svg>
      );

    case 'con_lan_cang_dai':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M8 22 Q32 42 56 22" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="24" r="11" fill="#3E4C59" stroke="#1F2933" strokeWidth="1.8" />
          <circle cx="32" cy="24" r="4" fill="#E2BD76" />
          <path d="M32 38 V52 M27 47 L32 52 L37 47" stroke="#0B63B6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'banh_rang_khuyet':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="16" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M32 32 L32 14 A18 18 0 0 1 48 40 Z" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M35 14 L38 8 L43 10 L41 16 M44 19 L50 15 L53 20 L47 24 M49 28 L55 27 L56 33 L49 34" stroke="#7A5416" strokeWidth="1.8" strokeLinejoin="round" fill="#E2BD76" />
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
        </svg>
      );

    case 'banh_rang_ellip':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="32" rx="23" ry="14" transform="rotate(-18 32 32)" fill="#86B8E3" stroke="#1B558A" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="20" ry="11" transform="rotate(-18 32 32)" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.8" />
          <circle cx="24" cy="34.5" r="4.5" fill="#FFFFFF" stroke="#1B558A" strokeWidth="1.6" />
          <circle cx="40" cy="29.5" r="2.5" fill="#B47012" />
        </svg>
      );

    case 'banh_xich':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="20" fill="#C9D2DC" stroke="#334155" strokeWidth="2" strokeDasharray="4 2.5" />
          <circle cx="32" cy="32" r="14" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="6" fill="#C9D2DC" stroke="#334155" strokeWidth="1.6" />
          <path d="M12 22 L12 42" stroke="#1F2933" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 4" />
        </svg>
      );

    case 'rong_roc_cap':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M16 54 V26 A16 16 0 0 1 48 26 V54" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="26" r="13" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" />
          <circle cx="32" cy="26" r="4.5" fill="#FFFFFF" stroke="#7A5416" strokeWidth="1.6" />
          <rect x="43" y="46" width="10" height="8" rx="1.5" fill="#475569" />
        </svg>
      );

    case 'vat_nang':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="14" r="5" stroke="#334155" strokeWidth="2.4" />
          <path d="M20 22 H44 L50 52 H14 Z" fill="#C9D2DC" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round" />
          <text x="32" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">kg</text>
        </svg>
      );

    case 'bo_hanh_tinh':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="24" fill="#E2E8F0" stroke="#1B558A" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="7" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <circle cx="32" cy="17" r="6.5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" />
          <circle cx="19" cy="39.5" r="6.5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" />
          <circle cx="45" cy="39.5" r="6.5" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" />
        </svg>
      );

    case 'khop_thoat_neo':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 28 C20 12 44 12 50 28 L44 34 C40 22 24 22 20 34 Z" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="32" y1="18" x2="32" y2="54" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="18" r="4" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
          <circle cx="32" cy="52" r="4" fill="#B47012" />
        </svg>
      );

    case 'ly_hop_voc':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="10" y="18" width="17" height="28" rx="3" fill="#C9D2DC" stroke="#334155" strokeWidth="1.9" />
          <rect x="37" y="18" width="17" height="28" rx="3" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.9" />
          <path d="M27 22 H33 V29 H27 M27 35 H33 V42 H27" fill="#C9D2DC" stroke="#334155" strokeWidth="1.6" />
          <path d="M37 29 H31 V35 H37" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.6" />
          <line x1="4" y1="32" x2="60" y2="32" stroke="#0B63B6" strokeWidth="1.4" strokeDasharray="3 2" />
        </svg>
      );

    case 'banh_ma_sat':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="24" cy="34" r="16" fill="#3E4C59" stroke="#1F2933" strokeWidth="2" />
          <circle cx="48" cy="24" r="10" fill="#86B8E3" stroke="#1B558A" strokeWidth="2" />
          <circle cx="24" cy="34" r="4" fill="#FFFFFF" />
          <circle cx="48" cy="24" r="3" fill="#FFFFFF" />
          <path d="M35 28 L40 26" stroke="#B47012" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'banh_rang_con':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <polygon points="10,48 44,48 34,28 20,28" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="48,10 48,40 34,30 34,18" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M18 48 L24 28 M27 48 L27 28 M36 48 L30 28" stroke="#7A5416" strokeWidth="1.2" opacity="0.65" />
          <path d="M48 18 L34 21 M48 25 L34 25 M48 32 L34 29" stroke="#1B558A" strokeWidth="1.2" opacity="0.65" />
        </svg>
      );

    case 'truc_vit_banh_vit':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="8" y="13" width="48" height="12" rx="4" fill="#C9D2DC" stroke="#334155" strokeWidth="1.8" />
          <path d="M14 13 L20 25 M24 13 L30 25 M34 13 L40 25 M44 13 L50 25" stroke="#334155" strokeWidth="2.2" />
          <circle cx="32" cy="40" r="15" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" strokeDasharray="5 2.5" />
          <circle cx="32" cy="40" r="5" fill="#FFFFFF" stroke="#7A5416" strokeWidth="1.6" />
        </svg>
      );

    case 'vit_me_dai_oc':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="25" width="52" height="14" rx="2" fill="#C9D2DC" stroke="#334155" strokeWidth="1.8" />
          <path d="M12 25 L16 39 M20 25 L24 39 M28 25 L32 39 M36 25 L40 39 M44 25 L48 39" stroke="#475569" strokeWidth="1.8" />
          <rect x="25" y="17" width="14" height="30" rx="2.5" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" />
        </svg>
      );

    case 'cam_tru_ranh':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="16" y="12" width="32" height="40" rx="6" fill="#C9D2DC" stroke="#334155" strokeWidth="2" />
          <path d="M16 26 Q32 42 48 22" stroke="#1F2933" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="34" cy="31" r="4.5" fill="#B47012" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
      );

    case 'khop_cac_dang':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M6 32 H20 C24 18 32 18 32 32 C32 46 24 46 20 32" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M58 22 L44 28 C38 22 32 22 32 32 C32 42 38 42 44 28" stroke="#1B558A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
        </svg>
      );

    case 'cap_banh_rang_cheo':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="10" y="16" width="20" height="32" rx="3" fill="#C9D2DC" stroke="#334155" strokeWidth="1.8" />
          <path d="M10 24 L30 18 M10 34 L30 28 M10 44 L30 38" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="16" width="20" height="32" rx="3" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.8" />
          <path d="M34 18 L54 24 M34 28 L54 34 M34 38 L54 44" stroke="#1B558A" strokeWidth="2" />
        </svg>
      );

    case 'lo_xo_xoan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 32 C32 26 40 26 40 33 C40 42 22 42 22 31 C22 18 46 18 46 33 C46 50 14 50 14 31 C14 14 34 10 50 16"
            stroke="#334155"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="3.5" fill="#B47012" />
        </svg>
      );

    case 'xy_lanh_piston':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="8" y="18" width="42" height="28" rx="3" fill="#E2E8F0" stroke="#1B558A" strokeWidth="2.2" />
          <rect x="16" y="13" width="6" height="5" fill="#1B558A" />
          <rect x="38" y="13" width="6" height="5" fill="#1B558A" />
          <rect x="24" y="21" width="12" height="22" rx="1.5" fill="#3E4C59" stroke="#1F2933" strokeWidth="1.5" />
          <line x1="36" y1="32" x2="58" y2="32" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'van_truot':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="8" y="20" width="48" height="24" rx="3" fill="#E2BD76" stroke="#7A5416" strokeWidth="2" />
          <rect x="16" y="14" width="6" height="6" fill="#7A5416" />
          <rect x="29" y="14" width="6" height="6" fill="#7A5416" />
          <rect x="42" y="14" width="6" height="6" fill="#7A5416" />
          <rect x="18" y="25" width="9" height="14" fill="#334155" />
          <rect x="37" y="25" width="9" height="14" fill="#334155" />
          <line x1="22" y1="32" x2="59" y2="32" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'bo_dieu_toc_watt':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <line x1="32" y1="10" x2="32" y2="54" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 14 L14 34 L32 42 L50 34 Z" stroke="#1B558A" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="14" cy="34" r="6.5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <circle cx="50" cy="34" r="6.5" fill="#E2BD76" stroke="#7A5416" strokeWidth="1.8" />
          <rect x="26" y="38" width="12" height="8" rx="2" fill="#86B8E3" stroke="#1B558A" strokeWidth="1.6" />
        </svg>
      );

    case 'phanh_dai_guoc':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="17" fill="#C9D2DC" stroke="#334155" strokeWidth="2" />
          <path d="M12 18 A23 23 0 0 0 12 46" stroke="#3E4C59" strokeWidth="6" strokeLinecap="round" />
          <path d="M52 18 A23 23 0 0 1 52 46" stroke="#3E4C59" strokeWidth="6" strokeLinecap="round" />
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
        </svg>
      );

    default:
      return null;
  }
}
