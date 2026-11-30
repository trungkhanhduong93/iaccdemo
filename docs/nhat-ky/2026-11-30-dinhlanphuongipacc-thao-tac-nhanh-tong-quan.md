# Thao tác nhanh Standard, Trang chủ vào Tổng quan (T988)

- Ngày: 30/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Thao tác nhanh Trang chủ gói Standard: thêm Xuất huỷ, Xuất khác trước Kiểm kê, bỏ Kê khai thuế. Sửa `TT_NHANH_STANDARD` trong `src/modules/home/BaBaiToanStandard.tsx` (web, cả `DashboardNhaHang.tsx` dùng chung).
- Bản điện thoại và mục Tuỳ chỉnh: `src/app/thaoTacNhanh.ts` thêm ứng viên `xuat-huy`, `xuat-khac`, `MAC_DINH_STANDARD` bỏ `ke-khai-thue`. Kê khai thuế vẫn chọn được ở Tuỳ chỉnh.
- Gói Plus, Pro: bấm logo (`src/app/Shell.tsx`) hoặc vào Trang chủ (`src/app/Screen.tsx`) luôn vào Tổng quan, không còn vào Bàn làm việc theo vai trò.
- `CHANGELOG.md` thêm dòng T988.

## Đã kiểm

- `npm run typecheck`, `npm run build`: sạch.
- `python tools/kiem_tra.py --nhanh`: còn 2 lỗi gói PR (`kho/chung-tu-kho`, `tong-hop/10-1-3` không có tiêu đề màn). Cả hai có sẵn trên origin/main, đã chạy lại trên bản chưa sửa vẫn thấy; Trum đã mở T987.
- Chưa mở trình duyệt xem bằng mắt; chưa kiểm bản điện thoại.

## Dở dang, việc tiếp theo

- Không. Máy đã lưu Tuỳ chỉnh Thao tác nhanh (localStorage) vẫn thấy danh sách cũ cho tới khi bấm khôi phục mặc định.

## Bẫy, quyết định mới

- Không ghi thêm. Lưu ý: Trang chủ web Standard dùng danh sách cứng `TT_NHANH_STANDARD`, không đọc `thaoTacNhanh.ts`; đổi mặc định phải sửa cả hai chỗ.
