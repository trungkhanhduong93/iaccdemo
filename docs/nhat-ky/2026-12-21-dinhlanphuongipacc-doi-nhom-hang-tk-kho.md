# Cảnh báo đổi tài khoản khi đổi nhóm hàng, cột Tk kho trên chứng từ bán (T1108, T1109)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- T1108: `src/modules/danh-muc/tk-phat-sinh.ts` (mới) dò phiếu đã ghi vào tài khoản cũ; `CatalogScreen.tsx` cảnh báo lúc Lưu, chặn lưu nếu kỳ đã khoá sổ, ghi nhóm và tài khoản mới lên dòng hàng. Chỉ gói Pro, chỉ web.
- T1109: `src/modules/ban-hang/hang-ban.ts` (mới) là nguồn hàng của phiếu bán (web và điện thoại), lấy từ danh mục đang hoạt động.
- T1109: cột Tk kho ở `BangHangBan.tsx`, `BangSua.tsx` (bán nội bộ), `ChungTuBanHang.tsx` (Bán hàng POS); `tk-hang-ban.ts` lấy tài khoản theo danh mục như màn Hàng hoá đang hiện.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh`: chạy trước khi push, không lỗi.
- Xem tay trên web cổng 5180 gói Pro: hai hộp cảnh báo với PHO01, ô chọn hàng, cột Tk kho.
- Chưa xem điện thoại.

## Dở dang, việc tiếp theo

- Không. Phát sinh đang đọc từ phiếu mẫu vì chưa có backend; tài khoản mới chỉ giữ tới khi tải lại trang.

## Bẫy, quyết định mới

- Không.
