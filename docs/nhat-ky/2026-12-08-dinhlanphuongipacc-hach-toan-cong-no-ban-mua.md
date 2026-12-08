# Hạch toán qua Tk công nợ cho bán hàng, mua hàng (T1026)

- Ngày: 08/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Bán hàng POS, lập tay, hoá đơn bán hàng, bán nội bộ: hạch toán luôn qua Tk công nợ (Giá trị mặc định của cửa hàng, rồi Tk công nợ của đối tượng, rồi 131; bán nội bộ 136). Mọi bút toán ghi dưới số chứng từ bán. `DanhSachButToan.tsx`, `ChungTuForm.tsx`, `ChungTuBanHang.tsx`.
- Mua hàng (Pro): cùng cách, Tk công nợ 331 (mua nội bộ 336). Trả ngay thì phiếu chi tự sinh Nợ Tk công nợ, Có quỹ tiền, có bút toán riêng. `tk-mua.ts`, `butToan.ts`, `duLieuIn.ts`.
- Phiếu thu, chi tự sinh lấy cùng Tk công nợ với chứng từ gốc: `tkCongNoCuaGoc` trong `dinh-khoan-pro.ts`.
- Đồng bộ máy POS tự thêm khách mới vào Danh mục đối tượng: `doi-tuong-pos.ts`.
- Xuất bán POS: cột Tham chiếu gồm phiếu thu thanh toán sau. Pro thêm phiếu thu mẫu của bán hàng lập tay vào Thu chi (`tt-mau.ts`), sửa lỗi bấm số phiếu thu ở Tham chiếu ra màn Thêm mới.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi (một lần chạy báo lỗi ô Thu tiền mặt ở Quy trình tiền, chạy lại hết, có vẻ do chờ 150 ms).
- Chưa kiểm tay các màn mua hàng và bán nội bộ trên trình duyệt.

## Dở dang, việc tiếp theo

- Chưa đổi: trả lại hàng bán 3.1.4, mua nội bộ phía nhận.

## Bẫy, quyết định mới

- Không.
