# Trang chủ Plus/Pro: biểu đồ gọn, nợ quá hạn 2 dòng, icon mở báo cáo (T979, T980, T981)

- Ngày: 29/11/2026
- Người: Trum, agent: Claude Code điều phối, 2 Antigravity (tài khoản E)
- Trạng thái cuối phiên: Xong

## Đã làm

- T979: `Charts.tsx` CotDuongChart không truyền `rong` thì tự đo bề rộng khung (ResizeObserver), thêm prop `tyLeCot` (mặc định 0.64). Trang chủ máy tính truyền `tyLeCot={0.42}`: chữ trục 11px thật, cột mảnh hơn khoảng 34%. Điện thoại vẫn truyền `rong` nên không đổi.
- T980: `KhoiNoQuaHan` mỗi đối tượng 2 dòng (tên đủ; số tiền + viên số ngày đỏ nhạt), dòng đầu tổng rút gọn "21,7 tr".
- T981: tạo `src/modules/home/moBaoCao.tsx` (bảng ghép thẻ → báo cáo `MO_BAO_CAO`, nút `NutMoBaoCao`), gắn icon ↗ vào 13 thẻ trang chủ máy tính. Bấm icon gọi `datLocDaXem` đặt sẵn kỳ đang xem rồi mở báo cáo, cùng cách trang chủ Standard đang dùng.
- Đổi link một thẻ sang trang chi tiết riêng: sửa `di` trong `MO_BAO_CAO`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi. Hai lỗi Quy trình tiền của T978 không tái hiện lần này.
- Worker A đo bằng Playwright: chữ trục 11px, cột 8.7px (66% bản cũ), đủ 13 icon, khối quá hạn 2 dòng trên máy tính và điện thoại 390x844.

## Dở dang, việc tiếp theo

- Báo cáo 10.2.3 Kết quả kinh doanh hiện "Báo cáo chưa có mẫu" ở đơn vị pm/TT99 (có sẵn, không do đợt này). Icon thẻ Lợi nhuận, Kết quả kinh doanh 13 tháng mở vào đó.

## Bẫy, quyết định mới

- Không thêm tham số `?ky=` cho báo cáo: kho trạng thái báo cáo (`tuyChinhBC.ts`) giữ cờ `kyDatSan`, lần mở thứ hai bỏ qua `?ky`. Dùng `datLocDaXem` trước khi điều hướng.
