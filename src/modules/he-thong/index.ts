// Phân hệ Hệ thống: không có trong Excel tính năng, gói nào cũng mở (trừ nhật ký thao tác)
import type { ModuleDef } from '../types'
import { CauHinh, GoiThueBao, NguoiDung, PhanQuyen, ThongTinDonVi } from './HeThong'
import { CauHinhBaoCao } from './cong-thuc-bao-cao/CauHinhBaoCao'
import { NhatKyThaoTac } from '../tien-ich/TienIch'
import { KhoaSoStandard } from '../tong-hop/KhoaSoStandard'

const heThong: ModuleDef = {
  key: 'he-thong', ten: 'Hệ thống', ngan: 'Hệ thống', icon: 'cog',
  mota: 'Người sử dụng, phân quyền, gói thuê bao, cấu hình',
  screens: [
    // Gói Free ẩn Người sử dụng, Vai trò và phân quyền (T472)
    { slug: 'nguoi-dung', ten: 'Người sử dụng', nhom: 'Quản trị', goi: ['PL', 'PR'], kind: 'custom', comp: NguoiDung },
    { slug: 'phan-quyen', ten: 'Chức vụ và phân quyền', nhom: 'Quản trị', goi: ['PL', 'PR'], kind: 'custom', comp: PhanQuyen },
    { slug: 'thong-tin', ten: 'Thông tin đơn vị', nhom: 'Cài đặt', kind: 'custom', comp: ThongTinDonVi },
    { slug: 'cau-hinh', ten: 'Cấu hình kế toán', nhom: 'Cài đặt', kind: 'custom', comp: CauHinh },
    // Màn tạm công thức báo cáo gói Pro (T1057); T1058 dời vào tab Cấu hình kế toán
    { slug: 'cong-thuc-bao-cao', ten: 'Công thức báo cáo', nhom: 'Cài đặt', goi: ['PR'], kind: 'custom', comp: CauHinhBaoCao },
    // Gói Free: Khoá sổ là tab riêng trong Hệ thống, gói khác dùng Khoá sổ 10.1.6 ở Tổng hợp (T315)
    { slug: 'khoa-so', ten: 'Khoá sổ', nhom: 'Cài đặt', goi: ['S', 'PL'], kind: 'custom', comp: KhoaSoStandard },
    // Gói thuê bao xuống tab cuối (T472); gói Standard ẩn tab, vẫn mở từ nút Nâng cấp, nhãn gói
    { slug: 'goi-thue-bao', ten: 'Gói thuê bao', nhom: 'Thuê bao', anTab: ['S'], kind: 'custom', comp: GoiThueBao },
    // Nhật ký thao tác xuống tab cuối cùng
    { slug: 'nhat-ky', ten: 'Nhật ký thao tác', nhom: 'Quản trị', can: ['X2'], kind: 'custom', comp: NhatKyThaoTac },
  ],
}
export default heThong
