# Cảnh báo sắp hết hạn, hết hạn dùng thử trên điện thoại (T1168)

- Ngày: 27/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/trai-nghiem.tsx`: dải dùng thử ở Trang chủ điện thoại còn từ 7 ngày trở xuống (`NHAC_DUNG_THU`) thì ghi số ngày còn lại, ngày hết hạn. Mốc 7 ngày lấy theo nút dùng thử trên thanh trên của web.
- `src/app/trai-nghiem.tsx`: đơn vị mới tạo chọn thẳng Plus, Pro để dùng thử cũng có banner nhắc. Bấm vào mở màn mua gói.
- `src/styles/app.css`: sắp hết hạn màu cam như banner gia hạn, hết hạn màu đỏ. Cụm banner kéo rộng bằng hàng chọn cửa hàng.
- Bản web giữ nguyên dải dùng thử.
- `src/modules/he-thong/GoiThueBao.tsx` (phiên khác làm, gộp chung lần push): nút Chọn cửa hàng cần gia hạn, web và điện thoại, đếm cả cửa hàng dùng thử còn từ 30 ngày trở xuống hoặc đã hết hạn.

## Đã kiểm

- Nội dung banner gói Plus ở các mốc còn 8, 7, 3, 1, 0 ngày: đúng.
- Bề rộng banner ở các cỡ 320, 375, 430, 640, 760: khớp hàng chọn cửa hàng, trang không tràn ngang.
- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa dòng màu banner, màu nút ở phần điện thoại (T1167) trong `docs/QUYET-DINH.md`: hết hạn dùng thử nền đỏ, nút xanh đậm, thay nền vàng nút cam.
