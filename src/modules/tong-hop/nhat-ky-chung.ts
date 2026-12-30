// Sổ nhật ký chung 2.2.4 (T1183): mỗi bút toán của sổ cái ghi hai dòng Nợ, Có, nên cộng phát sinh khớp Bảng cân đối số phát sinh 10.2.1.
// Mã 2.2.4 trong Excel thuộc Thu chi, màn đặt ở phân hệ Tổng hợp để báo cáo nằm trong nhóm Tổng hợp.
import type { Col, Row, ScreenDef } from '../types'
import type { CheDo } from '../../app/che-do'
import { pad } from '../../ui/format'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { tkLa } from '../bao-cao/tai-khoan-chi-tiet'
import { chonCuaHang } from '../bao-cao/danh-sach'
import { boTuChuyen, soCai, theoCuaHang, type BT } from './so-cai'

const cols: Col[] = [
  { k: 'ngay', t: 'Ngày ghi sổ', c: true, w: 96 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 130 },
  { k: 'ngayCt', t: 'Ngày CT', c: true, w: 96 },
  { k: 'dg', t: 'Diễn giải' },
  { k: 'tk', t: 'Số hiệu TK', c: true, w: 90 },
  { k: 'tkDu', t: 'TK đối ứng', c: true, w: 90 },
  { k: 'no', t: 'Phát sinh Nợ', num: true, w: 130 },
  { k: 'co', t: 'Phát sinh Có', num: true, w: 130 },
]

/** Tiền tố số chứng từ, ngày trong tháng (31 là ngày cuối tháng), diễn giải theo cặp tài khoản Nợ/Có của sổ cái mẫu */
const CHUNG_TU: Record<string, [tienTo: string, ngay: number, dienGiai: string]> = {
  '152/331': ['MH', 5, 'Mua nguyên vật liệu nhập kho'],
  '1331/331': ['MH', 5, 'Thuế GTGT đầu vào của hàng mua'],
  '331/1121': ['BN', 12, 'Trả tiền nhà cung cấp nguyên vật liệu'],
  '1111/131': ['PT', 15, 'Thu tiền mặt bán hàng'],
  '1121/131': ['BC', 15, 'Thu tiền bán hàng qua chuyển khoản, thẻ'],
  '1121/1111': ['CQ', 16, 'Nộp tiền bán hàng vào ngân hàng'],
  '6422/1111': ['PC', 18, 'Chi phí quản lý khác bằng tiền mặt'],
  '811/1111': ['PC', 20, 'Chi phí khác bằng tiền mặt'],
  '1111/711': ['PT', 20, 'Thu nhập khác bằng tiền mặt'],
  '635/1121': ['BN', 25, 'Trả lãi vay ngân hàng'],
  '3411/1121': ['BN', 25, 'Trả nợ gốc vay ngân hàng'],
  '1121/515': ['BC', 25, 'Lãi tiền gửi ngân hàng'],
  '242/1121': ['BN', 28, 'Trả trước tiền thuê mặt bằng quý 4'],
  '334/1121': ['BN', 28, 'Trả lương nhân viên'],
  '131/5111': ['BH', 31, 'Doanh thu bán hàng'],
  '131/33311': ['BH', 31, 'Thuế GTGT đầu ra'],
  '5111/131': ['BH', 31, 'Giảm trừ doanh thu bán hàng'],
  '632/152': ['XK', 31, 'Giá vốn xuất bán theo định lượng'],
  '6421/334': ['NVK', 31, 'Lương nhân viên bán hàng'],
  '6422/334': ['NVK', 31, 'Lương nhân viên quản lý'],
  '6421/242': ['NVK', 31, 'Phân bổ tiền thuê mặt bằng cửa hàng'],
  '6422/242': ['NVK', 31, 'Phân bổ tiền thuê văn phòng'],
  '6421/331': ['NVK', 31, 'Tiền điện, nước cửa hàng'],
  '6422/331': ['NVK', 31, 'Tiền điện, nước văn phòng'],
  '6422/2141': ['NVK', 31, 'Trích khấu hao tài sản cố định'],
  '33311/1331': ['NVK', 31, 'Khấu trừ thuế GTGT'],
  '621/152': ['XK', 10, 'Xuất nguyên vật liệu cho bếp chế biến'],
  '622/334': ['NVK', 31, 'Lương nhân viên bếp chế biến'],
  '623/331': ['NVK', 25, 'Thuê máy chế biến'],
  '6271/334': ['NVK', 31, 'Lương quản lý bếp'],
  '6277/335': ['NVK', 25, 'Trích trước tiền điện, nước bếp'],
  '335/331': ['NVK', 28, 'Hoá đơn tiền điện, nước bếp đã trích trước'],
  '154/621': ['KC', 31, 'Kết chuyển chi phí nguyên vật liệu trực tiếp'],
  '154/622': ['KC', 31, 'Kết chuyển chi phí nhân công trực tiếp'],
  '154/623': ['KC', 31, 'Kết chuyển chi phí máy chế biến'],
  '154/6271': ['KC', 31, 'Kết chuyển lương quản lý bếp'],
  '154/6277': ['KC', 31, 'Kết chuyển tiền điện, nước bếp'],
  '632/154': ['XK', 31, 'Giá vốn món bếp chế biến'],
  '6421/154': ['XK', 31, 'Xuất món làm suất ăn nhân viên, mời khách dùng thử'],
  '821/3334': ['NVK', 31, 'Thuế thu nhập doanh nghiệp phải nộp'],
}
/** Kết chuyển cuối kỳ: diễn giải theo tài khoản đối ứng với 911 */
const KET_CHUYEN: Record<string, string> = {
  '5111': 'doanh thu bán hàng', '515': 'doanh thu hoạt động tài chính', '711': 'thu nhập khác', '632': 'giá vốn hàng bán', '6421': 'chi phí bán hàng',
  '6422': 'chi phí quản lý doanh nghiệp', '635': 'chi phí tài chính', '811': 'chi phí khác', '821': 'chi phí thuế thu nhập doanh nghiệp', '421': 'lãi, lỗ trong kỳ',
}

