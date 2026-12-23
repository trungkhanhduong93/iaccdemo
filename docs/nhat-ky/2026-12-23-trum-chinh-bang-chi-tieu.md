# Chỉnh bảng Chỉ tiêu và hộp Tạo báo cáo (T1118)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `CauHinhBaoCao.tsx`, `tu-tao.ts`: bỏ hai mẫu gợi ý và phần code dựng mẫu.
- `OChiTieu.tsx`: nút ở cột C chỉ ghi "Khai báo".
- `app.css` mục T1114, `TrinhSua.tsx`: Field nhóm còn 159px, Bảng nhóm 201px. Màn rộng dư chỗ thì cột Tên chỉ tiêu và Công thức dòng giãn.
- `app.css` mục hộp xem trước: `.xtbc-hop` bỏ trần 640px, cao tối đa hết màn hình trừ lề 20px.
- `TrinhSua.tsx`, `LichSu.tsx`, `luu.ts`, `kieu.ts`: bỏ khoá chỉ tiêu mẫu. Mã, tên lưu vào `BanGhiDe.sua`, dòng xoá lưu id vào `BanGhiDe.xoa`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Playwright ở 1920 và 1366px, mẫu B01, B02: đo độ rộng cột, tạo báo cáo chép từ B02 ra đủ 2 cột, 21 dòng.
- Playwright trên B02: sửa tên, xoá dòng 21, lưu, mở lại, xem trước, khôi phục dòng, khôi phục mẫu, hoàn tác trong Lịch sử.
- `kiem_tra.py --nhanh`: `Không có lỗi.`

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa hai ý trong QD143: bỏ mẫu gợi ý, nút Khai báo không ghi số dòng.
- Sửa QD134: chỉ tiêu của mẫu hết khoá.
