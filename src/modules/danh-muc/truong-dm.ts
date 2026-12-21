// Khai báo trường thông tin panel Thêm / Sửa cho các danh mục (T70)
// Lấy theo bảng DM_ tương ứng trong CSDL kế toán iPOS (schema-dm.md)
import { DON_VI_TINH, TEN_DVT, TEN_NHOM_HANG, TEN_NHOM_DOI_TUONG, TEN_NHOM_MUC_CP, TEN_NHOM_CONG_VIEC, TEN_NHOM_KHO, TEN_MUC_CHI_PHI, TEN_CONG_VIEC_17, NHOM_HANG, TEN_THUONG_HIEU, DS_THUONG_HIEU,
  DS_HANG_HOA_12, dienGiaiQd, maDvt, maHang, maKho, DS_CHUNG_TU_TIEN, DS_MUC_CHI_PHI_16, DS_CONG_VIEC_17, DS_QUY_TIEN_112 } from './data'
import { CUA_HANG, DS_DUNG_CHO, KHACH, KHO, NCC, NHAN_VIEN, NHOM_LY_DO, dsNhomChoLyDo, dsDungCho, dungCho, nhomMacDinh } from '../../data/mock'
import { DS_CUA_HANG_POS, dsKhoCuaHang } from './tham-chieu-kho'
import { NGANH_NGHE_CON, timNganhNghe } from './nganh-nghe'
import { DN_AN_UONG, NGANH_NGHE_DN, nhanTyLe, timNganhNgheDn } from './nganh-nghe-dn'
import { cauHinhGiamVat, type CauHinhGiamVat } from '../ban-hang/giam-thue'
import { dauThap } from '../../ui/format'
import { DS_GT_THUE_SUAT, nhanThueSuat } from './thue-suat'
import { KhoiQuyDoi } from './QuyDoiDvt'
import { KhoiPtttQuy } from './QuyPttt'
import { chiaTheoForm, loiChiaSoDu } from './ChiaSoDuQuy'

import { createElement, type ReactNode } from 'react'
import type { Col, Row } from '../types'
import type { Goi } from '../../app/plan'
import type { CheDo } from '../../app/che-do'
import type { AnhHuongThongBao } from '../../ui/ThongBao'

export type KieuTruong = 'chu' | 'so' | 'tien' | 'chon' | 'chonNhieu' | 'chonTim' | 'tich' | 'ngay' | 'khoangNgay' | 'nhieuDong' | 'chonHaiCot'   // chonNhieu: chọn nhiều, lưu dạng "A, B", chọn đủ lưu "Tất cả" (T144); chonTim: chọn một có ô tìm, dòng hiện tên và mã (T151); khoangNgay: lưu "dd/mm/yyyy - dd/mm/yyyy" (T154); chonHaiCot: chọn nhiều hai cột (T751)

/** Đơn vị tính hiện mã và tên trong ô chọn, vd "KG - kg"; giá trị lưu vẫn là tên (T144) */
const nhanDvt = (ten: string) => { const d = DON_VI_TINH.find(x => x[1] === ten); return d ? `${d[0]} - ${d[1]}` : ten }

/** Mã nhà cung cấp, thương hiệu, cửa hàng theo tên cho dòng "Mã: X" của ô chọn (T154) */
const maNcc = (ten: string) => NCC.find(n => n.ten === ten)?.ma ?? ''
const maThuongHieu = (ten: string) => DS_THUONG_HIEU.find(t => t.ten === ten)?.ma ?? ''
const maCuaHang = (ten: string) => CUA_HANG.find(c => c.ten === ten)?.id.toUpperCase() ?? ''
const TEN_HANG = DS_HANG_HOA_12.map(h => h.ten)

/** T181: danh sách mã và nhãn hiển thị "<mã> - <tên>" cho phương thức thanh toán */
const MA_DOI_TUONG = [...KHACH.map(k => k.ma), ...NCC.map(n => n.ma), ...NHAN_VIEN.map(nv => nv.ma)]
const nhanDoiTuong = (ma: string) => {
  const d = [...KHACH, ...NCC, ...NHAN_VIEN].find(x => x.ma === ma || `${x.ma} - ${x.ten}` === ma)
  return d ? `${d.ma} - ${d.ten}` : ma
}
const MA_CONG_VIEC_17 = DS_CONG_VIEC_17.map(c => c.ma)
const nhanCongViec = (ma: string) => {
  const c = DS_CONG_VIEC_17.find(x => x.ma === ma || `${x.ma} - ${x.ten}` === ma)
  return c ? `${c.ma} - ${c.ten}` : ma
}
const MA_MUC_CHI_PHI = DS_MUC_CHI_PHI_16.map(m => m.ma)
const nhanMucCp = (ma: string) => {
  const m = DS_MUC_CHI_PHI_16.find(x => x.ma === ma || `${x.ma} - ${x.ten}` === ma)
  return m ? `${m.ma} - ${m.ten}` : ma
}
const MA_QUY_TIEN_112 = DS_QUY_TIEN_112.map(q => q.ma)
const nhanQuyTien = (ma: string) => {
  const q = DS_QUY_TIEN_112.find(x => x.ma === ma || `${x.ma} - ${x.ten}` === ma)
  return q ? `${q.ma} - ${q.ten}` : ma
}

/** Ngành nghề con trong ô chọn: lưu mã, hiện tên (T151) */
const MA_NGANH_NGHE = NGANH_NGHE_CON.map(n => n.ma)
const tenNganhNghe = (ma: string) => NGANH_NGHE_CON.find(n => n.ma === ma)?.ten.replace(/\s*\n\s*/g, ' ') ?? ma
/** Dòng phụ trong ô chọn ngành nghề: mã và 2 tỷ lệ thuế */
const phuNganhNghe = (ma: string) => {
  const n = timNganhNghe(ma)
  return n ? `Mã: ${ma} · Thuế GTGT: ${nhanTyLe(n.gtgt, dauThap())} · Thuế TNCN: ${nhanTyLe(n.tncn, dauThap())}` : `Mã: ${ma}`
}
const phuNganhDn = (ma: string) => {
  const n = timNganhNgheDn(ma)
  return n ? `Mã: ${ma} · Thuế GTGT: ${nhanTyLe(n.gtgt, dauThap())} · Thuế TNDN: ${nhanTyLe(n.tndn, dauThap())}` : `Mã: ${ma}`
}
/** Tỷ lệ % kiểu Việt trong ô nhập: 1,5 */
const soPhay = (n: number) => String(n).replace('.', ',')
/** Chọn ngành nghề con thì tự điền nhóm ngành nghề và 2 tỷ lệ mẫu; tỷ lệ vẫn sửa được (T151) */
export const dienNganhNghe = (ma: string) => {
  const n = timNganhNghe(ma)
  return { nhomNganh: n?.tenNhom ?? '', thueGtgt: n ? soPhay(n.gtgt) : '', thueTn: n ? soPhay(n.tncn) : '' }
}
/** Doanh nghiệp TT58 dùng danh sách ngành nghề riêng, lưu ở ô riêng để không lẫn với hộ kinh doanh (T720) */
const MA_NGANH_DN = NGANH_NGHE_DN.map(n => n.ma)
const tenNganhDn = (ma: string) => NGANH_NGHE_DN.find(n => n.ma === ma)?.ten ?? ma
export const dienNganhDn = (ma: string) => {
  const n = timNganhNgheDn(ma)
  return { nhomNganhDn: n?.tenNhom ?? '', thueGtgtDn: n && n.gtgt !== null ? soPhay(n.gtgt) : '', thueTndn: n ? soPhay(n.tndn) : '' }
}
/** Gói Standard: ngành nghề của hàng hoá theo nhóm hàng hoá, chỉ xem (ui/generic/theoNhom.ts) */
const theoNhomHang = (_v: unknown, s?: { goi?: string }) => s?.goi === 'S'
/** Ô tích đang bật: 1, true, '1' (T473) */
const laTich = (x: unknown) => x === 1 || x === true || x === '1'
/** Ô Theo dõi tồn kho đang tích: chưa đặt cũng hiểu là tích, như ô tích của form */
const coTonKho = (v: Record<string, any>) => v.tonKho !== 0 && v.tonKho !== false && v.tonKho !== '0'

