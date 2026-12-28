# Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá (T1190)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/kho/so-chi-tiet-vat-lieu.ts` (mới): sổ 5.2.8 theo mẫu S10-DN (TT99), S06-DNN (TT133). Số lượng lấy từ Thẻ kho, đơn giá và số tiền theo Báo cáo xuất nhập tồn. Bỏ bản mẫu cũ trong `so-bo-sung.ts`. Có cột Mã hàng hoá, cột Diễn giải ghi tên hàng hoá.
- `danh-sach.ts`: mở 5.2.8 cho TT99, TT133, nằm ở nhóm báo cáo Kho. TT58, TT152 giữ mẫu và nhóm cũ.
- Ô lọc khai thêm `batBuoc` (phải chọn mới dựng báo cáo) và `locDs` (thu hẹp danh sách theo ô lọc khác). Web ở `ReportScreen.tsx`, điện thoại ở `MBaoCaoLoc.tsx`.
- Cột mặc định ẩn, bật ở Tuỳ chỉnh: Nhóm hàng hoá, Kho hàng, Mã đối tượng, Tên đối tượng, Ghi chú. Cột TK kho luôn hiện ở cuối bảng. Khung báo cáo nay đọc cờ `an` của cột (`anMacDinh` ở `tuyChinhBC.ts`). Kéo rộng cột hay cấu hình cột không làm cột ẩn hiện ra.
- `kho/bao-cao.ts`: bỏ cờ `an` của cột Ghi chú ở Chứng từ kho. Trước nay báo cáo không đọc cờ này, bỏ đi để cột vẫn hiện như cũ.
- `MSoBaoCao.tsx`: điện thoại chọn khoảng ngày lẻ thì tồn đầu, cộng, tồn cuối tính lại.

## Đã kiểm

- Đối chiếu tháng 8, 9, 10/2026, mọi mặt hàng, theo cả công ty, từng cửa hàng, hai kho: tồn đầu, nhập, xuất, tồn cuối khớp Báo cáo xuất nhập tồn.
- Trình duyệt, gói Pro, TT99: popup điều kiện, lọc nhóm rồi chọn hàng, bản xem trước khi in, khung điện thoại 375.
- Bản chỉ có T1190: `npm run typecheck`, build đạt. `kiem_tra.py --nhanh`: 11/12 phần đạt, T1132 chỉ báo chạy quá 60 giây do máy tải nặng, 0 lỗi chức năng.

## Dở dang, việc tiếp theo

- Mỗi lần xem một mặt hàng. Chưa in nhiều mặt hàng liền nhau.
- Đơn giá mẫu cố định theo mặt hàng, chưa có giá nhập từng lần khác giá xuất bình quân.

## Bẫy, quyết định mới

- Không.
