# Điện thoại: chi tiết Bán hàng POS giống Bán hàng, thông tin VAT khi Xuất HĐĐT (T1176)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, commit trên máy, chờ người dùng bảo mới push

## Đã làm

- `MXuatBanPos.tsx`: chi tiết Bán hàng POS dùng khuôn của chi tiết Bán hàng. Thông tin chung có Mã đơn POS (dấu # và 5 ký tự cuối, như danh sách), Số đơn POS trước Khách hàng. Thông tin hoá đơn có Thông tin VAT, lấy tên đơn vị mua như web (T1020), và Email nhận hoá đơn. Email là dữ liệu mẫu thêm ở `KHACH_VAT` trong `ChungTuBanHang.tsx`.
- `MXuatBanPos.tsx`: thẻ đầu có tình trạng thu tiền, tính cả phiếu thu lập thêm trên web. Bỏ Mã tra cứu ở đầu phiếu theo yêu cầu người dùng.
- `MBanHangTay.tsx`: tách `HangBanXem` (hàng hoá, tổng cộng) và `DgThamChieu` để hai màn dùng chung. Thông tin hoá đơn của phiếu Bán hàng cũng có Thông tin VAT, Email.
- `MLapPhieu.tsx`: Lập bán hàng tích Xuất HĐĐT thì hiện khối Thông tin hoá đơn VAT: Người mua không lấy hoá đơn, Ký hiệu, Thông tin VAT, Email. Bấm Thông tin VAT mở hộp Thông tin hoá đơn của web (`HopNguoiMua`).
- Danh sách Bán hàng POS, Bán hàng: nhãn trạng thái thanh toán dưới số tiền, thêm ô lọc Trạng thái thanh toán. Bán hàng POS bỏ dòng Thành tiền, ô lọc Thanh toán đổi tên thành Phương thức thanh toán.
- Nút Thanh toán ngay ở thẻ đầu phiếu Bán hàng POS, Bán hàng khi còn phải thu: mở `MThanhToanNgay` (thêm thuộc tính `thu`), lập phiếu thu, báo có bằng `lapPhieuThuBan`, ghi như Thu tiền ngay trên web. Bán hàng POS gói Standard không có nút, theo T1073.
- Thẻ đầu phiếu Bán hàng POS, Bán hàng chỉ ghi Thanh toán, không ghi phương thức: một phiếu thu được nhiều lần, phiếu thu đã có ở Tham chiếu.
- Thông tin chung của phiếu Bán hàng POS có Mã số thuế, Người giao dịch sau Khách hàng, cùng nguồn với web.
- Bán hàng POS gói Plus, Pro: nút Tạo xuất kho BH, dải cảnh báo chưa xuất kho, dùng lại 3 tấm của gói Standard (T1027) và hàm `useTaoXkbh` chung với web. Chứng từ kẹt thì nút sửa mở đúng nơi theo lý do, cùng bảng `diSua` với web.
- Danh sách Bán hàng POS: trạng thái xuất kho từng dòng ở cả gói Plus, Pro; ô lọc Hoá đơn điện tử ở mọi gói.
- `app.css`: bỏ mục CSS T651 không còn dùng, thêm mục T1176 ở cuối file, có chỉnh dải cảnh báo chưa xuất kho khít đáy thẻ tổng.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong.
- `kiem_van.py` các file đã sửa: 0 ĐỎ.
- Chạy thử khung 390px. Chi tiết Bán hàng POS: gói Standard, Plus, Pro. Lập bán hàng: gói Plus, Pro, từ lúc lập tới lúc lưu và xuất hoá đơn. Không có lỗi JavaScript.
- `python tools/kiem_tra.py --nhanh`: đủ các ca, chia 4 phần chạy song song trên bản build (cổng 5190, biến `KIEM_TRA_URL`). Không có lỗi.
- Nút Thanh toán ngay: thử thu một phần, thu nốt ở gói Plus, Pro; so với nút Thu tiền ngay trên web ở 32 phiếu lập tay và 16 đơn POS, khớp điều kiện hiện nút và số đã thu.
- Xuất kho bán hàng: so web với app ở 3 gói, khớp số chứng từ chưa xuất, lý do, kết quả tạo; Mã số thuế, Người giao dịch khớp ở các đơn đã so.
- Sau các sửa đổi nút Thanh toán ngay, trạng thái thanh toán, bỏ Mã tra cứu: chưa chạy lại `kiem_tra.py --nhanh`.

## Dở dang, việc tiếp theo

- Màn chi tiết Bán hàng POS không còn Địa chỉ, ô tìm hàng hoá, vì màn Bán hàng không có. dinhlanphuongipacc cần thì thêm lại.
- So với web (28/12/2026), Bán hàng POS trên app còn thiếu ô lọc Trạng thái xuất kho. Nút Đồng bộ từ máy POS: dinhlanphuongipacc chốt không làm trên app. Ô lọc Món bán chỉ có tác dụng khi chọn thêm Trạng thái. Chờ người dùng quyết.
- Chưa làm mới Excel báo cáo hệ thống: máy này thiếu module `build_present`.

## Bẫy, quyết định mới

- Lúc đầu nhận mã T1175 nhưng chưa push. Trum push việc khác cùng mã trước nên đổi sang T1176 (28/12/2026).
