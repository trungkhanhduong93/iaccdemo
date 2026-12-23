// Báo cáo bán hàng theo ngày, tổng hợp, chi tiết bán hàng (T157). Lấy đúng dòng món của chứng từ Bán hàng POS 3.1.1
// (tổng hợp theo kênh mỗi ngày, cửa hàng), nên doanh thu, thuế cộng lại bằng DAILY và ba báo cáo khớp nhau
import { createElement, type MouseEvent } from 'react'
import type { Col, Row } from '../types'
import { CUA_HANG, DAILY, HANG, cnTen, trongThang } from '../../data/mock'
import { dmy, money } from '../../ui/format'
import { dongCuaPhieu, soFabi, theoKenh } from './ChungTuBanHang'
import { giamThueHang } from './giam-thue'
import { docLocNguon, KHOA_LOC_NGUON, quaLocDong, quaLocDt, quaLocKenh } from '../bao-cao/loc-nguon'
import { daXemTrangHienTai, linkBaoCaoTabMoi } from '../../ui/bao-cao/tuyChinhBC'
import { DS_PTTT } from '../danh-muc/data'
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

const COT_PTTT: [string, string, string][] = [
  ['ptTm', 'TM', 'Tiền mặt'],
  ['ptCk', 'CK', 'Chuyển khoản, QR'],
  ['ptThe', 'THE', 'Thẻ'],
  ['ptApp', 'APP', 'App giao đồ ăn'],
]
const mauLech = (x: Row) => {
  const v = Number(x.lech) || 0
  return v === 0 ? money(0) : createElement('span', { style: { color: v < 0 ? 'var(--red)' : 'var(--green)' } }, money(v))
}

/** Bề rộng tối thiểu của cột, số dài hơn thì cột tự nới (app.css T1115), để hai khu Phải thu và Phương thức thanh toán nằm chung một màn 1440 (T1115) */
const RONG_PTTT: Record<string, number> = { thanh: 88, giam: 74, ck: 84, phiDv: 84, thue: 88, phieuGg: 66, tong: 88, ptTm: 88, ptCk: 88, ptThe: 80, ptApp: 80, lech: 80 }
const gonCot = (c: Col): Col => RONG_PTTT[c.k] ? { ...c, w: RONG_PTTT[c.k], wCung: true } : c

/** Tổng hợp hàng bán theo phương thức thanh toán: mỗi ngày, cửa hàng một dòng; trái Phải thu, phải PTTT từ phiếu thu tham chiếu (T1113) */
export const banHangTheoPttt = {
  cols: [
    { k: 'ngay', t: 'Ngày', w: 84, wCung: true },
    { k: 'cn', t: 'Cửa hàng' },
    ...COT_TIEN.map(c => gonCot({ ...c, nhom: 'Phải thu' })),
    ...COT_PTTT.map(([k, ma, md]) => gonCot({ k, t: DS_PTTT.find(p => p.ma === ma)?.ten ?? md, num: true, nhom: 'Phương thức thanh toán', cls: 'o-pttt' })),
    gonCot({ k: 'lech', t: 'Chênh lệch', num: true, r: mauLech }),
  ] as Col[],
  rows: (thang: number, cn?: string, loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const f = docLocNguon(loc)
    const id = CUA_HANG.find(c => c.ten === cn)?.id
    const thuTuCn = new Map(CUA_HANG.map((c, i) => [c.id, i]))
    const nhom = new Map<string, { row: Row; ts: number; thuTu: number }>()
    const donLoc = new Map<number, { k: string; p: ReturnType<typeof dsDonPos>[number] }>()
    const dsDon = dsDonPos()
    for (let i = 0; i < dsDon.length; i++) {
      const p = dsDon[i]
      if (!trongThang(p.date, thang, 2026) || (id && p.cn !== id) || !quaLocKenh(f, p.kenh)) continue
      const ngay = dmy(p.date), k = `${ngay}|${p.cn}`
      donLoc.set(i, { k, p })
      let muc = nhom.get(k)
      if (!muc) {
        muc = {
          ts: p.date.getTime(),
          thuTu: thuTuCn.get(p.cn) ?? 99,
          row: { ngay, cn: cnTen(p.cn), ptTm: 0, ptCk: 0, ptThe: 0, ptApp: 0, lech: 0 },
        }
        nhom.set(k, muc)
      }
      for (const d of dongCuaPhieu(p)) congTien(muc.row, tienDong({ ...d, phieuGg: 0 }, tyLe))
    }
    for (const r of apKhoPhieu('tien/2-1-1', phieuThuPos(Boolean(tyLe)))) {
      if (r.loai !== 'thu' && r.loai !== 'bc') continue
      const m = typeof r._thamChieuDi === 'string' ? /^\/app\/ban-hang\/3-1-1\/(\d+)$/.exec(r._thamChieuDi) : null
      if (!m) continue
      const goc = donLoc.get(Number(m[1]))
      if (!goc) continue
      const muc = nhom.get(goc.k)
      if (!muc) continue
      const cot = r.loai === 'thu' ? 'ptTm' : goc.p.the > 0 ? 'ptThe' : goc.p.app > 0 ? 'ptApp' : 'ptCk'
      muc.row[cot] = (Number(muc.row[cot]) || 0) + (Number(r.tong ?? r.tien) || 0)
    }
    const ds = [...nhom.values()]
      .sort((a, b) => a.ts - b.ts || a.thuTu - b.thuTu)
      .map(({ row }) => {
        const thu = Number(row.ptTm) + Number(row.ptCk) + Number(row.ptThe) + Number(row.ptApp)
        row.lech = thu - (Number(row.tong) || 0)
        return row
      })
    const ptTm = cong(ds, 'ptTm'), ptCk = cong(ds, 'ptCk'), ptThe = cong(ds, 'ptThe'), ptApp = cong(ds, 'ptApp')
    const tt = tongTien(ds)
    return [...ds, { ngay: 'Tổng cộng', ...tt, ptTm, ptCk, ptThe, ptApp, lech: ptTm + ptCk + ptThe + ptApp - Number(tt.tong), _t: 1 }]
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
