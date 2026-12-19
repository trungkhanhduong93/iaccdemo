# Làm rõ chữ hộp Cấu hình cột (T1092)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `HopCauHinhCot.tsx`: nút "+ Thêm cột số" đổi thành "+ Thêm cột lấy số từ sổ", "+ Thêm cột tính" đổi thành "+ Thêm cột tính từ cột khác".
- `HopCauHinhCot.tsx`: ô "Ký hiệu" đổi tên "Số hiệu cột trên mẫu in", thêm dòng giải thích số này in dưới tiêu đề cột, không ảnh hưởng số liệu.
- `HopCauHinhCot.tsx`: dòng phụ dưới tên cột số ghi "Lấy số từ N thành phần" hoặc "Chưa có thành phần nào ghi vào cột này"; cột gốc báo cáo thường ghi "Cột gốc của báo cáo".

## Đã kiểm

- `npm run typecheck`: không lỗi.
- `npm run build`: chạy xong.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/kiem_van.py HopCauHinhCot.tsx`: Sạch.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
