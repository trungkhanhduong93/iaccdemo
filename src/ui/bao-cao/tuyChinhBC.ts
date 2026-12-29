// Trạng thái lọc và tuỳ chỉnh báo cáo (kế hoạch mục 6, 10, T47). Lưu tuỳ chỉnh theo đơn vị, hàm thuần biến đổi bảng.
import { useMemo, useSyncExternalStore } from 'react'
import type { Col, Row } from '../../modules/types'
import type { CotBaoCao } from '../../modules/tong-hop/cong-thuc/kieu'
import { loiCot } from '../../modules/tong-hop/cong-thuc/cot'
import { HAM_CT, phanTichBieuThucCot, timCotTheoMa, tinhCayCot, type BieuThucCotNode } from '../../modules/tong-hop/cong-thuc/tinh'
import type { OKy } from '../generic/ReportScreen'
import { thangLamViec } from '../../app/thangLamViec'
import { cuaHangHienTai, useSession } from '../../app/session'
import { KHOA_LOC_NGUON, khoCuaCn } from '../../modules/bao-cao/loc-nguon'
import { dauThap, docSoChu, locSo } from '../format'

export interface TuyChinhCot {
  k: string
  ten?: string
  an?: boolean
  rong?: number
}

export interface TuyChinhLuu {
  cot?: TuyChinhCot[]
  cotTinh?: CotBaoCao[]
  nhom?: string[]
  xemNhom?: 'tongHop' | 'chiTiet'   // đang gom nhóm thì xem tổng hợp (mỗi nhóm một dòng) hay chi tiết; thiếu là chi tiết (T289)
  coChu?: number
  ky?: OKy[]
}

export interface BanLoc {
  loc: Record<string, string[]>
  ky: string
}

export interface TrangThaiLoc {
  loc: Record<string, string[]>
  ky: string
  daXem: BanLoc
  nhap: BanLoc
  coThayDoi: boolean
  kyDatSan?: boolean   // mở từ báo cáo, trang khác kèm kỳ (datLocDaXem): kỳ mặc định của trang không ghi đè, tránh giành kỳ lặp vô hạn (T230)
  tuyChon: Record<string, string[]>
  cotNhuDangXem: boolean
  colsGoc?: Col[]
  dongMau?: Row
  dsKyMacDinh?: OKy[]
}

function soSanhLoc(a: Record<string, string[]>, b: Record<string, string[]>): boolean {
  const ka = Object.keys(a).filter(k => a[k] && a[k].length > 0)
  const kb = Object.keys(b).filter(k => b[k] && b[k].length > 0)
  if (ka.length !== kb.length) return false
  for (const k of ka) {
    const va = a[k] ?? []
    const vb = b[k] ?? []
    if (va.length !== vb.length) return false
    if (!va.every(x => vb.includes(x))) return false
  }
  return true
}

export function coThayDoiLoc(nhap: BanLoc, daXem: BanLoc): boolean {
  if (nhap.ky !== daXem.ky) return true
  if (!soSanhLoc(nhap.loc, daXem.loc)) return true
  return false
}

// ── Kho trạng thái runtime theo đường dẫn (location.pathname) ──

type Listener = () => void
const listeners = new Set<Listener>()
const subscribe = (l: Listener) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}
const phatSong = () => { listeners.forEach(l => l()) }

const khoPath = new Map<string, TrangThaiLoc>()

// Mở báo cáo ở tab trình duyệt mới kèm kỳ, bộ lọc (T814): tab mới không có kho trạng thái của tab cũ nên gửi qua đường dẫn
const TS_KY = 'bcKy'
const TS_LOC = 'bcLoc'

/** Đường dẫn (#/app/...) mở báo cáo ở tab mới, sẵn kỳ và bộ lọc */
export function linkBaoCaoTabMoi(path: string, loc: Record<string, string[]>, ky: string): string {
  return `#${path}?${new URLSearchParams({ [TS_KY]: ky, [TS_LOC]: JSON.stringify(loc) })}`
}

/** Kỳ, bộ lọc gửi kèm đường dẫn của trang đang mở (linkBaoCaoTabMoi), chỉ khi đúng báo cáo này */
function docLocTuDuongDan(path: string): BanLoc | null {
  if (typeof window === 'undefined') return null
  const h = window.location.hash.slice(1)
  const i = h.indexOf('?')
  if (i < 0 || h.slice(0, i) !== path) return null
  const q = new URLSearchParams(h.slice(i + 1))
  const ky = q.get(TS_KY)
  const raw = q.get(TS_LOC)
  if (!ky || !raw) return null
  try {
    const v = JSON.parse(raw) as Record<string, unknown>
    if (!v || typeof v !== 'object') return null
    const loc = Object.fromEntries(Object.entries(v).filter(([, ds]) => Array.isArray(ds)).map(([k, ds]) => [k, (ds as unknown[]).map(String)]))
    return { loc, ky }
  } catch {
    return null
  }
}

