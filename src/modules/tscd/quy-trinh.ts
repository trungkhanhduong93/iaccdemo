// Sơ đồ tài sản cố định: mua, ghi tăng, khấu hao hằng tháng, điều chuyển, ngừng khấu hao, thanh lý
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Nghiệp vụ tài sản cố định',
  buoc: [
    { chinh: { ten: 'Hoá đơn mua tài sản', icon: 'doc', di: 'mua-hang/4-1-2/moi' } },
    { chinh: { ten: 'Ghi tăng TSCĐ', icon: 'building', di: 'tscd/7-1-1/moi' },
      duoi: [{ ten: 'Danh sách TSCĐ', icon: 'grid', di: 'tscd/7-1-1' }] },
    { chinh: { ten: 'Tính khấu hao', icon: 'calc', di: 'tscd/7-1-3' } },
    { chinh: { ten: 'Điều chuyển TSCĐ', icon: 'swap', di: 'tscd/7-1-1?viec=dc' },
      tren: [
        { ten: 'Đánh giá lại TSCĐ', icon: 'edit', di: 'tscd/7-1-1?viec=dg' },
        { ten: 'Ngừng khấu hao', icon: 'clock', di: 'tscd/7-1-1?viec=ngung' },
      ],
      duoi: [{ ten: 'Thanh lý TSCĐ', icon: 'trash', di: 'tscd/7-1-1?viec=tl' }] },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Mua tài sản',
      moTa: 'Nhận hoá đơn khi mua máy móc, thiết bị có giá trị lớn.',
      nut: [
        { ten: 'Hoá đơn mua tài sản', icon: 'doc', di: 'mua-hang/4-1-2/moi', taoMoi: 'mua-hang/4-1-2/moi', moTa: 'Ghi nhận hoá đơn mua thiết bị' },
      ],
    },
    {
      ten: 'Ghi tăng và theo dõi',
      moTa: 'Đưa tài sản mới vào sổ theo dõi nguyên giá và thời gian dùng.',
      nut: [
        { ten: 'Ghi tăng TSCĐ', icon: 'building', di: 'tscd/7-1-1/moi', taoMoi: 'tscd/7-1-1/moi', moTa: 'Mở thẻ theo dõi tài sản mới' },
        { ten: 'Danh sách TSCĐ', icon: 'grid', di: 'tscd/7-1-1', moTa: 'Xem nguyên giá và thời gian dùng' },
      ],
    },
    {
      ten: 'Tính khấu hao',
      moTa: 'Chia đều giá trị tài sản vào chi phí kinh doanh hằng tháng.',
      nut: [
        { ten: 'Tính khấu hao', icon: 'calc', di: 'tscd/7-1-3', moTa: 'Trích khấu hao tài sản theo tháng' },
      ],
    },
    {
      ten: 'Điều chuyển, thanh lý',
      moTa: 'Cập nhật khi chuyển nơi dùng, tạm ngừng khấu hao hoặc bán bỏ.',
      nut: [
        { ten: 'Đánh giá lại TSCĐ', icon: 'edit', di: 'tscd/7-1-1?viec=dg', taoMoi: 'tscd/7-1-1?viec=dg', moTa: 'Điều chỉnh nguyên giá, thời gian khấu hao' },
        { ten: 'Điều chuyển TSCĐ', icon: 'swap', di: 'tscd/7-1-1?viec=dc', taoMoi: 'tscd/7-1-1?viec=dc', moTa: 'Chuyển tài sản sang bộ phận khác' },
        { ten: 'Ngừng khấu hao', icon: 'clock', di: 'tscd/7-1-1?viec=ngung', taoMoi: 'tscd/7-1-1?viec=ngung', moTa: 'Tạm dừng trích khấu hao tài sản' },
        { ten: 'Thanh lý TSCĐ', icon: 'trash', di: 'tscd/7-1-1?viec=tl', taoMoi: 'tscd/7-1-1?viec=tl', moTa: 'Ghi giảm tài sản khi bán bỏ' },
      ],
    },
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem sổ tài sản cố định, báo cáo tăng giảm và bảng tính khấu hao theo kỳ.',
      baoCao: true,
      nut: [
        { ten: 'Sổ tài sản cố định', icon: 'book', di: 'tscd/7-2-1' },
        { ten: 'Tăng, giảm TSCĐ', icon: 'doc', di: 'tscd/7-2-2' },
        { ten: 'Bảng tính và phân bổ khấu hao', icon: 'calc', di: 'tscd/7-2-5' },
      ],
    },
  ],
  baoCao: ['7-2-1', '7-2-2', '7-2-5'],
  danhMuc: ['tscd/1-13', 'danh-muc/1-5'],
  tienIch: ['tien-ich/11-14'],
}
