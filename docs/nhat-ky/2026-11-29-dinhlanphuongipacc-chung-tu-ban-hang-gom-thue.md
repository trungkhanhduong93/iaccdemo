# Chứng từ bán hàng Pro: đơn giá bao gồm thuế, kiểm chi tiết tài khoản (T969)

- Ngày: 29/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong phần đẩy lên; còn các việc nêu ở mục Dở dang

## Đã làm

- Cấu hình chứng từ (Cấu hình kế toán, tab Chứng từ): mục Bán hàng (3.1.7) có công tắc Đơn giá mặc định bao gồm thuế (`ds-loai-ct.ts`); form Bán hàng dùng bố cục dòng như Xuất bán POS (`ban-hang/index.ts`, `dongPos`). Gói Plus lập tay ở 3.1.1 đọc cấu hình của mục Bán hàng (`ChungTuForm.tsx`).
- Gói Pro chỉ có thuế khấu trừ: `gtgtTyLe` luôn false ở gói Pro (`session.tsx`), nên ô Đơn giá bao gồm thuế và ô Thuế GTGT hiện.
- Thuế suất từng dòng chọn lại được, gõ để tìm; ô Chiết khấu, Phí dịch vụ (chỉ %), Thuế GTGT thu nhỏ; xoá % Chiết khấu ở thanh trên thì các dòng về 0 (`BangHangBan.tsx`, `Dropdown.tsx`, `app.css`).
- Bóc tách thuế dùng chung `dongBocThue` (`tk-hang-ban.ts`): hạch toán, dải tổng đáy form, hoá đơn điện tử. HĐĐT lấy đơn giá, giảm giá, chiết khấu, phí dịch vụ đã bóc thuế, thuế giữ nguyên, tổng khớp tiền bán hàng, không gồm phí vận chuyển (`hddt.tsx`). Thêm cột Đơn giá trước thuế (khi Xuất HĐĐT), Tổng tiền, Tk Gvhb; đổi nhãn % Giảm giá.
- Bút toán giá vốn đánh dấu `giaVon`, ghi nhận cả khi số tiền 0 (`tk-hang-ban.ts`, `tk-mua.ts`).
- Gõ số toàn phần mềm: ô `inputMode="decimal"` gõ `.` hay `,` đều thành dấu thập phân theo cấu hình (`phim-so.ts`, `main.tsx`). Dán số không đoán, theo quy định phần mềm.
- Tài khoản 511, 521, 632, 642 theo dõi chi tiết theo công việc (`he-thong-tk.ts`, `HeThongTaiKhoan.tsx`). Chứng từ bán hàng Pro kiểm khi lưu: thiếu khách hàng, công việc, thành phẩm, hàng hoá thì không lưu, bỏ qua thuế GTGT và tài khoản ngoài bảng (`loiChiTietBan`). Báo lỗi xong focus và nháy đúng ô (`focus-o-nhay.ts`, `data-o` ở `BangHangBan.tsx`, `BangSua.tsx`).
- Gói Pro: dòng chứng từ lấy Công việc ngầm định của kho (`cong-viec-cua-kho.ts`, `ChungTuForm.tsx`); thành phẩm bằng mã hàng hoá bán ra.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi; typecheck lại riêng bản sắp commit: không lỗi.
- `python tools/kiem_tra.py --nhanh`: chạy 3 lần đều không sạch vì có phiên khác sửa cùng thư mục (lỗi HMR, 500 ở /khoi-tao, form kho, ccdc). Lỗi T233 (khoảng trắng trong `<tr>`) do mình đã sửa. Chưa có lần chạy sạch.
- Chưa xem trực tiếp trên giao diện: trình duyệt trong phiên bị ẩn.

## Dở dang, việc tiếp theo

- Chạy lại `python tools/kiem_tra.py --nhanh` khi thư mục không còn phiên khác sửa.
- Danh mục Kho (bỏ TK ngầm định, mục chi phí ngầm định): phiên khác đã sửa `truong-dm.ts`, `danh-muc/index.ts`, nên phần này không nằm trong commit của mình.
- Chưa làm: màn điện thoại (gõ số, công việc theo kho, thành phẩm), Hoá đơn bán hàng 3.1.2 chưa có công tắc gồm thuế, báo lỗi focus cho các lỗi khác khi lưu (Kho xuất, Kênh bán), ẩn lựa chọn Tỷ lệ ở gói Pro trong Thuế và hoá đơn.

## Bẫy, quyết định mới

- Không có. Chưa ghi QD cho việc gõ số, Pro chỉ khấu trừ, tài khoản theo công việc: cần Trum duyệt.