/** Diễn giải theo lý do nghiệp vụ cho các bút toán tách từ tiền điện, nước và chi phí khác */
const DIEN_GIAI_LD: Record<string, string> = {
  CHI24: 'Tiền điện',
  CHI31: 'Tiền nước',
  CHI36: 'Tiền gas',
  CHI13: 'Chi phí quảng cáo',
  CHI37: 'Phí app giao đồ ăn',
  CHI09: 'Chi phí vận chuyển',
  CHI08: 'Chi phí khác',
}
const CAP_TACH_LD = new Set(['6421/331', '6422/331', '6422/1111'])

function chungTu([no, co, , nhom, loc]: BT): [string, number, string] {
  if (nhom === 'kc') return ['KC', 31, `Kết chuyển ${KET_CHUYEN[no === '911' ? co : no] ?? ''}`]
  const [tienTo, ngay, dg] = CHUNG_TU[`${no}/${co}`] ?? ['NVK', 31, 'Chứng từ tổng hợp']
  // Cặp tài khoản có hai bút toán khác nội dung trong tháng
  if (loc?.ld === 'CHI03') return [tienTo, ngay, 'Phân bổ công cụ dụng cụ, chi phí trả trước cửa hàng']
  if (loc?.ld && CAP_TACH_LD.has(`${no}/${co}`) && DIEN_GIAI_LD[loc.ld]) return [tienTo, ngay, DIEN_GIAI_LD[loc.ld]]
  if (no === '331' && loc?.dt === 'NCC003') return [tienTo, ngay, 'Trả tiền điện, nước']
  if (co === '131' && loc?.kmdt === 'DT-GIAO') return [tienTo, ngay, 'Thu tiền bán hàng từ ứng dụng giao đồ ăn']
  return [tienTo, ngay, dg]
}

/** Cửa hàng đang xem: theo thanh trên, thanh trên xem tất cả thì theo ô lọc Cửa hàng; rỗng là cả công ty */
export const cuaHangXem = (cn?: string, loc?: Record<string, string[]>) => cn ? [cn] : chonCuaHang(loc ?? {})

/** Các dòng ghi sổ trong tháng theo đúng thứ tự Sổ nhật ký chung; Sổ cái 10.4.5 lấy lại từ đây */
export function dongNhatKy(thang: number, tenCh: string[], cheDo: CheDo): Row[] {
  const ten = new Map(heThongTk(cheDo).map(t => [t.so, t.ten]))
  const cuoiThang = new Date(2026, thang, 0).getDate()
  const dem: Record<string, number> = {}
  return theoCuaHang(tenCh, () => boTuChuyen(soCai(thang), cheDo).bt)
    .map(bt => ({ bt, ct: chungTu(bt) }))
    .sort((a, b) => a.ct[1] - b.ct[1])
    .flatMap(({ bt: [tkNo, tkCo, tien, , locBt], ct: [tienTo, n, dg] }): Row[] => {
      dem[tienTo] = (dem[tienTo] ?? 0) + 1
      const ngay = `${pad(Math.min(n, cuoiThang))}/${pad(thang)}/2026`
      const chung = { ngay, ngayCt: ngay, so: `${tienTo}26${pad(thang)}-${pad(dem[tienTo], 4)}`, dg, ld: locBt?.ld, dt: locBt?.dt }   // ld: lý do nghiệp vụ, Sổ chi phí sản xuất, kinh doanh 9.2.1 chia cột theo mã này (T1199); dt: mã đối tượng, Bảng tổng hợp phát sinh công nợ 10.4.7 (T1205)
      const dong = (goc: string, doiUng: string) => { const tk = tkLa(goc, cheDo); return { ...chung, tk, tkDu: tkLa(doiUng, cheDo), tkLoc: `${tk} - ${ten.get(tk) ?? ''}` } }
      return [{ ...dong(tkNo, tkCo), no: tien }, { ...dong(tkCo, tkNo), co: tien }]
    })
}

function rows(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, _goi?: unknown, cheDo: CheDo = 'TT99'): Row[] {
  const ds = dongNhatKy(thang, cuaHangXem(cn, loc), cheDo)
  const tong = (k: 'no' | 'co') => ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)
  return [...ds, { dg: 'Cộng số phát sinh', no: tong('no'), co: tong('co'), _t: 1 }]
}

export const NHAT_KY_CHUNG: ScreenDef = {
  slug: '2-2-4', code: '2.2.4', ten: 'Sổ nhật ký chung', nhom: 'Sổ sách, báo cáo', kind: 'report',
  report: { kieu: 'bangke', theoCn: true, tuGopCh: true, cols, rows },
}
