// Phân hệ Kế toán tổng hợp: chứng từ tổng hợp, cuối kỳ, báo cáo tài chính, báo cáo quản trị
import type { ModuleDef } from '../types'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { BaoCaoQuanTri, CanDoiKeToan, CanDoiPhatSinh, KetQuaKinhDoanh, LuuChuyenTien } from './BaoCaoTaiChinh'
import { KiemTraCuoiKy } from './CuoiKy'
import { KhoaSo } from './KhoaSoPro'
import { SoDuBanDau } from './SoDuBanDau'
import { KetChuyen } from './ket-chuyen/KetChuyen'
import { SO_BO_SUNG } from '../bao-cao/so-bo-sung'
import { CHUNG_TU_KHAC } from './chung-tu-khac'
import { NHAT_KY_CHUNG } from './nhat-ky-chung'
import { SO_CAI_NKC } from './so-cai-nkc'
import { TONG_HOP_CHU_T } from './chu-t'
import { TONG_HOP_CONG_NO } from './tong-hop-cong-no'
import { THE_CONG_NO } from './the-cong-no'
import { B03_GIAN_TIEP } from '../bao-cao/bctc-b03gt'

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '10.1.1': 'Chứng từ tổng hợp', '10.1.3': 'Số dư ban đầu', '10.1.4': 'Kiểm tra cuối kỳ', '10.1.5': 'Kết chuyển', '10.1.6': 'Khoá sổ', '10.1.9': 'Kết chuyển số dư' }

/** Doanh thu trả trước, Kế hoạch tài chính, Kế hoạch sản xuất, Kết chuyển số dư (tạm ẩn): bỏ khỏi menu nghiệp vụ tổng hợp */
const AN_KHOI_MENU = new Set(['10.1.2', '10.1.7', '10.1.8', '10.1.9'])

/** Thứ tự các tab nhóm 10.1: Chứng từ khác, Kết chuyển, Chứng từ tổng hợp, Kiểm tra cuối kỳ, Khoá sổ, Số dư ban đầu (T1025); màn khác giữ chỗ cũ sau nhóm này */
const THU_TU = ['chung-tu-khac', '10.1.5', '10.1.1', '10.1.4', '10.1.6', '10.1.3']
const hang = (sc: { code?: string; slug: string }) => { const i = THU_TU.indexOf(sc.code ?? sc.slug); return i < 0 ? 50 : i }

const tongHop: ModuleDef = {
  key: 'tong-hop', ten: 'Kế toán tổng hợp', ngan: 'Tổng hợp', icon: 'book', mod: 9,
  mota: 'Bút toán tổng hợp, cuối kỳ, báo cáo tài chính',
  quyTrinh,
  screens: tuExcel(9, {
    '10.1.1': { voucher: { prefix: 'NVK', doiTuong: 'none', them: 'Thêm chứng từ tổng hợp', dong: 'tien', tien: [3_000_000, 320_000_000],
      dienGiai: ['Phân bổ tiền thuê mặt bằng tháng 9', 'Trích khấu hao TSCĐ tháng 9', 'Kết chuyển thuế GTGT được khấu trừ', 'Hạch toán lương tháng 9'], noCo: [['6421', '242', 'Phân bổ chi phí trả trước']] } },
    '10.1.3': { kind: 'custom', comp: SoDuBanDau },
    '10.1.4': { kind: 'custom', comp: KiemTraCuoiKy },
    '10.1.5': { kind: 'custom', comp: KetChuyen },
    '10.1.6': { kind: 'custom', comp: KhoaSo, goi: ['PR'], anTab: ['PR'] },   // mọi gói khoá sổ ở Hệ thống (T478); ẩn khỏi menu tổng hợp, đường dẫn cũ vẫn mở ra màn đó
    '10.1.9': { tool: { nut: 'Kết chuyển số dư sang năm 2027', mota: 'Chuyển số dư cuối năm tài chính sang đầu năm mới, kể cả khi đổi chế độ kế toán hoặc tách dữ liệu đơn vị.', caiDat: [['Từ năm', '2026'], ['Sang năm', '2027']] } },
    '10.2.1': { kind: 'custom', comp: CanDoiPhatSinh },
    '10.2.2': { kind: 'custom', comp: CanDoiKeToan, ten: 'Báo cáo tình hình tài chính' },
    '10.2.3': { kind: 'custom', comp: KetQuaKinhDoanh },
    '10.2.4': { kind: 'custom', comp: LuuChuyenTien },
    '10.2.5': { report: { kieu: 'bangke', cols: [{ k: 'muc', t: 'Mục', w: 60 }, { k: 'nd', t: 'Nội dung' }, { k: 'tt', t: 'Trạng thái', w: 140 }],
      rows: () => [['I', 'Đặc điểm hoạt động của doanh nghiệp', 'Đã soạn'], ['II', 'Kỳ kế toán, đơn vị tiền tệ sử dụng', 'Tự điền'], ['III', 'Chuẩn mực và chế độ kế toán áp dụng', 'Tự điền'],
        ['IV', 'Các chính sách kế toán áp dụng', 'Đã soạn'], ['V', 'Thông tin bổ sung cho bảng cân đối kế toán', 'Lấy số từ sổ'], ['VI', 'Thông tin bổ sung cho báo cáo kết quả kinh doanh', 'Lấy số từ sổ'],
        ['VII', 'Thông tin bổ sung cho báo cáo lưu chuyển tiền tệ', 'Lấy số từ sổ'], ['VIII', 'Những thông tin khác', 'Chưa soạn']].map(([muc, nd, tt]) => ({ muc, nd, tt })) } },
    '10.3.1': { kind: 'custom', comp: BaoCaoQuanTri },
    '10.4.1': { report: SO_BO_SUNG['10.4.1'] },
    '10.4.2': { report: SO_BO_SUNG['10.4.2'] },
    '10.4.3': { report: SO_BO_SUNG['10.4.3'] },
    '10.4.4': { report: SO_BO_SUNG['10.4.4'] },
    '10.4.5': { report: SO_CAI_NKC },
    '10.4.6': { report: TONG_HOP_CHU_T },
    '10.4.7': { report: TONG_HOP_CONG_NO },
    '10.4.8': { report: THE_CONG_NO },
  }, NGAN).filter(sc => !AN_KHOI_MENU.has(sc.code ?? '')).concat([CHUNG_TU_KHAC, NHAT_KY_CHUNG, B03_GIAN_TIEP]).sort((x, y) => hang(x) - hang(y)),
}
export default tongHop
