// Bảng tổng hợp phát sinh công nợ 10.4.7 (T1205): mỗi đối tượng một dòng, dư đầu kỳ, phát sinh, dư cuối kỳ chia Nợ, Có.
// Phát sinh lấy từ dòng Sổ nhật ký chung 2.2.4, tổng số dư đầu lấy từ sổ cái mẫu nên khớp Sổ cái 10.4.5, Bảng cân đối số phát sinh 10.2.1.
import { createElement, type MouseEvent } from 'react'
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { DOI_TUONG_CONG_NO, dsTkCongNo, laThuoc, tkLa } from '../bao-cao/tai-khoan-chi-tiet'
import { daXemTrangHienTai, linkBaoCaoTabMoi } from '../../ui/bao-cao/tuyChinhBC'
import { khoangNgayKem } from '../../ui/mobile/kyBaoCaoMobile'
import { cuaHangXem, dongNhatKy } from './nhat-ky-chung'
import { soCai, theoCuaHang } from './so-cai'

/** Tháng đầu tiên của sổ cái mẫu */
const THANG_DAU = 8
/** Sổ cái mẫu không chia số dư 01/08/2026 theo đối tượng: chia theo tỷ lệ này, theo thứ tự ở danh mục, phần lẻ dồn vào đối tượng đầu */
const TY_LE_DAU = [0.36, 0.22, 0.14, 0.1, 0.08, 0.06, 0.04]

/** Đường dẫn Thẻ chi tiết công nợ 10.4.8 của đối tượng ở dòng: giữ kỳ, cửa hàng đang xem, chọn sẵn tài khoản, đối tượng của dòng (T1206) */
function linkThe(x: Row): string | undefined {
  if (x._t || !x.dtLoc) return undefined
  const { loc, ky } = daXemTrangHienTai()
  return linkBaoCaoTabMoi('/app/bao-cao/10-4-8', { ...loc, tkLoc: [x._tkNhan], dtLoc: [x.dtLoc] }, ky) + khoangNgayKem(ky)
}
const oMa = (x: Row) => {
  const href = linkThe(x)
  return href ? createElement('a', {
    className: 'ds-link-so', href, target: '_blank', rel: 'noopener', title: 'Xem Thẻ chi tiết công nợ của đối tượng này ở tab mới',
    onClick: (e: MouseEvent) => e.stopPropagation(), onDoubleClick: (e: MouseEvent) => e.stopPropagation(),
  }, x.ma) : x.ma
}

const cols: Col[] = [
  { k: 'ma', t: 'Mã', cls: 'code', w: 100, r: oMa },
  { k: 'ten', t: 'Tên' },
  { k: 'dauNo', t: 'Nợ', nhom: 'Dư đầu kỳ', num: true, w: 125 },
  { k: 'dauCo', t: 'Có', nhom: 'Dư đầu kỳ', num: true, w: 125 },
  { k: 'no', t: 'Nợ', nhom: 'Phát sinh trong kỳ', num: true, w: 125 },
  { k: 'co', t: 'Có', nhom: 'Phát sinh trong kỳ', num: true, w: 125 },
  { k: 'cuoiNo', t: 'Nợ', nhom: 'Dư cuối kỳ', num: true, w: 125 },
  { k: 'cuoiCo', t: 'Có', nhom: 'Dư cuối kỳ', num: true, w: 125 },
]
const COT_SO = cols.filter(c => c.num).map(c => c.k)

/** Công nợ của một đối tượng ở một tài khoản chi tiết; mo: dư đầu kỳ, dương là dư Nợ; ps: phát sinh trong tháng */
interface PhanTk { mo: number; ps: Row[] }

export const tong = (ds: Row[], k: string) => ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)
export const phatSinh = (ds: Row[]) => tong(ds, 'no') - tong(ds, 'co')

/** Dòng của một đối tượng. Dư Nợ, dư Có tính riêng từng tài khoản rồi mới cộng, không bù trừ giữa các tài khoản.
 *  _phan giữ lại để điện thoại thu hẹp khoảng ngày thì tính lại được */
