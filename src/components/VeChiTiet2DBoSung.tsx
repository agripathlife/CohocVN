import React from 'react';
import {
  tinh_ban_kinh_chia_banh_rang,
  type ChiTietCoKhi,
  type KetQuaChiTietDongHoc,
  type ThongTinVatLieu,
} from '../cokhi/kieu_du_lieu';

// Bộ vẽ SVG 2D cho 22 chi tiết cơ khí lõi bổ sung (Nhóm A + B + C)
export function ve_chi_tiet_2d_bo_sung(
  ct: ChiTietCoKhi,
  kq: KetQuaChiTietDongHoc | undefined,
  vl: ThongTinVatLieu,
  vien: string,
  dang_chon: boolean,
): React.ReactElement | null {
  const ts = ct.thong_so;
  const sw = dang_chon ? 2.1 : 1.25;

  switch (ct.loai) {
    case 'chot_ham_coc': {
      const che_do = ts.che_do_ham_coc ?? 'mot_chieu';
      const mau_mui = che_do === 'mo_khoa' ? '#64748B' : '#B47012';
      return (
        <>
          <path
            d="M -6 -6 L 34 -4 L 44 0 L 34 6 L -6 6 A 6 6 0 0 1 -6 -6 Z"
            fill={vl.mau_2d}
            stroke={vien}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx={0} cy={0} r={4.2} fill="#FFFFFF" stroke={vien} strokeWidth={1.3} />
          <circle cx={42} cy={0} r={3.2} fill={mau_mui} stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'don_bay': {
      const L = Math.max(40, ts.chieu_dai ?? 100);
      const ln = Math.max(25, ts.chieu_dai_nhanh ?? 56);
      const kieu = ts.kieu_don_bay ?? 'chu_l';
      return (
        <>
          {kieu === 'thang' && (
            <rect
              x={-L * 0.5 - 8}
              y={-8}
              width={L + 16}
              height={16}
              rx={8}
              fill={vl.mau_2d}
              stroke={vien}
              strokeWidth={sw}
            />
          )}
          {kieu === 'chu_l' && (
            <>
              <rect x={-8} y={-ln - 8} width={16} height={ln + 16} rx={8} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
              <rect x={-8} y={-8} width={L * 0.6 + 16} height={16} rx={8} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
            </>
          )}
          {kieu === 'chu_t' && (
            <>
              <rect x={-L * 0.5 - 8} y={-8} width={L + 16} height={16} rx={8} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
              <rect x={-8} y={-ln - 8} width={16} height={ln + 16} rx={8} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
            </>
          )}
          {ct.cong_noi.map((c) => (
            <circle
              key={c.id}
              cx={c.rx}
              cy={c.ry}
              r={c.id === 'tam' ? 4.8 : 3.8}
              fill={c.id === 'tam' ? '#B47012' : '#FFFFFF'}
              stroke={vien}
              strokeWidth={1.3}
            />
          ))}
        </>
      );
    }

    case 'con_lan_cang_dai': {
      const r = (ts.duong_kinh_puly ?? 38) / 2;
      return (
        <>
          <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          <circle r={r * 0.66} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
          <circle r={4.5} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.2} />
        </>
      );
    }

    case 'banh_rang_khuyet': {
      const z = Math.max(8, ts.so_rang ?? 18);
      const m = ts.mo_dun ?? 4;
      const r_pitch = tinh_ban_kinh_chia_banh_rang(ct);
      const r_add = r_pitch + m * 0.92;
      const r_ded = Math.max(6, r_pitch - m * 1.15);
      const cung_rad = ((ts.goc_cung_rang_do ?? 140) * Math.PI) / 180;
      const so_rang_thuc = Math.max(2, Math.round((z * cung_rad) / (Math.PI * 2)));
      const step = (Math.PI * 2) / z;
      const parts: string[] = [];

      for (let i = 0; i < so_rang_thuc; i++) {
        const base = i * step;
        const a1 = base - step * 0.34;
        const a2 = base - step * 0.19;
        const a3 = base + step * 0.19;
        const a4 = base + step * 0.34;
        parts.push(`${i === 0 ? 'M' : 'L'} ${(r_ded * Math.cos(a1)).toFixed(2)} ${(r_ded * Math.sin(a1)).toFixed(2)}`);
        parts.push(`L ${(r_add * Math.cos(a2)).toFixed(2)} ${(r_add * Math.sin(a2)).toFixed(2)}`);
        parts.push(`L ${(r_add * Math.cos(a3)).toFixed(2)} ${(r_add * Math.sin(a3)).toFixed(2)}`);
        parts.push(`L ${(r_ded * Math.cos(a4)).toFixed(2)} ${(r_ded * Math.sin(a4)).toFixed(2)}`);
      }
      const a_cuoi = so_rang_thuc * step - step * 0.34;
      const a_dau = -step * 0.34;
      parts.push(`A ${r_ded.toFixed(1)} ${r_ded.toFixed(1)} 0 ${Math.PI * 2 - (a_cuoi - a_dau) > Math.PI ? 1 : 0} 1 ${(r_ded * Math.cos(a_dau)).toFixed(2)} ${(r_ded * Math.sin(a_dau)).toFixed(2)}`);
      parts.push('Z');
      return (
        <>
          <circle r={r_pitch} fill="none" stroke="#0B63B6" strokeWidth={0.65} strokeDasharray="3 3" opacity={0.4} />
          <path d={parts.join(' ')} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} strokeLinejoin="round" />
          <circle r={8} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
          <circle r={3.5} fill="#334155" />
          <circle cx={Math.round(r_pitch * 0.6)} cy={0} r={3.8} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'banh_rang_ellip': {
      const z = Math.max(10, ts.so_rang ?? 20);
      const r_tb = tinh_ban_kinh_chia_banh_rang(ct);
      const ti_le = Math.max(1.1, Math.min(1.8, ts.ti_le_elip ?? 1.38));
      const rx = r_tb * Math.sqrt(ti_le);
      const ry = r_tb / Math.sqrt(ti_le);
      const d_rang: string[] = [];
      for (let i = 0; i < z; i++) {
        const a = (i / z) * Math.PI * 2;
        const a_next = ((i + 0.5) / z) * Math.PI * 2;
        const x1 = (rx + 3.2) * Math.cos(a);
        const y1 = (ry + 3.2) * Math.sin(a);
        const x2 = (rx - 2.6) * Math.cos(a_next);
        const y2 = (ry - 2.6) * Math.sin(a_next);
        d_rang.push(`${i === 0 ? 'M' : 'L'} ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      }
      d_rang.push('Z');
      return (
        <>
          <path d={d_rang.join(' ')} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} strokeLinejoin="round" />
          <ellipse cx={0} cy={0} rx={rx * 0.7} ry={ry * 0.7} fill="#F8FAFC" opacity={0.45} stroke={vl.vien_2d} strokeWidth={0.9} />
          <circle r={7} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
          <circle r={3.2} fill="#334155" />
          <circle cx={Math.round(r_tb * 0.6)} cy={0} r={3.6} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'banh_xich': {
      const z = Math.max(8, ts.so_rang ?? 16);
      const m = ts.mo_dun ?? 4;
      const r_pitch = tinh_ban_kinh_chia_banh_rang(ct);
      const r_tip = r_pitch + m * 0.7;
      const r_root = Math.max(8, r_pitch - m * 1.15);
      const step = (Math.PI * 2) / z;
      const pts: string[] = [];
      for (let i = 0; i < z; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.25;
        const a2 = a0 + step * 0.5;
        const a3 = a0 + step * 0.75;
        pts.push(`${i === 0 ? 'M' : 'L'} ${(r_tip * Math.cos(a0)).toFixed(1)} ${(r_tip * Math.sin(a0)).toFixed(1)}`);
        pts.push(`L ${(r_root * Math.cos(a1)).toFixed(1)} ${(r_root * Math.sin(a1)).toFixed(1)}`);
        pts.push(`L ${(r_root * Math.cos(a2)).toFixed(1)} ${(r_root * Math.sin(a2)).toFixed(1)}`);
        pts.push(`L ${(r_tip * Math.cos(a3)).toFixed(1)} ${(r_tip * Math.sin(a3)).toFixed(1)}`);
      }
      pts.push('Z');
      return (
        <>
          <path d={pts.join(' ')} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} strokeLinejoin="round" />
          <circle r={r_pitch * 0.62} fill="#F8FAFC" stroke={vl.vien_2d} strokeWidth={1} />
          <circle r={7.5} fill="#E2E8F0" stroke={vl.vien_2d} strokeWidth={1} />
          <circle r={3.5} fill="#334155" />
          <circle cx={Math.round(r_pitch * 0.6)} cy={0} r={3.6} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'rong_roc_cap': {
      const r = (ts.duong_kinh_puly ?? 56) / 2;
      const di_dong = ts.kieu_rong_roc === 'di_dong';
      return (
        <>
          <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          <circle r={r - 4.5} fill="none" stroke="#1F2933" strokeWidth={2.2} strokeDasharray="5 3" />
          <circle r={r * 0.56} fill="#F8FAFC" stroke={vl.vien_2d} strokeWidth={1} opacity={0.75} />
          {/* Đánh dấu càng treo ròng rọc (trên = cố định, dưới = di động) */}
          <rect
            x={-4}
            y={di_dong ? 0 : -r - 8}
            width={8}
            height={r + 8}
            rx={3}
            fill={di_dong ? '#0B63B6' : '#475569'}
            opacity={0.75}
          />
          <circle r={6.5} fill="#E2E8F0" stroke={vien} strokeWidth={1.1} />
          <circle r={3} fill="#334155" />
          <circle cx={Math.round(r * 0.55)} cy={0} r={3.2} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'vat_nang': {
      const w = ts.rong_vat_mm ?? 34;
      const h = ts.cao_vat_mm ?? 36;
      const kg = ts.khoi_luong_kg ?? 10;
      return (
        <>
          <circle cx={0} cy={-h * 0.5 - 3} r={5.2} fill="none" stroke="#334155" strokeWidth={2.4} />
          <polygon
            points={`${-w * 0.36},${-h * 0.5} ${w * 0.36},${-h * 0.5} ${w * 0.52},${h * 0.5} ${-w * 0.52},${h * 0.5}`}
            fill={vl.mau_2d}
            stroke={vien}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill="#17202A"
            className="font-mono"
          >
            {kg}kg
          </text>
        </>
      );
    }

    case 'bo_hanh_tinh': {
      const m = ts.mo_dun ?? 3.5;
      const zs = ts.so_rang_mat_troi ?? 12;
      const zp = ts.so_rang_hanh_tinh ?? 10;
      const n_ht = Math.max(2, Math.min(4, ts.so_hanh_tinh ?? 3));
      const rs = (m * zs) / 2;
      const rp = (m * zp) / 2;
      const r_can = rs + rp;
      const r_vanh = r_can + rp + 7;
      return (
        <>
          <circle r={r_vanh} fill="#E2E8F0" stroke={vien} strokeWidth={2} />
          <circle r={r_can + rp + 1} fill="#F8FAFC" stroke={vl.vien_2d} strokeWidth={1.1} strokeDasharray="4 2" />
          {Array.from({ length: n_ht }).map((_, i) => {
            const a = (i / n_ht) * Math.PI * 2;
            const px = Math.cos(a) * r_can;
            const py = Math.sin(a) * r_can;
            return (
              <g key={i}>
                <line x1={0} y1={0} x2={px} y2={py} stroke="#64748B" strokeWidth={5} opacity={0.35} />
                <circle cx={px} cy={py} r={rp} fill="#86B8E3" stroke="#1B558A" strokeWidth={1.4} strokeDasharray="4 2" />
                <circle cx={px} cy={py} r={3.2} fill="#FFFFFF" stroke="#1B558A" strokeWidth={1.2} />
              </g>
            );
          })}
          <circle r={rs} fill={vl.mau_2d} stroke="#7A5416" strokeWidth={1.5} strokeDasharray="3.5 2" />
          <circle r={4.5} fill="#334155" />
          <circle cx={Math.round(r_can)} cy={0} r={4} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.2} />
        </>
      );
    }

    case 'khop_thoat_neo': {
      const lac = kq?.trang_thai_phu ?? 0;
      return (
        <g transform={`rotate(${((lac * 180) / Math.PI).toFixed(1)})`}>
          <path
            d="M -30 -4 C -18 -26 18 -26 30 -4 L 22 4 C 14 -14 -14 -14 -22 4 Z"
            fill={vl.mau_2d}
            stroke={vien}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <line x1={0} y1={-16} x2={0} y2={42} stroke={vien} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={0} cy={-14} r={4.2} fill="#FFFFFF" stroke={vien} strokeWidth={1.3} />
          <circle cx={0} cy={40} r={4.2} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </g>
      );
    }

    case 'ly_hop_voc': {
      const r = (ts.duong_kinh_puly ?? 58) / 2;
      const dong = ts.dang_dong_khop !== false;
      const n = Math.max(2, Math.min(6, ts.so_vau ?? 4));
      return (
        <>
          <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          {Array.from({ length: n }).map((_, i) => {
            const a = (i / n) * Math.PI * 2;
            return (
              <rect
                key={i}
                x={r * 0.42}
                y={-5}
                width={r * 0.42}
                height={10}
                rx={2}
                transform={`rotate(${((a * 180) / Math.PI).toFixed(1)})`}
                fill={dong ? '#B47012' : '#94A3B8'}
                stroke="#FFFFFF"
                strokeWidth={0.9}
              />
            );
          })}
          <circle r={9} fill="#E2E8F0" stroke={vien} strokeWidth={1.1} />
          <circle r={3.5} fill="#334155" />
        </>
      );
    }

    case 'banh_ma_sat': {
      const r = (ts.duong_kinh_puly ?? 68) / 2;
      return (
        <>
          <circle r={r} fill="#3E4C59" stroke={vien} strokeWidth={sw} />
          <circle r={r - 6} fill={vl.mau_2d} stroke={vl.vien_2d} strokeWidth={1} />
          <line x1={0} y1={0} x2={r - 8} y2={0} stroke="#B47012" strokeWidth={2.5} />
          <circle r={8} fill="#E2E8F0" stroke={vien} strokeWidth={1} />
          <circle r={3.2} fill="#334155" />
        </>
      );
    }

    case 'banh_rang_con': {
      const r = tinh_ban_kinh_chia_banh_rang(ct) * 0.85;
      return (
        <>
          <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r * 0.42}
                y1={Math.sin(a) * r * 0.42}
                x2={Math.cos(a) * r}
                y2={Math.sin(a) * r}
                stroke={vl.vien_2d}
                strokeWidth={2}
              />
            );
          })}
          <circle r={r * 0.42} fill="#E2E8F0" stroke={vien} strokeWidth={1.2} />
          <circle r={3.5} fill="#334155" />
          <polygon points={`${r + 2},-10 ${r + 16},-16 ${r + 16},16 ${r + 2},10`} fill="#86B8E3" stroke="#1B558A" strokeWidth={1.3} />
        </>
      );
    }

    case 'truc_vit_banh_vit': {
      const r = tinh_ban_kinh_chia_banh_rang(ct) * 0.82;
      const so_dau_moi = Math.max(1, ts.so_dau_moi ?? 1);
      const so_rang = Math.max(4, ts.so_rang ?? 20);
      const d_goc_vit = (kq?.goc_rad ?? ct.goc_pha_rad) - ct.goc_pha_rad;
      const goc_banh_deg = ((d_goc_vit * (so_dau_moi / so_rang)) * 180) / Math.PI;
      const pha_ren = (((d_goc_vit / (Math.PI * 2)) % 1) + 1) % 1;
      const buoc_px = 12;
      const offset_ren = pha_ren * buoc_px;
      return (
        <>
          <g transform={`rotate(${goc_banh_deg.toFixed(2)})`}>
            <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} strokeDasharray="6 3" />
            <circle r={r * 0.65} fill="#F8FAFC" opacity={0.4} stroke={vl.vien_2d} strokeWidth={1} />
            <line x1={-r * 0.55} y1={0} x2={r * 0.55} y2={0} stroke={vl.vien_2d} strokeWidth={1.6} />
            <line x1={0} y1={-r * 0.55} x2={0} y2={r * 0.55} stroke={vl.vien_2d} strokeWidth={1.6} />
            <circle r={6} fill="#E2E8F0" stroke={vien} strokeWidth={1.1} />
          </g>
          {/* Hai gối đỡ giữ trục vít cố định nằm ngang */}
          <rect x={-r * 1.24} y={-r - 20} width={8} height={22} rx={2} fill="#64748B" stroke="#1E293B" strokeWidth={1} />
          <rect x={r * 1.24 - 8} y={-r - 20} width={8} height={22} rx={2} fill="#64748B" stroke="#1E293B" strokeWidth={1} />
          <rect x={-r * 1.15} y={-r - 16} width={r * 2.3} height={14} rx={4} fill="#C9D2DC" stroke="#334155" strokeWidth={1.3} />
          {[-2, -1, 0, 1, 2].map((i) => {
            const x = i * buoc_px + offset_ren - buoc_px * 0.5;
            if (Math.abs(x) > r * 1.02) return null;
            return (
              <line
                key={i}
                x1={x - 3}
                y1={-r - 16}
                x2={x + 3}
                y2={-r - 2}
                stroke="#334155"
                strokeWidth={1.6}
              />
            );
          })}
        </>
      );
    }

    case 'vit_me_dai_oc': {
      const L = ts.chieu_dai_vit ?? 136;
      const dich = Math.max(-L * 0.35, Math.min(L * 0.35, kq?.dich_chuyen_mm ?? 0));
      return (
        <>
          <rect x={-L * 0.5} y={-7} width={L} height={14} rx={2.5} fill="#C9D2DC" stroke="#334155" strokeWidth={1.3} />
          {Array.from({ length: Math.floor(L / 10) }).map((_, i) => {
            const x = -L * 0.5 + 6 + i * 10;
            return <line key={i} x1={x} y1={-7} x2={x + 4} y2={7} stroke="#475569" strokeWidth={1.2} />;
          })}
          <rect x={dich - 11} y={-15} width={22} height={30} rx={3} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          <circle cx={dich} cy={0} r={3.6} fill="#FFFFFF" stroke={vien} strokeWidth={1.2} />
        </>
      );
    }

    case 'cam_tru_ranh': {
      const L = ts.chieu_dai_cam_tru ?? 92;
      const h = (ts.ban_kinh_co_so ?? 28) * 1.4;
      const pha = Math.sin(kq?.goc_rad ?? 0);
      return (
        <>
          <rect x={-L * 0.5} y={-h * 0.5} width={L} height={h} rx={5} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          <path
            d={`M ${-L * 0.5} ${-h * 0.1} Q ${-L * 0.16} ${h * 0.38} 0 0 T ${L * 0.5} ${-h * 0.1}`}
            fill="none"
            stroke="#1F2933"
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <circle cx={pha * L * 0.28} cy={0} r={4.5} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.2} />
        </>
      );
    }

    case 'khop_cac_dang': {
      const lech = ((ts.goc_lech_do ?? 25) * Math.PI) / 180;
      const x2 = Math.cos(lech) * 42;
      const y2 = -Math.sin(lech) * 42;
      return (
        <>
          <line x1={-42} y1={0} x2={0} y2={0} stroke="#334155" strokeWidth={7} strokeLinecap="round" />
          <line x1={0} y1={0} x2={x2} y2={y2} stroke="#1B558A" strokeWidth={7} strokeLinecap="round" />
          <circle r={11} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" stroke="#B47012" strokeWidth={2.4} />
        </>
      );
    }

    case 'cap_banh_rang_cheo': {
      const r = tinh_ban_kinh_chia_banh_rang(ct) * 0.9;
      return (
        <>
          <circle r={r} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r * 0.55}
                y1={Math.sin(a) * r * 0.55}
                x2={Math.cos(a + 0.25) * r}
                y2={Math.sin(a + 0.25) * r}
                stroke={vl.vien_2d}
                strokeWidth={2.3}
              />
            );
          })}
          <circle r={r * 0.45} fill="#E2E8F0" stroke={vien} strokeWidth={1.1} />
          <circle r={3.5} fill="#334155" />
          <circle cx={Math.round(r * 0.6)} cy={0} r={3.4} fill="#B47012" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'lo_xo_xoan': {
      const r_max = ts.ban_kinh_lo_xo ?? 34;
      const vong = Math.max(2, Math.min(6, ts.so_vong_lo_xo ?? 4));
      const pts: string[] = [];
      const steps = vong * 28;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * vong * Math.PI * 2;
        const rr = 5 + t * (r_max - 5);
        pts.push(`${i === 0 ? 'M' : 'L'} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`);
      }
      return (
        <>
          <path d={pts.join(' ')} fill="none" stroke={vien} strokeWidth={2.6} strokeLinecap="round" />
          <circle r={4.5} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.2} />
          <circle cx={r_max} cy={0} r={3.5} fill="#0B63B6" stroke="#FFFFFF" strokeWidth={1} />
        </>
      );
    }

    case 'xy_lanh_piston': {
      const h = ts.hanh_trinh_mm ?? 64;
      const d = ts.duong_kinh_xy_lanh ?? 42;
      const dich = Math.max(-h * 0.35, Math.min(h * 0.35, kq?.dich_chuyen_mm ?? 0));
      return (
        <>
          <rect x={-h * 0.6} y={-d * 0.5} width={h * 1.2} height={d} rx={4} fill="#E2E8F0" stroke="#1B558A" strokeWidth={2} />
          <rect x={-h * 0.42} y={-d * 0.5 - 6} width={10} height={6} fill="#1B558A" />
          <rect x={h * 0.25} y={-d * 0.5 - 6} width={10} height={6} fill="#1B558A" />
          <rect x={dich - 10} y={-d * 0.42} width={20} height={d * 0.84} rx={2} fill="#3E4C59" stroke="#1F2933" strokeWidth={1.3} />
          <line x1={dich + 10} y1={0} x2={h * 0.85 + dich * 0.4} y2={0} stroke="#334155" strokeWidth={5.5} strokeLinecap="round" />
          <circle cx={dich} cy={0} r={3.6} fill="#B47012" stroke="#FFFFFF" strokeWidth={1.1} />
        </>
      );
    }

    case 'van_truot': {
      const h = ts.hanh_trinh_mm ?? 36;
      const dich = Math.max(-h * 0.4, Math.min(h * 0.4, kq?.dich_chuyen_mm ?? 0));
      return (
        <>
          <rect x={-44} y={-18} width={88} height={36} rx={4} fill={vl.mau_2d} stroke={vien} strokeWidth={sw} />
          {[-24, 0, 24].map((x) => (
            <rect key={x} x={x - 5} y={-24} width={10} height={6} fill="#7A5416" />
          ))}
          <rect x={dich - 22} y={-11} width={14} height={22} rx={2} fill="#334155" />
          <rect x={dich + 8} y={-11} width={14} height={22} rx={2} fill="#334155" />
          <line x1={dich - 22} y1={0} x2={52} y2={0} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
          <circle cx={dich} cy={0} r={3.5} fill="#FFFFFF" stroke="#334155" strokeWidth={1.2} />
        </>
      );
    }

    case 'bo_dieu_toc_watt': {
      const r_mo = 22 + (kq?.trang_thai_phu ?? 0.3) * 24;
      const y_qua = -8 + (kq?.trang_thai_phu ?? 0.3) * -10;
      return (
        <>
          <line x1={0} y1={-40} x2={0} y2={42} stroke="#334155" strokeWidth={4.5} strokeLinecap="round" />
          <path d={`M 0 -36 L ${-r_mo} ${y_qua} L 0 28 L ${r_mo} ${y_qua} Z`} fill="none" stroke="#1B558A" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={-r_mo} cy={y_qua} r={9} fill={vl.mau_2d} stroke="#7A5416" strokeWidth={1.5} />
          <circle cx={r_mo} cy={y_qua} r={9} fill={vl.mau_2d} stroke="#7A5416" strokeWidth={1.5} />
          <rect x={-9} y={20} width={18} height={14} rx={2.5} fill="#86B8E3" stroke="#1B558A" strokeWidth={1.4} />
        </>
      );
    }

    case 'phanh_dai_guoc': {
      const r = (ts.duong_kinh_puly ?? 66) / 2;
      const bo = ts.dang_dong_khop === true;
      const khe = bo ? 3 : 8;
      return (
        <>
          <circle r={r} fill="#C9D2DC" stroke="#475569" strokeWidth={1.6} />
          <path
            d={`M ${-(r + khe) * 0.72} ${-(r + khe) * 0.72} A ${r + khe} ${r + khe} 0 0 0 ${-(r + khe) * 0.72} ${(r + khe) * 0.72}`}
            fill="none"
            stroke={bo ? '#C43B29' : '#3E4C59'}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d={`M ${(r + khe) * 0.72} ${-(r + khe) * 0.72} A ${r + khe} ${r + khe} 0 0 1 ${(r + khe) * 0.72} ${(r + khe) * 0.72}`}
            fill="none"
            stroke={bo ? '#C43B29' : '#3E4C59'}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <circle r={6} fill="#E2E8F0" stroke="#475569" strokeWidth={1.1} />
        </>
      );
    }

    default:
      return null;
  }
}
