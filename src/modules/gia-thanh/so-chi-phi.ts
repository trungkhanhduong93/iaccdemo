// Sổ chi phí sản xuất, kinh doanh 9.2.1, mẫu S36-DN (TT99), S17-DNN (TT133) (T1197): mỗi tài khoản một phần gồm số dư đầu kỳ, các dòng ghi Nợ,
// cộng số phát sinh, dòng Ghi Có, số dư cuối kỳ. Số tiền ghi Nợ chia ra từng khoản mục chi phí, mỗi khoản mục có phát sinh một cột.
// Phát sinh lấy từ dòng Sổ nhật ký chung 2.2.4, số dư đầu lấy từ sổ cái mẫu nên khớp Sổ cái 10.4.5, Bảng cân đối số phát sinh 10.2.1.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { laThuoc, tkLa, TK_SO_CHI_PHI } from '../bao-cao/tai-khoan-chi-tiet'
import { LY_DO } from '../../data/mock'
import { cuaHangXem, dongNhatKy } from '../tong-hop/nhat-ky-chung'
import { soCai, theoCuaHang } from '../tong-hop/so-cai'

const nhanTk = (so: string, cd: CheDo) => `${so} - ${heThongTk(cd).find(t => t.so === so)?.ten ?? ''}`

/** Khoản mục của cột Chia ra, theo thứ tự cột; khoá dòng là km_<mã> */
const KHOAN_MUC: [ma: string, ten: string][] = [
  ['NVL', 'Nguyên vật liệu'],
  ...LY_DO.map((x): [string, string] => [x.ma, x.ten]),
  ['LUONG', 'Lương, bảo hiểm'],
  ['KH', 'Khấu hao TSCĐ'],
  ['MAY', 'Máy chế biến'],
  ['CB', 'Giá thành chế biến'],
  ['KHAC', 'Khác'],
]
/** Lý do chi phí/phân bổ dùng cho vế chi phí 9.2.1; bỏ qua lý do trả/thu tiền như CHI23, CHI27, THU... */
const LD_CHI_PHI = new Set(LY_DO.filter(x => (x.chiPhi || x.phanBo) && x.ma !== 'CHI27').map(x => x.ma))
/** Bút toán có lý do chi phí thì xếp theo lý do, không có thì xếp theo tài khoản đối ứng */
const khoanMuc = (r: Row) => {
  const ld = typeof r.ld === 'string' && LD_CHI_PHI.has(r.ld) ? r.ld : undefined
  return `km_${ld ?? (/^(15[2356]|621)/.test(r.tkDu) ? 'NVL' : /^(334|338|622|6271)/.test(r.tkDu) ? 'LUONG' : /^214/.test(r.tkDu) ? 'KH' : r.tk === '623' || r.tkDu === '623' ? 'MAY' : r.tkDu === '154' ? 'CB' : 'KHAC')}`
}

const cong = (ds: Row[], k: string) => ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)

/** Một phần sổ của một tài khoản. mo: số dư đầu kỳ, dương là dư Nợ, dư Có ghi âm; ds: dòng ghi Nợ; co: dòng ghi Có, gộp thành một dòng cuối sổ */
function phanSo(tkLoc: string, mo: number, ds: Row[], co: Row[]): Row[] {
  const so = tkLoc.split(' ')[0]
  const dam = { tkLoc, _tk: so, _b: 1 }
  const no = cong(ds, 'tong'), tongCo = cong(co, 'tong')
  const doiUng = [...new Set(co.map(r => String(r.tkDu)))]   // nhiều tài khoản đối ứng thì ghi ở Diễn giải, cột E hẹp không đủ chỗ
  const chia = Object.fromEntries([...new Set(ds.flatMap(r => Object.keys(r).filter(k => k.startsWith('km_'))))].map(k => [k, cong(ds, k)]))
  return [
    { ...dam, ngay: `TK ${so}`, dg: `Tài khoản ${tkLoc}`, _moSo: 1 },
    { ...dam, dg: 'Số dư đầu kỳ', tong: mo, _dong: 'dau' },
    ...ds,
    { ...dam, dg: 'Cộng số phát sinh trong kỳ', tong: no, ...chia },
    // Kết chuyển hết số phát sinh trong kỳ thì dòng Ghi Có chia được theo khoản mục; tài khoản có số dư thì chỉ ghi tổng
    { ...dam, dg: `Ghi Có TK ${so}${doiUng.length > 1 ? `, đối ứng ${doiUng.join(', ')}` : ''}`, tkDu: doiUng.length === 1 ? doiUng[0] : undefined, tong: tongCo, ...(!mo && tongCo === no ? chia : {}), _co: co },
    { ...dam, dg: 'Số dư cuối kỳ', tong: mo + no - tongCo },
  ]
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  const ch = cuaHangXem(cn, loc)
  const mo = Object.entries(theoCuaHang(ch, () => soCai(thang).mo)).map(([tk, v]): [string, number] => [tkLa(tk, cheDo), v])
  const nk = dongNhatKy(thang, ch, cheDo)
  const chon = loc?.tkLoc?.length ? loc.tkLoc.map(v => v.split(' ')[0]) : TK_SO_CHI_PHI(cheDo)
  return [...chon].sort().flatMap(tk => {
    const cua = nk.filter(r => laThuoc(r.tk, tk, cheDo))
    const dau = mo.reduce((a, [so, v]) => a + (laThuoc(so, tk, cheDo) ? v : 0), 0)
    if (!cua.length) return []   // tài khoản không có phát sinh trong kỳ thì không hiện, kể cả còn số dư
    const tkLoc = nhanTk(tk, cheDo)
    const dong = (r: Row, tien: number): Row => ({ ngay: r.ngay, so: r.so, ngayCt: r.ngayCt, dg: r.dg, tkDu: r.tkDu, tong: tien, tkLoc })
    return phanSo(tkLoc, dau,
      cua.filter(r => r.no).map(r => ({ ...dong(r, r.no), [khoanMuc(r)]: r.no })),
      cua.filter(r => r.co).map(r => dong(r, r.co)))
  })
}

