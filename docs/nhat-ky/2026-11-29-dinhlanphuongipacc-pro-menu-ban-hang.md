# Gói Pro: menu Bán hàng giống Plus (T971)

- Ngày: 29/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ban-hang/index.ts`: tab 3.1.1 gói Pro đổi nhãn thành Bán hàng (`nganGoi.PR`); tab 3.1.7 Bán hàng lập tay thêm `anTab: ['PR']`, ẩn trên thanh tab và menu web, đường dẫn vẫn mở được.
- `ChungTuBanHang.tsx`: form chứng từ gói Pro cũng có tiêu đề Bán hàng như Plus.
- Pro vốn đã dùng chung màn 3.1.1 với Plus (T953), có đủ tab con Tất cả, Đồng bộ từ POS, Lập thủ công, nên không đổi dữ liệu.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.`
- Xem trên trình duyệt cổng 5180, gói Pro: thanh tab còn Quy trình, Bán hàng, Hoá đơn bán hàng, Bán nội bộ, Hàng bán trả lại...; console không lỗi.

## Dở dang, việc tiếp theo

- Điện thoại gói Pro vẫn có mục Bán hàng 3.1.7 riêng (T833), chưa đổi. Hoá đơn điện tử vẫn đọc phiếu lưu ở `ban-hang/3-1-7` (`MAN_PR` trong `HoaDonDienTu.tsx`).

## Bẫy, quyết định mới

- Không.
