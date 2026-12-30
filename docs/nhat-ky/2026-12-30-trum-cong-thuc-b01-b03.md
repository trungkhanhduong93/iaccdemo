# Công thức B01, B03 theo QD161, QD163 (T1200)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `cong-thuc/mau-goc.ts`, `mau-goc-chung.ts`: B01 và B03 trực tiếp của TT99, TT133 xếp mã theo QD161, QD163. Mẫu B01, B03 lên phiên bản 3.
- `cong-thuc/mau-goc-b03gt.ts`: B03 gián tiếp sửa cùng, để mã 20, 30, 40, 70 bằng bản trực tiếp.
- `cong-thuc/mau-goc-b09.ts`: V06.1 TT133 lấy 211 trừ 2112, 2113. V13.1, V13.2 của TT99 theo số gõ ở B01.
- `cong-thuc/o-go-b01.ts` (mới), `BctcTheoMau.tsx`: 4 ô gõ trên B01 TT99, lưu theo đơn vị, cửa hàng, kỳ. Kỳ khoá sổ thì khoá ô.
- `BctcTheoMau.tsx`, `cong-thuc/tinh.ts`: báo khi 341 dư Nợ, khi số gõ lớn hơn số dư, và liệt kê tài khoản bị gộp vào thu khác, chi khác của B03.
- `src/data/mock.ts`: thêm lý do CHI39 Chi trả cổ tức, lợi nhuận (332, 3388) và CHI40 Trả trước tiền thuê đất một lần (242).
- Sổ mẫu ghi 2141, 3411, 4111 thay cho 214, 341, 411. Sửa cùng các chỗ đọc: `so-cai.ts`, `so-bo-sung.ts`, `tt58.ts`, `chiSo.ts`, `BaoCaoTaiChinh.tsx`, `nhat-ky-chung.ts`, `tscd/index.ts`.
- `cong-thuc/kiem.ts`: hai thành phần khác điều kiện lọc không còn bị báo trùng.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_tra.py --nhanh`: "Không có lỗi."
- Thử từng tài khoản đối ứng với tiền, hai chiều, hai chế độ: B01 cân hết.
- Trực tiếp bằng gián tiếp, trừ thu chi thẳng vào 621, 622, 623, 627 (TT99) và 611, 631 (TT133) khi chưa kết chuyển.
- 4 ô gõ: gõ 120 triệu thì mã 321 là 120 triệu, mã 339 còn 480 triệu, tổng tài sản và nguồn vốn không đổi. Mở lại vẫn còn số.
- Danh sách tài khoản bị gộp: sổ mẫu không có ca nào, đã thử bằng cách bỏ bớt tài khoản khỏi mẫu. Tổng khớp số trên báo cáo.
- Chưa thử trên màn: ô bị khoá ở kỳ đã khoá sổ, dải báo 341 dư Nợ. Mới kiểm hàm hỏi khoá sổ: tháng 8 khoá, tháng 9 và 10 mở.

## Dở dang, việc tiếp theo

- CHI40 do agent thêm để mã 21 có căn cứ. Chờ Trum xác nhận tên và tài khoản gợi ý.
- Cột Số đầu năm lấy số gõ tháng 12 năm trước. Bản mẫu chỉ có sổ tháng 8 đến 10/2026 nên chưa gõ được kỳ đó.
- Cả công ty và từng cửa hàng gõ số riêng, chưa cộng dồn.
- Xem trước trong màn Cấu hình công thức không tính số gõ.
- Có từ trước, chưa sửa: B01 xem theo cửa hàng lệch 1 đến 2 đồng do làm tròn. B03 gián tiếp chưa đúng khi trích trước 335 ngoài lãi vay, góp vốn bằng hàng, quỹ 353 trả qua lương.
- Điện thoại còn dùng mẫu rút gọn cũ của báo cáo tài chính: T1210.

## Bẫy, quyết định mới

- Không có quyết định mới. Đơn vị tự thêm tài khoản vào một dòng B03 thì phải thêm cả vào danh sách trừ của dòng thu khác, chi khác, không thì bị cộng hai lần.
