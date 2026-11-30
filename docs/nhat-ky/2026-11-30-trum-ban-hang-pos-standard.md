# Bán hàng POS gói Standard: đầu phiếu thẳng hàng, bỏ giá vốn (T985, T986)

- Ngày: 30/11/2026
- Người: Trum, agent: Claude Code điều phối, 2 Antigravity làm song song
- Trạng thái cuối phiên: Xong

## Đã làm

- T985: thêm mục CSS cuối `src/styles/app.css`, chỉ áp đầu phiếu 3 khối (`.xp637-dau:not(.xp-dau4)`). Hai hàng ô đôi của khối Đơn hàng POS dùng chung một lưới. Nhãn "Không có thông tin HĐĐT" nổi ở góc, không đẩy tiêu đề khối Hoá đơn xuống.
- T986: `src/modules/ban-hang/ChungTuBanHang.tsx`, gói Standard bỏ cột Giá vốn, Tiền vốn ở bảng Hàng bán và ở hộp chọn cột, bỏ bút toán 632 ở tab Hạch toán. Plus, Pro giữ nguyên. Cột Giảm thuế GTGT giữ ở mọi gói.
- Spec: `backup/spec-T985-T986.md`.

## Đã kiểm

- Anti đo bằng Playwright ở `?goi=S`, khung 1874×922. Ô Số đơn POS và Kênh bán hàng cùng left 134, cùng rộng 201. Ô Ngày xuất và Thanh toán cùng left 418, cùng right 645, trùng mép phải ô Mã hoá đơn. Tiêu đề 3 khối cùng top 89. Dòng 1 đến 4 cùng top, lệch 0px. Ở `?goi=PR`, đầu phiếu 4 khối không đổi.
- T986: Playwright chạy ở gói S, PL, PR đều đúng. `MXuatBanPos.tsx` không có giá vốn, không phải sửa.
- `npm run typecheck`: exit 0. `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: 2 lỗi ở màn khác. `kho/chung-tu-kho` và `tong-hop/10-1-3` bị báo "không có tiêu đề màn" ở gói PR. Đã ghi việc T987.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
