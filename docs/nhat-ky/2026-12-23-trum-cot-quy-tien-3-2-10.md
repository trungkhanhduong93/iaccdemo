# Khu Phiếu thu tiền của báo cáo 3.2.10 chia cột theo quỹ tiền (T1120)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ban-hang/bao-cao.ts`: phiếu thu gom theo quỹ ghi trên phiếu. Khoá `_du...` trên dòng giữ tiền Bán hàng POS phải về quỹ đó, dùng để tô chữ đỏ.
- `types.ts`, `ReportScreen.tsx`: cột bảng kê có cờ `anTrong`, mọi dòng bằng 0 thì cột tự ẩn.
- `MBaoCaoDong.tsx`: thẻ mỗi ngày trên điện thoại liệt kê các phương thức của Bán hàng POS, rồi tới các quỹ kèm chênh lệch.

## Đã kiểm

- Playwright, web, 3 cửa hàng: mỗi cửa hàng hiện đúng quỹ tiền mặt của mình và Vietcombank. Ngày 01/09 Lê Lợi: 12.102.413 và 16.481.568, chênh lệch 0. Ngày 10/09 thiếu 5.152.201, số hiện chữ đỏ.
- Playwright, điện thoại, Thảo Điền: số ngày 01/09 bằng số trên web.
- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh`: không lỗi.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa QD142: bên phải là quỹ tiền, không phải phương thức.
