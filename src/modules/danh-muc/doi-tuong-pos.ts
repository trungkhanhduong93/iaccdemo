import type { Row } from '../types'
import { addCatalogRow, getAllCatalogRows, sinhMaKeTiep } from '../../ui/generic/danhMucStore'

/** Khách hàng trên đơn Bán hàng POS (khách lấy hoá đơn GTGT) */
export interface KhachPos { ten: string; mst?: string; diaChi?: string; nguoiMua?: string }

/** Đồng bộ đối tượng từ Bán hàng POS: khách chưa có trong Danh mục đối tượng (khớp mã số thuế, hoặc tên khi không có mã số thuế) thì tự thêm
 *  thành Khách hàng, Tk công nợ 131. Trả về các khách mới thêm */
export function dongBoKhachTuPos(ds: (KhachPos | null | undefined)[]): KhachPos[] {
  const chuan = (v?: string) => (v ?? '').trim().toLowerCase()
  const them: KhachPos[] = []
  for (const k of ds) {
    if (!k?.ten) continue
    const co = getAllCatalogRows('1.5').some(r => (k.mst ? chuan(String(r.mst ?? '')) === chuan(k.mst) : false) || chuan(String(r.ten ?? '')) === chuan(k.ten))
    if (co) continue
    const dong: Row = {
      ma: sinhMaKeTiep('1.5', { loai: 'Khách hàng' }, getAllCatalogRows('1.5')), ten: k.ten, mst: k.mst ?? '', diaChi: k.diaChi ?? '',
      kieuDt: 'Tổ chức', loai: 'Khách hàng', nhom: 'Khách công ty', tkCn: '131', dongY: true, _tuSinh: true, _tuPos: true,
    }
    addCatalogRow('1.5', dong)
    them.push(k)
  }
  return them
}
