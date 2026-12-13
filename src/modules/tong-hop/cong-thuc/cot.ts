// Cấu hình cột báo cáo (T1055 mục 8.7): cột mặc định KN KT DN LK CK, cột tính C01 đến C99.
// Chữ ký đã chốt cho màn T1057, T1059. Thân hàm có dòng "chưa làm" do lõi T1057 viết tiếp.
import type { CotBaoCao } from './kieu'

/** Năm cột mặc định của phần mềm, mã cố định. Bản sao dùng làm khung cho mọi báo cáo */
export const COT_MAC_DINH: readonly CotBaoCao[] = [
  { id: 'KN', ma: 'KN', ten: 'Kỳ này', kieu: 'ky', ky: 'kyNay', dinhDang: 'so', hien: true },
  { id: 'KT', ma: 'KT', ten: 'Kỳ trước', kieu: 'ky', ky: 'kyTruoc', dinhDang: 'so', hien: false },
  { id: 'DN', ma: 'DN', ten: 'Đầu năm', kieu: 'ky', ky: 'dauNam', dinhDang: 'so', hien: false },
  { id: 'LK', ma: 'LK', ten: 'Luỹ kế từ đầu năm', kieu: 'ky', ky: 'luyKe', dinhDang: 'so', hien: false },
  { id: 'CK', ma: 'CK', ten: 'Cùng kỳ năm trước', kieu: 'ky', ky: 'cungKyNamTruoc', dinhDang: 'so', hien: false },
]

/** Tên hàm dùng được trong công thức cột, theo thứ tự hiện trên thanh chip */
export const HAM_COT: readonly string[] = ['IF', 'AND', 'OR', 'ABS', 'ROUND', 'MIN', 'MAX']

export interface DongBangHam { cachViet: string; yNghia: string; viDu: string }
/** Bảng hàm mở từ nút "Xem bảng hàm" */
export const BANG_HAM: readonly DongBangHam[] = []

/** Mã cột tính trống nhỏ nhất C01 đến C99; đủ 99 cột thì null */
export function maCotMoi(ds: readonly CotBaoCao[]): string | null {
  for (let n = 1; n <= 99; n++) {
    const ma = 'C' + String(n).padStart(2, '0')
    if (!ds.some(c => c.ma === ma)) return ma
  }
  return null
}

/** Cột lên báo cáo: cột mặc định trước, cột tính sau, giữ thứ tự trong ds, chỉ cột hien */
export function cotHien(ds: readonly CotBaoCao[]): CotBaoCao[] {
  return [...ds.filter(c => c.kieu === 'ky'), ...ds.filter(c => c.kieu === 'phepTinh')].filter(c => c.hien)
}

/** Lỗi của một cột, '' là đúng. Gồm: cú pháp, mã không có, vòng, cột được dùng đang lỗi, % mà cộng dồn */
export function loiCot(_ds: readonly CotBaoCao[], _cot: CotBaoCao): string {
  return '' // chưa làm
}

/** Đọc công thức bằng tên cột: 'KN - KT' thành 'Kỳ này − Kỳ trước' */
export function docCongThuc(_ds: readonly CotBaoCao[], bieuThuc: string): string {
  return bieuThuc // chưa làm
}

/** Các cột có công thức nhắc tới mã này, để chặn xoá */
export function cotDangDung(_ds: readonly CotBaoCao[], _ma: string): CotBaoCao[] {
  return [] // chưa làm
}

/** Gợi ý mã cột khi gõ: khớp đầu mã hoặc tên cột, không phân biệt dấu */
export function goiYMa(_ds: readonly CotBaoCao[], _chuoi: string): CotBaoCao[] {
  return [] // chưa làm
}
