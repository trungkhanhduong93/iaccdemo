// Luồng dữ liệu tự động giữa FABi, iPOS Inventory, hoá đơn, ngân hàng, cơ quan thuế và IACC Cloud
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Luồng dữ liệu tự động',
  buoc: [
    // Bỏ Đồng bộ bán hàng FABi 11.1, Xuất kho theo định lượng 11.2 (T100)
    { chinh: { ten: 'Đồng bộ kho iPOS Inventory', icon: 'box', di: 'tien-ich/11-3', tone: 'ivt' } },
    { chinh: { ten: 'Nhận hoá đơn đầu vào', icon: 'mail', di: 'tien-ich/11-4', tone: 'hd' } },
    { chinh: { ten: 'Đối soát tự động', icon: 'scale', di: 'tien-ich/11-7' },
      duoi: [{ ten: 'Khớp sao kê ngân hàng', icon: 'bank', di: 'tien-ich/11-8' }] },
    { chinh: { ten: 'Duyệt chứng từ', icon: 'check', di: 'tien-ich/11-5' },
      duoi: [{ ten: 'AI nhập liệu', icon: 'sparkle', di: 'tien-ich/11-10' }] },
    { chinh: { ten: 'Cảnh báo cuối kỳ', icon: 'alert', di: 'tien-ich/11-6' },
      duoi: [{ ten: 'Nộp qua cơ quan thuế', icon: 'send', di: 'tien-ich/11-9' }] },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Lấy dữ liệu đầu vào',
      moTa: 'Nhận dữ liệu xuất nhập kho và hoá đơn đầu vào từ hệ thống liên kết.',
      nut: [
        { ten: 'Đồng bộ kho iPOS Inventory', icon: 'box', di: 'tien-ich/11-3', tone: 'ivt', moTa: 'Kéo phiếu kho từ iPOS Inventory' },
        { ten: 'Nhận hoá đơn đầu vào', icon: 'mail', di: 'tien-ich/11-4', tone: 'hd', moTa: 'Tải hoá đơn mua hàng tự động' },
      ],
    },
    {
      ten: 'Đối soát tự động',
      moTa: 'Đối chiếu số liệu chứng từ với sao kê ngân hàng để bắt giao dịch lệch.',
      nut: [
        { ten: 'Đối soát tự động', icon: 'scale', di: 'tien-ich/11-7', moTa: 'So khớp chứng từ giữa các nguồn' },
        { ten: 'Khớp sao kê ngân hàng', icon: 'bank', di: 'tien-ich/11-8', moTa: 'Khớp giao dịch theo sao kê' },
      ],
    },
    {
      ten: 'Nhập liệu và duyệt chứng từ',
      moTa: 'Dùng AI đọc hoá đơn để lập nháp rồi kiểm tra, duyệt ghi sổ.',
      nut: [
        { ten: 'Duyệt chứng từ', icon: 'check', di: 'tien-ich/11-5', moTa: 'Kiểm tra và duyệt chứng từ chờ' },
        { ten: 'AI nhập liệu', icon: 'sparkle', di: 'tien-ich/11-10', moTa: 'Đọc ảnh, file hoá đơn thành phiếu' },
      ],
    },
    {
      ten: 'Kiểm tra và nộp thuế',
      moTa: 'Kiểm tra cảnh báo sai sót cuối kỳ trước khi nộp tờ khai thuế.',
      nut: [
        { ten: 'Cảnh báo cuối kỳ', icon: 'alert', di: 'tien-ich/11-6', moTa: 'Báo lỗi thiếu, lệch trước khi chốt' },
        { ten: 'Nộp qua cơ quan thuế', icon: 'send', di: 'tien-ich/11-9', moTa: 'Gửi tờ khai thuế qua mạng' },
      ],
    },
  ],
  ghiChu: { tieuDe: 'Kết nối', dong: [['FABi', 'Đồng bộ 14:20', 'ok'], ['iPOS Inventory', 'Đồng bộ 14:00', 'ok'], ['iPOS Invoice', 'Đã kết nối', 'ok'],
    ['Ngân hàng', '5 giao dịch chờ khớp', 'warn'], ['Cơ quan thuế', 'Chữ ký số hạn 12/2027', 'ok']] },
  tienIch: ['tien-ich/11-11', 'tien-ich/11-12', 'tien-ich/11-13', 'tien-ich/11-14'],
}
