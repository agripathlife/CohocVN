// Bộ lưu trữ cục bộ (local-first) cho dự án .cokhi

import { cap_nhat_cong_noi, type DuAnCoKhi } from './kieu_du_lieu';

const KHOA_LUU_TRU = 'co_hoc_vn_du_an_hien_tai_v1';

export function luu_du_an_cuc_bo(du_an: DuAnCoKhi): void {
  try {
    localStorage.setItem(KHOA_LUU_TRU, JSON.stringify(du_an));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt đầy hoặc bị chặn
  }
}

export function doc_du_an_cuc_bo(): DuAnCoKhi | null {
  try {
    const raw = localStorage.getItem(KHOA_LUU_TRU);
    if (!raw) return null;
    const data = JSON.parse(raw) as unknown;
    return xac_thuc_du_an_cokhi(data);
  } catch {
    return null;
  }
}

export function xac_thuc_du_an_cokhi(du_lieu: unknown): DuAnCoKhi | null {
  if (!du_lieu || typeof du_lieu !== 'object') return null;
  const obj = du_lieu as Partial<DuAnCoKhi>;
  if (!Array.isArray(obj.chi_tiet) || !Array.isArray(obj.rang_buoc)) return null;

  // Chuẩn hóa lại cổng nối để đảm bảo tương thích kể cả khi file nhập tay bị thiếu
  const chi_tiet_chuan = obj.chi_tiet.map((ct) => ({
    ...ct,
    cong_noi:
      Array.isArray(ct.cong_noi) && ct.cong_noi.length > 0
        ? ct.cong_noi
        : cap_nhat_cong_noi(ct),
  }));

  return {
    phien_ban: '1.1',
    he_don_vi: 'mm',
    ten_co_cau: typeof obj.ten_co_cau === 'string' ? obj.ten_co_cau : 'Cơ cấu chưa đặt tên',
    mo_ta: typeof obj.mo_ta === 'string' ? obj.mo_ta : '',
    ghi_chu_goi_y: typeof obj.ghi_chu_goi_y === 'string' ? obj.ghi_chu_goi_y : undefined,
    chi_tiet: chi_tiet_chuan,
    rang_buoc: obj.rang_buoc,
    nguon_dong: Array.isArray(obj.nguon_dong) ? obj.nguon_dong : [],
    theo_doi_quy_dao: Array.isArray(obj.theo_doi_quy_dao) ? obj.theo_doi_quy_dao : [],
    day_thung: Array.isArray(obj.day_thung) ? obj.day_thung : [],
  };
}

export function xuat_tep_cokhi(du_an: DuAnCoKhi): void {
  const ten_tep =
    du_an.ten_co_cau
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'co_cau';

  const blob = new Blob([JSON.stringify(du_an, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${ten_tep}.cokhi`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function nhap_tep_cokhi(file: File): Promise<DuAnCoKhi> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const du_an = xac_thuc_du_an_cokhi(parsed);
        if (!du_an) {
          reject(new Error('Tệp .cokhi không đúng định dạng cơ cấu hợp lệ.'));
          return;
        }
        resolve(du_an);
      } catch {
        reject(new Error('Không thể đọc nội dung JSON trong tệp .cokhi.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp từ máy.'));
    reader.readAsText(file, 'utf-8');
  });
}
