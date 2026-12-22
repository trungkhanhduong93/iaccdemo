// Cột lọc và nguồn số liệu của lưới thành phần, khai công thức dòng kiểu iPOS (T1077, QD139).
// TK đối ứng không nằm ở đây: vẫn là ThanhPhan.doiUng. Giá trị gõ vào là ThanhPhan.giaTri.
import type { KhoaLoc, Nguon } from './kieu'
import { DS_CONG_VIEC_17, DS_HANG_HOA_12, DS_QUY_TIEN_112 } from '../../danh-muc/data'
import { DS_TIEN_TE } from '../../danh-muc/tien-te'
import { KHACH, LY_DO, NCC, NHAN_VIEN } from '../../../data/mock'

export interface MucLoc { ma: string; ten: string }

export interface CotLoc {
  k: KhoaLoc
  ten: string
  nhom: string
  /** false: sổ cái mẫu chưa lọc được, khai và lưu được nhưng xem trước không cộng */
  tinh: boolean
  ds: () => MucLoc[]
}

const bang = (ds: [string, string][]) => () => ds.map(([ma, ten]) => ({ ma, ten }))

export const COT_LOC: CotLoc[] = [
  { k: 'ctu', ten: 'Loại chứng từ', nhom: 'Tài khoản', tinh: true, ds: bang([['PT', 'Phiếu thu'], ['PC', 'Phiếu chi'], ['BH', 'Bán hàng'], ['MH', 'Mua hàng'], ['NK', 'Nhập kho'], ['XK', 'Xuất kho'], ['KC', 'Kết chuyển cuối kỳ'], ['TH', 'Chứng từ tổng hợp']]) },
  { k: 'dt', ten: 'Đối tượng', nhom: 'Đối tượng', tinh: true, ds: () => [...KHACH, ...NCC, ...NHAN_VIEN].map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'ndt', ten: 'Nhóm đối tượng', nhom: 'Đối tượng', tinh: true, ds: bang([['KHSI', 'Khách sỉ'], ['KHLE', 'Khách lẻ'], ['NCCTP', 'Nhà cung cấp thực phẩm'], ['NCCDV', 'Nhà cung cấp dịch vụ']]) },
  { k: 'ldt', ten: 'Loại đối tượng khách', nhom: 'Đối tượng', tinh: true, ds: bang([['DN', 'Doanh nghiệp'], ['CN', 'Cá nhân'], ['NN', 'Khách nước ngoài']]) },
  { k: 'cv', ten: 'Công việc', nhom: 'Chi phí, công việc', tinh: true, ds: () => DS_CONG_VIEC_17.map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'ncv', ten: 'Nhóm công việc', nhom: 'Chi phí, công việc', tinh: true, ds: bang([['DA', 'Dự án'], ['SC', 'Sửa chữa'], ['KM', 'Khuyến mãi']]) },
  { k: 'mcp', ten: 'Mục chi phí', nhom: 'Chi phí, công việc', tinh: true, ds: bang([['CP-QC', 'Quảng cáo'], ['CP-DN', 'Điện nước'], ['CP-LUONG', 'Lương nhân viên'], ['CP-THUE', 'Thuê mặt bằng'], ['CP-VC', 'Vận chuyển']]) },
  { k: 'nmcp', ten: 'Nhóm mục chi phí', nhom: 'Chi phí, công việc', tinh: true, ds: bang([['NCP-BH', 'Chi phí bán hàng'], ['NCP-QL', 'Chi phí quản lý'], ['NCP-SX', 'Chi phí sản xuất']]) },
  { k: 'dv', ten: 'Đơn vị, cửa hàng', nhom: 'Chi phí, công việc', tinh: true, ds: bang([['CH-LELOI', 'Cửa hàng Lê Lợi'], ['CH-NGUYENHUE', 'Cửa hàng Nguyễn Huệ'], ['CH-THAODIEN', 'Cửa hàng Thảo Điền'], ['VP', 'Văn phòng']]) },
  { k: 'hh', ten: 'Hàng hoá', nhom: 'Hàng hoá, kho', tinh: true, ds: () => DS_HANG_HOA_12.map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'nhh', ten: 'Nhóm hàng', nhom: 'Hàng hoá, kho', tinh: true, ds: bang([['DU', 'Đồ uống'], ['TP', 'Thực phẩm tươi'], ['KHO', 'Hàng khô']]) },
  { k: 'sp', ten: 'Sản phẩm', nhom: 'Hàng hoá, kho', tinh: true, ds: bang([['SP01', 'Phở bò'], ['SP02', 'Cơm gà'], ['SP03', 'Trà đào']]) },
  { k: 'kho', ten: 'Kho', nhom: 'Hàng hoá, kho', tinh: true, ds: bang([['K01', 'Kho tổng'], ['K02', 'Kho bếp Lê Lợi'], ['K03', 'Kho bar']]) },
  { k: 'quy', ten: 'Quỹ', nhom: 'Tiền', tinh: true, ds: () => DS_QUY_TIEN_112.filter(x => x.loai === 'Tiền mặt').map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'nh', ten: 'TK ngân hàng', nhom: 'Tiền', tinh: true, ds: () => DS_QUY_TIEN_112.filter(x => x.loai === 'Ngân hàng').map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'nt', ten: 'Ngoại tệ', nhom: 'Tiền', tinh: true, ds: () => DS_TIEN_TE.map(x => ({ ma: x.ma, ten: x.ten })) },
  { k: 'kmdt', ten: 'Khoản mục doanh thu', nhom: 'Tiền', tinh: true, ds: bang([['DT-AN', 'Doanh thu ăn uống'], ['DT-GIAO', 'Doanh thu giao hàng'], ['DT-KHAC', 'Doanh thu khác']]) },
  { k: 'thue', ten: 'Loại thuế', nhom: 'Thuế, tài sản', tinh: true, ds: bang([['T10', 'Thuế GTGT 10%'], ['T8', 'Thuế GTGT 8%'], ['T5', 'Thuế GTGT 5%'], ['T0', 'Thuế GTGT 0%'], ['KCT', 'Không chịu thuế']]) },
  { k: 'lts', ten: 'Loại tài sản', nhom: 'Thuế, tài sản', tinh: true, ds: bang([['TSHH', 'Tài sản cố định hữu hình'], ['TSVH', 'Tài sản cố định vô hình'], ['CCDC', 'Công cụ dụng cụ']]) },
  { k: 'nv', ten: 'Nguồn vốn', nhom: 'Thuế, tài sản', tinh: true, ds: bang([['NVCSH', 'Vốn chủ sở hữu'], ['NVVAY', 'Vốn vay']]) },
  { k: 'ld', ten: 'Lý do nghiệp vụ', nhom: 'Thuế, tài sản', tinh: true, ds: () => LY_DO.filter(x => x.ma.startsWith('THU') || x.ma.startsWith('CHI')).map(x => ({ ma: x.ma, ten: x.ten })) },
]

