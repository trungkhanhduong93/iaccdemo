# Phiếu Bán hàng POS: bỏ cột giá vốn, thêm tham chiếu phiếu thu (T1103)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuBanHang.tsx`: lưới Hàng bán của phiếu POS bỏ cột Giá vốn, Tiền vốn, Tk Gvhb ở mọi gói. Tab Hạch toán giữ dòng giá vốn.
- `ChungTuBanHang.tsx`, `tt-mau.ts`, `thu-pos.ts`: gói Standard có phiếu thu tự sinh từ đơn POS đã thu, phiếu bán hiện dòng Tham chiếu.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Xem phiếu 5, 20 gói Standard và Pro trên cổng 5180: không còn ba cột; phiếu 20 có Tham chiếu, bấm mở được phiếu thu.

## Dở dang, việc tiếp theo

- Không. Dữ liệu mẫu chỉ sinh phiếu thu cho đơn của ngày cuối (07/10/2026), đơn cũ hơn chưa có phiếu thu để tham chiếu.

## Bẫy, quyết định mới

- Không.
