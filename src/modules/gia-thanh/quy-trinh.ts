// Quy trình tính giá thành theo bước đánh số, giống màn Giá thành của AMIS
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Quy trình tính giá thành',
  danhSo: true,
  buoc: [
    { chinh: { ten: 'Công thức chế biến', icon: 'book', di: 'kho/9-1-3' } },
    { chinh: { ten: 'Tính giá vốn nguyên vật liệu', icon: 'calc', di: 'kho/5-1-7' } },
    { chinh: { ten: 'Tập hợp chi phí', icon: 'layers', di: 'gia-thanh/9-2-1' } },
    { chinh: { ten: 'Phân bổ chi phí chung', icon: 'scale', di: 'gia-thanh/9-1-1' } },
    { chinh: { ten: 'Tính giá thành nhiều cấp', icon: 'giathanh', di: 'gia-thanh/9-1-2' } },
    { chinh: { ten: 'Báo cáo giá thành', icon: 'chart', di: 'gia-thanh/9-2-2' } },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Công thức chế biến',
      moTa: 'Khai báo định lượng nguyên liệu cho từng món bán.',
      nut: [
        { ten: 'Công thức chế biến', icon: 'book', di: 'kho/9-1-3', moTa: 'Định lượng nguyên liệu theo từng món' },
      ],
    },
    {
      ten: 'Tính giá vốn',
      moTa: 'Tính giá vốn nguyên liệu đã xuất dùng trong kỳ.',
      nut: [
        { ten: 'Tính giá vốn nguyên vật liệu', icon: 'calc', di: 'kho/5-1-7', moTa: 'Giá vốn nguyên liệu xuất kho' },
      ],
    },
    {
      ten: 'Tập hợp và phân bổ chi phí',
      moTa: 'Gom chi phí phát sinh rồi chia cho các món, bộ phận.',
      nut: [
        { ten: 'Tập hợp chi phí', icon: 'layers', di: 'gia-thanh/9-2-1', moTa: 'Gom chi phí nguyên liệu, nhân công' },
        { ten: 'Phân bổ chi phí chung', icon: 'scale', di: 'gia-thanh/9-1-1', moTa: 'Chia chi phí điện, nước, mặt bằng' },
      ],
    },
    {
      ten: 'Tính giá thành',
      moTa: 'Tính giá thành món qua nhiều công đoạn chế biến.',
      nut: [
        { ten: 'Tính giá thành nhiều cấp', icon: 'giathanh', di: 'gia-thanh/9-1-2', moTa: 'Giá thành món qua nhiều công đoạn' },
      ],
    },
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem chi tiết chi phí và giá thành từng món trong kỳ.',
      baoCao: true,
      nut: [
        { ten: 'Báo cáo giá thành', icon: 'chart', di: 'gia-thanh/9-2-2' },
        { ten: 'Tập hợp chi phí', icon: 'layers', di: 'gia-thanh/9-2-1' },
      ],
    },
  ],
  baoCao: ['9-2-1', '9-2-2', 'kho/5-2-6', 'kho/5-2-7', 'kho/5-2-5'],
  danhMuc: ['kho/9-1-3', 'danh-muc/1-7'],
}
