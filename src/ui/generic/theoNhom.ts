// Gói Standard: ngành nghề và tỷ lệ thuế của hàng hoá lấy theo nhóm hàng hoá, không chọn lại ở hàng hoá
import type { Row } from '../../modules/types'
import { dienNganhDn, dienNganhNghe } from '../../modules/danh-muc/truong-dm'
import { getAllCatalogRows } from './danhMucStore'

export function theoNhom(r: Row): Row {
  const g = getAllCatalogRows('nhom-hang-hoa').find(n => n.ten === r.nhom)
  const nn = String(g?.nganhNghe ?? ''), nd = String(g?.nganhNgheDn ?? '')
  return { ...r, nganhNghe: nn, ...dienNganhNghe(nn), nganhNgheDn: nd, ...dienNganhDn(nd) }
}
