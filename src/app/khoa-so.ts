// Khoá sổ gói Pro (T478, QD160): hỏi mốc khoá theo cửa hàng và phân hệ. Gói khác không tách phân hệ, trả đúng mốc cửa hàng như trước.
import { CUA_HANG, KHOA_SO_PH, PHAN_HE_KHOA, ROLE, khoaSoDenCua, type KyKhoa, type PhanHeKhoa } from '../data/mock'
import { goiHienTaiNgoai, type Session } from './session'

/** Cách khoá sổ của đơn vị: theo cửa hàng, theo MST, theo phân hệ cho toàn bộ MST, theo phân hệ từng cửa hàng */
export type CachKhoa = 'ch' | 'mst' | 'ph-mst' | 'ph-ch'
export interface QuyenKhoaSo { xem: boolean; lam: boolean }

const MOI_PH = PHAN_HE_KHOA.map(p => p.k)
const soKy = (k: KyKhoa) => k.nam * 100 + k.thang
const caoNhat = (ds: KyKhoa[]) => ds.reduce((a, b) => (soKy(b) > soKy(a) ? b : a))
const tim = (ch: unknown) => CUA_HANG.find(c => c.id === ch || c.ten === ch)

/** Mốc khoá của cửa hàng (id hoặc tên) ở các phân hệ: một phân hệ khoá là tính đã khoá, nên lấy mốc cao nhất. Bỏ trống phân hệ thì xét mọi phân hệ.
 *  Không rõ cửa hàng thì lấy cửa hàng khoá chậm nhất */
export function khoaSoDenPh(ch: unknown, phs: readonly PhanHeKhoa[] = MOI_PH): KyKhoa {
  if (goiHienTaiNgoai() !== 'PR') return khoaSoDenCua(ch)
  const ds = phs.length ? phs : MOI_PH
  const cua = (id: string) => caoNhat(ds.map(p => KHOA_SO_PH[id][p]))
  const c = tim(ch)
  return { ...(c ? cua(c.id) : CUA_HANG.map(x => cua(x.id)).reduce((a, b) => (soKy(b) < soKy(a) ? b : a))) }
}

/** Ngày dd/mm/yyyy (kèm giờ cũng được) thuộc tháng đã khoá sổ của cửa hàng ở một trong các phân hệ */
export function daKhoaSoPh(ngay: unknown, ch: unknown, phs?: readonly PhanHeKhoa[]): boolean {
  const [, m, y] = String(ngay).split(' ')[0].split('/').map(Number)
  return y * 100 + m <= soKy(khoaSoDenPh(ch, phs))
}

/** Phân hệ một phiếu đụng tới: phiếu mua, bán có kho thì gồm cả Kho, trả tiền ngay thì gồm cả Tiền */
function phanHePhieu(modKey: string, x: { khongKho?: boolean; httt?: unknown } = {}): PhanHeKhoa[] {
  if (modKey === 'ban-hang' || modKey === 'mua-hang')
    return ['mb', ...(x.khongKho ? [] : ['kho' as const]), ...(x.httt === 'tienmat' || x.httt === 'chuyenkhoan' ? ['tien' as const] : [])]
  if (modKey === 'tien') return ['tien']
  if (modKey === 'kho') return ['kho']
  if (modKey === 'ccdc' || modKey === 'tscd') return ['ts']
  if (modKey === 'hoa-don' || modKey === 'thue') return ['thue']
  if (modKey === 'tong-hop' || modKey === 'gia-thanh') return ['th']
  return []
}

/** Cửa hàng một phiếu đụng tới: cửa hàng lập phiếu, cửa hàng nhận, cửa hàng xuất của phiếu điều chuyển, mua bán nội bộ */
const cuaHangPhieu = (r: Record<string, unknown>): unknown[] => {
  if (goiHienTaiNgoai() !== 'PR') return [r.cn]
  const them = [r._cnNhan, r._cnXuat].filter(x => tim(x))
  return [r.cn, ...them.filter((x, i) => tim(x) !== tim(r.cn) && them.indexOf(x) === i)]
}

