// Sổ cái giả: sinh bút toán từng tháng từ DAILY và kqkd(), cộng dồn số dư từ 01/08/2026.
// KQKD, bảng cân đối số phát sinh, bảng cân đối kế toán, lưu chuyển tiền tệ, Tổng quan đều đọc từ đây nên khớp tới từng đồng.
import { CUA_HANG, kqkd, tongKy } from '../../data/mock'
import { k } from '../../ui/format'
import { tonBanDauMau } from '../kho/data'
import { TAI_SAN_MAU, tinhTrang } from '../../data/tai-san'
import type { CheDo } from '../../app/che-do'
import type { KhoaLoc } from './cong-thuc/kieu'

export type BT = [no: string, co: string, tien: number, nhom: string, loc?: Partial<Record<KhoaLoc, string>>]

const ttTsDauKy = TAI_SAN_MAU.map(ts => tinhTrang(ts, [], '31/07/2026'))

/** Số dư 01/08/2026: dương là dư Nợ, âm là dư Có. Tài khoản 421 là phần còn lại để cân. */
const MO_DAU: Record<string, number> = {
  '1111': 286_400_000, '1121': 404_650_000, '131': 168_200_000, '1331': 18_640_000, '152': 398_700_000,
  '211': ttTsDauKy.reduce((a, x) => a + x.nguyenGia, 0), '2141': -ttTsDauKy.reduce((a, x) => a + x.haoMon, 0), '242': 1_250_000_000,
  '331': -352_800_000, '33311': 0, '3334': -96_300_000, '334': -642_000_000, '3411': -650_000_000, '4111': -1_500_000_000,
}
// Tài khoản 152 bằng tổng Tồn kho ban đầu (menu Kho), để số dư tài khoản khớp danh sách tồn kho
MO_DAU['152'] = tonBanDauMau().reduce((a, r) => a + r.tien, 0)
MO_DAU['421'] = -Object.values(MO_DAU).reduce((a, v) => a + v, 0)

export const TEN_TK: Record<string, string> = {
  '1111': 'Tiền mặt', '1121': 'Tiền gửi ngân hàng', '131': 'Phải thu của khách hàng', '1331': 'Thuế GTGT được khấu trừ', '152': 'Nguyên liệu, vật liệu', '154': 'Chi phí sản xuất, kinh doanh dở dang',
  '211': 'Tài sản cố định', '2141': 'Hao mòn tài sản cố định hữu hình', '242': 'Chi phí trả trước', '331': 'Phải trả cho người bán', '33311': 'Thuế GTGT đầu ra',
  '3334': 'Thuế thu nhập doanh nghiệp', '334': 'Phải trả người lao động', '3411': 'Các khoản đi vay', '4111': 'Vốn góp của chủ sở hữu',
  '421': 'Lợi nhuận sau thuế chưa phân phối', '5111': 'Doanh thu bán hàng hoá', '515': 'Doanh thu hoạt động tài chính', '632': 'Giá vốn hàng bán',
  '635': 'Chi phí tài chính', '6421': 'Chi phí bán hàng', '6422': 'Chi phí quản lý doanh nghiệp', '711': 'Thu nhập khác', '811': 'Chi phí khác',
  '335': 'Chi phí phải trả', '621': 'Chi phí nguyên liệu, vật liệu trực tiếp', '622': 'Chi phí nhân công trực tiếp', '623': 'Chi phí sử dụng máy thi công',
  '6271': 'Chi phí nhân viên phân xưởng', '6277': 'Chi phí dịch vụ mua ngoài',
  '821': 'Chi phí thuế thu nhập doanh nghiệp', '911': 'Xác định kết quả kinh doanh',
}

const TK_TT99: Record<string, { so: string; ten: string }> = {
  '6421': { so: '641', ten: 'Chi phí bán hàng' }, '6422': { so: '642', ten: 'Chi phí quản lý doanh nghiệp' },
  '211': { so: '211', ten: 'Tài sản cố định hữu hình' }, '821': { so: '8211', ten: 'Chi phí thuế TNDN hiện hành' },
}

/** TT133 không có 621, 622, 623, 627: chi phí chế biến ghi thẳng 154 (T1197) */
const TK_CHE_BIEN = ['621', '622', '623', '6271', '6277']

