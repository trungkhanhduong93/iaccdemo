# Ô lọc Cửa hàng và tên mới của báo cáo 3.2.10 (T1119)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ban-hang/index.ts`, `kiem_tra.py`: đổi tên báo cáo thành Bảng kê doanh thu theo phương thức thanh toán.
- `danh-sach.ts`: 3.2.10 có ô Cửa hàng kiểu chọn một. Hàm `motCuaHang` nhận ra báo cáo loại này, `phienMotCh` trả phiên mang cửa hàng đang lọc.
- `ReportScreen.tsx`, `tuyChinhBC.ts`: mở báo cáo thì ô Cửa hàng điền sẵn. Xoá trống rồi bấm Lọc thì ô tự điền lại. Đổi cửa hàng ở thanh trên thì ô đổi theo.
- `MBaoCaoLoc.tsx`, `MSoBaoCao.tsx`: bộ lọc trên điện thoại của báo cáo này bỏ mục Tất cả cửa hàng.

## Đã kiểm

- Playwright, web: thanh trên để Tất cả và Nguyễn Trãi, mỗi trường hợp thử mở, chọn Thảo Điền, xoá lọc rồi bấm Lọc. Tên cửa hàng dưới tiêu đề đúng ở mọi bước.
- Playwright, điện thoại: chọn Thảo Điền, số ngày 01/09 bằng số trên web (30.076.802).
- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh`: không lỗi.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa QD142: báo cáo xem từng cửa hàng, không cộng mọi cửa hàng.