/** Kỳ, bộ lọc đã xem của báo cáo trên trang đang mở */
export function daXemTrangHienTai(): BanLoc {
  const path = typeof window === 'undefined' ? '' : window.location.hash.slice(1).split('?')[0]
  return khoPath.get(path)?.daXem ?? { loc: {}, ky: '9' }
}

function layTrangThai(path: string): TrangThaiLoc {
  let s = khoPath.get(path)
  if (!s) {
    // Mở từ liên kết tab mới (T814): xem ngay theo kỳ, bộ lọc gửi kèm; kỳ mặc định của trang không ghi đè
    const tuDuongDan = docLocTuDuongDan(path)
    const defaultBan: BanLoc = tuDuongDan ?? { loc: {}, ky: '9' }
    s = {
      loc: { ...defaultBan.loc },
      ky: defaultBan.ky,
      daXem: { ...defaultBan },
      nhap: { ...defaultBan },
      coThayDoi: false,
      ...(tuDuongDan ? { kyDatSan: true } : {}),
      tuyChon: {},
      cotNhuDangXem: true,
    }
    khoPath.set(path, s)
  }
  return s
}

export function datColsGoc(path: string, cols: Col[], dongMau?: Row) {
  const s = layTrangThai(path)
  const giongCols = s.colsGoc && s.colsGoc.length === cols.length && s.colsGoc.every((c, i) => c.k === cols[i].k && c.t === cols[i].t)
  const giongDong = JSON.stringify(s.dongMau ?? null) === JSON.stringify(dongMau ?? null)
  if (giongCols && giongDong) return
  khoPath.set(path, { ...s, colsGoc: cols, dongMau })
  phatSong()
}

export function datDsKyMacDinh(path: string, ds: OKy[]) {
  const s = layTrangThai(path)
  if (s.dsKyMacDinh && s.dsKyMacDinh.length === ds.length && s.dsKyMacDinh.every((o, i) => o.chucDanh === ds[i].chucDanh && o.hoTen === ds[i].hoTen)) return
  khoPath.set(path, { ...s, dsKyMacDinh: ds })
  phatSong()
}

export function datKyMacDinh(path: string, kyTrang: string) {
  // Gói Free: tháng làm việc chọn ở trang chủ thay kỳ mặc định của trang, chỉ các tháng có trong ô chọn kỳ 8, 9, 10 (T617)
  const lv = thangLamViec()
  const ky = lv && lv >= 8 && lv <= 10 ? String(lv) : kyTrang
  const s = layTrangThai(path)
  if (s.daXem.ky === ky && s.nhap.ky === ky) return
  if (s.kyDatSan) return
  if (!s.coThayDoi) {
    const ban: BanLoc = { ...s.daXem, ky }
    khoPath.set(path, {
      ...s,
      daXem: { ...ban },
      nhap: { ...ban },
      ky,
    })
    phatSong()
  }
}

export function datKyNhap(path: string, ky: string) {
  const s = layTrangThai(path)
  if (s.nhap.ky === ky) return
  const nhapMoi: BanLoc = { ...s.nhap, ky }
  const thayDoi = coThayDoiLoc(nhapMoi, s.daXem)
  khoPath.set(path, { ...s, nhap: nhapMoi, coThayDoi: thayDoi })
  phatSong()
}

export function datLoc(path: string, k: string, vals: string[]) {
  const s = layTrangThai(path)
  const locMoi = { ...s.nhap.loc }
  if (vals.length > 0) locMoi[k] = vals
  else delete locMoi[k]
  const nhapMoi: BanLoc = { ...s.nhap, loc: locMoi }
  const thayDoi = coThayDoiLoc(nhapMoi, s.daXem)
  khoPath.set(path, { ...s, nhap: nhapMoi, coThayDoi: thayDoi })
  phatSong()
}

/** Đặt sẵn giá trị ô lọc ở cả bản đang nhập và bản đã xem, giữ kỳ và các ô khác (T1119) */
export function datSanLoc(path: string, k: string, vals: string[]) {
  const s = layTrangThai(path)
  const gan = (b: BanLoc): BanLoc => ({ ...b, loc: { ...b.loc, [k]: vals } })
  const daXem = gan(s.daXem)
  khoPath.set(path, { ...s, nhap: gan(s.nhap), daXem, loc: daXem.loc })
  phatSong()
}

export function datCotNhuDangXem(path: string, v: boolean) {
  const s = layTrangThai(path)
  khoPath.set(path, { ...s, cotNhuDangXem: v })
  phatSong()
}

export function datTuyChon(path: string, k: string, ds: string[]) {
  const s = layTrangThai(path)
  const cu = s.tuyChon[k]
  if (cu && cu.length === ds.length && cu.every((x, i) => x === ds[i])) return
  khoPath.set(path, { ...s, tuyChon: { ...s.tuyChon, [k]: ds } })
  phatSong()
}

