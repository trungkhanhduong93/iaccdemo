# Gọn hộp phiếu thu, chi FABi chưa đồng bộ (T1184)

- Ngày: 28/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tien/DongBoThuChiFabi.tsx`: bảng còn 8 cột Mã phiếu, Ngày, Cửa hàng, Loại, PTTT, Lý do, Số tiền, Lỗi. Mã phiếu hiện dạng #ABCDE, rê chuột xem mã đủ. Bỏ cột Diễn giải.
- `src/styles/app.css`: hộp rộng tối đa 1200 px (trước là 1040), mỗi phiếu nằm trên một dòng.
- `src/modules/tien/huong-dan.ts`: sửa câu hướng dẫn theo tên cột mới.
- Hộp dùng chung nên cả ba gói Standard, Plus, Pro đều đổi.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Đo bằng Playwright ở 1440 và 1100 px: bảng không tràn, không dòng nào xuống hàng.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
