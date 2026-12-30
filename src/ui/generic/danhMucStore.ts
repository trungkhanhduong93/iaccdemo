// Kho lưu trữ danh mục dùng chung giữa CatalogScreen, ChonDanhMuc và mobile (T347)
import { useSyncExternalStore } from 'react'
import type { Row, ScreenDef } from '../../modules/types'
import { CCDC_HANG, HANG, KHACH, KHO, LY_DO, NCC, NHAN_VIEN, NVL, ganLyDo, dungCho } from '../../data/mock'
import type { Session } from '../../app/session'
import { DON_VI_TINH, DS_KHO_18,DS_CONG_VIEC_17, DS_MUC_CHI_PHI_16, DS_QUY_TIEN_112, NHOM_HANG, NHOM_DOI_TUONG } from '../../modules/danh-muc/data'
import { TRUONG_DM, type CauHinhDM } from '../../modules/danh-muc/truong-dm'

const daThemRows = new Map<string, Row[]>()
const ghiDeRows = new Map<string, Map<string, Row>>() // bản ghi đè theo mã cho dòng mẫu (T892)
const danhDauMap = new Map<string, { moi: Set<string>; sua: Set<string> }>() // đánh dấu dòng vừa nhập Excel (T892)
const listeners = new Set<() => void>()
let version = 0

function emitChange() {
  version++
  listeners.forEach(l => l())
}
/** Báo kho danh mục đã đổi để các màn vẽ lại, dùng khi dữ liệu mẫu của màn được sửa tại chỗ (thẻ chi phí phân bổ) */
export const baoDoiDanhMuc = emitChange
/** Số lần kho danh mục đã đổi, cho nơi nhớ sẵn kết quả ngoài React (T1112) */
export const lanDoiDanhMuc = () => version

/** Chuẩn hoá mã danh mục về mã chuẩn (1.2, 1.3, 1.5, 1.6, 1.7, 1.8, 1.12, 1.16) */
export function chieuKhoa(dm: string): string {
  const k = dm.toLowerCase().trim()
  if (k.startsWith('nhom-') || k.includes('nhóm')) return dm
  if (k === '1.5' || k === '1-5' || k === 'doituong' || k === 'kh' || k === 'ncc' || k === 'nv' || k.includes('đối tượng') || k.includes('doi-tuong')) return '1.5'
  if (k === '1.2' || k === '1-2' || k === 'hang' || k === 'nvl' || k === 'ccdc' || k.includes('hàng') || k.includes('nguyên vật liệu')) return '1.2'
  if (k === '1.6' || k === '1-6' || k === 'khoanmuc' || k.includes('mục chi phí') || k.includes('khoản mục')) return '1.6'
  if (k === '1.8' || k === '1-8' || k === 'kho' || k.includes('kho')) return '1.8'
  if (k === '1.12' || k === '1-12' || k === 'quy' || k === 'quytm' || k === 'tknh' || k.includes('quỹ')) return '1.12'
  if (k === '1.16' || k === '1-16' || k === 'lydo' || k.startsWith('ly:') || k.includes('lý do') || k.includes('nghiệp vụ')) return '1.16'
  if (k === '1.7' || k === '1-7' || k === 'congviec' || k.includes('công việc')) return '1.7'
  if (k === '1.3' || k === '1-3' || k === 'dvt' || k.includes('đơn vị tính')) return '1.3'
  return dm
}

/** Lấy các dòng dữ liệu mẫu cơ bản của danh mục */
export function getBaseCatalogRows(normKey: string): Row[] {
  if (normKey === '1.5') {
    return [
      ...KHACH.map(x => ({ ...x, loai: 'Khách hàng', dongY: true, _tt: 1 })),
      ...NCC.map(x => ({ ...x, loai: 'Nhà cung cấp', dongY: true, _tt: 1 })),
      ...NHAN_VIEN.map(x => ({ ...x, loai: 'Nhân viên', dongY: true, _tt: 1 })),
    ]
  }
  if (normKey === '1.2') {
    return [
      ...HANG.map(h => ({ ...h, _tt: 1 })),
      ...NVL.map(h => ({ ...h, _tt: 1 })),
      ...CCDC_HANG.map(h => ({ ...h, _tt: 1 })),
    ]
  }
  if (normKey === '1.8') {
    return DS_KHO_18.map(k => ({ ...k }))
  }
  if (normKey === '1.12') {
    return DS_QUY_TIEN_112.map(q => ({ ...q, _tt: 1 }))
  }
  if (normKey === '1.16') {
    return LY_DO.map(l => ({ ...l, _tt: 1 }))
  }
  if (normKey === '1.6') {
    return DS_MUC_CHI_PHI_16.map(m => ({ ...m, _tt: 1 }))
  }
  if (normKey === '1.7') {
    return DS_CONG_VIEC_17.map(c => ({ ...c, _tt: 1 }))
  }
  if (normKey === '1.3') {
    return DON_VI_TINH.map(([ma, ten, mota]) => ({ ma, ten, mota, _tt: 1 }))
  }
  if (normKey === 'nhom-hang-hoa') {
    return NHOM_HANG.map(x => ({ ...x, _tt: 1 }))
  }
  if (normKey === 'nhom-doi-tuong') {
    return NHOM_DOI_TUONG.map(x => ({ ...x, _tt: 1 }))
  }
  return []
}

