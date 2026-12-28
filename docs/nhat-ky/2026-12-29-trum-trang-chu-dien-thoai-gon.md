# Trang chủ điện thoại và thanh dưới gọn theo IVT Pro (T1187)

- Ngày: 29/12/2026
- Người: Trum, agent: Claude Code (điều phối), Antigravity (viết code, review chéo)
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MTrangChu.tsx`: ô cửa hàng lên hàng tab, ô tháng xuống dòng Tổng quan, bỏ nút (i).
- `src/ui/mobile/MTrangChuStandard.tsx`: bỏ dải nhắc tháng chưa khoá sổ, khung Thao tác nhanh dùng chung lớp `.the-nhanh`.
- `src/app/trai-nghiem.tsx`: dải trải nghiệm có khung riêng cho điện thoại, dải hết hạn viết ngắn lại. Web giữ nguyên.
- `src/styles/app.css`: mục T1187 cuối file. Chiều cao thanh dưới đưa vào biến `--m-thanh-duoi`, `--m-thanh-duoi-day`.
- Review chéo ra 5 lỗi, đã sửa hết: đầu trang mất khoảng chừa tai thỏ, chữ "cửa hàng" lặp, dải hết hạn dùng thử lệch kiểu, một luật CSS thiếu `.m-app`, CSS trùng luật cũ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Đo kích thước ở bề rộng 375, 390, 440: đạt cả 30 mục.
- So kiểu hiển thị của mọi phần tử Trang chủ trước và sau khi cắt CSS trùng, 3 gói, 2 bề rộng: không khác.
- Chưa thử trên điện thoại thật: hiệu ứng kính mờ và khoảng chừa tai thỏ.

## Dở dang, việc tiếp theo

- Các màn điện thoại khác chưa gọn lại, để đợt sau.

## Bẫy, quyết định mới

- QD159.
