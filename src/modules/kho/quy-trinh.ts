// Sơ đồ nghiệp vụ kho: nhập, sơ chế và chế biến, xuất, kiểm kê, tính giá vốn
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Nghiệp vụ kho',
  buoc: [
    { ten: 'Nhập kho', chinh: { ten: 'Phiếu nhập kho', icon: 'filein', di: 'kho/5-1-1/moi' },
      tren: [{ ten: 'Phiếu mua hàng', icon: 'truck', di: 'mua-hang/4-1-1/moi' }],
      // Điều chuyển tách ba phiếu (T155): nhập từ cửa hàng khác, chuyển giữa các kho cùng cửa hàng; xuất sang cửa hàng khác ở bước Xuất kho
      // Nhập điều chuyển chỉ sinh từ phiếu xuất nên mở danh sách, không mở phiếu mới (T748)
      duoi: [{ ten: 'Nhập điều chuyển', icon: 'filein', di: 'kho/5-1-4-2' }, { ten: 'Xuất chuyển kho', icon: 'swap', di: 'kho/5-1-4-3/moi' }] },
    // Sản xuất theo IVT (T152): sơ chế tách, chế biến gộp; phiếu nhập tham chiếu phiếu xuất. Hai màn công thức ở hàng Danh mục liên quan
    { ten: 'Sơ chế, chế biến', chinh: { ten: 'Xuất sản xuất', icon: 'flask', di: 'kho/5-1-3/moi' },
      tren: [{ ten: 'Xuất sơ chế', icon: 'chef', di: 'kho/5-1-6/moi' }, { ten: 'Nhập sơ chế', icon: 'chef', di: 'kho/5-1-6-2/moi' }],
      duoi: [{ ten: 'Nhập sản phẩm', icon: 'filein', di: 'kho/5-1-3-2/moi' }] },
    { ten: 'Xuất kho', chinh: { ten: 'Bán hàng POS', icon: 'pos', di: 'ban-hang/5-1-2/moi' },
      tren: [{ ten: 'Xuất bán hàng', icon: 'cart', di: 'kho/5-1-2-2/moi' }, { ten: 'Xuất điều chuyển', icon: 'truck', di: 'kho/5-1-4/moi' }],
      duoi: [{ ten: 'Xuất huỷ', icon: 'trash', di: 'kho/5-1-2-3/moi' }, { ten: 'Xuất khác', icon: 'more', di: 'kho/5-1-2-4/moi' }] },
    { ten: 'Kiểm kê', chinh: { ten: 'Kiểm kê kho', icon: 'clipboard', di: 'kho/5-1-10/moi' },
      duoi: [{ ten: 'Định mức tồn kho', icon: 'chart', di: 'kho/5-1-13' }] },
    { ten: 'Tính giá', chinh: { ten: 'Tính giá vốn', icon: 'calc', di: 'kho/5-1-7' },
      tren: [{ ten: 'Bổ sung giá nhập', icon: 'edit', di: 'kho/5-1-11/moi' }],
      duoi: [{ ten: 'Giá thành đơn giản', icon: 'flask', di: 'kho/5-1-8' }] },
  ],
  // Gói Free (T267): sơ đồ hội tụ như Thu chi, Mua hàng; các làn nghiệp vụ đổ về Sổ sách, báo cáo
  moTaStandard: 'Theo dõi nhập xuất tồn nguyên vật liệu, hàng hoá và kiểm kê thực tế theo kỳ.',
  hoiTuStandard: {
    lan: [
      { ten: 'Nhập hàng', tone: 'ok', nut: [
        { ten: 'Mua hàng', icon: 'truck', di: 'mua-hang/4-1-1' },
      ] },
      { ten: 'Xuất hàng', tone: 'err', nut: [
        { ten: 'Bán hàng', icon: 'pos', di: 'ban-hang/3-1-1' },
      ] },
      { ten: 'Kiểm kê', tone: 'info', nut: [
        { ten: 'Tồn hệ thống', icon: 'box', di: '', tone: 'kq' },
        { ten: 'Kiểm kê kho', icon: 'clipboard', di: 'kho/5-1-10', noi: 'so sánh' },
        { ten: 'Xuất điều chỉnh', icon: 'xuatkho', di: 'kho/dieu-chinh?loai=xdc' },
        { ten: 'Nhập điều chỉnh', icon: 'nhapkho', di: 'kho/dieu-chinh?loai=ndc' },
      ] },
    ],
    ra: { ten: 'Sổ sách, báo cáo', nut: [
      { ten: 'Báo cáo xuất nhập tồn', icon: 'box', di: 'kho/5-2-3' },
      { ten: 'Báo cáo kiểm kê', icon: 'clipboard', di: 'kho/5-2-15' },
      { ten: 'Tổng hợp xuất kho', icon: 'xuatkho', di: 'kho/5-2-11' },
      { ten: 'Chi tiết xuất kho', icon: 'xuatkho', di: 'kho/5-2-12' },
      { ten: 'Tổng hợp nhập kho', icon: 'nhapkho', di: 'kho/5-2-9' },
      { ten: 'Chi tiết nhập kho', icon: 'nhapkho', di: 'kho/5-2-10' },
    ] },
  },
  // Gói Free (T368): sơ đồ bước theo kỳ (mẫu C), ưu tiên trên hoiTuStandard
  buocKyStandard: [
    {
      ten: 'Nhập xuất hằng ngày',
      moTa: 'Ghi nhận hàng mua vào và hàng bán ra mỗi ngày.',
      ghiChu: 'Hàng nhập theo hoá đơn và xuất bán tự động qua máy thu ngân POS.',
      nut: [
        { ten: 'Mua hàng', icon: 'truck', di: 'mua-hang/4-1-1', taoMoi: 'mua-hang/4-1-1/moi', chieu: 'vao', moTa: 'Nhập hàng từ nhà cung cấp' },
        { ten: 'Bán hàng', icon: 'pos', di: 'ban-hang/3-1-1', chieu: 'ra', moTa: 'Xuất kho theo đơn bán POS' },
      ],
    },
    {
      ten: 'Kiểm kê kho',
      moTa: 'So sánh tồn trên máy với hàng thực tế để xử lý thừa thiếu.',
      ghiChu: 'Định kỳ kiểm đếm để bù trừ chênh lệch và chống thất thoát.',
      nut: [
        { ten: 'Tồn hệ thống', icon: 'box', di: '', tone: 'kq', moTa: 'Số lượng máy tính đang tính' },
        { ten: 'Kiểm kê kho', icon: 'clipboard', di: 'kho/5-1-10', noi: 'so sánh', taoMoi: 'kho/5-1-10/moi', moTa: 'Đếm số lượng thực tế tại kho' },
        { ten: 'Xuất điều chỉnh', icon: 'xuatkho', di: 'kho/dieu-chinh?loai=xdc', chieu: 'noi', moTa: 'Ghi giảm khi hàng thực tế thiếu' },
        { ten: 'Nhập điều chỉnh', icon: 'nhapkho', di: 'kho/dieu-chinh?loai=ndc', chieu: 'noi', moTa: 'Ghi tăng khi hàng thực tế thừa' },
      ],
    },
    // Bỏ bước Theo dõi nhập xuất (Tổng hợp, Chi tiết nhập, xuất kho), PhuongXT 20/10/2026 (T509)
    {
      ten: 'Báo cáo tồn kho',
      moTa: 'Xem tồn kho tổng thể và kết quả sau khi kiểm đếm.',
      ghiChu: 'Nắm lượng tồn để chủ động đặt hàng và quản lý hao hụt.',
      nut: [
        { ten: 'Báo cáo xuất nhập tồn', icon: 'box', di: 'kho/5-2-3', moTa: 'Tồn đầu, nhập xuất và tồn cuối kỳ' },
        { ten: 'Báo cáo kiểm kê', icon: 'clipboard', di: 'kho/5-2-15', moTa: 'Chi tiết chênh lệch thừa thiếu' },
      ],
    },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Nhập xuất hằng ngày',
      moTa: 'Ghi nhận hàng nhập về và xuất bán mỗi ngày.',
      ghiChu: 'Hàng nhập theo hoá đơn và xuất bán qua máy thu ngân hoặc phiếu kho.',
      rong: true,
      nut: [
        { ten: 'Mua hàng', icon: 'truck', di: 'mua-hang/4-1-1', taoMoi: 'mua-hang/4-1-1/moi', chieu: 'vao', moTa: 'Nhập hàng từ nhà cung cấp' },
        { ten: 'Phiếu nhập kho', icon: 'filein', di: 'kho/5-1-1/moi', taoMoi: 'kho/5-1-1/moi', chieu: 'vao', moTa: 'Nhập hàng thẳng vào kho cửa hàng' },
        { ten: 'Nhập điều chuyển', icon: 'filein', di: 'kho/5-1-4-2', chieu: 'vao', moTa: 'Nhận hàng chuyển từ cửa hàng khác' },
        { ten: 'Xuất chuyển kho', icon: 'swap', di: 'kho/5-1-4-3/moi', taoMoi: 'kho/5-1-4-3/moi', chieu: 'noi', moTa: 'Chuyển hàng giữa các kho nội bộ' },
        { ten: 'Bán hàng', icon: 'pos', di: 'ban-hang/3-1-1', chieu: 'ra', moTa: 'Xuất kho theo đơn bán POS' },
        { ten: 'Bán hàng POS', icon: 'pos', di: 'ban-hang/5-1-2/moi', taoMoi: 'ban-hang/5-1-2/moi', chieu: 'ra', moTa: 'Xuất kho từ máy thu ngân POS' },
        { ten: 'Xuất bán hàng', icon: 'cart', di: 'kho/5-1-2-2/moi', taoMoi: 'kho/5-1-2-2/moi', chieu: 'ra', moTa: 'Lập phiếu xuất giao cho khách mua' },
        { ten: 'Xuất điều chuyển', icon: 'truck', di: 'kho/5-1-4/moi', taoMoi: 'kho/5-1-4/moi', chieu: 'noi', moTa: 'Chuyển hàng sang cửa hàng khác' },
        { ten: 'Xuất huỷ', icon: 'trash', di: 'kho/5-1-2-3/moi', taoMoi: 'kho/5-1-2-3/moi', chieu: 'ra', moTa: 'Ghi giảm hàng hỏng, hết hạn' },
        { ten: 'Xuất khác', icon: 'more', di: 'kho/5-1-2-4/moi', taoMoi: 'kho/5-1-2-4/moi', chieu: 'ra', moTa: 'Xuất dùng nội bộ hoặc biếu tặng' },
      ],
    },
    {
      ten: 'Sơ chế, chế biến',
      moTa: 'Chuyển nguyên liệu thô thành đồ sơ chế hoặc thành phẩm.',
      ghiChu: 'Xuất nguyên liệu rồi nhập lại thành phẩm theo công thức.',
      nut: [
        { ten: 'Xuất sơ chế', icon: 'chef', di: 'kho/5-1-6/moi', taoMoi: 'kho/5-1-6/moi', chieu: 'noi', moTa: 'Xuất nguyên liệu để sơ chế' },
        { ten: 'Nhập sơ chế', icon: 'chef', di: 'kho/5-1-6-2/moi', taoMoi: 'kho/5-1-6-2/moi', chieu: 'noi', moTa: 'Nhập lại nguyên liệu sau sơ chế' },
        { ten: 'Xuất sản xuất', icon: 'flask', di: 'kho/5-1-3/moi', taoMoi: 'kho/5-1-3/moi', chieu: 'noi', moTa: 'Xuất nguyên liệu để chế biến' },
        { ten: 'Nhập sản phẩm', icon: 'filein', di: 'kho/5-1-3-2/moi', taoMoi: 'kho/5-1-3-2/moi', chieu: 'noi', moTa: 'Nhập thành phẩm sau chế biến' },
      ],
    },
    {
      ten: 'Kiểm kê kho',
      moTa: 'So sánh tồn trên máy với hàng thực tế để xử lý thừa thiếu.',
      ghiChu: 'Định kỳ kiểm đếm để bù trừ chênh lệch và chống thất thoát.',
      rong: true,
      nut: [
        { ten: 'Tồn hệ thống', icon: 'box', di: '', tone: 'kq', moTa: 'Số lượng máy tính đang tính' },
        { ten: 'Kiểm kê kho', icon: 'clipboard', di: 'kho/5-1-10', noi: 'so sánh', taoMoi: 'kho/5-1-10/moi', moTa: 'Đếm số lượng thực tế tại kho' },
        { ten: 'Xuất điều chỉnh', icon: 'xuatkho', di: 'kho/dieu-chinh?loai=xdc', chieu: 'noi', moTa: 'Ghi giảm khi hàng thực tế thiếu' },
        { ten: 'Nhập điều chỉnh', icon: 'nhapkho', di: 'kho/dieu-chinh?loai=ndc', chieu: 'noi', moTa: 'Ghi tăng khi hàng thực tế thừa' },
        { ten: 'Định mức tồn kho', icon: 'chart', di: 'kho/5-1-13', moTa: 'Cài mức tồn tối thiểu, tối đa' },
      ],
    },
    {
      ten: 'Tính giá',
      moTa: 'Bổ sung giá còn thiếu và tính giá vốn xuất kho cuối kỳ.',
      nut: [
        { ten: 'Bổ sung giá nhập', icon: 'edit', di: 'kho/5-1-11/moi', taoMoi: 'kho/5-1-11/moi', moTa: 'Điền giá cho phiếu nhập thiếu giá' },
        { ten: 'Tính giá vốn', icon: 'calc', di: 'kho/5-1-7', moTa: 'Tính đơn giá xuất kho cuối kỳ' },
        { ten: 'Giá thành đơn giản', icon: 'flask', di: 'kho/5-1-8', moTa: 'Tính giá thành theo kỳ chế biến' },
      ],
    },
    {
      ten: 'Báo cáo tồn kho',
      moTa: 'Xem tồn kho tổng thể và kết quả sau khi kiểm đếm.',
      ghiChu: 'Nắm lượng tồn để chủ động đặt hàng và quản lý hao hụt.',
      baoCao: true,
      nut: [
        { ten: 'Báo cáo xuất nhập tồn', icon: 'box', di: 'kho/5-2-3' },
        { ten: 'Báo cáo kiểm kê', icon: 'clipboard', di: 'kho/5-2-15' },
        { ten: 'Tổng hợp xuất kho', icon: 'xuatkho', di: 'kho/5-2-11' },
        { ten: 'Chi tiết xuất kho', icon: 'xuatkho', di: 'kho/5-2-12' },
        { ten: 'Tổng hợp nhập kho', icon: 'nhapkho', di: 'kho/5-2-9' },
        { ten: 'Chi tiết nhập kho', icon: 'nhapkho', di: 'kho/5-2-10' },
      ],
    },
  ],
  baoCao: ['5-2-3', '5-2-4', '5-2-1', '5-2-5'],
  danhMuc: ['danh-muc/1-8', 'danh-muc/1-2', 'danh-muc/1-3', 'danh-muc/1-4', 'kho/5-1-5', 'kho/9-1-3'],
  tienIch: ['tien-ich/11-3', 'tien-ich/11-15'],   // bỏ 11.2 (T100)
}
