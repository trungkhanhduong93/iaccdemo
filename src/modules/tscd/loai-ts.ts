// Danh mục loại tài sản cố định và định khoản mặc định theo TT133 / TT99 (T1128).
import type { CheDo } from '../../app/che-do'
import type { TaiSan } from '../../data/tai-san'
import { getAllCatalogRows } from '../../ui/generic/danhMucStore'

export interface LoaiTs {
  ma: string
  ten: string
  soThang: number
  tk133: [string, string, string]
  tk99: [string, string, string]
}

export const LOAI_MAU: LoaiTs[] = [
  { ma: 'NCVK', ten: 'Nhà cửa, vật kiến trúc', soThang: 300, tk133: ['2111', '2141', '6422'], tk99: ['2111', '2141', '6424'] },
  { ma: 'MMTB', ten: 'Máy móc, thiết bị', soThang: 48, tk133: ['2111', '2141', '6422'], tk99: ['2112', '2141', '6424'] },
  { ma: 'PTVT', ten: 'Phương tiện vận tải', soThang: 72, tk133: ['2111', '2141', '6422'], tk99: ['2113', '2141', '6424'] },
  { ma: 'TBQL', ten: 'Thiết bị, dụng cụ quản lý', soThang: 36, tk133: ['2111', '2141', '6422'], tk99: ['2114', '2141', '6424'] },
  { ma: 'VOHINH', ten: 'Tài sản cố định vô hình', soThang: 36, tk133: ['2113', '2143', '6422'], tk99: ['2135', '2143', '6424'] },
]

function tkTheoCheDo(r: Record<string, unknown>, cheDo: CheDo): { tkNg: string; tkHm: string; tkCp: string } {
  const cap = cheDo === 'TT99' ? r.tk99 : r.tk133
  if (Array.isArray(cap) && cap.length >= 3) {
    return { tkNg: String(cap[0] ?? ''), tkHm: String(cap[1] ?? ''), tkCp: String(cap[2] ?? '') }
  }
  if (typeof r.tkNg === 'string' || typeof r.tkHm === 'string' || typeof r.tkCp === 'string') {
    return { tkNg: String(r.tkNg ?? ''), tkHm: String(r.tkHm ?? ''), tkCp: String(r.tkCp ?? '') }
  }
  const mau = LOAI_MAU.find(x => x.ma === r.ma)
  const macDinh = mau ? (cheDo === 'TT99' ? mau.tk99 : mau.tk133) : ['', '', '']
  return { tkNg: macDinh[0], tkHm: macDinh[1], tkCp: macDinh[2] }
}

/** Danh sách loại TSCĐ theo chế độ kế toán, đọc từ danh mục 1.13 và rơi về LOAI_MAU khi chưa có cấu hình */
export function dsLoaiTs(cheDo: CheDo): { ma: string; ten: string; soThang: number; tkNg: string; tkHm: string; tkCp: string }[] {
  const dm113 = getAllCatalogRows('1.13')
  const nguon = dm113.length > 0 ? dm113 : getAllCatalogRows('tscd/1-13')
  const hopLe = nguon.filter(r => String(r.ma ?? '').trim() !== '' && Number(r.soThang) > 0)
  if (hopLe.length > 0) {
    return hopLe.map(r => ({
      ma: String(r.ma),
      ten: String(r.ten ?? r.ma),
      soThang: Number(r.soThang),
      ...tkTheoCheDo(r, cheDo),
    }))
  }
  return LOAI_MAU.map(l => {
    const [tkNg, tkHm, tkCp] = cheDo === 'TT99' ? l.tk99 : l.tk133
    return { ma: l.ma, ten: l.ten, soThang: l.soThang, tkNg, tkHm, tkCp }
  })
}

/** Tra thông tin loại TSCĐ theo mã và chế độ */
export function loaiTheoMa(
  ma: string,
  cheDo: CheDo,
): { ten: string; soThang: number; tkNg: string; tkHm: string; tkCp: string } | undefined {
  const found = dsLoaiTs(cheDo).find(x => x.ma === ma)
  if (!found) return undefined
  return { ten: found.ten, soThang: found.soThang, tkNg: found.tkNg, tkHm: found.tkHm, tkCp: found.tkCp }
}

/** Lấy bộ 3 tài khoản (nguyên giá, hao mòn, chi phí) của thẻ; trường undefined mới lấy theo loại */
export function tkCuaThe(ts: TaiSan, cheDo: CheDo): { ng: string; hm: string; cp: string } {
  const l = loaiTheoMa(ts.loai, cheDo)
  return {
    ng: ts.tkNg !== undefined ? ts.tkNg : (l?.tkNg ?? ''),
    hm: ts.tkHm !== undefined ? ts.tkHm : (l?.tkHm ?? ''),
    cp: ts.tkCp !== undefined ? ts.tkCp : (l?.tkCp ?? ''),
  }
}
