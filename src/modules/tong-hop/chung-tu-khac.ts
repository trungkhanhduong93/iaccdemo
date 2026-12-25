// Chứng từ khác (Tổng hợp, bản Pro): chứng từ kế toán của nghiệp vụ không có màn riêng. Form như phiếu thu, Lý do nghiệp vụ bắt buộc.
// Lý do có định khoản sẵn (DINH_KHOAN_CTK ở data/mock.ts) thì Nợ, Có tự điền; lý do không có thì người dùng tự định khoản Tk Nợ, Tk Có
// và chi tiết đi kèm tài khoản (đối tượng, công việc...) như phiếu thu, chi bản Pro.
import type { Row, ScreenDef, VoucherCfg } from '../types'

type Dong = { ma: string; ten: string; dvt: string; sl: number; gia: number; tien: number; ts: number; thue: number } & Record<string, unknown>

const dong = (ten: string, tien: number, ly: string, tkNo: string, tkCo: string, them: Record<string, string> = {}): Dong =>
  ({ ma: '', ten, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly, tkNo, tkCo, ...them })

const phieu = (n: number, ngay: string, ly: string, doiTuong: string, maDt: string, dienGiai: string, d: Dong): Row => ({
  id: `ctk-${n}`, so: `CTK2610-${String(n).padStart(4, '0')}`, ngay, gio: '16:30', thang: 10, doiTuong, maDt, cn: 'Phố Mây Lê Lợi', dienGiai,
  tien: d.tien, thue: 0, tong: d.tien, nguon: 'tay', tt: 'ghi', _lyDo: ly, _ghiChu: dienGiai, _dong: [d],
})

/** Chứng từ mẫu: có phiếu theo định khoản sẵn của lý do, phiếu lý do Nghiệp vụ khác do người dùng tự định khoản */
const PHIEU_MAU: Row[] = [
  phieu(5, '30/10/2026', 'Phân bổ chi phí trả trước', '', '', 'Phân bổ chi phí sửa chữa cửa hàng tháng 10/2026',
    dong('Phân bổ chi phí sửa chữa cửa hàng tháng 10/2026', 12_400_000, 'Phân bổ chi phí trả trước', '6422', '242', { cvNo: 'VP' })),
  phieu(4, '29/10/2026', 'Bù trừ công nợ phải thu, phải trả', 'Công ty TNHH Giải pháp Sao Việt', 'KH001', 'Bù trừ công nợ Sao Việt quý 3/2026',
    dong('Bù trừ công nợ Sao Việt quý 3/2026', 8_000_000, 'Bù trừ công nợ phải thu, phải trả', '331', '131', { dtNo: 'NCC001', dtCo: 'KH001' })),
  phieu(3, '25/10/2026', 'Phân bổ chi phí trả trước', '', '', 'Phân bổ tiền thuê mặt bằng tháng 10',
    dong('Phân bổ tiền thuê mặt bằng tháng 10', 24_000_000, 'Phân bổ chi phí trả trước', '6422', '242', { cvNo: 'VP' })),
  phieu(2, '20/10/2026', 'Ghi nhận thu nhập khác', '', '', 'Nhà cung cấp hỗ trợ chiết khấu thương mại ngoài hoá đơn',
    dong('Nhà cung cấp hỗ trợ chiết khấu thương mại ngoài hoá đơn', 3_500_000, 'Ghi nhận thu nhập khác', '1388', '711')),
  phieu(1, '12/10/2026', 'Nghiệp vụ khác (tự định khoản)', '', '', 'Điều chỉnh chi phí vận chuyển hạch toán nhầm tài khoản',
    dong('Điều chỉnh chi phí vận chuyển hạch toán nhầm tài khoản', 1_850_000, 'Nghiệp vụ khác (tự định khoản)', '6422', '811', { cvNo: 'BEP' })),
]

export const CFG_CTK: VoucherCfg = {
  prefix: 'CTK', doiTuong: 'kh', nhan: 'Đối tượng', them: 'Thêm chứng từ khác', dong: 'tien', tien: [1_000_000, 30_000_000], ctk: true,
  dienGiai: ['Phân bổ chi phí sửa chữa cửa hàng tháng 10/2026', 'Phân bổ tiền thuê mặt bằng tháng 10'], noCo: [['6422', '242', 'Phân bổ chi phí trả trước']],
  rowsMau: () => PHIEU_MAU,
}

/** Tab đứng liền sau Chứng từ tổng hợp (10.1.1), chỉ bản Pro (mở theo gói của 10.1.1, không có mã Excel riêng) */
export const CHUNG_TU_KHAC: ScreenDef = {
  slug: 'chung-tu-khac', can: ['10.1.1'], goi: ['PR'], nhom: 'Chức năng', kind: 'voucher', ten: 'Chứng từ khác', ngan: 'Chứng từ khác', icon: 'doc', voucher: CFG_CTK,
}