/** Số hiệu, tên tài khoản hiển thị theo chế độ: sổ cái lưu theo TT133, TT99 đổi 6421 → 641 Chi phí bán hàng, 6422 → 642 Chi phí quản lý doanh nghiệp, 211 → Tài sản cố định hữu hình, 821 → 8211 Chi phí thuế TNDN hiện hành */
export function tkTheoCheDo(so: string, cd: CheDo): { so: string; ten: string } {
  if (cd !== 'TT99' && TK_CHE_BIEN.includes(so)) return { so: '154', ten: TEN_TK['154'] }
  return (cd === 'TT99' ? TK_TT99[so] : undefined) ?? { so, ten: TEN_TK[so] ?? '' }
}

/** Chuỗi số hiệu cách dấu phẩy, vd '5111, 33311', đổi theo chế độ */
export const dsTkTheoCheDo = (ds: string, cd: CheDo) => ds.split(',').map(t => tkTheoCheDo(t.trim(), cd).so).join(', ')

/** Chia tiền theo tỷ lệ các phần đầu (làm tròn k), phần cuối lấy tổng trừ để khớp từng đồng */
const tachTien = (tong: number, tyLe: number[]) => {
  const dau = tyLe.map(p => k(tong * p))
  return [...dau, tong - dau.reduce((a, v) => a + v, 0)]
}

