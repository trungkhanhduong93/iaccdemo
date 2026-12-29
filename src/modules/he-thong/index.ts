// Phân hệ Hệ thống: không có trong Excel tính năng, gói nào cũng mở (trừ nhật ký thao tác)
import type { ModuleDef } from '../types'
import { CauHinh, GoiThueBao, NguoiDung, PhanQuyen, ThongTinDonVi } from './HeThong'
import { NhatKyThaoTac } from '../tien-ich/TienIch'
import { KhoaSo } from '../tong-hop/KhoaSoPro'

const heThong: ModuleDef = {
  key: 'he-thong', ten: 'Hệ thống', ngan: 'Hệ thống', icon: 'cog',
  mota: 'Người sử dụng, phân quyền, gói thuê bao, cấu hình',
  screens: [
    // Gói Free ẩn Người sử dụng, Vai trò và phân quyền (T472)
    { slug: 'nguoi-dung', ten: 'Người sử dụng', nhom: 'Quản trị', goi: ['PL', 'PR'], kind: 'custom', comp: NguoiDung },
    { slug: 'phan-quyen', ten: 'Chức vụ và phân quyền', nhom: 'Quản trị', goi: ['PL', 'PR'], kind: 'custom', comp: PhanQuyen },
    { slug: 'thong-tin', ten: 'Thông tin đơn vị', nhom: 'Cài đặt', kind: 'custom', comp: ThongTinDonVi },
    { slug: 'cau-hinh', ten: 'Cấu hình kế toán', nhom: 'Cài đặt', kind: 'custom', comp: CauHinh },
    // Khoá sổ ở Hệ thống cho mọi gói (T315, T721); gói Pro có màn riêng, khoá theo cửa hàng, MST, phân hệ (T478, QD160)
    { slug: 'khoa-so', ten: 'Khoá sổ', nhom: 'Cài đặt', kind: 'custom', comp: KhoaSo },
    // Gói thuê bao xuống tab cuối (T472); mọi gói đều hiện, gói Standard từ T1143 (QD148)
    { slug: 'goi-thue-bao', ten: 'Gói thuê bao', nhom: 'Thuê bao', kind: 'custom', comp: GoiThueBao },
    // Nhật ký thao tác xuống tab cuối cùng
    { slug: 'nhat-ky', ten: 'Nhật ký thao tác', nhom: 'Quản trị', can: ['X2'], kind: 'custom', comp: NhatKyThaoTac },
  ],
}
export default heThong
