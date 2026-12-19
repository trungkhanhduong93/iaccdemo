# Chữ nguồn số bỏ đếm thành phần, cột đang chọn đổ bóng (T1095)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `HopCauHinhCot.tsx`: dòng phụ dưới tên cột và khung ghi chú bên phải ghi "Lấy số từ công thức chi tiết dòng", bỏ số đếm thành phần (Trum thấy "277 thành phần" khó hiểu). Cột trống ghi "Chưa có công thức dòng hay công thức cột".
- `app.css` mục T1094: cột đang chọn thêm đổ bóng cho nổi lên.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/kiem_van.py HopCauHinhCot.tsx`: Sạch.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
