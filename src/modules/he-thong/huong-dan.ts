// Hướng dẫn nhanh các màn Hệ thống (T685, QD86), soạn cho chủ quán và kế toán. Khung đọc ở src/ui/HuongDanNhanh.tsx
import type { HuongDanMan } from '../../ui/HuongDanNhanh'

export const huongDan: Record<string, HuongDanMan> = {
  'nguoi-dung': {
    muc: 'Quản lý danh sách tài khoản, chức vụ và phạm vi cửa hàng phân công cho từng nhân viên.',
    buoc: [
      { chu: 'Xem số lượng người sử dụng đang có trên tổng số tài khoản cho phép của gói.', o: 'tong' },
      { chu: 'Bấm Thêm mới để tạo tài khoản người sử dụng cho nhân viên.', o: 'them' },
      { chu: 'Xem họ tên, email, chức vụ, cửa hàng và trạng thái của từng người sử dụng.', o: 'bang' },
      { chu: 'Bấm icon cây bút ở cột Hành động để chỉnh sửa chức vụ hoặc cửa hàng.', o: 'bang' },
    ],
    luuY: [
      'Người sử dụng chỉ xem và thao tác trên dữ liệu các cửa hàng được phân công.',
      'Xác thực hai lớp áp dụng cho chức vụ Kế toán trưởng và Chủ doanh nghiệp.',
    ],
    soDo: [
      [{ k: 'tong', ten: 'Số người sử dụng của gói', rong: 3 }, { k: 'them', ten: 'Thêm mới', kieu: 'nut' }],
      [{ k: 'bang', ten: 'Danh sách: họ tên, email, chức vụ, cửa hàng, trạng thái', kieu: 'bang' }],
    ],
  },

  'phan-quyen': {
    muc: 'Thiết lập quyền Xem, Thêm, Sửa, Xoá, Ghi sổ và Khoá sổ cho từng chức vụ nhân viên.',
    buoc: [
      { chu: 'Bấm một chức vụ ở cột trái để xem và sửa quyền tương ứng.', o: 'vaiTro' },
      { chu: 'Chọn phân hệ ở ô Phân hệ để xem các tính năng của phân hệ đó.', o: 'phanHe' },
      { chu: 'Bật tắt từng quyền của chức vụ đó. Ô mờ là tính năng không có thao tác này, không bật được.', o: 'bang' },
      { chu: 'Bấm Thêm mới để tạo thêm chức vụ tuỳ chỉnh.', o: 'them' },
      { chu: 'Bấm Lưu để áp dụng phân quyền vừa sửa.', o: 'luuQuyen' },
    ],
    luuY: [
      'Phạm vi cửa hàng của từng người được đặt ở màn Người sử dụng.',
      'Chủ doanh nghiệp và Kế toán trưởng có sẵn bộ quyền mặc định của hệ thống.',
    ],
    soDo: [
      [{ k: 'them', ten: 'Thêm mới chức vụ', kieu: 'nut' }, { k: 'luuQuyen', ten: 'Lưu thay đổi', kieu: 'nut' }],
      [{ k: 'vaiTro', ten: 'Danh sách chức vụ', rong: 1 }, { k: 'phanHe', ten: 'Chọn phân hệ', rong: 3 }],
      [{ k: 'bang', ten: 'Quyền theo tính năng của phân hệ', kieu: 'bang' }],
    ],
  },

  'nhat-ky': {
    muc: 'Theo dõi mọi thao tác phát sinh trên hệ thống để kiểm soát và truy vết khi cần.',
    buoc: [
      { chu: 'Theo dõi thời điểm phát sinh thao tác và tài khoản thực hiện.', o: 'bang' },
      { chu: 'Xem chi tiết hành động: thêm mới, sửa, xoá chứng từ, ghi sổ hoặc khoá sổ.', o: 'bang' },
      { chu: 'Ngày thao tác mặc định là hôm nay, bấm vào để chọn từ ngày đến ngày. Bấm phễu để lọc thêm theo tài khoản, tên chứng từ, ngày chứng từ, rồi bấm Lọc.', o: 'loc' },
      { chu: 'Bấm một dòng để xem ai làm, trên chứng từ nào, đã làm gì. Nhật ký tự ghi, không ai sửa hay xoá được.', o: 'chiTiet' },
    ],
    luuY: [
      'Các thao tác trên chứng từ trong phiên làm việc hiện ngay ở đầu danh sách.',
      'Nhật ký ghi cả đăng nhập, khoá sổ, xuất Excel.',
    ],
    soDo: [
      [{ k: 'ghiChu', ten: 'Quy tắc toàn vẹn: không sửa, không xoá được' }],
      [{ k: 'bang', ten: 'Bảng nhật ký: thời điểm, người làm, thao tác, địa chỉ IP', kieu: 'bang' }],
    ],
  },

  'thong-tin': {
    muc: 'Khai báo thông tin pháp lý đơn vị, thông tư áp dụng và chế độ kế toán làm việc.',
    buoc: [
      { chu: 'Khai báo tên đơn vị, mã số thuế và địa chỉ in trên chứng từ, báo cáo.', o: 'chungTu' },
      { chu: 'Chọn loại hình kinh doanh, thông tư áp dụng và phương pháp thuế.', o: 'keKhai' },
      { chu: 'Thiết lập ngày đầu năm tài chính, năm làm việc và phương pháp tính giá xuất kho.', o: 'cheDo' },
      { chu: 'Bấm Lưu để áp dụng toàn bộ thông tin đơn vị và chế độ kế toán mới.', o: 'luuDv' },
    ],
    luuY: [
      'Mã số thuế đã khai báo khi khởi tạo hệ thống sẽ không sửa được tại đây.',
      'Đổi loại hình hoặc thông tư áp dụng sẽ thay đổi mẫu chứng từ và hệ thống sổ kế toán tương ứng.',
    ],
    soDo: [
      [{ k: 'chungTu', ten: 'Thông tin in trên chứng từ: tên, mã số thuế, địa chỉ', rong: 3 }, { k: 'luuDv', ten: 'Lưu', kieu: 'nut' }],
      [{ k: 'keKhai', ten: 'Thông tin kê khai: loại hình, thông tư, phương pháp thuế' }],
      [{ k: 'cheDo', ten: 'Chế độ kế toán: ngày đầu năm, tính giá xuất kho' }],
    ],
  },

  'cau-hinh': {
    muc: 'Đặt quy định kế toán chung của đơn vị: tiền tệ, cách hiện số, giá xuất kho, hoá đơn, đánh số chứng từ, công thức báo cáo.',
    buoc: [
      { chu: 'Chọn nhóm cấu hình ở hàng tab trên cùng. Gói Standard chỉ có tab Cấu hình chung.', o: 'tabCauHinh' },
      { chu: 'Tab Cấu hình chung: chọn tiền tệ chính của đơn vị, mặc định VND.', o: 'tienTeChinh', bam: 'tabSo' },
      { chu: 'Chọn dấu ngăn hàng nghìn, ngăn phần thập phân. Số trên chứng từ, danh sách, báo cáo hiện theo cách này.', o: 'kieuSo', bam: 'tabSo' },
      { chu: 'Đặt số chữ số thập phân dùng để làm tròn khi tính thuế, hạch toán.', o: 'lamTronSo', bam: 'tabSo' },
      { chu: 'Chọn phương pháp tính giá xuất kho.', o: 'giaXuatKho', bam: 'tabSo' },
      { chu: 'Bấm Lưu để lưu thay đổi ở tab Cấu hình chung và tab Thuế và hóa đơn.', o: 'luuCh', bam: 'tabSo' },
      { chu: 'Tab Thuế và hóa đơn: khai kết nối hoá đơn điện tử, mẫu số, ký hiệu theo cửa hàng và mức giảm thuế GTGT.', o: 'thueHd', bam: 'tabThue' },
      { chu: 'Tab Chứng từ: chọn loại chứng từ ở bên trái để xem mẫu số, tiền tố đánh số. Bấm Sửa cách đánh số để đổi.', o: 'cauHinhCt', bam: 'tabCt' },
      { chu: 'Tab Công thức báo cáo (gói Pro): bấm vào một báo cáo để sửa chỉ tiêu, cột và công thức từng dòng.', o: 'dsBc', bam: 'tabBc' },
    ],
    luuY: [
      'Cấu hình lưu riêng cho đơn vị kế toán đang chọn trên thanh trên.',
      'Tab Chứng từ có nút Lưu riêng trong hộp Sửa cách đánh số.',
      'Tab nào không có trong gói đang dùng thì màn ẩn tab đó.',
    ],
    soDo: [
      [{ k: 'tabCauHinh', ten: 'Cấu hình chung · Thuế và hóa đơn · Chứng từ · Công thức báo cáo', rong: 3, kieu: 'tab' }, { k: 'luuCh', ten: 'Lưu', kieu: 'nut' }],
      [{ k: 'tienTeChinh', ten: 'Tiền tệ' }, { k: 'kieuSo', ten: 'Chữ số, dấu phân cách' }],
      [{ k: 'lamTronSo', ten: 'Làm tròn số' }, { k: 'giaXuatKho', ten: 'Tính giá xuất kho' }],
    ],
  },

  'khoa-so': {
    muc: 'Chốt số liệu kế toán theo từng tháng để ngăn sửa, xoá chứng từ cũ.',
    buoc: [
      { chu: 'Chọn cửa hàng và năm làm việc cần theo dõi tiến độ khoá sổ.', o: 'loc' },
      { chu: 'Xem trạng thái khoá sổ của từng tháng trong năm.', o: 'bang' },
      { chu: 'Bấm nút Khoá sổ ở cuối dòng để chốt số liệu của tháng.', o: 'bang' },
      { chu: 'Bấm Lịch sử khoá sổ để xem lại ai đã khoá hoặc mở khoá và lý do.', o: 'lichSu' },
    ],
    luuY: [
      'Chứng từ trong tháng đã khoá chỉ xem được, không thể sửa hay xoá.',
      'Mở khoá sổ yêu cầu ghi rõ lý do để lưu vào nhật ký hệ thống.',
      'Khoá sổ theo tuần tự từng tháng từ đầu năm đến cuối năm.',
    ],
    soDo: [
      [{ k: 'lichSu', ten: 'Lịch sử khoá sổ', kieu: 'nut' }],
      [{ k: 'loc', ten: 'Trạng thái · Năm · Cửa hàng' }],
      [{ k: 'bang', ten: 'Danh sách tháng: trạng thái, người khoá, nút Khoá sổ', kieu: 'bang' }],
    ],
  },

  'goi-thue-bao': {
    muc: 'Theo dõi hạn thuê bao từng cửa hàng, mua hàng, gia hạn, thay đổi gói dịch vụ và mua phí hỗ trợ thêm.',
    buoc: [
      { chu: 'Xem gói đang dùng. Tại đây có nút thay đổi gói, thêm cửa hàng và Mua phí hỗ trợ thêm.', o: 'hienTai' },
      { chu: 'Với gói trả phí đã mua, tích cửa hàng cần mua thêm hoặc gia hạn trong danh sách. Nâng cấp gói tính cho cả đơn vị, không cần tích từng cửa hàng.', o: 'hanCuaHang' },
      { chu: 'Bấm nút mua hoặc gia hạn, nhập mã giảm giá nếu có, kiểm thông tin xuất hoá đơn rồi bấm Thanh toán.', o: 'giaHan' },
      { chu: 'Gói Standard chọn gói, hoặc bấm Dùng thử 15 ngày, ở dải ba gói bên dưới.', o: 'giaHan' },
      { chu: 'Có đơn chờ thanh toán thì bấm Thanh toán tiếp hoặc Huỷ đơn ở dải đầu màn, xong mới lập được đơn khác.', o: 'hienTai' },
    ],
    luuY: [
      'Mỗi mã số thuế dùng thử Plus hoặc Pro một lần, 15 ngày. Hết thời gian dùng thử mà chưa mua, đơn vị tự về gói Standard, dữ liệu được giữ nguyên.',
      'Mua đúng gói đang thử thì hạn mới cộng thêm số ngày thử còn lại, mua gói khác thì tính từ ngày mua.',
      'Mỗi cửa hàng một hạn. Gói đã mua hết hạn thì vẫn ở gói đó nhưng chỉ xem được, gia hạn xong mới làm tiếp, không có ân hạn.',
      'Mua mới: 3 cửa hàng đầu của đơn vị tính giá gốc, từ cửa hàng thứ 4 được giá ưu đãi.',
      'Gia hạn: đơn vị có từ 4 cửa hàng đang còn hạn thì mọi cửa hàng gia hạn được giá ưu đãi, ít hơn thì giá gốc.',
    ],
    soDo: [
      [{ k: 'hienTai', ten: 'Gói đang dùng · Thay đổi gói · Thêm cửa hàng · Mua phí hỗ trợ thêm', rong: 3 }],
      [{ k: 'hanCuaHang', ten: 'Danh sách cửa hàng', kieu: 'bang' }],
      [{ k: 'giaHan', ten: 'Mua hàng, Gia hạn', kieu: 'nut' }],
    ],
  },
}
