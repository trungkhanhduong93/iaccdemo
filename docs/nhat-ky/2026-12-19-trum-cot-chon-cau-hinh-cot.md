# Cột đang chọn tô nền, bỏ công tắc hiện cột trùng, đóng khung dòng nguồn số (T1094)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `app.css` mục T1094 cuối file: cột đang chọn trong hộp Cấu hình cột tô nền xanh nhạt, bỏ vạch màu bên trái; cột lỗi cũng bỏ vạch đỏ bên trái.
- `HopCauHinhCot.tsx`: bỏ công tắc "Đang hiện trên báo cáo" ở khung phải, chỉ giữ công tắc ở danh sách cột bên trái.
- `HopCauHinhCot.tsx` + `app.css` (`.t1094-nguon`): dòng "Đang lấy số từ N thành phần…" đóng khung nền xanh nhạt, số thành phần in đậm.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/kiem_van.py HopCauHinhCot.tsx`: Sạch.
- Chưa chụp màn hình kiểm bằng mắt.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
