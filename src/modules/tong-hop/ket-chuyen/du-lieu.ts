// Danh mục bút toán kết chuyển cuối kỳ (T1025): bộ mặc định theo chế độ kế toán, người dùng bật, tắt, thêm, sửa trong phiên.
// Bản mẫu chưa có backend nên danh mục giữ trong bộ nhớ tới khi tải lại trang.
import { useSyncExternalStore } from 'react'
import type { CheDo } from '../../../app/che-do'
import { heThongTk } from '../../danh-muc/he-thong-tk'

export type PhuongPhap = 'DEB' | 'CRD' | 'DEBCRD'
export type ChiTietKc = 'dt' | 'cv' | 'hh' | 'sp'

export const PHUONG_PHAP: Record<PhuongPhap, string> = { DEB: 'Số dư nợ', CRD: 'Số dư có', DEBCRD: 'Số dư nợ/có' }
export const CHI_TIET: Record<ChiTietKc, string> = { dt: 'Đối tượng', cv: 'Công việc', hh: 'Hàng hoá', sp: 'Sản phẩm' }
export const DS_CHI_TIET = Object.keys(CHI_TIET) as ChiTietKc[]

export interface ButToanKc {
  id: string
  stt: number              // thứ tự kết chuyển, liên tục từ 1
  ten: string
  tuTk: string             // tài khoản nguồn, có thể là tài khoản tổng hợp (lấy cả tài khoản con)
  denTk: string            // tài khoản đích, phải là tài khoản chi tiết
  pp: PhuongPhap
  chiTiet: ChiTietKc[]
  active: boolean
  macDinh: boolean         // bút toán trong bộ mặc định: không xoá, chỉ tắt active; không đổi tên, tài khoản, phương pháp
  cuoi?: boolean           // bút toán kết chuyển lãi lỗ 911 sang 4212 của bộ mặc định
}

/** Chế độ có danh mục bút toán kết chuyển: TT99 và TT133 (TT152, TT58 không có sổ chi phí, doanh thu theo tài khoản) */
export const coKetChuyen = (cd: CheDo) => cd === 'TT99' || cd === 'TT133'
/** Chế độ dùng danh mục: TT133 dùng bộ TT133, còn lại dùng bộ TT99 */
export const cheDoKc = (cd: CheDo): 'TT99' | 'TT133' => (cd === 'TT133' ? 'TT133' : 'TT99')

type Mau = [ten: string, tu: string, den: string, pp: PhuongPhap, ct: ChiTietKc[], active?: boolean]

// Tài khoản đích của chi phí sản xuất để 154: hệ thống tài khoản của bản mẫu chưa có tài khoản con 1541 của TT99 (xem QD130)
const MAU_TT99: Mau[] = [
  ['Kết chuyển giảm trừ doanh thu (521)', '521', '5111', 'DEB', ['hh']],
  ['Kết chuyển chi phí nguyên vật liệu trực tiếp (621)', '621', '154', 'DEB', ['sp', 'cv']],
  ['Kết chuyển chi phí nhân công trực tiếp (622)', '622', '154', 'DEB', ['sp', 'cv']],
  ['Kết chuyển chi phí sử dụng máy thi công (623)', '623', '154', 'DEB', ['sp', 'cv'], false],
  ['Kết chuyển chi phí sản xuất chung (627)', '627', '154', 'DEB', ['sp']],
  ['Kết chuyển doanh thu bán hàng và cung cấp dịch vụ (511)', '511', '911', 'CRD', ['cv', 'hh']],
  ['Kết chuyển doanh thu hoạt động tài chính (515)', '515', '911', 'CRD', []],
  ['Kết chuyển thu nhập khác (711)', '711', '911', 'CRD', []],
  ['Kết chuyển giá vốn hàng bán (632)', '632', '911', 'DEB', ['hh', 'sp']],
  ['Kết chuyển chi phí tài chính (635)', '635', '911', 'DEB', []],
  ['Kết chuyển chi phí bán hàng (641)', '641', '911', 'DEB', ['cv']],
  ['Kết chuyển chi phí quản lý doanh nghiệp (642)', '642', '911', 'DEB', ['cv']],
  ['Kết chuyển chi phí khác (811)', '811', '911', 'DEB', []],
  ['Kết chuyển chi phí thuế TNDN hiện hành (8211)', '8211', '911', 'DEB', []],
  ['Kết chuyển chi phí thuế TNDN hoãn lại (8212)', '8212', '911', 'DEBCRD', []],
  ['Kết chuyển kết quả hoạt động kinh doanh (911)', '911', '4212', 'DEBCRD', []],
]

const MAU_TT133: Mau[] = [
  ['Kết chuyển doanh thu bán hàng và cung cấp dịch vụ (511)', '511', '911', 'CRD', ['cv', 'hh']],
  ['Kết chuyển doanh thu hoạt động tài chính (515)', '515', '911', 'CRD', []],
  ['Kết chuyển thu nhập khác (711)', '711', '911', 'CRD', []],
  ['Kết chuyển giá vốn hàng bán (632)', '632', '911', 'DEB', ['hh']],
  ['Kết chuyển chi phí tài chính (635)', '635', '911', 'DEB', []],
  ['Kết chuyển chi phí bán hàng (6421)', '6421', '911', 'DEB', ['cv']],
  ['Kết chuyển chi phí quản lý doanh nghiệp (6422)', '6422', '911', 'DEB', ['cv']],
  ['Kết chuyển chi phí khác (811)', '811', '911', 'DEB', []],
  ['Kết chuyển chi phí thuế thu nhập doanh nghiệp (821)', '821', '911', 'DEB', []],
  ['Kết chuyển kết quả hoạt động kinh doanh (911)', '911', '4212', 'DEBCRD', []],
]