/** 5 loại hàng hoá theo iPOS Inventory; gói Pro có thêm Bán thành phẩm (T144) */
export const LOAI_HANG = ['Nguyên vật liệu', 'Thành phẩm', 'Hàng bán thẳng', 'Khác (Công cụ dụng cụ)', 'Ghi chú']
export const LOAI_HANG_PRO = ['Nguyên vật liệu', 'Thành phẩm', 'Hàng bán thẳng', 'Bán thành phẩm', 'Công cụ dụng cụ', 'Khác', 'Ghi chú']
/** Gói Pro: loại hàng mặc định không theo dõi tồn kho; các loại còn lại theo dõi. Đổi loại thì ô Theo dõi tồn kho đổi theo, sau đó vẫn tự sửa được */
const LOAI_KHONG_TON_PRO = ['Thành phẩm', 'Khác', 'Ghi chú']

/** Phiên làm việc rút gọn truyền vào ô: gói, chế độ, đơn vị, cờ Tài khoản hàng hoá theo nhóm hàng hoá */
export interface NguCanh { goi: Goi; cheDo: CheDo; donVi?: string; tkTheoNhom?: Record<string, boolean> }
/** Gói Pro: tài khoản của hàng hoá kế thừa từ nhóm, chỉ đọc; chưa đặt là bật. Bỏ tích ở Cấu hình kế toán thì sửa được ở hàng hoá */
export const tkTheoNhom = (s?: NguCanh) => s?.goi === 'PR' && s.tkTheoNhom?.[s.donVi ?? ''] !== false
const chiDocTk = (_v: Record<string, any>, s?: NguCanh) => tkTheoNhom(s)

/** Dùng cho có tính chi phí trong kỳ: Chi tiền hoặc các nghiệp vụ bán */
const tinhCpDung = (d: unknown) => dungCho(d, 'Chi tiền') || dungCho(d, 'Xuất bán') || dungCho(d, 'Hoá đơn bán hàng') || dungCho(d, 'Bán hàng nội bộ')
const dsMd = (x: unknown): string[] => (x ? dsDungCho(x) : [])

export interface TruongDM {
  k: string
  nhan: string
  kieu: KieuTruong
  batBuoc?: boolean
  caHang?: boolean
  lop?: string                                 // class thêm cho khung ô trong form, để CSS căn riêng (vd ô tích ngang nhãn ô bên cạnh)
  chiem?: number                               // số phần lưới ô chiếm trong khối chia 3 phần (ba: true)
  traMst?: boolean                             // ô Mã số thuế có kính lúp tra cứu: điền Tên, Địa chỉ, hiện Trạng thái MST
  oVuong?: boolean                           // kiểu tich vẽ ô vuông thay cho nút bật tắt (T751)
  ds?: string[]
  dsTheoForm?: (v: Record<string, any>) => string[]   // danh sách chọn đổi theo giá trị các ô khác của form (vd nhóm lý do theo Dùng cho, Là chi phí)
  dsGoi?: Partial<Record<Goi, string[]>>       // danh sách chọn riêng theo gói, thay cho ds (T605)
  cot?: string
  hien?: (v: Record<string, any>) => boolean   // chỉ hiện ô khi điều kiện đúng theo giá trị form
  goi?: Goi[]                                  // chỉ hiện ô ở các gói này (T144)
  cheDo?: CheDo[]                              // chỉ hiện ô ở các chế độ/thông tư này (T147)
  pp?: PpThue                                  // chỉ hiện ô khi thuế đó tính theo tỷ lệ % trên doanh thu (TT58, T720)
  nhanDs?: (v: string) => string               // nhãn hiện trong ô chọn khác giá trị lưu, vd đơn vị tính hiện mã và tên (T144)
  giuChon?: (v: Record<string, any>) => string[]   // ô chonNhieu: các mục luôn giữ tích, không bỏ được (vd Dùng cho mặc định của lý do FABi)
  chiDoc?: boolean | ((v: Record<string, any>, s?: NguCanh) => boolean)   // ô tự sinh, không sửa được; hàm: chỉ đọc theo giá trị form, vd khi sửa thẻ có sẵn (T165)
  chuThich?: string | null | ((v: Record<string, any>, s?: NguCanh) => string | null)   // dòng chú thích nhỏ dưới ô
  goiY?: string                                // chữ mờ khi ô chọn nhiều để trống (T151)
  phuDs?: (v: string) => string                // dòng phụ của mục trong ô chọn có tìm, thay dòng "Mã: X"
  maDs?: (v: string) => string                 // mã của mục trong ô chọn nhiều, ô chọn có tìm: dòng hiện "Mã: X", ô hiện "Tên (MÃ)" (T154)
  chiTen?: boolean                             // ô chọn có tìm đã chọn chỉ hiện tên, không kèm mã, vd đơn vị tính ở quy đổi ĐVT
  // Ô ngày khi thêm mới so với ngày đầu năm của đơn vị: 'tu' phải từ ngày đầu năm trở đi, 'truoc' phải trước ngày đầu năm (khai số dư)
  dauNam?: (v: Record<string, any>) => 'tu' | 'truoc' | undefined
}

/** Ô, cột thuế theo tỷ lệ % trên doanh thu của doanh nghiệp TT58 (T720): GTGT khấu trừ thì ẩn ô GTGT,
 *  TNDN trên thu nhập tính thuế thì ẩn ô TNDN.
 *  nganhDn: ô ngành nghề, chỉ ẩn khi vừa GTGT khấu trừ vừa TNDN trên thu nhập tính thuế.
 *  gtgtKt: ô thuế suất GTGT người dùng tự chọn, chỉ hiện khi GTGT khấu trừ */
export type PpThue = 'gtgt' | 'gtgtKt' | 'tndn' | 'giamVat' | 'giamVatDn' | 'nganhDn'
/** giamVat: ô chỉ hiện khi Cấu hình kế toán bật giảm thuế GTGT theo nghị quyết (T754); giamVatDn: thêm điều kiện GTGT theo % doanh thu */
export function hopPp(pp: PpThue | undefined, s: { ppGtgt?: string; ppTndn?: string; donVi?: string; goi?: string; giamVat?: Record<string, CauHinhGiamVat> }): boolean {
  const kt = s.ppGtgt === 'khauTru', ln = s.ppTndn === 'thuNhap'
  if (pp === 'giamVat' || pp === 'giamVatDn') return cauHinhGiamVat({ donVi: s.donVi ?? '', goi: s.goi, giamVat: s.giamVat }).bat && (pp === 'giamVat' || !kt)
  return !pp || (pp === 'gtgt' ? !kt : pp === 'gtgtKt' ? kt : pp === 'nganhDn' ? !(kt && ln) : !ln)
}

export interface KhoiDM {
  ten: string
  goi?: Goi[]   // chỉ hiện khối ở các gói này (T144)
  cheDo?: CheDo[]   // chỉ hiện khối ở các chế độ/thông tư này (T147)
  pp?: PpThue   // chỉ hiện khối khi thuế tính theo tỷ lệ % (T720)
  ba?: boolean   // khối luôn chia 3 phần đều, ô chiếm 1 phần hoặc chiem phần
  truong: TruongDM[]
  // khối dạng lưới tự tính từ giá trị form; doi ghi giá trị khi gõ trong lưới; goi: gói đang dùng (T159)
  bang?: (v: Record<string, any>, doi: (k: string, val: unknown) => void, goi: Goi, xem: boolean) => { cols: Col[]; rows: Row[]; sum?: Row; rowCls?: (r: Row) => string; chan?: ReactNode; trong: string }
  ve?: (v: Record<string, any>, doi: (k: string, val: unknown) => void, xem: boolean) => ReactNode   // khối vẽ riêng (vd Thông tin mua: ô nhập, hoặc chỉ xem khi lấy từ phiếu gốc); xem: form đang ở chế độ xem (T284)
  anDau?: boolean    // không vẽ thanh tiêu đề khối, khối luôn mở, nhường chỗ cho lưới bên dưới (T165)
  congTac?: string   // khoá ô tích hiện thành công tắc ở đầu khối, vd '_tt' trạng thái (T154)
  dongMacDinh?: boolean // khối đóng sẵn khi mở form, người dùng bấm tiêu đề để mở
  khongGap?: boolean // khối luôn mở, không có nút gập ở đầu khối
  chiKhiXem?: boolean // khối chỉ hiện khi mở dòng có sẵn, ẩn khi thêm mới, vd Thông tin hệ thống
  chonDau?: { k: string; ds: string[] }   // nhóm nút chọn tròn ngay cạnh tên khối, vd Tổ chức / Cá nhân của đối tượng (T471)
}

