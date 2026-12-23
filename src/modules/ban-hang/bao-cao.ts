// Báo cáo bán hàng theo ngày, tổng hợp, chi tiết bán hàng (T157). Lấy đúng dòng món của chứng từ Bán hàng POS 3.1.1
// (tổng hợp theo kênh mỗi ngày, cửa hàng), nên doanh thu, thuế cộng lại bằng DAILY và ba báo cáo khớp nhau
import { createElement, type MouseEvent } from 'react'
import type { Col, Row } from '../types'
import { CUA_HANG, DAILY, HANG, cnTen, trongThang } from '../../data/mock'
import { dmy, money } from '../../ui/format'
import { dongCuaPhieu, soFabi, theoKenh, ttHkd } from './ChungTuBanHang'
import { giamThueHang } from './giam-thue'
import { docLocNguon, KHOA_LOC_NGUON, quaLocDong, quaLocDt, quaLocKenh } from '../bao-cao/loc-nguon'
import { daXemTrangHienTai, linkBaoCaoTabMoi } from '../../ui/bao-cao/tuyChinhBC'
import { DS_PTTT, DS_QUY_TIEN_112 } from '../danh-muc/data'
import { dsDonPos, phieuThuPos } from '../tien/thu-pos'
import { apKhoPhieu } from '../../ui/generic/daXoa'

interface DongBan {
  ngay: string; so: string; kenh: string; kh: string; cn: string; ma: string; ten: string; nhom: string; dvt: string
  sl: number; gia: number; thanh: number; giam: number; tien: number; thue: number
  ck: number; phiDv: number; phiVc: number; phieuGg: number   // các khoản của đơn POS theo món (T106, T453)
}

/** Dòng món của các chứng từ Bán hàng POS trong tháng; cn là tên cửa hàng chọn trên thanh trên.
 *  Bộ lọc kênh bán (T457), hàng hoá, nhóm hàng hoá, khách hàng lọc dòng món; không lọc kho vì đơn POS không ghi kho xuất (T207) */
export function dongBan(thang: number, cn?: string, loc?: Record<string, string[]>): DongBan[] {
  const f = docLocNguon(loc)
  const id = CUA_HANG.find(c => c.ten === cn)?.id
  return DAILY.filter(x => trongThang(x.date, thang, 2026) && (!id || x.cn === id)).flatMap(x => theoKenh(x).flatMap(p => {
    const ds = dongCuaPhieu(p)
    const so = soFabi(`fabi-${p.seed}`)
    return ds.map((d): DongBan => ({
      ngay: dmy(p.date), so, kenh: p.kenh, kh: 'Khách lẻ POS', cn: CUA_HANG.find(c => c.id === p.cn)?.ten ?? p.cn, ma: d.ma, ten: d.ten, nhom: d.nhom, dvt: d.dvt,
      sl: d.sl, gia: d.gia, thanh: d.thanh, giam: d.giam, tien: d.tien, thue: d.thue,
      ck: d.ck, phiDv: d.phiDv, phiVc: d.phiVc, phieuGg: 0,   // dữ liệu mẫu FABi chưa có phiếu giảm giá
    }))
  })).filter(d => quaLocDong(f, d) && quaLocDt(f, d.kh) && quaLocKenh(f, d.kenh))
}
const cong = (ds: Row[], k: string) => ds.reduce((a, x) => a + (Number(x[k]) || 0), 0)
/** Các cột tiền của dòng món theo mẫu báo cáo bán hàng iFaster (T453); thuế theo phương pháp GTGT (T450):
 *  % doanh thu thì không tiền thuế, có Giảm thuế GTGT; khấu trừ thì ngược lại.
 *  Doanh thu tính thuế = thành tiền − giảm giá − chiết khấu + phí dịch vụ;
 *  Tổng tiền = doanh thu tính thuế + thuế − giảm thuế − phiếu giảm giá + phí vận chuyển */
