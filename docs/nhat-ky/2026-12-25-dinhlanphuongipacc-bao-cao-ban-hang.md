# Báo cáo bán hàng 3.2.1 thêm lọc kho và cột lãi gộp (T1139)

- Ngày: 25/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/data.ts`, `index.ts`: báo cáo lấy từ dòng bán POS theo cửa hàng và mặt hàng. Đổi Doanh thu thành Thành tiền, thêm Giảm giá, Chiết khấu, Phí dịch vụ, Doanh thu trước thuế, Tiền thuế, Tổng tiền sau thuế, Giá vốn, Tiền vốn, Lãi gộp, Tỷ lệ.
- Lãi gộp = Doanh thu trước thuế trừ Tiền vốn. Chưa tính giá vốn thì Tiền vốn là 0.
- Cột Cửa hàng, Kho hàng, TK kho mặc định ẩn, bật ở nút Tuỳ chỉnh (cờ `tachDong` trong `types.ts`, `tuyChinhBC.ts`, `TuyChinhBC.tsx`).
- `danh-sach.ts`, `ReportScreen.tsx`: ô lọc Kho hàng nằm ngoài thanh lọc (cờ `ngoai`), thứ tự Cửa hàng, Kho hàng và Nhóm món, Hàng hoá.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh` trên bản đã gộp main mới, đều đạt.
- Xem tay bằng trình duyệt trước khi gộp: tổng cột khớp, lọc cửa hàng và kho tính lại đúng, tính giá vốn tháng 9 thì Tiền vốn có số.

## Dở dang, việc tiếp theo

- Không. Lưu ý: chưa trừ hàng bán trả lại; cách gán Kho hàng và TK kho là giả định trên dữ liệu mẫu (đồ uống, bia rượu vào kho bar, TK 1561; còn lại 1551).

## Bẫy, quyết định mới

- Không.
