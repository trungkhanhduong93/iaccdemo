# Danh mục công việc, kho, tạm ẩn mục chi phí (T970)

- Ngày: 29/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `data.ts`: thêm nhóm công việc CH, KHAC; công việc BAR, BEP, VP thuộc nhóm CH; công việc có trường `nhom`; hàm `congViecMacDinhKho` (kho bar lấy Bar, kho bếp lấy Bếp); nhóm kho bỏ Diễn giải.
- `index.ts`, `truong-dm.ts`: danh mục công việc có cột và ô Nhóm công việc; form Kho bỏ Liên hệ, Thương hiệu, đưa Công việc ngầm định lên Thông tin chung; nhóm kho bỏ Diễn giải.
- `danhMucStore.ts`: dòng kho cho chứng từ có công việc ngầm định.
- Tạm ẩn 1.6 Mục chi phí, Nhóm mục chi phí, 1.15 Bút toán tự động khỏi tab, menu, sơ đồ quy trình.
- Tạm ẩn ô Khoản mục chi phí ở Danh mục tài khoản, cột Khoản mục ở chứng từ (web, điện thoại), giá trị mặc định, ô Mã mục chi phí ở phương thức thanh toán, ô Khoản mục chi phí ở thẻ TSCĐ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.` Chạy vào máy chủ cổng 5180 đang mở ở thư mục khác, bản đó chứa cả thay đổi này; chưa chạy riêng trên bản clone.
- `python tools/kiem_van.py`: không ĐỎ ở các file đã sửa.
- Chưa xem bằng mắt trên trình duyệt.

## Dở dang, việc tiếp theo

- Không. Bộ lọc Khoản mục chi phí, Nhóm khoản mục chi phí ở danh sách báo cáo (`bao-cao/danh-sach.ts`) chưa ẩn, chờ xác nhận.
- Muốn hiện lại: bỏ filter `1.6`, `1.15` ở `danh-muc/index.ts`, bỏ `anKmTam` trong `ChungTuForm.tsx`, `kmDong = false` trong `BangSua.tsx`.

## Bẫy, quyết định mới

- Không.
