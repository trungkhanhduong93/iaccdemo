# Ô Thời gian ở xem trước mẫu báo cáo, bộ BCTC TT99 và TT133 (T1098, T1099)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code điều phối, 2 Antigravity, 1 Codex
- Trạng thái cuối phiên: Xong

## Đã làm

- T1098: màn Xem trước báo cáo bỏ danh sách "Kỳ", dùng `ChonKhoangNgay` có sẵn (lịch hai tháng, chọn ngày, tháng, quý, nút nhanh, Xác nhận). Nhãn giấy in tự đổi: Tháng, Quý, Năm hoặc "Từ ngày ... đến ngày ...".
- T1098: `KyTinh` đổi thành `{ tu: Date; den: Date }`. `tinh.ts` quy khoảng ngày về dải tháng: đầu kỳ lấy tháng đầu, cuối kỳ lấy tháng cuối, phát sinh cộng mọi tháng, kỳ trước là dải cùng số tháng liền trước. Sửa nơi gọi ở `TrinhSua.tsx`, `XemBaoCaoTuTao.tsx`, `kiem.ts`.
- T1099: tách hàm dùng chung của mẫu gốc sang `mau-goc-chung.ts`. Mẫu mới nằm ở file riêng, đăng ký ở `MAU_GOC`, hiện trong danh sách Công thức báo cáo.
- T1099: B03 phương pháp gián tiếp (B03-DN, B03-DNN), mục II, III lấy từ mẫu trực tiếp. B03 cũ đổi tên thành "(phương pháp trực tiếp)".
- T1099: B09 thuyết minh (B09-DN, B09-DNN): tiêu đề phần I–IV, số liệu mục V, VI. Dòng dài hạn và tương đương tiền là dòng nhập tay, vì hệ thống chưa tách kỳ hạn theo tài khoản.
- T1099: F01-DNN bảng cân đối tài khoản TT133, 49 tài khoản cấp 1, 6 cột.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: kết quả ở mục dưới.
- Script tạm qua esbuild: B01, B02, B03 TT99 tháng 9, 10 trước và sau đổi `KyTinh` ra số giống hệt.
- B03 gián tiếp dòng 20, 70 bằng B03 trực tiếp từng đồng, TT99 và TT133, tháng 9 và 10/2026.
- F01: tổng Nợ bằng tổng Có ở số dư đầu kỳ, phát sinh, số dư cuối kỳ.
- `kiemMau` các mẫu mới: 0 lỗi nặng. Còn 4 cảnh báo nhẹ ở B03 gián tiếp: TK 711 nằm ở dòng 01 và dòng 05, đúng chủ ý, vì dòng 05 trừ lãi thanh lý.
- Soát tay rồi sửa lỗi worker để lại: khấu hao đếm 2147 hai lần; TT133 lệch mã dòng B03 gián tiếp; B09 cộng trùng dòng ngắn hạn và dài hạn, 411 trùng 4112, 4118; thuế phải thu ra số âm; B09 TT133 dùng TK không có (213, 521, 8211, 1282, 1283, 221, 414, 5114).

## Dở dang, việc tiếp theo

- Không.
- Dữ liệu giả chỉ có tháng 8 đến 10/2026, bút toán không có ngày. Chọn khoảng lẻ ngày thì tính tròn tháng. Khoảng có tháng ngoài dữ liệu, ví dụ Quý 3, thì ra ô trống.
- TT99 chưa có mẫu bảng cân đối tài khoản tương đương F01-DNN.

## Bẫy, quyết định mới

- Không.
