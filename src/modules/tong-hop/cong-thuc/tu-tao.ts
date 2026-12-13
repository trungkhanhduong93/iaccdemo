// Báo cáo quản trị tự tạo (T1059): lưu theo đơn vị, mã 'tu-tao:<id>'. Thiết kế mục 8.6.
import type { CheDo, MaMau, MauBaoCao } from './kieu'
import { COT_MAC_DINH } from './cot'
import { MAU_GOC } from './mau-goc'

const KHOA = (donVi: string) => `ct-bc-tu-tao:${donVi}`
const chep = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T

export interface GoiYTuTao { khoa: string; ten: string; moTa: string }
/** Mẫu gợi ý ở hộp Tạo báo cáo, ngoài "Trống" và "Chép từ B02" */
export const GOI_Y_TU_TAO: readonly GoiYTuTao[] = []

export function docBaoCaoTuTao(donVi: string): MauBaoCao[] {
  try {
    const ds = JSON.parse(localStorage.getItem(KHOA(donVi)) || '[]') as MauBaoCao[]
    return Array.isArray(ds) ? ds : []
  } catch {
    return []
  }
}

/** Thêm mới hoặc ghi đè báo cáo cùng mã */
export function luuBaoCaoTuTao(donVi: string, mau: MauBaoCao): void {
  const ds = docBaoCaoTuTao(donVi).filter(m => m.ma !== mau.ma)
  localStorage.setItem(KHOA(donVi), JSON.stringify([...ds, chep(mau)]))
}

export function xoaBaoCaoTuTao(donVi: string, ma: MaMau): void {
  localStorage.setItem(KHOA(donVi), JSON.stringify(docBaoCaoTuTao(donVi).filter(m => m.ma !== ma)))
}

/** nguon: 'trong', 'chepB02' hoặc khoa của GOI_Y_TU_TAO. Chưa lưu, gọi luuBaoCaoTuTao để lưu */
export function taoBaoCaoMoi(ten: string, nguon: string, cheDo: CheDo): MauBaoCao {
  const ma = 'tu-tao:' + Date.now().toString(36)
  const b02 = MAU_GOC[(cheDo === 'TT133' ? 'TT133' : 'TT99') + ':B02']
  if (nguon === 'chepB02' && b02) return { ...chep(b02), ma, ten, loai: 'tuTao', phienBanGoc: 1 }
  return { ma, ten, loai: 'tuTao', phienBanGoc: 1, cot: chep([...COT_MAC_DINH]), dong: [] }
}
