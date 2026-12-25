// Danh mục loại tài sản cố định và định khoản mặc định theo TT133 / TT99 (T1128).
import type { CheDo } from '../../app/che-do'
import type { TaiSan } from '../../data/tai-san'
import { baoDoiDanhMuc, getAllCatalogRows } from '../../ui/generic/danhMucStore'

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

const suaMau = new Map<string, Record<string, unknown>>()

/** Lưu thay đổi một dòng loại TSCĐ mẫu khi người dùng sửa qua form 1.13 */
export function luuLoaiMau(val: Record<string, unknown>): void {
  const ma = String(val.ma ?? '').trim()
  if (!ma || !LOAI_MAU.some(l => l.ma === ma)) return
  suaMau.set(ma, { ...val })
  baoDoiDanhMuc()
}

function tkTheoCheDo(r: Record<string, unknown>, cheDo: CheDo): { tkNg: string; tkHm: string; tkCp: string } {
  const mau = LOAI_MAU.find(x => x.ma === r.ma)
  const macDinh = mau ? (cheDo === 'TT99' ? mau.tk99 : mau.tk133) : undefined
  if (typeof r.tkNg === 'string' || typeof r.tkHm === 'string' || typeof r.tkCp === 'string') {
    return {
      tkNg: String(r.tkNg ?? macDinh?.[0] ?? ''),
      tkHm: String(r.tkHm ?? macDinh?.[1] ?? ''),
      tkCp: String(r.tkCp ?? macDinh?.[2] ?? ''),
    }
  }
  const cap = cheDo === 'TT99' ? r.tk99 : r.tk133
  if (Array.isArray(cap) && cap.length >= 3) {
    return { tkNg: String(cap[0] ?? ''), tkHm: String(cap[1] ?? ''), tkCp: String(cap[2] ?? '') }
  }
  return { tkNg: macDinh?.[0] ?? '', tkHm: macDinh?.[1] ?? '', tkCp: macDinh?.[2] ?? '' }
}

/** Danh sách 5 loại TSCĐ mẫu đã áp các chỉnh sửa trong phiên theo chế độ kế toán */
export function dsLoaiMau(
  cheDo: CheDo,
): { ma: string; ten: string; soThang: number; tkNg: string; tkHm: string; tkCp: string; _tt?: number }[] {
  return LOAI_MAU.map(l => {
    const sua = suaMau.get(l.ma)
    if (sua) {
      return {
        ma: l.ma,
        ten: String(sua.ten ?? l.ten),
        soThang: Number(sua.soThang) > 0 ? Number(sua.soThang) : l.soThang,
        ...tkTheoCheDo(sua, cheDo),
        ...(sua._tt !== undefined ? { _tt: Number(sua._tt) } : {}),
      }
    }
    const [tkNg, tkHm, tkCp] = cheDo === 'TT99' ? l.tk99 : l.tk133
    return { ma: l.ma, ten: l.ten, soThang: l.soThang, tkNg, tkHm, tkCp }
  })
}

/** Danh sách loại TSCĐ theo chế độ kế toán, gộp dòng mẫu đã sửa và dòng thêm mới từ 1.13 */
export function dsLoaiTs(cheDo: CheDo): { ma: string; ten: string; soThang: number; tkNg: string; tkHm: string; tkCp: string }[] {
  const gop = new Map<string, { ma: string; ten: string; soThang: number; tkNg: string; tkHm: string; tkCp: string }>()
  for (const l of dsLoaiMau(cheDo)) {
    gop.set(l.ma, { ma: l.ma, ten: l.ten, soThang: l.soThang, tkNg: l.tkNg, tkHm: l.tkHm, tkCp: l.tkCp })
  }
  for (const r of getAllCatalogRows('1.13')) {
    const ma = String(r.ma ?? '').trim()
    const soThang = Number(r.soThang)
    if (!ma || !(soThang > 0)) continue
    gop.set(ma, {
      ma,
      ten: String(r.ten ?? ma),
      soThang,
      ...tkTheoCheDo(r, cheDo),
    })
  }
  return [...gop.values()]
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
