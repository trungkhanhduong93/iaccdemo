# Cột Mẫu số mặc định gọn, không đổi độ rộng (T1105)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ui/Dropdown.tsx`: mục của `Select` thêm `gon`, ô đã đóng hiện chữ gọn, danh sách vẫn hiện đủ.
- `ban-hang/hddt.tsx`: ô Mẫu số mặc định đã đóng chỉ hiện số.
- Cuối `app.css`: bảng chứng từ xuất hoá đơn điện tử cố định độ rộng cột.

## Đã kiểm

- `npm run typecheck`, `npm run build` trên bản sạch chỉ gồm thay đổi này: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi (chạy trên thư mục làm việc, còn việc dở khác chưa commit).
- `python tools/kiem_van.py`: 0 ĐỎ.
- Xem tay gói Pro trên cổng 5180: chọn mẫu 6, ô hiện số, độ rộng cột giữ nguyên.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