/** Phiếu thuộc tháng đã khoá sổ, chỉ cần một cửa hàng hoặc một phân hệ khoá là khoá cả phiếu */
export const phieuDaKhoa = (modKey: string, r: Record<string, unknown>, khongKho?: boolean) => {
  const phs = phanHePhieu(modKey, { khongKho, httt: r._httt })
  return cuaHangPhieu(r).some(ch => daKhoaSoPh(r.ngay, ch, phs))
}

/** Mốc khoá cao nhất trong các cửa hàng, phân hệ của phiếu */
export const mocKhoaPhieu = (modKey: string, r: Record<string, unknown>, khongKho?: boolean) => {
  const phs = phanHePhieu(modKey, { khongKho, httt: r._httt })
  return caoNhat(cuaHangPhieu(r).map(ch => khoaSoDenPh(ch, phs)))
}

/** Nêu từng bên đã khoá, chưa khoá của phiếu; các phân hệ của cửa hàng cùng trạng thái thì gộp theo cửa hàng */
function benKhoa(ngay: string, chs: unknown[], phs: readonly PhanHeKhoa[]): { nhan: string; gt: string }[] {
  const thang = Number(ngay.split('/')[1]), chu = (k: boolean) => (k ? `Đã khoá tháng ${thang}` : 'Chưa khoá')
  return chs.flatMap(ch => {
    const ten = tim(ch)?.ten ?? 'Toàn bộ MST'
    const tt = phs.map(p => ({ ten: PHAN_HE_KHOA.find(x => x.k === p)!.ten, khoa: daKhoaSoPh(ngay, ch, [p]) }))
    return tt.every(x => x.khoa === tt[0].khoa)
      ? [{ nhan: ten, gt: chu(daKhoaSoPh(ngay, ch, phs)) }]
      : tt.map(x => ({ nhan: chs.length > 1 ? `${x.ten}, ${ten}` : x.ten, gt: chu(x.khoa) }))
  })
}

/** Quyền màn Khoá sổ của chức vụ: Xem, Thực hiện (khoá, mở khoá, đổi cách khoá) */
export const quyenKhoaSoCua = (s: Session, vaiTro: string = ROLE[s.role]): QuyenKhoaSo =>
  s.quyenKhoaSo?.[vaiTro] ?? { xem: true, lam: vaiTro === ROLE.ktt }
export const cachKhoaCua = (s: Session): CachKhoa => s.cachKhoa?.[s.donVi] ?? 'ch'

/** Gói Pro: phân hệ đã khoá tháng này ở ít nhất một cửa hàng, dùng cho việc chạy cho cả MST như kết chuyển, tính giá vốn */
export const phKhoaThang = (thang: number, nam: number, ph: PhanHeKhoa) =>
  goiHienTaiNgoai() === 'PR' && CUA_HANG.some(c => daKhoaSoPh(`01/${thang}/${nam}`, c.id, [ph]))

/** Hộp chặn khi lưu phiếu gói Pro: ngày phiếu thuộc tháng đã khoá của một cửa hàng hoặc một phân hệ trên phiếu. Lưu được thì null */
export function chanLuuPhieu(modKey: string, r: Record<string, unknown>, khongKho?: boolean) {
  if (goiHienTaiNgoai() !== 'PR' || !phieuDaKhoa(modKey, r, khongKho)) return null
  return {
    nhan: 'Đã khoá sổ', tieuDe: 'Không lưu được phiếu', moTa: 'Đổi ngày phiếu sang tháng chưa khoá, hoặc nhờ người có quyền mở khoá.',
    duKien: benKhoa(String(r.ngay), cuaHangPhieu(r), phanHePhieu(modKey, { khongKho, httt: r._httt })), nutPhu: null,
  }
}

/** Thanh toán ngay, Thu tiền ngay sinh phiếu thu, chi theo ngày trong hộp: câu báo khi phân hệ Tiền đã khoá tháng đó (gói Pro), lập được thì '' */
export const loiKhoaTien = (ngay: string, cn: unknown) =>
  chanLuuPhieu('tien', { ngay, cn }) ? `Phân hệ Tiền đã khoá sổ tháng ${Number(ngay.split('/')[1])}/${ngay.slice(6, 10)}, chọn ngày khác` : ''
