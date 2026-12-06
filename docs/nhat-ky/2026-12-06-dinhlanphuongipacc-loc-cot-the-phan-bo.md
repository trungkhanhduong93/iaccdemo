# Danh sách thẻ phân bổ: cột và ô lọc Lý do nghiệp vụ, Mã CCDC, TK (T1021)

- Ngày: 06/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ccdc/index.ts`: cột Lý do nghiệp vụ; cột Mã CCDC (Plus, Pro) và TK chi phí trả trước, TK chi phí (Pro) chỉ ở tab Chi tiết; khai `locChonDs` cho các ô lọc tương ứng.
- `the-phan-bo.tsx`: hàng Chi tiết mang thêm `tkTt`, `tkCp`.
- `CatalogScreen.tsx`, `types.ts`: ô lọc chọn một giá trị (`locChonDs`, theo gói, theo tab, `kemTen`) trong Bộ lọc nâng cao của danh sách kiểu chứng từ; thêm sẵn lọc trường ngày đơn (`locNgayDs`), hiện chưa màn nào bật.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi (lần chạy đầu có 3 lỗi do trang đang tải lại, chạy lại sạch).
- `python tools/kiem_van.py` cho `ccdc/index.ts`, `CatalogScreen.tsx`: sạch.
- Xem tay gói Pro trên cổng 5180: cột và ô lọc đủ, lọc Lý do nghiệp vụ đúng. Chưa xem gói Plus, chưa bấm Áp dụng với ô Mã CCDC, TK.

## Dở dang, việc tiếp theo

- Điện thoại (`MCcdc.tsx`, `MLoc.tsx`) chưa có cột, ô lọc mới. Tuỳ Trum, PhuongXT chốt có làm không.

## Bẫy, quyết định mới

- Không.
