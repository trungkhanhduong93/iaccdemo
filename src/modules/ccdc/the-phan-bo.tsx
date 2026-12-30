// Thẻ chi phí phân bổ 8.1.1: một thẻ dùng chung cho chi phí trả trước, CCDC, TSCĐ; hai kiểu thẻ: ghi tăng trong kỳ và dư đầu kỳ.
// Một thẻ có nhiều dòng (tab Chi tiết phân bổ), mỗi dòng phân bổ riêng ra các kỳ (tab Đã phân bổ).
// Mã từng dòng tự sinh theo loại thẻ (CPTT.0001, CCDC.0001, TSCD.0001), người dùng gõ lại được. Số trên thẻ theo kiểu quốc tế.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import type { CauHinhDM } from '../danh-muc/truong-dm'
import type { Row } from '../types'
import type { Goi } from '../../app/plan'
import { goiHienTaiNgoai, ngayLamViecHienTai, tuDongPhanBoHienTai, useSession } from '../../app/session'
import { St, Table } from '../../ui/Table'
import { ChonDanhMuc } from '../../ui/ChonDanhMuc'
import { CCDC_HANG, LY_PHAN_BO_TEN, TK_TRA_TRUOC } from '../../data/mock'
import { daKhoaSoPh, khoaSoDenPh } from '../../app/khoa-so'
import { chiTietTheoTk, heThongTk, locTkChiTiet, loiTkTongHop } from '../danh-muc/he-thong-tk'
import { dsChiTiet } from '../tien/dinh-khoan-pro'
import { ghiNhatKy } from '../../ui/generic/daXoa'
import { Icon } from '../../ui/Icon'
import { docSoQT, money, nhapSoQT, soQT } from '../../ui/format'
import type { DongLichSu } from '../../ui/mobile/MLichSu'
import { ONgay } from '../../ui/ChonNgay'
import { Popover } from '../../ui/Dropdown'

export const LOAI_THE: Record<string, { tienTo: string; muc: string }> = {
  'Chi phí trả trước': { tienTo: 'CPTT', muc: 'mục chi phí' },
  'Công cụ dụng cụ': { tienTo: 'CCDC', muc: 'CCDC' },
  'Tài sản cố định': { tienTo: 'TSCD', muc: 'TSCĐ' },
}

/** Gói Free chỉ có thẻ Chi phí trả trước; gói Pro quản lý Tài sản cố định ở phân hệ riêng nên ẩn loại này (T605, T1132) */
export const loaiTheTheoGoi = (goi?: Goi) =>
  goi === 'S' ? ['Chi phí trả trước']
    : goi === 'PR' ? Object.keys(LOAI_THE).filter(k => k !== 'Tài sản cố định')
    : Object.keys(LOAI_THE)

type V = Record<string, any>
/** Một dòng chi tiết phân bổ của thẻ */
export interface DongPb {
  ma?: string; ten?: string; dvt?: string; sl?: unknown; dg?: unknown; gt?: unknown
  da?: unknown; kyDa?: unknown; ky?: unknown; soHieu?: string; moTa?: string
  ngayPb?: string                   // ngày bắt đầu phân bổ của dòng (T159)
  ngung?: boolean; ngayNgung?: string   // ngừng phân bổ từng dòng; gói Free, Standard chọn tháng, lưu ngày cuối tháng (T159)
  tkTt?: string; tkCp?: string      // Pro (T969): TK chi phí trả trước (theo chứng từ gốc), TK chi phí khi phân bổ
  cv?: string; sp?: string          // Pro: chi tiết theo TK chi phí: công việc, sản phẩm (thành phẩm)
  _maTay?: boolean                  // mã người dùng tự gõ, không sinh lại
  _pbSua?: Record<number, string>   // số tiền gõ lại ở từng kỳ (tab Đã phân bổ)
}

const laCcdc = (v: V) => v.loai === 'Công cụ dụng cụ'
const laDau = (v: V) => v._kieu === 'dau'
const laTscd = (v: V) => v.loai === 'Tài sản cố định'
/** Pro (T969): tài khoản của dòng; thẻ cũ chưa khai thì 242 cho chi phí trả trước, 6422 cho chi phí */
export const tkTtCua = (d: { tkTt?: string }) => d.tkTt || TK_TRA_TRUOC
export const tkCpCua = (d: { tkCp?: string }) => d.tkCp || ''
const muc = (v: V) => LOAI_THE[v.loai]?.muc ?? 'mục chi phí/CCDC/TSCĐ'

