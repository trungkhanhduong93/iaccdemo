import type { Row } from '../types'
import { addCatalogRow, getAllCatalogRows } from '../../ui/generic/danhMucStore'

/** Mỗi cửa hàng là một đối tượng nội bộ ở Danh mục đối tượng để ghi nhận công nợ nội bộ (TK 136) khi bán nội bộ.
 *  Mã đối tượng tự sinh theo thông tin cửa hàng: CH + mã POS (cửa hàng mẫu) hoặc CH + mã cửa hàng (cửa hàng lên sổ thêm) */
export const maDoiTuongCuaHang = (c: { id: string; posId?: string }) => `CH${c.posId ?? c.id.toUpperCase()}`

export function dongDoiTuongCuaHang(c: { id: string; ten: string; posId?: string }): Row {
  return { ma: maDoiTuongCuaHang(c), ten: c.ten, mst: '', kieuDt: 'Tổ chức', nhom: 'Cửa hàng', loai: 'Cửa hàng nội bộ', dktt: 'Công nợ nội bộ', tkCn: '136', dongY: true, _tuSinh: true, _cuaHangId: c.id }
}

/** Đồng bộ cửa hàng: cửa hàng nào chưa có đối tượng thì sinh thêm, đã có thì bỏ qua */
export function dongBoDoiTuongCuaHang(ds: { id: string; ten: string; posId?: string }[]) {
  const co = new Set(getAllCatalogRows('1.5').map(r => String(r.ma)))
  for (const c of ds) if (!co.has(maDoiTuongCuaHang(c))) addCatalogRow('1.5', dongDoiTuongCuaHang(c))
}
