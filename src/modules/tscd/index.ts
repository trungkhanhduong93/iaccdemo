// Phân hệ Tài sản cố định (chỉ gói Pro)
import type { ModuleDef, ScreenDef } from '../types'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { SO_BO_SUNG } from '../bao-cao/so-bo-sung'
import { BC_TS } from './bao-cao-ts'
import { dsTaiSan, soDaTinh } from './kho-ts'
import { dsLoaiMau, loaiTheoMa, luuLoaiMau } from './loai-ts'
import { phieuTangMau } from './phieu-mau'
import { DanhSachTaiSan } from './DanhSachTaiSan'
import { TangGiam } from './TangGiam'
import { TinhKhauHao } from './TinhKhauHao'
import './sinh-kh'   // nạp sẵn chứng từ khấu hao tháng 08, 09/2026

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '7.1.1': 'Danh sách TSCĐ', '7.1.2': 'Tăng, giảm TSCĐ', '7.1.3': 'Tính khấu hao' }

/** Danh mục loại tài sản cố định (1.13, T1128) */
const dmTaiSan: ScreenDef = {
  slug: '1-13',
  code: '1.13',
  ten: 'Danh mục loại TSCĐ',
  ngan: 'Danh mục loại TSCĐ',
  nhom: 'Danh mục',
  kind: 'catalog',
  icon: 'building',
  catalog: {
    them: 'Thêm loại TSCĐ',
    cols: [
      { k: 'ma', t: 'Mã loại', cls: 'code' },
      { k: 'ten', t: 'Tên loại' },
      { k: 'soThang', t: 'Số tháng KH', num: true },
      { k: 'tkNg', t: 'TK nguyên giá', cls: 'code' },
      { k: 'tkHm', t: 'TK hao mòn', cls: 'code' },
      { k: 'tkCp', t: 'TK chi phí', cls: 'code' },
    ],
    rows: (cheDo = 'TT133') => dsLoaiMau(cheDo).map(l => ({ ...l, _tt: l._tt ?? 1 })),
    luuMau: luuLoaiMau,
  },
}

const tscd: ModuleDef = {
  key: 'tscd', ten: 'Tài sản cố định', ngan: 'Tài sản cố định', icon: 'building', mod: 6,
  mota: 'Ghi tăng, khấu hao, thanh lý tài sản cố định',
  quyTrinh,
  screens: tuExcel(6, {
    '7.1.1': { comp: DanhSachTaiSan, kind: 'catalog', catalog: { them: 'Thêm tài sản', nhomLoc: 'loai', cols: [{ k: 'ma', t: 'Mã TS', cls: 'code' }, { k: 'ten', t: 'Tên tài sản' }, { k: 'loai', t: 'Loại' }, { k: 'ngay', t: 'Ngày ghi tăng' },
      { k: 'ng', t: 'Nguyên giá', num: true }, { k: 'hm', t: 'Hao mòn luỹ kế', num: true }, { k: 'cl', t: 'Giá trị còn lại', num: true }],
      rows: (cheDo = 'TT133') => dsTaiSan().map(ts => {
        const so = soDaTinh(ts)
        return {
          ma: ts.ma,
          ten: ts.ten,
          loai: loaiTheoMa(ts.loai, cheDo)?.ten ?? ts.loai,
          ngay: ts.ngayTang,
          ng: so.nguyenGia,
          hm: so.haoMon,
          cl: so.conLai,
        }
      }) } },
    '7.1.2': { comp: TangGiam, voucher: { prefix: 'TS', doiTuong: 'ncc', nhan: 'Nhà cung cấp', them: 'Thêm chứng từ tài sản', dong: 'ts', tien: [60_000_000, 480_000_000], thue: 10, rowsMau: phieuTangMau,
      dienGiai: ['Ghi tăng hệ thống hút khói bếp', 'Thanh lý tủ mát cũ', 'Ngừng khấu hao xe tải chờ sửa chữa'], noCo: [['211', '331', 'Ghi tăng tài sản cố định'], ['1332', '331', 'Thuế GTGT của TSCĐ']],
      loai: [
        { k: 'tang', ten: 'Ghi tăng TSCĐ', icon: 'building', prefix: 'TS', dienGiai: ['Ghi tăng hệ thống hút khói bếp', 'Ghi tăng tủ đông 1.500 lít'] },
        { k: 'dg', ten: 'Đánh giá lại TSCĐ', icon: 'edit', prefix: 'DGL', doiTuong: 'cn', nhan: 'Cửa hàng dùng', thue: 0,
          dienGiai: ['Đánh giá lại nguyên giá tài sản cố định'], noCo: [] },
        { k: 'dc', ten: 'Điều chuyển TSCĐ', icon: 'swap', prefix: 'DCTS', doiTuong: 'cn', nhan: 'Cửa hàng nhận', thue: 0,
          dienGiai: ['Điều chuyển máy pha cà phê sang Thảo Điền'], noCo: [['211', '211', 'Điều chuyển giữa cửa hàng, giữ nguyên giá']] },
        { k: 'ngung', ten: 'Ngừng khấu hao', icon: 'clock', prefix: 'NKH', doiTuong: 'cn', nhan: 'Cửa hàng dùng', thue: 0,
          dienGiai: ['Ngừng khấu hao xe tải chờ sửa chữa'], noCo: [['2141', '2141', 'Ngừng trích khấu hao từ tháng sau']] },
        { k: 'tl', ten: 'Thanh lý TSCĐ', icon: 'trash', prefix: 'TLTS', doiTuong: 'kh', nhan: 'Người mua',
          dienGiai: ['Thanh lý tủ mát cũ'], noCo: [['2141', '211', 'Ghi giảm hao mòn luỹ kế'], ['811', '211', 'Giá trị còn lại đưa vào chi phí khác'], ['1111', '711', 'Tiền thu thanh lý']] },
      ] } },
    '7.1.3': { comp: TinhKhauHao, tool: { nut: 'Tính khấu hao tháng 9/2026', mota: 'Tính khấu hao đường thẳng theo số tháng sử dụng của từng tài sản. Sinh bút toán Nợ 6421, 6422 / Có 214 theo bộ phận sử dụng.',
      caiDat: [['Kỳ tính', 'Tháng 9/2026'], ['Phương pháp', 'Đường thẳng'], ['Phân bổ chi phí', 'Theo cửa hàng sử dụng tài sản']],
      nhatKy: [['30/09/2026 17:30', 'Khấu hao 5 tài sản: 31.250.000 đ', 'Xong'], ['31/08/2026 17:12', 'Khấu hao 5 tài sản: 31.250.000 đ', 'Xong']] } },
    '7.2.1': { report: BC_TS['7.2.1'] },
    '7.2.2': { report: BC_TS['7.2.2'] },
    '7.2.3': { report: SO_BO_SUNG['7.2.3'] },
    '7.2.4': { report: SO_BO_SUNG['7.2.4'] },
    '7.2.5': { report: BC_TS['7.2.5'] },
  }, NGAN).concat(dmTaiSan),
}
export default tscd
