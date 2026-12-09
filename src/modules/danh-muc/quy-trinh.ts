// Sơ đồ khởi tạo danh mục kiểu hội tụ: nền tảng, chi phí, kho, hàng hoá, đối tượng, tiền, hạch toán cùng đổ về sẵn sàng nhập liệu (T146)
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Khởi tạo danh mục',
  danhSo: true,
  buoc: [],
  hoiTu: {
    lan: [
      {
        ten: 'Nền tảng', icon: 'chinhanh', nut: [
          { ten: 'Cửa hàng', icon: 'chinhanh', di: 'danh-muc/cua-hang' },
          { ten: 'Hệ thống tài khoản', icon: 'sotk', di: 'danh-muc/1-1' },
          { ten: 'Loại thuế', icon: 'loaithue', di: 'danh-muc/1-11' },
          { ten: 'Tiền tệ', icon: 'tiente', di: 'danh-muc/1-9' },
          { ten: 'Tỷ giá', icon: 'tygia', di: 'danh-muc/1-10' },
        ],
      },
      {
        ten: 'Chi phí', icon: 'receipt', nut: [
          { ten: 'Nhóm công việc', icon: 'congviec', di: 'danh-muc/nhom-cong-viec' },
          { ten: 'Công việc', icon: 'congviec', di: 'danh-muc/1-7' },
        ],
      },
      {
        ten: 'Kho', icon: 'khohang', nut: [
          { ten: 'Nhóm kho', icon: 'khohang', di: 'danh-muc/nhom-kho' },
          { ten: 'Kho', icon: 'khohang', di: 'danh-muc/1-8', tone: 'ivt' },
        ],
      },
      {
        ten: 'Hàng hoá', icon: 'hanghoa', nut: [
          { ten: 'Đơn vị tính', icon: 'dvt', di: 'danh-muc/1-3' },
          { ten: 'Nhóm hàng hoá', icon: 'hanghoa', di: 'danh-muc/nhom-hang-hoa' },
          { ten: 'Hàng hoá', icon: 'hanghoa', di: 'danh-muc/1-2', tone: 'fabi' },
          { ten: 'Quy đổi ĐVT', icon: 'quydoi', di: 'danh-muc/1-4' },
          { ten: 'Bảng giá', icon: 'banggia', di: 'danh-muc/1-14' },
        ],
      },
      {
        ten: 'Đối tượng', icon: 'users', nut: [
          { ten: 'Nhóm đối tượng', icon: 'users', di: 'danh-muc/nhom-doi-tuong' },
          { ten: 'Khách hàng, nhà cung cấp', icon: 'users', di: 'danh-muc/1-5' },
        ],
      },
      {
        ten: 'Tiền', icon: 'quytien', nut: [
          { ten: 'Quỹ tiền', icon: 'quytien', di: 'danh-muc/1-12' },
          { ten: 'Phương thức thanh toán', icon: 'quytien', di: 'danh-muc/phuong-thuc-thanh-toan' },
        ],
      },
      {
        ten: 'Hạch toán', icon: 'buttoan', nut: [
          { ten: 'Lý do', icon: 'lydo', di: 'danh-muc/1-16' },
        ],
      },
    ],
    ra: {
      ten: 'Sẵn sàng nhập liệu',
      icon: 'db',
      nut: [
        { ten: 'Số dư ban đầu', icon: 'db', di: 'tien/so-du-ban-dau' },
        { ten: 'Số dư ban đầu', icon: 'db', di: 'tong-hop/10-1-3' },
      ],
    },
  },
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Nền tảng',
      moTa: 'Thiết lập thông tin cửa hàng, tài khoản và thuế trước khi dùng.',
      rong: true,
      nut: [
        { ten: 'Cửa hàng', icon: 'chinhanh', di: 'danh-muc/cua-hang', moTa: 'Danh sách chi nhánh, điểm bán' },
        { ten: 'Hệ thống tài khoản', icon: 'sotk', di: 'danh-muc/1-1', moTa: 'Tài khoản dùng để hạch toán' },
        { ten: 'Loại thuế', icon: 'loaithue', di: 'danh-muc/1-11', moTa: 'Mức thuế suất khi mua bán' },
        { ten: 'Tiền tệ', icon: 'tiente', di: 'danh-muc/1-9', moTa: 'Đơn vị tiền dùng hạch toán' },
        { ten: 'Tỷ giá', icon: 'tygia', di: 'danh-muc/1-10', moTa: 'Tỷ giá quy đổi ngoại tệ' },
      ],
    },
    {
      ten: 'Chi phí và kho',
      moTa: 'Khai báo nhóm khoản mục chi phí và các kho lưu hàng.',
      nut: [
        { ten: 'Nhóm công việc', icon: 'congviec', di: 'danh-muc/nhom-cong-viec', moTa: 'Phân nhóm các khoản chi phí' },
        { ten: 'Công việc', icon: 'congviec', di: 'danh-muc/1-7', moTa: 'Mã công việc theo dõi chi phí' },
        { ten: 'Nhóm kho', icon: 'khohang', di: 'danh-muc/nhom-kho', moTa: 'Phân loại kho lưu trữ hàng' },
        { ten: 'Kho', icon: 'khohang', di: 'danh-muc/1-8', tone: 'ivt', moTa: 'Kho nguyên liệu, hàng hoá' },
      ],
    },
    {
      ten: 'Hàng hoá',
      moTa: 'Khai báo món bán, nguyên liệu, đơn vị tính và bảng giá.',
      rong: true,
      nut: [
        { ten: 'Đơn vị tính', icon: 'dvt', di: 'danh-muc/1-3', moTa: 'Đơn vị đo đếm hàng hoá' },
        { ten: 'Nhóm hàng hoá', icon: 'hanghoa', di: 'danh-muc/nhom-hang-hoa', moTa: 'Phân nhóm món ăn, nguyên liệu' },
        { ten: 'Hàng hoá', icon: 'hanghoa', di: 'danh-muc/1-2', tone: 'fabi', moTa: 'Món bán, nguyên vật liệu' },
        { ten: 'Quy đổi ĐVT', icon: 'quydoi', di: 'danh-muc/1-4', moTa: 'Quy đổi đơn vị nhập sang xuất' },
        { ten: 'Bảng giá', icon: 'banggia', di: 'danh-muc/1-14', moTa: 'Giá bán áp dụng theo cửa hàng' },
      ],
    },
    {
      ten: 'Đối tượng, tiền và hạch toán',
      moTa: 'Khai báo khách hàng, nhà cung cấp, quỹ tiền và lý do thu chi.',
      rong: true,
      nut: [
        { ten: 'Nhóm đối tượng', icon: 'users', di: 'danh-muc/nhom-doi-tuong', moTa: 'Phân nhóm khách, nhà cung cấp' },
        { ten: 'Khách hàng, nhà cung cấp', icon: 'users', di: 'danh-muc/1-5', moTa: 'Thông tin khách, nhà cung cấp' },
        { ten: 'Quỹ tiền', icon: 'quytien', di: 'danh-muc/1-12', moTa: 'Quỹ tiền mặt, tài khoản ngân hàng' },
        { ten: 'Phương thức thanh toán', icon: 'quytien', di: 'danh-muc/phuong-thuc-thanh-toan', moTa: 'Hình thức thu, chi tại quầy' },
        { ten: 'Lý do', icon: 'lydo', di: 'danh-muc/1-16', moTa: 'Lý do thu, chi, nhập, xuất' },
      ],
    },
    {
      ten: 'Sẵn sàng nhập liệu',
      moTa: 'Nhập số dư đầu kỳ trước khi bắt đầu lập phiếu.',
      nut: [
        { ten: 'Số dư ban đầu', icon: 'db', di: 'tong-hop/10-1-3', moTa: 'Nhập tồn, công nợ đầu kỳ' },
      ],
    },
  ],
  khongBaoCao: true,
  ghiChu: {
    tieuDe: 'Nguồn danh mục',
    dong: [
      ['Hàng hoá, nhóm hàng', 'FABi'],
      ['Cửa hàng, khách hàng', 'FABi'],
      ['Kho, nguyên vật liệu', 'iPOS Inventory'],
      ['Nhà cung cấp, công thức', 'iPOS Inventory'],
      ['Tài khoản, bút toán', 'iPOS Accounting'],
    ],
  },
  tienIch: ['tien-ich/11-3'],
}
