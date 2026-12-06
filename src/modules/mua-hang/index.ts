// Phân hệ Kế toán mua hàng
import type { ModuleDef } from '../types'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { phieuGocCoTt } from '../tien/tt-mau'
import { colsCongNo, rowsCongNoNhom } from '../bao-cao/cong-no'
import { MNB_CFG, mauMnb } from '../ban-hang/noi-bo'
import { HOA_DON_MUA } from './hoa-don-mua'
import { PHIEU_MUA, bangKeMuaTheoHang, chiTietMua, chiTietNhap, muaHangTheoNgay, tongHopMua, tongHopMuaTheoHang, tongHopNhap } from './bao-cao'

const MUA = PHIEU_MUA.dienGiai

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '4.1.2': 'Hoá đơn mua hàng', '4.1.3': 'Mua qua sơ chế', '4.1.4': 'Trả lại hàng mua', '4.1.5': 'Chi phí mua hàng', '4.1.6': 'Bổ sung hoá đơn', '4.1.7': 'Mua nội bộ' }

const muaHang: ModuleDef = {
  key: 'mua-hang', ten: 'Kế toán mua hàng', ngan: 'Mua hàng', icon: 'truck', mod: 3,
  mota: 'Phiếu mua hàng, hoá đơn đầu vào, công nợ phải trả',
  quyTrinh,
  screens: tuExcel(3, {
    '4.1.1': { voucher: { ...PHIEU_MUA, rowsMau: () => phieuGocCoTt('4.1.1') } },   // phiếu mẫu đã trả có phiếu chi tham chiếu (T586)
    // Hoá đơn mua hàng, mua hàng không qua kho (T821): dòng chọn mã hàng hoặc gõ diễn giải, Lý do nghiệp vụ thay kho, không có Trả hàng
    '4.1.2': { phu: 'Mua hàng không qua kho', voucher: { ...HOA_DON_MUA, rowsMau: () => phieuGocCoTt('4.1.2') } },   // hoá đơn mẫu đã trả có phiếu chi tham chiếu
    '4.1.3': { voucher: { prefix: 'MSC', doiTuong: 'ncc', nhan: 'Nhà cung cấp', them: 'Thêm phiếu mua qua sơ chế', dong: 'nvl', tien: [0, 0], nguon: 'excel',
      dienGiai: ['Mua thịt bò nguyên tảng, sơ chế thành thịt tái', 'Mua tôm sú, sơ chế bóc vỏ'], noCo: [['152', '331', 'Nhập kho nguyên liệu đã sơ chế'], ['1331', '331', 'Thuế GTGT được khấu trừ']] } },
    '4.1.4': { voucher: { prefix: 'TLN', doiTuong: 'ncc', nhan: 'Nhà cung cấp', them: 'Thêm phiếu trả lại hàng mua', dong: 'nvl', tien: [0, 0], nguon: 'excel',
      dienGiai: ['Trả lại thịt bò không đạt chất lượng', 'Trả lại bánh phở giao trễ'], noCo: [['331', '152', 'Trả lại hàng'], ['331', '1331', 'Giảm thuế GTGT được khấu trừ']] } },
    // Mua hàng nội bộ: tự sinh khi lưu Bán hàng nội bộ 3.1.3 ở cửa hàng bán, ghi nhận ở cửa hàng nhận: Nợ kho / Có 336 Phải trả nội bộ
    '4.1.7': { voucher: { ...MNB_CFG, rowsMau: mauMnb } },
    // Tạm ẩn Chi phí mua hàng, Bổ sung hoá đơn (goi: [] = không gói nào thấy); mở lại thì bỏ goi: [] và khôi phục lối vào ở SidebarFlyout, quy-trinh
    '4.1.5': { goi: [], voucher: { prefix: 'CPM', doiTuong: 'ncc', nhan: 'Nhà cung cấp dịch vụ', them: 'Thêm chi phí mua hàng', dong: 'tien', tien: [400_000, 6_000_000], thue: 8,
      dienGiai: ['Phí vận chuyển lô hàng đông lạnh', 'Phí bốc xếp', 'Phí kiểm định an toàn thực phẩm'], noCo: [['152', '331', 'Phân bổ chi phí mua vào giá nhập'], ['1331', '331', 'Thuế GTGT được khấu trừ']] } },
    '4.1.6': { goi: [], voucher: { prefix: 'BSHD', doiTuong: 'ncc', nhan: 'Nhà cung cấp', them: 'Gắn hoá đơn cho phiếu mua', dong: 'tien', tien: [2_000_000, 30_000_000], thue: 8, nguon: 'HĐ',
      dienGiai: ['Gắn hoá đơn cho phiếu mua tuần trước', 'Nhà cung cấp xuất hoá đơn gộp cuối tháng'], noCo: [['1331', '331', 'Thuế GTGT được khấu trừ bổ sung']] } },
    // Báo cáo mua hàng, nhập hàng tính từ phiếu mua 4.1.1, theo cửa hàng trên thanh trên (T63)
    '4.2.1': { ten: 'Chi tiết mua hàng', report: { kieu: 'bangke', theoCn: true, ...chiTietMua } },
    '4.2.2': { ten: 'Tổng hợp mua hàng theo NCC', report: { kieu: 'bangke', theoCn: true, ...tongHopMua } },   // PhuongXT đổi tên (T200)
    '4.2.4': { report: { kieu: 'bangke', theoCn: true, ...tongHopNhap } },
    '4.2.5': { report: { kieu: 'bangke', theoCn: true, ...chiTietNhap } },
    '4.2.3': { ten: 'Công nợ nhà cung cấp', report: { kieu: 'bangke', theoCn: true, cols: colsCongNo('ncc'), rows: (t, cn) => rowsCongNoNhom('ncc', t, cn) } },   // theo mẫu iFaster, bấm tên mở lịch sử công nợ (T185); nhóm NCC, dưới là cửa hàng (T308)
    '4.2.6': { ten: 'Mua hàng theo ngày', report: { kieu: 'bangke', theoCn: true, ...muaHangTheoNgay } },
  }, NGAN).concat([
    // Bảng kê chi tiết mua hàng (trước là Bảng kê mua hàng theo hàng hoá, đổi tên T456), ngoài Excel; mã 4.2.7 lấy theo slug, khoá cấu hình ở bao-cao/danh-sach.ts (T200)
    { slug: '4-2-7', ten: 'Bảng kê chi tiết mua hàng', nhom: 'Sổ sách, báo cáo', kind: 'report', report: { kieu: 'bangke', theoCn: true, ...bangKeMuaTheoHang } },
    // Tổng hợp mua hàng theo hàng hoá, ngoài Excel; bấm mã hàng mở 4.2.7 ở tab mới (T910)
    { slug: '4-2-8', ten: 'Tổng hợp mua hàng theo hàng hoá', nhom: 'Sổ sách, báo cáo', kind: 'report', report: { kieu: 'bangke', theoCn: true, ...tongHopMuaTheoHang } },
  ]),
}
export default muaHang
