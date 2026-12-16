# Phiếu Bán hàng POS gói Standard theo giao diện Plus (T1073)

- Ngày: 16/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuBanHang.tsx`: phiếu chi tiết gói Standard dùng chung thanh Thanh toán và đầu phiếu 4 khối với Plus, Pro; ẩn nút Thu tiền ngay; bỏ đầu phiếu 3 khối cũ.
- `ChungTuBanHang.tsx`: cột Khách hàng gói Standard lấy theo khách trên bill POS, như Plus (T1020).

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Xem gói Standard trên cổng 5180: phiếu 0, 5, 20 không có nút Thu tiền ngay.
- Chưa xem điện thoại, không sửa `MXuatBanPos.tsx`.

## Dở dang, việc tiếp theo

- Không. Lưới Hàng bán gói Standard giữ nguyên: không có Kho xuất, Công việc, Thành phẩm, Giá vốn.

## Bẫy, quyết định mới

- Không.