export interface CauHinhDM {
  khoi: KhoiDM[]
  ten?: string                                       // tên trên đầu panel: "Thêm <ten>", "Sửa <ten>"
  moTa?: string                                      // dòng phụ dưới tên khi thêm mới
  anPhuDe?: boolean                                  // không hiện dòng phụ (mã, tên) dưới tên panel
  anPhuDeMoi?: boolean                               // không hiện dòng phụ dưới tên panel khi thêm mới
  soQuocTe?: boolean                                 // ô số, ô tiền gõ có ngăn nghìn ngay khi gõ, lưu dạng chuẩn; hiện kiểu Việt Nam 1.234.567,89 (T284)
  toanMan?: { icon: string }                         // mở toàn màn hình như form chứng từ, khối lưới thành tab cạnh tab Lịch sử
  haiCot?: boolean                                   // lưới ô nhập luôn 2 cột như form iFaster (T154)
  chiSua?: string[]                                  // mở dòng có sẵn chỉ sửa được các ô này, ô khác khoá (T334)
  chiSuaKhi?: (v: Record<string, any>) => boolean    // chiSua chỉ áp cho dòng thoả điều kiện, vd lý do nguồn FABi (T708); thiếu thì áp mọi dòng có sẵn
  // Nhiều kiểu thêm mới trên cùng màn, mỗi kiểu một nút; kiểu lưu ở form._kieu, mở thẳng bằng ?moi=<k>
  // Menu Tiện ích ở chân form toàn màn khi xem (T297): xoá dòng, sao chép thành dòng mới; hàm trả false thì ẩn mục
  tienIch?: { xoa?: (v: Record<string, any>) => boolean; chanXoa?: (v: Record<string, any>) => string | null; saoChep?: (v: Record<string, any>) => Record<string, any> | null }
  bien?: { k: string; ten: string; nut: string; icon?: string; goi?: Goi[]; menu?: string }[]   // goi: chỉ hiện ở các gói này; menu: nhãn ở menu Thêm theo loại, thiếu thì lấy ten (T284)
  moi?: (rows: Row[], ctx: { kieu?: string; ngayDauNam: string }) => Record<string, any>   // giá trị sẵn khi thêm mới theo kiểu thêm mới, ngày đầu năm của đơn vị
  doi?: (k: string, v: Record<string, any>, rows: Row[], s?: NguCanh) => Record<string, any>   // ô tự tính khi ô k đổi
  goiHoiDoi?: Goi[]   // chỉ hỏi hoiDoi ở các gói này (T144: nhóm hàng hoá gói Free, Standard không có ngầm định)
  hoiDoi?: (k: string, v: Record<string, any>, rows: Row[], s?: NguCanh) => ({ tieuDe: string; hoi: string; sua: Record<string, any>; dien?: Record<string, any> } & HoiThem) | null   // hỏi khi đổi ô (T136)
  anThemTiep?: (v: Record<string, any>) => boolean   // true: ẩn nút Lưu và thêm (chỉ còn Lưu)
  loi?: (v: Record<string, any>, ctx?: { cheDo: CheDo; goi: Goi }) => string | null   // lỗi chặn lưu, báo bằng thông báo
  kiemLuu?: (v: Record<string, any>) => ({ tieuDe: string; hoi: string; sua: Record<string, any> } & HoiThem) | null   // lỗi cần hỏi trước khi lưu; đồng ý thì áp sua rồi lưu
}

/** Phần hiện thêm trên hộp ThongBao khi hỏi (T889): loại, ô ảnh hưởng, bảng cũ/mới, tên nút */
export type HoiThem = { loai?: 'canhBao' | 'hoi'; nhan?: string; anhHuong?: AnhHuongThongBao[]; bang?: { cot: string[]; dong: string[][] }; nut?: string; nutPhu?: string }

