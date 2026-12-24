// Sơ đồ nghiệp vụ mua hàng kiểu hội tụ như Thu chi (T63): nhập hàng, hoá đơn, trả lại, trả tiền nhà cung cấp, đối chiếu công nợ cùng đổ về sổ sách, báo cáo mua hàng
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Nghiệp vụ mua hàng',
  buoc: [],
  hoiTu: {
    lan: [
      { ten: 'Nhập hàng', tone: 'ok', nut: [
        { ten: 'Phiếu mua hàng', icon: 'truck', di: 'mua-hang/4-1-1/moi' },
        { ten: 'Mua hàng qua sơ chế', icon: 'chef', di: 'mua-hang/4-1-3/moi' },
      ] },
      { ten: 'Hoá đơn, trả lại', tone: 'info', nut: [
        { ten: 'Hoá đơn mua hàng', icon: 'doc', di: 'mua-hang/4-1-2/moi' },
        { ten: 'Trả lại hàng mua', icon: 'back', di: 'mua-hang/4-1-4/moi' },
      ] },
      { ten: 'Thanh toán', tone: 'err', nut: [
        { ten: 'Chi ngân hàng', icon: 'bank', di: 'tien/2-1-1/moi?loai=unc' },
        { ten: 'Chi tiền mặt', icon: 'cashout', di: 'tien/2-1-1/moi?loai=chi' },
      ] },
      { ten: 'Đối chiếu công nợ', tone: 'ad', nut: [
        { ten: 'Biên bản đối chiếu công nợ', icon: 'scale', di: 'tien/2-1-2/moi' },
      ] },
    ],
    ra: { ten: 'Sổ sách, báo cáo', nut: [
      { ten: 'Tổng hợp mua hàng theo NCC', icon: 'truck', di: 'mua-hang/4-2-2' },
      { ten: 'Chi tiết mua hàng', icon: 'doc', di: 'mua-hang/4-2-1' },
      { ten: 'Tổng hợp nhập', icon: 'box', di: 'mua-hang/4-2-4' },
      { ten: 'Chi tiết nhập', icon: 'filein', di: 'mua-hang/4-2-5' },
      { ten: 'Công nợ nhà cung cấp', icon: 'users', di: 'mua-hang/4-2-3' },
    ] },
  },
  // Gói Free (T262): bảng kê theo hàng hoá, tồn kho, nhập kho, công nợ nhà cung cấp
  raStandard: { ten: 'Sổ sách, báo cáo', nut: [
    { ten: 'Bảng kê chi tiết mua hàng', icon: 'doc', di: 'mua-hang/4-2-7' },
    { ten: 'Báo cáo xuất nhập tồn', icon: 'box', di: 'kho/5-2-3' },
    { ten: 'Tổng hợp nhập kho', icon: 'filein', di: 'kho/5-2-9' },
    { ten: 'Chi tiết nhập kho', icon: 'filein', di: 'kho/5-2-10' },
    { ten: 'Công nợ nhà cung cấp', icon: 'users', di: 'mua-hang/4-2-3' },
  ] },
  // Gói Free dùng sơ đồ bước theo kỳ (mẫu C, T367): nhận hàng -> trả tiền NCC -> công nợ -> báo cáo kho
  buocKyStandard: [
    {
      ten: 'Nhập hàng',
      moTa: 'Nhận nguyên liệu, thực phẩm từ nhà cung cấp về quán.',
      ghiChu: 'Phiếu mua hàng tự tăng tồn kho nguyên vật liệu và ghi nhận nợ phải trả.',
      nut: [
        { ten: 'Phiếu mua hàng', icon: 'truck', di: 'mua-hang/4-1-1/moi', taoMoi: 'mua-hang/4-1-1/moi', moTa: 'Nhập nguyên liệu, thực phẩm mua vào' },
      ],
    },
    {
      ten: 'Trả tiền nhà cung cấp',
      moTa: 'Thanh toán tiền hàng bằng tiền mặt hoặc chuyển khoản.',
      nut: [
        // Phiếu chi điền sẵn lý do CHI02 Thanh toán công nợ nhà cung cấp (T462)
        { ten: 'Chi tiền mặt', icon: 'cashout', di: 'tien/2-1-1/moi?loai=chi&ly=CHI02', taoMoi: 'tien/2-1-1/moi?loai=chi&ly=CHI02', chieu: 'ra', moTa: 'Trả tiền mặt cho người giao hàng' },
        { ten: 'Chi ngân hàng', icon: 'bank', di: 'tien/2-1-1/moi?loai=unc&ly=CHI02', taoMoi: 'tien/2-1-1/moi?loai=unc&ly=CHI02', chieu: 'ra', moTa: 'Chuyển khoản qua tài khoản ngân hàng' },
      ],
    },
    // Sổ sách, báo cáo đứng trước Theo dõi công nợ (T462)
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem chi tiết hàng đã mua và tình hình nhập tồn kho.',
      nut: [
        { ten: 'Bảng kê chi tiết mua hàng', icon: 'doc', di: 'mua-hang/4-2-7', moTa: 'Chi tiết từng mặt hàng đã mua' },
        { ten: 'Báo cáo xuất nhập tồn', icon: 'box', di: 'kho/5-2-3', moTa: 'Tồn kho nguyên vật liệu hiện tại' },
        { ten: 'Tổng hợp nhập kho', icon: 'filein', di: 'kho/5-2-9', moTa: 'Tổng lượng nhập theo từng mặt hàng' },
        { ten: 'Chi tiết nhập kho', icon: 'filein', di: 'kho/5-2-10', moTa: 'Chi tiết từng lần nhập hàng vào kho' },
      ],
    },
    {
      ten: 'Theo dõi công nợ',
      moTa: 'Kiểm tra số tiền còn nợ từng nhà cung cấp.',
      ghiChu: 'Xem chi tiết số tiền đã mua, số tiền đã trả và số còn nợ của từng bên.',
      nut: [
        { ten: 'Công nợ nhà cung cấp', icon: 'users', di: 'mua-hang/4-2-3', moTa: 'Số tiền còn nợ từng nhà cung cấp' },
      ],
    },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Nhập hàng',
      moTa: 'Nhận nguyên liệu, thực phẩm từ nhà cung cấp về quán.',
      ghiChu: 'Phiếu mua hàng tự tăng tồn kho nguyên vật liệu và ghi nhận nợ phải trả.',
      nut: [
        { ten: 'Phiếu mua hàng', icon: 'truck', di: 'mua-hang/4-1-1/moi', taoMoi: 'mua-hang/4-1-1/moi', moTa: 'Nhập nguyên liệu, thực phẩm mua vào' },
        { ten: 'Mua hàng qua sơ chế', icon: 'chef', di: 'mua-hang/4-1-3/moi', taoMoi: 'mua-hang/4-1-3/moi', moTa: 'Nhập nguyên liệu cần sơ chế trước' },
      ],
    },
    {
      ten: 'Hoá đơn, trả lại',
      moTa: 'Ghi hoá đơn đầu vào và lập phiếu trả hàng khi hàng lỗi.',
      nut: [
        { ten: 'Hoá đơn mua hàng', icon: 'doc', di: 'mua-hang/4-1-2/moi', taoMoi: 'mua-hang/4-1-2/moi', moTa: 'Nhập hoá đơn từ nhà cung cấp' },
        { ten: 'Trả lại hàng mua', icon: 'back', di: 'mua-hang/4-1-4/moi', taoMoi: 'mua-hang/4-1-4/moi', moTa: 'Trả hàng lỗi cho nhà cung cấp' },
      ],
    },
    {
      ten: 'Trả tiền nhà cung cấp',
      moTa: 'Thanh toán tiền hàng bằng tiền mặt hoặc chuyển khoản.',
      nut: [
        { ten: 'Chi tiền mặt', icon: 'cashout', di: 'tien/2-1-1/moi?loai=chi&ly=CHI02', taoMoi: 'tien/2-1-1/moi?loai=chi&ly=CHI02', chieu: 'ra', moTa: 'Trả tiền mặt cho người giao hàng' },
        { ten: 'Chi ngân hàng', icon: 'bank', di: 'tien/2-1-1/moi?loai=unc&ly=CHI02', taoMoi: 'tien/2-1-1/moi?loai=unc&ly=CHI02', chieu: 'ra', moTa: 'Chuyển khoản qua tài khoản ngân hàng' },
      ],
    },
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem chi tiết hàng đã mua và tình hình nhập tồn kho.',
      baoCao: true,
      nut: [
        { ten: 'Tổng hợp mua hàng theo NCC', icon: 'truck', di: 'mua-hang/4-2-2' },
        { ten: 'Chi tiết mua hàng', icon: 'doc', di: 'mua-hang/4-2-1' },
        { ten: 'Tổng hợp nhập', icon: 'box', di: 'mua-hang/4-2-4' },
        { ten: 'Chi tiết nhập', icon: 'filein', di: 'mua-hang/4-2-5' },
        { ten: 'Bảng kê chi tiết mua hàng', icon: 'doc', di: 'mua-hang/4-2-7' },
        { ten: 'Công nợ nhà cung cấp', icon: 'users', di: 'mua-hang/4-2-3' },
      ],
    },
    {
      ten: 'Theo dõi công nợ',
      moTa: 'Kiểm tra số tiền còn nợ từng nhà cung cấp.',
      ghiChu: 'Xem chi tiết số tiền đã mua, số tiền đã trả và số còn nợ của từng bên.',
      nut: [
        { ten: 'Công nợ nhà cung cấp', icon: 'users', di: 'mua-hang/4-2-3', moTa: 'Số tiền còn nợ từng nhà cung cấp' },
        { ten: 'Biên bản đối chiếu công nợ', icon: 'scale', di: 'tien/2-1-2/moi', taoMoi: 'tien/2-1-2/moi', moTa: 'Đối chiếu công nợ nhà cung cấp' },
      ],
    },
  ],
  baoCao: ['4-2-2', '4-2-8', '4-2-7', '4-2-4', '4-2-5', '4-2-3', 'thue/6-2-1', 'kho/5-2-2'],   // bỏ Sổ công nợ S4a-DNSN khỏi tab Báo cáo Mua hàng, PhuongXT 04/11/2026 (T729)
  danhMuc: ['danh-muc/1-5', 'danh-muc/1-2', 'danh-muc/1-14'],
  tienIch: ['tien-ich/11-4', 'tien-ich/11-10'],   // đồng bộ IVT nằm ở danh sách phiếu, chỉ gói Standard (QD146)
}