function bo(cd: 'TT99' | 'TT133'): ButToanKc[] {
  return (cd === 'TT99' ? MAU_TT99 : MAU_TT133).map(([ten, tuTk, denTk, pp, chiTiet, active], i, ds) => ({
    id: `md-${cd}-${i + 1}`, stt: i + 1, ten, tuTk, denTk, pp, chiTiet, active: active ?? true, macDinh: true, cuoi: i === ds.length - 1,
  }))
}

const kho: Partial<Record<'TT99' | 'TT133', ButToanKc[]>> = {}
const daChay = new Set<string>()   // bút toán đã từng chạy trong phiên: tự khai đã chạy thì chỉ tắt active, không xoá
const nghe = new Set<() => void>()
let ban = 0
const phat = () => { ban++; nghe.forEach(f => f()) }
export const useBanKc = () => useSyncExternalStore(f => { nghe.add(f); return () => { nghe.delete(f) } }, () => ban)

/** Danh mục của chế độ, đã sắp theo thứ tự kết chuyển */
export function danhMucKc(cd: CheDo): ButToanKc[] {
  const k = cheDoKc(cd)
  return (kho[k] ??= bo(k))
}
/** Chỉ các bút toán active, đánh số liên tục 1..N để chạy kết chuyển */
export const butToanActive = (cd: CheDo) => danhMucKc(cd).filter(b => b.active)
export const daTungChay = (id: string) => daChay.has(id)
export const ghiDaChay = (ids: string[]) => ids.forEach(i => daChay.add(i))

const danhLai = (ds: ButToanKc[]): ButToanKc[] => ds.map((b, i) => ({ ...b, stt: i + 1 }))

/** Lưu bút toán thêm mới hoặc sửa: đặt vào đúng thứ tự, các dòng sau đánh số lại */
export function luuButToanKc(cd: CheDo, bt: ButToanKc) {
  const k = cheDoKc(cd)
  const ds = danhMucKc(cd).filter(b => b.id !== bt.id)
  ds.splice(Math.min(Math.max(1, bt.stt), ds.length + 1) - 1, 0, bt)
  kho[k] = danhLai(ds)
  phat()
}
export function xoaButToanKc(cd: CheDo, id: string) {
  const k = cheDoKc(cd)
  kho[k] = danhLai(danhMucKc(cd).filter(b => b.id !== id))
  phat()
}

// ── Kiểm tra khi lưu ──
export interface LoiKc { loi: string[]; canhBao: string[] }

export function kiemTraButToan(cd: CheDo, bt: Partial<ButToanKc>, laMoi: boolean): LoiKc {
  const loi: string[] = [], canhBao: string[] = []
  const tk = heThongTk(cd)
  const tu = tk.find(t => t.so === bt.tuTk), den = tk.find(t => t.so === bt.denTk)
  if (!bt.ten?.trim()) loi.push('Nhập tên bút toán')
  if (!bt.tuTk) loi.push('Chọn tài khoản nguồn (Từ tài khoản)')
  else if (!tu) loi.push(`Tài khoản ${bt.tuTk} không có trong hệ thống tài khoản`)
  if (!bt.denTk) loi.push('Chọn tài khoản đích (Đến tài khoản)')
  else if (!den) loi.push(`Tài khoản ${bt.denTk} không có trong hệ thống tài khoản`)
  else if (den.laCha) loi.push(`Tài khoản đích ${bt.denTk} là tài khoản tổng hợp, chọn tài khoản chi tiết`)
  if (bt.tuTk && bt.tuTk === bt.denTk) loi.push('Tài khoản nguồn và đích phải khác nhau')
  if (!bt.pp) loi.push('Chọn phương pháp kết chuyển')
  if (!loi.length) {
    const kho1 = danhMucKc(cd).filter(b => b.id !== bt.id)
    if (kho1.some(b => b.tuTk === bt.tuTk && b.denTk === bt.denTk)) canhBao.push(`Đã có bút toán kết chuyển ${bt.tuTk} → ${bt.denTk}, chạy cả hai thì số dư bị kết chuyển hai lần`)
    if (bt.tuTk === '911' && bt.denTk !== '4212') canhBao.push('Bút toán từ 911 thường kết chuyển sang 4212 (lợi nhuận sau thuế chưa phân phối năm nay)')
    if (bt.denTk === '911' && bt.pp === 'DEB' && tu && tu.tinhChat === 'Dư Có') canhBao.push(`Tài khoản ${bt.tuTk} có tính chất dư Có, phương pháp Số dư nợ có thể không có số để kết chuyển`)
    if (bt.denTk === '911' && bt.pp === 'CRD' && tu && tu.tinhChat === 'Dư Nợ') canhBao.push(`Tài khoản ${bt.tuTk} có tính chất dư Nợ, phương pháp Số dư có có thể không có số để kết chuyển`)
    // Bút toán kết chuyển vào 911 mà chạy sau bút toán 911 → 4212 thì lãi lỗ đã kết chuyển trước khi có số này
    const sauLaiLo = danhMucKc(cd).find(b => b.id !== bt.id && b.tuTk === '911' && b.stt < (bt.stt ?? 0))
    if (bt.denTk === '911' && sauLaiLo) canhBao.push(`Bút toán chạy sau bút toán ${sauLaiLo.stt} (911 → ${sauLaiLo.denTk}), số này chưa được kết chuyển vào lợi nhuận. Đặt Thứ tự KC nhỏ hơn ${sauLaiLo.stt}`)
    if (laMoi && bt.active === false) canhBao.push('Bút toán không active sẽ không chạy khi kết chuyển')
  }
  return { loi, canhBao }
}
