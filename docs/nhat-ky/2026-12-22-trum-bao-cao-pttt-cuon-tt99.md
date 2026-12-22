# Cuộn mẫu TT99, phiếu thu POS mọi ngày, báo cáo hàng bán theo phương thức thanh toán (T1111, T1112, T1113)

- Ngày: 22/12/2026
- Người: Trum, agent: Claude Code điều phối, 3 Antigravity viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- T1111: `src/styles/app.css` thêm mục cuối file, tờ mẫu 10.2.1 tới 10.2.6 cuộn trong khung của nó.
- T1112: `src/modules/tien/thu-pos.ts` sinh phiếu thu cho mọi đơn POS đã thu, từ 261 lên 16.557 phiếu. Hàm `dsDonPos()` trả danh sách đơn POS cùng thứ tự với màn 3.1.1.
- T1112: `phieuThuPos()` nhớ kết quả, lập lại khi phiên hoặc danh mục đổi. Thêm `phienGiamVat()` ở `giam-thue.ts`, `lanDoiDanhMuc()` ở `danhMucStore.ts`.
- T1113: báo cáo 3.2.10 ở `src/modules/ban-hang/bao-cao.ts` (`banHangTheoPttt`), mở cho Standard, Plus, Pro. Điện thoại xem dạng thẻ theo ngày.
- `MSoBaoCao.tsx`: điều kiện xem dạng bảng của 3.2.1 tới 3.2.5 không còn bắt nhầm 3.2.10.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Cuộn 12 mẫu TT99, TT133: trước khi sửa hỏng cả 12, sau khi sửa đạt cả 12.
- Báo cáo 3.2.10 cách tính khấu trừ: tổng tiền khớp 3.2.7 (tháng 9 là 3.015.984.205, tháng 10 là 669.559.651), số đơn khớp 3.2.6.
- Đổi mức giảm thuế, đổi danh mục trong cùng phiên: phiếu thu tính lại đúng.
- Trang chủ, 2.2.1, 2.2.3, 2.2.8 của gói Standard, Pro giữ nguyên số so với trước khi thêm phiếu.
- Mở Thu chi mất 1,7 giây (Standard web), 2,4 giây (Pro web), 2,1 và 2,9 giây trên khung điện thoại. Trước khi thêm phiếu là 0,4 tới 0,9 giây.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD142.
- Tháng 7, 8 báo cáo 3.2.10 trống, vì màn Bán hàng POS chỉ có đơn từ tháng 9.
- Cách tính % doanh thu: tổng tiền 3.2.10 lệch 3.2.7 khoảng 0,02%. 3.2.10 làm tròn giảm thuế từng đơn như phiếu thu, 3.2.7 làm tròn theo dòng tổng hợp.