export const TRUONG_DM: Record<string, CauHinhDM> = {
  // 1.2 Hàng hoá (DM_ITEM, DM_ITEM_CLASS)
  '1.2': {
    khoi: [
      {
        ten: 'Thông tin chung',
        ba: true,
        truong: [
          { k: 'ma', nhan: 'Mã hàng hoá', kieu: 'chu', batBuoc: true, cot: 'ITEM_ID' },
          { k: 'ten', nhan: 'Tên hàng hoá', kieu: 'chu', batBuoc: true, chiem: 2, cot: 'ITEM_NAME' },
          { k: 'nhom', nhan: 'Nhóm hàng hoá', kieu: 'chon', ds: TEN_NHOM_HANG, goi: ['S', 'PL'], cot: 'ITEM_CLASS_ID' },
          { k: 'nhom', nhan: 'Nhóm hàng hoá', kieu: 'chon', ds: TEN_NHOM_HANG, batBuoc: true, goi: ['PR'], cot: 'ITEM_CLASS_ID' },   // gói Pro bắt buộc chọn nhóm
          // loại hàng hoá theo iPOS Inventory; Bán thành phẩm chỉ gói Pro (PhuongXT 11/10/2026, T144)
          { k: 'loai', nhan: 'Loại hàng hoá', kieu: 'chon', ds: LOAI_HANG, batBuoc: true, goi: ['S', 'PL'], cot: 'ITEM_TYPE_ID' },
          { k: 'loai', nhan: 'Loại hàng hoá', kieu: 'chon', ds: LOAI_HANG_PRO, batBuoc: true, goi: ['PR'], cot: 'ITEM_TYPE_ID' },
          { k: 'dvt', nhan: 'Đơn vị tính', kieu: 'chon', ds: TEN_DVT, nhanDs: nhanDvt, batBuoc: true, cot: 'UNIT_ID' },
          { k: 'barcode', nhan: 'Mã vạch', kieu: 'chu', goi: ['PR'], cot: 'BARCODE' },   // gói Plus bỏ (T719)
          { k: 'thuongHieu', nhan: 'Thương hiệu', kieu: 'chon', ds: TEN_THUONG_HIEU, chiDoc: (v, s) => s?.goi === 'S' },   // thương hiệu FABi (T151), gói Standard chỉ xem
          {
            k: 'tonKho',
            nhan: 'Theo dõi tồn kho',
            kieu: 'tich',
            caHang: false,   // nằm cùng dòng với Thương hiệu
            cot: 'IS_INVENTORY',
            chiDoc: (v, s) => s?.goi === 'S',
            chuThich: (v, s) => s?.goi === 'S' ? 'Gói Standard tự đặt theo loại hàng' : null,
          },   // tích thì nhập, xuất, tồn theo mặt hàng; gói Free cố định theo loại hàng (T380)
        ],
      },
      {
        ten: 'Giá và thuế',
        truong: [
          { k: 'giaMua', nhan: 'Giá mua', kieu: 'tien', goi: ['PR'], cot: 'PURCHASE_PRICE' },   // gói Plus bỏ (T719)
          { k: 'gia', nhan: 'Giá bán', kieu: 'tien', goi: ['PR'], cot: 'SALE_PRICE' },   // gói Plus bỏ (T719)
          { k: 'ts', nhan: 'Thuế suất GTGT (%)', kieu: 'chon', ds: DS_GT_THUE_SUAT, nhanDs: nhanThueSuat, cot: 'VAT_TAX_ID', cheDo: ['TT133', 'TT99'] },   // TT152, TT58 tính theo ngành nghề (T151)
        ],
      },
      {
        // Hộ kinh doanh nộp thuế theo tỷ lệ % trên doanh thu của ngành nghề (T151)
        ten: 'Thông tin thuế',
        cheDo: ['TT152'],
        truong: [
          { k: 'nganhNghe', nhan: 'Nhóm ngành nghề con', kieu: 'chonTim', batBuoc: true, chiDoc: theoNhomHang, caHang: true, ds: MA_NGANH_NGHE, nhanDs: tenNganhNghe, phuDs: phuNganhNghe },
          { k: 'nhomNganh', nhan: 'Nhóm ngành nghề', kieu: 'chu', chiDoc: true, caHang: true },
          // T154: 2 tỷ lệ chỉ đọc, tự điền theo ngành nghề con; chưa chọn ngành nghề thì trống
          { k: 'thueGtgt', nhan: 'Thuế GTGT (%)', kieu: 'so', chiDoc: true },
          { k: 'thueTn', nhan: 'Thuế TNCN (%)', kieu: 'so', chiDoc: true },
          { k: 'giamVat', nhan: 'Giảm thuế theo quy định', kieu: 'tich', oVuong: true, pp: 'giamVat', goi: ['PL', 'PR'] },   // không bắt buộc tích (T754); gói Standard ẩn (T1015)
        ],
      },
      {
        // Doanh nghiệp gói Standard, Plus (TT58): ngành nghề, tỷ lệ theo bảng TT58 riêng (T720, QD93)
        ten: 'Thông tin thuế',
        cheDo: ['TT58'],
        truong: [
          { k: 'nganhNgheDn', nhan: 'Ngành nghề', kieu: 'chonTim', batBuoc: true, chiDoc: theoNhomHang, caHang: true, ds: MA_NGANH_DN, nhanDs: tenNganhDn, phuDs: phuNganhDn, pp: 'nganhDn' },
          { k: 'nhomNganhDn', nhan: 'Nhóm ngành nghề', kieu: 'chu', chiDoc: true, caHang: true, pp: 'nganhDn' },
          { k: 'thueGtgtDn', nhan: 'Thuế GTGT (%)', kieu: 'so', chiDoc: true, pp: 'gtgt' },
          // GTGT khấu trừ: người dùng tự chọn thuế suất theo danh mục loại thuế
          { k: 'ts', nhan: 'Thuế suất GTGT (%)', kieu: 'chon', ds: DS_GT_THUE_SUAT, nhanDs: nhanThueSuat, cot: 'VAT_TAX_ID', pp: 'gtgtKt' },
          { k: 'thueTndn', nhan: 'Thuế TNDN (%)', kieu: 'so', chiDoc: true, pp: 'tndn' },
          { k: 'giamVat', nhan: 'Giảm thuế theo quy định', kieu: 'tich', oVuong: true, pp: 'giamVatDn', goi: ['PL', 'PR'] },   // T754; gói Standard ẩn (T1015)
        ],
      },
      {
        ten: 'Hạch toán',
        goi: ['PR'],   // gói Standard tạm bỏ (T144), gói Plus bỏ (T719)
        truong: [
          { k: 'tkKho', nhan: 'TK kho', kieu: 'chon', cot: 'ACCOUNT_ID_COST', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
          { k: 'tkDt', nhan: 'TK doanh thu', kieu: 'chon', cot: 'ACCOUNT_ID_INCOME', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
          { k: 'tkGv', nhan: 'TK giá vốn', kieu: 'chon', cot: 'ACCOUNT_ID_SALE_COST', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
          { k: 'tkTraLai', nhan: 'TK hàng bán trả lại', kieu: 'chon', cot: 'ACCOUNT_ID_RETURN', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
          { k: 'tkGiamGia', nhan: 'TK giảm giá', kieu: 'chon', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
          { k: 'tkChietKhau', nhan: 'TK chiết khấu', kieu: 'chon', cheDo: ['TT133', 'TT99'], chiDoc: chiDocTk },
        ],
      },
      {
        // Bảng quy đổi trong form; gói Free không có quy đổi ĐVT, như ô ĐVT phụ (T151)
        ten: 'Quy đổi đơn vị tính',
        goi: ['PL', 'PR'],
        truong: [],
        ve: (v, doi) => createElement(KhoiQuyDoi, { v, doi }),
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
    // Thêm mới hàng hoá ở mọi màn (danh mục, nút Thêm trong phiếu, điện thoại): ngành nghề mặc định Dịch vụ ăn uống 301-5 (T469)
    moi: () => ({ nganhNghe: '301-5', ...dienNganhNghe('301-5'), nganhNgheDn: DN_AN_UONG, ...dienNganhDn(DN_AN_UONG) }),
    doi: (k, v, rows, s) => {
      const boSung: Record<string, any> = {}
      if (s?.goi === 'S') {
        if (k === 'loai') {
          boSung.tonKho = v.loai === 'Thành phẩm' ? 0 : 1
        }
      }
      if (s?.goi === 'PR' && k === 'loai') boSung.tonKho = LOAI_KHONG_TON_PRO.includes(String(v.loai ?? '')) ? 0 : 1
      if (k === 'nganhNghe') return { ...boSung, ...dienNganhNghe(String(v.nganhNghe ?? '')) }
      if (k === 'nganhNgheDn') return { ...boSung, ...dienNganhDn(String(v.nganhNgheDn ?? '')) }
      // T151: TT152, TT58 chỉ đi với gói Free, Standard nên không qua hoiDoi (gói Plus, Pro). Chọn nhóm thì điền ngành nghề
      // của nhóm khi ô ngành nghề đang trống, đã có giá trị thì giữ nguyên. Ô ẩn ở TT133, TT99 nên điền ở mọi thông tư
      // T720: ngành nghề hộ kinh doanh và doanh nghiệp điền riêng từng ô
      const nhom = k === 'nhom' ? NHOM_HANG.find(n => n.ten === v.nhom) : undefined
      const nn = !v.nganhNghe ? nhom?.nganhNghe : undefined
      const nd = !v.nganhNgheDn ? nhom?.nganhNgheDn : undefined
      return { ...boSung, ...(nn ? { nganhNghe: nn, ...dienNganhNghe(nn) } : {}), ...(nd ? { nganhNgheDn: nd, ...dienNganhDn(nd) } : {}) }
    },
    goiHoiDoi: ['PR'],   // nhóm hàng hoá gói Standard, Plus không có ngầm định nên không hỏi áp (T144)
    hoiDoi: (k, v, _rows, s) => {
      if (k !== 'nhom') return null
      const nhomMoi = NHOM_HANG.find(n => n.ten === v.nhom)
      // Tài khoản theo nhóm: chọn nhóm là điền thẳng, không hỏi; bỏ chọn nhóm thì xoá tài khoản
      if (tkTheoNhom(s)) {
        const dien: Record<string, any> = {}
        for (const f of ['tkKho', 'tkDt', 'tkGv', 'tkTraLai', 'tkGiamGia', 'tkChietKhau'] as const) dien[f] = nhomMoi?.[f] ?? ''
        if (nhomMoi && (v.ts === undefined || v.ts === null || v.ts === '')) dien.ts = nhomMoi.ts
        return { tieuDe: '', hoi: '', sua: {}, dien }
      }
      if (!nhomMoi) return null

      const O_NGAM_DINH: (keyof typeof nhomMoi)[] = [
        'tkKho', 'tkDt', 'tkGv', 'tkTraLai', 'tkGiamGia', 'tkChietKhau', 'ts',   // nhóm không còn loại hàng, tồn kho, kho, mục chi phí, phương pháp giá vốn
      ]
      const TEN_O: Record<string, string> = {
        tkKho: 'TK kho',
        tkDt: 'TK doanh thu',
        tkGv: 'TK giá vốn',
        tkTraLai: 'TK hàng bán trả lại',
        tkGiamGia: 'TK giảm giá',
        tkChietKhau: 'TK chiết khấu',
        ts: 'Thuế suất GTGT',
      }

      const dien: Record<string, any> = {}
      const sua: Record<string, any> = {}
      const tenDoi: string[] = []
      const bang: string[][] = []   // Ô | Đang là | Đổi thành trên hộp hỏi (T889)

      for (const f of O_NGAM_DINH) {
        const valNhom = nhomMoi[f]
        if (valNhom === undefined) continue
        const valForm = v[f]
        const laRong = valForm === undefined || valForm === null || valForm === ''

        if (laRong) {
          dien[f] = valNhom
        } else {
          const khac = String(valForm) !== String(valNhom)
          if (khac) {
            sua[f] = valNhom
            tenDoi.push(TEN_O[f] ?? f)
            bang.push([TEN_O[f] ?? f, String(valForm), String(valNhom)])
          }
        }
      }

      if (Object.keys(sua).length === 0) {
        return { tieuDe: '', hoi: '', sua: {}, dien }
      }

      return {
        tieuDe: `Áp thông tin của nhóm ${v.nhom}?`,
        hoi: `Các ô sẽ đổi: ${tenDoi.join(', ')}`,
        sua,
        dien,
        bang: { cot: ['Ô', 'Đang là', 'Đổi thành'], dong: bang },
        nut: `Áp ${bang.length} ô theo nhóm`,
        nutPhu: 'Giữ như cũ',
      }
    },
  },

  // 1.3 Đơn vị tính (DM_UNIT)
  '1.3': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã đơn vị tính', kieu: 'chu', batBuoc: true, cot: 'UNIT_ID' },
          { k: 'ten', nhan: 'Tên đơn vị tính', kieu: 'chu', batBuoc: true, cot: 'UNIT_NAME' },
          { k: 'mota', nhan: 'Mô tả / Diễn giải', kieu: 'chu', caHang: true, cot: 'DESCRIPTION' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.4 Quy đổi ĐVT (chưa có bảng DM_ trong schema, chờ đối chiếu). Form theo iFaster: 1 Từ ĐVT = tỷ lệ Đến ĐVT (T154); trạng thái ở khối dưới như các danh mục khác
  '1.4': {
    haiCot: true,
    soQuocTe: true,   // tỷ lệ quy đổi hiện, gõ theo tiêu chuẩn định dạng số của đơn vị
    anPhuDe: true,
    khoi: [
      {
        ten: 'Thông tin chung',
        khongGap: true,
        truong: [
          { k: 'tu', nhan: 'Từ đơn vị tính', kieu: 'chonTim', batBuoc: true, ds: TEN_DVT, maDs: maDvt, chiTen: true },
          { k: 'den', nhan: 'Đến đơn vị tính', kieu: 'chonTim', batBuoc: true, ds: TEN_DVT, maDs: maDvt, chiTen: true },
          { k: 'tl', nhan: 'Tỷ lệ quy đổi', kieu: 'so', batBuoc: true },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', chiDoc: true },
          { k: 'hangAd', nhan: 'Hàng hoá áp dụng', kieu: 'chonNhieu', ds: TEN_HANG, maDs: maHang, caHang: true, goiY: 'Để trống nếu áp dụng cho mọi hàng hoá' },
          { k: 'moTa', nhan: 'Mô tả', kieu: 'nhieuDong' },
        ],
      },
      {
        ten: 'Trạng thái',
        khongGap: true,
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
    doi: (k, v) => k === 'tu' || k === 'den' || k === 'tl' ? { dienGiai: dienGiaiQd(v.tu, v.den, v.tl) } : {},
    loi: v => v.tu && v.tu === v.den ? 'Đến đơn vị tính phải khác từ đơn vị tính' : null,
  },

  // 1.5 Đối tượng (DM_PR_DETAIL)
  '1.5': {
    khoi: [
      {
        ten: 'Thông tin chung',
        // Tổ chức hay cá nhân là nút chọn cạnh tên khối (T471): MST/CCCD chủ hộ không bắt buộc (bỏ bắt buộc theo yêu cầu), cá nhân điền CCCD
        chonDau: { k: 'kieuDt', ds: ['Tổ chức', 'Cá nhân'] },
        truong: [
          { k: 'mst', nhan: 'MST/CCCD chủ hộ', kieu: 'chu', hien: v => v.kieuDt !== 'Cá nhân', cot: 'TAX_FILE_NUMBER', traMst: true },   // kính lúp tra MST: điền tên, địa chỉ, hiện trạng thái MST
          { k: 'cccd', nhan: 'CCCD', kieu: 'chu', hien: v => v.kieuDt === 'Cá nhân' },
          { k: 'ma', nhan: 'Mã đối tượng', kieu: 'chu', batBuoc: true, cot: 'PR_DETAIL_ID' },
          { k: 'ten', nhan: 'Tên đối tượng', kieu: 'chu', batBuoc: true, caHang: true, cot: 'PR_DETAIL_NAME' },
          { k: 'loai', nhan: 'Loại đối tượng', kieu: 'chon', ds: ['Khách hàng', 'Nhà cung cấp', 'Nhân viên', 'Phòng ban', 'Khác'], batBuoc: true, cot: 'PR_DETAIL_TYPE_ID' },   // gói Free mở lại Khách hàng (T501, bỏ T470)
          { k: 'nhom', nhan: 'Nhóm đối tượng', kieu: 'chon', ds: TEN_NHOM_DOI_TUONG, cot: 'PR_DETAIL_CLASS_ID' },
          { k: 'tkCn', nhan: 'TK công nợ', kieu: 'chon', cot: 'PR_ACCOUNT_ID', goi: ['PR'], cheDo: ['TT133', 'TT99'] },   // cùng hàng với Nhóm đối tượng; gói Standard, Plus ẩn (T180), TK chỉ dùng ở TT133, TT99 (T147)
        ],
      },
      {
        ten: 'Liên hệ',
        truong: [
          { k: 'diaChi', nhan: 'Địa chỉ', kieu: 'chu', caHang: true, cot: 'ADDRESS' },
          { k: 'tinhThanh', nhan: 'Tỉnh / Thành phố', kieu: 'chu', cot: 'PROVINCE_ID' },
          { k: 'dienThoai', nhan: 'Điện thoại', kieu: 'chu', cot: 'PHONE' },
          { k: 'email', nhan: 'Email', kieu: 'chu', cot: 'EMAIL' },
        ],
      },
      {
        ten: 'Ngân hàng',
        dongMacDinh: true,   // khai khi cần, người dùng tự mở
        truong: [
          { k: 'nganHang', nhan: 'Ngân hàng', kieu: 'chu', cot: 'BANK_NAME' },
          { k: 'chiNhanhNh', nhan: 'Chi nhánh ngân hàng', kieu: 'chu', cot: 'BANK_BRANCH' },
          { k: 'soTkNh', nhan: 'Số tài khoản ngân hàng', kieu: 'chu', cot: 'BANK_ACCOUNT' },
          { k: 'chuTk', nhan: 'Chủ tài khoản', kieu: 'chu', cot: 'BANK_ACCOUNT_HOLDER' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
          { k: 'dongY', nhan: 'Đã đồng ý chia sẻ thông tin cá nhân', kieu: 'tich', batBuoc: true, caHang: true },
        ],
      },
    ],
    moi: () => ({ dongY: false, kieuDt: 'Tổ chức' }),
  },

  // 1.6 Mục chi phí (DM_EXPENSE)
  '1.6': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã mục chi phí', kieu: 'chu', batBuoc: true, cot: 'EXPENSE_ID' },
          { k: 'ten', nhan: 'Tên mục chi phí', kieu: 'chu', batBuoc: true, caHang: true, cot: 'EXPENSE_NAME' },
          { k: 'nhom', nhan: 'Nhóm chi phí', kieu: 'chon', ds: TEN_NHOM_MUC_CP, cot: 'EXPENSE_CLASS_ID' },
          { k: 'congViec', nhan: 'Công việc liên quan', kieu: 'chu', cot: 'JOB_ID' },
        ],
      },
      {
        ten: 'Hạch toán',
        cheDo: ['TT133', 'TT99'],
        truong: [
          { k: 'tk', nhan: 'TK chi phí ngầm định', kieu: 'chon', cot: 'DEFAULT_ACCOUNT_ID_EXPENSE' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.7 Công việc (DM_JOB): chỉ mã, tên, mô tả, trạng thái (T154)
  '1.7': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã công việc', kieu: 'chu', batBuoc: true, cot: 'JOB_ID' },
          { k: 'ten', nhan: 'Tên công việc', kieu: 'chu', batBuoc: true, caHang: true, cot: 'JOB_NAME' },
          { k: 'nhom', nhan: 'Nhóm công việc', kieu: 'chon', ds: TEN_NHOM_CONG_VIEC },
          { k: 'moTa', nhan: 'Mô tả', kieu: 'nhieuDong' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.8 Kho (DM_WAREHOUSE)
  '1.8': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã kho', kieu: 'chu', batBuoc: true, cot: 'WAREHOUSE_ID' },
          { k: 'ten', nhan: 'Tên kho', kieu: 'chu', batBuoc: true, caHang: true, cot: 'WAREHOUSE_NAME' },
          { k: 'cn', nhan: 'Cửa hàng trực thuộc', kieu: 'chon', ds: ['Lê Lợi', 'Nguyễn Trãi', 'Thảo Điền', 'Phan Xích Long', 'Văn phòng'], cot: 'ORGANIZATION_ID' },
          { k: 'loai', nhan: 'Nhóm kho', kieu: 'chon', ds: TEN_NHOM_KHO, cot: 'WAREHOUSE_CLASS_ID', goi: ['PL', 'PR'] },   // gói Standard không có nhóm kho (T143)
          { k: 'tk', nhan: 'Thủ kho', kieu: 'chu', cot: 'KEEPER' },
          { k: 'congViec', nhan: 'Công việc ngầm định', kieu: 'chon', ds: TEN_CONG_VIEC_17, goi: ['PR'] },   // chứng từ xuất, nhập từ kho nào thì dòng lấy công việc của kho đó
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // Cửa hàng (DM_ORGANIZATION)
  'cua-hang': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã cửa hàng', kieu: 'chu', batBuoc: true, cot: 'ORGANIZATION_ID' },
          { k: 'ten', nhan: 'Tên cửa hàng', kieu: 'chu', batBuoc: true, caHang: true, cot: 'ORGANIZATION_NAME' },
          { k: 'mst', nhan: 'Mã số thuế', kieu: 'chu', cot: 'TAX_FILE_NUMBER' },
          { k: 'kho', nhan: 'Kho trực thuộc', kieu: 'chu', caHang: true, cot: 'WAREHOUSE_LIST' },
        ],
      },
      {
        ten: 'Liên hệ',
        truong: [
          { k: 'diaChi', nhan: 'Địa chỉ', kieu: 'chu', caHang: true, cot: 'ADDRESS' },
          { k: 'quanHuyen', nhan: 'Quận / Huyện', kieu: 'chu', cot: 'DISTRICT' },
          { k: 'tinhThanh', nhan: 'Tỉnh / Thành phố', kieu: 'chu', cot: 'CITY' },
          { k: 'dienThoai', nhan: 'Điện thoại', kieu: 'chu', cot: 'PHONE' },
          { k: 'email', nhan: 'Email', kieu: 'chu', cot: 'EMAIL' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.9 Tiền tệ (DM_CURRENCY)
  '1.9': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã tiền tệ', kieu: 'chu', batBuoc: true, cot: 'CURRENCY_ID' },
          { k: 'ten', nhan: 'Tên tiền tệ', kieu: 'chu', batBuoc: true, cot: 'CURRENCY_NAME' },
          { k: 'kh', nhan: 'Ký hiệu', kieu: 'chu', cot: 'CURRENCY_SYMBOL' },
          { k: 'le', nhan: 'Số chữ số lẻ', kieu: 'so', cot: 'DECIMAL_PLACES' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.10 Tỷ giá (DM_EXCHANGE_RATE)
  '1.10': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ngay', nhan: 'Ngày áp dụng', kieu: 'ngay', batBuoc: true, cot: 'VALID_DATE' },
          { k: 'tt', nhan: 'Loại tiền tệ', kieu: 'chon', ds: ['USD', 'EUR', 'JPY', 'GBP'], batBuoc: true, cot: 'CURRENCY_ID' },
          { k: 'mua', nhan: 'Tỷ giá mua', kieu: 'tien', batBuoc: true, cot: 'BUY_RATE' },
          { k: 'ban', nhan: 'Tỷ giá bán', kieu: 'tien', batBuoc: true, cot: 'EXCHANGE_RATE' },
          { k: 'nguon', nhan: 'Nguồn tỷ giá', kieu: 'chu', caHang: true, cot: 'SOURCE' },
        ],
      },
    ],
  },

  // 1.11 Loại thuế (DM_VAT_TAX)
  '1.11': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã loại thuế', kieu: 'chu', batBuoc: true, cot: 'VAT_TAX_ID' },
          { k: 'ten', nhan: 'Tên loại thuế', kieu: 'chu', batBuoc: true, caHang: true, cot: 'VAT_TAX_NAME' },
          { k: 'ts', nhan: 'Thuế suất (%)', kieu: 'chu', cot: 'VAT_TAX_RATE' },
          { k: 'gc', nhan: 'Áp dụng cho', kieu: 'chu', caHang: true, cot: 'DESCRIPTION' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.12 Quỹ tiền (chưa có bảng DM_ trong schema, chờ đối chiếu)
  '1.12': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã quỹ', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên quỹ', kieu: 'chu', batBuoc: true },   // không chiếm cả hàng: 6 ô vừa 2 hàng, form gọn (T750)
          { k: 'loai', nhan: 'Loại quỹ', kieu: 'chon', ds: ['Tiền mặt', 'Ngân hàng'], batBuoc: true },
          { k: 'tkQuy', nhan: 'Tài khoản', kieu: 'chon' },   // tài khoản kế toán của quỹ, đứng trước số tài khoản ngân hàng
          { k: 'stk', nhan: 'Số tài khoản / Ngân hàng', kieu: 'chu', hien: v => v.loai !== 'Tiền mặt' },   // quỹ tiền mặt không có số tài khoản (T144)
          { k: 'cn', nhan: 'Cửa hàng áp dụng', kieu: 'chonNhieu', ds: CUA_HANG.map(c => c.ten), maDs: maCuaHang },   // một quỹ dùng cho nhiều cửa hàng (T144)
          { k: 'soDu', nhan: 'Số dư ban đầu', kieu: 'tien', goi: ['S', 'PL'] },   // gói Standard khai số dư quỹ ở đây, thay màn Số dư ban đầu (T245); gói Plus theo gói Standard (T719)
        ],
      },
      {
        // Map PTTT FABi về quỹ theo cửa hàng, cho đồng bộ phiếu thu, chi từ FABi (T264)
        ten: 'Phương thức thanh toán từ FABi',
        goi: ['PR'],
        truong: [],
        ve: (v, doi) => createElement(KhoiPtttQuy, { v, doi }),
      },
      {
        // Gói có số dư ban đầu: đầu mỗi nhóm cửa hàng thêm ô số dư, tổng tự chia đều, sửa tay được (T750)
        ten: 'Theo cửa hàng',
        goi: ['S', 'PL'],
        truong: [],
        ve: (v, doi, xem) => createElement(KhoiPtttQuy, { v, doi, xem, soDu: true }),
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
    loi: loiChiaSoDu,   // tổng chia cho cửa hàng phải khớp số dư ban đầu (T750)
    // Gõ tổng hoặc đổi cửa hàng áp dụng thì chia đều lại; gõ số từng cửa hàng thì tổng tự cộng lại (T750)
    doi: (k, v) => k === 'soDu' || k === 'cn' ? { _suaCn: {} }
      : k === '_suaCn' && Object.keys(v._suaCn ?? {}).length ? { soDu: Object.values(chiaTheoForm(v) ?? {}).reduce((a, x) => a + x, 0) } : {},
  },

  // 1.13 Tài sản (ASSET)
  '1.13': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã tài sản', kieu: 'chu', batBuoc: true, cot: 'ASSET_ID' },
          { k: 'soTheTs', nhan: 'Số thẻ tài sản', kieu: 'chu', cot: 'ASSET_NO' },
          { k: 'ten', nhan: 'Tên tài sản', kieu: 'chu', batBuoc: true, caHang: true, cot: 'DESCRIPTION' },
          { k: 'loai', nhan: 'Loại tài sản', kieu: 'chon', ds: ['Máy móc thiết bị', 'Phương tiện vận tải', 'Nhà cửa vật kiến trúc', 'Thiết bị truyền dẫn', 'Tài sản vô hình'], cot: 'FA_CLASS_ID' },
          { k: 'dvt', nhan: 'Đơn vị tính', kieu: 'chon', ds: TEN_DVT, cot: 'UNIT' },
          { k: 'soLuong', nhan: 'Số lượng', kieu: 'so', cot: 'QUANTITY' },
          { k: 'nuocSx', nhan: 'Nước sản xuất', kieu: 'chu', cot: 'MANU_COUNTRY' },
          { k: 'namSx', nhan: 'Năm sản xuất', kieu: 'chu', cot: 'MANU_YEAR' },
        ],
      },
      {
        ten: 'Nguyên giá và khấu hao',
        truong: [
          { k: 'ngay', nhan: 'Ngày ghi tăng', kieu: 'ngay', cot: 'USE_DATE' },
          { k: 'ngayMua', nhan: 'Ngày mua', kieu: 'ngay', cot: 'PURCHASE_DATE' },
          { k: 'ng', nhan: 'Nguyên giá', kieu: 'tien', batBuoc: true, cot: 'ORIG_TRAN_ID' },
          { k: 'ppKh', nhan: 'Phương pháp khấu hao', kieu: 'chon', ds: ['Đường thẳng', 'Số dư giảm dần có điều chỉnh', 'Theo sản lượng'], cot: 'DEP_METHOD_ID' },
          { k: 'kh', nhan: 'Số tháng khấu hao', kieu: 'so', batBuoc: true, cot: 'DEP_LENGTH' },
        ],
      },
      {
        ten: 'Bộ phận sử dụng',
        truong: [
          { k: 'bpSuDung', nhan: 'Bộ phận / Cửa hàng', kieu: 'chon', ds: ['Bếp Lê Lợi', 'Bar Lê Lợi', 'Bếp Thảo Điền', 'Văn phòng', 'Kho tổng'], cot: 'ORGANIZATION_ID' },
          { k: 'nguoiSuDung', nhan: 'Người sử dụng', kieu: 'chu', cot: 'PR_DETAIL_ID' },
        ],
      },
      {
        ten: 'Tài khoản hạch toán',
        cheDo: ['TT133', 'TT99'],
        truong: [
          { k: 'tkTs', nhan: 'TK tài sản', kieu: 'chon', cot: 'FA_ACCOUNT_ID' },
          { k: 'tkHm', nhan: 'TK hao mòn', kieu: 'chon', cot: 'DEP_ACCOUNT_ID' },
          { k: 'tkCp', nhan: 'TK chi phí khấu hao', kieu: 'chon', cot: 'EXPENSE_ACCOUNT_ID' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, cot: 'ACTIVE' },
        ],
      },
    ],
  },

  // 1.14 Bảng giá: không dùng panel, Thêm, Sửa đều mở form ThemBangGia (T761)

  // 1.15 Bút toán tự động (chưa có bảng DM_ trong schema, chờ đối chiếu)
  '1.15': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã nghiệp vụ', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên nghiệp vụ', kieu: 'chu', batBuoc: true, caHang: true },
          { k: 'lct', nhan: 'Loại chứng từ', kieu: 'chon', ds: ['Chứng từ bán hàng FABi', 'Phiếu bán hàng POS', 'Phiếu mua hàng', 'Đối soát sàn'], batBuoc: true },
          { k: 'loc', nhan: 'Điều kiện lọc', kieu: 'chu' },
          { k: 'no', nhan: 'TK Nợ', kieu: 'chon', batBuoc: true },
          { k: 'co', nhan: 'TK Có', kieu: 'chon', batBuoc: true },
          { k: 'tien', nhan: 'Số tiền lấy từ', kieu: 'chu', caHang: true },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },

  // 1.16 Lý do (chưa có bảng DM_ trong schema, chờ đối chiếu)
  '1.16': {
    // Sửa được mọi ô trừ Mã, Nguồn; Tên chỉ khoá khi nguồn FABi (ô khoá bằng chiDoc ở từng trường; _sua khác 0 là đang sửa dòng có sẵn)
    moi: () => ({ nguon: 'Thủ công' }),
    // Chỉ lý do Thủ công xoá được; FABi, Hệ thống không xoá
    tienIch: { xoa: v => v.nguon === 'Thủ công' },
    // Mã đã tạo không xoá, chỉ tắt Đang sử dụng (T940); trước đây lý do thủ công xoá được (T708)
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã lý do', kieu: 'chu', batBuoc: true, chiDoc: v => v._sua !== 0 && v._sua !== undefined },
          { k: 'ten', nhan: 'Lý do nghiệp vụ', kieu: 'chu', batBuoc: true, caHang: true, chiDoc: v => v._sua !== 0 && v._sua !== undefined && (v.nguon === 'FABi' || v.nguon === 'Hệ thống') },
          // Lý do là chi phí thuộc một nhóm lý do (T473): tích Là chi phí thì tự xếp theo tên lý do, chọn lại được nhóm dành cho chi
          { k: 'nhomCp', nhan: 'Nhóm lý do nghiệp vụ', kieu: 'chon', batBuoc: true, caHang: true, dsTheoForm: dsNhomChoLyDo,
            chuThich: 'Tự xếp theo tên lý do, chọn lại được' },
          // cùng chữ với danh sách lý do (LY_DO); gói Free chỉ lý do thu, chi (T144)
          // chọn một hoặc nhiều nghiệp vụ (màn chứng từ), lưu "A, B"
          { k: 'dung', nhan: 'Dùng cho nghiệp vụ', kieu: 'chonNhieu', ds: ['Thu tiền', 'Chi tiền'], batBuoc: true, goi: ['S'], goiY: '(Chọn dùng cho nghiệp vụ)',
            giuChon: v => dsMd(v.dungMd) },   // gói Standard: nghiệp vụ mặc định của lý do FABi không bỏ tích được
          { k: 'dung', nhan: 'Dùng cho nghiệp vụ', kieu: 'chonNhieu', ds: DS_DUNG_CHO, batBuoc: true, goi: ['PL', 'PR'], goiY: '(Chọn dùng cho nghiệp vụ)', giuChon: v => dsMd(v.dungMd) },   // lý do FABi, Hệ thống giữ tích nghiệp vụ mặc định, thêm nghiệp vụ khác được
          // Tài khoản của lý do, chỉ gói Pro, đứng ngay sau Dùng cho nghiệp vụ; chỉ lấy tài khoản chi tiết (QD119)
          { k: 'tk', nhan: 'Tài khoản', kieu: 'chon', goi: ['PR'] },   // lý do hệ thống Bán hàng, Bán hàng nội bộ không cần tài khoản: Tk giá vốn theo hàng hoá
          // Nguồn tự ghi, không sửa: FABi khi đồng bộ, Thủ công khi thêm trên IACC (T708)
          { k: 'nguon', nhan: 'Nguồn', kieu: 'chu', chiDoc: true },
          // Lý do chi tiền là chi phí thì báo cáo chi phí lấy lên (T231)
          { k: 'chiPhi', nhan: 'Chi phí trong kỳ', kieu: 'tich', caHang: true, chiDoc: v => !(dungCho(v.dung, 'Chi tiền') || tinhCpDung(v.dung) || v.nguon === 'Hệ thống') },   // luôn hiện; nghiệp vụ không tính chi phí thì ô tắt, không sửa được
          // Chi phí phân bổ nhiều kỳ: phiếu chi lý do này gợi ý tạo thẻ chi phí; chỉ chọn một trong hai tích với Là chi phí, bỏ cả hai được (T700)
          { k: 'phanBo', nhan: 'Chi phí phân bổ nhiều kỳ', kieu: 'tich', caHang: false, lop: 'pn-ld-ngang-nhan', chiDoc: v => !dungCho(v.dung, 'Chi tiền') },   // luôn hiện; chỉ lý do chi tiền mới tích được
          // Tài khoản chi phí trả trước, chỉ gói Pro: phiếu chi lý do này hạch toán Nợ tài khoản này; khi phân bổ mới Nợ tài khoản chi phí của lý do (ô Tài khoản), Có tài khoản này
          { k: 'tkTraTruoc', nhan: 'Tài khoản chi phí trả trước', kieu: 'chon', batBuoc: true, goi: ['PR'], hien: v => dungCho(v.dung, 'Chi tiền') && laTich(v.phanBo) },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, chiDoc: v => v.nguon === 'Hệ thống' },   // lý do hệ thống luôn đang dùng, không tắt, không xoá
        ],
      },
    ],
    // Tích Là chi phí, đổi tên, đổi Dùng cho: lý do chi phí chưa có nhóm thì tự xếp nhóm; bỏ tích thì bỏ nhóm (T473)
    // Là chi phí và Chi phí phân bổ nhiều kỳ loại trừ nhau: tích ô này thì bỏ tích ô kia (T700)
    doi: (k, v) => {
      if (k !== 'chiPhi' && k !== 'phanBo' && k !== 'ten' && k !== 'dung') return {}
      const dung = String(v.dung ?? '')
      let ra: Record<string, unknown> = {}
      const tinhCp = dungCho(dung, 'Chi tiền') || tinhCpDung(dung) || v.nguon === 'Hệ thống'
      if (!dungCho(dung, 'Chi tiền')) ra = { phanBo: 0, tkTraTruoc: '', ...(tinhCp ? {} : { chiPhi: 0 }) }   // nghiệp vụ không tính chi phí thì hai ô tích về tắt
      else if (k === 'chiPhi' && laTich(v.chiPhi)) ra = { phanBo: 0, tkTraTruoc: '' }
      else if (k === 'phanBo') ra = laTich(v.phanBo) ? { chiPhi: 0, tkTraTruoc: v.tkTraTruoc || '242' } : { tkTraTruoc: '' }
      const ghep = { ...v, ...ra }
      // Lý do nào cũng có nhóm: đổi Dùng cho, tích chi phí thì xếp lại nhóm mặc định; đổi tên thì chỉ xếp khi nhóm đang trống hoặc không còn hợp lệ
      const hopLe = dsNhomChoLyDo(ghep).includes(String(v.nhomCp ?? ''))
      if (k === 'ten' && hopLe) return ra
      return { ...ra, nhomCp: nhomMacDinh(String(v.ten ?? ''), dung, laTich(ghep.chiPhi) || laTich(ghep.phanBo)) }
    },
  },

  // Nhóm lý do nghiệp vụ (T473): tên nhóm dài nên nằm riêng một hàng, nhiều dòng
  'nhom-ly-do': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã', kieu: 'chu', caHang: true, chiDoc: true },
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'nhieuDong', chiDoc: true },
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true, chiDoc: true },
        ],
      },
    ],
  },

  // Nhóm hàng hoá (chưa đối chiếu bảng DM_)
  'nhom-hang-hoa': {
    khoi: [
      {
        ten: 'Thông tin chung',
        ba: true,
        truong: [
          { k: 'ma', nhan: 'Mã nhóm', kieu: 'chu', batBuoc: true },   // dòng đầu chia 3 phần: mã 1, tên 2
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'chu', batBuoc: true, chiem: 2 },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', caHang: true },   // T154: bỏ loại hàng hoá
          // T151: ngầm định ngành nghề nằm ở Thông tin chung vì TT152, TT58 chỉ có ở gói Free, Standard, không có khối Ngầm định
          { k: 'nganhNghe', nhan: 'Nhóm ngành nghề con', kieu: 'chonTim', caHang: true, ds: MA_NGANH_NGHE, nhanDs: tenNganhNghe, phuDs: phuNganhNghe, cheDo: ['TT152'] },
          { k: 'nganhNgheDn', nhan: 'Ngành nghề', kieu: 'chonTim', caHang: true, ds: MA_NGANH_DN, nhanDs: tenNganhDn, phuDs: phuNganhDn, cheDo: ['TT58'], pp: 'nganhDn' },   // T720
        ],
      },
      {
        ten: 'Ngầm định cho hàng hoá',
        goi: ['PR'],   // gói Standard, Plus ẩn (T144)
        truong: [
          { k: 'tkKho', nhan: 'TK kho', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'tkDt', nhan: 'TK doanh thu', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'tkGv', nhan: 'TK giá vốn', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'tkTraLai', nhan: 'TK hàng bán trả lại', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'tkGiamGia', nhan: 'TK giảm giá', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'tkChietKhau', nhan: 'TK chiết khấu', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          // T154: bỏ theo dõi tồn kho, kho mặc định
        ],
      },
      {
        ten: 'Thuế suất',
        goi: ['PR'],
        truong: [
          { k: 'ts', nhan: 'Thuế suất GTGT (%)', kieu: 'chon', ds: DS_GT_THUE_SUAT, nhanDs: nhanThueSuat, cheDo: ['TT133', 'TT99'] },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },

  // Nhóm đối tượng (chưa đối chiếu bảng DM_)
  'nhom-doi-tuong': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã nhóm', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'chu', batBuoc: true, caHang: true },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', caHang: true },
        ],
      },
      {
        ten: 'Hạch toán',
        cheDo: ['TT133', 'TT99'],   // thông tư không ghi Nợ/Có thì ẩn (T147)
        truong: [
          { k: 'tkThu', nhan: 'TK phải thu ngầm định', kieu: 'chon' },
          { k: 'tkTra', nhan: 'TK phải trả ngầm định', kieu: 'chon' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
    moi: () => ({ tkThu: '131', tkTra: '331' }),
  },

  // Nhóm mục chi phí (chưa đối chiếu bảng DM_)
  'nhom-muc-chi-phi': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã nhóm', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'chu', batBuoc: true, caHang: true },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', caHang: true },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },

  // Nhóm công việc (chưa đối chiếu bảng DM_)
  'nhom-cong-viec': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã nhóm', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'chu', batBuoc: true, caHang: true },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', caHang: true },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },

  // Nhóm kho (chưa đối chiếu bảng DM_)
  'nhom-kho': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã nhóm', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên nhóm', kieu: 'chu', batBuoc: true, caHang: true },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },

  // Tham chiếu kho xuất khi đồng bộ bán hàng POS: kho theo cửa hàng, chọn được kho của cửa hàng đã chọn
  'tham-chieu-kho': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã', kieu: 'chu', chuThich: 'Để trống thì tự sinh mã' },
          { k: 'cuaHang', nhan: 'POS ID - Cửa hàng', kieu: 'chon', ds: DS_CUA_HANG_POS, batBuoc: true },
          { k: 'nhomHang', nhan: 'Nhóm hàng hoá', kieu: 'chon', ds: TEN_NHOM_HANG, batBuoc: true },
          { k: 'khoXuat', nhan: 'Kho xuất', kieu: 'chon', dsTheoForm: v => dsKhoCuaHang(v.cuaHang), batBuoc: true,
            chuThich: 'Chưa chọn cửa hàng thì chưa có kho để chọn. Nhóm hàng không khai báo xuất ở Kho chung của cửa hàng' },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
    // Đổi cửa hàng thì bỏ kho đã chọn của cửa hàng cũ
    doi: (k, v) => k === 'cuaHang' && v.khoXuat && !dsKhoCuaHang(v.cuaHang).includes(String(v.khoXuat)) ? { khoXuat: '' } : {},
  },

  // Phương thức thanh toán (chưa đối chiếu bảng DM_)
  'phuong-thuc-thanh-toan': {
    khoi: [
      {
        ten: 'Thông tin chung',
        truong: [
          { k: 'ma', nhan: 'Mã phương thức', kieu: 'chu', batBuoc: true },
          { k: 'ten', nhan: 'Tên phương thức', kieu: 'chu', batBuoc: true, caHang: true },
          // gói Free, Standard bỏ: loại chứng từ, hạch toán chỉ dùng cho tự hạch toán theo phương thức ở gói Plus, Pro (T137, T144, T181)
          { k: 'loaiCt', nhan: 'Chứng từ mặc định', kieu: 'chon', ds: DS_CHUNG_TU_TIEN, batBuoc: true, goi: ['PR'] },
          { k: 'dienGiai', nhan: 'Diễn giải', kieu: 'chu', caHang: true, goi: ['PR'] },
        ],
      },
      {
        ten: 'Hạch toán ngầm định',
        goi: ['PR'],
        truong: [
          { k: 'tkNo', nhan: 'Tài khoản Nợ ngầm định', kieu: 'chon', batBuoc: true, cheDo: ['TT133', 'TT99'] },
          { k: 'doiTuong', nhan: 'Mã đối tượng', kieu: 'chon', ds: MA_DOI_TUONG, nhanDs: nhanDoiTuong },
          { k: 'congViec', nhan: 'Mã công việc', kieu: 'chon', ds: MA_CONG_VIEC_17, nhanDs: nhanCongViec },
          { k: 'quyTien', nhan: 'Mã quỹ tiền', kieu: 'chon', ds: MA_QUY_TIEN_112, nhanDs: nhanQuyTien },
        ],
      },
      {
        ten: 'Trạng thái',
        truong: [
          { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true },
        ],
      },
    ],
  },
}
