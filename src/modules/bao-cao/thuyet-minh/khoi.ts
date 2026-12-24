// Bản mẫu Thuyết minh BCTC: mục lục và các khối, mỗi khối một loại và một nguồn (T1133).
// Tên mục, câu soạn sẵn là nội dung mẫu, chưa đối chiếu mẫu B09-DN, B09-DNN gốc.
import type { CheDo } from '../../../app/che-do'

export interface OChu { k: string; t: string; mau?: string; dai?: boolean; chon?: string[]; batBuoc?: boolean }

/** Đối chiếu một dòng thuyết minh với một chỉ tiêu trên B01 hoặc B02 */
export interface DoiChieu { dong: string; mau: 'B01' | 'B02'; ma: string }

export type Khoi = { id: string; ten: string; nguon: string } & (
  /** Ô chữ: thông tin đơn vị tự điền hoặc chính sách soạn sẵn */
  | { loai: 'chu'; o: OChu[] }
  /** Bảng số cuối năm, đầu năm; dòng lấy từ mẫu công thức B09 theo tiền tố mã */
  | { loai: 'soDu' | 'phatSinh'; tienTo: string; doiChieu?: DoiChieu[] }
  /** Chia một dòng số dư theo đối tượng */
  | { loai: 'chiTiet'; dong: string; cotTen: string; ds: [string, number][] }
  /** Bảng tăng giảm: mỗi cột lấy một phần của một dòng số dư */
  | { loai: 'tangGiam'; cot: { t: string; dong: string; tiLe: number }[]; haoMon?: { t: string; dong: string; tiLe: number }[] }
  /** Bảng người dùng tự thêm dòng */
  | { loai: 'tuNhap'; cot: { t: string; so?: boolean }[] }
)

export interface Muc { id: string; ten: string; khoi: Khoi[] }

const NHAP = 'Đơn vị nhập'
const SO_CAI = 'Sổ cái, theo công thức B09'

