// Bảng tổng hợp chữ T tài khoản 10.4.6 (T1198): mỗi tài khoản một phần gồm số dư đầu kỳ, mỗi tài khoản đối ứng một dòng Nợ, Có, dòng tổng cộng.
// Phát sinh lấy từ dòng Sổ nhật ký chung 2.2.4, số dư đầu lấy từ sổ cái mẫu nên khớp Sổ cái 10.4.5.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { laThuoc, tkLa } from '../bao-cao/tai-khoan-chi-tiet'
import { cuaHangXem, dongNhatKy } from './nhat-ky-chung'
import { soCai, theoCuaHang } from './so-cai'

const cols: Col[] = [
  { k: 'stt', t: 'TTự', c: true, w: 50 },
  { k: 'tk', t: 'Tài khoản', c: true, w: 90 },
  { k: 'tkDu', t: 'Tk đối ứng', c: true, w: 90 },
  { k: 'ten', t: 'Tên tài khoản' },
  { k: 'no', t: 'Nợ', nhom: 'Số phát sinh', num: true, w: 130 },
  { k: 'co', t: 'Có', nhom: 'Số phát sinh', num: true, w: 130 },
]

const tong = (ds: Row[], k: 'no' | 'co') => ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)

/** Phần của một tài khoản; mo: số dư đầu kỳ, dương là dư Nợ; ps: phát sinh của tài khoản, mỗi dòng có ngày, tên tài khoản đối ứng.
 *  Dòng số dư đầu giữ lại ps để điện thoại thu hẹp khoảng ngày thì tổng hợp lại được */
function phanChuT(tkLoc: string, mo: number, ps: Row[]): Row[] {
  const tk = tkLoc.split(' ')[0]
  const dam = { tkLoc, _tk: tk, _b: 1 }
  const theoDu = new Map<string, Row[]>()
  for (const r of ps) theoDu.set(r.tkDu, [...(theoDu.get(r.tkDu) ?? []), r])
  return [
    { ...dam, tk, ten: tkLoc.slice(tk.length + 3), _moSo: 1 },
    { ...dam, ten: 'Số dư đầu kỳ', no: Math.max(0, mo), co: Math.max(0, -mo), _dong: 'dau', _ps: ps },
    ...[...theoDu].sort(([a], [b]) => a.localeCompare(b)).map(([tkDu, ds], i): Row => ({ stt: i + 1, tk, tkDu, ten: ds[0].tenDu, no: tong(ds, 'no'), co: tong(ds, 'co'), tkLoc })),
    { ...dam, ten: 'Tổng cộng', no: tong(ps, 'no'), co: tong(ps, 'co') },
  ]
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  const ch = cuaHangXem(cn, loc)
  const ten = new Map(heThongTk(cheDo).map(t => [t.so, t.ten]))
  const mo = Object.entries(theoCuaHang(ch, () => soCai(thang).mo)).map(([tk, v]): [string, number] => [tkLa(tk, cheDo), v])
  const nk = dongNhatKy(thang, ch, cheDo)
  // Chọn tài khoản tổng hợp: một phần gộp mọi tài khoản con. Không chọn gì: mỗi tài khoản chi tiết có phát sinh một phần
  const chon = loc?.tkLoc?.length ? loc.tkLoc.map(v => v.split(' ')[0]) : [...new Set(nk.map(r => String(r.tk)))]
  return chon.sort().flatMap(tk => phanChuT(
    `${tk} - ${ten.get(tk) ?? ''}`,
    mo.reduce((a, [so, v]) => a + (laThuoc(so, tk, cheDo) ? v : 0), 0),
    nk.filter(r => laThuoc(r.tk, tk, cheDo)).map(r => ({ ngay: r.ngay, tkDu: r.tkDu, tenDu: ten.get(r.tkDu) ?? '', no: r.no, co: r.co })),
  ))
}

/** Thu hẹp về khoảng ngày trong tháng trên điện thoại: phát sinh trước khoảng dồn vào số dư đầu, tổng hợp lại theo tài khoản đối ứng */
export function chuTTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  return ds.filter(r => r._dong === 'dau').flatMap(dau => {
    const ps: Row[] = dau._ps
    const truoc = ps.filter(r => viTri(r.ngay) < 0)
    return phanChuT(dau.tkLoc, dau.no - dau.co + tong(truoc, 'no') - tong(truoc, 'co'), ps.filter(r => viTri(r.ngay) === 0))
  })
}

export const TONG_HOP_CHU_T: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows,
  phuDe: loc => `Tài khoản: ${loc.tkLoc?.length ? loc.tkLoc.join(', ') : 'Tất cả'}`,
}