const pad = (n: number, d = 2) => String(n).padStart(d, '0')
const so = docSoQT
const homNay = () => { const d = new Date(); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` }
const ngaySo = (d: string) => { const m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : NaN }
/** Ngày cuối tháng của năm, tháng; gói Free, Standard nhập ngừng phân bổ theo tháng */
const cuoiThang = (y: number, m: number) => `${pad(new Date(y, m, 0).getDate())}/${pad(m)}/${y}`
const theoThang = (goi: Goi) => goi === 'S' || goi === 'PL'
/** Khống chế ngay khi chọn ngày (T296): ngày đủ dd/mm/yyyy mà sớm hơn mốc thì trả về mốc; gõ dở thì giữ nguyên */
const khongTruoc = (s: string, moc: string) => ngaySo(s) < ngaySo(moc) ? moc : s
/** Ngày cuối tháng của một ngày dd/mm/yyyy (mốc cho tháng ngừng phân bổ) */
const cuoiThangCua = (d: string) => { const [, m, y] = d.split('/').map(Number); return m && y ? cuoiThang(y, m) : '' }
/** Ngày bắt đầu phân bổ của dòng; thẻ cũ chưa có ở dòng thì lấy của thẻ.
 *  Thẻ dư đầu kỳ (T782): luôn từ kỳ của Ngày bắt đầu làm việc khai ở Hệ thống, Thông tin đơn vị */
export const ngayBd = (v: V, d: DongPb) => (laDau(v) && ngayLamViecHienTai()) || String(d.ngayPb ?? v.ngayPb ?? '')

/** Lịch phân bổ đều: mỗi kỳ là ngày cuối tháng, từ tháng của ngày bắt đầu; kỳ cuối nhận phần lẻ do làm tròn */
function lichPhanBo(tong: number, ky: number, ngayBd: string): { ngay: string; tien: number }[] {
  const m = ngayBd.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!m || tong <= 0 || ky <= 0 || ky > 600) return []
  const moiKy = Math.round(tong / ky)
  return Array.from({ length: ky }, (_, i) => {
    const cuoi = new Date(+m[3], +m[2] - 1 + i + 1, 0)
    return { ngay: `${pad(cuoi.getDate())}/${pad(cuoi.getMonth() + 1)}/${cuoi.getFullYear()}`, tien: i < ky - 1 ? moiKy : tong - moiKy * (ky - 1) }
  })
}

/** Tháng hiện tại theo ngày máy, dạng yyyymm: kỳ tới tháng này là Đã phân bổ, kỳ sau là Chờ phân bổ (T590) */
export const kyNay = () => { const n = new Date(); return n.getFullYear() * 100 + n.getMonth() + 1 }

/** Số tự tính của một dòng: cần phân bổ = số tiền (thẻ dư đầu kỳ trừ phần đã phân bổ), số tháng còn, số tiền mỗi kỳ */
export function tinhDong(v: V, d: DongPb) {
  const can = so(d.gt) - (laDau(v) ? so(d.da) : 0)
  const kyCon = laDau(v) ? Math.max(0, so(d.ky) - so(d.kyDa)) : so(d.ky)
  return { can, kyCon, tienKy: kyCon > 0 ? Math.round(can / kyCon) : 0 }
}

/** Lịch phân bổ đang dùng của một dòng: đè số tiền gõ lại, đánh dấu ngừng các kỳ từ ngày ngừng của dòng */
function lichDongGoc(v: V, d: DongPb) {
  const { can, kyCon } = tinhDong(v, d)
  const ngung = d.ngung ? ngaySo(String(d.ngayNgung ?? '')) : NaN
  const lich = lichPhanBo(can, kyCon, ngayBd(v, d)).map((k, j) => ({
    ...k,
    tien: d._pbSua?.[j] !== undefined ? so(d._pbSua[j]) : k.tien,
    nhap: d._pbSua?.[j] as string | undefined,
    ngung: ngaySo(k.ngay) >= ngung,
  }))
  // Ngừng phân bổ (T296): các kỳ từ tháng ngừng về 0; kỳ liền trước tháng ngừng nhận toàn bộ giá trị còn lại của dòng.
  // Ngừng ngay kỳ đầu (không có kỳ trước) thì kỳ đầu nhận hết, còn lại về 0
  const cuoi = lich.findIndex(k => k.ngung) - 1
  if (lich.some(k => k.ngung)) {
    const j = Math.max(0, cuoi)
    const truoc = lich.slice(0, j).reduce((t, k) => t + k.tien, 0)
    return lich.map((k, i) => i === j ? { ...k, tien: can - truoc, nhap: undefined, ngung: false, don: true }
      : i > j ? { ...k, tien: 0, nhap: undefined, ngung: true } : k)
  }
  return lich
}

// ── Bỏ phân bổ kỳ (T969): kỳ Chờ phân bổ bấm Bỏ phân bổ thì kỳ đó không bao giờ Đã phân bổ, không có bút toán; lịch thêm một kỳ
// cuối với số tiền kỳ vừa bỏ. Giữ trong phiên theo thẻ và chỉ số dòng
const boKyTheo = new Map<string, number[]>()
export const boKyCua = (soThe: unknown, i: number) => boKyTheo.get(`${soThe}|${i}`) ?? []
export function boPhanBoKy(soThe: unknown, i: number, j: number) {
  const k = `${soThe}|${i}`
  boKyTheo.set(k, [...(boKyTheo.get(k) ?? []), j])
  banPb++; ngePb.forEach(f => f())
}

/** Lịch phân bổ đang dùng của một dòng, đã tính các kỳ bỏ phân bổ: kỳ bỏ đánh dấu ngung + bo (mọi bộ lọc !ngung loại ra), thêm kỳ cuối nhận tiền kỳ bỏ */
export interface KyPb { ngay: string; tien: number; nhap?: string; ngung: boolean; don?: boolean; bo?: boolean; them?: boolean }
export function lichDong(v: V, d: DongPb): KyPb[] {
  const l = lichDongGoc(v, d)
  const i = ((v._dongThe ?? v.dong) as DongPb[] | undefined)?.indexOf(d) ?? -1
  const bo = i >= 0 ? boKyCua(v.soThe, i).filter(j => l[j] && !l[j].ngung) : []
  if (!bo.length) return l
  const m = l[l.length - 1].ngay.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return l
  const them = bo.map((j, n) => { const t = new Date(+m[3], +m[2] + n, 1); return { ngay: cuoiThang(t.getFullYear(), t.getMonth() + 1), tien: l[j].tien, nhap: undefined, ngung: false, don: true, them: true, bo: false } })
  return [...l.map((k, j) => bo.includes(j) ? { ...k, ngung: true, bo: true } : k), ...them] as KyPb[]
}

/** Đã phân bổ tới hết kỳ (yyyymm): phần đã phân bổ trước (thẻ dư đầu kỳ) cộng các kỳ còn hiệu lực tới kỳ đó */
export function daPhanBoToiKy(the: V, ky: number, goi?: Goi): number {
  return (the.dong as DongPb[] ?? []).reduce((tong, d) => tong + (laDau(the) ? so(d.da) : 0)
    + lichDong(the, d).filter(k => { const t = Math.floor(ngaySo(k.ngay) / 100); return !k.ngung && t <= ky && kyTinh(the, goi, t) }).reduce((s, k) => s + k.tien, 0), 0)
}

// ── Kích hoạt phân bổ gói Plus, Pro (T438): bút toán từng kỳ của lịch phân bổ đã hạch toán sẵn, nút Phân bổ ở danh sách thẻ
// chỉ bật trạng thái Đã phân bổ cho kỳ đang xem (khoá soThe|yyyymm), giữ trong phiên. Gói Free, Standard: kỳ tới đâu tính tới đó như cũ
const daKichHoat = new Set<string>()
const KY_DA_PB_DEN = 202610   // kỳ yyyymm đầu tiên chưa tự coi là đã phân bổ
let banPb = 0
const ngePb = new Set<() => void>()
/** Gói có bước kích hoạt phân bổ (Plus, Pro) */
export const canKichHoat = (goi: Goi) => goi === 'PL' || goi === 'PR'
/** Kỳ yyyymm của thẻ đã kích hoạt phân bổ */
export const daPhanBoKy = (the: unknown, ky: number) => {
  // Bản Pro: thẻ thiếu chi tiết phân bổ hoặc TK chi phí không ghi nhận Đã phân bổ, kể cả tự động (T969)
  if (typeof the === 'object' && the && goiHienTaiNgoai() === 'PR' && thieuThongTin(the as V)) return false
  const soThe = typeof the === 'object' && the ? (the as V).soThe : the
  // Các tháng trước tháng 10/2026 coi như đã phân bổ hết (dữ liệu mẫu)
  if (ky < KY_DA_PB_DEN) return true
  return daKichHoat.has(`${soThe}|${ky}`) || (tuDongPhanBoHienTai() && kyDaHet(ky))
}
/** Bản Pro (T969): thẻ còn thiếu thông tin thì không phân bổ, không hạch toán được. Trả lý do thiếu, null nếu đủ:
 *  chưa có dòng chi tiết phân bổ, dòng thiếu tên, số tiền, số tháng, hoặc thiếu TK chi phí, TK chi phí trả trước */
export function thieuThongTin(v: V): string | null {
  const dong: DongPb[] = v._dongThe ?? v.dong ?? []   // dòng chi tiết ở danh sách mang cả dòng của thẻ (_dongThe) để xét theo thẻ
  if (!dong.length) return 'Chưa có chi tiết phân bổ'
  const i = dong.findIndex(d => !String(d.ten ?? '').trim() || so(d.gt) <= 0 || so(d.ky) <= 0)
  if (i >= 0) return `Dòng ${i + 1} thiếu tên, số tiền hoặc số tháng phân bổ`
  const t = dong.findIndex(d => !tkTtCua(d) || !tkCpCua(d))
  if (t >= 0) return `Dòng ${t + 1} thiếu ${!tkCpCua(dong[t]) ? 'TK chi phí' : 'TK chi phí trả trước'}`
  return null
}
/** Kỳ yyyymm đã tới ngày cuối kỳ (hết ngày cuối tháng): bật Tự động phân bổ thì kỳ tự chuyển Đã phân bổ (T969) */
export const kyDaHet = (ky: number) => {
  const n = new Date(), y = Math.floor(ky / 100), m = ky % 100
  return n >= new Date(y, m - 1, new Date(y, m, 0).getDate())
}
/** Tài khoản của dòng thẻ (Pro): chi phí trả trước, chi phí */
export const tkCuaDong = (d: { tkTt?: string; tkCp?: string }) => ({ tt: tkTtCua(d), cp: tkCpCua(d) })
/** Kích hoạt phân bổ kỳ yyyymm cho các thẻ; trả số thẻ mới kích hoạt */
export function kichHoatPhanBo(soThe: string[], ky: number): number {
  const moi = soThe.filter(x => !daPhanBoKy(x, ky))
  moi.forEach(x => daKichHoat.add(`${x}|${ky}`))
  if (moi.length) { banPb++; ngePb.forEach(f => f()) }
  return moi.length
}
/** Xoá phân bổ kỳ yyyymm của các thẻ: trạng thái kỳ đó về Chờ phân bổ; trả số thẻ đã bỏ kích hoạt */
export function boKichHoatPhanBo(soThe: string[], ky: number): number {
  const bo = soThe.filter(x => daPhanBoKy(x, ky))
  bo.forEach(x => daKichHoat.delete(`${x}|${ky}`))
  if (bo.length) { banPb++; ngePb.forEach(f => f()) }
  return bo.length
}
/** Số phiên bản trạng thái kích hoạt, để màn vẽ lại khi bấm Phân bổ */
export function useBanPhanBo() {
  return useSyncExternalStore(f => { ngePb.add(f); return () => { ngePb.delete(f) } }, () => banPb)
}
/** Kỳ tính vào đã phân bổ: gói Plus, Pro chỉ kỳ đã kích hoạt */
const kyTinh = (v: V, goi: Goi | undefined, ky: number) => !goi || !canKichHoat(goi) || daPhanBoKy(v, ky)

/** Thao tác có sẵn của thẻ cho tab Lịch sử, web và điện thoại dùng chung (T590, T1194) */
export function lichSuMauThe(v: V, goi: Goi): DongLichSu[] {
  const ds: DongLichSu[] = []
  const kyDau = Math.min(...(v.dong as DongPb[] ?? []).map(d => Math.floor((ngaySo(ngayBd(v, d)) || ngaySo(String(v.ngay))) / 100)))
  if (kyDau < kyNay() && kyTinh(v, goi, kyDau)) {
    const y = Math.floor(kyDau / 100), m = kyDau % 100
    ds.push({ luc: `${cuoiThang(y, m)} 17:00`, ai: 'Hệ thống', tenViec: `Phân bổ kỳ ${pad(m)}/${y}`, loai: 'ghi_so', noiDung: `Hạch toán chi phí phân bổ tháng ${pad(m)}/${y}.` })
  }
  ds.push({ luc: `${v.ngay} 08:30`, ai: 'Trần Thu Hà', tenViec: viecTaoThe(v), loai: 'tao', noiDung: v.soCt ? `Tạo từ chứng từ ${v.soCt}.` : laDau(v) ? 'Nhập số dư đầu kỳ.' : '' })
  return ds
}
const viecTaoThe = (v: V) => laDau(v) ? 'Nhập thẻ dư đầu kỳ' : 'Ghi tăng thẻ'

/** Câu ghi nhật ký khi lưu thẻ: "Sửa thẻ: Trường: cũ → mới; ..." để tab Lịch sử tách ra; không đổi gì thì trả rỗng */
export function moTaDoiThe(cu: V | null, moi: V): string {
  if (!cu) return viecTaoThe(moi)
  const doi: string[] = []
  const sach = (x: unknown) => String(x || 'trống').replace(/; /g, ', ').replace(/ → /g, ' - ').replace(/: /g, ' - ')   // các dấu này để tachDoi tách trường
  const ghi = (nhan: string, a: unknown, b: unknown) => { if (String(a ?? '') !== String(b ?? '')) doi.push(`${nhan}: ${sach(a)} → ${sach(b)}`) }
  ghi('Tên thẻ', cu.ten, moi.ten)
  ghi('Loại thẻ', cu.loai, moi.loai)
  ghi('Ngày ghi tăng', cu.ngay, moi.ngay)
  ghi('Lý do nghiệp vụ', cu.lyDoCt, moi.lyDoCt)
  const dc = (cu.dong ?? []) as DongPb[], dm = (moi.dong ?? []) as DongPb[]
  // Cùng số dòng thì so theo thứ tự; thêm, xoá dòng thì so theo mã
  const cap = dc.map((a, i) => dc.length === dm.length ? dm[i] : dm.find(b => b.ma === a.ma))
  dc.forEach((a, i) => {
    const b = cap[i], ten = sach(a.ten || a.ma || cu.ten)
    if (!b) { doi.push(`Xoá dòng ${ten}`); return }
    const tien = (x: unknown) => `${money(so(x))} đ`, ngung = (d: DongPb) => d.ngung ? d.ngayNgung : 'Không'
    ghi(`Tên dòng ${a.ma ?? ''}`.trim(), a.ten, b.ten)
    ghi(`Số tiền · ${ten}`, tien(a.gt), tien(b.gt))
    ghi(`Số tháng phân bổ · ${ten}`, `${so(a.ky)} tháng`, `${so(b.ky)} tháng`)
    ghi(`Ngày bắt đầu phân bổ · ${ten}`, ngayBd(cu, a), ngayBd(moi, b))
    ghi(`Ngày ngừng phân bổ · ${ten}`, ngung(a), ngung(b))
    ghi(`TK chi phí trả trước · ${ten}`, tkTtCua(a), tkTtCua(b))
    ghi(`TK chi phí · ${ten}`, tkCpCua(a), tkCpCua(b))
    if (JSON.stringify(a._pbSua ?? {}) !== JSON.stringify(b._pbSua ?? {})) {
      const nhan = (d: DongPb) => { const n = Object.keys(d._pbSua ?? {}).length; return n ? `Sửa ${n} kỳ` : 'Chia đều' }
      doi.push(`Số tiền từng kỳ · ${ten}: ${nhan(a)} → ${nhan(b)}`)
    }
  })
  dm.filter(b => !cap.includes(b)).forEach(b => doi.push(`Thêm dòng ${sach(b.ten || b.ma)}`))
  return doi.length ? `Sửa thẻ: ${doi.join('; ')}` : ''
}

/** Đã phân bổ tới tháng hiện tại theo ngày máy và còn lại hiện tại của một dòng (T437); gói Plus, Pro chỉ cộng kỳ Đã phân bổ (T438) */
export function hienTaiDong(v: V, d: DongPb, goi?: Goi) {
  const n = new Date(), kyHt = n.getFullYear() * 100 + n.getMonth() + 1
  const daHt = (laDau(v) ? so(d.da) : 0) + lichDong(v, d).filter(k => { const t = Math.floor(ngaySo(k.ngay) / 100); return !k.ngung && t <= kyHt && kyTinh(v, goi, t) }).reduce((s, k) => s + k.tien, 0)
  return { daHt, conHt: so(d.gt) - daHt }
}

/** Thẻ xoá được khi kỳ khoá sổ còn trước tháng bắt đầu phân bổ đầu tiên của thẻ (T439); trả câu báo nếu không xoá được */
export function lyDoKhongXoaThe(v: V): string | null {
  const ngay = [...(v.dong as DongPb[] ?? []).map(d => ngayBd(v, d)), String(v.ngay ?? '')].filter(x => /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(x))
  if (!ngay.length) return null
  const dau = ngay.reduce((a, b) => ngaySo(a) <= ngaySo(b) ? a : b)
  if (!daKhoaSoPh(dau, v.cn, ['ts'])) return null
  const k = khoaSoDenPh(v.cn, ['ts'])   // mốc khoá của cửa hàng trên thẻ (T19)
  const t = dau.slice(3)
  return `Thẻ ${v.soThe} phân bổ từ tháng ${t}, thuộc kỳ đã khoá sổ (đến hết tháng ${k.thang}/${k.nam}). Mở khoá sổ về trước tháng ${t} rồi mới xoá được.`
}

/** Hậu xử lý dòng danh sách thẻ theo gói (T438): gói Plus, Pro cột Phân bổ trong kỳ chỉ có giá trị khi kỳ đang xem Đã phân bổ */
export function useKyNayTheoGoi(_ky: number, goi: Goi) {
  const ban = useBanPhanBo()
  // Đã phân bổ, Còn lại cũng chỉ cộng các kỳ đã kích hoạt tới kỳ đang xem, bấm Phân bổ xong thì tính lại
  return useCallback((r: Row): Row => {
    if (!canKichHoat(goi)) return r
    if (r._xem === 'Chi tiết') return { ...dongChiTietDs(r as V, Number(r._d), Number(r._ky), goi), _ban: ban }
    const ky = Number(r._ky), da = daPhanBoToiKy(r as V, ky, goi)
    return { ...r, _kyNayGoc: r.kyNay, kyNay: daPhanBoKy(r, ky) ? r.kyNay : 0, da, con: Number(r.gt) - da, _ban: ban }
  }, [goi, ban])
}

/** Tab Chi tiết của danh sách thẻ (T969): mỗi dòng của thẻ một hàng, số liệu riêng của dòng tới hết kỳ yyyymm.
 *  Hàng mang cả thẻ (dong đủ) để bấm mở sửa đúng thẻ; _d là chỉ số dòng. goi: Plus, Pro chỉ tính kỳ đã phân bổ */
export function dongChiTietDs(t: V, i: number, ky: number, goi?: Goi): Row {
  const d = (t.dong as DongPb[])[i]
  const the = { ...t, _dongThe: t.dong, dong: [d] }
  const kyTr = ky % 100 === 1 ? ky - 89 : ky - 1
  const da = daPhanBoToiKy(the, ky, goi), gt = so(d.gt)
  const thangK = (k: { ngay: string }) => Math.floor(ngaySo(k.ngay) / 100)
  const kyDaPb = (laDau(t) ? so(d.kyDa) : 0) + lichDong(the, d).filter(k => !k.ngung && thangK(k) <= ky && kyTinh(the, goi, thangK(k))).length
  return { ...t, _xem: 'Chi tiết', _d: i, _ky: ky, ma: d.ma, ten: d.ten, gt, da, con: gt - da, kyNay: da - daPhanBoToiKy(the, kyTr, goi),
    kyPb: so(d.ky), kyDaPb, kyConPb: Math.max(0, so(d.ky) - kyDaPb), ngayBdPb: ngayBd(t, d), tkTt: tkTtCua(d), tkCp: tkCpCua(d), _k: `${t.soThe}#${i}` }
}