/** Áp bản ghi đè lên các dòng mẫu của danh mục (T892) */
export function apGhiDe(dm: string, rows: Row[]): Row[] {
  const normKey = chieuKhoa(dm)
  const map = ghiDeRows.get(normKey)
  if (!map || map.size === 0) return rows
  return rows.map(r => {
    const ma = String(r.ma ?? '').trim()
    const ghiDe = map.get(ma)
    return ghiDe ? { ...r, ...ghiDe } : r
  })
}

/** Lấy tất cả dòng (mẫu + đã thêm trong phiên) của danh mục */
export function getAllCatalogRows(dm: string): Row[] {
  const normKey = chieuKhoa(dm)
  const base = apGhiDe(normKey, getBaseCatalogRows(normKey))
  const added = daThemRows.get(normKey) ?? []
  return [...base, ...added]
}

/** Hook lấy version kho danh mục, kích hoạt vẽ lại khi có bất kỳ thay đổi nào (T892) */
export function useCatalogVersion(): number {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => version)
}

/** Hook lấy các dòng đã thêm của một danh mục trong phiên */
export function useAddedCatalogRows(dm: string): Row[] {
  useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => version)
  return daThemRows.get(chieuKhoa(dm)) ?? []
}

function tichLyChi(ten: string | undefined, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>, k: 'chiPhi' | 'phanBo'): boolean {
  if (!ten) return false
  const r = getAllCatalogRows('1.16').find(x => (x.ten === ten || x.ma === ten) && dungCho(x.dung, 'Chi tiền'))
  const v = r ? ganLyDo(r, s)[k] : undefined
  return v === 1 || v === true || v === '1'
}

/** Lý do chi (theo tên) có tích Chi phí phân bổ nhiều kỳ, kể cả lý do thêm, sửa trong phiên: phiếu chi lý do này gợi ý tạo thẻ chi phí (T700) */
export function laLyPhanBo(ten: string | undefined, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): boolean {
  return tichLyChi(ten, s, 'phanBo')
}

/** Lý do chi có tích Là chi phí, kể cả tích sửa trong phiên: phiếu hiện nhãn Chi phí, tháng ghi nhận chi phí (T700) */
export function laLyChiPhi(ten: string | undefined, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): boolean {
  return tichLyChi(ten, s, 'chiPhi')
}

/** Nhóm lý do nghiệp vụ của lý do (theo tên), kể cả nhóm đã sửa trong phiên; lý do chưa có nhóm trả rỗng */
export function nhomLyDo(ten: string | undefined, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): string {
  const r = ten ? getAllCatalogRows('1.16').find(x => x.ten === ten || x.ma === ten) : undefined
  return r ? String(ganLyDo(r, s).nhomCp ?? '') : ''
}

/** Mã hàng thuộc loại Công cụ dụng cụ: danh mục CCDC mẫu hoặc hàng thêm trong phiên có loại Khác (Công cụ dụng cụ) (T822) */
export function laMaCcdc(ma?: unknown): boolean {
  return Boolean(ma) && (CCDC_HANG.some(h => h.ma === ma) || getAllCatalogRows('1.2').some(r => r.ma === ma && String(r.loai ?? '').includes('Công cụ')))
}

/** Thêm một dòng mới vào danh mục trong phiên */
export function addCatalogRow(dm: string, row: Row) {
  const normKey = chieuKhoa(dm)
  const cur = daThemRows.get(normKey) ?? []
  daThemRows.set(normKey, [...cur, row])
  emitChange()
}

/** Đưa dữ liệu mẫu vào kho phiên một lần, để sửa, xoá được như dòng thêm mới (vd Bảng giá, T761) */
export function gieoCatalogRows(dm: string, rows: Row[]) {
  const normKey = chieuKhoa(dm)
  if (!daThemRows.has(normKey)) daThemRows.set(normKey, rows)
}

