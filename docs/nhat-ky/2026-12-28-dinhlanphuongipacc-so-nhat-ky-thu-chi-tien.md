# Sổ nhật ký thu tiền, Sổ nhật ký chi tiền (T1188)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tien/nhat-ky-thu-chi.ts` (mới): màn 2.2.11 Sổ nhật ký thu tiền (S03a1-DN, S03a1-DNN), màn 2.2.10 Sổ nhật ký chi tiền (S03a2-DN, S03a2-DNN), gói Pro, TT99 và TT133, nhóm Thu chi.
- Số liệu lấy cùng nguồn Sổ quỹ tiền mặt (`soQuyCn`). Phiếu thu bán hàng một dòng, tách hai cột 5111 và 33311 bằng `tachDongHachToan`.
- `types.ts`, `ReportScreen.tsx`: báo cáo bảng kê khai được `colsTheo`, cột đổi theo dòng đang xem, chế độ và bộ lọc.
- `ToGiay.tsx`: `congCot` nhận khoá dạng `du*` để cộng chuyển trang cho mọi cột tài khoản đối ứng.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Chrome, gói Pro, TT99 và TT133, tháng 9, tất cả cửa hàng: tổng thu 1.021.150.000, tổng chi 1.102.808.000, khớp Sổ quỹ tiền mặt.
- Lọc cửa hàng Lê Lợi, lọc TK 1111, xem trước khi in. Chọn sẵn một cửa hàng ở thanh trên thì ô Cửa hàng ẩn (thử ở sổ chi).
- `python tools/kiem_tra.py --nhanh`: Không có lỗi, 220 lượt mở màn, chạy chung cho T1188 và T1189.

## Dở dang, việc tiếp theo

- Số hai sổ khớp Sổ quỹ tiền mặt, không khớp TK 111 ở Sổ nhật ký chung và Sổ cái: dữ liệu mẫu của sổ quỹ và sổ cái là hai nguồn riêng, có từ trước.
- Chưa làm mới Excel báo cáo hệ thống: máy này thiếu module `build_present`, xem T1183.

## Bẫy, quyết định mới

- dinhlanphuongipacc chốt 28/12/2026: mỗi tài khoản đối ứng một cột riêng, bỏ hai cột Tài khoản khác của mẫu.
