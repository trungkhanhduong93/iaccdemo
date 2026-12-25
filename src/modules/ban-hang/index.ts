// Phân hệ Kế toán bán hàng
import type { ModuleDef, ReportCfg, ScreenDef, VoucherCfg } from '../types'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { BAN_TAY, ChungTuBanHang, NGOAI_POS } from './ChungTuBanHang'
import { phieuGocCoTt } from '../tien/tt-mau'
import { DoiSoat } from '../tien-ich/DoiSoat'
import { baoCaoBanHang, baoCaoDoanhThu } from './data'
import { BNB_CFG, mauBnb } from './noi-bo'
import { LY_BAN_HANG } from '../../data/mock'
import { SO_BO_SUNG } from '../bao-cao/so-bo-sung'
import { banHangTheoNgay, banHangTheoPttt, chiTietBanHang, tongHopBanHang } from './bao-cao'
import { colsCongNo, rowsCongNo } from '../bao-cao/cong-no'
import { XuatDinhLuong } from '../kho/XuatDinhLuong'
import { chungTu, ttNghiepVu } from '../../ui/generic/gen'
import { maCqt, maTraCuu } from './hddt'

/** Hoá đơn bán hàng (gói Pro): xử lý như chứng từ bán hàng lập tay, có phát hành HĐĐT; bỏ Kho xuất, bỏ Xuất kho bán hàng, không ghi nhận xuất kho, giá vốn */
const HDB: VoucherCfg = { ...BAN_TAY, prefix: 'BDV', them: 'Thêm hoá đơn bán hàng', nguon: 'HĐ', soPhieu: undefined, khongXuatKho: true, hdDienTu: true,
  dienGiai: ['Bán tiệc cho khách công ty', 'Bán suất ăn hội nghị', 'Bán set quà Trung thu'], noCo: [['131', '5111', 'Doanh thu'], ['131', '33311', 'Thuế GTGT đầu ra']] }
/** Hoá đơn mẫu: phiếu đã ghi sổ là đã phát hành HĐĐT (chỉ xem), phiếu nháp chưa phát hành */
const hdbMau = () => chungTu(HDB, '3.1.2').map(r => {
  if (r.tt === 'nhap') return { ...r, kenh: 'Tại quán', _lyDo: LY_BAN_HANG }
  const t = ttNghiepVu(r), n = Number(t.soHd)
  return { ...r, kenh: 'Tại quán', _lyDo: LY_BAN_HANG, _hd: { mau: '1', kyHieu: t.kyHieuHd.slice(1), so: t.soHd, ngay: t.ngayHd.split(' ')[0], ma: maCqt(n), traCuu: maTraCuu(n), nguoiMua: String(r.doiTuong ?? '') } }
})

/** Báo cáo bán hàng ngoài Excel (T157): lấy dòng món của chứng từ Bán hàng POS, cửa hàng theo thanh trên; mọi gói, mọi thông tư (T185).
 *  Mã trên đường dẫn 3-2-6, 3-2-7, 3-2-8 là khoá cấu hình mẫu trong bao-cao/danh-sach.ts */
// Gói Free tạm ẩn các báo cáo bán hàng (T216), PhuongXT mở lại 19/10/2026 (T452); gói Free chỉ có Tổng hợp bán hàng, Bảng kê chi tiết bán hàng (T458)
const baoCaoMoi = (slug: string, ten: string, report: Omit<ReportCfg, 'kieu'>, goi?: ScreenDef['goi']): ScreenDef =>
  ({ slug, ten, nhom: 'Sổ sách, báo cáo', kind: 'report', ...(goi ? { goi } : {}), report: { kieu: 'bangke', theoCn: true, theoGtgt: true, ...report } })
const BAO_CAO_MOI = [baoCaoMoi('3-2-6', 'Bán hàng theo ngày', banHangTheoNgay, ['PL', 'PR']), baoCaoMoi('3-2-7', 'Tổng hợp bán hàng', tongHopBanHang),
  baoCaoMoi('3-2-10', 'Bảng kê doanh thu theo phương thức thanh toán', banHangTheoPttt), baoCaoMoi('3-2-8', 'Bảng kê chi tiết bán hàng', chiTietBanHang),
  // theo mẫu iFaster, bấm tên mở lịch sử công nợ (T185); gói Free ẩn, PhuongXT chốt 20/10/2026 (T491)
  baoCaoMoi('3-2-9', 'Công nợ khách hàng', { cols: colsCongNo('kh'), rows: (t, cn) => rowsCongNo('kh', t, cn) }, ['PL', 'PR'])]

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '3.1.1': 'Bán hàng POS', '3.1.7': 'Bán hàng', '3.1.2': 'Hoá đơn bán hàng', '3.1.3': 'Bán nội bộ', '3.1.4': 'Hàng bán trả lại' }

