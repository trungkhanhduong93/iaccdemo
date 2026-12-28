# Gói thuê bao, dùng thử theo chốt 28/12/2026 (T1171)

- Ngày: 28/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `DanhMucCuaHang.tsx`, `MCuaHang.tsx`: bỏ nút đồng bộ cửa hàng và hộp thêm cửa hàng. Xoá `MThemCuaHangFabi.tsx`, không còn nơi dùng.
- `GoiThueBao.tsx`: mua gói không cộng ngày dùng thử; nhận cửa hàng chuyển từ đơn vị khác qua `?them=1&ch=<mã>`; thêm cửa hàng thì sinh mã đối tượng nội bộ; bỏ chữ "Chưa mua".
- `BanLamViec.tsx`: thẻ cửa hàng mới mở màn Gói thuê bao.
- `TabCuaHang.tsx`, `QuanLyDonVi.tsx`: đơn vị gói Plus, Pro nhận cửa hàng thì sang màn mua gói.
- `session.tsx`, `trai-nghiem.tsx`, `MKhac.tsx`: mỗi MST dùng thử một lần, chung web và điện thoại; tải lại trang thì xoá lượt dùng thử (chỉ cho demo).
- `thue-bao.ts`: mọi cửa hàng mẫu đã mua đều có hạn.
- `OnboardFabi.tsx`: câu nhắc chỉ sang màn Gói thuê bao.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Playwright bấm thử trên web 1366x800 và điện thoại 390x844: danh mục cửa hàng, thêm cửa hàng ở Standard, dùng thử, mua khi đang dùng thử, về Standard rồi mua lại. Riêng web: thẻ ở Bàn làm việc, chuyển cửa hàng sang đơn vị Pro, thêm cửa hàng ở hộp Sửa đơn vị. Đều đúng.
- Chưa kiểm: trạng thái hết hạn dùng thử, vì ngày của bản demo cố định.

## Dở dang, việc tiếp theo

- Không. CSS riêng của `MThemCuaHangFabi.tsx` trong `app.css` còn để lại, chưa dọn.

## Bẫy, quyết định mới

- Đã ghi QD155, sửa QD148, QD149 cho khớp.
