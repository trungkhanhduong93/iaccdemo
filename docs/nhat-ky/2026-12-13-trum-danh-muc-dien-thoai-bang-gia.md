# Danh mục điện thoại xem trước, tên dài, Tổ chức / Cá nhân; bảng giá vẽ lại (T1041, T1042, T1043, T1044)

- Ngày: 13/12/2026
- Người: Trum, agent: Claude Code điều phối, 3 Antigravity làm song song
- Trạng thái cuối phiên: Xong

## Đã làm

- T1041: form Đối tượng trên điện thoại, nút Tổ chức / Cá nhân xuống hàng riêng dưới tên khối Thông tin chung, 2 nút chia đôi (`CatalogScreen.tsx`, mục T1041-T1042 cuối `app.css`).
- T1042: CatalogPanel thêm prop `xemTruoc`. `MFormDm.tsx` bật prop này cho mọi danh mục điện thoại. Bấm dòng mở màn xem có nút Đóng, Sửa. Bấm Sửa mới mở form, đáy còn Đóng, Lưu. Bấm Đóng lúc đang sửa thì quay về màn xem, nếu có thay đổi thì hỏi "Bỏ các thay đổi chưa lưu?". Thêm mới chỉ có Đóng, Lưu. Nút Xoá thành icon thùng rác `.pn-dau-xoa` ở đầu màn xem. Panel trên máy tính giữ nguyên.
- T1043: thẻ danh mục Đối tượng, Kho có tên dài nằm cùng hàng với số thứ tự, tối đa 2 dòng. Gốc lỗi: mục T409 (`app.css` ~28450) đặt `flex-wrap: wrap` mà mục T442 không trả lại. Sửa trong mục T1043 cuối `app.css`.
- T1044: Bảng giá điện thoại vẽ lại theo bản Trum duyệt (`MBangGia.tsx`, mục T1044 cuối `app.css`). Thẻ danh sách có tên, mã nằm dòng dưới tên, dòng thời gian, dòng đối tượng áp dụng, icon nét mảnh. Màn chi tiết có khối thông tin và khối Chi tiết giá: mỗi mặt hàng có số thứ tự, tên, "Mã · ĐVT · VAT", giá gồm thuế, giá trước thuế. Đáy màn chi tiết có Đóng, Sửa.

## Đã kiểm

- `npm run typecheck` báo exit 0. `npm run build` báo exit 0.
- `python tools/kiem_tra.py --nhanh` in "Không có lỗi."
- Script kiểm riêng từng việc (trong `backup/`, không commit) đều đạt: T1041 qua hết, máy tính không đổi; T1043 in "ĐẠT TẤT CẢ"; T1044 có 3 thẻ cao bằng nhau 113px, đáy chi tiết đúng "Đóng", "Sửa".
- Ảnh màn chi tiết bảng giá so với bản vẽ: khớp.
- `kiem_van.py`: `MBangGia.tsx` 0 ĐỎ, 1 VÀNG (đường vẽ SVG bị đếm thành câu). `CatalogScreen.tsx` sạch.

## Dở dang, việc tiếp theo

- Không. Lớp CSS cũ của bảng giá không còn dùng (`.m-bg-the-dau`, `.m-bg-dong-cuoi`, `.m-bg-ch`, `.m-bg-dong-gia`, `.m-bg-gia-luoi`, `.m-bg-o`, `.m-bg-ghi-chu`) vẫn nằm trong `app.css`, chưa xoá.

## Bẫy, quyết định mới

- Không.
