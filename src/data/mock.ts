// Dữ liệu giả dùng chung. Mọi màn đọc doanh thu từ DAILY để số khớp nhau giữa
// Tổng quan, chứng từ bán hàng, sổ, báo cáo kết quả kinh doanh.
import type { Goi } from '../app/plan'
import type { Session } from '../app/session'
import { k, rng, between, pad } from '../ui/format'
import { TAI_SAN_MAU, khauHaoThang } from './tai-san'
import { heThongTk } from '../modules/danh-muc/he-thong-tk'

const KHAU_HAO_MAU = TAI_SAN_MAU.reduce((s, ts) => s + khauHaoThang(ts, [], { thang: 9, nam: 2026 }).tien, 0)

export const HOM_NAY = new Date(2026, 9, 7)          // 07/10/2026
export const KY_MO = { thang: 10, nam: 2026 }        // kỳ đang mở
export const KY_KHOA_SO = { thang: 9, nam: 2026 }    // kỳ đang làm khoá sổ
/** Mốc khoá chung: tháng mà mọi cửa hàng đều đã khoá (cửa hàng khoá chậm nhất). Mốc từng cửa hàng ở KHOA_SO_CH (T19) */
export const KHOA_SO_DEN = { thang: 8, nam: 2026 }
/** Khoá sổ thật trên máy (T315): tháng đã khoá và lịch sử khoá, mở khoá lưu ở trình duyệt, bản mẫu chưa có backend */
export interface LichSuKhoaSo { ky: string; ch?: string; ph?: string; viec: string; ai: string; luc: string }   // ph: tên phân hệ cách nhau '; ' (gói Pro), bỏ trống là mọi phân hệ
export interface KyKhoa { thang: number; nam: number }
const KHOA_LUU = 'iacc-khoa-so'
const LICH_SU_MAU: LichSuKhoaSo[] = [
  { ky: '8/2026', ch: 'Tất cả cửa hàng', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '05/09/2026 17:42:15' },
  { ky: '7/2026', ch: 'Tất cả cửa hàng', viec: 'Mở khoá, lý do: bổ sung hoá đơn điện', ai: 'Trần Thu Hà', luc: '12/08/2026 09:05:48' },
  { ky: '7/2026', ch: 'Tất cả cửa hàng', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '06/08/2026 16:20:03' },
]
export const LICH_SU_KHOA_SO: LichSuKhoaSo[] = [...LICH_SU_MAU]
/** Tháng đã khoá sổ đến của từng cửa hàng theo id (T19). Nạp ở dưới, sau CUA_HANG */
export const KHOA_SO_CH: Record<string, KyKhoa> = {}
/** Phân hệ khoá sổ gói Pro (T478, QD160). Tổng hợp khoá sau cùng */
export const PHAN_HE_KHOA = [
  { k: 'tien', ten: 'Tiền' }, { k: 'mb', ten: 'Bán hàng, Mua hàng' }, { k: 'kho', ten: 'Kho' },
  { k: 'ts', ten: 'Chi phí phân bổ, TSCĐ' }, { k: 'thue', ten: 'Thuế' }, { k: 'th', ten: 'Tổng hợp' },
] as const
export type PhanHeKhoa = (typeof PHAN_HE_KHOA)[number]['k']
/** Mốc khoá từng phân hệ của từng cửa hàng (gói Pro). KHOA_SO_CH là mốc thấp nhất các phân hệ, nên gói Standard, Plus đọc như cũ */
export const KHOA_SO_PH: Record<string, Record<PhanHeKhoa, KyKhoa>> = {}
const datMocPh = (id: string, moc: (p: PhanHeKhoa) => KyKhoa) => { KHOA_SO_PH[id] = Object.fromEntries(PHAN_HE_KHOA.map(p => [p.k, moc(p.k)])) as Record<PhanHeKhoa, KyKhoa> }
const soKy = (k: KyKhoa) => k.nam * 100 + k.thang
export const kySau = (k: KyKhoa): KyKhoa => (k.thang === 12 ? { thang: 1, nam: k.nam + 1 } : { thang: k.thang + 1, nam: k.nam })
export const kyTruoc = (k: KyKhoa): KyKhoa => (k.thang === 1 ? { thang: 12, nam: k.nam - 1 } : { thang: k.thang - 1, nam: k.nam })
/** Mốc khoá của một cửa hàng (id hoặc tên); không rõ cửa hàng thì dùng mốc chung */
export function khoaSoDenCua(ch?: unknown): KyKhoa {
  const c = CUA_HANG.find(x => x.id === ch || x.ten === ch)
  return { ...(c && KHOA_SO_CH[c.id] ? KHOA_SO_CH[c.id] : KHOA_SO_DEN) }
}
/** Khoá thêm một tháng (mo = false) hoặc mở khoá lùi một tháng (mo = true) cho các cửa hàng, mỗi cửa hàng tính theo mốc của nó.
 *  Lịch sử gộp cửa hàng cùng tháng thành một dòng; báo các màn vẽ lại */
