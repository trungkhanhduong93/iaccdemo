# Gọn lưới trình sửa công thức báo cáo (T1123)

- Ngày: 24/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `LuoiThanhPhan.tsx`: bỏ dòng nhóm tiêu đề (Tài khoản, Đối tượng, Chi phí công việc) phía trên tên cột.
- `OChiTieu.tsx`: ô Field nhóm, Bảng nhóm để trống khi chưa chọn. Danh sách thả vẫn có dòng "Không nhóm" để bỏ chọn.
- `app.css`: nút Khai báo, Nhập số bỏ khung. Ô đã khai chữ xanh, ô chưa khai chữ xám, ô đang mở nền xanh. Hai tầng tiêu đề lưới dưới dính lại từ mép trên.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh` ở cổng 5181: lần đầu dừng vì mở trang 3.2.10 quá 30 giây lúc máy tải nặng, chạy lại in "Không có lỗi."
- Mở B01-DN gói Pro bằng Playwright: đúng cả ba ý, chọn rồi bỏ chọn Field nhóm chạy đúng.
- Chưa cuộn thử lưới dưới khi có nhiều dòng.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa QD143 trong `docs/QUYET-DINH.md`: kiểu nút Khai báo, ô nhóm để trống, bỏ dòng nhóm tiêu đề.