/** Sửa, xoá dòng đã thêm trong phiên theo mã, vd lý do nghiệp vụ thủ công (T708); dòng có sẵn không đổi. k: cột khoá, vd số thẻ (T1195) */
export function suaCatalogRow(dm: string, ma: unknown, row: Row | null, k = 'ma') {
  const normKey = chieuKhoa(dm)
  const cur = daThemRows.get(normKey) ?? []
  if (ma === undefined || ma === '' || !cur.some(r => r[k] === ma)) return
  daThemRows.set(normKey, row ? cur.map(r => r[k] === ma ? { ...r, ...row } : r) : cur.filter(r => r[k] !== ma))
  emitChange()
}

/** Thay cả nhóm dòng trong kho phiên (vd mọi dòng của một bảng giá, T761): bỏ dòng khớp, chèn dòng mới vào chỗ dòng khớp đầu tiên; moi rỗng là xoá nhóm */
export function thayNhomCatalogRows(dm: string, khop: (r: Row) => boolean, moi: Row[]) {
  const normKey = chieuKhoa(dm)
  const cur = daThemRows.get(normKey) ?? []
  const i = cur.findIndex(khop)
  const con = cur.filter(r => !khop(r))
  const viTri = i < 0 ? con.length : cur.slice(0, i).filter(r => !khop(r)).length
  daThemRows.set(normKey, [...con.slice(0, viTri), ...moi, ...con.slice(viTri)])
  emitChange()
}

/** Tự sinh mã kế tiếp nếu ô Mã để trống (T347) */
export function sinhMaKeTiep(dm: string, formVal: Row, allRows: Row[]): string {
  const normKey = chieuKhoa(dm)
  let prefix = ''
  if (normKey === '1.5') {
    const loai = formVal.loai ?? ''
    if (loai === 'Khách hàng') prefix = 'KH'
    else if (loai === 'Nhà cung cấp') prefix = 'NCC'
    else if (loai === 'Nhân viên') prefix = 'NV'
    else prefix = 'KH'
  } else if (normKey === '1.2') {
    const loai = formVal.loai ?? ''
    if (loai === 'Nguyên vật liệu') prefix = 'NVL'
    else if (String(loai).includes('Công cụ')) prefix = 'CCDC'
    else prefix = 'HH'
  } else if (normKey === '1.8') {
    prefix = 'K'
  } else if (normKey === '1.12') {
    const loai = formVal.loai ?? ''
    if (loai === 'Tiền mặt') prefix = 'TM'
    else if (loai === 'Ngân hàng') prefix = 'NH'
    else prefix = 'TM'
  } else if (normKey === '1.16') {
    prefix = 'LD'
  } else if (normKey === '1.6') {
    prefix = 'CP'
  } else if (normKey === '1.7') {
    prefix = 'CV'
  } else if (normKey === '1.3') {
    prefix = 'DVT'
  } else {
    prefix = 'M'
  }

  const re = new RegExp(`^${prefix}(\\d+)$`, 'i')
  let maxNum = 0
  let padLen = 2
  let found = false

  for (const r of allRows) {
    const m = String(r.ma ?? '').trim().match(re)
    if (m) {
      found = true
      const num = parseInt(m[1], 10)
      if (num > maxNum) {
        maxNum = num
        padLen = Math.max(padLen, m[1].length)
      }
    }
  }

  if (!found) {
    if (prefix === 'KH') padLen = 3
    else if (prefix === 'NCC') padLen = 2
    else if (prefix === 'NV') padLen = 2
    else if (prefix === 'K') padLen = 2
    else if (prefix === 'CCDC') padLen = 4   // CCDC0001: 4 chữ số cho đủ dài (T419)
    else padLen = 2
  }

  const nextNum = maxNum + 1
  return `${prefix}${String(nextNum).padStart(padLen, '0')}`
}

export interface DmMeta {
  catKey: string
  scSlug: string
  cauHinh?: CauHinhDM
  dienSan: Row
  ten: string
  tenNgan: string
  all: Row[]
  sc: ScreenDef
}

