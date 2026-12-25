# Làm lại phân hệ Tài sản cố định (T1126 đến T1132)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/data/tai-san.ts`: công thức khấu hao theo ngày, lịch từng tháng, đoạn sử dụng, 5 tài sản mẫu khớp TK 211, 214.
- `src/modules/tscd/kho-ts.ts`, `sinh-kh.ts`: nhớ tháng đã tính theo từng cửa hàng, sinh một chứng từ khấu hao cho mỗi cửa hàng, các điều kiện chặn.
- `src/modules/tscd/loai-ts.ts`: danh mục loại TSCĐ (1.13), tài khoản riêng cho TT133 và TT99.
- `DanhSachTaiSan.tsx`, `TheTaiSan.tsx`, `kiem-the.ts`: danh sách, thẻ toàn màn hình, xoá thẻ.
- `HopBienDong.tsx`, `HopPhieuTs.tsx`, `phieu-mau.ts`: đánh giá lại, điều chuyển, ngừng khấu hao, thanh lý, huỷ phiếu, mẫu in.
- `TinhKhauHao.tsx`: mỗi tháng một dòng, bấm Tính hoặc Xoá thì mở hộp chọn cửa hàng.
- `TangGiam.tsx`, `quy-trinh.ts`, `index.ts`: tab Tăng, giảm TSCĐ, sơ đồ quy trình, menu.
- `bao-cao-ts.ts`: báo cáo 7.2.1, 7.2.2, 7.2.5 lấy số theo tháng đã tính.
- `excel-the.ts`: nhập, xuất Excel danh sách thẻ.
- `src/modules/types.ts`, `ReportScreen.tsx`: hàm `rows` của báo cáo nhận thêm chế độ kế toán.
- `MTacVu.tsx`: tính khấu hao trên điện thoại.
- `tools/kiem_tra.py`: thêm ca T1132 chạy cả luồng. `tools/thu_tai_san.mjs`, `tools/thu_tscd_kho.mjs`: kiểm công thức và kho bằng node.
- Review chéo ra 6 lỗi, đã sửa, mỗi lỗi có ca kiểm trừ lỗi hai phiếu cùng ngày:
  - Xoá được khấu hao dù thẻ có phiếu ở tháng sau.
  - Huỷ được phiếu dù tháng sau đã tính.
  - Hai phiếu cùng ngày thì hộp huỷ hiện nhầm phiếu.
  - Lập, huỷ được phiếu ở tháng đã khoá sổ.
  - Báo cáo lệch khi mới tính một phần cửa hàng, hoặc đánh giá giảm rồi thanh lý cùng tháng.
  - Đoạn thanh lý trên thẻ thiếu một ngày khấu hao.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `node tools/thu_tai_san.mjs`: Không có lỗi. `node tools/thu_tscd_kho.mjs`: đủ 15 ca.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Tháng 10/2026 cộng 31.250.000 đ. Màn Tính khấu hao, báo cáo 7.2.5 và chứng từ ra cùng số, kể cả khi có thanh lý và điều chuyển giữa tháng.

## Dở dang, việc tiếp theo

- Không dở dang.
- Mẫu Thẻ TSCĐ và Sổ TSCĐ theo TT99: thứ tự cột chờ kế toán đối chiếu với Phụ lục của thông tư.
- Để sau: sổ cái và báo cáo tài chính đọc chứng từ khấu hao người dùng lập.
- Để sau: khấu hao số dư giảm dần, theo sản lượng; lập phiếu biến động trên điện thoại; mở thẻ từ hoá đơn mua hàng.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD145.
- Thẻ chưa khấu hao nằm trong tháng đã khoá sổ vẫn sửa, xoá được. Chặn thì thẻ kẹt, các tháng sau không tính được.
- Kịch bản kiểm gọi `import('/src/data/mock.ts')` sau khi có người sửa file: trang đang dùng `mock.ts?t=...` nên kịch bản đụng vào một bản khác. Lấy đúng địa chỉ bằng `performance.getEntriesByType('resource')`.
