// Phiếu đã xoá, phiếu mới lưu, phiếu đã sửa và nhật ký thao tác trong phiên (bản mẫu chưa có backend): giữ tới khi tải lại trang (T48, T49, T51)
import { useSyncExternalStore } from 'react'
import type { Row } from '../../modules/types'
import { ttNghiepVu } from './gen'

const daXoa = new Set<string>()
const phieuMoi = new Map<string, Row[]>()
const daSua = new Map<string, Partial<Row>>()
export interface DongNhatKy { luc: string; ai: string; viec: string; so: string; man: string; id: string; rieng?: boolean }   // rieng: chỉ hiện ở lịch sử của phiếu, không lên Nhật ký hệ thống (T1193)
const nhatKy: DongNhatKy[] = []   // mới nhất ở đầu

/** Thời điểm theo ngày làm việc của bản mẫu (07/10/2026), giờ phút theo đồng hồ máy */
export function bayGio() {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0')
  return `07/10/2026 ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Ghi một dòng nhật ký thao tác trên phiếu */
export function ghiNhatKy(man: string, id: string, so: string, ai: string, viec: string, rieng?: boolean) {
  nhatKy.unshift({ luc: bayGio(), ai, viec, so, man, id, rieng })
  banSo++
  nghe.forEach(f => f())
}
const nghe = new Set<() => void>()
let banSo = 0

/** Đã xoá trong phiên chưa, dùng ngoài React (T439) */
export const laDaXoa = (man: string, id: unknown) => daXoa.has(`${man}|${id}`)

/** Phiếu sinh kèm từ phiếu khác (vd dòng kê khai mua vào của phiếu chi có hoá đơn): thay toàn bộ phiếu có id bắt đầu bằng tienTo bằng danh sách mới */
export function thayPhieuLienKet(man: string, tienTo: string, rows: Row[]) {
  phieuMoi.set(man, [...rows, ...(phieuMoi.get(man) ?? []).filter(r => !String(r.id).startsWith(tienTo))])
  banSo++
  nghe.forEach(f => f())
}
export const MAN_KE_KHAI_MUA = 'thue/6-1-1'

export function xoaPhieu(man: string, ds: { id: string; so: string }[], ai: string) {
  for (const x of ds) {
    daXoa.add(`${man}|${x.id}`)
    if (man === 'tien/2-1-1') phieuMoi.set(MAN_KE_KHAI_MUA, (phieuMoi.get(MAN_KE_KHAI_MUA) ?? []).filter(r => !String(r.id).startsWith(`kkmv-${x.id}-`)))   // xoá phiếu chi thì dòng kê khai mua vào đi theo
    nhatKy.unshift({ luc: bayGio(), ai, viec: 'Xoá chứng từ', so: x.so, man, id: x.id })
  }
  banSo++
  nghe.forEach(f => f())
}

/** Bỏ dấu đã xoá khi người dùng đồng bộ lại phiếu FABi (T1134) */
export function khoiPhucPhieu(man: string, ids: string[]) {
  ids.forEach(id => daXoa.delete(`${man}|${id}`))
  banSo++
  nghe.forEach(f => f())
}
/** Phiếu có trong kho phiên, kể cả đã xoá */
export const phieuPhien = (man: string, id: string) => phieuMoi.get(man)?.find(r => String(r.id) === id)
/** Đưa phiếu đồng bộ vào danh sách. Đã từng có thì thay tại chỗ, bỏ dấu đã xoá (T1134) */
export function napPhieu(man: string, row: Row, ai: string) {
  const id = String(row.id), cu = phieuPhien(man, id)
  if (!cu) { themPhieu(man, row, ai); return }
  phieuMoi.set(man, phieuMoi.get(man)!.map(r => r === cu ? { ...cu, ...row } : r))
  const k = `${man}|${id}`, sua = daSua.get(k)
  // Ghi đè nội dung theo phiếu đồng bộ, giữ liên kết lập trên Accounting như phiếu chi đã trả
  if (sua) daSua.set(k, Object.fromEntries(Object.entries(sua).filter(([c]) => !(c in row))))
  khoiPhucPhieu(man, [id])
}

/** Chứng từ thu, chi sinh từ phiếu mua, bán trả tiền ngay (T85), còn chưa bị xoá. Còn thì chưa xoá được phiếu gốc */
export interface CtTt { id: string; so: string; loai: string }
export function ctTtCon(r: Row | undefined): CtTt | undefined {
  const c = r?._ctTt as CtTt | undefined
  return c && !daXoa.has(`tien/2-1-1|${c.id}`) ? c : undefined
}

/** Phiếu thu, chi thanh toán sau cho phiếu mua, bán (T91), còn chưa xoá */
export interface PhieuTt extends CtTt { tien: number }
export function dsTtCon(r: Row | undefined): PhieuTt[] {
  return ((r?._dsTt as PhieuTt[] | undefined) ?? []).filter(c => !daXoa.has(`tien/2-1-1|${c.id}`))
}
/** Phiếu xuất, nhập điều chỉnh sinh từ phiếu kiểm kê (T126), còn chưa xoá */
export function dsDcCon(r: Row | undefined): CtTt[] {
  return ((r?._dsDc as CtTt[] | undefined) ?? []).filter(c => !daXoa.has(`kho/dieu-chinh|${c.id}`))
}
/** Phiếu trả lại hàng mua lập từ Tiện ích Trả hàng của phiếu mua (T727), còn chưa xoá */
export const MAN_TRA_MUA = 'mua-hang/4-1-4'
export function dsTraCon(r: Row | undefined): CtTt[] {
  return ((r?._dsTra as CtTt[] | undefined) ?? []).filter(c => !daXoa.has(`${MAN_TRA_MUA}|${c.id}`))
}
/** Hàng bán trả lại lập từ Tiện ích Trả hàng của chứng từ bán hàng lập tay (T815), còn chưa xoá */
export const MAN_TRA_BAN = 'ban-hang/3-1-4'
export function dsTraBanCon(r: Row | undefined): CtTt[] {
  return ((r?._dsTraBan as CtTt[] | undefined) ?? []).filter(c => !daXoa.has(`${MAN_TRA_BAN}|${c.id}`))
}
/** Phiếu thu, chi, phiếu trả lại hàng mua, hàng bán trả lại tham chiếu còn: còn thì chưa xoá được phiếu gốc (T85, T91, T727, T815) */
export function ttThamChieu(r: Row | undefined): CtTt | undefined {
  return ctTtCon(r) ?? dsTtCon(r)[0] ?? dsTraCon(r)[0] ?? dsTraBanCon(r)[0]
}
/** Số đã trả, đã thu của phiếu mua, bán (T91). Phiếu mẫu Thanh toán một phần chưa có số liệu: tạm coi đã trả 40% */
export function soDaTra(r: Row): number {
  const tong = Number(r.tong) || 0
  const httt = r._httt as string | undefined
  const t = ttNghiepVu(r).ttTien
  // Trả ngay mà phiếu chi, thu kèm đã xoá thì coi như chưa trả (T658)
  const goc = httt ? (httt === 'congno' || (r._ctTt && !ctTtCon(r)) ? 0 : tong) : t === 'da' ? tong : t === 'mot' ? Math.round(tong * 0.4 / 1000) * 1000 : 0
  if (tong < 0) return goc   // hoá đơn điều chỉnh giảm, huỷ bán ghi âm: chưa thanh toán thì đã thu là 0 (T1179)
  return Math.min(tong, goc + dsTtCon(r).reduce((a, c) => a + c.tien, 0))
}
export function ttTienTheoTra(r: Row): 'chua' | 'mot' | 'da' {
  const tong = Number(r.tong) || 0, d = soDaTra(r)
  return tong > 0 && d >= tong ? 'da' : d > 0 ? 'mot' : 'chua'
}

/** Phiếu mới lưu từ form: hiện lên đầu danh sách của màn */
export function themPhieu(man: string, row: Row, ai?: string) {
  // Ngày tạo, người tạo của phiếu (T132)
  const moi = { ...row, _ngayTao: row._ngayTao ?? bayGio(), _nguoiTao: row._nguoiTao ?? ai ?? '' }
  phieuMoi.set(man, [moi, ...(phieuMoi.get(man) ?? [])])
  banSo++
  nghe.forEach(f => f())
}

/** Bỏ hẳn phiếu mới lưu như chưa từng lập: không vào Đã xoá, không để lại nhật ký, số phiếu kế tiếp lùi lại.
 *  Dùng cho phiếu mẫu tour Hướng dẫn nhanh khi tắt tour (T681). Bỏ luôn phiếu thu, chi, phiếu điều chỉnh sinh kèm */
export function boPhieuMoi(man: string, id: string) {
  const r = (phieuMoi.get(man) ?? []).find(x => String(x.id) === id)
  if (!r) return
  const ds = [{ man, id },
    ...(r._ctTt ? [{ man: 'tien/2-1-1', id: (r._ctTt as CtTt).id }] : []),
    ...((r._dsDc as CtTt[] | undefined) ?? []).map(c => ({ man: 'kho/dieu-chinh', id: c.id }))]
  for (const x of ds) {
    phieuMoi.set(x.man, (phieuMoi.get(x.man) ?? []).filter(p => String(p.id) !== x.id))
    for (let i = nhatKy.length - 1; i >= 0; i--) if (nhatKy[i].man === x.man && nhatKy[i].id === x.id) nhatKy.splice(i, 1)
  }
  banSo++
  nghe.forEach(f => f())
}

/** Số phiếu lập tay trong phiên của một cửa hàng (theo mã hoặc tên), bỏ phiếu đã xoá; dùng khi chặn chuyển cửa hàng sang đơn vị khác (T906) */
export function demPhieuMoiCuaHang(id: string, ten: string) {
  let n = 0
  for (const [man, ds] of phieuMoi) for (const r of ds) if ((r.cn === id || r.cn === ten || r.cuaHang === id) && !laDaXoa(man, r.id)) n++
  return n
}

/** Phiếu đã có sửa trên form rồi lưu: danh sách hiện nội dung mới */
export function suaPhieu(man: string, id: string, moi: Partial<Row>) {
  daSua.set(`${man}|${id}`, { ...daSua.get(`${man}|${id}`), ...moi })
  banSo++
  nghe.forEach(f => f())
}

/** Số phiếu kế tiếp của tiền tố trong tháng 10/2026: 0261 rồi tăng theo số phiếu đã lưu trong phiên */
/** Số phiếu mới (chưa có backend) của một màn thoả điều kiện loc, dùng đếm số thứ tự theo mẫu đánh số ở Cấu hình kế toán */
export const demPhieu = (man: string, loc: (r: Row) => boolean) => (phieuMoi.get(man) ?? []).filter(loc).length

export function soKeTiep(man: string, tienTo: string, rong = 5, hauTo = '', loc?: (r: Row) => boolean) {
  const da = (phieuMoi.get(man) ?? []).filter(r => (loc ? loc(r) : String(r.so).startsWith(tienTo))).length
  return `${tienTo}${String(261 + da).padStart(rong, '0')}${hauTo}`
}

/** Trả về số phiên bản (đổi mỗi lần xoá, thêm, sửa; dùng làm phụ thuộc useMemo), hàm hỏi phiếu đã xoá chưa,
 *  các phiếu mới lưu và hàm áp nội dung đã sửa lên một phiếu */
export function useDaXoa(man: string) {
  const ban = useSyncExternalStore(f => { nghe.add(f); return () => { nghe.delete(f) } }, () => banSo)
  return {
    ban,
    laDaXoa: (id: unknown) => daXoa.has(`${man}|${id}`),
    phieuMoi: phieuMoi.get(man) ?? [],
    apSua: (r: Row): Row => { const s = daSua.get(`${man}|${r.id}`); return s ? { ...r, ...s } : r },
  }
}

/** Phiếu của một màn đúng như danh sách đang thấy, đọc được ngoài React: phiếu lập thêm, phiếu gốc, bỏ phiếu đã xoá, áp phần đã sửa (T483) */
export function apKhoPhieu(man: string, goc: Row[]): Row[] {
  return [...(phieuMoi.get(man) ?? []), ...goc].filter(r => !daXoa.has(`${man}|${r.id}`))
    .map(r => { const s = daSua.get(`${man}|${r.id}`); return s ? { ...r, ...s } : r })
}
/** Số lần kho phiếu đổi: màn tính từ phiếu (vd chi phí trang chủ) dùng để tính lại khi lập, sửa, xoá phiếu (T483) */
/** Số lần kho phiếu đổi, đọc ngoài React: cache tính từ phiếu tự xoá khi số này đổi (T902) */
export const banPhieuHienTai = () => banSo
export const useBanPhieu = () => useSyncExternalStore(f => { nghe.add(f); return () => { nghe.delete(f) } }, () => banSo)

/** Nhật ký trong phiên: của một phiếu (man, id), hoặc tất cả khi không truyền */
export function useNhatKy(man?: string, id?: string) {
  useSyncExternalStore(f => { nghe.add(f); return () => { nghe.delete(f) } }, () => banSo)
  return man ? nhatKy.filter(x => x.man === man && x.id === id) : nhatKy
}