export const tienDong = (d: Pick<DongBan, 'thanh' | 'giam' | 'ck' | 'phiDv' | 'ma' | 'thue' | 'phieuGg' | 'phiVc'>, tyLe?: boolean) => {
  const dtTt = d.thanh - d.giam - d.ck + d.phiDv
  const giamThue = tyLe ? giamThueHang(dtTt, d.ma) : 0
  const thue = tyLe ? 0 : d.thue
  return { thanh: d.thanh, giam: d.giam, ck: d.ck, phiDv: d.phiDv, dtTt, thue, giamThue, phieuGg: d.phieuGg, phiVc: d.phiVc, tong: dtTt + thue - giamThue - d.phieuGg + d.phiVc }
}
const K_TIEN = ['thanh', 'giam', 'ck', 'phiDv', 'dtTt', 'thue', 'giamThue', 'phieuGg', 'phiVc', 'tong'] as const
const COT_TIEN: Col[] = [{ k: 'thanh', t: 'Thành tiền', num: true }, { k: 'giam', t: 'Giảm giá', num: true }, { k: 'ck', t: 'Chiết khấu', num: true },
  { k: 'phiDv', t: 'Phí dịch vụ', num: true }, { k: 'dtTt', t: 'Doanh thu tính thuế', num: true }, { k: 'thue', t: 'Thuế GTGT', num: true },
  { k: 'giamThue', t: 'Giảm thuế GTGT', num: true }, { k: 'phieuGg', t: 'Phiếu giảm giá', num: true }, { k: 'phiVc', t: 'Phí vận chuyển', num: true },
  { k: 'tong', t: 'Tổng tiền', num: true }]
/** Cộng các cột tiền của dòng món vào dòng gom */
const congTien = (g: Row, t: ReturnType<typeof tienDong>) => { for (const k of K_TIEN) g[k] = (Number(g[k]) || 0) + t[k] }
const tongTien = (ds: Row[]) => Object.fromEntries(K_TIEN.map(k => [k, cong(ds, k)]))

/** Bán hàng theo ngày: mỗi ngày một dòng */
export const banHangTheoNgay = {
  cols: [{ k: 'ngay', t: 'Ngày', w: 92 }, { k: 'don', t: 'Số hoá đơn', num: true, w: 90 }, ...COT_TIEN] as Col[],
  rows: (thang: number, cn?: string, loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const id = CUA_HANG.find(c => c.ten === cn)?.id
    // Số hoá đơn là số đơn POS FABi gửi về trong ngày, của các kênh bán đang lọc (T457)
    const f = docLocNguon(loc)
    const don = new Map<string, number>()
    for (const x of DAILY) if (trongThang(x.date, thang, 2026) && (!id || x.cn === id))
      for (const p of theoKenh(x)) if (quaLocKenh(f, p.kenh)) don.set(dmy(x.date), (don.get(dmy(x.date)) ?? 0) + p.don)
    const nhom = new Map<string, Row>()
    for (const d of dongBan(thang, cn, loc)) {
      const g = nhom.get(d.ngay) ?? { ngay: d.ngay, don: don.get(d.ngay) ?? 0 }
      congTien(g, tienDong(d, tyLe))
      nhom.set(d.ngay, g)
    }
    const ds = [...nhom.values()]
    return [...ds, { ngay: 'Tổng cộng', don: cong(ds, 'don'), ...tongTien(ds), _t: 1 }]
  },
}

/** Ô mã hàng của Tổng hợp bán hàng (T814): bấm mở Bảng kê chi tiết bán hàng 3.2.8 ở tab trình duyệt mới,
 *  cùng kỳ, bộ lọc đang xem, thêm lọc Hàng hoá theo mặt hàng của dòng; dòng tổng, dòng nhóm giữ chữ */
const oMaHang = (x: Row) => {
  if (x._t || x._nhom || !x.ma || !x.ten) return x.ma
  const { loc, ky } = daXemTrangHienTai()
  return createElement('a', {
    className: 'ds-link-so', href: linkBaoCaoTabMoi('/app/ban-hang/3-2-8', { ...loc, [KHOA_LOC_NGUON.hang]: [String(x.ten)] }, ky),
    target: '_blank', rel: 'noopener', title: 'Xem Bảng kê chi tiết bán hàng của mặt hàng này ở tab mới',
    onClick: (e: MouseEvent) => e.stopPropagation(),
  }, x.ma)
}