export function xoaLoc(path: string) {
  const s = layTrangThai(path)
  const nhapMoi: BanLoc = { ...s.nhap, loc: {} }
  const thayDoi = coThayDoiLoc(nhapMoi, s.daXem)
  khoPath.set(path, { ...s, nhap: nhapMoi, coThayDoi: thayDoi })
  phatSong()
}

export function xemBaoCao(path: string) {
  const s = layTrangThai(path)
  const daXemMoi: BanLoc = {
    loc: { ...s.nhap.loc },
    ky: s.nhap.ky,
  }
  khoPath.set(path, {
    ...s,
    daXem: daXemMoi,
    loc: daXemMoi.loc,
    ky: daXemMoi.ky,
    coThayDoi: false,
  })
  phatSong()
  window.dispatchEvent(new CustomEvent('bc-da-xem', { detail: { path, ky: daXemMoi.ky } }))
}

/** Mở báo cáo khác với sẵn bộ lọc, kỳ (bấm dòng ở báo cáo tổng hợp xem sổ chi tiết, T185): đặt cả bản đang nhập và bản đã xem */
export function datLocDaXem(path: string, loc: Record<string, string[]>, ky: string) {
  const s = layTrangThai(path)
  const ban: BanLoc = { loc: { ...loc }, ky }
  khoPath.set(path, { ...s, nhap: { ...ban }, daXem: { ...ban }, loc: ban.loc, ky, coThayDoi: false, kyDatSan: true })
  phatSong()
}

const KHOA_KHO = [KHOA_LOC_NGUON.kho, 'kho'] as const

/** Giữ lại các kho thuộc danh sách kho hợp lệ của cửa hàng đang chọn, giữ nguyên tham chiếu nếu không đổi */
export function locBoKhoNgoaiCn(loc: Record<string, string[]>, dsKho: string[]): Record<string, string[]> {
  let moi: Record<string, string[]> | null = null
  for (const k of KHOA_KHO) {
    const vals = loc[k]
    if (!vals || vals.length === 0) continue
    const giu = vals.filter(v => dsKho.includes(v))
    if (giu.length !== vals.length) {
      if (!moi) moi = { ...loc }
      if (giu.length > 0) moi[k] = giu
      else delete moi[k]
    }
  }
  return moi ?? loc
}

export function useTrangThaiLoc(path: string): TrangThaiLoc {
  const s = useSyncExternalStore(subscribe, () => layTrangThai(path))
  const { s: session } = useSession()
  const cnId = cuaHangHienTai(session)?.id
  return useMemo(() => {
    const dsKho = khoCuaCn(cnId)
    const locMoi = locBoKhoNgoaiCn(s.loc, dsKho)
    const nhapLocMoi = locBoKhoNgoaiCn(s.nhap.loc, dsKho)
    const daXemLocMoi = locBoKhoNgoaiCn(s.daXem.loc, dsKho)
    if (locMoi === s.loc && nhapLocMoi === s.nhap.loc && daXemLocMoi === s.daXem.loc) return s
    const nhapMoi: BanLoc = nhapLocMoi === s.nhap.loc ? s.nhap : { ...s.nhap, loc: nhapLocMoi }
    const daXemMoi: BanLoc = daXemLocMoi === s.daXem.loc ? s.daXem : { ...s.daXem, loc: daXemLocMoi }
    return {
      ...s,
      loc: locMoi,
      nhap: nhapMoi,
      daXem: daXemMoi,
      coThayDoi: coThayDoiLoc(nhapMoi, daXemMoi),
    }
  }, [s, cnId])
}

// ── Lưu trữ localStorage: bc-tuy-chinh:<donVi>:<mã> ──

const khoaLuu = (donVi: string, ma: string) => `bc-tuy-chinh:${donVi}:${ma}`
/** Tuỳ chỉnh sẵn của báo cáo khi người dùng chưa lưu gì, Về mặc định cũng quay lại đây.
 *  Chi tiết bán hàng gom theo kênh bán, mở vào Chi tiết (T455) */
const TC_MAC_DINH: Record<string, TuyChinhLuu> = {
  '3.2.8': { nhom: ['kenh'], xemNhom: 'chiTiet' },
}
const boNhoTuyChinh = new Map<string, { raw: string | null; val: TuyChinhLuu | null }>()

export function docTuyChinh(donVi: string, ma?: string): TuyChinhLuu | null {
  if (!donVi || !ma) return null
  const k = khoaLuu(donVi, ma)
  try {
    const raw = localStorage.getItem(k)
    const cu = boNhoTuyChinh.get(k)
    if (cu && cu.raw === raw) return cu.val
    if (!raw) {
      const md = TC_MAC_DINH[ma] ? { ...TC_MAC_DINH[ma], nhom: [...(TC_MAC_DINH[ma].nhom ?? [])] } : null   // bản sao, nơi gọi có thể sửa trước khi lưu
      boNhoTuyChinh.set(k, { raw: null, val: md })
      return md
    }
    const v = JSON.parse(raw) as TuyChinhLuu
    const val = typeof v === 'object' && v !== null ? v : null
    if (val?.nhom) val.nhom = val.nhom.filter(x => x !== 'kmcp' && x !== 'nhomCp')   // 10.4.3 bỏ nhóm theo mục chi phí, bản đã lưu còn khoá cũ (T1199)
    boNhoTuyChinh.set(k, { raw, val })
    return val
  } catch {
    return null
  }
}

