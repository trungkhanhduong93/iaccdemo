// Chứng từ gốc mẫu của các thẻ chi phí phân bổ mẫu (T1005): mỗi thẻ một phiếu chi, uỷ nhiệm chi đúng nội dung mua, lý do nghiệp vụ thuộc nhóm chi phí phân bổ.
// File dữ liệu: chỉ đọc data/mock, không import index.ts của phân hệ (BAY.md, vòng import)
import { CUA_HANG, tkMacDinhLyDo } from '../../data/mock'
import type { Row } from '../types'

const CHO_PB = 'Chi phí chờ phân bổ', THUE_NHA = 'Chi tiền thuê nhà'

/** [id phiếu, số thẻ, số phiếu, ngày, diễn giải, loại (chi: phiếu chi tiền mặt, unc: chi ngân hàng), số tiền, lý do, người nhận, tài khoản nợ (trống: tài sản cố định, lấy tài khoản mặc định theo chế độ)] theo thứ tự thẻ mẫu */
export const GOC_THE = ([
  ['cpb-1', 'TCP2601-00001', 'PC2601-0101', '05/01/2026', 'Mua bộ nồi inox 50 lít', 'chi', 24_600_000, CHO_PB, 'Công ty TNHH Thiết bị bếp Á Châu', '242'],
  ['cpb-2', 'TCP2606-00002', 'PC2606-0188', '20/06/2026', 'Mua bàn ghế gỗ khu ngoài trời', 'chi', 86_400_000, CHO_PB, 'Cửa hàng nội thất Hoà Phát', '242'],
  ['cpb-3', 'TCP2608-00003', 'BN2608-0047', '01/08/2026', 'Mua máy POS cầm tay và máy xay sinh tố', 'unc', 50_700_000, CHO_PB, 'Công ty CP Thiết bị nhà hàng Hoàn Cầu', '242'],
  ['cpb-4', 'TCP2607-00004', 'BN2607-0001', '01/07/2026', 'Trả tiền thuê mặt bằng trả trước 6 tháng', 'unc', 594_000_000, THUE_NHA, 'Bà Nguyễn Thị Hạnh', '242'],
  ['cpb-5', 'TCP2601-00005', 'BN2601-0002', '01/01/2026', 'Trả phí bản quyền phần mềm năm 2026', 'unc', 18_000_000, CHO_PB, 'Công ty CP Phần mềm iPOS', '242'],
  ['cpb-6', 'TCP2602-00006', 'BN2602-0004', '01/02/2026', 'Trả phí bảo hiểm cháy nổ 6 tháng', 'unc', 12_000_000, CHO_PB, 'Công ty Bảo hiểm Bảo Việt', '242'],
  ['cpb-7', 'TCP2611-00007', 'PC2611-0150', '05/11/2026', 'Mua dao thớt bếp trọn bộ', 'chi', 9_600_000, CHO_PB, 'Cửa hàng dụng cụ bếp Minh Anh', '242'],
  ['cpb-8', 'TCP2609-00008', 'BN2609-0010', '01/09/2026', 'Trả tiền thuê kho lạnh, bảo hiểm cửa hàng, phí phần mềm bán hàng', 'unc', 92_400_000, CHO_PB, 'Công ty TNHH Kho vận Sài Gòn', '242'],
  ['cpb-9', 'TCP2609-00009', 'PC2609-0230', '15/09/2026', 'Mua ly thuỷ tinh, khay inox, tủ mát', 'chi', 40_500_000, CHO_PB, 'Công ty TNHH Thiết bị bếp Việt', '242'],
  ['cpb-10', 'TCP2610-00010', 'BN2610-0006', '01/10/2026', 'Mua máy rửa chén, hệ thống hút khói bếp', 'unc', 310_000_000, CHO_PB, 'Công ty CP Thiết bị công nghiệp Việt', ''],
] as [string, string, string, string, string, 'chi' | 'unc', number, string, string, string][])

/** Phiếu chi, uỷ nhiệm chi gốc của thẻ mẫu, thêm vào danh sách Thu, chi tiền; cửa hàng theo thứ tự thẻ như ccdc/index.ts */
export const phieuGocThe = (cheDo?: string): Row[] => GOC_THE.map(([id, soThe, so, ngay, dg, loai, tien, ly, dt, tkNo], i) => ({
  id, loai, tenLoai: loai === 'chi' ? 'Chi tiền mặt' : 'Chi ngân hàng', so, ngay, gio: '09:15', thang: Number(ngay.slice(3, 5)),
  doiTuong: dt, maDt: '', cn: CUA_HANG[i % CUA_HANG.length].ten, dienGiai: dg, tien, thue: 0, tong: tien,
  nguon: 'tay', tt: 'ghi', _lyDo: ly, _ghiChu: dg,
  _dong: [{ ma: '', ten: dg, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly, km: '', cv: '', tkNo: tkNo || tkMacDinhLyDo('Mua sắm tài sản cố định', cheDo), tkCo: loai === 'chi' ? '1111' : '1121' }],
  _theCp: [soThe],
}))
