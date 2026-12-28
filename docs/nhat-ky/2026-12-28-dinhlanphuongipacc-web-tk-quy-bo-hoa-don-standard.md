# Web phiếu thu, chi: lọc tài khoản quỹ, bỏ Có hoá đơn ở Standard (T1181)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/generic/ChungTuForm.tsx`: thêm `dsTkQuy`. Ô tài khoản phía quỹ (chi: TK Có, thu: TK Nợ) chỉ hiện TK 111 với phiếu tiền mặt, TK 112 với phiếu ngân hàng, như điện thoại (T1178).
- `src/ui/generic/BangSua.tsx`, `src/ui/generic/KeKhaiHoaDon.tsx`: nhận danh sách này cho cột TK Nợ, TK Có và TK đối ứng của tab Kê khai hoá đơn.
- Nút Có hoá đơn, tab Kê khai hoá đơn ở phiếu chi chỉ còn ở gói Pro. Phiếu có hoá đơn mở ở gói khác cũng không hiện phần này.
- `src/modules/tien/index.ts`: 4 phiếu mẫu có hoá đơn (PC2610-0301 đến PC2610-0304) chỉ vào danh sách ở gói Pro. `VoucherScreen.tsx` tính lại danh sách khi đổi gói.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Mở phiếu chi, thu tiền mặt và ngân hàng gói Pro trên web: ô tài khoản quỹ đúng 1111, 1112, 1113 hoặc 1121, 1122, 1123.
- Gói Standard, Plus: không có nút Có hoá đơn, danh sách web và điện thoại không còn 4 phiếu mẫu. Gói Pro vẫn có.
- `tools/kiem_tra.py --nhanh` chia 4 phần: không có lỗi.

## Dở dang, việc tiếp theo

- Phiếu chi ngân hàng gói Pro: điện thoại có ô tích Có hoá đơn, web thì không (web chỉ có ở phiếu chi tiền mặt). Chờ dinhlanphuongipacc chốt theo bên nào.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Bẫy, quyết định mới

- Không.
