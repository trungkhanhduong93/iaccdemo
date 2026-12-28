# Điện thoại: chi tiết Bán hàng POS giống Bán hàng, thông tin VAT khi Xuất HĐĐT (T1175)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, commit trên máy, chờ người dùng bảo mới push

## Đã làm

- `MXuatBanPos.tsx`: chi tiết Bán hàng POS dùng khuôn của chi tiết Bán hàng. Thông tin chung có Mã đơn POS (dấu # và 5 ký tự cuối, như danh sách), Số đơn POS trước Khách hàng. Thông tin hoá đơn có Thông tin VAT, lấy tên đơn vị mua như web (T1020), và Email nhận hoá đơn. Email là dữ liệu mẫu thêm ở `KHACH_VAT` trong `ChungTuBanHang.tsx`.
- `MXuatBanPos.tsx`: thẻ đầu có tình trạng thu tiền, tính cả phiếu thu lập thêm trên web.
- `MBanHangTay.tsx`: tách `HangBanXem` (hàng hoá, tổng cộng) và `DgThamChieu` để hai màn dùng chung. Thông tin hoá đơn của phiếu Bán hàng cũng có Thông tin VAT, Email.
- `MLapPhieu.tsx`: Lập bán hàng tích Xuất HĐĐT thì hiện khối Thông tin hoá đơn VAT: Người mua không lấy hoá đơn, Ký hiệu, Thông tin VAT, Email. Bấm Thông tin VAT mở hộp Thông tin hoá đơn của web (`HopNguoiMua`).
- Danh sách Bán hàng POS, Bán hàng: nhãn trạng thái thanh toán dưới số tiền, thêm ô lọc Trạng thái thanh toán. Bán hàng POS bỏ dòng Thành tiền, ô lọc Thanh toán đổi tên thành Phương thức thanh toán.
- `app.css`: bỏ mục CSS T651 không còn dùng, thêm mục T1175 ở cuối file.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong.
- `kiem_van.py` các file đã sửa: 0 ĐỎ.
- Chạy thử khung 390px. Chi tiết Bán hàng POS: gói Standard, Plus, Pro. Lập bán hàng: gói Plus, Pro, từ lúc lập tới lúc lưu và xuất hoá đơn. Không có lỗi JavaScript.
- `python tools/kiem_tra.py --nhanh`: đủ các ca, chia 4 phần chạy song song trên bản build (cổng 5190, biến `KIEM_TRA_URL`). Không có lỗi.

## Dở dang, việc tiếp theo

- Màn chi tiết Bán hàng POS không còn Mã số thuế, Người mua hàng, Địa chỉ, ô tìm hàng hoá, nút chép mã tra cứu, vì màn Bán hàng không có. dinhlanphuongipacc cần thì thêm lại.
- Chưa làm mới Excel báo cáo hệ thống: máy này thiếu module `build_present`.

## Bẫy, quyết định mới

- Không.
