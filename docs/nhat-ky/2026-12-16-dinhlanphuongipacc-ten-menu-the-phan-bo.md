# Đổi tên mục Thêm mới ở Chi phí chờ phân bổ (T1071)

- Ngày: 16/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ccdc/index.ts`, `the-phan-bo.tsx`: đổi tên hai mục menu thành Thẻ chi phí phân bổ, Thẻ chi phí phân bổ đầu kỳ.
- `GhiTangHangLoat.tsx`: phần Cách làm gọi theo tên menu mới.
- `CongCuDs.tsx`: menu Thêm theo loại rộng 280px (trước 240px, cắt mất chữ).

## Đã kiểm

- typecheck, build, kiem_van: đạt. `kiem_tra.py --nhanh`: lần đầu lỗi T1034 đã biết, lần sau Không có lỗi.
- Xem menu gói Pro trên cổng 5180: hiện đủ tên.

## Dở dang, việc tiếp theo

- Không. Commit chưa push, chờ người dùng bảo push. Nút trên dải cảnh báo khoản chờ tạo thẻ vẫn ghi Ghi tăng bổ sung.

## Bẫy, quyết định mới

- Không.