/** Tổng hợp bán hàng: gom theo mặt hàng, xếp theo nhóm hàng như danh mục */
export const tongHopBanHang = {
  cols: [{ k: 'nhom', t: 'Nhóm hàng', w: 110 }, { k: 'ma', t: 'Mã hàng', cls: 'code', w: 80, r: oMaHang }, { k: 'ten', t: 'Tên hàng' }, { k: 'dvt', t: 'ĐVT', c: true, w: 60 },
    { k: 'sl', t: 'Số lượng', num: true }, ...COT_TIEN] as Col[],   // bỏ Giá vốn, Lãi gộp (T454)
  rows: (thang: number, cn?: string, loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const nhom = new Map<string, Row>()
    for (const d of dongBan(thang, cn, loc)) {
      const g = nhom.get(d.ma) ?? { nhom: d.nhom, ma: d.ma, ten: d.ten, dvt: d.dvt, sl: 0 }
      congTien(g, tienDong(d, tyLe))
      g.sl = Number(g.sl) + d.sl
      nhom.set(d.ma, g)
    }
    const thuTu = HANG.map(h => h.ma)
    const ds = [...nhom.values()].sort((a, b) => thuTu.indexOf(a.ma) - thuTu.indexOf(b.ma))
    return [...ds, { ten: 'Tổng cộng', ...tongTien(ds), _t: 1 }]
  },
}

/** Không có App giao đồ ăn: Trum bỏ khỏi báo cáo 3.2.10, đơn trả qua sàn không vào cột nào, không vào tổng (T1117) */
const COT_PTTT: [string, string, string][] = [
  ['Tm', 'TM', 'Tiền mặt'],
  ['Ck', 'CK', 'Chuyển khoản, QR'],
  ['The', 'THE', 'Thẻ'],
]
/** Cột khu Phiếu thu tiền là quỹ tiền phiếu ghi vào (T1120); phiếu ghi quỹ ngoài danh mục dồn vào Quỹ khác để tổng không hụt.
 *  Khoá `_du...` trên dòng là tiền Bán hàng POS phải về quỹ đó */
const QUY_THU = [...DS_QUY_TIEN_112.map(q => ({ k: `thu${q.ma}`, ten: q.ten })), { k: 'thuKhac', ten: 'Quỹ khác' }]
const quyCuaPttt = (ma: string) => `thu${DS_PTTT.find(p => p.ma === ma)?.quyTien ?? 'Khac'}`
const mauLech = (x: Row) => {
  const v = Number(x.chenh) || 0
  return v === 0 ? money(0) : createElement('span', { style: { color: v < 0 ? 'var(--red)' : 'var(--green)' } }, money(v))
}

/** Phiếu thu lệch với Bán hàng POS thì số hiện chữ đỏ (T1117) */
const thuSoPos = (thu: string, pos: string) => (x: Row) => {
  const v = Number(x[thu]) || 0
  return v === (Number(x[pos]) || 0) ? money(v) : createElement('span', { style: { color: 'var(--red)' } }, money(v))
}
/** Mọi cột tiền rộng bằng nhau, số dài hơn thì cột tự nới (app.css T1117) */
const cotDeu = (c: Col): Col => ({ ...c, num: true, w: 110, wCung: true })
const tenPttt = (ma: string, md: string) => DS_PTTT.find(p => p.ma === ma)?.ten ?? md