/** Hàng của một thẻ ở danh sách kỳ yyyymm, thẻ mẫu lẫn thẻ thêm trong phiên: một hàng Tổng hợp (mã, tên dòng đầu, giá trị cộng các dòng)
 *  rồi mỗi dòng một hàng Chi tiết (T969). Thẻ ghi tăng sau kỳ đang xem thì chưa có hàng nào (T1195) */
export function moRongThe(r: Row, ky: number): Row[] {
  if (Math.floor(ngaySo(String(r.ngay ?? '')) / 100) > ky) return []
  const the = r as V, dong = (r.dong ?? []) as DongPb[]
  const gt = dong.reduce((s, d) => s + so(d.gt), 0), da = daPhanBoToiKy(the, ky)
  const ten = dong.length ? `${dong[0].ten ?? ''}${dong.length > 1 ? ` và ${dong.length - 1} mục khác` : ''}` : r.ten
  return [{ ...r, _xem: 'Tổng hợp', _ky: ky, _k: r.soThe, ma: dong[0]?.ma, ten, gt, da, con: gt - da, kyNay: da - daPhanBoToiKy(the, ky % 100 === 1 ? ky - 89 : ky - 1) },
    ...dong.map((_, i) => dongChiTietDs(the, i, ky))]
}

/** Bảng chi tiết phân bổ chi phí: mỗi dòng của thẻ một hàng, phân bổ trong kỳ (yyyymm), luỹ kế tới hết kỳ, còn lại */
export function bangPhanBo(the: V, ky: number): Row[] {
  return (the.dong as DongPb[] ?? []).map(d => {
    const lich = lichDong(the, d).filter(k => !k.ngung)
    const thang = (k: { ngay: string }) => Math.floor(ngaySo(k.ngay) / 100)
    const kyNay = lich.filter(k => thang(k) === ky).reduce((s, k) => s + k.tien, 0)
    const luyKe = (laDau(the) ? so(d.da) : 0) + lich.filter(k => thang(k) <= ky).reduce((s, k) => s + k.tien, 0)
    return { soThe: the.soThe, loai: the.loai, lyDoCt: the.lyDoCt, ma: d.ma, ten: d.ten, ngayPb: ngayBd(the, d), gt: so(d.gt), soKy: so(d.ky), kyNay, luyKe, con: so(d.gt) - luyKe }
  })
}