export function luuTuyChinh(donVi: string, ma: string, tc: TuyChinhLuu) {
  if (!donVi || !ma) return
  const k = khoaLuu(donVi, ma)
  try {
    const raw = JSON.stringify(tc)
    localStorage.setItem(k, raw)
    boNhoTuyChinh.set(k, { raw, val: tc })
  } catch {
    // Trình duyệt chặn thì chịu
  }
  phatSong()
}

export function xoaTuyChinh(donVi: string, ma: string) {
  if (!donVi || !ma) return
  const k = khoaLuu(donVi, ma)
  try {
    localStorage.removeItem(k)
    boNhoTuyChinh.set(k, { raw: null, val: null })
  } catch {
    // Trình duyệt chặn thì chịu
  }
  phatSong()
}

/** Cột báo cáo mặc định ẩn, người dùng bật ở Tuỳ chỉnh (T1190) */
export const anMacDinh = (c: Col) => !!(c.tachDong || c.an)

/** Lưu độ rộng một cột khi người dùng kéo giãn trên bảng báo cáo web (T350) */
export function luuRongCotBC(donVi: string, ma: string, k: string, w: number, colsGoc?: Col[]) {
  if (!donVi || !ma) return
  const wChuan = Math.max(60, Math.round(w))
  const tc = docTuyChinh(donVi, ma) ?? {}
  let dsCot = tc.cot ? [...tc.cot] : []

  if (dsCot.length === 0 && colsGoc && colsGoc.length > 0) {
    dsCot = colsGoc.map(cg => ({
      k: cg.k,
      ten: cg.t,
      rong: cg.k === k ? wChuan : cg.w,
      ...(anMacDinh(cg) ? { an: true } : {}),
    }))
  } else {
    const idx = dsCot.findIndex(c => c.k === k)
    if (idx >= 0) {
      dsCot[idx] = { ...dsCot[idx], rong: wChuan }
    } else if (colsGoc && colsGoc.length > 0) {
      const mapCot = new Map(dsCot.map(c => [c.k, c]))
      const moi: TuyChinhCot[] = []
      for (const cg of colsGoc) {
        if (cg.k === k) {
          moi.push({ k, ten: cg.t, rong: wChuan })
        } else if (mapCot.has(cg.k)) {
          moi.push(mapCot.get(cg.k)!)
        } else {
          moi.push({ k: cg.k, ten: cg.t, rong: cg.w, ...(anMacDinh(cg) ? { an: true } : {}) })
        }
      }
      if (!moi.some(c => c.k === k)) {
        moi.push({ k, rong: wChuan })
      }
      dsCot = moi
    } else {
      dsCot.push({ k, rong: wChuan })
    }
  }
  tc.cot = dsCot
  luuTuyChinh(donVi, ma, tc)
}

export function useTuyChinhBC(donVi: string, ma?: string): TuyChinhLuu | null {
  return useSyncExternalStore(subscribe, () => docTuyChinh(donVi, ma))
}

// ── Hàm thuần biến đổi bảng: lọc, ẩn không phát sinh, gom nhóm, sắp cột ──

export interface BienDoiOpts {
  loc?: Record<string, string[]>
  anKhongPS?: boolean
  nhom?: string[]
  tongHop?: boolean   // T289: gom nhóm xem dạng tổng hợp
  duCot?: boolean     // xuất đủ cột: hiện cả cột tách dòng đang ẩn
  cot?: TuyChinhCot[]
  cotTinh?: CotBaoCao[]
  tinhLaiTong?: boolean
  khoa?: boolean
}

const soO = (v: unknown): number => {
  if (typeof v === 'number') return v
  if (typeof v === 'string' && v.trim()) {
    return docSoChu(v) || 0
  }
  return 0
}

function fmtPhanTramCot(v: number): string {
  const r = Math.round(v * 10) / 10
  return `${r.toLocaleString(locSo(), { maximumFractionDigits: 1 })}%`
}

/** Sinh mã chữ đầu viết hoa, bỏ dấu từ tên gốc các cột num (trùng thêm 2, 3…) */
export function taoCotGocTuCols(cols: readonly Col[]): CotBaoCao[] {
  const daDung = new Set<string>(Object.keys(HAM_CT))
  const res: CotBaoCao[] = []
  for (const c of cols) {
    if (!c.num || c.chiManHinh) continue
    const boDau = c.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase()
    const tu = boDau.match(/[A-Z0-9]+/g) ?? []
    let goc = tu.map(w => w[0]).join('')
    if (!goc || !/^[A-Z]/.test(goc)) goc = 'C' + goc
    let ma = goc
    let n = 2
    while (daDung.has(ma) || /^C\d{2}$/.test(ma)) {
      ma = `${goc}${n++}`
    }
    daDung.add(ma)
    res.push({
      id: c.k,
      ma,
      ten: c.t,
      kieu: 'ky',
      dinhDang: 'so',
      hien: true,
    })
  }
  return res
}