const haChuDau = (s: string) => (/^\p{Lu}{2}/u.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1))
/** Nhãn cột lọc ở ô Field nhóm: 'Mã lý do nghiệp vụ' */
export const nhanFieldNhom = (c: CotLoc) => `Mã ${haChuDau(c.ten)}`
/** Nhãn cột lọc ở ô Bảng nhóm: 'Danh mục lý do nghiệp vụ' */
export const nhanBangNhom = (c: CotLoc) => `Danh mục ${haChuDau(c.ten)}`

export interface NguonLuaChon {
  key: string
  nhan: string
  nhom: 'Phát sinh' | 'Số dư' | 'Số dư theo đối tượng' | 'Khác'
  nguon: Nguon
}

export const NGUON_LUA_CHON: NguonLuaChon[] = [
  { key: 'phatSinh:co:trongKy', nhan: 'PS Có trong kỳ', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' } },
  { key: 'phatSinh:no:trongKy', nhan: 'PS Nợ trong kỳ', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' } },
  { key: 'phatSinh:co:luyKe', nhan: 'PS Có đến cuối kỳ', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'luyKe' } },
  { key: 'phatSinh:no:luyKe', nhan: 'PS Nợ đến cuối kỳ', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'luyKe' } },
  { key: 'phatSinh:co:kyTruoc', nhan: 'PS Có kỳ trước', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'kyTruoc' } },
  { key: 'phatSinh:no:kyTruoc', nhan: 'PS Nợ kỳ trước', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'kyTruoc' } },
  { key: 'phatSinh:co:cungKyNamTruoc', nhan: 'PS Có cùng kỳ năm trước', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'cungKyNamTruoc' } },
  { key: 'phatSinh:no:cungKyNamTruoc', nhan: 'PS Nợ cùng kỳ năm trước', nhom: 'Phát sinh', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'cungKyNamTruoc' } },
  { key: 'soDu:no:cuoiKy', nhan: 'Dư Nợ cuối kỳ', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'no', moc: 'cuoiKy' } },
  { key: 'soDu:co:cuoiKy', nhan: 'Dư Có cuối kỳ', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'co', moc: 'cuoiKy' } },
  { key: 'soDu:no:dauKy', nhan: 'Dư Nợ đầu kỳ', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'no', moc: 'dauKy' } },
  { key: 'soDu:co:dauKy', nhan: 'Dư Có đầu kỳ', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'co', moc: 'dauKy' } },
  { key: 'soDu:no:dauKyTruoc', nhan: 'Dư Nợ đầu kỳ trước', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'no', moc: 'dauKyTruoc' } },
  { key: 'soDu:co:dauKyTruoc', nhan: 'Dư Có đầu kỳ trước', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'co', moc: 'dauKyTruoc' } },
  { key: 'soDu:no:cuoiKyTruoc', nhan: 'Dư Nợ cuối kỳ trước', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'no', moc: 'cuoiKyTruoc' } },
  { key: 'soDu:co:cuoiKyTruoc', nhan: 'Dư Có cuối kỳ trước', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'co', moc: 'cuoiKyTruoc' } },
  { key: 'soDu:no:dauNam', nhan: 'Dư Nợ đầu năm', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'no', moc: 'dauNam' } },
  { key: 'soDu:co:dauNam', nhan: 'Dư Có đầu năm', nhom: 'Số dư', nguon: { loai: 'soDu', ben: 'co', moc: 'dauNam' } },
  { key: 'soDuDoiTuong:no:cuoiKy', nhan: 'Dư Nợ đối tượng cuối kỳ', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'no', moc: 'cuoiKy' } },
  { key: 'soDuDoiTuong:co:cuoiKy', nhan: 'Dư Có đối tượng cuối kỳ', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'co', moc: 'cuoiKy' } },
  { key: 'soDuDoiTuong:no:dauNam', nhan: 'Dư Nợ đối tượng đầu năm', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'no', moc: 'dauNam' } },
  { key: 'soDuDoiTuong:co:dauNam', nhan: 'Dư Có đối tượng đầu năm', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'co', moc: 'dauNam' } },
  { key: 'soDuDoiTuong:no:dauKy', nhan: 'Dư Nợ đối tượng đầu kỳ', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'no', moc: 'dauKy' } },
  { key: 'soDuDoiTuong:co:dauKy', nhan: 'Dư Có đối tượng đầu kỳ', nhom: 'Số dư theo đối tượng', nguon: { loai: 'soDuDoiTuong', ben: 'co', moc: 'dauKy' } },
  { key: 'giaTri', nhan: 'Giá trị gõ vào', nhom: 'Khác', nguon: { loai: 'giaTri' } },
]

export function khoaNguon(n: Nguon): string {
  if (n.loai === 'giaTri') return 'giaTri'
  return n.loai === 'phatSinh' ? `${n.loai}:${n.ben}:${n.khoang}` : `${n.loai}:${n.ben}:${n.moc}`
}
