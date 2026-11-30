// Tham chiếu kho xuất khi đồng bộ chứng từ bán hàng POS về: mỗi dòng (POS ID - Cửa hàng, Nhóm hàng hoá) trỏ tới một Kho xuất.
// Món bán thuộc nhóm hàng nào thì nguyên vật liệu theo công thức chế biến ở phiếu Xuất kho định lượng xuất từ kho đó.
// Không có dòng khai báo thì xuất ở Kho chung của cửa hàng.
import { CUA_HANG } from '../../data/mock'
import { getAllCatalogRows } from '../../ui/generic/danhMucStore'
import { DS_KHO_18, KHO_CHUNG } from './data'

const chu = (v: unknown) => String(v ?? '').trim()

/** Nhãn cửa hàng trong danh mục: "POS ID - Tên cửa hàng" */
export const nhanCuaHangPos = (c: { posId?: string; ten: string }) => `${c.posId} - ${c.ten}`
export const DS_CUA_HANG_POS = CUA_HANG.map(nhanCuaHangPos)

/** Cửa hàng theo nhãn "POS ID - Tên" */
const cuaHangTheoNhan = (nhan: unknown) => CUA_HANG.find(c => nhanCuaHangPos(c) === chu(nhan))

/** Tên Kho chung của cửa hàng: kho mặc định khi chưa khai tham chiếu */
export const khoChungCua = (tenCuaHang: string) => KHO_CHUNG.find(k => k.cn === tenCuaHang)?.ten ?? `Kho chung ${tenCuaHang}`

/** Kho chọn được cho một cửa hàng: Kho chung, kho bếp, kho bar của cửa hàng đó (kể cả kho thêm trong phiên) */
export function dsKhoCuaHang(nhanCh: unknown): string[] {
  const ch = cuaHangTheoNhan(nhanCh)
  if (!ch) return []
  const kho = [...DS_KHO_18, ...getAllCatalogRows('1.8').filter(r => !DS_KHO_18.some(k => k.ma === r.ma))]
  return [...new Set(kho.filter(k => chu(k.cn) === ch.ten || chu(k.cn) === ch.ngan).map(k => chu(k.ten)))]
}

/** Dòng mẫu: đồ uống xuất ở kho bar, món ăn xuất ở kho bếp (cửa hàng có kho đó); nhóm còn lại xuất Kho chung */
export const THAM_CHIEU_KHO_MAU = CUA_HANG.flatMap(c => [
  ...(c.kho.find(k => k.startsWith('Kho bar')) ? [{ cn: c, nhom: 'Đồ uống', kho: c.kho.find(k => k.startsWith('Kho bar'))! }] : []),
  { cn: c, nhom: 'Món chính', kho: c.kho[0] },
]).map((x, i) => ({
  ma: `TCK${String(i + 1).padStart(2, '0')}`, cuaHang: nhanCuaHangPos(x.cn), nhomHang: x.nhom, khoXuat: x.kho, _tt: 1,
}))

/** Kho xuất của món bán khi đồng bộ từ POS: theo (cửa hàng, nhóm hàng của món); không khai thì Kho chung của cửa hàng */
export function khoXuatPos(tenCuaHang: string, maMon?: string): string {
  const macDinh = khoChungCua(tenCuaHang)
  const ch = CUA_HANG.find(c => c.ten === tenCuaHang)
  if (!ch || !maMon) return macDinh
  const nhom = chu(getAllCatalogRows('1.2').find(r => chu(r.ma) === maMon)?.nhom)
  if (!nhom) return macDinh
  const r = getAllCatalogRows('tham-chieu-kho').find(x => x._tt !== 0 && x._tt !== '0' && chu(x.cuaHang) === nhanCuaHangPos(ch) && chu(x.nhomHang) === nhom && chu(x.khoXuat))
  return r ? chu(r.khoXuat) : macDinh
}
