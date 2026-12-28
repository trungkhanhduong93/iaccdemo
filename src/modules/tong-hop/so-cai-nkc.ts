// Sổ cái 10.4.5 theo hình thức Nhật ký chung, mẫu S03b-DN, S03b-DNN (T1189): mỗi tài khoản một phần gồm số dư đầu kỳ, phát sinh, cộng, số dư cuối kỳ.
// Phát sinh lấy từ dòng Sổ nhật ký chung 2.2.4, số dư đầu lấy từ sổ cái mẫu nên khớp Bảng cân đối số phát sinh 10.2.1.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { laThuoc, tkLa } from '../bao-cao/tai-khoan-chi-tiet'
import { cuaHangXem, dongNhatKy } from './nhat-ky-chung'
import { soCai, theoCuaHang } from './so-cai'

/** Số dòng một trang Sổ nhật ký chung, để ghi cột Trang sổ */
const DONG_TRANG = 20

const cols: Col[] = [
  { k: 'ngay', t: 'Ngày, tháng ghi sổ', c: true, w: 92, kyHieu: 'A' },
  { k: 'so', t: 'Số hiệu', nhom: 'Chứng từ', cls: 'code', w: 120, kyHieu: 'B' },
  { k: 'ngayCt', t: 'Ngày, tháng', nhom: 'Chứng từ', c: true, w: 92, kyHieu: 'C' },
  { k: 'dg', t: 'Diễn giải', kyHieu: 'D' },
  { k: 'trang', t: 'Trang sổ', nhom: 'Nhật ký chung', c: true, w: 60, kyHieu: 'E' },
  { k: 'stt', t: 'STT dòng', nhom: 'Nhật ký chung', c: true, w: 60, kyHieu: 'G' },
  { k: 'tkDu', t: 'Số hiệu TK đối ứng', c: true, w: 80, kyHieu: 'H' },
  { k: 'no', t: 'Nợ', nhom: 'Số tiền', num: true, w: 125, kyHieu: '1' },
  { k: 'co', t: 'Có', nhom: 'Số tiền', num: true, w: 125, kyHieu: '2' },
]

const tong = (ds: Row[], k: 'no' | 'co') => ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)

/** Một phần sổ của một tài khoản; mo: số dư đầu kỳ, dương là dư Nợ. Dòng không phải phát sinh mang _tk để ô lọc Tài khoản giữ hoặc bỏ cả phần */
function phanSo(tkLoc: string, mo: number, ds: Row[]): Row[] {
  const dam = { tkLoc, _tk: tkLoc.split(' ')[0], _b: 1 }
  const no = tong(ds, 'no'), co = tong(ds, 'co')
  const du = (dg: string, v: number, loai: string): Row => ({ ...dam, dg, no: Math.max(0, v), co: Math.max(0, -v), _dong: loai })
  return [
    { ...dam, ngay: `TK ${dam._tk}`, dg: `Tài khoản ${tkLoc}`, _moSo: 1 },   // ghi số tài khoản ở cột đầu để điện thoại thấy ngay, không phải vuốt
    du('Số dư đầu kỳ', mo, 'dau'),
    ...ds,
    { ...dam, dg: 'Cộng số phát sinh', no, co, _dong: 'cong' },
    du('Số dư cuối kỳ', mo + no - co, 'cuoi'),
  ]
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  const ch = cuaHangXem(cn, loc)
  const ten = new Map(heThongTk(cheDo).map(t => [t.so, t.ten]))
  const theoTk = new Map<string, { mo: number; ds: Row[] }>()
  const phan = (tk: string) => { const p = theoTk.get(tk) ?? { mo: 0, ds: [] }; theoTk.set(tk, p); return p }
  for (const [tk, v] of Object.entries(theoCuaHang(ch, () => soCai(thang).mo))) if (v) phan(tkLa(tk, cheDo)).mo += v
  dongNhatKy(thang, ch, cheDo).forEach((r, i) => phan(String(r.tk)).ds.push({ ...r, trang: Math.floor(i / DONG_TRANG) + 1, stt: i + 1 }))
  const nhan = (tk: string) => `${tk} - ${ten.get(tk) ?? ''}`
  // Chọn tài khoản tổng hợp: một phần sổ gộp mọi tài khoản con. Không chọn gì: mỗi tài khoản chi tiết một phần, không thêm phần tổng hợp để khỏi lặp số
  const chon = loc?.tkLoc?.length ? loc.tkLoc.map(v => v.split(' ')[0]) : [...theoTk.keys()]
  return chon.sort().flatMap(tk => {
    const con = [...theoTk].filter(([so]) => laThuoc(so, tk, cheDo)).map(([, p]) => p)
    const ds = con.flatMap(p => p.ds).sort((a, b) => a.stt - b.stt).map(r => ({ ...r, tkLoc: nhan(tk) }))
    return phanSo(nhan(tk), con.reduce((a, p) => a + p.mo, 0), ds)
  })
}

/** Thu hẹp sổ về khoảng ngày trong tháng (điện thoại chọn được từ ngày, đến ngày): phát sinh trước khoảng dồn vào số dư đầu, cộng và số dư cuối tính lại */
export function soCaiTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  const phan = new Map<string, Row[]>()
  for (const r of ds) phan.set(r.tkLoc, [...(phan.get(r.tkLoc) ?? []), r])
  return [...phan].flatMap(([tkLoc, p]) => {
    const dau = p.find(r => r._dong === 'dau'), ps = p.filter(r => !r._b)
    const truoc = ps.filter(r => viTri(String(r.ngay)) < 0)
    const mo = Number(dau?.no ?? 0) - Number(dau?.co ?? 0) + tong(truoc, 'no') - tong(truoc, 'co')
    return phanSo(tkLoc, mo, ps.filter(r => viTri(String(r.ngay)) === 0))
  })
}

export const SO_CAI_NKC: ReportCfg = { kieu: 'bangke', theoCn: true, tuGopCh: true, phuDe: '(Dùng cho hình thức kế toán Nhật ký chung)', cols, rows }