/** Lấy thông tin cấu hình form đầy đủ cho mã danh mục dm */
export function getDmMeta(dm: string, nhan?: string, tenGoc?: string): DmMeta {
  const normKey = chieuKhoa(dm)
  const all = getAllCatalogRows(normKey)
  const cauHinh = TRUONG_DM[normKey]

  let dienSan: Row = tenGoc ? { ten: tenGoc } : {}
  let ten = nhan ?? 'danh mục'
  let tenNgan = nhan ?? 'danh mục'
  let scSlug = normKey.replace('.', '-')

  if (normKey === '1.5') {
    ten = 'đối tượng'
    tenNgan = 'đối tượng'
    scSlug = '1-5'
    const loai = dm === 'kh' ? 'Khách hàng' : dm === 'ncc' ? 'Nhà cung cấp' : dm === 'nv' ? 'Nhân viên' : 'Khách hàng'
    dienSan = { loai, dongY: 1, ...dienSan }
  } else if (normKey === '1.2') {
    ten = 'hàng hoá'
    tenNgan = 'hàng hoá'
    scSlug = '1-2'
    const loai = dm === 'nvl' ? 'Nguyên vật liệu' : dm === 'ccdc' ? 'Khác (Công cụ dụng cụ)' : 'Hàng bán thẳng'
    dienSan = { loai, tonKho: 1, ...dienSan }   // công cụ dụng cụ cũng theo dõi tồn kho (T388)
  } else if (normKey === '1.8') {
    ten = 'kho'
    tenNgan = 'kho'
    scSlug = '1-8'
    dienSan = { cn: 'Lê Lợi', ...dienSan }
  } else if (normKey === '1.12') {
    ten = 'quỹ'
    tenNgan = 'quỹ'
    scSlug = '1-12'
    const loai = dm === 'tkNh' ? 'Ngân hàng' : 'Tiền mặt'
    dienSan = { loai, ...dienSan }
  } else if (normKey === '1.16') {
    ten = 'lý do nghiệp vụ'
    tenNgan = 'lý do'
    scSlug = '1-16'
    const dung = (dm.includes('thu') || nhan?.includes('thu')) ? 'Thu tiền'
      : (dm.includes('chi') || nhan?.includes('chi')) ? 'Chi tiền'
      : (dm.includes('nhập') || nhan?.includes('nhập')) ? 'Nhập kho'
      : (dm.includes('xuất') || nhan?.includes('xuất')) ? (dm.includes('huỷ') || nhan?.includes('huỷ') ? 'Xuất huỷ' : 'Xuất khác')
      : 'Chi tiền'
    dienSan = { dung, ...dienSan }   // mặc định không tích Là chi phí, Chi phí phân bổ nhiều kỳ (T700)
  } else if (normKey === '1.6') {
    ten = 'mục chi phí'
    tenNgan = 'mục chi phí'
    scSlug = '1-6'
  } else if (normKey === '1.7') {
    ten = 'công việc'
    tenNgan = 'công việc'
    scSlug = '1-7'
  } else if (normKey === '1.3') {
    ten = 'đơn vị tính'
    tenNgan = 'đơn vị tính'
    scSlug = '1-3'
  }

  const sc: ScreenDef = {
    slug: scSlug,
    code: normKey,
    ten: `Danh mục ${ten}`,
    ngan: tenNgan,
    nhom: 'Danh mục',
    kind: 'catalog',
    catalog: {
      cols: [{ k: 'ma', t: 'Mã' }, { k: 'ten', t: 'Tên' }],
      rows: () => all,
    },
  }

  return { catKey: normKey, scSlug, cauHinh, dienSan, ten, tenNgan, all, sc }
}

// ── Hợp đồng T892: gói 2 viết thân các hàm dưới ──

/** Cập nhật dòng theo mã khi nhập Excel: dòng thêm trong phiên sửa thẳng, dòng mẫu lưu bản ghi đè (T892) */
export function ghiDeCatalogRow(dm: string, ma: string, row: Row): void {
  const normKey = chieuKhoa(dm)
  const kMa = String(ma).trim()
  const cur = daThemRows.get(normKey) ?? []
  const idx = cur.findIndex(r => String(r.ma ?? '').trim() === kMa)
  if (idx >= 0) {
    // Dòng thêm trong phiên: sửa thẳng
    const next = [...cur]
    next[idx] = { ...next[idx], ...row }
    daThemRows.set(normKey, next)
  } else {
    // Dòng mẫu: lưu bản ghi đè theo mã trong Map riêng
    let map = ghiDeRows.get(normKey)
    if (!map) {
      map = new Map<string, Row>()
      ghiDeRows.set(normKey, map)
    }
    const old = map.get(kMa)
    map.set(kMa, { ...(old ?? {}), ...row })
  }
  emitChange()
}

/** Đánh dấu mã vừa thêm, vừa sửa ở lần nhập Excel gần nhất, mất khi tải lại trang (T892) */
export function danhDauNhap(dm: string, moi: string[], sua: string[]): void {
  const normKey = chieuKhoa(dm)
  danhDauMap.set(normKey, {
    moi: new Set(moi.map(x => String(x ?? '').trim()).filter(Boolean)),
    sua: new Set(sua.map(x => String(x ?? '').trim()).filter(Boolean)),
  })
  emitChange()
}

const EMPTY_DANH_DAU: { moi: Set<string>; sua: Set<string> } = {
  moi: new Set<string>(),
  sua: new Set<string>(),
}

export function useDanhDauNhap(dm: string): { moi: Set<string>; sua: Set<string> } {
  useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => version)
  const normKey = chieuKhoa(dm)
  return danhDauMap.get(normKey) ?? EMPTY_DANH_DAU
}
