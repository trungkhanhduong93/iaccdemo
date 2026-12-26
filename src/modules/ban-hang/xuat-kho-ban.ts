// Quy tắc xuất kho của hàng bán. Chứng từ Bán hàng lập tay: hàng có tích Theo dõi tồn kho thì xuất kho ngay khi lưu chứng từ;
// hàng không theo dõi tồn kho là Thành phẩm có công thức chế biến thì xuất ở màn Xuất kho bán hàng; hàng khác không xuất kho.
// Bán hàng POS: hàng theo dõi tồn kho cũng xuất ở màn Xuất kho bán hàng, chứng từ POS không ghi giá vốn (QD154).
// Hoá đơn bán hàng 3.1.2 không ghi nhận xuất kho. File nhỏ, chỉ đọc danh mục, để form chung và dữ liệu kho dùng được mà không vòng import.
import { getAllCatalogRows } from '../../ui/generic/danhMucStore'
import { HANG } from '../../data/mock'
import { BAN_THANG } from './giam-thue'

const dmHang = (ma?: string) => (ma ? getAllCatalogRows('1.2').find(x => String(x.ma ?? '') === ma) : undefined)
const tich = (v: unknown) => v === true || v === 1 || v === '1'

/** Hàng có tích Theo dõi tồn kho trong danh mục hàng hoá */
export function theoDoiTonKho(ma?: string): boolean {
  const r = dmHang(ma)
  return r && r.tonKho !== undefined ? tich(r.tonKho) : Boolean(HANG.find(h => h.ma === ma)?.tonKho)
}

/** Loại hàng hoá trong danh mục; món mẫu chưa khai loại: hàng bán thẳng hoặc thành phẩm như màn danh mục */
export function loaiHangBan(ma?: string): string {
  const loai = String(dmHang(ma)?.loai ?? '')
  if (loai) return loai
  return ma && HANG.some(h => h.ma === ma) ? (BAN_THANG.has(ma) ? 'Hàng bán thẳng' : 'Thành phẩm') : ''
}

/** Món đi vào Xuất kho bán hàng: thành phẩm không theo dõi tồn kho */
export const xuatTheoDinhLuong = (ma?: string) => !theoDoiTonKho(ma) && loaiHangBan(ma) === 'Thành phẩm'

/** Hàng của đơn POS (gói Plus, Pro) đi vào Xuất kho bán hàng: hàng theo dõi tồn kho và món có công thức (QD154) */
export const posXuatKho = (ma?: string) => theoDoiTonKho(ma) || xuatTheoDinhLuong(ma)
