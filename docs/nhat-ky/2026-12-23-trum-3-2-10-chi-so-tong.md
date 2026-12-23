# Báo cáo 3.2.10 chỉ so tổng hai bên (T1122)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ban-hang/bao-cao.ts`: bỏ phần tính tiền POS phải về từng quỹ, bỏ chữ đỏ ở các cột quỹ và cột Tổng cộng của khu Phiếu thu tiền. Cột Chênh lệch giữ nguyên.
- `MDoanhThuPttt.tsx`: bỏ dòng "Thiếu" dưới từng quỹ. Chênh lệch của ngày và của cả kỳ giữ nguyên.

## Đã kiểm

- Playwright, Lê Lợi tháng 9: ngày 10/09 trên web chỉ cột Chênh lệch màu đỏ (5.152.201). Điện thoại ghi Thiếu 5.152.201 ở thẻ ngày và thẻ Tổng cộng, dưới từng quỹ không còn dòng nào.
- `npm run typecheck`, `npm run build`: không lỗi.
- `kiem_tra.py --nhanh`: đủ mọi ca, chạy tách từng phần. Lần đầu ca T233, T681, T675 quá giờ chờ do máy đầy CPU, chạy lại riêng từng ca thì không lỗi.

## Dở dang, việc tiếp theo

- Không có. Task Plane của báo cáo này: IFASTER-929.

## Bẫy, quyết định mới

- Sửa QD142: chỉ so tổng, không so từng quỹ.