/** Lọc các cột tính hợp lệ trên tập cột gốc của một khối bảng */
export function locCotTinhHopLe(cotGoc: readonly CotBaoCao[], cotTinh?: readonly CotBaoCao[]): CotBaoCao[] {
  if (!cotTinh || cotTinh.length === 0) return []
  const dsTatCa = [...cotGoc, ...cotTinh]
  return cotTinh.filter(c => c.kieu === 'phepTinh' && loiCot(dsTatCa, c) === '')
}

interface CotTinhDaPhanTich {
  cot: CotBaoCao
  cay: BieuThucCotNode
  kyRefs: string[]
}

function chuanBiCotTinh(cotGoc: readonly CotBaoCao[], dsTinh: readonly CotBaoCao[]): CotTinhDaPhanTich[] {
  if (dsTinh.length === 0) return []
  const dsTatCa = [...cotGoc, ...dsTinh]
  const cayTheoId = new Map<string, BieuThucCotNode>()
  const refTheoId = new Map<string, { cot?: string; ma: string }[]>()

  for (const c of dsTinh) {
    const kq = phanTichBieuThucCot(c.bieuThuc)
    if (kq.ok) {
      cayTheoId.set(c.id, kq.cay)
      refTheoId.set(c.id, kq.thamChieu)
    }
  }

  const gomKyRefs = (id: string, daTham: Set<string>): string[] => {
    if (daTham.has(id)) return []
    daTham.add(id)
    const out = new Set<string>()
    for (const ref of refTheoId.get(id) ?? []) {
      const target = timCotTheoMa(dsTatCa, ref.cot ?? ref.ma)
      if (!target) continue
      if (target.kieu === 'ky') out.add(target.id)
      else for (const k of gomKyRefs(target.id, daTham)) out.add(k)
    }
    return [...out]
  }

  const res: CotTinhDaPhanTich[] = []
  for (const c of dsTinh) {
    const cay = cayTheoId.get(c.id)
    if (!cay) continue
    res.push({ cot: c, cay, kyRefs: gomKyRefs(c.id, new Set()) })
  }
  return res
}

function coDuLieuNguon(r: Row, kyRefs: readonly string[], choPhepHangSo: boolean): boolean {
  if (kyRefs.length === 0) return choPhepHangSo
  return kyRefs.some(id => r[id] != null && r[id] !== '')
}

function tinhGiaTriDs(
  dsTatCa: readonly CotBaoCao[],
  parsed: readonly CotTinhDaPhanTich[],
  traKy: (id: string) => number,
  ghiDe?: (c: CotBaoCao) => number | undefined,
): Record<string, number> {
  const byId = new Map(parsed.map(p => [p.cot.id, p]))
  const cache = new Map<string, number>()
  const visiting = new Set<string>()

  const tinhId = (id: string): number => {
    if (cache.has(id)) return cache.get(id)!
    const p = byId.get(id)
    if (!p || visiting.has(id)) return 0
    const ep = ghiDe?.(p.cot)
    if (ep !== undefined) {
      cache.set(id, ep)
      return ep
    }
    visiting.add(id)
    const val = tinhCayCot(p.cay, (cr, ma) => {
      const target = timCotTheoMa(dsTatCa, cr ?? ma)
      if (!target) return 0
      if (target.kieu === 'ky') return traKy(target.id)
      return tinhId(target.id)
    })
    visiting.delete(id)
    const sach = Number.isFinite(val) ? val : 0
    cache.set(id, sach)
    return sach
  }

  const out: Record<string, number> = {}
  for (const p of parsed) {
    out[p.cot.id] = tinhId(p.cot.id)
  }
  return out
}

/** Tính thử giá trị một cột trên 1 dòng dữ liệu gốc của báo cáo thường */
export function tinhGiaTriCotDong(cot: CotBaoCao, ds: readonly CotBaoCao[], row: Row): number | null {
  if (cot.kieu !== 'phepTinh' || loiCot(ds, cot) !== '') return null
  const cotGoc = ds.filter(c => c.kieu === 'ky')
  const dsTinh = ds.filter(c => c.kieu === 'phepTinh' && loiCot(ds, c) === '')
  const parsed = chuanBiCotTinh(cotGoc, dsTinh)
  if (!parsed.some(p => p.cot.id === cot.id)) return null
  const val = tinhGiaTriDs([...cotGoc, ...dsTinh], parsed, id => soO(row[id]))[cot.id]
  return typeof val === 'number' && Number.isFinite(val) ? val : null
}

/** Bảng theo tài khoản (dòng có _tk): bỏ dòng con khi dòng tài khoản cha cũng có mặt, để cộng tổng không tính hai lần (T1125) */
export function boTkCon<T extends Row>(ds: T[]): T[] {
  const co = new Set(ds.map(r => String(r._tk ?? '')).filter(Boolean))
  return ds.filter(r => !r._tk || ![...co].some(t => t !== r._tk && String(r._tk).startsWith(t)))
}