export function butToan(thang: number): BT[] {
  const q = kqkd(thang, 2026), t = q.t, cp = q.cp
  const mua = k(t.gv * 1.03), thueVao = k(mua * 0.068)
  const bh = [k(cp.luong * 0.62), k(cp.matBang * 0.8), k(cp.dienNuoc * 0.85)]
  const ql = [k(cp.luong * 0.38), k(cp.matBang * 0.2), k(cp.dienNuoc * 0.15), cp.khauHao]
  const bhCcdc = q.cpBh - bh.reduce((a, v) => a + v, 0)           // phần còn lại vào phân bổ CCDC để tổng đúng KQKD
  const qlKhac = q.cpQl - ql.reduce((a, v) => a + v, 0)
  // Chi phí bếp chế biến (T1197): tách từ giá vốn và chi phí bán hàng rồi kết chuyển qua 154 trở lại 632, 6421, nên tổng của 152, 334, 331, 632, 6421 và lãi lỗ giữ nguyên
  const cb = { nvl: k(t.gv * 0.25), luong: k(bh[0] * 0.12), quanLy: k(bh[0] * 0.05), may: k(bh[2] * 0.1), dien: k(bh[2] * 0.3) }
  const cbBh = cb.luong + cb.quanLy + cb.may + cb.dien
  const dienBh = tachTien(bh[2] - cb.may - cb.dien, [0.65, 0.15])
  const dienQl = tachTien(ql[2], [0.8])
  const khacQl = tachTien(qlKhac, [0.28, 0.22, 0.2])
  // Chia đều công nợ 131 cho 2 khách giữa các tháng để lọc từng khách đều có số dư Nợ dương
  const khA = thang === 8 ? 'KH001' : 'KL', khB = thang === 8 ? 'KL' : 'KH001'
  const ndtA = khA === 'KH001' ? 'KHSI' : 'KHLE', ndtB = khB === 'KH001' ? 'KHSI' : 'KHLE'
  const ldtA = khA === 'KH001' ? 'DN' : 'CN', ldtB = khB === 'KH001' ? 'DN' : 'CN'
  const bt: BT[] = [
    ['131', '5111', t.dt, 'ban', { ctu: 'BH', dt: khA, ndt: ndtA, ldt: ldtA, cv: 'BAR', ncv: 'KM', dv: 'CH-LELOI', hh: 'PHO01', nhh: 'TP', sp: 'SP01', nt: 'VND', kmdt: 'DT-AN', thue: 'T8' }],
    ['131', '33311', t.vat, 'ban', { ctu: 'BH', dt: khB, ndt: ndtB, ldt: ldtB, dv: 'CH-NGUYENHUE', nt: 'VND', thue: 'T8' }],
    ['1111', '131', t.tm, 'thu', { ctu: 'PT', dt: khA, ndt: ndtA, ldt: ldtA, dv: 'CH-LELOI', quy: 'TM01', nt: 'VND', ld: 'THU02' }],
    ['1121', '131', t.ck + t.the, 'thu', { ctu: 'PT', dt: khA, ndt: ndtA, ldt: ldtA, dv: 'CH-NGUYENHUE', nh: 'NH01', nt: 'VND', ld: 'THU02' }],
    ['1121', '131', k(t.app * 0.86), 'thu', { ctu: 'PT', dt: khB, ndt: ndtB, ldt: ldtB, dv: 'CH-THAODIEN', nh: 'NH02', nt: 'VND', kmdt: 'DT-GIAO', ld: 'THU02' }],
    ['5111', '131', q.giamTru, 'ban', { ctu: 'BH', dt: khB, ndt: ndtB, ldt: ldtB, dv: 'CH-LELOI', hh: 'CF01', nhh: 'DU', sp: 'SP03', nt: 'VND', kmdt: 'DT-AN', thue: 'T8' }],
    ['632', '152', t.gv - cb.nvl, 'gv', { ctu: 'XK', cv: 'BEP', ncv: 'SC', dv: 'CH-LELOI', hh: 'PHO01', nhh: 'TP', sp: 'SP02', kho: 'K02', nt: 'VND' }],
    ['152', '331', mua, 'mua', { ctu: 'NK', dt: 'NCC001', ndt: 'NCCTP', dv: 'CH-LELOI', hh: 'PHO02', nhh: 'TP', kho: 'K01', nt: 'VND' }],
    ['1331', '331', thueVao, 'mua', { ctu: 'MH', dt: 'NCC001', ndt: 'NCCTP', dv: 'VP', nt: 'VND', thue: 'T10' }],
    ['331', '1121', mua + thueVao, 'trancc', { ctu: 'PC', dt: 'NCC001', ndt: 'NCCTP', dv: 'VP', nh: 'NH01', nt: 'VND', ld: 'CHI23' }],
    ['6421', '334', bh[0] - cb.luong - cb.quanLy, 'cp', { ctu: 'TH', dt: 'NV001', dv: 'CH-LELOI', nt: 'VND' }],
    ['6422', '334', ql[0], 'cp', { ctu: 'TH', dt: 'NV002', dv: 'VP', nt: 'VND' }],
    ['334', '1121', bh[0] + ql[0], 'luong', { ctu: 'PC', dt: 'NV001', dv: 'VP', nh: 'NH01', nt: 'VND', ld: 'CHI27' }],
    ['6421', '242', bh[1], 'cp', { ctu: 'TH', cv: 'CV01', ncv: 'DA', dv: 'CH-THAODIEN', nt: 'VND', ld: 'CHI14' }],
    ['6422', '242', ql[1], 'cp', { ctu: 'TH', cv: 'CV03', ncv: 'SC', dv: 'VP', nt: 'VND', ld: 'CHI14' }],
    ...(['CHI24', 'CHI31', 'CHI36'] as const).map((ld, i): BT => ['6421', '331', dienBh[i], 'cp', { ctu: 'TH', dt: 'NCC003', ndt: 'NCCDV', dv: 'CH-NGUYENHUE', nt: 'VND', ld }]),
    ...(['CHI24', 'CHI31'] as const).map((ld, i): BT => ['6422', '331', dienQl[i], 'cp', { ctu: 'TH', dt: 'NCC003', ndt: 'NCCDV', dv: 'VP', nt: 'VND', ld }]),
    ['331', '1121', bh[2] + ql[2], 'trancc', { ctu: 'PC', dt: 'NCC003', ndt: 'NCCDV', dv: 'VP', nh: 'NH02', nt: 'VND', ld: 'CHI23' }],
    ['6422', '2141', ql[3], 'cp', { ctu: 'TH', dv: 'VP', nt: 'VND', lts: 'TSHH', nv: 'NVCSH' }],
    ['6421', '242', bhCcdc, 'cp', { ctu: 'TH', cv: 'CV02', ncv: 'KM', dv: 'CH-THAODIEN', nt: 'VND', lts: 'CCDC', ld: 'CHI03' }],
    ...(['CHI13', 'CHI37', 'CHI09', 'CHI08'] as const).map((ld, i): BT => ['6422', '1111', khacQl[i], 'chikhac', { ctu: 'PC', dv: 'VP', quy: 'TM01', nt: 'VND', ld }]),
    ['1121', '515', q.dtTc, 'tc', { ctu: 'PT', dv: 'VP', nh: 'NH01', nt: 'USD', kmdt: 'DT-KHAC', thue: 'KCT', ld: 'THU03' }],
    ['635', '1121', q.cpTc, 'laivay', { ctu: 'PC', dv: 'VP', nh: 'NH01', nt: 'USD', nv: 'NVVAY', ld: 'CHI21' }],
    ['1111', '711', q.tnKhac, 'thukhac', { ctu: 'PT', dv: 'VP', quy: 'TM02', nt: 'VND', kmdt: 'DT-KHAC', thue: 'KCT', ld: 'THU03' }],
    ['811', '1111', q.cpKhac, 'chikhac', { ctu: 'PC', dv: 'VP', quy: 'TM02', nt: 'VND', ld: 'CHI08' }],
    ['1121', '1111', k(t.tm * 0.78), 'noptien', { ctu: 'TH', dv: 'CH-LELOI', quy: 'TM01', nh: 'NH02', nt: 'VND' }],
    ['3411', '1121', 25_000_000, 'travay', { ctu: 'PC', dv: 'VP', nh: 'NH01', nt: 'VND', nv: 'NVVAY', ld: 'CHI32' }],
    ['33311', '1331', Math.min(t.vat, thueVao), 'thue', { ctu: 'TH', dv: 'VP', nt: 'VND', thue: 'T8' }],
    ['821', '3334', q.thue, 'thue', { ctu: 'TH', dv: 'VP', nt: 'VND', thue: 'KCT' }],
    ...(thang === 9 ? [['242', '1121', 1_104_000_000, 'thuetruoc', { ctu: 'PC', dv: 'VP', nh: 'NH01', nt: 'VND', ld: 'CHI35' }] as BT] : []),      // trả trước tiền thuê mặt bằng quý 4
    ['621', '152', cb.nvl, 'sx', { ctu: 'XK', cv: 'BEP', ncv: 'SC', dv: 'CH-LELOI', kho: 'K02', nt: 'VND' }],
    ['622', '334', cb.luong, 'sx', { ctu: 'TH', dt: 'NV001', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND' }],
    ['623', '331', cb.may, 'sx', { ctu: 'TH', dt: 'NCC003', ndt: 'NCCDV', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND' }],
    ['6271', '334', cb.quanLy, 'sx', { ctu: 'TH', dt: 'NV001', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND' }],
    ['6277', '335', cb.dien, 'sx', { ctu: 'TH', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND', ld: 'CHI24' }],
    ['335', '331', cb.dien, 'sx', { ctu: 'TH', dt: 'NCC003', ndt: 'NCCDV', dv: 'CH-LELOI', nt: 'VND', ld: 'CHI24' }],
    ['154', '621', cb.nvl, 'sx', { ctu: 'KC', cv: 'BEP' }],
    ['154', '622', cb.luong, 'sx', { ctu: 'KC', cv: 'BEP' }],
    ['154', '623', cb.may, 'sx', { ctu: 'KC', cv: 'BEP' }],
    ['154', '6271', cb.quanLy, 'sx', { ctu: 'KC', cv: 'BEP' }],
    ['154', '6277', cb.dien, 'sx', { ctu: 'KC', cv: 'BEP', ld: 'CHI24' }],
    ['632', '154', cb.nvl, 'sx', { ctu: 'TH', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND' }],
    ['6421', '154', cbBh, 'sx', { ctu: 'TH', cv: 'BEP', dv: 'CH-LELOI', nt: 'VND' }],
  ]
  // Kết chuyển cuối kỳ
  const ps = (tk: string, ben: 0 | 1) => bt.reduce((a, b) => a + (b[ben] === tk ? b[2] : 0), 0)
  const kc: BT[] = [
    ['5111', '911', ps('5111', 1) - ps('5111', 0), 'kc', { ctu: 'KC' }], ['515', '911', q.dtTc, 'kc', { ctu: 'KC' }], ['711', '911', q.tnKhac, 'kc', { ctu: 'KC' }],
    ['911', '632', t.gv, 'kc', { ctu: 'KC' }], ['911', '6421', ps('6421', 0), 'kc', { ctu: 'KC' }], ['911', '6422', ps('6422', 0), 'kc', { ctu: 'KC' }],
    ['911', '635', q.cpTc, 'kc', { ctu: 'KC' }], ['911', '811', q.cpKhac, 'kc', { ctu: 'KC' }], ['911', '821', q.thue, 'kc', { ctu: 'KC' }],
  ]
  const lai = kc.reduce((a, b) => a + (b[1] === '911' ? b[2] : 0) - (b[0] === '911' ? b[2] : 0), 0)
  kc.push(lai >= 0 ? ['911', '421', lai, 'kc', { ctu: 'KC', nv: 'NVCSH' }] : ['421', '911', -lai, 'kc', { ctu: 'KC', nv: 'NVCSH' }])
  return [...bt, ...kc].filter(b => b[2] !== 0)
}

export interface SoDu { mo: Record<string, number>; no: Record<string, number>; co: Record<string, number>; cuoi: Record<string, number>; bt: BT[] }

/** Số dư đầu kỳ, phát sinh, cuối kỳ của tháng (8, 9 hoặc 10/2026) */
export function soCai(thang: number): SoDu {
  let mo = moDau()
  for (let m = 8; m < thang; m++) mo = soCai1(m, mo).cuoi
  return soCai1(thang, mo)
}

/** Tỷ trọng cửa hàng đang xem; 1 là cả công ty */
let TY_LE = 1
/** Tính trên sổ của riêng vài cửa hàng (T1125). Sổ cái mẫu không ghi cửa hàng nên chia theo doanh thu tháng 9; bỏ trống là cả công ty */
export function theoCuaHang<T>(tenCh: string[], tinh: () => T): T {
  const ids = CUA_HANG.filter(c => tenCh.includes(c.ten)).map(c => c.id)
  if (ids.length) TY_LE = ids.reduce((a, id) => a + tongKy(9, 2026, id).dt, 0) / tongKy(9, 2026).dt
  try { return tinh() } finally { TY_LE = 1 }
}
/** Số dư đầu theo tỷ trọng; phần lẻ do làm tròn dồn vào 421 cho Nợ bằng Có */
function moDau() {
  const mo = Object.fromEntries(Object.entries(MO_DAU).map(([t, v]) => [t, Math.round(v * TY_LE)]))
  mo['421'] -= Object.values(mo).reduce((a, v) => a + v, 0)
  return mo
}

function soCai1(thang: number, mo: Record<string, number>): SoDu {
  // Chia từng bút toán nên hai vế Nợ, Có vẫn bằng nhau
  const goc = butToan(thang)
  const bt = goc.map(([n, c, v, ...con]): BT => [n, c, Math.round(v * TY_LE), ...con])
  // Bút toán tách nhiều lý do (6421/331, 6422/331, 6422/1111): dồn phần lẻ khi nhân TY_LE vào dòng cuối để tổng khớp bản chưa tách
  if (TY_LE !== 1) {
    for (const [no, co] of [['6421', '331'], ['6422', '331'], ['6422', '1111']]) {
      const ds = bt.filter(b => b[0] === no && b[1] === co)
      const cuoi = ds.at(-1)
      if (!cuoi) continue
      const tongDung = Math.round(goc.filter(b => b[0] === no && b[1] === co).reduce((a, b) => a + b[2], 0) * TY_LE)
      cuoi[2] += tongDung - ds.reduce((a, b) => a + b[2], 0)
    }
  }
  // Làm tròn từng bút toán khi chia theo cửa hàng: phần lẻ của 154 dồn vào bút toán xuất cuối để 154 không còn dư vài đồng
  const xuat154 = bt.filter(b => b[1] === '154').at(-1)
  if (xuat154) xuat154[2] += bt.reduce((a, b) => a + (b[0] === '154' ? b[2] : 0) - (b[1] === '154' ? b[2] : 0), 0)
  const { no, co } = phatSinh(bt)
  const cuoi: Record<string, number> = {}
  for (const tk of new Set([...Object.keys(mo), ...Object.keys(no), ...Object.keys(co)])) cuoi[tk] = (mo[tk] ?? 0) + (no[tk] ?? 0) - (co[tk] ?? 0)
  return { mo, no, co, cuoi, bt }
}

function phatSinh(bt: BT[]) {
  const no: Record<string, number> = {}, co: Record<string, number> = {}
  for (const [n, c, v] of bt) { no[n] = (no[n] ?? 0) + v; co[c] = (co[c] ?? 0) + v }
  return { no, co }
}

/** Bỏ bút toán mà theo chế độ hai vế cùng một tài khoản, vd TT133: kết chuyển 621 sang 154 thành Nợ 154, Có 154 (T1197) */
export function boTuChuyen(sd: SoDu, cd: CheDo): SoDu {
  const bt = sd.bt.filter(b => tkTheoCheDo(b[0], cd).so !== tkTheoCheDo(b[1], cd).so)
  return bt.length === sd.bt.length ? sd : { ...sd, bt, ...phatSinh(bt) }
}

export const du = (s: Record<string, number>, ...tks: string[]) => tks.reduce((a, t) => a + (s[t] ?? 0), 0)