export function khoaSoCuaHang(ids: string[], mo: boolean, viec: string, ai: string) {
  const theoKy = new Map<string, string[]>()
  for (const id of ids) {
    const cu = khoaSoDenCua(id)
    const ky = mo ? `${cu.thang}/${cu.nam}` : `${kySau(cu).thang}/${kySau(cu).nam}`
    const moi = mo ? kyTruoc(cu) : kySau(cu), ph = KHOA_SO_PH[id]
    KHOA_SO_CH[id] = moi
    datMocPh(id, p => (mo ? soKy(ph[p]) > soKy(moi) : soKy(ph[p]) < soKy(moi)) ? moi : ph[p])
    theoKy.set(ky, [...(theoKy.get(ky) ?? []), id])
  }
  ghiLichSuKhoa([...theoKy].map(([ky, dsId]) => ({ ky, ch: tenGopCh(dsId), viec })), ai)
}
const tenGopCh = (ids: string[]) => ids.length === CUA_HANG.length ? 'Tất cả cửa hàng' : ids.length === 1 ? CUA_HANG.find(c => c.id === ids[0])?.ten ?? '' : CUA_HANG.filter(c => ids.includes(c.id)).map(c => c.ngan).join(', ')
/** Thêm dòng lịch sử (dòng sau cùng nằm trên đầu), lưu mốc khoá, báo các màn vẽ lại */
export function ghiLichSuKhoa(ds: Pick<LichSuKhoaSo, 'ky' | 'ch' | 'ph' | 'viec'>[], ai: string) {
  capNhatMocChung()
  // Lúc khoá, mở khoá: ngày làm việc của bản mẫu (07/10/2026), giờ phút giây theo đồng hồ máy
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0')
  const luc = `07/10/2026 ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  for (const d of ds) LICH_SU_KHOA_SO.unshift({ ...d, ai, luc })
  try { localStorage.setItem(KHOA_LUU, JSON.stringify({ ch: KHOA_SO_CH, ph: KHOA_SO_PH, ls: LICH_SU_KHOA_SO })) } catch { /* bỏ qua */ }
  window.dispatchEvent(new Event('iacc-khoa-so'))
}
/** Gói Pro (T478): khoá đến hết tháng ky, hoặc mở khoá từ tháng ky trở đi (mo = true), cho từng cặp cửa hàng, phân hệ.
 *  Mở một phân hệ thì Tổng hợp của cửa hàng đó mở theo. Mỗi tháng một dòng lịch sử, tách dòng khi các cửa hàng khác nhau phân hệ */
export function khoaSoPhanHe(ids: string[], phs: PhanHeKhoa[], ky: KyKhoa, mo: boolean, viec: string, ai: string) {
  const dsPh = PHAN_HE_KHOA.filter(p => phs.includes(p.k) || (mo && p.k === 'th'))
  const mocs = ids.flatMap(id => dsPh.map(p => KHOA_SO_PH[id][p.k]))
  if (!mocs.length) return
  const ls: Pick<LichSuKhoaSo, 'ky' | 'ch' | 'ph' | 'viec'>[] = []
  const chay = (k: KyKhoa) => {
    const nhom = new Map<string, string[]>()
    for (const id of ids) {
      const doi = dsPh.filter(p => (mo ? soKy(KHOA_SO_PH[id][p.k]) >= soKy(k) : soKy(KHOA_SO_PH[id][p.k]) < soKy(k)))
      if (!doi.length) continue
      for (const p of doi) KHOA_SO_PH[id][p.k] = mo ? kyTruoc(k) : { ...k }
      const ten = doi.length === PHAN_HE_KHOA.length ? '' : doi.map(p => p.ten).join('; ')
      nhom.set(ten, [...(nhom.get(ten) ?? []), id])
    }
    for (const [ph, dsId] of nhom) ls.push({ ky: `${k.thang}/${k.nam}`, ch: tenGopCh(dsId), ...(ph ? { ph } : {}), viec })
  }
  if (mo) for (let k = mocs.reduce((a, b) => (soKy(b) > soKy(a) ? b : a)); soKy(k) >= soKy(ky); k = kyTruoc(k)) chay(k)
  else for (let k = kySau(mocs.reduce((a, b) => (soKy(b) < soKy(a) ? b : a))); soKy(k) <= soKy(ky); k = kySau(k)) chay(k)
  for (const id of ids) KHOA_SO_CH[id] = { ...Object.values(KHOA_SO_PH[id]).reduce((a, b) => (soKy(b) < soKy(a) ? b : a)) }
  if (ls.length) ghiLichSuKhoa(ls, ai)
}
function capNhatMocChung() {
  const ds = CUA_HANG.map(c => KHOA_SO_CH[c.id]).filter(Boolean)
  if (ds.length) Object.assign(KHOA_SO_DEN, ds.reduce((a, b) => (soKy(b) < soKy(a) ? b : a)))
}
/** Ngày dd/mm/yyyy thuộc kỳ đã khoá sổ của cửa hàng (id hoặc tên; bỏ trống thì mốc chung): chứng từ không sửa, không xoá (T48, T19) */
export const daKhoaSo = (ngay: unknown, ch?: unknown) => {
  const [, m, y] = String(ngay).split('/').map(Number)
  const k = khoaSoDenCua(ch)
  return y < k.nam || (y === k.nam && m <= k.thang)
}

export interface DonVi { id: string; ten: string; viettat: string; mst: string; goi: Goi; diaChi: string; diem: number; nguoiDaiDien: string }
export const DON_VI: DonVi[] = [
  { id: 'pm', ten: 'Hộ kinh doanh Ẩm thực Phố Mây', viettat: 'PM', mst: '079190001234', goi: 'PL', diaChi: '86 Lê Lợi, phường Sài Gòn, TP.HCM', diem: 3, nguoiDaiDien: 'Nguyễn Minh Anh' },
  { id: 'tl', ten: 'Công ty CP Chuỗi Trà Lá', viettat: 'TL', mst: '0319990002', goi: 'PR', diaChi: '12 Nguyễn Văn Linh, phường Tân Hưng, TP.HCM', diem: 14, nguoiDaiDien: 'Nguyễn Minh Anh' },
  { id: 'gn', ten: 'Hộ kinh doanh Cà phê Góc Nhỏ', viettat: 'GN', mst: '079190112233', goi: 'S', diaChi: '5 Hẻm 42 Trần Quang Khải, phường Tân Định, TP.HCM', diem: 1, nguoiDaiDien: 'Nguyễn Minh Anh' },
  { id: 'bx', ten: 'Công ty TNHH Bếp Xanh', viettat: 'BX', mst: '0318880003', goi: 'S', diaChi: '27 Phạm Ngọc Thạch, phường Xuân Hoà, TP.HCM', diem: 3, nguoiDaiDien: 'Nguyễn Minh Anh' },   // doanh nghiệp gói Standard (T1211)
]

export interface CuaHang { id: string; posId?: string; diaChi?: string; ten: string; ngan: string; base: number; kho: string[] }
export const CUA_HANG: CuaHang[] = [
  { id: 'q1', posId: '10001', diaChi: '86 Lê Lợi, phường Sài Gòn, TP.HCM', ten: 'Phố Mây Lê Lợi', ngan: 'Lê Lợi', base: 33_500_000, kho: ['Kho bếp Lê Lợi', 'Kho bar Lê Lợi'] },
  { id: 'q5', posId: '10002', diaChi: '152 Nguyễn Trãi, phường Bến Thành, TP.HCM', ten: 'Phố Mây Nguyễn Trãi', ngan: 'Nguyễn Trãi', base: 24_800_000, kho: ['Kho bếp Nguyễn Trãi'] },
  { id: 'td', posId: '10003', diaChi: '24 Xuân Thuỷ, phường An Khánh, TP.HCM', ten: 'Phố Mây Thảo Điền', ngan: 'Thảo Điền', base: 28_600_000, kho: ['Kho bếp Thảo Điền', 'Kho bar Thảo Điền'] },
]
/** Cửa hàng mẫu cho thấy đủ tình trạng hạn dùng ở Danh mục cửa hàng, Gói thuê bao (T1169). Chưa có số liệu chứng từ nên không nằm trong CUA_HANG, không hiện ở ô chọn cửa hàng, báo cáo */
export const CUA_HANG_MAU_HAN = [
  { id: 'bt', posId: '10008', diaChi: '215 Điện Biên Phủ, phường Gia Định, TP.HCM', ten: 'Phố Mây Bình Thạnh' },
  { id: 'pn', posId: '10009', diaChi: '170 Phan Xích Long, phường Cầu Kiệu, TP.HCM', ten: 'Phố Mây Phú Nhuận' },
  { id: 'tb', posId: '10010', diaChi: '32 Cộng Hoà, phường Tân Sơn Nhất, TP.HCM', ten: 'Phố Mây Tân Bình' },
]
export const KHO = ['Kho tổng', ...CUA_HANG.flatMap(c => c.kho)]
// Mốc khoá từng cửa hàng (T19): mặc định theo mốc chung; bản lưu cũ chỉ có mốc chung (den) thì áp cho mọi cửa hàng
for (const c of CUA_HANG) { KHOA_SO_CH[c.id] = { ...KHOA_SO_DEN }; datMocPh(c.id, () => ({ ...KHOA_SO_DEN })) }
try {
  const v = JSON.parse(localStorage.getItem(KHOA_LUU) ?? 'null') as { den?: KyKhoa; ch?: Record<string, KyKhoa>; ph?: Record<string, Partial<Record<PhanHeKhoa, KyKhoa>>>; ls?: LichSuKhoaSo[] } | null
  for (const c of CUA_HANG) {
    const k = v?.ch?.[c.id] ?? v?.den
    if (k?.thang) KHOA_SO_CH[c.id] = { thang: k.thang, nam: k.nam }
    datMocPh(c.id, p => ({ ...(v?.ph?.[c.id]?.[p] ?? KHOA_SO_CH[c.id]) }))
  }
  if (v?.ls?.length) LICH_SU_KHOA_SO.splice(0, LICH_SU_KHOA_SO.length, ...v.ls)
} catch { /* trình duyệt chặn thì dùng số mẫu */ }
capNhatMocChung()

export type Role = 'owner' | 'ktt' | 'ktv'
export const ROLE: Record<Role, string> = { owner: 'Chủ doanh nghiệp', ktt: 'Kế toán trưởng', ktv: 'Kế toán viên' }
export const NGUOI_DUNG = [
  { ten: 'Nguyễn Minh Anh', username: 'minhanh', email: 'minhanh@phomay.vn', sdt: '0901 234 567', role: 'owner' as Role, vaiTro: 'Chủ doanh nghiệp', pham: '', kho: '', xacThuc: true, lan: 'Hôm nay 08:12', _tt: 1, dongY: true, nguoiTao: 'Hệ thống', ngayTao: '01/01/2026 08:00', nguoiCapNhat: 'Nguyễn Minh Anh', ngayCapNhat: '01/01/2026 08:00' },
  { ten: 'Trần Thu Hà', username: 'thuha', email: 'thuha@phomay.vn', sdt: '0912 345 678', role: 'ktt' as Role, vaiTro: 'Kế toán trưởng', pham: '', kho: '', xacThuc: true, lan: 'Hôm nay 09:40', _tt: 1, dongY: true, nguoiTao: 'Nguyễn Minh Anh', ngayTao: '01/01/2026 08:30', nguoiCapNhat: 'Nguyễn Minh Anh', ngayCapNhat: '02/01/2026 09:00' },
  { ten: 'Lê Quốc Bảo', username: 'quocbao', email: 'quocbao@phomay.vn', sdt: '0923 456 789', role: 'ktv' as Role, vaiTro: 'Kế toán viên', pham: '', kho: '', xacThuc: true, lan: 'Hôm nay 10:05', _tt: 1, dongY: true, nguoiTao: 'Trần Thu Hà', ngayTao: '02/01/2026 09:00', nguoiCapNhat: 'Trần Thu Hà', ngayCapNhat: '02/01/2026 09:00' },
  { ten: 'Phạm Ngọc Lan', username: 'ngoclan', email: 'ngoclan@phomay.vn', sdt: '0934 567 890', role: 'ktv' as Role, vaiTro: 'Quản lý cửa hàng', pham: 'Phố Mây Thảo Điền', kho: 'Kho bếp Thảo Điền', xacThuc: true, lan: 'Hôm qua 21:30', _tt: 1, dongY: true, nguoiTao: 'Trần Thu Hà', ngayTao: '03/01/2026 10:00', nguoiCapNhat: 'Nguyễn Minh Anh', ngayCapNhat: '03/01/2026 10:00' },
  { ten: 'Võ Thanh Tùng', username: 'thanhtung', email: 'thanhtung@phomay.vn', sdt: '0945 678 901', role: 'ktv' as Role, vaiTro: 'Thủ kho', pham: 'Phố Mây Lê Lợi', kho: 'Kho tổng', xacThuc: false, lan: 'Chưa đăng nhập', _tt: 0, dongY: true, nguoiTao: 'Trần Thu Hà', ngayTao: '05/01/2026 14:00', nguoiCapNhat: 'Trần Thu Hà', ngayCapNhat: '05/01/2026 14:00' },
]

/** tonKho: hàng có theo dõi tồn kho (T114). Món chế biến không theo dõi tồn, kho trừ nguyên vật liệu theo định lượng; hàng mua về bán lại có theo dõi tồn */
export const HANG = [
  { ma: 'PHO01', ten: 'Phở bò tái', nhom: 'Món nước', dvt: 'Tô', gia: 65000, ts: 8, tonKho: false },
  { ma: 'PHO02', ten: 'Phở bò đặc biệt', nhom: 'Món nước', dvt: 'Tô', gia: 85000, ts: 8, tonKho: false },
  { ma: 'BUN01', ten: 'Bún chả Hà Nội', nhom: 'Món nước', dvt: 'Phần', gia: 60000, ts: 8, tonKho: false },
  { ma: 'COM01', ten: 'Cơm tấm sườn bì chả', nhom: 'Món cơm', dvt: 'Dĩa', gia: 55000, ts: 8, tonKho: false },
  { ma: 'GOI01', ten: 'Gỏi cuốn tôm thịt', nhom: 'Khai vị', dvt: 'Phần', gia: 45000, ts: 8, tonKho: false },
  { ma: 'CF01', ten: 'Cà phê sữa đá', nhom: 'Đồ uống', dvt: 'Ly', gia: 29000, ts: 8, tonKho: false },
  { ma: 'TRA01', ten: 'Trà đào cam sả', nhom: 'Đồ uống', dvt: 'Ly', gia: 39000, ts: 8, tonKho: false },
  { ma: 'BIA01', ten: 'Bia Sài Gòn lon', nhom: 'Bia, rượu', dvt: 'Lon', gia: 22000, ts: 10, tonKho: true },
  { ma: 'NS01', ten: 'Nước suối', nhom: 'Đồ uống', dvt: 'Chai', gia: 12000, ts: 8, tonKho: true },
]
export const NVL = [
  { ma: 'NVL001', ten: 'Thịt bò thăn', nhom: 'Thịt, cá', dvt: 'kg', gia: 320000, ts: 0 },
  { ma: 'NVL002', ten: 'Xương ống bò', nhom: 'Thịt, cá', dvt: 'kg', gia: 65000, ts: 0 },
  { ma: 'NVL003', ten: 'Bánh phở tươi', nhom: 'Tinh bột', dvt: 'kg', gia: 18000, ts: 0 },
  { ma: 'NVL004', ten: 'Sườn heo', nhom: 'Thịt, cá', dvt: 'kg', gia: 145000, ts: 0 },
  { ma: 'NVL005', ten: 'Gạo tấm', nhom: 'Tinh bột', dvt: 'kg', gia: 19000, ts: 5 },
  { ma: 'NVL006', ten: 'Tôm sú', nhom: 'Thịt, cá', dvt: 'kg', gia: 280000, ts: 0 },
  { ma: 'NVL007', ten: 'Rau thơm các loại', nhom: 'Rau củ', dvt: 'kg', gia: 40000, ts: 0 },
  { ma: 'NVL008', ten: 'Cà phê hạt Robusta', nhom: 'Pha chế', dvt: 'kg', gia: 210000, ts: 5 },
  { ma: 'NVL009', ten: 'Sữa đặc', nhom: 'Pha chế', dvt: 'Lon', gia: 24000, ts: 8 },
  { ma: 'NVL010', ten: 'Đào ngâm', nhom: 'Pha chế', dvt: 'Hộp', gia: 52000, ts: 8 },
  { ma: 'NVL011', ten: 'Bia Sài Gòn lon (thùng 24)', nhom: 'Bia, rượu', dvt: 'Thùng', gia: 355000, ts: 10 },
  { ma: 'NVL012', ten: 'Dầu ăn', nhom: 'Gia vị', dvt: 'Lít', gia: 48000, ts: 8 },
]
/** Hàng dùng riêng cho sơ chế, chế biến (T152): nguyên liệu thô đem sơ chế, phần sau sơ chế, gia vị nấu và bán thành phẩm bếp trung tâm.
 *  Tách khỏi NVL để không đổi số liệu giả của các màn đang sinh từ NVL. tkKho: tài khoản kho khi nhập (bán thành phẩm vẫn để 152 vì dùng tiếp như nguyên liệu) */
export const HANG_SX = [
  { ma: 'NVL013', ten: 'Thịt bò nguyên tảng', nhom: 'Thịt, cá', dvt: 'kg', gia: 255000, tkKho: '152' },
  { ma: 'NVL014', ten: 'Thịt bò gầu', nhom: 'Thịt, cá', dvt: 'kg', gia: 240000, tkKho: '152' },
  { ma: 'NVL015', ten: 'Thịt bò nạm', nhom: 'Thịt, cá', dvt: 'kg', gia: 210000, tkKho: '152' },
  { ma: 'NVL016', ten: 'Tôm sú nguyên con', nhom: 'Thịt, cá', dvt: 'kg', gia: 245000, tkKho: '152' },
  { ma: 'NVL017', ten: 'Tôm sú bóc vỏ', nhom: 'Thịt, cá', dvt: 'kg', gia: 390000, tkKho: '152' },
  { ma: 'NVL018', ten: 'Đầu, vỏ tôm nấu nước dùng', nhom: 'Thịt, cá', dvt: 'kg', gia: 25000, tkKho: '152' },
  { ma: 'NVL019', ten: 'Sườn heo nguyên dẻ', nhom: 'Thịt, cá', dvt: 'kg', gia: 128000, tkKho: '152' },
  { ma: 'NVL020', ten: 'Sụn sườn heo', nhom: 'Thịt, cá', dvt: 'kg', gia: 110000, tkKho: '152' },
  { ma: 'NVL021', ten: 'Gà ta nguyên con', nhom: 'Thịt, cá', dvt: 'kg', gia: 135000, tkKho: '152' },
  { ma: 'NVL022', ten: 'Ức gà', nhom: 'Thịt, cá', dvt: 'kg', gia: 150000, tkKho: '152' },
  { ma: 'NVL023', ten: 'Đùi gà', nhom: 'Thịt, cá', dvt: 'kg', gia: 165000, tkKho: '152' },
  { ma: 'NVL024', ten: 'Xương gà', nhom: 'Thịt, cá', dvt: 'kg', gia: 30000, tkKho: '152' },
  { ma: 'NVL025', ten: 'Bún tươi', nhom: 'Tinh bột', dvt: 'kg', gia: 16000, tkKho: '152' },
  { ma: 'NVL026', ten: 'Sả cây', nhom: 'Rau củ', dvt: 'kg', gia: 22000, tkKho: '152' },
  { ma: 'NVL027', ten: 'Hành tím', nhom: 'Rau củ', dvt: 'kg', gia: 45000, tkKho: '152' },
  { ma: 'NVL028', ten: 'Mắm ruốc Huế', nhom: 'Gia vị', dvt: 'kg', gia: 90000, tkKho: '152' },
  { ma: 'NVL029', ten: 'Nước mắm', nhom: 'Gia vị', dvt: 'Lít', gia: 55000, tkKho: '152' },
  { ma: 'NVL030', ten: 'Đường cát', nhom: 'Gia vị', dvt: 'kg', gia: 24000, tkKho: '152' },
  { ma: 'NVL031', ten: 'Quế, hồi, thảo quả', nhom: 'Gia vị', dvt: 'kg', gia: 260000, tkKho: '152' },
  { ma: 'NVL032', ten: 'Trứng gà', nhom: 'Trứng, sữa', dvt: 'Quả', gia: 3200, tkKho: '152' },
  { ma: 'NVL033', ten: 'Đá viên', nhom: 'Pha chế', dvt: 'kg', gia: 0, tkKho: '152' },   // chưa có giá, mẫu lý do thiếu giá vốn ở Xuất kho bán hàng (T907)
  { ma: 'BTP01', ten: 'Nước dùng phở bò', nhom: 'Bán thành phẩm', dvt: 'Lít', gia: 32000, tkKho: '152' },
  { ma: 'BTP02', ten: 'Nước dùng bún bò', nhom: 'Bán thành phẩm', dvt: 'Lít', gia: 30000, tkKho: '152' },
  { ma: 'BTP03', ten: 'Sườn nướng ướp sẵn', nhom: 'Bán thành phẩm', dvt: 'kg', gia: 165000, tkKho: '152' },
  { ma: 'BUN02', ten: 'Bún bò Huế', nhom: 'Món nước', dvt: 'Tô', gia: 0, tkKho: '' },
]
// Công cụ dụng cụ trong danh mục hàng hoá (loại Công cụ dụng cụ), thẻ chi phí phân bổ loại CCDC chọn mã từ đây
export const CCDC_HANG = [
  { ma: 'CCDC0001', ten: 'Bộ nồi inox 50 lít', nhom: 'Dụng cụ bếp', dvt: 'Bộ' },
  { ma: 'CCDC0002', ten: 'Bàn ghế gỗ khu ngoài trời', nhom: 'Nội thất', dvt: 'Bộ' },
  { ma: 'CCDC0003', ten: 'Máy POS cầm tay', nhom: 'Thiết bị', dvt: 'Cái' },
  { ma: 'CCDC0004', ten: 'Máy xay sinh tố công nghiệp', nhom: 'Thiết bị', dvt: 'Cái' },
  { ma: 'CCDC0005', ten: 'Dao thớt bếp trọn bộ', nhom: 'Dụng cụ bếp', dvt: 'Bộ' },
  { ma: 'CCDC0006', ten: 'Ly thuỷ tinh 300ml', nhom: 'Dụng cụ quầy', dvt: 'Cái' },
  { ma: 'CCDC0007', ten: 'Tủ mát 2 cánh', nhom: 'Thiết bị', dvt: 'Cái' },
  { ma: 'CCDC0008', ten: 'Khay inox chữ nhật', nhom: 'Dụng cụ bếp', dvt: 'Cái' },
]
export const KHACH = [
  { ma: 'KL', ten: 'Khách lẻ POS', mst: '', nhom: 'Khách lẻ' },
  { ma: 'KH001', ten: 'Công ty TNHH Giải pháp Sao Việt', mst: '0319880101', nhom: 'Khách công ty' },
  { ma: 'KH002', ten: 'Công ty CP Du lịch Biển Xanh', mst: '0319880102', nhom: 'Khách công ty' },
  { ma: 'KH003', ten: 'Văn phòng đại diện Hạ Long Tech', mst: '0319880103', nhom: 'Khách công ty' },
  { ma: 'KH004', ten: 'Công ty TNHH Sự kiện Ánh Dương', mst: '0319880104', nhom: 'Khách công ty' },
  { ma: 'GRAB', ten: 'GrabFood', mst: '0319880105', nhom: 'Sàn giao đồ ăn' },
  { ma: 'SPF', ten: 'ShopeeFood', mst: '0319880106', nhom: 'Sàn giao đồ ăn' },
]
export const NCC = [
  { ma: 'NCC001', ten: 'Công ty TNHH Thực phẩm Tươi An Phú', mst: '0319770201', nhom: 'Thịt, cá' },
  { ma: 'NCC002', ten: 'Cơ sở bánh phở Bà Tư', mst: '8090770202', nhom: 'Tinh bột' },
  { ma: 'NCC003', ten: 'Công ty CP Cà phê Cao Nguyên Xanh', mst: '0319770203', nhom: 'Pha chế' },
  { ma: 'NCC004', ten: 'Công ty TNHH Nước giải khát Nam Bộ', mst: '0319770204', nhom: 'Bia, rượu' },
  { ma: 'NCC005', ten: 'Hợp tác xã Rau sạch Củ Chi', mst: '0319770205', nhom: 'Rau củ' },
  { ma: 'NCC006', ten: 'Công ty TNHH Thiết bị bếp Gia Phát', mst: '0319770206', nhom: 'Công cụ, thiết bị' },
  { ma: 'NCC007', ten: 'Công ty Điện lực Sài Gòn', mst: '0319770207', nhom: 'Điện nước' },
]
export const NHAN_VIEN = [
  { ma: 'NV001', ten: 'Lê Quốc Bảo', bp: 'Kế toán' }, { ma: 'NV002', ten: 'Trần Thu Hà', bp: 'Kế toán' },
  { ma: 'NV003', ten: 'Võ Thanh Tùng', bp: 'Kho' }, { ma: 'NV004', ten: 'Phạm Ngọc Lan', bp: 'Quản lý cửa hàng' },
  { ma: 'NV005', ten: 'Đặng Văn Hiếu', bp: 'Bếp' }, { ma: 'NV006', ten: 'Hồ Thị Mai', bp: 'Thu ngân' },
]
export const TK_NGAN_HANG = [
  { so: '0071 0012 34567', nh: 'Vietcombank, chi nhánh Sài Gòn' },
  { so: '1903 4455 6677 88', nh: 'Techcombank, chi nhánh Thảo Điền' },
]

export const KHOAN_MUC = [
  { ma: 'CP01', ten: 'Lương nhân viên bếp' },
  { ma: 'CP02', ten: 'Lương phục vụ, thu ngân' },
  { ma: 'CP03', ten: 'Lương văn phòng' },
  { ma: 'CP04', ten: 'Thuê mặt bằng' },
  { ma: 'CP05', ten: 'Điện' },
  { ma: 'CP06', ten: 'Nước' },
  { ma: 'CP07', ten: 'Gas' },
  { ma: 'CP08', ten: 'Hoa hồng app giao đồ ăn' },
  { ma: 'CP09', ten: 'Quảng cáo, khuyến mãi' },
  { ma: 'CP10', ten: 'Sửa chữa, bảo trì' },
  { ma: 'CP11', ten: 'Văn phòng phẩm' },
]

export const CONG_VIEC = [
  { ma: 'CV01', ten: 'Khai trương cửa hàng Thảo Điền' },
  { ma: 'CV02', ten: 'Sự kiện Trung thu 2026' },
  { ma: 'CV03', ten: 'Cải tạo bếp Lê Lợi' },
  { ma: 'CV04', ten: 'Tiệc cuối năm khách công ty' },
  { ma: 'BAR', ten: 'Bar' },
  { ma: 'BEP', ten: 'Bếp' },
  { ma: 'VP', ten: 'Văn phòng' },
]

// Danh mục lý do nghiệp vụ 1.16. Form phiếu thu, chi lấy lý do theo cột "Dùng cho".
// Lý do nghiệp vụ thu, chi theo danh sách FABi PhuongXT gửi 15/10/2026 (T269): tên, thu hay chi như FABi; mã đánh lại THU01.., CHI01.. theo thứ tự,
// lý do kho XK01.., NK01... Giữ thêm Chi phí chờ phân bổ (phiếu chi sinh thẻ chi phí phân bổ) và 3 lý do kho.
// Lý do chi tính là chi phí (Sổ chi phí, Chi phí trong tháng) theo đề xuất PhuongXT duyệt; trả nợ, nhà cung cấp, tạm ứng, vay, nộp thuế, TSCĐ, đầu tư không tính
const LY_LA_CHI_PHI = ['BH01', 'BH02', 'XK03', 'XK04', 'CHI01', 'CHI03', 'CHI04', 'CHI06', 'CHI07', 'CHI08', 'CHI09', 'CHI12', 'CHI13', 'CHI14', 'CHI15', 'CHI18', 'CHI19', 'CHI20', 'CHI21', 'CHI22', 'CHI24', 'CHI25', 'CHI26', 'CHI27', 'CHI29', 'CHI30', 'CHI31', 'CHI36', 'CHI37']
/** Các nghiệp vụ (màn chứng từ) mà lý do được dùng; ô Dùng cho nghiệp vụ chọn một hoặc nhiều, lưu dạng "A, B", chọn hết hoặc để trống thì hiểu là Tất cả */
export const DS_DUNG_CHO = ['Thu tiền', 'Chi tiền', 'Nhập mua', 'Hoá đơn mua hàng', 'Nhập kho', 'Nhập điều chuyển', 'Xuất huỷ', 'Xuất khác', 'Xuất kho bán hàng', 'Xuất điều chuyển', 'Xuất sản xuất', 'Nhập sản phẩm', 'Xuất bán', 'Hoá đơn bán hàng', 'Bán hàng nội bộ', 'Chứng từ khác']
/** Lý do hệ thống của chứng từ bán: Bán hàng (Bán hàng, Bán hàng POS, Hoá đơn bán hàng), Bán hàng nội bộ (Bán nội bộ). Mặc định, không hiện trên form, không xoá, không cần Tài khoản vì Tk giá vốn theo hàng hoá, tích Chi phí */
export const LY_BAN_HANG = 'Bán hàng'
export const LY_BAN_NOI_BO = 'Bán hàng nội bộ'
/** Danh sách nghiệp vụ trong cột Dùng cho của một lý do */
export function dsDungCho(dung: unknown): string[] {
  const s = String(dung ?? '').trim()
  return !s || s === 'Tất cả' ? DS_DUNG_CHO : s.split(',').map(x => x.trim()).filter(Boolean)
}
/** Lý do có dùng cho nghiệp vụ này không (vd 'Chi tiền') */
export function dungCho(dung: unknown, loai: string): boolean {
  return dsDungCho(dung).includes(loai)
}
/** Nghiệp vụ chính của lý do, dùng chọn nhóm lý do mặc định: Chi tiền, Thu tiền, Nhập kho, Xuất kho theo thứ tự ưu tiên */
export function dungChinh(dung: unknown): string {
  const ds = dsDungCho(dung)
  const chinh = ['Chi tiền', 'Thu tiền', 'Nhập kho', 'Nhập điều chuyển', 'Nhập sản phẩm', 'Xuất huỷ', 'Xuất khác', 'Xuất kho bán hàng', 'Xuất điều chuyển', 'Xuất sản xuất', 'Xuất bán', 'Hoá đơn bán hàng', 'Bán hàng nội bộ'].find(x => ds.includes(x)) ?? ds[0] ?? ''
  // gom về 5 nhóm nghiệp vụ của nhóm lý do: nhập kho, xuất kho, bán hàng
  return chinh === 'Nhập điều chuyển' || chinh === 'Nhập sản phẩm' ? 'Nhập kho' : /^Xuất (huỷ|khác|kho bán hàng|điều chuyển|sản xuất)$/.test(chinh) ? 'Xuất kho' : /^(Xuất bán|Hoá đơn bán hàng|Bán hàng nội bộ)$/.test(chinh) ? 'Bán hàng' : chinh
}
/** Nhóm lý do nghiệp vụ (T473): 6 nhóm chi phí hợp lý của Sổ S2c-HKD (TT152, mục a đến f), mã tự đặt NLD01 đến NLD06; dung: nhóm dành cho thu hay chi như Dùng cho của lý do, 6 nhóm này là chi; lý do là chi phí lưu tên nhóm */
export const NHOM_LY_DO = [
  { ma: 'NLD01', dung: 'Chi tiền', ten: 'Chi phí nguyên liệu, vật liệu, nhiên liệu, năng lượng, hàng hoá sử dụng vào sản xuất, kinh doanh' },
  { ma: 'NLD02', dung: 'Chi tiền', ten: 'Chi phí tiền lương, tiền công, các khoản phụ cấp, bảo hiểm bắt buộc và các khoản chi trả cho người lao động có đóng bảo hiểm bắt buộc theo quy định; chi phí tiền lương, tiền công, các khoản phụ cấp và các khoản chi trả cho người lao động dưới 01 tháng' },
  { ma: 'NLD03', dung: 'Chi tiền', ten: 'Chi phí khấu hao tài sản cố định phục vụ cho hoạt động sản xuất, kinh doanh theo chế độ quản lý, sử dụng và trích khấu hao tài sản cố định (nếu có)' },
  { ma: 'NLD04', dung: 'Chi tiền', ten: 'Chi phí dịch vụ mua ngoài như điện, nước, điện thoại, internet, vận chuyển, thuê tài sản, sửa chữa, bảo dưỡng' },
  { ma: 'NLD05', dung: 'Chi tiền', ten: 'Chi phí trả lãi tiền vay vốn sản xuất, kinh doanh của tổ chức tín dụng theo lãi suất thực tế. Chi phí trả lãi tiền vay vốn sản xuất, kinh doanh của đối tượng không phải là tổ chức tín dụng không vượt quá mức quy định tại Bộ luật Dân sự' },
  { ma: 'NLD06', dung: 'Chi tiền', ten: 'Các khoản chi khác phục vụ trực tiếp hoạt động sản xuất, kinh doanh' },
  // Nhóm cho lý do còn lại: tên tạm, chờ Trum chốt (lý do nào cũng có nhóm)
  { ma: 'NLD07', dung: 'Chi tiền', ten: 'Chi không phải chi phí (thanh toán công nợ, vay, tạm ứng, mua tài sản)' },
  { ma: 'NLD08', dung: 'Thu tiền', ten: 'Thu tiền' },
  { ma: 'NLD09', dung: 'Nhập kho', ten: 'Nhập kho' },
  { ma: 'NLD10', dung: 'Xuất kho', ten: 'Xuất kho' },
  { ma: 'NLD11', dung: 'Bán hàng', ten: 'Bán hàng' },
]
/** Tự xếp lý do là chi phí vào nhóm theo tên lý do, trả tên nhóm (T473); không khớp nhóm nào thì vào Các khoản chi khác (NLD06) */
export function nhomLyTuDong(ten: string): string {
  const t = ten.toLowerCase()
  const ma = /lãi vay/.test(t) ? 'NLD05'
    : /lương|tiền công|bảo hiểm/.test(t) ? 'NLD02'
    : /tài sản cố định|khấu hao|chờ phân bổ/.test(t) ? 'NLD03'
    : /điện|nước|internet|vận chuyển|thuê|sửa chữa|bảo dưỡng|giặt|an ninh|tư vấn|in ấn|phí app/.test(t) ? 'NLD04'
    : /nguyên liệu|vật liệu|nhiên liệu|năng lượng|tiền gas|công cụ|hàng hoá|hàng hóa/.test(t) ? 'NLD01'
    : 'NLD06'
  return NHOM_LY_DO.find(n => n.ma === ma)!.ten
}
/** Nhóm mặc định của lý do: chi phí (tích Chi phí trong kỳ hoặc phân bổ nhiều kỳ) tự xếp vào 6 nhóm chi phí; chi tiền còn lại, thu, nhập kho, xuất kho vào nhóm riêng */
export function nhomMacDinh(ten: string, dungGoc: string, laChiPhi: boolean): string {
  const dung = dungChinh(dungGoc)
  if (dung === 'Chi tiền' && laChiPhi) return nhomLyTuDong(ten)
  const ma = dung === 'Chi tiền' ? 'NLD07' : dung === 'Thu tiền' ? 'NLD08' : dung === 'Nhập kho' ? 'NLD09' : dung === 'Xuất kho' ? 'NLD10' : dung === 'Bán hàng' ? 'NLD11' : ''
  return NHOM_LY_DO.find(n => n.ma === ma)?.ten ?? ''
}
/** Các nhóm chọn được cho một lý do: chi phí chọn trong 6 nhóm chi phí (NLD01 đến NLD06), loại khác chọn nhóm cùng Dùng cho */
export function dsNhomChoLyDo(v: Record<string, any>): string[] {
  const tich = (x: unknown) => x === 1 || x === true || x === '1'
  const dung = dungChinh(v.dung)
  if (dung === 'Chi tiền') return NHOM_LY_DO.filter(n => tich(v.chiPhi) || tich(v.phanBo) ? n.ma <= 'NLD06' : n.ma === 'NLD07').map(n => n.ten)
  return NHOM_LY_DO.filter(n => n.dung === dung).map(n => n.ten)
}
/** Mã lý do Chi phí chờ phân bổ: phiếu chi lý do này sinh thẻ chi phí phân bổ; sơ đồ Chi phí phân bổ mở phiếu chi với ?ly=mã này */
export const MA_LY_CHO_PHAN_BO = 'CHI35'
/** Lý do mặc định tích Chi phí phân bổ nhiều kỳ: Chi phí chờ phân bổ, Chi tiền thuê nhà, Trả trước tiền thuê đất một lần; loại trừ với Là chi phí (T700) */
const LY_PHAN_BO = [MA_LY_CHO_PHAN_BO, 'CHI14', 'CHI40']
/** Tài khoản của lý do nghiệp vụ gói Pro (số hiệu TT133); lý do chưa khai thì chi tiền lấy 6422, loại khác để trống */
/** Tài khoản chi phí trả trước mặc định của lý do Chi phí phân bổ nhiều kỳ (gói Pro): phiếu chi hạch toán Nợ tài khoản này, khi phân bổ mới Nợ tài khoản chi phí của lý do, Có tài khoản này */
export const TK_TRA_TRUOC = '242'
export const TK_LY_DO: Record<string, string> = {   // số hiệu TT133, theo QD162; '' = chủ ý để trống
  'Khách hàng đặt cọc': '131', 'Thu Nợ': '131', 'Thu tiền bán hàng': '131', 'Thu tiền bán phế liệu': '5118', 'Thu tiền hoàn ứng của nhân viên': '141',
  'Thu tiền từ thanh lý tài sản cố định': '711', 'Đi vay': '3411', 'Chi mua đồ thắp hương': '6421', 'Thanh Toán Công Nợ Nhà Cung Cấp': '331',
  'Chi phí công cụ dụng cụ': '6421', 'Chi phí đồng phục nhân viên': '6421', 'Chi phí đầu tư mở rộng': '2412', 'Chi phí giặt là': '6421',
  'Chi phí in ấn tài liệu': '6421', 'Chi phí khác': '6421', 'Chi phí vận chuyển': '6421', 'Chuyển tiền cho nhà hàng': '6422',
  'Chi tiền nộp thuế': '3334', 'Công tác phí': '6421', 'Chi tiền quảng cáo, marketing': '6421', 'Chi tiền thuê nhà': '6421', 'Phí ngân hàng': '6422',
  'Trả nợ': '3411', 'Mua sắm tài sản cố định': '2111', 'Chi phí nguyên liệu phụ': '632', 'Chi phí sửa chữa': '6421', 'Chi phí tư vấn, setup': '6421',
  'Trả lãi vay': '635', 'Thanh toán tiền bảo hiểm': '6422', 'Thanh toán tiền cho nhà cung cấp': '331', 'Thanh toán tiền điện': '6421',
  'Thanh toán tiền điện thoại': '6421', 'Thanh toán tiền internet': '6421', 'Thanh toán tiền lương': '334',
  'Chi tiền khác (Không đưa vào chi phí)': '', 'Chi tiền tiếp khách': '6421', 'Phí an ninh': '6421', 'Thanh toán tiền nước': '6421',
  'Thanh toán tiền vay': '3411', 'Tạm ứng cho nhân viên': '141', 'Cho vay': '1288', 'Chi phí chờ phân bổ': '6421',
  'Thanh toán tiền gas': '6421', 'Phí app giao đồ ăn': '6421', 'Thanh lý tài sản cố định': '811', 'Xuất huỷ hàng hỏng': '632',
  'Xuất dùng nội bộ': '6422', 'Điều chuyển': '1368', 'Xuất sản xuất': '154', 'Xuất kho bán hàng': '632', 'Nhập sản phẩm': '154',
  'Chi phí khấu hao tài sản cố định': '6422', 'Chi trả cổ tức, lợi nhuận': '3388', 'Trả trước tiền thuê đất một lần': '6421',
}
/** Lý do có số hiệu khác TT133 khi đơn vị dùng TT99 (T1199, QD162): 6413 dụng cụ, 6417 dịch vụ mua ngoài, 6418 bằng tiền khác */
const TK_LY_DO_TT99: Record<string, string> = {
  ...Object.fromEntries(['Chi phí công cụ dụng cụ', 'Chi phí đồng phục nhân viên'].map(t => [t, '6413'])),
  ...Object.fromEntries(['Chi tiền thuê nhà', 'Thanh toán tiền điện', 'Thanh toán tiền nước', 'Thanh toán tiền gas', 'Thanh toán tiền điện thoại', 'Thanh toán tiền internet',
    'Chi phí vận chuyển', 'Chi phí giặt là', 'Chi phí in ấn tài liệu', 'Chi phí sửa chữa', 'Chi tiền quảng cáo, marketing', 'Phí an ninh', 'Phí app giao đồ ăn',
    'Chi phí tư vấn, setup', 'Chi phí chờ phân bổ', 'Trả trước tiền thuê đất một lần'].map(t => [t, '6417'])),
  ...Object.fromEntries(['Chi mua đồ thắp hương', 'Công tác phí', 'Chi tiền tiếp khách', 'Chi phí khác'].map(t => [t, '6418'])),
  'Cho vay': '1283', 'Thanh toán tiền lương': '3341', 'Phí ngân hàng': '6427', 'Thanh toán tiền bảo hiểm': '6427', 'Chuyển tiền cho nhà hàng': '6428', 'Mua sắm tài sản cố định': '2112', 'Chi phí khấu hao tài sản cố định': '6424',
  'Chi trả cổ tức, lợi nhuận': '332',
}
/** Tài khoản mặc định của lý do theo chế độ kế toán (T1199); lý do không có trong bảng trả undefined */
export const tkMacDinhLyDo = (ten: string, cheDo?: string): string | undefined => (cheDo === 'TT99' ? TK_LY_DO_TT99[ten] : undefined) ?? TK_LY_DO[ten]
/** Định khoản sẵn của lý do màn Chứng từ khác: [TK Nợ, TK Có]; lý do không có ở đây thì người dùng tự định khoản Nợ, Có và chi tiết đi kèm.
 *  Chỉ dùng tài khoản chi tiết có ở cả TT133 và TT99 (QD119) */
export const DINH_KHOAN_CTK: Record<string, [string, string]> = {
  'Chi phí khấu hao tài sản cố định': ['6422', '2141'],
  'Phân bổ chi phí trả trước': ['6422', '242'],
  'Bù trừ công nợ phải thu, phải trả': ['331', '131'],
  'Kết chuyển thuế GTGT đầu ra, đầu vào': ['33311', '1331'],
  'Ghi nhận thu nhập khác': ['1388', '711'],
  'Ghi nhận chi phí khác': ['811', '3388'],
}
export const LY_DO = [
  ['THU01', 'Khách hàng đặt cọc', 'Thu tiền'],
  ['THU02', 'Thu Nợ', 'Thu tiền'],
  ['THU03', 'Thu khác', 'Thu tiền'],
  ['THU04', 'Thu tiền bán hàng', 'Thu tiền'],
  ['THU05', 'Thu tiền bán phế liệu', 'Thu tiền'],
  ['THU06', 'Thu tiền hoàn ứng của nhân viên', 'Thu tiền'],
  ['THU07', 'Thu tiền nạp ví Heo Vàng', 'Thu tiền'],
  ['THU08', 'Thu tiền phạt nhân viên', 'Thu tiền'],
  ['THU09', 'Thu tiền từ thanh lý tài sản cố định', 'Thu tiền'],
  ['THU10', 'Đi vay', 'Thu tiền'],
  ['CHI01', 'Chi mua đồ thắp hương', 'Chi tiền'],
  ['CHI02', 'Thanh Toán Công Nợ Nhà Cung Cấp', 'Chi tiền'],
  ['CHI03', 'Chi phí công cụ dụng cụ', 'Chi tiền'],
  ['CHI04', 'Chi phí đồng phục nhân viên', 'Chi tiền'],
  ['CHI05', 'Chi phí đầu tư mở rộng', 'Chi tiền'],
  ['CHI06', 'Chi phí giặt là', 'Chi tiền'],
  ['CHI07', 'Chi phí in ấn tài liệu', 'Chi tiền'],
  ['CHI08', 'Chi phí khác', 'Chi tiền'],
  ['CHI09', 'Chi phí vận chuyển', 'Chi tiền'],
  ['CHI10', 'Chuyển tiền cho nhà hàng', 'Chi tiền'],
  ['CHI11', 'Chi tiền nộp thuế', 'Chi tiền'],
  ['CHI12', 'Công tác phí', 'Chi tiền'],
  ['CHI13', 'Chi tiền quảng cáo, marketing', 'Chi tiền'],
  ['CHI14', 'Chi tiền thuê nhà', 'Chi tiền'],
  ['CHI15', 'Phí ngân hàng', 'Chi tiền'],
  ['CHI16', 'Trả nợ', 'Chi tiền'],
  ['CHI17', 'Mua sắm tài sản cố định', 'Chi tiền'],
  ['CHI18', 'Chi phí nguyên liệu phụ', 'Chi tiền'],
  ['CHI19', 'Chi phí sửa chữa', 'Chi tiền'],
  ['CHI20', 'Chi phí tư vấn, setup', 'Chi tiền'],
  ['CHI21', 'Trả lãi vay', 'Chi tiền'],
  ['CHI22', 'Thanh toán tiền bảo hiểm', 'Chi tiền'],
  ['CHI23', 'Thanh toán tiền cho nhà cung cấp', 'Chi tiền'],
  ['CHI24', 'Thanh toán tiền điện', 'Chi tiền'],
  ['CHI25', 'Thanh toán tiền điện thoại', 'Chi tiền'],
  ['CHI26', 'Thanh toán tiền internet', 'Chi tiền'],
  ['CHI27', 'Thanh toán tiền lương', 'Chi tiền'],
  ['CHI28', 'Chi tiền khác (Không đưa vào chi phí)', 'Chi tiền'],
  ['CHI29', 'Chi tiền tiếp khách', 'Chi tiền'],
  ['CHI30', 'Phí an ninh', 'Chi tiền'],
  ['CHI31', 'Thanh toán tiền nước', 'Chi tiền'],
  ['CHI32', 'Thanh toán tiền vay', 'Chi tiền'],
  ['CHI33', 'Tạm ứng cho nhân viên', 'Chi tiền'],
  ['CHI34', 'Cho vay', 'Chi tiền'],
  ['CHI35', 'Chi phí chờ phân bổ', 'Chi tiền'],
  // Lý do thêm theo QD161, QD162 (T1199), không có trong danh sách FABi
  ['CHI36', 'Thanh toán tiền gas', 'Chi tiền'],
  ['CHI37', 'Phí app giao đồ ăn', 'Chi tiền'],
  ['CHI38', 'Thanh lý tài sản cố định', 'Chi tiền'],
  // B03 dựa vào hai lý do này để xếp mã 36 (TT99), 35 (TT133) và mã 21 (QD161, QD163, T1200)
  ['CHI39', 'Chi trả cổ tức, lợi nhuận', 'Chi tiền'],
  ['CHI40', 'Trả trước tiền thuê đất một lần', 'Chi tiền'],
  ['XK01', 'Xuất huỷ hàng hỏng', 'Xuất huỷ'],
  ['XK02', 'Xuất dùng nội bộ', 'Xuất khác'],
  ['XK04', 'Điều chuyển', 'Xuất điều chuyển'],   // lý do hệ thống của phiếu Xuất điều chuyển, mặc định Tk đ/ứ 1368; không dùng cho Xuất huỷ, Xuất khác
  ['XK05', 'Xuất sản xuất', 'Xuất sản xuất'],   // lý do hệ thống của phiếu Xuất sản xuất (Xuất chế biến), mặc định; thêm lý do khác bằng cách tích Dùng cho Xuất sản xuất
  ['XK03', 'Xuất kho bán hàng', 'Xuất kho bán hàng'],   // lý do hệ thống của phiếu Xuất kho bán hàng (T983), mặc định TK 632, không xoá; không dùng cho Xuất huỷ
  ['NK01', 'Nhập hàng khách trả lại', 'Nhập kho'],
  ['NK02', 'Nhập sản phẩm', 'Nhập sản phẩm'],   // lý do hệ thống của phiếu Nhập sản phẩm (Nhập chế biến), mặc định; thêm lý do khác bằng cách tích Dùng cho Nhập sản phẩm
  ['BH01', 'Bán hàng', 'Xuất bán, Hoá đơn bán hàng'],   // lý do hệ thống của chứng từ bán, tích Chi phí, không cần Tài khoản (Tk giá vốn theo hàng hoá), không xoá
  ['BH02', 'Bán hàng nội bộ', 'Bán hàng nội bộ'],
  // Lý do của màn Chứng từ khác (Tổng hợp, bản Pro): chỉ dùng cho màn này; định khoản sẵn ở DINH_KHOAN_CTK, lý do KHAC99 không có định khoản sẵn
  ['KHAC01', 'Chi phí khấu hao tài sản cố định', 'Chứng từ khác'],
  ['KHAC02', 'Phân bổ chi phí trả trước', 'Chứng từ khác'],
  ['KHAC03', 'Bù trừ công nợ phải thu, phải trả', 'Chứng từ khác'],
  ['KHAC04', 'Kết chuyển thuế GTGT đầu ra, đầu vào', 'Chứng từ khác'],
  ['KHAC05', 'Ghi nhận thu nhập khác', 'Chứng từ khác'],
  ['KHAC06', 'Ghi nhận chi phí khác', 'Chứng từ khác'],
  ['KHAC07', 'Kết chuyển cuối kỳ', 'Chứng từ khác'],   // chứng từ do Tổng hợp › Kết chuyển sinh ra (T1025)
  ['KHAC99', 'Nghiệp vụ khác (tự định khoản)', 'Chứng từ khác'],
// phanBo: lý do Chi phí phân bổ nhiều kỳ, loại trừ với Là chi phí; phiếu chi lý do này gợi ý tạo thẻ chi phí (T700)
// nguon: lý do có sẵn đồng bộ từ FABi, không xoá, chỉ sửa các ô tích; lý do người dùng thêm là Thủ công (T708)
].map(([ma, ten, dung]) => {
  const phanBo = LY_PHAN_BO.includes(ma), chiPhi = !phanBo && LY_LA_CHI_PHI.includes(ma)
  // Nguồn: THU, CHI là FABi; Bán hàng, Bán hàng nội bộ, Xuất kho bán hàng là Hệ thống; còn lại Thủ công, sửa xoá được.
  // dungMd: nghiệp vụ mặc định của lý do FABi, Hệ thống, ô Dùng cho không bỏ tích được, chỉ thêm nghiệp vụ khác
  const nguon = ['CHI36', 'CHI37', 'CHI38', 'CHI39', 'CHI40'].includes(ma) || ma.startsWith('BH') || ma.startsWith('KHAC') || ma === 'XK03' || ma === 'XK04' || ma === 'XK05' || ma === 'NK02' ? 'Hệ thống' : /^(THU|CHI)/.test(ma) && ma !== MA_LY_CHO_PHAN_BO ? 'FABi' : 'Thủ công'
  return { ma, ten, dung, dungMd: nguon === 'Thủ công' ? '' : dung, nguon, tk: ten in TK_LY_DO ? TK_LY_DO[ten] : (dung === 'Chi tiền' ? '6422' : ''), tkTraTruoc: phanBo ? TK_TRA_TRUOC : '', chiPhi, phanBo, nhomCp: nhomMacDinh(ten, dung, chiPhi || phanBo) }
})
/** Tên lý do thu, chi bắt buộc chọn đối tượng: Thu nợ, Đi vay, Thanh toán công nợ nhà cung cấp, Cho vay; lý do khác để trống được (T330) */
export const LY_CAN_DOI_TUONG = LY_DO.filter(x => ['THU02', 'THU10', 'CHI02', 'CHI34'].includes(x.ma)).map(x => x.ten)
/** Tên lý do chi tiền được tích là chi phí: báo cáo chi phí (Sổ chi phí, Chi phí trong tháng) chỉ lấy các lý do này (T231) */
export const LY_CHI_PHI = LY_DO.filter(x => dungCho(x.dung, 'Chi tiền') && x.chiPhi).map(x => x.ten)
/** Tên lý do chi tích Chi phí phân bổ nhiều kỳ: Sổ chi phí không lấy phiếu chi, lấy số phân bổ từng tháng của thẻ chi phí (T700) */
export const LY_PHAN_BO_TEN = LY_DO.filter(x => dungCho(x.dung, 'Chi tiền') && x.phanBo).map(x => x.ten)
/** Lý do nghiệp vụ kèm phần đã sửa trong phiên của đơn vị: Là chi phí, Chi phí phân bổ nhiều kỳ, nhóm lý do, tài khoản theo chế độ (T700, T1199) */
export function ganLyDo<R extends { ma?: unknown; ten?: unknown; tk?: unknown }>(r: R, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): R {
  const g = s.lyDoGhiDe?.[s.donVi]?.[String(r.ma)]
  const md = tkMacDinhLyDo(String(r.ten ?? ''), s.cheDo)
  if (!g) return md !== undefined ? { ...r, tk: md } : r
  if (md === undefined) return { ...r, ...g }
  const tk = g.tk === undefined ? md : (g.tk === '' || heThongTk(s.cheDo).some(t => t.so === g.tk && !t.laCha) ? g.tk : md)
  return { ...r, ...g, tk }
}
/** Lưu tích Là chi phí, Chi phí phân bổ nhiều kỳ, nhóm lý do khi sửa lý do có sẵn (T700, T1199) */
export function luuLyDo(v: Record<string, unknown>, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): Partial<Session> {
  if (!v._sua || !v.ma) return {}
  const tich = (x: unknown) => x === 1 || x === true || x === '1' ? 1 : 0
  const ten = String(v.ten ?? LY_DO.find(x => x.ma === String(v.ma))?.ten ?? '')
  const tk = String(v.tk ?? '')
  const md = tkMacDinhLyDo(ten, s.cheDo)
  const ghiDe = {
    chiPhi: tich(v.chiPhi), phanBo: tich(v.phanBo), nhomCp: String(v.nhomCp ?? ''),
    ...(md !== undefined && tk === md ? {} : { tk }),
    tkTraTruoc: tich(v.phanBo) ? String(v.tkTraTruoc ?? '') : '',
  }
  const cua = { ...s.lyDoGhiDe?.[s.donVi], [String(v.ma)]: ghiDe }
  return { lyDoGhiDe: { ...s.lyDoGhiDe, [s.donVi]: cua } }
}

// ── Doanh thu từng ngày, từng cửa hàng (đồng bộ từ FABi, gom theo ngày) ──
export interface Ngay {
  date: Date; cn: string; dt: number; vat: number; don: number; gv: number
  tm: number; the: number; ck: number; app: number
}
function genDaily(): Ngay[] {
  const out: Ngay[] = []
  const r = rng(2026)
  for (let d = new Date(2026, 6, 1); d <= HOM_NAY; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const wk = d.getDay() === 0 || d.getDay() === 6 ? 1.24 : d.getDay() === 5 ? 1.1 : 1
    for (const c of CUA_HANG) {
      const today = +d === +HOM_NAY ? 0.62 : 1                       // hôm nay mới bán tới trưa chiều
      const dt = k(c.base * wk * between(r, 0.88, 1.12) * today)
      const vat = Math.round(dt * 0.88 * 0.08 + dt * 0.12 * 0.1)    // đồ ăn uống 8%, bia rượu 10%
      const tong = dt + vat
      const tm = k(tong * between(r, 0.3, 0.38)), the = k(tong * between(r, 0.17, 0.22)), app = k(tong * between(r, 0.08, 0.12))
      out.push({ date: d, cn: c.id, dt, vat, don: Math.round(dt / between(r, 150000, 175000)), gv: k(dt * between(r, 0.33, 0.365)),
        tm, the, app, ck: tong - tm - the - app })
    }
  }
  return out
}
export const DAILY = genDaily()

export const trongThang = (d: Date, thang: number, nam: number) => d.getMonth() + 1 === thang && d.getFullYear() === nam
export function daysOf(thang: number, nam: number, cn?: string) {
  return DAILY.filter(x => trongThang(x.date, thang, nam) && (!cn || cn === 'all' || x.cn === cn))
}
export function tongKy(thang: number, nam: number, cn?: string) {
  const ds = daysOf(thang, nam, cn)
  const s = (f: (x: Ngay) => number) => ds.reduce((a, x) => a + f(x), 0)
  return { dt: s(x => x.dt), vat: s(x => x.vat), don: s(x => x.don), gv: s(x => x.gv), tm: s(x => x.tm), ck: s(x => x.ck), the: s(x => x.the), app: s(x => x.app), ngay: ds.length }
}

/** Chi phí quản lý kinh doanh một tháng (lương, mặt bằng, điện nước, khác) theo số ngày đã chạy */
export function chiPhiThang(thang: number, nam: number) {
  const dim = new Date(nam, thang, 0).getDate()
  const f = Math.min(1, daysOf(thang, nam).length / 3 / dim)
  return {
    luong: k(742_000_000 * f), matBang: k(368_000_000 * f), dienNuoc: k(108_400_000 * f),
    khauHao: k(KHAU_HAO_MAU * f), ccdc: k(18_600_000 * f), khac: k(96_300_000 * f),
  }
}

/** Báo cáo kết quả kinh doanh một kỳ — dùng chung cho Tổng quan và B02 */
export function kqkd(thang: number, nam: number) {
  const t = tongKy(thang, nam)
  const cp = chiPhiThang(thang, nam)
  const giamTru = k(t.dt * 0.0035)
  const dtThuan = t.dt - giamTru
  const lnGop = dtThuan - t.gv
  const dtTc = k(1_850_000 * (t.ngay / 3 / 30))
  const cpTc = k(9_400_000 * (t.ngay / 3 / 30))
  // Làm tròn từng khoản trước rồi cộng trừ đúng số nguyên, để sổ cái và bảng cân đối khớp tới từng đồng
  const cpBh = k(cp.luong * 0.62 + cp.matBang * 0.8 + cp.dienNuoc * 0.85 + cp.ccdc)
  const cpQl = k(cp.luong * 0.38 + cp.matBang * 0.2 + cp.dienNuoc * 0.15 + cp.khauHao + cp.khac)
  const cpQlkd = cpBh + cpQl
  const lnThuan = lnGop + dtTc - cpTc - cpQlkd
  const tnKhac = k(2_400_000 * (t.ngay / 3 / 30)), cpKhac = k(650_000 * (t.ngay / 3 / 30))
  const lnTruocThue = lnThuan + tnKhac - cpKhac
  const thue = k(Math.max(0, lnTruocThue) * 0.2)
  return { dt: t.dt, giamTru, dtThuan, gv: t.gv, lnGop, dtTc, cpTc, laiVay: cpTc, cpBh, cpQl, cpQlkd,
    lnThuan, tnKhac, cpKhac, lnKhac: tnKhac - cpKhac, lnTruocThue, thue, lnSauThue: lnTruocThue - thue, cp, t }
}

/** Chi phí trong tháng gói Free theo lý do chi (T318): cộng lại đúng chi phí hoạt động trừ phân bổ của kqkd().
 *  Điện nước chia tiền điện, tiền nước; chi khác chia theo tỷ lệ mẫu; Chi phí khác nhận phần còn lại (gas, chi lẻ, trừ thu lãi tiền gửi) */
export function chiPhiTheoLyDo(thang: number, nam: number): [string, number][] {
  const q = kqkd(thang, nam), cp = q.cp
  const tong = q.cpQlkd + q.cpTc - q.dtTc - cp.ccdc - cp.khauHao
  const khac = (ty: number) => k(cp.khac * ty)
  const ds: [string, number][] = [
    ['Thanh toán tiền lương', cp.luong], ['Chi tiền thuê nhà', cp.matBang],
    ['Thanh toán tiền điện', k(cp.dienNuoc * 0.55)], ['Thanh toán tiền nước', k(cp.dienNuoc * 0.15)],
    ['Chi tiền quảng cáo, marketing', khac(0.28)], ['Chi phí sửa chữa', khac(0.14)], ['Chi phí vận chuyển', khac(0.09)], ['Chi phí giặt là', khac(0.07)],
    ['Thanh toán tiền internet', khac(0.05)], ['Chi tiền tiếp khách', khac(0.05)], ['Thanh toán tiền điện thoại', khac(0.04)], ['Phí an ninh', khac(0.04)],
    ['Chi phí đồng phục nhân viên', khac(0.03)], ['Phí ngân hàng', khac(0.02)], ['Chi mua đồ thắp hương', khac(0.01)], ['Trả lãi vay', q.cpTc],
  ]
  return [...ds, ['Chi phí khác', tong - ds.reduce((a, x) => a + x[1], 0)]]
}

/** Chi phí phân bổ hàng tháng gói Free theo loại thẻ (T318): cộng lại đúng phân bổ CCDC cộng khấu hao của chiPhiThang() */
export function phanBoTheoLoai(thang: number, nam: number): [string, number][] {
  const cp = chiPhiThang(thang, nam)
  const traTruoc = k(cp.ccdc * 0.6)
  return [['Chi phí trả trước', traTruoc], ['Công cụ dụng cụ', cp.ccdc - traTruoc], ['Tài sản cố định', cp.khauHao]]
}

/** Số chứng từ Bán hàng POS lấy số hoá đơn FABi (T104): 12 ký tự chữ, số viết hoa, cố định theo cửa hàng và ngày, vd K7QX2PM9WZ4D */
export const soBH = (x: Ngay) => {
  const r = rng(`fabi-${x.cn}-${x.date.getFullYear()}-${x.date.getMonth()}-${x.date.getDate()}`)
  const kt = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 12 }, () => kt[Math.floor(r() * kt.length)]).join('')
}
export const cnTen = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id

// ── Dòng lệch đối soát (Bàn làm việc, màn Đối soát) ──
export interface Lech { id: string; cap: string; ngay: string; cn: string; nguon: string; nguonV: number; soV: number; nghi: string; ct: string; tt: 'moi' | 'xem' | 'xong' }
export const LECH: Lech[] = [
  { id: 'L1', cap: 'FABi ↔ Sổ', ngay: '05/10/2026', cn: 'q5', nguon: 'Doanh thu FABi', nguonV: 27_640_000, soV: 26_390_000, nghi: '2 đơn huỷ sau khi chốt ca, FABi chưa gửi lại', ct: 'BH2610-Q5-05', tt: 'moi' },
  { id: 'L2', cap: 'Sổ ↔ Hoá đơn', ngay: '03/10/2026', cn: 'q1', nguon: 'Hoá đơn từ máy tính tiền', nguonV: 35_975_000, soV: 36_060_000, nghi: 'Hoá đơn điều chỉnh giảm 85.000 đ chưa về', ct: 'BH2610-Q1-03', tt: 'moi' },
  { id: 'L3', cap: 'Sổ ↔ Tiền', ngay: '06/10/2026', cn: 'td', nguon: 'Sao kê ngân hàng', nguonV: 9_120_000, soV: 11_460_000, nghi: 'Tiền QR ngày 06/10 về tài khoản chậm 1 ngày', ct: 'BC2610-0041', tt: 'xem' },
  { id: 'L4', cap: 'FABi ↔ Sổ', ngay: '29/09/2026', cn: 'q1', nguon: 'Doanh thu FABi', nguonV: 41_205_000, soV: 41_205_000, nghi: 'Đã khớp sau khi tải lại ca 2', ct: 'BH2609-Q1-29', tt: 'xong' },
]

// ── Nhật ký đồng bộ ──
export const DONG_BO = [
  { luc: '07/10 14:20', nguon: 'FABi', loai: 'Đơn bán hàng', pham: '3 cửa hàng · 07/10', lay: 612, vao: 612, loi: 0, ai: 'Lịch mỗi 15 phút' },
  { luc: '07/10 14:05', nguon: 'FABi', loai: 'Đơn bán hàng', pham: '3 cửa hàng · 07/10', lay: 188, vao: 186, loi: 2, ai: 'Lịch mỗi 15 phút' },
  { luc: '07/10 13:00', nguon: 'iPOS Inventory', loai: 'Phiếu nhập, xuất kho', pham: '5 kho · 07/10', lay: 46, vao: 46, loi: 0, ai: 'Lịch mỗi giờ' },
  { luc: '07/10 09:12', nguon: 'iPOS Invoice', loai: 'Hoá đơn đầu vào', pham: 'MST 0319 990 001', lay: 23, vao: 18, loi: 5, ai: 'Lê Quốc Bảo bấm tải' },
  { luc: '07/10 06:00', nguon: 'FABi', loai: 'Danh mục món, nhóm món', pham: 'Toàn bộ', lay: 4, vao: 4, loi: 0, ai: 'Lịch hằng ngày' },
  { luc: '06/10 23:30', nguon: 'FABi', loai: 'Chốt ca, thanh toán', pham: '3 cửa hàng · 06/10', lay: 9, vao: 9, loi: 0, ai: 'Lịch cuối ngày' },
]

export const tenThang = (thang: number, nam: number) => `Tháng ${thang}/${nam}`
