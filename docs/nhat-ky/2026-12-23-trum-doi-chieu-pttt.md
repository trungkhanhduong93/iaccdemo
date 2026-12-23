# Báo cáo 3.2.10 đối chiếu phương thức thanh toán (T1117)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `bao-cao.ts`: bỏ các cột doanh thu và cột Cửa hàng. Mỗi ngày một dòng, trái là tiền theo Bán hàng POS, phải là phiếu thu tham chiếu, cuối là Chênh lệch. Ô phiếu thu lệch hiện chữ đỏ.
- `tuyChinhBC.ts`: bỏ phần ẩn sẵn cột của 3.2.10 vì hai cột đó không còn.
- `app.css`, mục T1117 thay mục T1115: các cột tiền rộng đều, kẻ xám giữa hai khu.
- `bao-cao.ts`, `danh-sach.ts`: Trum bảo ẩn App giao đồ ăn. Bỏ cột ở cả hai bên, bỏ khỏi Tổng cộng, bỏ lựa chọn này ở bộ lọc Kênh bán của 3.2.10.
- `MBaoCaoDong.tsx`: trên điện thoại, mỗi ngày liệt kê từng phương thức với số POS, số phiếu thu, chênh lệch.

## Đã kiểm

- Đối từng ngày tháng 9, 10 với đơn POS gốc, cả hai cách tính thuế: khớp. Tổng Bán hàng POS cộng tiền đơn qua app giao đồ ăn bằng Tổng tiền của báo cáo 3.2.7.
- Còn 5 trên 37 ngày lệch: 10/09, 11/09, 24/09, 03/10, 07/10.
- Màn 1440: bảng rộng 1336/1336 px, 9 cột tiền cùng 135 px, không ô nào bị cắt chữ.
- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh`: không lỗi.

## Dở dang, việc tiếp theo

- Phiếu thu chưa có ô ghi phương thức thanh toán. Báo có ghi nhầm giữa Thẻ và Chuyển khoản thì báo cáo chưa bắt được.

## Bẫy, quyết định mới

- Sửa QD142 theo mục đích đối chiếu.
