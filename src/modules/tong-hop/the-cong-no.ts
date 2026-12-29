// Thẻ chi tiết công nợ 10.4.8 (T1206): mỗi đối tượng một phần gồm số dư đầu kỳ, từng dòng chứng từ có tài khoản đối ứng, số dư cuối kỳ.
// Nội dung là ghi chú trên chứng từ; bút toán chưa có chứng từ mẫu thì giữ diễn giải của sổ.
// Số liệu lấy cùng nguồn Bảng tổng hợp phát sinh công nợ 10.4.7 nên khớp báo cáo đó. Bấm mã hoặc bấm đúp dòng ở 10.4.7 mở thẻ này ở tab mới.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { ghiChuTheoSo } from '../../ui/generic/SoChungTu'
import { congNoTheoDoiTuong, phatSinh, phuDeCongNo, tong } from './tong-hop-cong-no'

const cols: Col[] = [
  { k: 'stt', t: 'TTự', c: true, w: 50 },
  { k: 'maCt', t: 'Mã ctừ', w: 90 },
  { k: 'so', t: 'Số ctừ', cls: 'code', w: 130 },
  { k: 'ngay', t: 'Ngày ghi sổ', c: true, w: 100 },
  { k: 'dg', t: 'Nội dung' },
  { k: 'tkDu', t: 'Tk đ/ư', c: true, w: 80 },
  { k: 'no', t: 'Nợ', nhom: 'Số tiền', num: true, w: 130 },
  { k: 'co', t: 'Có', nhom: 'Số tiền', num: true, w: 130 },
]

/** Phần của một đối tượng ở một tài khoản; mo: dư đầu kỳ, dương là dư Nợ. Dòng đầu giữ mo, ps để điện thoại thu hẹp khoảng ngày thì tính lại được */
function phanThe(stt: number, chung: Row, ten: string, mo: number, ps: Row[]): Row[] {
  const dam = { ...chung, _b: 1 }
  const du = (dg: string, v: number, loai: string): Row => ({ ...dam, dg, no: Math.max(0, v), co: Math.max(0, -v), _dong: loai })
  return [
    { ...dam, stt, maCt: chung._ma, dg: ten, no: tong(ps, 'no'), co: tong(ps, 'co'), _dong: 'dt', _mo: mo, _ps: ps },
    du('Số dư đầu kỳ', mo, 'dau'),
    ...ps.map((r, i): Row => ({ ...chung, _tk: undefined, stt: i + 1, maCt: /^[A-Z]+/.exec(String(r.so))?.[0], so: r.so, ngay: r.ngay, dg: ghiChuTheoSo(r.so) ?? r.dg, tkDu: r.tkDu, no: r.no, co: r.co })),
    du('Số dư cuối kỳ', mo + phatSinh(ps), 'cuoi'),
  ]
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  return congNoTheoDoiTuong(thang, cn, loc, cheDo)
    .filter(x => (x.mo || x.ps.length) && (!loc?.dtLoc?.length || loc.dtLoc.includes(x.chung.dtLoc)))
    .flatMap((x, i) => phanThe(i + 1, { dtLoc: x.chung.dtLoc, tkLoc: x.chung.tkLoc, _tk: `${x.tk}.${x.chung.ma}`, _ma: x.chung.ma }, x.chung.ten, x.mo, x.ps))
}

/** Thu hẹp về khoảng ngày trong tháng trên điện thoại: phát sinh trước khoảng dồn vào dư đầu kỳ, dư cuối kỳ tính lại */
export function theCongNoTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  return ds.filter(r => r._dong === 'dt').flatMap(r => {
    const ps: Row[] = r._ps
    return phanThe(r.stt, { dtLoc: r.dtLoc, tkLoc: r.tkLoc, _tk: r._tk, _ma: r._ma }, r.dg, r._mo + phatSinh(ps.filter(x => viTri(x.ngay) < 0)), ps.filter(x => viTri(x.ngay) === 0))
  })
}

export const THE_CONG_NO: ReportCfg = { kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows, phuDe: phuDeCongNo }
