// Sơ đồ tổng hợp: chứng từ nghiệp vụ khác, kiểm tra, kết chuyển, khoá sổ, báo cáo tài chính
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Nghiệp vụ tổng hợp',
  buoc: [
    { chinh: { ten: 'Chứng từ tổng hợp', icon: 'doc', di: 'tong-hop/10-1-1/moi' },
      tren: [{ ten: 'Số dư ban đầu', icon: 'db', di: 'tong-hop/10-1-3' }], },
    { chinh: { ten: 'Kiểm tra cuối kỳ', icon: 'check', di: 'tong-hop/10-1-4' },
      duoi: [{ ten: 'Cảnh báo số liệu', icon: 'alert', di: 'tien-ich/11-6' }] },
    { chinh: { ten: 'Kết chuyển cuối kỳ', icon: 'swap', di: 'tong-hop/10-1-5' } },
    { chinh: { ten: 'Khoá sổ', icon: 'shield', di: 'tong-hop/10-1-6' } },
    { chinh: { ten: 'Báo cáo tài chính', icon: 'chart', di: 'tong-hop/10-2-2' },
      tren: [{ ten: 'Báo cáo quản trị F&B', icon: 'pulse', di: 'tong-hop/10-3-1' }] },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Đầu kỳ và chứng từ khác',
      moTa: 'Nhập số dư đầu kỳ và các chứng từ phát sinh ngoài thu chi, mua bán.',
      nut: [
        { ten: 'Số dư ban đầu', icon: 'db', di: 'tong-hop/10-1-3', moTa: 'Nhập tồn, công nợ đầu kỳ' },
        { ten: 'Chứng từ tổng hợp', icon: 'doc', di: 'tong-hop/10-1-1/moi', taoMoi: 'tong-hop/10-1-1/moi', moTa: 'Lập bút toán điều chỉnh, tổng hợp' },
      ],
    },
    {
      ten: 'Kiểm tra số liệu',
      moTa: 'Rà soát chứng từ và các cảnh báo lệch số trước khi chốt sổ.',
      nut: [
        { ten: 'Kiểm tra cuối kỳ', icon: 'check', di: 'tong-hop/10-1-4', moTa: 'Đối chiếu chứng từ trước khoá sổ' },
        { ten: 'Cảnh báo số liệu', icon: 'alert', di: 'tien-ich/11-6', moTa: 'Cảnh báo chênh lệch, thiếu chứng từ' },
      ],
    },
    {
      ten: 'Kết chuyển cuối kỳ',
      moTa: 'Kết chuyển doanh thu và chi phí để tính lãi lỗ trong kỳ.',
      nut: [
        { ten: 'Kết chuyển cuối kỳ', icon: 'swap', di: 'tong-hop/10-1-5', moTa: 'Kết chuyển doanh thu, chi phí' },
      ],
    },
    {
      ten: 'Khoá sổ',
      moTa: 'Chốt sổ kế toán để tránh sửa nhầm số liệu kỳ đã qua.',
      nut: [
        { ten: 'Khoá sổ', icon: 'shield', di: 'tong-hop/10-1-6', moTa: 'Chốt số liệu, khoá kỳ kế toán' },
      ],
    },
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem báo cáo tài chính và báo cáo quản trị của quán.',
      baoCao: true,
      nut: [
        { ten: 'Báo cáo tài chính', icon: 'chart', di: 'tong-hop/10-2-2' },
        { ten: 'Báo cáo quản trị F&B', icon: 'pulse', di: 'tong-hop/10-3-1' },
      ],
    },
  ],
  baoCao: ['10-2-2', '10-2-3', '10-2-1', '10-2-4', '10-3-1'],
  danhMuc: ['danh-muc/1-1'],
  tienIch: ['tien-ich/11-6', 'tien-ich/11-12', 'tien-ich/11-14'],
}
