// Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá 5.2.16, mẫu S11-DN (TT99), S07-DNN (TT133) (T1191): mỗi mặt hàng một dòng, chỉ có số tiền.
// Số tiền lấy từ báo cáo xuất nhập tồn 5.2.3 nên khớp báo cáo đó và Sổ chi tiết vật liệu 5.2.8. Tài khoản của hàng là Tk kho ở danh mục hàng hoá.
import type { Col, ReportCfg, Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { cuaHangXem } from '../tong-hop/nhat-ky-chung'
import { docLocNguon, quaLocDong } from '../bao-cao/loc-nguon'
import { tkKhoBan } from '../ban-hang/tk-hang-ban'
import { xnt } from './data'

const cols: Col[] = [
  { k: 'stt', t: 'STT', c: true, w: 50, kyHieu: 'A' },
  { k: 'ma', t: 'Mã hàng hoá', cls: 'code', w: 100, kyHieu: 'B' },
  { k: 'ten', t: 'Tên, quy cách vật liệu, dụng cụ, sản phẩm, hàng hoá', kyHieu: 'C' },
  { k: 'tkKho', t: 'Tk kho', c: true, w: 75, kyHieu: 'D' },
  { k: 'gt0', t: 'Tồn đầu kỳ', nhom: 'Số tiền', num: true, w: 125, kyHieu: '1' },
  { k: 'gtn', t: 'Nhập trong kỳ', nhom: 'Số tiền', num: true, w: 125, kyHieu: '2' },
  { k: 'gtx', t: 'Xuất trong kỳ', nhom: 'Số tiền', num: true, w: 125, kyHieu: '3' },
  { k: 'gt1', t: 'Tồn cuối kỳ', nhom: 'Số tiền', num: true, w: 125, kyHieu: '4' },
]

function rows(thang: number, cn?: string, loc?: Record<string, string[]>): Row[] {
  const f = docLocNguon(loc), ch = cuaHangXem(cn, loc), tk = loc?.tkLoc ?? []
  const dsKho = CUA_HANG.filter(c => !ch.length || ch.includes(c.ten)).flatMap(c => c.kho).filter(k => !f.kho.length || f.kho.includes(k))
  // Kho đã lọc ở dsKho; chọn tài khoản tổng hợp thì lấy cả hàng ở tài khoản con; so theo đầu số vì TT133 không có 1561 dưới 156
  const ds = (dsKho.length ? xnt(thang, dsKho) : []).filter(h => quaLocDong({ ...f, kho: [] }, h)
    && (!tk.length || tk.some(v => tkKhoBan(h.ma).startsWith(v.split(' ')[0]))))
  const tong = (k: 'gt0' | 'gtn' | 'gtx' | 'gt1') => ds.reduce((a, h) => a + h[k], 0)
  return [
    // tkLoc ghi đúng lựa chọn đang lọc để khung lọc chung không bỏ dòng khi chọn tài khoản tổng hợp
    ...ds.map((h, i): Row => ({ stt: i + 1, ma: h.ma, ten: h.ten, tkKho: tkKhoBan(h.ma), gt0: h.gt0, gtn: h.gtn, gtx: h.gtx, gt1: h.gt1, ...(tk.length ? { tkLoc: tk[0] } : {}) })),
    { ten: 'Cộng', gt0: tong('gt0'), gtn: tong('gtn'), gtx: tong('gtx'), gt1: tong('gt1'), _t: 1 },
  ]
}

export const TONG_HOP_VAT_LIEU: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows,
  phuDe: loc => `Tài khoản: ${loc.tkLoc?.length ? loc.tkLoc.join(', ') : 'Tất cả'}`,
}
