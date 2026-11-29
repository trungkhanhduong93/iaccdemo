// Công việc ngầm định của kho (danh mục Kho 1.8, gói Pro): chứng từ bán hàng, mua hàng, kho hàng xuất, nhập từ kho nào
// thì dòng chi tiết lấy Công việc ngầm định của kho đó, người dùng chọn lại được ở từng dòng.
import { getAllCatalogRows } from '../../ui/generic/danhMucStore'

const chu = (v: unknown) => String(v ?? '').trim()

/** Mã công việc (danh mục 1.7) ngầm định của kho theo tên kho; kho không khai công việc thì rỗng */
export function congViecCuaKho(tenKho: string): string {
  if (!tenKho) return ''
  const kho = getAllCatalogRows('1.8').find(r => chu(r.ten) === tenKho)
  const cv = chu(kho?.congViec)
  if (!cv) return ''
  const r = getAllCatalogRows('1.7').find(x => chu(x.ma) === cv || chu(x.ten) === cv)
  return chu(r?.ma)
}