/** Tab Hoá đơn điện tử 3.1.5, Điều chỉnh thay thế 3.1.6 chuyển sang menu Hoá đơn điện tử (QD106, T786) */
const CHUYEN_DI = ['3.1.5', '3.1.6']

/** Xuất kho bán hàng (T849) chuyển từ Kho sang Bán hàng, gói Plus và Pro (T887, QD112): giữ mã Excel 5.1.2 nên gói, quyền như cũ;
 *  đứng cuối các tab chứng từ */
const XUAT_DINH_LUONG = tuExcel(4, {
  '5.1.2': { ten: 'Xuất kho bán hàng', kind: 'custom', comp: XuatDinhLuong, voucher: { prefix: 'XBH', them: 'Thêm phiếu xuất kho bán hàng', dienGiai: ['Xuất kho theo định lượng món bán'],
    noCo: [['632', '152', 'Giá vốn xuất bán theo định lượng']], doiTuong: 'cn', nhan: 'Cửa hàng', dong: 'nvl', tien: [0, 0], thue: 0, nguon: 'IVT', soTT58: 'Sổ chi tiết vật liệu, dụng cụ, hàng hoá' } },
}, { '5.1.2': 'Xuất kho bán hàng' }).find(sc => sc.code === '5.1.2')!
const sauXuatBan = (ds: ScreenDef[]) => [...ds, XUAT_DINH_LUONG]   // tab Xuất kho bán hàng đứng cuối, cả 3 gói (T1001)

const banHang: ModuleDef = {
  key: 'ban-hang', ten: 'Kế toán bán hàng', ngan: 'Bán hàng', icon: 'cart', mod: 2,
  mota: 'Doanh thu tự về từ FABi, hoá đơn điện tử, hàng bán trả lại',
  quyTrinh,
  screens: [...sauXuatBan(tuExcel(2, {
    // Bán hàng POS: chứng từ chỉ đổ về từ phần mềm bán hàng, không lập tay (T52)
    // Gói Plus, Pro chia hai tab cùng màn: Bán hàng (lập tay, nhập Excel, T753) và Bán hàng POS (hoá đơn FABi, tab phụ Đã đồng bộ, Chưa đồng bộ); gói Standard chỉ có Bán hàng POS
    '3.1.1': { kind: 'custom', comp: ChungTuBanHang, ten: 'Bán hàng POS', chiaTab: { goi: ['PL', 'PR'], q: 'tab', macDinh: 'pos', ds: [{ k: 'pos', ten: 'Bán hàng POS' }, { k: 'tay', ten: 'Bán hàng' }] } },
    // Bán hàng lập tay ngoài POS: tiệc, khách công ty; từ gói Plus (T52)
    // Web gói Pro ẩn tab này: lập tay nằm ở tab con Lập thủ công của Bán hàng 3.1.1 như Plus; điện thoại vẫn giữ mục riêng (T833)
    '3.1.7': { anTab: ['PL', 'PR'], voucher:{ ...NGOAI_POS, dongPos: true, rowsMau: () => phieuGocCoTt('3.1.7') } },   // phiếu mẫu đã thu có phiếu thu tham chiếu (T586)
    '3.1.2': { voucher: { ...HDB, rowsMau: hdbMau } },
    '3.1.3': { ten: 'Bán hàng nội bộ', voucher: { ...BNB_CFG, rowsMau: mauBnb } },   // bán nội bộ: mỗi phiếu tự sinh phiếu Mua nội bộ 4.1.7, tham chiếu hai chiều
    '3.1.4': { voucher: { prefix: 'TLB', doiTuong: 'kh', nhan: 'Khách hàng', them: 'Thêm phiếu trả lại', dong: 'hang', dongPos: true,   // cột như Bán hàng (T758)
      tien: [0, 0], nguon: 'FABi', soTT58: 'Sổ doanh thu bán hàng hoá, dịch vụ',
      dienGiai: ['Khách trả lại món làm sai', 'Huỷ đơn sau khi chốt ca'], noCo: [['5111', '1111', 'Giảm doanh thu hàng bán trả lại'], ['33311', '1111', 'Giảm thuế GTGT đầu ra']] } },
    '3.2.1': { report: { kieu: 'bangke', theoCn: true, theoGtgt: true, ...baoCaoBanHang } },
    '3.2.2': { kind: 'custom', comp: DoiSoat },
    '3.2.3': { report: { kieu: 'bangke', theoGtgt: true, ...baoCaoDoanhThu } },
    '3.2.4': { report: { kieu: 'bangke' } },
    '3.2.5': { report: SO_BO_SUNG['3.2.5'] },
  }, NGAN).filter(sc => !CHUYEN_DI.includes(sc.code ?? ''))), ...BAO_CAO_MOI],
}
export default banHang