/** Bảng kê chi phí phân bổ nhiều kỳ (10.4.4): mỗi dòng chi tiết của thẻ một hàng, số liệu tới hết kỳ ky (yyyymm).
 *  Đã PB tới đầu kỳ: luỹ kế tới hết kỳ trước; Số tháng đã PB tính cả tháng đang xem, Số tháng còn lại = Số tháng PB - Số tháng đã PB; Giá trị đầu kỳ: giá trị còn lại tới hết kỳ trước */
export function bangKePhanBo(the: V, ky: number): Row[] {
  const kyTruocKy = ky % 100 === 1 ? ky - 89 : ky - 1
  return (the.dong as DongPb[] ?? []).map(d => {
    const lich = lichDong(the, d).filter(k => !k.ngung)
    const thang = (k: { ngay: string }) => Math.floor(ngaySo(k.ngay) / 100)
    const daTruoc = laDau(the) ? so(d.da) : 0
    const nguyenGia = so(d.gt)
    const luyKe = daTruoc + lich.filter(k => thang(k) <= ky).reduce((s, k) => s + k.tien, 0)
    const luyKeTruoc = daTruoc + lich.filter(k => thang(k) <= kyTruocKy).reduce((s, k) => s + k.tien, 0)
    // Đã PB, số tháng đã PB: luỹ kế tới hết kỳ trước kỳ đang xem (thẻ dư đầu kỳ cộng thêm phần đã phân bổ trước khi dùng phần mềm)
    const kyDaPb = (laDau(the) ? so(d.kyDa) : 0) + lich.filter(k => thang(k) <= ky && k.tien > 0).length   // tính cả tháng đang xem
    const kyCon = Math.max(0, so(d.ky) - kyDaPb)
    return { soThe: the.soThe, cn: the.cn, ten: d.ten, loai: the.loai, ngayPb: ngayBd(the, d), nguyenGia, soKy: so(d.ky), daPb: luyKeTruoc, kyDaPb,
      dauKy: nguyenGia - luyKeTruoc, kyNay: luyKe - luyKeTruoc, luyKe, kyCon, con: nguyenGia - luyKe }
  })
}

/** Khung xem nhanh ở danh sách thẻ: các dòng chi tiết phân bổ của thẻ, chỉ xem */
export function veChiTietThe(the: V) {
  const rows = (the.dong as DongPb[] ?? []).map((d, i) => ({ ...d, ...tinhDong(the, d), ngayPb: ngayBd(the, d), _stt: i + 1 }))
  const tong = (k: string) => rows.reduce((s, r) => s + so((r as Row)[k]), 0)
  return (
    <Table motDong rows={rows} sum={{ ten: 'Cộng', gt: tong('gt'), tienKy: tong('tienKy') }} cols={[
      { k: '_stt', t: 'STT', c: true, w: 50 },
      { k: 'ma', t: `Mã ${muc(the)}`, w: 120 },
      { k: 'ten', t: `Tên ${muc(the)}` },
      ...(laCcdc(the) ? [{ k: 'dvt', t: 'ĐVT', w: 70 }] : []),
      { k: 'gt', t: 'Số tiền', num: true, w: 150 },
      { k: 'ky', t: 'Số tháng phân bổ', num: true, w: 130 },
      { k: 'tienKy', t: 'Số tiền phân bổ hằng kỳ', num: true, w: 170 },
      { k: 'ngayPb', t: 'Ngày bắt đầu phân bổ', w: 150 },
    ]} />
  )
}

/** Sinh mã cho các dòng chưa gõ tay: nối tiếp số lớn nhất của các thẻ cùng loại */
function capMa(v: V, the: Row[]): DongPb[] {
  const tt = LOAI_THE[v.loai]
  const dong: DongPb[] = v.dong ?? []
  // CCDC chọn mã từ danh mục hàng hoá: bỏ mã tự sinh, giữ mã đã chọn
  if (laCcdc(v)) return dong.map(d => d._maTay ? d : { ...d, ma: undefined })
  if (!tt) return dong
  let n = Math.max(0, ...the.filter(t => t.loai === v.loai && t.soThe !== v.soThe)
    .flatMap(t => (t.dong as DongPb[] ?? []).map(d => Number(String(d.ma).match(/\d+$/)?.[0] ?? 0))))
  // Đổi từ CCDC sang loại khác: mã chọn từ danh mục hàng hoá cũng sinh lại
  return dong.map(d => d._maTay && !CCDC_HANG.some(h => h.ma === d.ma) ? d : { ...d, ma: `${tt.tienTo}.${pad(++n, 4)}`, dvt: undefined, _maTay: false })
}

/** Ô nhập trong lưới: số kiểu quốc tế hoặc chữ, ngày có lịch (T149) */
export function ONhap({ v, so: laSo, ten, onDoi, chiDoc }: { v: unknown; so?: boolean; ten: string; onDoi?: (s: string) => void; chiDoc?: boolean }) {
  if (ten.startsWith('Ngày')) {
    return (
      <ONgay
        className="pb-o"
        ariaLabel={ten}
        readOnly={chiDoc}
        value={String(v ?? '')}
        placeholder="dd/mm/yyyy"
        onChange={s => onDoi?.(s)}
      />
    )
  }
  return (
    <input className={`inp pb-o${laSo ? ' pn-tien' : ''}`} aria-label={ten} readOnly={chiDoc}
      value={laSo ? soQT(v) : String(v ?? '')}
      onChange={e => onDoi?.(laSo ? nhapSoQT(e.target.value) : e.target.value)} />
  )
}