function dongDoiTuong(chung: Row, phan: PhanTk[]): Row {
  const cong = (f: (p: PhanTk) => number) => phan.reduce((a, p) => a + f(p), 0)
  const cuoi = (p: PhanTk) => p.mo + phatSinh(p.ps)
  return {
    ...chung, _phan: phan,
    dauNo: cong(p => Math.max(0, p.mo)), dauCo: cong(p => Math.max(0, -p.mo)),
    no: cong(p => tong(p.ps, 'no')), co: cong(p => tong(p.ps, 'co')),
    cuoiNo: cong(p => Math.max(0, cuoi(p))), cuoiCo: cong(p => Math.max(0, -cuoi(p))),
  }
}

const themTong = (ds: Row[]): Row[] => [...ds, { ten: 'Tổng cộng', ...Object.fromEntries(COT_SO.map(k => [k, tong(ds, k)])), _t: 1 }]

/** Dư đầu kỳ (dương là dư Nợ), các dòng phát sinh trong tháng của từng đối tượng ở từng tài khoản đang xem */
export function congNoTheoDoiTuong(thang: number, cn: string | undefined, loc: Record<string, string[]> | undefined, cheDo: CheDo): { tk: string; chung: Row; mo: number; ps: Row[] }[] {
  const ch = cuaHangXem(cn, loc)
  const chon = (loc?.tkLoc?.length ? loc.tkLoc : dsTkCongNo(cheDo)).map(v => v.split(' ')[0])
  const xem = (tk: string) => chon.some(c => laThuoc(tk, c, cheDo))
  const moSo = theoCuaHang(ch, () => soCai(THANG_DAU).mo)
  const truoc: Row[] = []
  for (let t = THANG_DAU; t < thang; t++) truoc.push(...dongNhatKy(t, ch, cheDo))
  const nay = dongNhatKy(thang, ch, cheDo)
  return DOI_TUONG_CONG_NO.flatMap(({ tk: goc, ds }) => {
    const tk = tkLa(goc, cheDo)
    if (!xem(tk)) return []
    const du = moSo[goc] ?? 0, tkNhan = `${tk} - ${heThongTk(cheDo).find(t => t.so === tk)?.ten ?? ''}`
    const chia = ds.map((_, i) => Math.round(du * (TY_LE_DAU[i] ?? 0)))
    chia[0] += du - chia.reduce((a, v) => a + v, 0)
    const cua = (dong: Row[], ma: string) => dong.filter(r => r.tk === tk && r.dt === ma)
    return ds.map((d, i) => ({
      tk,
      // tkLoc ghi đúng lựa chọn đang lọc để khung lọc chung không bỏ dòng khi chọn tài khoản tổng hợp
      chung: { ma: d.ma, ten: d.ten, _tkNhan: tkNhan, dtLoc: `${d.ma} - ${d.ten}`, ...(loc?.tkLoc?.length ? { tkLoc: loc.tkLoc[0] } : {}) },
      mo: chia[i] + phatSinh(cua(truoc, d.ma)), ps: cua(nay, d.ma),
    }))
  })
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  return themTong(congNoTheoDoiTuong(thang, cn, loc, cheDo).map(x => dongDoiTuong(x.chung, [{ mo: x.mo, ps: x.ps }])))
}

/** Thu hẹp về khoảng ngày trong tháng trên điện thoại: phát sinh trước khoảng dồn vào dư đầu kỳ, dư cuối kỳ tính lại */
export function congNoTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  return themTong(ds.filter(r => r._phan).map(({ _phan, ...r }) => dongDoiTuong(r, (_phan as PhanTk[]).map(p => ({
    mo: p.mo + phatSinh(p.ps.filter(x => viTri(x.ngay) < 0)), ps: p.ps.filter(x => viTri(x.ngay) === 0),
  })))))
}

export const phuDeCongNo = (loc: Record<string, string[]>) =>
  `Tài khoản: ${loc.tkLoc?.length ? loc.tkLoc.join(', ') : 'Tất cả'} · Đối tượng: ${loc.dtLoc?.length ? loc.dtLoc.join(', ') : 'Tất cả'}`

export const TONG_HOP_CONG_NO: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows, phuDe: phuDeCongNo,
  bamDup: x => { const href = linkThe(x); if (href) window.open(`${location.origin}${location.pathname}${href}`, '_blank', 'noopener') },
}
