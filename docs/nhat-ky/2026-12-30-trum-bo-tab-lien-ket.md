# Bỏ tab Liên kết trong hộp Gửi hoá đơn (T1209)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/HopChiaSeHd.tsx`: bỏ tab Liên kết cùng mã QR, ô liên kết tra cứu, nút Tải mã QR, In mã, Sao chép.
- `src/styles/app.css`, mục T874: thanh tab chia 2 cột, xoá các lớp chỉ tab Liên kết dùng.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Mở hộp từ màn Hoá đơn điện tử gói Pro bằng Playwright: còn 2 tab rộng bằng nhau, hộp vẫn 540x660, phím Esc đóng được hộp.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa dòng cuối QD157 trong `docs/QUYET-DINH.md`: hộp trên web còn hai tab.
