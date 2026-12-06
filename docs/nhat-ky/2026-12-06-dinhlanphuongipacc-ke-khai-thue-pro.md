# Thuế GTGT bản Pro: kê khai mua vào, bán ra theo chứng từ gốc (T1024)

- Ngày: 06/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/generic/kkTheoDong.ts` (mới): dựng dòng kê khai từ chứng từ gốc có hoá đơn, mỗi dòng hàng một dòng; chỉ bỏ hàng KKKNT. Nguồn mua vào: hoá đơn mua 4.1.2, phiếu mua 4.1.1; bán ra: hoá đơn bán 3.1.2.
- `src/ui/generic/kkNguon.ts` (mới): nơi các màn đăng ký nguồn thêm, không import gì để khỏi nạp vòng.
- `ChungTuBanHang.tsx`: đăng ký nguồn bán ra: bán hàng lập tay, Excel, POS đã có hoá đơn.
- `src/modules/tien/phieu-chi-hoa-don.ts` (mới): 4 phiếu chi mẫu có hoá đơn, đăng ký nguồn mua vào; `tien/index.ts` đưa vào danh sách Thu chi.
- `VoucherScreen.tsx`: Pro dùng nguồn trên; số chứng từ mở chứng từ gốc; bỏ Thêm mới, Đồng bộ lại; cụm Excel, Tuỳ chỉnh cột, Thao tác hàng loạt lên hàng lọc; tổng Tiền trước thuế; bộ lọc Số hoá đơn, Ký hiệu HĐ, Hàng hoá.
- `ChungTuForm.tsx`: dòng kê khai sinh từ phiếu chi lấy số phiếu chi làm số chứng từ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/kiem_van.py` các file đã sửa: 0 ĐỎ (4 VÀNG cũ ở ChungTuBanHang.tsx).
- Xem tay trên cổng 5180 gói Pro: mua vào (phiếu mua, hoá đơn, phiếu chi mẫu, KCT, 0%), bán ra (lập tay, POS), tổng, bộ lọc hàng hoá. Chưa thử riêng lọc Số hoá đơn, Ký hiệu HĐ và giao diện điện thoại.

## Dở dang, việc tiếp theo

- Không. Chưa làm: mua qua sơ chế 4.1.3, mua nội bộ 4.1.7 chưa là nguồn kê khai mua vào.

## Bẫy, quyết định mới

- Không ghi BAY.md, QUYET-DINH.md. Lưu ý: phiếu lập trong phiên chỉ nằm trong bộ nhớ trang, tải lại là mất.