export function mucThuyetMinh(cheDo: CheDo, dv: { ten: string; mst: string; diaChi: string }): Muc[] {
  const tt99 = cheDo === 'TT99'
  const thongTu = tt99 ? 'Thông tư 99/2025/TT-BTC' : 'Thông tư 133/2016/TT-BTC'
  const soDu = (id: string, ten: string, tienTo: string, doiChieu?: DoiChieu[]): Khoi => ({ id, ten, nguon: SO_CAI, loai: 'soDu', tienTo, doiChieu })
  const phatSinh = (id: string, ten: string, tienTo: string, doiChieu?: DoiChieu[]): Khoi => ({ id, ten, nguon: SO_CAI, loai: 'phatSinh', tienTo, doiChieu })
  const chiTiet = (id: string, ten: string, dong: string, cotTen: string, ds: [string, number][]): Khoi =>
    ({ id, ten, nguon: 'Số mẫu: chia số dư theo tỷ lệ, chưa có sổ theo đối tượng', loai: 'chiTiet', dong, cotTen, ds })

  return [
    { id: 'I', ten: 'Đặc điểm hoạt động của doanh nghiệp', khoi: [
      { id: 'dn', ten: 'Thông tin đơn vị', nguon: 'Thông tin đơn vị', loai: 'chu', o: [
        { k: 'ten', t: 'Tên đơn vị', mau: dv.ten, batBuoc: true },
        { k: 'mst', t: 'Mã số thuế', mau: dv.mst, batBuoc: true },
        { k: 'diaChi', t: 'Địa chỉ', mau: dv.diaChi, batBuoc: true },
        { k: 'soHuu', t: 'Hình thức sở hữu vốn', chon: ['Công ty TNHH một thành viên', 'Công ty TNHH hai thành viên trở lên', 'Công ty cổ phần', 'Doanh nghiệp tư nhân'], batBuoc: true },
        { k: 'linhVuc', t: 'Lĩnh vực kinh doanh', mau: 'Dịch vụ ăn uống', batBuoc: true },
        { k: 'nganh', t: 'Ngành nghề kinh doanh', batBuoc: true },
        { k: 'chuKy', t: 'Chu kỳ sản xuất, kinh doanh thông thường', mau: 'Không quá 12 tháng' },
        { k: 'dacDiem', t: 'Đặc điểm trong năm ảnh hưởng đến báo cáo tài chính', dai: true },
      ] },
    ] },
    { id: 'II', ten: 'Kỳ kế toán, đơn vị tiền tệ sử dụng trong kế toán', khoi: [
      { id: 'ky', ten: 'Kỳ kế toán, đơn vị tiền tệ', nguon: 'Cấu hình kế toán', loai: 'chu', o: [
        { k: 'kyKt', t: 'Kỳ kế toán năm', mau: 'Từ ngày 01/01 đến ngày 31/12', batBuoc: true },
        { k: 'tien', t: 'Đơn vị tiền tệ', mau: 'Đồng Việt Nam (VND)', batBuoc: true },
      ] },
    ] },
    { id: 'III', ten: 'Chuẩn mực và chế độ kế toán áp dụng', khoi: [
      { id: 'cm', ten: 'Chế độ kế toán áp dụng', nguon: 'Câu soạn sẵn theo chế độ', loai: 'chu', o: [
        { k: 'cheDo', t: 'Chế độ kế toán', mau: `Doanh nghiệp áp dụng chế độ kế toán theo ${thongTu}.`, dai: true, batBuoc: true },
        { k: 'tuanThu', t: 'Tuyên bố tuân thủ', mau: 'Báo cáo tài chính được lập và trình bày phù hợp với chuẩn mực kế toán, chế độ kế toán và các quy định pháp lý có liên quan.', dai: true, batBuoc: true },
      ] },
    ] },
    { id: 'IV', ten: 'Các chính sách kế toán áp dụng', khoi: [
      { id: 'cs', ten: 'Chính sách kế toán', nguon: 'Câu soạn sẵn, đơn vị chọn', loai: 'chu', o: [
        { k: 'tien', t: 'Ghi nhận tiền và tương đương tiền', mau: 'Tiền gồm tiền mặt, tiền gửi không kỳ hạn. Tương đương tiền là khoản đầu tư thời hạn thu hồi không quá 3 tháng.', dai: true, batBuoc: true },
        { k: 'giaXuat', t: 'Phương pháp tính giá hàng tồn kho', chon: ['Bình quân gia quyền', 'Nhập trước, xuất trước', 'Thực tế đích danh'], batBuoc: true },
        { k: 'hangTon', t: 'Phương pháp hạch toán hàng tồn kho', chon: ['Kê khai thường xuyên', 'Kiểm kê định kỳ'], batBuoc: true },
        { k: 'khauHao', t: 'Phương pháp khấu hao tài sản cố định', chon: ['Đường thẳng', 'Số dư giảm dần có điều chỉnh', 'Theo số lượng, khối lượng sản phẩm'], batBuoc: true },
        { k: 'doanhThu', t: 'Nguyên tắc ghi nhận doanh thu', mau: 'Doanh thu bán hàng ghi nhận khi hàng hoá, món ăn đã giao cho khách và đơn vị được quyền thu tiền.', dai: true, batBuoc: true },
      ] },
    ] },
    { id: 'V', ten: 'Thông tin bổ sung cho Báo cáo tình hình tài chính', khoi: [
      soDu('V01', 'Tiền', 'V01', [{ dong: 'V01.5', mau: 'B01', ma: '110' }]),
      soDu('V02', 'Đầu tư tài chính', 'V02'),
      soDu('V03', 'Phải thu của khách hàng', 'V03', [{ dong: 'V03.1', mau: 'B01', ma: '131' }]),
      chiTiet('V03c', 'Phải thu chi tiết theo khách hàng', 'V03.1', 'Khách hàng', [['Công ty TNHH Sự kiện Sao Việt', 0.42], ['Ứng dụng giao đồ ăn', 0.33], ['Khách hàng khác', 0.25]]),
      soDu('V04', 'Phải thu khác', 'V04'),
      soDu('V05', 'Hàng tồn kho', 'V05', [{ dong: 'V05.10', mau: 'B01', ma: '140' }]),
      soDu('V06', 'Tài sản cố định hữu hình', 'V06'),
      { id: 'V06tg', ten: 'Tăng giảm tài sản cố định hữu hình', nguon: 'Số mẫu: chia số dư theo loại tài sản, chưa nối sổ tài sản', loai: 'tangGiam',
        cot: [{ t: 'Máy móc, thiết bị', dong: 'V06.1', tiLe: 0.55 }, { t: 'Phương tiện vận tải', dong: 'V06.1', tiLe: 0.25 }, { t: 'Thiết bị quản lý', dong: 'V06.1', tiLe: 0.2 }],
        haoMon: [{ t: 'Máy móc, thiết bị', dong: 'V06.2', tiLe: 0.55 }, { t: 'Phương tiện vận tải', dong: 'V06.2', tiLe: 0.25 }, { t: 'Thiết bị quản lý', dong: 'V06.2', tiLe: 0.2 }] },
      soDu('V07', 'Tài sản cố định vô hình', 'V07'),
      soDu('V08', 'Chi phí trả trước', 'V08'),
      soDu('V09', 'Phải trả người bán', 'V09', [{ dong: 'V09.1', mau: 'B01', ma: '311' }]),
      chiTiet('V09c', 'Phải trả chi tiết theo người bán', 'V09.1', 'Người bán', [['Công ty TNHH Thực phẩm An Tâm', 0.46], ['Công ty CP Cà phê Cao Nguyên', 0.31], ['Người bán khác', 0.23]]),
      soDu('V10', 'Thuế và các khoản phải nộp Nhà nước', 'V10'),
      soDu('V11', 'Phải trả người lao động', 'V11', [{ dong: 'V11.1', mau: 'B01', ma: tt99 ? '315' : '314' }]),
      soDu('V12', 'Chi phí phải trả', 'V12'),
      soDu('V13', 'Vay và nợ thuê tài chính', 'V13'),
      { id: 'V13c', ten: 'Chi tiết khoản vay', nguon: NHAP, loai: 'tuNhap', cot: [{ t: 'Bên cho vay' }, { t: 'Lãi suất, kỳ hạn' }, { t: 'Cuối năm', so: true }, { t: 'Đầu năm', so: true }] },
      soDu('V14', 'Vốn chủ sở hữu', 'V14'),
      { id: 'V14tg', ten: 'Biến động vốn chủ sở hữu', nguon: 'Sổ cái: chênh lệch số dư đầu năm, cuối năm', loai: 'tangGiam',
        cot: [{ t: 'Vốn góp', dong: 'V14.1', tiLe: 1 }, { t: 'Thặng dư vốn', dong: 'V14.2', tiLe: 1 }, { t: 'Các quỹ', dong: 'V14.5', tiLe: 1 }, { t: 'Lợi nhuận chưa phân phối', dong: 'V14.6', tiLe: 1 }] },
    ] },
    { id: 'VI', ten: 'Thông tin bổ sung cho Báo cáo kết quả hoạt động kinh doanh', khoi: [
      phatSinh('VI01', 'Doanh thu bán hàng và cung cấp dịch vụ', 'VI01', [{ dong: 'VI01.7', mau: 'B02', ma: '01' }]),
      phatSinh('VI02', 'Các khoản giảm trừ doanh thu', 'VI02'),
      phatSinh('VI03', 'Giá vốn, doanh thu và chi phí khác', 'VI', [{ dong: 'VI03', mau: 'B02', ma: '11' }]),
    ] },
    { id: 'VII', ten: 'Thông tin bổ sung cho Báo cáo lưu chuyển tiền tệ', khoi: [
      { id: 'VII', ten: 'Giao dịch không bằng tiền ảnh hưởng đến lưu chuyển tiền tệ', nguon: NHAP, loai: 'tuNhap', cot: [{ t: 'Nội dung' }, { t: 'Năm nay', so: true }, { t: 'Năm trước', so: true }] },
    ] },
    { id: 'VIII', ten: 'Những thông tin khác', khoi: [
      { id: 'lq', ten: 'Giao dịch với các bên liên quan', nguon: NHAP, loai: 'tuNhap', cot: [{ t: 'Bên liên quan' }, { t: 'Quan hệ' }, { t: 'Nội dung giao dịch' }, { t: 'Giá trị', so: true }] },
      { id: 'khac', ten: 'Nợ tiềm tàng, sự kiện sau ngày kết thúc kỳ kế toán', nguon: NHAP, loai: 'chu', o: [
        { k: 'noTiemTang', t: 'Nợ tiềm tàng, khoản cam kết', dai: true },
        { k: 'suKien', t: 'Sự kiện phát sinh sau ngày kết thúc kỳ kế toán năm', dai: true },
      ] },
    ] },
  ]
}