/** Pro (T969): ô chọn tài khoản chi tiết (QD119) hoặc công việc, sản phẩm của dòng thẻ */
function OChonPro({ loai, value, onChange, ten }: { loai: 'tk' | 'cv' | 'tp'; value: string; onChange: (v: string) => void; ten: string }) {
  const { s } = useSession()
  const ds = useMemo(() => loai === 'tk'
    ? locTkChiTiet(heThongTk(s.cheDo), s.goi).map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` }))
    : dsChiTiet(loai), [loai, s.cheDo, s.goi])
  return <ChonDanhMuc dm={loai === 'tk' ? 'taiKhoan' : loai === 'cv' ? 'congViec' : 'sanPham'} nhan={ten} className="inp sm" chiMa khongThem trong="—" value={value} onChange={onChange} ds={ds} />
}

/** Nút Bỏ phân bổ của kỳ Chờ phân bổ ở Lịch phân bổ (T969): kỳ bỏ không bao giờ Đã phân bổ, lịch thêm kỳ cuối nhận số tiền kỳ bỏ; ghi nhật ký thao tác */
function NutBoPb({ the, i, j, ngay, tien, ten, dong, doi }: { the: V; i: number; j: number; ngay: string; tien: number; ten: string; dong: DongPb[]; doi: (k: string, val: unknown) => void }) {
  const { s, toast } = useSession()
  return (
    <button type="button" className="btn sm ghost" aria-label={`Bỏ phân bổ ${ten} kỳ ${ngay.slice(3)}`} onClick={() => {
      const cuoi = lichDong(the, dong[i]).filter(k => !k.bo).pop()!.ngay
      boPhanBoKy(the.soThe, i, j)
      const them = lichDong(the, dong[i]).filter(k => k.them).pop()?.ngay ?? cuoi
      ghiNhatKy('dm/8-1-1', String(the.soThe), String(the.soThe), s.ten, `Sửa thẻ, bỏ phân bổ kỳ ${ngay.slice(3)} của ${ten}, số tiền ${soQT(tien)} chuyển sang kỳ ${them.slice(3)}`)
      toast(`Đã bỏ phân bổ kỳ ${ngay.slice(3)}, thêm kỳ ${them.slice(3)}`)
      doi('dong', [...dong])   // vẽ lại lịch
    }}>Bỏ phân bổ</button>
  )
}

/** Đánh số thẻ theo Cấu hình kế toán (T284): thẻ ghi tăng TCP{YY}{MM}-{0000}, thẻ dư đầu kỳ TDK{YY}{MM}-{0000};
 *  YY, MM theo ngày ghi tăng, số thứ tự nối tiếp số lớn nhất cùng tiền tố, cùng tháng */
export const TIEN_TO_THE = { the: 'TCP', dau: 'TDK' }
export function soTheKeTiep(daCo: unknown[], kieu: 'the' | 'dau', ngay: string): string {
  const [, mm, yy] = ngay.split('/')
  if (!mm || !yy) return ''
  const dau = `${TIEN_TO_THE[kieu]}${yy.slice(2)}${pad(+mm)}-`
  const n = Math.max(0, ...daCo.map(String).filter(s => s.startsWith(dau) && /^\d+$/.test(s.slice(dau.length))).map(s => +s.slice(dau.length)))
  return `${dau}${pad(n + 1, 5)}`
}

/** Ngày ngừng mặc định khi tích: hôm nay (gói Free, Standard: cuối tháng này), không sớm hơn ngày bắt đầu phân bổ */
function ngayNgungMd(bd: string, thang: boolean): string {
  const d = new Date(), hn = thang ? cuoiThang(d.getFullYear(), d.getMonth() + 1) : homNay()
  if (!(ngaySo(bd) > ngaySo(hn))) return hn
  const [, m, y] = bd.split('/').map(Number)
  return thang ? cuoiThang(y, m) : bd
}

/** Ô nhập tháng trong lưới: gõ mm/yyyy hoặc bấm mở bảng 12 tháng theo năm; lưu ngày cuối tháng dd/mm/yyyy, gõ dở thì lưu rỗng để báo lỗi khi lưu (T159, T165) */
function OThang({ v, ten, onDoi }: { v: unknown; ten: string; onDoi: (s: string) => void }) {
  const m = String(v ?? '').match(/^\d{1,2}\/(\d{1,2})\/(\d{4})$/)
  const [go, setGo] = useState(m ? `${pad(+m[1])}/${m[2]}` : '')
  // Giá trị bị khống chế đổi từ ngoài (vd về tháng bắt đầu phân bổ) thì ô hiện theo (T296)
  useEffect(() => { if (m) setGo(`${pad(+m[1])}/${m[2]}`) }, [String(v ?? '')])
  const [mo, setMo] = useState(false)
  const [nam, setNam] = useState(m ? +m[2] : new Date().getFullYear())
  const o = useRef<HTMLDivElement>(null)
  const chon = (t: number, y: number) => { setGo(`${pad(t)}/${y}`); onDoi(cuoiThang(y, t)); setMo(false) }
  return (
    <div className="ct-ngay" ref={o}>
      <input className="inp pb-o" aria-label={ten} placeholder="mm/yyyy" value={go} onClick={() => setMo(true)}
        onChange={e => {
          setGo(e.target.value)
          const t = e.target.value.match(/^(\d{1,2})\/(\d{4})$/)
          onDoi(t && +t[1] >= 1 && +t[1] <= 12 ? cuoiThang(+t[2], +t[1]) : '')
        }} />
      <button type="button" className="ct-ngay-nut" title="Chọn tháng" aria-label={`Chọn tháng ${ten}`} tabIndex={-1} onClick={() => setMo(x => !x)}>
        <Icon n="calendar" className="ic sm" />
      </button>
      {/* Bảng 12 tháng như chế độ chọn tháng của bộ lọc kỳ (kn-*) */}
      <Popover anchor={o} open={mo} onClose={() => setMo(false)} align="start" width={272} className="dp-pop">
        <div className="pb-thang-pop">
          <div className="kn-dau">
            <button type="button" className="kn-nav-btn" onClick={() => setNam(y => y - 1)} title="Lùi 1 năm">«</button>
            <span className="kn-dau-ten">Năm {nam}</span>
            <button type="button" className="kn-nav-btn" onClick={() => setNam(y => y + 1)} title="Tiến 1 năm">»</button>
          </div>
          <div className="kn-luoi-thang">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(t => (
              <button key={t} type="button" className={`kn-thang-btn${m && +m[1] === t && +m[2] === nam ? ' on' : ''}`} onClick={() => chon(t, nam)}>Thg {t}</button>
            ))}
          </div>
        </div>
      </Popover>
    </div>
  )
}

export const THE_PHAN_BO: CauHinhDM = {
  ten: 'thẻ chi phí phân bổ',
  moTa: 'Dùng cho các khoản chi phí cần phân bổ: Tài sản cố định, Công cụ dụng cụ, chi phí trả trước',
  toanMan: { icon: 'phanbo', id: v => String(v.soThe ?? ''), lichSuMau: lichSuMauThe, moTaDoi: moTaDoiThe },
  // Tiện ích (T297): thẻ ghi tăng, thẻ dư đầu kỳ đều xoá được; chỉ thẻ dư đầu kỳ sao chép (giữ dòng, bỏ ngừng phân bổ, số thẻ đánh mới)
  tienIch: {
    xoa: () => true,
    chanXoa: v => lyDoKhongXoaThe(v),   // kỳ đã khoá sổ chứa kỳ phân bổ của thẻ thì không xoá (T439)
    saoChep: v => !laDau(v) ? null : {
      loai: v.loai, ngayPb: v.ngayPb, soCt: v.soCt, ngayCt: v.ngayCt, ghiChuCt: v.ghiChuCt, lyDoCt: v.lyDoCt,
      dong: (v.dong as DongPb[] ?? []).map(d => ({ ...d, ngung: undefined, ngayNgung: undefined, _pbSua: undefined })),
    },
  },
  soQuocTe: true,
  // Thẻ ghi tăng đều xuất phát từ chứng từ gốc nên chỉ có nút Lưu; thẻ dư đầu kỳ nhập tay vẫn Lưu và thêm
  anThemTiep: v => !laDau(v),
  // Hai kiểu thẻ: thẻ ghi tăng trong kỳ, thẻ dư đầu kỳ (khai phần đã phân bổ trước khi dùng phần mềm)
  bien: [
    // Gói Free: nút Ghi tăng mở form tạo thẻ mới (T421); gói trên: Ghi tăng mở danh sách khoản chờ ghi tăng (T436).
    // Thẻ từ phiếu chi chờ phân bổ vẫn tự mở khi lưu phiếu ở mọi gói (T419)
    { k: 'the', ten: 'thẻ chi phí phân bổ', nut: 'Ghi tăng', icon: 'grid', goi: ['S'] },
    { k: 'dau', ten: 'thẻ chi phí phân bổ dư đầu kỳ', nut: 'Ghi tăng dư đầu kỳ', icon: 'clock', menu: 'Thẻ chi phí phân bổ đầu kỳ' },
  ],
  khoi: [{
    ten: 'Thông tin chung',
    anDau: true,   // bỏ thanh tiêu đề, nhường chỗ cho lưới chi tiết (T165)
    truong: [
      // Loại thẻ, Ngày ghi tăng; thẻ thường ghi tăng từ ngày đầu năm, thẻ dư đầu kỳ trước ngày đầu năm.
      // Ngày bắt đầu phân bổ, ngừng phân bổ nhập theo từng dòng ở tab Chi tiết phân bổ (T159)
      { k: 'loai', nhan: 'Loại thẻ', kieu: 'chon', batBuoc: true, ds: Object.keys(LOAI_THE), dsGoi: { S: loaiTheTheoGoi('S'), PR: loaiTheTheoGoi('PR') } },
      // Sửa thẻ ghi tăng có sẵn: ngày ghi tăng chỉ đọc (theo chứng từ gốc) (T165)
      { k: 'ngay', nhan: 'Ngày ghi tăng', kieu: 'ngay', batBuoc: true, dauNam: v => laDau(v) ? 'truoc' : 'tu', chiDoc: v => !laDau(v) && Boolean(v._sua) },
      // Số thẻ tự sinh, chỉ hiện ở tiêu đề giữa form, không lặp ô riêng (T647)
      { k: 'soThe', nhan: 'Số thẻ', kieu: 'chu', batBuoc: true, chiDoc: true, hien: () => false },
      // Lý do nghiệp vụ: thẻ ghi tăng lấy từ phiếu gốc sang, chỉ xem; thẻ dư đầu kỳ không có phiếu gốc nên chọn trong các lý do phân bổ nhiều kỳ (T1005)
      { k: 'lyDoCt', nhan: 'Lý do nghiệp vụ', kieu: 'chon', batBuoc: true, ds: LY_PHAN_BO_TEN, chiDoc: v => !laDau(v), hien: v => laDau(v) || Boolean(v.lyDoCt) },
    ],
  }, {
    ten: 'Chi tiết phân bổ',
    truong: [],
    bang: (v, doi, goi, xem) => {
      const dong: DongPb[] = v.dong ?? []
      const thang = theoThang(goi)
      const pro = goi === 'PR'
      const coCv = pro && dong.some(d => chiTietTheoTk(tkCpCua(d)).cv)
      const coSp = pro && dong.some(d => chiTietTheoTk(tkCpCua(d)).tp)
      // Đang xem: ô hiện chữ trơn như bảng chi tiết phiếu chi, bấm Sửa mới hiện ô nhập (T287)
      const SO = new Set(['sl', 'dg', 'gt', 'da', 'kyDa', 'ky', 'kyCon', 'can', 'tienKy', 'daHt', 'conHt'])
      const chu = (k: string, r: Row) => SO.has(k) ? soQT(r[k]) : String(r[k] ?? '')
      // Sửa thẻ ghi tăng có sẵn: số tiền chỉ đọc theo chứng từ gốc; CCDC sửa số lượng thì đơn giá = số tiền / số lượng (T165)
      // Thẻ tạo từ phiếu chi (_goc) cũng khoá số tiền theo chứng từ gốc (T296)
      const khoaTien = !laDau(v) && (Boolean(v._sua) || Boolean(v._goc))
      const sua = (i: number, p: Partial<DongPb>, giuLich = false) =>
        doi('dong', dong.map((d, j) => j === i ? { ...d, ...p, ...(giuLich ? {} : { _pbSua: undefined }) } : d))
      // CCDC khoá số tiền chưa có đơn giá (vd vừa tạo từ phiếu chi, số lượng 1): đơn giá = số tiền / số lượng (T296)
      const rows: Row[] = dong.map((d, i) => ({ ...d, ...(laCcdc(v) && khoaTien && (d.dg === undefined || d.dg === '') && so(d.sl) > 0 ? { dg: Math.round(so(d.gt) / so(d.sl)) } : {}), ...tinhDong(v, d), ...hienTaiDong(v, d, goi), _i: i }))
      // Dòng Cộng (không có _i) chỉ hiện chữ, không vẽ ô nhập
      const o = (k: keyof DongPb, ten: string, laSo = true, giuLich = false) => (r: Row) => r._i === undefined ? <b>{r[k]}</b> : xem ? chu(k, r) :
        <ONhap v={r[k]} so={laSo} ten={`${ten} dòng ${r._i + 1}`} onDoi={s => {
          const p: Partial<DongPb> = { [k]: k === 'ma' ? s.toUpperCase() : s }   // mã viết hoa (T597)
          // CCDC: số tiền = số lượng x đơn giá
          if (khoaTien && k === 'sl') p.dg = so(s) > 0 ? String(Math.round(so(r.gt) / so(s))) : ''
          else if (laCcdc(v) && (k === 'sl' || k === 'dg')) p.gt = String(Math.round(so(k === 'sl' ? s : r.sl) * so(k === 'dg' ? s : r.dg)))
          if (k === 'ma') p._maTay = true
          // Thẻ dư đầu kỳ, khống chế ngay khi gõ (T296): đã phân bổ không vượt số tiền, số tháng đã phân bổ không vượt số tháng phân bổ;
          // hạ số tiền, số tháng xuống dưới phần đã phân bổ thì phần đã phân bổ hạ theo
          if (laDau(v)) {
            const gt = so(p.gt ?? (k === 'gt' ? s : r.gt)), ky = so(k === 'ky' ? s : r.ky)
            const da = so(k === 'da' ? s : r.da), kyDa = so(k === 'kyDa' ? s : r.kyDa)
            if (gt > 0 && da > gt) p.da = String(gt)
            if (ky > 0 && kyDa > ky) p.kyDa = String(ky)
          }
          sua(r._i, p, giuLich)
        }} />
      const ro = (k: string) => (r: Row) => r._i === undefined ? <b>{r[k]}</b> : xem ? chu(k, r) : <ONhap v={r[k]} so ten={k} chiDoc />
      const tong = (k: string) => soQT(rows.reduce((s, r) => s + so(r[k]), 0))
      return {
        cols: [
          { k: '_stt', t: '#', c: true, w: 36, r: r => r._i + 1 },   // như bảng chi tiết phiếu chi
          // Thẻ CCDC: chọn mã như chọn hàng hoá ở phiếu mua (ô có tìm, thêm mới tại form) từ danh mục hàng hoá loại Công cụ dụng cụ;
          // tên, ĐVT lấy theo danh mục, tên vẫn sửa được như phiếu mua
          { k: 'ma', t: `Mã ${muc(v)}`, w: 96, wCung: true, r: laCcdc(v) ? (r: Row) => r._i === undefined ? null
            : xem ? r.ma : <ChonDanhMuc dm="ccdc" nhan="công cụ dụng cụ" coMa chiMa className="inp sm" trong="Chọn" value={r.ma ?? ''} gon
              ds={CCDC_HANG.map(h => ({ v: h.ma, t: `${h.ma} - ${h.ten}` }))}
              onChange={(ma, m) => {
                const h = CCDC_HANG.find(x => x.ma === ma)
                sua(r._i, { ma, ten: h?.ten ?? m?.t.split(' - ').slice(1).join(' - ') ?? r.ten, dvt: h?.dvt ?? m?.dvt ?? '', _maTay: Boolean(ma) }, true)
              }} />
            : o('ma', 'Mã', false, true) },
          { k: 'ten', t: `Tên ${muc(v)}`, w: 180, r: o('ten', 'Tên', false, true) },   // cột tên nhận phần rộng còn dư (T287)
          ...(laCcdc(v) ? [{ k: 'dvt', t: 'ĐVT', w: 64, wCung: true, r: (r: Row) => r._i === undefined ? null : xem ? r.dvt : <ONhap v={r.dvt} ten={`ĐVT dòng ${r._i + 1}`} chiDoc /> }] : []),
          ...(laCcdc(v) ? [{ k: 'sl', t: 'Số lượng', num: true, w: 84, wCung: true, r: o('sl', 'Số lượng') }, { k: 'dg', t: 'Đơn giá', num: true, w: 112, wCung: true, r: khoaTien ? ro('dg') : o('dg', 'Đơn giá') }] : []),
          { k: 'gt', t: 'Số tiền', num: true, w: 112, wCung: true, r: khoaTien ? ro('gt') : o('gt', 'Số tiền') },
          // Thẻ dư đầu kỳ: Số tháng phân bổ đứng trước Số tháng đã phân bổ (T284)
          ...(laDau(v) ? [{ k: 'da', t: 'Giá trị đã PB', num: true, w: 112, wCung: true, r: o('da', 'Giá trị đã phân bổ') }] : []),
          { k: 'ky', t: 'Số tháng PB', num: true, w: 84, wCung: true, r: o('ky', 'Số tháng phân bổ') },
          ...(laDau(v) ? [{ k: 'kyDa', t: 'Số tháng đã PB', num: true, w: 92, wCung: true, r: o('kyDa', 'Số tháng đã phân bổ') }] : []),
          ...(laDau(v) ? [{ k: 'kyCon', t: 'Số tháng còn PB', num: true, w: 92, wCung: true, r: ro('kyCon') }, { k: 'can', t: 'Giá trị cần PB', num: true, w: 112, wCung: true, r: ro('can') }] : []),
          { k: 'tienKy', t: 'Số tiền PB hằng kỳ', num: true, w: 112, wCung: true, r: ro('tienKy') },
          // Tới tháng hiện tại theo ngày máy: đã phân bổ, còn lại = số tiền trừ đã phân bổ (T437); thêm mới thẻ chưa có, chỉ hiện khi xem, sửa thẻ (T702)
          ...(v._sua ? [{ k: 'daHt', t: 'Đã PB tới hiện tại', num: true, w: 120, wCung: true, r: ro('daHt') },
            { k: 'conHt', t: 'Còn lại hiện tại', num: true, w: 120, wCung: true, r: ro('conHt') }] : []),
          // Tiêu đề cột viết tắt phân bổ thành PB cho lưới gọn (T287). Mỗi dòng một ngày bắt đầu phân bổ; đổi ngày thì lịch tính lại, bỏ số đã gõ lại ở các kỳ (T159)
          { k: 'ngayPb', t: 'Ngày bắt đầu PB', w: 132, wCung: true, r: (r: Row) => r._i === undefined ? null
            // Thẻ dư đầu kỳ: ngày theo Ngày bắt đầu làm việc, chỉ xem (T782)
            : xem || laDau(v) ? ngayBd(v, r as DongPb) : <ONhap v={ngayBd(v, r as DongPb)} ten={`Ngày bắt đầu phân bổ dòng ${r._i + 1}`} onDoi={s => sua(r._i, { ngayPb: khongTruoc(s, String(v.ngay ?? '')) })} /> },
          // Pro (T969): TK chi phí trả trước lấy từ chứng từ gốc, chỉ đọc; thẻ dư đầu kỳ nhập mới thì sửa được.
          // TK chi phí là tài khoản chi phí khi phân bổ, theo lý do nghiệp vụ, sửa được. Công việc, sản phẩm theo TK chi phí, lấy từ chứng từ gốc nếu có, không có thì nhập
          ...(pro ? [
            { k: 'tkTt', t: 'TK chi phí trả trước', w: 130, wCung: true, r: (r: Row) => r._i === undefined ? null
              : xem || !laDau(v) ? tkTtCua(r) : <OChonPro loai="tk" ten="tài khoản chi phí trả trước" value={tkTtCua(r)} onChange={x => sua(r._i, { tkTt: x }, true)} /> },
            { k: 'tkCp', t: 'TK chi phí', w: 110, wCung: true, r: (r: Row) => r._i === undefined ? null
              : xem ? tkCpCua(r) : <OChonPro loai="tk" ten="tài khoản chi phí" value={tkCpCua(r)} onChange={x => sua(r._i, { tkCp: x }, true)} /> },
            ...(coCv ? [{ k: 'cv', t: 'Công việc', w: 120, wCung: true, r: (r: Row) => r._i === undefined ? null : !chiTietTheoTk(tkCpCua(r)).cv ? '—'
              : xem ? r.cv || '—' : <OChonPro loai="cv" ten="công việc" value={r.cv ?? ''} onChange={x => sua(r._i, { cv: x }, true)} /> }] : []),
            ...(coSp ? [{ k: 'sp', t: 'Sản phẩm', w: 120, wCung: true, r: (r: Row) => r._i === undefined ? null : !chiTietTheoTk(tkCpCua(r)).tp ? '—'
              : xem ? r.sp || '—' : <OChonPro loai="tp" ten="sản phẩm" value={r.sp ?? ''} onChange={x => sua(r._i, { sp: x }, true)} /> }] : []),
          ] : []),
          // Chỉ có khi sửa thẻ: tích ngừng từng dòng; có dòng tích thì hiện cột ngày (gói Free, Standard: tháng) ngừng phân bổ
          // Đang xem mà không dòng nào ngừng thì ẩn cột cho lưới gọn (T287)
          ...(v._sua && (!xem || dong.some(d => d.ngung)) ? [{ k: 'ngung', t: 'Ngừng PB', w: 72, wCung: true, c: true, r: (r: Row) => r._i === undefined ? null
            : <input type="checkbox" aria-label={`Ngừng phân bổ dòng ${r._i + 1}`} checked={Boolean(r.ngung)}
              onChange={e => sua(r._i, { ngung: e.target.checked, ngayNgung: e.target.checked ? ngayNgungMd(ngayBd(v, r as DongPb), thang) : undefined }, true)} /> }] : []),
          ...(dong.some(d => d.ngung) ? [{ k: 'ngayNgung', t: thang ? 'Tháng ngừng PB' : 'Ngày ngừng PB', w: 132, wCung: true, r: (r: Row) => r._i === undefined || !r.ngung ? null
            : xem ? (thang ? String(r.ngayNgung ?? '').slice(3) : r.ngayNgung) : thang ? <OThang v={r.ngayNgung} ten={`Tháng ngừng phân bổ dòng ${r._i + 1}`} onDoi={s => sua(r._i, { ngayNgung: khongTruoc(s, cuoiThangCua(ngayBd(v, r as DongPb))) }, true)} />
            : <ONhap v={r.ngayNgung} ten={`Ngày ngừng phân bổ dòng ${r._i + 1}`} onDoi={s => sua(r._i, { ngayNgung: khongTruoc(s, ngayBd(v, r as DongPb)) }, true)} /> }] : []),
          // Thẻ TSCĐ: Số hiệu, Mô tả chi tiết là hai cột cuối
          ...(laTscd(v) ? [{ k: 'soHieu', t: 'Số hiệu', w: 110, wCung: true, r: o('soHieu', 'Số hiệu', false, true) }, { k: 'moTa', t: 'Mô tả chi tiết', w: 220, r: o('moTa', 'Mô tả chi tiết', false, true) }] : []),
          // Thẻ ghi tăng lấy dòng từ chứng từ gốc, không xoá dòng; chỉ thẻ dư đầu kỳ nhập tay có nút xoá dòng (T165)
          ...(laDau(v) ? [{ k: '_xoa', t: '', w: 44, c: true, r: (r: Row) => r._i === undefined ? null : (
            <button type="button" className="icon-btn sm" title="Xoá dòng" aria-label={`Xoá dòng ${r._i + 1}`}
              onClick={() => doi('dong', dong.filter((_, j) => j !== r._i))}><Icon n="trash" className="ic sm" /></button>
          ) }] : []),
        ],
        rows,
        sum: { ten: 'Cộng', gt: tong('gt'), ...(laDau(v) ? { da: tong('da'), can: tong('can') } : {}), tienKy: tong('tienKy'), daHt: tong('daHt'), conHt: tong('conHt') },
        // Nút dưới lưới như bảng chi tiết phiếu chi: Thêm dòng, Xoá hết; chỉ thẻ dư đầu kỳ (T165)
        chan: laDau(v) && (
          <div className="row pb-chan">
            <button type="button" className="btn sm ghost" onClick={() => doi('dong', [...dong, { sl: 1, ngayPb: dong.length ? ngayBd(v, dong[dong.length - 1]) : String(v.ngayPb ?? v.ngay ?? '') }])}>
              <Icon n="plus" className="ic sm" />Thêm dòng
            </button>
            {dong.length > 0 && (
              <button type="button" className="btn sm ghost" style={{ color: 'var(--red)' }} onClick={() => doi('dong', [])}>
                <Icon n="trash" className="ic sm" />Xoá hết
              </button>
            )}
          </div>
        ),
        trong: 'Chưa có dòng nào',
      }
    },
  }, {
    ten: 'Lịch phân bổ',   // trước là Đã phân bổ (T438)
    truong: [],
    bang: (v, doi, goi, xem) => {
      const kh = canKichHoat(goi)
      const thangK = (k: { ngay: string }) => Math.floor(ngaySo(k.ngay) / 100)
      const dong: DongPb[] = v.dong ?? []
      // Hết các kỳ của dòng 1 rồi tới dòng 2; sau mỗi dòng là dòng cộng của dòng đó
      let stt = 0
      const rows: Row[] = dong.flatMap((d, i): Row[] => {
        const lich = lichDong(v, d)
        if (!lich.length) return []
        const ten = d.ten || `Dòng ${i + 1}`
        return [
          ...lich.map((k, j) => ({ ...k, ten, _stt: ++stt, _i: i, _j: j })),
          { _cong: 1, ten: `Cộng ${ten}`, tien: lich.filter(k => !k.bo).reduce((s, k) => s + k.tien, 0) },
        ]
      })
      const tong = rows.filter(r => !r._cong && !r.bo).reduce((s, r) => s + r.tien, 0)
      return {
        cols: [
          { k: '_stt', t: 'STT', c: true, w: 60 },
          { k: 'ten', t: `Tên ${muc(v)}`, r: r => r._cong ? <b>{r.ten}</b> : r.ten },
          // Bản Pro (T969): bút toán của kỳ: Nợ TK chi phí, Có TK chi phí trả trước của dòng thẻ
          ...(goi === 'PR' ? [
            { k: 'tkNo', t: 'TK nợ', w: 90, wCung: true, r: (r: Row) => r._cong || r._i === undefined ? null : tkCpCua(dong[r._i]) || '—' },
            { k: 'tkCo', t: 'TK có', w: 90, wCung: true, r: (r: Row) => r._cong || r._i === undefined ? null : tkTtCua(dong[r._i]) || '—' },
          ] : []),
          { k: 'ngay', t: 'Ngày được phân bổ', w: 150 },
          // Gõ lại số tiền từng kỳ; kỳ đã ngừng và dòng cộng chỉ xem
          { k: 'tien', t: 'Số tiền phân bổ', num: true, w: 200, r: r => r._cong ? <b>{soQT(r.tien)}</b> : r._i === undefined ? <b>{r.tien}</b> : r.ngung || r.don || xem ? soQT(r.tien)
            : <ONhap v={r.nhap ?? r.tien} so ten={`Số tiền phân bổ ${r.ten} kỳ ${r._j + 1}`} onDoi={s =>
              doi('dong', dong.map((d, j) => j === r._i ? { ...d, _pbSua: { ...d._pbSua, [r._j]: s } } : d))} /> },
          // Kỳ trước tháng ngừng nhận phần còn lại, chỉ xem (T296)
          // Trạng thái (T438): kỳ ngừng là Ngừng phân bổ. Gói Free, Standard: kỳ tới hết tháng hiện tại là Đã phân bổ, kỳ sau là Chờ phân bổ (T590);
          // gói Plus, Pro: kỳ đã bấm Phân bổ ở danh sách thẻ là Đã phân bổ, chưa bấm là Chờ phân bổ
          { k: 'tt', t: 'Trạng thái', w: 160, r: r => {
            if (r._cong) return null
            if (r.bo) return <St k="dim">Đã bỏ phân bổ</St>
            if (r.ngung) return <St k="dim">Ngừng phân bổ</St>
            const t = thangK(r as { ngay: string })
            if (!kh) return t <= kyNay() ? <St k="ok">Đã phân bổ</St> : <St k="warn">Chờ phân bổ</St>
            return daPhanBoKy(v, t) ? <St k="ok">Đã phân bổ</St> : <St k="warn">Chờ phân bổ</St>
          } },
          // Kỳ Chờ phân bổ có nút Bỏ phân bổ, chỉ khi đang sửa, đang xem thì ẩn; kỳ đã khoá sổ, kỳ vừa thêm thì không (T969)
          { k: 'bo', t: '', w: 120, c: true, r: (r: Row) => {
            if (xem || r._cong || r._i === undefined || r.ngung || r.bo || r.don || r.them || !v.soThe) return null
            const t = thangK(r as { ngay: string })
            if ((kh ? daPhanBoKy(v, t) : t <= kyNay()) || daKhoaSoPh(r.ngay, v.cn, ['ts'])) return null
            return <NutBoPb the={v} i={r._i} j={r._j} ngay={r.ngay} tien={r.tien} ten={r.ten} dong={dong} doi={doi} />
          } },
        ],
        rows,
        rowCls: r => r._cong ? 'pb-cong' : r.ngung ? 'pb-ngung' : '',
        sum: { ten: 'Tổng cộng', tien: soQT(tong) },
        trong: 'Nhập số tiền, số tháng phân bổ ở tab Chi tiết phân bổ và ngày bắt đầu phân bổ để xem các kỳ phân bổ',
      }
    },
  }, {
    // Thẻ dư đầu kỳ: gõ Số chứng từ, Ngày chứng từ, Ghi chú. Thẻ ghi tăng: lấy từ chứng từ gốc, chỉ xem, số chứng từ bấm được để mở chứng từ (T159)
    ten: 'Thông tin mua',
    truong: [],
    ve: (v, doi, xem) => {
      // Đang xem, hoặc thẻ ghi tăng (chỉ xem): dạng thông tin gọn như đầu phiếu Bán hàng POS, số chứng từ bấm mở chứng từ gốc (T284)
      if (xem || !laDau(v)) return (
        <div className="pos-dau tt-mua-xem">
          <div><small>Số chứng từ</small>{v._goc ? <Link className="ds-link-so" to={v._goc} title="Mở chứng từ gốc">{v.soCt}</Link> : <b>{v.soCt}</b>}</div>
          <div><small>Ngày chứng từ</small><b>{v.ngayCt}</b></div>
          <div className="c2"><small>Ghi chú</small><b title={v.ghiChuCt}>{v.ghiChuCt}</b></div>
        </div>
      )
      // Thẻ dư đầu kỳ đang thêm, sửa: gõ Số chứng từ, Ngày chứng từ, Ghi chú
      return (
        <div className="pn-luoi tt-mua">
          <div className="f"><label>Số chứng từ</label>
            <input className="inp" value={v.soCt ?? ''} onChange={e => doi('soCt', e.target.value)} /></div>
          <div className="f"><label>Ngày chứng từ</label>
            <ONgay value={v.ngayCt ?? ''} placeholder="dd/mm/yyyy" onChange={val => doi('ngayCt', val)} /></div>
          <div className="f tt-mua-gc"><label>Ghi chú</label>
            <input className="inp" value={v.ghiChuCt ?? ''} onChange={e => doi('ghiChuCt', e.target.value)} /></div>
        </div>
      )
    },
  }],
  moi: (rows, { kieu, ngayDauNam }) => {
    // Thẻ dư đầu kỳ: ghi tăng ngày cuối năm trước (trước ngày đầu năm), phân bổ tiếp từ ngày đầu năm
    const [dd, mm, yy] = ngayDauNam.split('/').map(Number)
    const truoc = new Date(yy, mm - 1, dd - 1)
    const ngay = kieu === 'dau' ? `${pad(truoc.getDate())}/${pad(truoc.getMonth() + 1)}/${truoc.getFullYear()}` : homNay()
    const v: V = {
      loai: 'Chi phí trả trước', ngay, ngayPb: kieu === 'dau' ? ngayDauNam : ngay, _kieu: kieu,
      ...(kieu === 'dau' ? { lyDoCt: LY_PHAN_BO_TEN.find(l => l === 'Chi phí chờ phân bổ') ?? LY_PHAN_BO_TEN[0] } : {}),   // thẻ dư đầu kỳ mặc định Chi phí chờ phân bổ (T1005)
      soThe: soTheKeTiep(rows.map(r => r.soThe), kieu === 'dau' ? 'dau' : 'the', ngay),
      dong: [{ sl: 1, ngayPb: kieu === 'dau' ? ngayDauNam : ngay }],
    }
    return { ...v, dong: capMa(v, rows) }
  },
  doi: (k, v, rows) => {
    // Đổi loại thẻ hay thêm, xoá dòng: sinh lại mã các dòng chưa gõ tay
    if (k === 'loai' || k === 'dong') return { dong: capMa(v, rows) }
    if (k === 'ngay') {
      // Dòng có ngày bắt đầu phân bổ trước ngày ghi tăng mới thì dời bằng ngày ghi tăng (T296)
      const ng = String(v.ngay ?? '')
      const dong = Number.isNaN(ngaySo(ng)) ? v.dong : (v.dong ?? []).map((d: DongPb) => ngaySo(ngayBd(v, d)) < ngaySo(ng) ? { ...d, ngayPb: ng, _pbSua: undefined } : d)
      // Thẻ mới đổi ngày ghi tăng: số thẻ đánh lại theo tháng mới (T284)
      return { dong, ...(!v._sua ? { soThe: soTheKeTiep(rows.map(r => r.soThe), laDau(v) ? 'dau' : 'the', ng) || v.soThe } : {}) }
    }
    return {}
  },
  loi: (v, ctx) => {
    const dong: DongPb[] = v.dong ?? []
    if (!dong.length) return 'Thẻ cần ít nhất một dòng ở tab Chi tiết phân bổ'
    const c = laCcdc(v) ? dong.findIndex(d => !d.ma) : -1
    if (c >= 0) return `Dòng ${c + 1}: cần chọn mã CCDC từ danh mục hàng hoá`
    const i = dong.findIndex(d => !String(d.ten ?? '').trim() || so(d.gt) <= 0 || so(d.ky) <= 0)
    if (i >= 0) return `Dòng ${i + 1}: cần nhập tên, số tiền và số tháng phân bổ`
    // Thẻ dư đầu kỳ: phần đã phân bổ không vượt giá trị, số tháng ban đầu (T296)
    const g = laDau(v) ? dong.findIndex(d => so(d.da) > so(d.gt)) : -1
    if (g >= 0) return `Dòng ${g + 1}: giá trị đã phân bổ không được lớn hơn số tiền ${soQT(so(dong[g].gt))}`
    const j = laDau(v) ? dong.findIndex(d => so(d.kyDa) >= so(d.ky)) : -1
    if (j >= 0) return `Dòng ${j + 1}: số tháng đã phân bổ phải nhỏ hơn số tháng phân bổ`
    const b = dong.findIndex(d => Number.isNaN(ngaySo(ngayBd(v, d))))
    if (b >= 0) return `Dòng ${b + 1}: cần nhập ngày bắt đầu phân bổ dạng dd/mm/yyyy`
    // Ngày bắt đầu phân bổ bằng hoặc sau ngày ghi tăng, cả thẻ ghi tăng và thẻ dư đầu kỳ (T296)
    const t = dong.findIndex(d => ngaySo(ngayBd(v, d)) < ngaySo(String(v.ngay ?? '')))
    if (t >= 0) return `Dòng ${t + 1}: ngày bắt đầu phân bổ phải bằng hoặc sau ngày ghi tăng ${v.ngay}`
    const n = dong.findIndex(d => d.ngung && Number.isNaN(ngaySo(String(d.ngayNgung ?? ''))))
    if (n >= 0) return `Dòng ${n + 1}: cần nhập ngày (tháng) ngừng phân bổ`
    // Ngày ngừng (gói Free, Standard: ngày cuối tháng ngừng) sau hoặc bằng ngày bắt đầu phân bổ của dòng
    const s = dong.findIndex(d => d.ngung && ngaySo(String(d.ngayNgung)) < ngaySo(ngayBd(v, d)))
    if (s >= 0) return `Dòng ${s + 1}: ngày ngừng phân bổ phải sau hoặc bằng ngày bắt đầu phân bổ ${ngayBd(v, dong[s])}`
    // QD119, bản Pro: TK chi phí trả trước, TK chi phí phải là tài khoản chi tiết
    if (ctx) for (let k = 0; k < dong.length; k++) {
      const e = loiTkTongHop(tkTtCua(dong[k]), ctx.cheDo, ctx.goi) ?? loiTkTongHop(tkCpCua(dong[k]), ctx.cheDo, ctx.goi)
      if (e) return `Dòng ${k + 1}: ${e}`
    }
    return null
  },
  // Tổng các kỳ của từng dòng phải bằng giá trị cần phân bổ của dòng đó; lệch thì hỏi dồn phần lệch vào kỳ cuối của dòng
  kiemLuu: v => {
    const dong: DongPb[] = v.dong ?? []
    const lech = dong.map(d => {
      const lich = lichDong(v, d)
      return lich.length ? tinhDong(v, d).can - lich.filter(k => !k.bo).reduce((s, k) => s + k.tien, 0) : 0
    })
    const ds = dong.map((d, i) => lech[i] !== 0 ? `${d.ten || `dòng ${i + 1}`} (lệch ${soQT(lech[i])} đ)` : '').filter(Boolean)
    if (!ds.length) return null
    // Hộp hỏi theo bản vẽ (T889): một dòng lệch thì hiện giá trị, cộng các kỳ, chênh; nhiều dòng thì liệt kê
    const i1 = lech.findIndex(l => l !== 0)
    const lich1 = lichDong(v, dong[i1]).filter(k => !k.bo), can1 = tinhDong(v, dong[i1]).can, l1 = lech[i1]
    const mot = ds.length === 1
    return {
      loai: 'canhBao',
      tieuDe: mot ? `Tổng ${lich1.length} kỳ phân bổ lệch ${soQT(Math.abs(l1))} đồng` : `${ds.length} dòng có tổng phân bổ lệch`,
      hoi: mot
        ? `${l1 > 0 ? 'Cộng' : 'Trừ'} ${soQT(Math.abs(l1))} đồng ${l1 > 0 ? 'vào' : 'ở'} kỳ cuối ${lich1[lich1.length - 1].ngay.slice(3)} để tổng khớp giá trị ${dong.length === 1 ? 'thẻ' : 'dòng'}?`
        : `${ds.join(', ')}. Dồn phần lệch vào kỳ cuối của từng dòng cho khớp?`,
      anhHuong: mot ? [{ nhan: dong.length === 1 ? 'Giá trị thẻ' : 'Giá trị dòng', gt: soQT(can1) }, { nhan: 'Cộng các kỳ', gt: soQT(can1 - l1) }, { nhan: 'Chênh', gt: soQT(l1), mau: 'vang' }] : undefined,
      nut: mot ? (l1 > 0 ? 'Cộng vào kỳ cuối' : 'Trừ ở kỳ cuối') : 'Chỉnh kỳ cuối từng dòng',
      sua: { dong: dong.map((d, i) => {
        if (!lech[i]) return d
        const lich = lichDong(v, d), cuoi = lich.length - 1
        return { ...d, _pbSua: { ...d._pbSua, [cuoi]: String(lich[cuoi].tien + lech[i]) } }
      }) },
    }
  },
}