/** Nhóm cơ cấu chi phí trang chủ Pro theo lý do nghiệp vụ (QD162) */
const NHOM_CO_CAU = ['Nhân sự', 'Mặt bằng', 'Điện, nước, gas', 'Phí app', 'Marketing', 'Khấu hao', 'Khác'] as const

function nhomCoCau(r: Row): (typeof NHOM_CO_CAU)[number] {
  const ld = typeof r.ld === 'string' ? r.ld : ''
  const du = String(r.tkDu ?? '')
  if (ld === 'CHI27' || ld === 'CHI22' || ld === 'CHI04' || (!ld && /^(334|338)/.test(du))) return 'Nhân sự'
  if (ld === 'CHI14') return 'Mặt bằng'
  if (ld === 'CHI24' || ld === 'CHI31' || ld === 'CHI36') return 'Điện, nước, gas'
  if (ld === 'CHI37') return 'Phí app'
  if (ld === 'CHI13') return 'Marketing'
  if (/^214/.test(du)) return 'Khấu hao'
  return 'Khác'
}

/** Cơ cấu chi phí 641, 642 từ sổ cái theo 7 nhóm lý do nghiệp vụ (QD162); tenCh rỗng là cả công ty */
export function coCauChiPhi(thang: number, tenCh: string[], cheDo: CheDo): { ten: string; v: number }[] {
  const tong = Object.fromEntries(NHOM_CO_CAU.map(ten => [ten, 0])) as Record<(typeof NHOM_CO_CAU)[number], number>
  for (const r of dongNhatKy(thang, tenCh, cheDo)) {
    if (!r.no || !/^64[12]/.test(String(r.tk))) continue
    tong[nhomCoCau(r)] += Number(r.no)
  }
  return NHOM_CO_CAU.filter(ten => tong[ten] > 0).map(ten => ({ ten, v: tong[ten] }))
}

/** Thu hẹp sổ về khoảng ngày trong tháng trên điện thoại: phát sinh trước khoảng dồn vào số dư đầu, các dòng cộng tính lại */
export function soChiPhiTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  const o = (r: Row) => viTri(String(r.ngay))
  return [...new Set(ds.map(r => String(r.tkLoc)))].flatMap(tkLoc => {
    const p = ds.filter(r => r.tkLoc === tkLoc)
    const no = p.filter(r => !r._b), co: Row[] = p.find(r => r._co)?._co ?? []
    const mo = Number(p.find(r => r._dong === 'dau')?.tong ?? 0) + cong(no.filter(r => o(r) < 0), 'tong') - cong(co.filter(r => o(r) < 0), 'tong')
    const noKy = no.filter(r => o(r) === 0), coKy = co.filter(r => o(r) === 0)
    return noKy.length || coKy.length ? phanSo(tkLoc, mo, noKy, coKy) : []
  })
}

export const SO_CHI_PHI: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true, rows,
  colsTheo: (_cd, ds): Col[] => [
    { k: 'ngay', t: 'Ngày, tháng ghi sổ', c: true, w: 92, kyHieu: 'A' },
    { k: 'so', t: 'Số hiệu', nhom: 'Chứng từ', cls: 'code', w: 120, kyHieu: 'B' },
    { k: 'ngayCt', t: 'Ngày, tháng', nhom: 'Chứng từ', c: true, w: 92, kyHieu: 'C' },
    { k: 'dg', t: 'Diễn giải', kyHieu: 'D' },
    { k: 'tkDu', t: 'Tài khoản đối ứng', c: true, w: 80, kyHieu: 'E' },
    { k: 'tong', t: 'Tổng số tiền', nhom: 'Ghi Nợ Tài khoản', num: true, w: 115, kyHieu: '1' },
    ...KHOAN_MUC.filter(([ma]) => ds.some(r => r[`km_${ma}`])).map(([ma, ten], i): Col => ({ k: `km_${ma}`, t: ten, nhom: 'Ghi Nợ Tài khoản', num: true, w: 105, kyHieu: String(i + 2) })),
  ],
  phuDe: loc => `Tài khoản: ${loc.tkLoc?.length ? loc.tkLoc.join(', ') : 'Tất cả'}`,
}