/** Đối chiếu phương thức thanh toán: mỗi ngày một dòng; trái là tiền theo Bán hàng POS, phải là phiếu thu tham chiếu tới các đơn đó, chia theo quỹ tiền (T1113, T1117, T1120) */
export const banHangTheoPttt = {
  cols: [
    { k: 'ngay', t: 'Ngày', w: 92, wCung: true },
    ...COT_PTTT.map(([k, ma, md]) => cotDeu({ k: `pos${k}`, t: tenPttt(ma, md), nhom: 'Bán hàng POS' })),
    cotDeu({ k: 'posTong', t: 'Tổng cộng', nhom: 'Bán hàng POS', cls: 'o-tong' }),
    ...QUY_THU.map(q => cotDeu({ k: q.k, t: q.ten, nhom: 'Phiếu thu tiền', cls: 'o-thu', anTrong: true, r: thuSoPos(q.k, `_du${q.k}`) })),
    cotDeu({ k: 'thuTong', t: 'Tổng cộng', nhom: 'Phiếu thu tiền', cls: 'o-thu o-tong', r: thuSoPos('thuTong', 'posTong') }),
    cotDeu({ k: 'chenh', t: 'Chênh lệch', r: mauLech }),
  ] as Col[],
  rows: (thang: number, cn?: string, loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const f = docLocNguon(loc)
    const id = CUA_HANG.find(c => c.ten === cn)?.id
    const theoNgay = new Map<string, { row: Row; ts: number }>()
    const donLoc = new Map<number, Row>()
    const them = (row: Row, k: string, tien: number) => { row[k] = (Number(row[k]) || 0) + tien }
    dsDonPos().forEach((p, i) => {
      if (p.app > 0 || !trongThang(p.date, thang, 2026) || (id && p.cn !== id) || !quaLocKenh(f, p.kenh)) return
      const ngay = dmy(p.date)
      let muc = theoNgay.get(ngay)
      if (!muc) {
        muc = { ts: p.date.getTime(), row: { ngay } }
        for (const [k] of COT_PTTT) muc.row[`pos${k}`] = 0
        for (const { k } of QUY_THU) muc.row[k] = muc.row[`_du${k}`] = 0
        theoNgay.set(ngay, muc)
      }
      donLoc.set(i, muc.row)
      const q = tyLe ? ttHkd(p) : p
      them(muc.row, 'posTm', q.tm)
      them(muc.row, 'posCk', q.ck)
      them(muc.row, 'posThe', q.the)
      // Tiền mặt về quỹ tiền mặt của cửa hàng bán, các phương thức khác về quỹ khai ở danh mục Phương thức thanh toán
      const tenCh = CUA_HANG.find(c => c.id === p.cn)?.ten
      them(muc.row, `_duthu${DS_QUY_TIEN_112.find(x => x.loai === 'Tiền mặt' && x.cn === tenCh)?.ma ?? 'Khac'}`, q.tm)
      them(muc.row, `_du${quyCuaPttt('CK')}`, q.ck)
      them(muc.row, `_du${quyCuaPttt('THE')}`, q.the)
    })
    for (const r of apKhoPhieu('tien/2-1-1', phieuThuPos(Boolean(tyLe)))) {
      if (r.loai !== 'thu' && r.loai !== 'bc') continue
      const m = typeof r._thamChieuDi === 'string' ? /^\/app\/ban-hang\/3-1-1\/(\d+)$/.exec(r._thamChieuDi) : null
      const row = m && donLoc.get(Number(m[1]))
      if (!row) continue
      them(row, QUY_THU.find(q => q.ten === r._quy)?.k ?? 'thuKhac', Number(r.tong ?? r.tien) || 0)
    }
    const chot = (row: Row): Row => {
      const tong = (ks: string[]) => ks.reduce((a, k) => a + (Number(row[k]) || 0), 0)
      const posTong = tong(COT_PTTT.map(([k]) => `pos${k}`)), thuTong = tong(QUY_THU.map(q => q.k))
      return { ...row, posTong, thuTong, chenh: thuTong - posTong }
    }
    const ds = [...theoNgay.values()].sort((a, b) => a.ts - b.ts).map(({ row }) => chot(row))
    const tc: Row = { ngay: 'Tổng cộng', _t: 1 }
    for (const k of [...COT_PTTT.map(([k]) => `pos${k}`), ...QUY_THU.flatMap(q => [q.k, `_du${q.k}`])]) tc[k] = cong(ds, k)
    return [...ds, chot(tc)]
  },
}

/** Chi tiết bán hàng: mỗi dòng món của chứng từ một dòng; mặc định gom theo kênh bán, xem Chi tiết (T455, TC_MAC_DINH ở tuyChinhBC.ts) */
export const chiTietBanHang = {
  cols: [{ k: 'ngay', t: 'Ngày', w: 88 }, { k: 'so', t: 'Mã hoá đơn', cls: 'code', w: 120 }, { k: 'kenh', t: 'Kênh bán', w: 120 }, { k: 'kh', t: 'Khách hàng' }, { k: 'ma', t: 'Mã hàng', cls: 'code', w: 70 },
    { k: 'ten', t: 'Tên hàng' }, { k: 'dvt', t: 'ĐVT', c: true, w: 50 }, { k: 'sl', t: 'Số lượng', num: true }, { k: 'gia', t: 'Đơn giá', num: true },
    ...COT_TIEN] as Col[],
  rows: (thang: number, cn?: string, loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const ds: Row[] = dongBan(thang, cn, loc).map(d => ({ ngay: d.ngay, so: d.so, kenh: d.kenh, kh: d.kh, ma: d.ma, ten: d.ten, dvt: d.dvt, sl: d.sl, gia: d.gia, ...tienDong(d, tyLe) }))
    return [...ds, { ten: 'Tổng cộng', ...tongTien(ds), _t: 1 }]
  },
}
