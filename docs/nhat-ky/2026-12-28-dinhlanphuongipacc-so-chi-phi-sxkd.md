# Sổ chi phí sản xuất, kinh doanh (T1197)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/gia-thanh/so-chi-phi.ts` (mới): màn 9.2.1 theo mẫu S36-DN (TT99), S17-DNN (TT133), thay bảng mẫu Sổ tổng hợp chi phí phát sinh đang ẩn. Mỗi tài khoản một phần: số dư đầu kỳ, các dòng ghi Nợ, cộng số phát sinh, Ghi Có TK, số dư cuối kỳ. Số tiền ghi Nợ chia theo khoản mục chi phí, khoản mục nào có số mới có cột.
- `danh-sach.ts`, `plan.ts`: mở 9.2.1 cho TT99, TT133, nằm ở nhóm báo cáo Giá thành, ngay trên nhóm Sổ chi tiết.
- `so-cai.ts`: sổ cái mẫu có thêm phát sinh 621, 622, 623, 6271, 6277, 154, 335. Số tách từ giá vốn và chi phí bán hàng rồi kết chuyển qua 154 trở lại 632, 641, nên tổng các tài khoản cũ và lãi lỗ giữ nguyên. TT133 không có 621 đến 627 nên ghi thẳng 154, bút toán hai vế cùng 154 thì bỏ (`boTuChuyen`).
- Tài khoản không có phát sinh trong kỳ thì sổ không hiện, kể cả còn số dư.
- `tai-khoan-chi-tiet.ts`: ô lọc Tài khoản chỉ có tài khoản loại Chi phí sản xuất, kinh doanh. 154, 242, 335 không có trong ô lọc, xem khi không lọc tài khoản. `nhat-ky-chung.ts`: dòng nhật ký mang thêm mã mục chi phí.
- `MSoBaoCao.tsx`: điện thoại chọn khoảng ngày lẻ thì số dư đầu, cộng, số dư cuối tính lại.

## Đã kiểm

- Đối chiếu tháng 8, 9, 10/2026, TT99 và TT133, cả công ty, một cửa hàng, hai cửa hàng: khớp Sổ cái, các cột chia ra cộng lại bằng tổng số tiền.
- So báo cáo trước và sau khi thêm phát sinh, TT99, TT133: chỉ Bảng cân đối số phát sinh đổi, tổng Nợ bằng tổng Có. Cân đối kế toán, kết quả kinh doanh, lưu chuyển tiền tệ, thuyết minh, Tổng quan không đổi.
- Trình duyệt, gói Pro: nhóm báo cáo, sổ trên web, bản xem trước khi in, khung điện thoại 375.

## Dở dang, việc tiếp theo

- Mẫu có dòng Tên phân xưởng, Tên sản phẩm, dịch vụ. Sổ chưa ghi hai dòng này vì sổ cái mẫu không tách theo phân xưởng, sản phẩm.
- `kiem_tra.py --dien-thoai` dừng ở đợt 5 và đợt 7: hai bước này tìm class `m-xp-nut-menu`, `m-ds-tim-inp` không còn trên màn đang kiểm.

## Bẫy, quyết định mới

- Không.