export function bienDoiBang(
  cols: Col[],
  rows: Row[],
  tc: BienDoiOpts,
  opts?: { tinhLaiTong?: boolean; khoa?: boolean },
): { cols: Col[]; rows: Row[] } {
  const tinhLaiTong = tc.tinhLaiTong ?? opts?.tinhLaiTong ?? false
  const khoa = tc.khoa ?? opts?.khoa ?? false
  const loc = tc.loc ?? {}
  const anKhongPS = tc.anKhongPS ?? false
  const nhom = !khoa && tc.nhom && tc.nhom.length > 0 ? tc.nhom.filter(Boolean) : []
  const cot = !khoa ? tc.cot : undefined

  // 1. Phân loại dòng
  const dongDau: Row[] = []
  const dongChiTiet: Row[] = []
  const dongTongCuoi: Row[] = []

  let daGapChiTiet = false
  for (const r of rows) {
    if (r._t) {
      dongTongCuoi.push({ ...r })
    } else if (r._b && !r._tk && !daGapChiTiet) {
      dongDau.push({ ...r })
    } else {
      daGapChiTiet = true
      dongChiTiet.push({ ...r })
    }
  }

  // 2. Lọc dòng chi tiết
  const keysLoc = Object.keys(loc).filter(k => loc[k] && loc[k].length > 0)
  const cotNum = cols.filter(c => c.num)

  const conLai = dongChiTiet.filter(r => {
    // Dòng tiêu đề nhóm sẵn có của mẫu sổ (vd "2. Ngành nghề") giữ lại; chỉ bỏ khi người dùng gom nhóm lại (T179)
    if (r._nhom) return nhom.length === 0

    // Lọc theo từng khoá loc
    for (const k of keysLoc) {
      const vals = loc[k]
      const rVal = String(r[k] ?? '')
      if (!vals.includes(rVal)) return false
    }

    // Ẩn dòng không phát sinh (bỏ qua cột đơn giá)
    if (anKhongPS && cotNum.length > 0) {
      const cotPS = cotNum.filter(c => c.k !== 'gia' && !c.t.includes('Đơn giá'))
      const coPS = (cotPS.length > 0 ? cotPS : cotNum).some(c => Math.abs(soO(r[c.k])) > 1e-9)
      if (!coPS) return false
    }

    return true
  })

  // 2b. Chuẩn bị & tính cột tính cho dòng đầu và dòng chi tiết (T1062)
  const cotGocTinh = taoCotGocTuCols(cols)
  const dsTinhHopLe = !khoa ? locCotTinhHopLe(cotGocTinh, tc.cotTinh) : []
  const dsTinhParsed = chuanBiCotTinh(cotGocTinh, dsTinhHopLe)
  const dsTatCaTinh = [...cotGocTinh, ...dsTinhHopLe]

  if (dsTinhParsed.length > 0) {
    for (const r of dongDau) {
      const vals = tinhGiaTriDs(dsTatCaTinh, dsTinhParsed, id => soO(r[id]))
      for (const p of dsTinhParsed) {
        if (coDuLieuNguon(r, p.kyRefs, false)) r[p.cot.id] = vals[p.cot.id]
      }
    }
    for (const r of conLai) {
      if (r._nhom) continue
      const vals = tinhGiaTriDs(dsTatCaTinh, dsTinhParsed, id => soO(r[id]))
      for (const p of dsTinhParsed) {
        r[p.cot.id] = vals[p.cot.id]
      }
    }
  }

  const tinhTongCotTinh = (childRows: Row[], baseRow?: Row): Record<string, number> => {
    if (dsTinhParsed.length === 0) return {}
    const kyTong: Record<string, number> = {}
    for (const k of cotGocTinh) {
      kyTong[k.id] = baseRow && baseRow[k.id] != null && baseRow[k.id] !== ''
        ? soO(baseRow[k.id])
        : childRows.reduce((acc, r) => acc + soO(r[k.id]), 0)
    }
    const vals = tinhGiaTriDs(
      dsTatCaTinh,
      dsTinhParsed,
      id => kyTong[id] ?? 0,
      c => (c.congDon ? childRows.reduce((acc, r) => acc + soO(r[c.id]), 0) : undefined),
    )
    if (!baseRow) return vals
    const out: Record<string, number> = {}
    for (const p of dsTinhParsed) {
      if (coDuLieuNguon(baseRow, p.kyRefs, true)) out[p.cot.id] = vals[p.cot.id]
    }
    return out
  }

  // 3. Biến đổi cột
  const colsTinh: Col[] = dsTinhParsed
    .filter(p => p.cot.hien || cot?.some(x => x.k === p.cot.id && !x.an))
    .map(p => ({
      k: p.cot.id,
      t: p.cot.ten,
      num: true,
      chiManHinh: true,
      ...(p.cot.dinhDang === 'phanTram'
        ? {
            r: (row: Row) => {
              const v = row[p.cot.id]
              return typeof v === 'number' && Number.isFinite(v) ? fmtPhanTramCot(v) : ''
            },
          }
        : {}),
    }))
  const colsVoiTinh = colsTinh.length > 0 ? [...cols, ...colsTinh] : cols
  const anSan = (c: Col) => anMacDinh(c) && !tc.duCot
  let colsMoi = colsVoiTinh.filter(c => !anSan(c))
  if (cot && cot.length > 0) {
    const colsMap = new Map(colsVoiTinh.map(c => [c.k, c]))
    const daDung = new Set<string>()
    const ds: Col[] = []

    for (const cSave of cot) {
      const cGoc = colsMap.get(cSave.k)
      if (!cGoc) continue
      daDung.add(cSave.k)
      if (cSave.an) continue
      const m: Col = { ...cGoc }
      if (cSave.ten) m.t = cSave.ten
      if (typeof cSave.rong === 'number') m.w = cSave.rong
      ds.push(m)
    }

    // Thêm các cột mới chưa có trong cấu hình lưu vào cuối
    for (const cGoc of colsVoiTinh) {
      if (!daDung.has(cGoc.k) && !anSan(cGoc)) {
        ds.push(cGoc)
      }
    }

    // Luôn còn ít nhất 1 cột
    if (ds.length > 0) {
      colsMoi = ds
    } else if (colsVoiTinh.length > 0) {
      colsMoi = [colsVoiTinh[0]]
    }
  }

  // Cột tách dòng đang ẩn thì gộp các dòng trùng những cột chữ còn hiện; tỷ lệ lãi gộp tính lại, không cộng
  if (cols.some(c => c.tachDong)) {
    const khoaGop = [...new Set([...colsMoi.filter(c => !c.num).map(c => c.k), ...nhom])]
    const gop = new Map<string, Row>()
    for (const r of conLai) {
      const khoaDong = JSON.stringify(khoaGop.map(k => r[k] ?? ''))
      const cu = gop.get(khoaDong)
      if (!cu) { gop.set(khoaDong, { ...r }); continue }
      for (const c of cols) if (c.num && typeof r[c.k] === 'number') cu[c.k] = soO(cu[c.k]) + soO(r[c.k])
    }
    for (const r of gop.values()) {
      // Đơn giá vốn và tỷ lệ lãi gộp không cộng được, tính lại từ tiền vốn, số lượng, doanh thu trước thuế
      if (r.tienVon !== undefined && soO(r.sl)) r.gia = Math.round(soO(r.tienVon) / soO(r.sl))
      if (r.tl !== undefined && soO(r.dtTt)) r.tl = (soO(r.lg) / soO(r.dtTt) * 100).toFixed(1).replace('.', dauThap()) + '%'
      const vals = tinhGiaTriDs(dsTatCaTinh, dsTinhParsed, id => soO(r[id]))
      for (const p of dsTinhParsed) r[p.cot.id] = vals[p.cot.id]
    }
    conLai.splice(0, conLai.length, ...gop.values())
  }

  // Cột chữ đầu tiên không bị ẩn để đặt nhãn nhóm
  const colChu = colsMoi.find(c => !c.num)?.k ?? colsMoi[0]?.k ?? 'ten'
  const tenCot = (k: string) => cols.find(c => c.k === k)?.t ?? k

  // Hàm tính tổng cột num (bỏ đơn giá) cho dòng cộng nhóm
  const tongNumNhom = (ds: Row[]) => {
    const res: Record<string, number> = {}
    for (const c of colsMoi) {
      if (c.num && c.k !== 'gia' && !c.t.includes('Đơn giá')) {
        res[c.k] = ds.reduce((acc, r) => acc + soO(r[c.k]), 0)
      }
    }
    return res
  }

  // 4a. Gom nhóm dạng tổng hợp (T289): mỗi nhóm một dòng, chỉ còn cột gom nhóm và cột số đã cộng; cấp 2, 3 thụt dưới cấp trên; dòng Tổng cộng cuối bảng
  if (nhom.length > 0 && tc.tongHop) {
    const cotNhom = nhom.map(k => cols.find(c => c.k === k)).filter((c): c is Col => !!c).map(c => ({ ...c, num: false, w: c.w && c.w > 180 ? c.w : 180 }))
    const cotSo = colsMoi.filter(c => c.num && !nhom.includes(c.k) && c.k !== 'gia' && !c.t.includes('Đơn giá'))
    const nhomTheo = (ds: Row[], k: string) => {
      const m = new Map<string, Row[]>()
      for (const r of ds) { const v = String(r[k] ?? ''); m.set(v, [...(m.get(v) ?? []), r]) }
      return m
    }
    const tongSo = (ds: Row[]) => Object.fromEntries(cotSo.map(c => [c.k, ds.reduce((a, r) => a + soO(r[c.k]), 0)]))
    const nhomCap = nhom.slice(0, 3)
    // Gom một cấp: giữ thêm cột chữ có cùng giá trị trong mọi nhóm (vd gom theo Mã hàng thì giữ Tên hàng, ĐVT) (T304)
    const nhom1 = nhomTheo(conLai, nhomCap[0])
    const cotKem = nhomCap.length > 1 ? [] : colsMoi.filter(c => !c.num && !c.chiManHinh && c.k !== nhomCap[0] && [...nhom1.values()].every(ds => ds.every(r => String(r[c.k] ?? '') === String(ds[0][c.k] ?? ''))))
    const dong: Row[] = []
    const deQuyTongHop = (ds: Row[], cap: number) => {
      const k = nhomCap[cap]
      const coCapDuoi = cap < nhomCap.length - 1
      for (const [val, subDs] of nhomTheo(ds, k)) {
        dong.push({
          [k]: val || '(Trống)',
          ...(cap === 0 && cotKem.length > 0 ? Object.fromEntries(cotKem.map(c => [c.k, subDs[0][c.k]])) : {}),
          ...tongSo(subDs),
          ...tinhTongCotTinh(subDs),
          ...(coCapDuoi ? { _b: 1 } : {}),
          ...(cap > 0 ? { _i: cap } : {}),
        })
        if (coCapDuoi) {
          deQuyTongHop(subDs, cap + 1)
        }
      }
    }
    deQuyTongHop(conLai, 0)
    dong.push({ [cotNhom[0]?.k ?? nhomCap[0]]: 'Tổng cộng', ...tongSo(conLai), ...tinhTongCotTinh(conLai), _t: 1 })
    return { cols: [...cotNhom, ...cotKem, ...cotSo], rows: dong }
  }

  // 4. Gom nhóm
  let rowsMoi: Row[] = []
  if (nhom.length > 0) {
    const nhomCap = nhom.slice(0, 3)
    const nhomTheo = (ds: Row[], k: string) => {
      const m = new Map<string, Row[]>()
      for (const r of ds) {
        const v = String(r[k] ?? '')
        let list = m.get(v)
        if (!list) {
          list = []
          m.set(v, list)
        }
        list.push(r)
      }
      return m
    }

    const deQuyChiTiet = (ds: Row[], cap: number) => {
      const k = nhomCap[cap]
      const coCapDuoi = cap < nhomCap.length - 1
      for (const [val, subDs] of nhomTheo(ds, k)) {
        // Tiêu đề nhóm
        rowsMoi.push({
          [colChu]: `${tenCot(k)}: ${val}`,
          _b: 1,
          ...(cap > 0 ? { _i: cap } : {}),
          _nhom: true,
        })

        if (coCapDuoi) {
          deQuyChiTiet(subDs, cap + 1)
        } else {
          rowsMoi.push(...subDs)
        }

        // Cộng nhóm
        rowsMoi.push({
          [colChu]: `Cộng ${val}`,
          ...tongNumNhom(subDs),
          ...tinhTongCotTinh(subDs),
          _t: 1,
          ...(cap > 0 ? { _i: cap } : {}),
          _nhom: true,
        })
      }
    }

    deQuyChiTiet(conLai, 0)
  } else {
    rowsMoi = conLai
  }

  // 5. Tính lại dòng tổng cuối bảng nếu có lọc/ẩn và tinhLaiTong; áp cột tính lên dòng tổng (T1062)
  let dongTongSau = dongTongCuoi
  const daLoc = keysLoc.length > 0 || anKhongPS
  if (dongTongCuoi.length > 0 && ((tinhLaiTong && daLoc) || dsTinhParsed.length > 0)) {
    dongTongSau = dongTongCuoi.map(tRow => {
      const chu = Object.values(tRow).some(v => typeof v === 'string' && (v.includes('Tổng') || v.includes('Cộng')))
      const moi = { ...tRow }
      if (tinhLaiTong && daLoc && chu) {
        for (const c of cols) {
          // Chỉ cột dòng tổng gốc có số; cột số dư luỹ kế (Tồn ở thẻ kho) để trống thì giữ trống (T869)
          if (c.num && c.k !== 'gia' && !c.t.includes('Đơn giá') && tRow[c.k] != null && tRow[c.k] !== '') {
            moi[c.k] = boTkCon(conLai).reduce((acc, r) => acc + soO(r[c.k]), 0)
          }
        }
      }
      if (dsTinhParsed.length > 0) {
        if (chu) {
          Object.assign(moi, tinhTongCotTinh(conLai, moi))
        } else {
          const vals = tinhGiaTriDs(dsTatCaTinh, dsTinhParsed, id => soO(moi[id]))
          for (const p of dsTinhParsed) {
            if (!p.cot.congDon && coDuLieuNguon(moi, p.kyRefs, false)) {
              moi[p.cot.id] = vals[p.cot.id]
            }
          }
        }
      }
      return moi
    })
  }

  return {
    cols: colsMoi,
    rows: [...dongDau, ...rowsMoi, ...dongTongSau],
  }
}
