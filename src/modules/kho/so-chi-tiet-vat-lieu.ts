// Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá 5.2.8, mẫu S10-DN (TT99), S06-DNN (TT133) (T1190): sổ của một mặt hàng, bắt buộc chọn hàng hoá.
// Số lượng lấy từ thẻ kho 5.2.1, đơn giá là giá vốn của báo cáo xuất nhập tồn 5.2.3, nên ba báo cáo khớp nhau.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { CUA_HANG, HANG, KHACH, NCC } from '../../data/mock'
import { cuaHangXem } from '../tong-hop/nhat-ky-chung'
import { tkLa } from '../bao-cao/tai-khoan-chi-tiet'
import { docLocNguon, nhomCuaMa } from '../bao-cao/loc-nguon'
import { HANG_XNT, theKho } from './data'

const cols: Col[] = [
  { k: 'ngay', t: 'Ngày chứng từ', c: true, w: 92 },
  { k: 'so', t: 'Số chứng từ', c: true, w: 120 },
  { k: 'ma', t: 'Mã hàng hoá', cls: 'code', w: 90 },
  { k: 'dg', t: 'Diễn giải' },   // ghi tên hàng hoá, dinhlanphuongipacc chốt 28/12/2026
  // Cột mặc định ẩn, bật ở Tuỳ chỉnh
  { k: 'nhomHang', t: 'Nhóm hàng hoá', w: 110, an: true },
  { k: 'kho', t: 'Kho hàng', w: 140, an: true },
  { k: 'maDt', t: 'Mã đối tượng', c: true, w: 90, an: true },
  { k: 'tenDt', t: 'Tên đối tượng', w: 180, an: true },
  { k: 'ghiChu', t: 'Ghi chú', w: 200, an: true },
  { k: 'gia', t: 'Đơn giá', num: true, w: 90 },
  { k: 'nhapSl', t: 'Số lượng', nhom: 'Nhập', num: true, w: 75 },
  { k: 'nhapTien', t: 'Số tiền', nhom: 'Nhập', num: true, w: 110 },
  { k: 'xuatSl', t: 'Số lượng', nhom: 'Xuất', num: true, w: 75 },
  { k: 'xuatTien', t: 'Số tiền', nhom: 'Xuất', num: true, w: 110 },
  { k: 'tonSl', t: 'Số lượng', nhom: 'Tồn', num: true, w: 75 },
  { k: 'tonTien', t: 'Số tiền', nhom: 'Tồn', num: true, w: 110 },
  { k: 'tkKho', t: 'TK kho', c: true, w: 70 },
]

/** Mặt hàng đang chọn; chọn thêm nhóm hàng hoá mà mặt hàng không thuộc nhóm thì coi như chưa chọn */
function hangChon(loc?: Record<string, string[]>) {
  const f = docLocNguon(loc)
  return HANG_XNT.find(h => h.ten === f.hang[0] && (!f.nhom.length || f.nhom.includes(nhomCuaMa(h.ma))))
}

/** Dựng sổ từ tồn đầu và các dòng phát sinh: tồn sau từng dòng, dòng cộng, tồn cuối.
 *  Dòng cộng, tồn cuối mang _b, không mang _t, vì điện thoại cộng lại mọi dòng _t */
function dungSo(ma: string, gia: number, ton0: number, ps: Row[]): Row[] {
  let ton = ton0
  const tong = (k: string) => ps.reduce((a, r) => a + Number(r[k]), 0)
  const dong = ps.map((r): Row => { ton += r.nhapSl - r.xuatSl; return { ...r, tonSl: ton, tonTien: ton * gia } })
  return [
    { dg: 'Tồn đầu kỳ', ma, gia, nhapSl: 0, nhapTien: 0, xuatSl: 0, xuatTien: 0, tonSl: ton0, tonTien: ton0 * gia, _b: 1, _dong: 'dau' },
    ...dong,
    { dg: 'Cộng phát sinh trong kỳ', nhapSl: tong('nhapSl'), nhapTien: tong('nhapTien'), xuatSl: tong('xuatSl'), xuatTien: tong('xuatTien'), _b: 1, _dong: 'cong' },
    { dg: 'Tồn cuối kỳ', gia, tonSl: ton, tonTien: ton * gia, _b: 1, _dong: 'cuoi' },
  ]
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  const hang = hangChon(loc)
  if (!hang) return []
  const ch = cuaHangXem(cn, loc), locKho = docLocNguon(loc).kho
  const dsKho = CUA_HANG.filter(c => !ch.length || ch.includes(c.ten)).flatMap(c => c.kho).filter(k => !locKho.length || locKho.includes(k))
  // Hàng bán ghi TK hàng hoá, còn lại ghi TK nguyên vật liệu
  const tkKho = tkLa(HANG.some(h => h.ma === hang.ma) ? '156' : '152', cheDo)
  const the = dsKho.map(kho => ({ kho, ...theKho(thang, kho, hang.ma) }))
  const ps = the.flatMap(t => t.rows.filter(r => r.so).map((r): Row => {
    const nhapSl = Number(r.nhap ?? 0), xuatSl = Number(r.xuat ?? 0)
    const dt = nhapSl ? NCC[0] : KHACH[0]   // thẻ kho mẫu: nhập mua từ An Phú, xuất bán cho khách lẻ POS
    return {
      ngay: r.ngay, so: r.so, ma: hang.ma, dg: hang.ten, gia: hang.gia, nhapSl, nhapTien: nhapSl * hang.gia, xuatSl, xuatTien: xuatSl * hang.gia,
      nhomHang: nhomCuaMa(hang.ma), kho: t.kho, tkKho, maDt: dt.ma, tenDt: dt.ten, ghiChu: r.dg,
    }
  })).sort((a, b) => String(a.ngay).localeCompare(String(b.ngay)) || Number(b.nhapSl > 0) - Number(a.nhapSl > 0))   // cùng ngày: nhập trước, xuất sau
  return dungSo(hang.ma, hang.gia, the.reduce((a, t) => a + t.hang.sl0, 0), ps)
}

/** Thu hẹp sổ về khoảng ngày trong tháng (điện thoại chọn được từ ngày, đến ngày): phát sinh trước khoảng dồn vào tồn đầu, cộng và tồn cuối tính lại */
export function soVatLieuTrongKhoang(ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] {
  const dau = ds.find(r => r._dong === 'dau')
  if (!dau) return ds
  const ps = ds.filter(r => !r._b)
  const truoc = ps.filter(r => viTri(String(r.ngay)) < 0).reduce((a, r) => a + r.nhapSl - r.xuatSl, 0)
  return dungSo(String(dau.ma), Number(dau.gia), Number(dau.tonSl) + truoc, ps.filter(r => viTri(String(r.ngay)) === 0))
}

export const SO_CHI_TIET_VAT_LIEU: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows,
  phuDe: loc => { const h = hangChon(loc); return h ? `Tên vật liệu, dụng cụ, sản phẩm, hàng hoá: ${h.ten} (${h.ma}), đơn vị tính: ${h.dvt}` : '' },
}
