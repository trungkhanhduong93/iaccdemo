# Điện thoại Bán hàng POS Standard tạo xuất kho BH (T1027)

- Ngày: 08/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity (3 worker Hydrogen High) code
- Trạng thái cuối phiên: Xong

## Đã làm

- Tách hàm tạo xuất kho bán hàng của web ra `src/modules/ban-hang/taoXkbh.ts`: `trangThaiXuatPos`, `useTaoXkbh`, kiểu `TtXkbh`. `ChungTuBanHang.tsx` gọi lại hook, hành vi web giữ nguyên.
- File mới `src/ui/mobile/MTamXkbh.tsx`: 3 tấm `MTamChuaXuatXkbh` (tích chọn chứng từ chưa xuất), `MTamChonXkbh` (cửa hàng, thời gian, đếm số chứng từ), `MTamTienTrinhXkbh` (tiến trình, kết quả, chứng từ còn kẹt).
- `MXuatBanPos.tsx`, chỉ gói Standard: dải cảnh báo dưới thẻ tổng, nút nổi Tạo xuất kho BH, nhãn trạng thái xuất kho trên từng dòng. Gói Plus, Pro không đổi.
- `MDsChungTuChuan.tsx`: `MDsDongPhieu` thêm prop tuỳ chọn `xuatKho`.
- `app.css`: mục cuối file T1027, lớp tiền tố `m-t1027-`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- `python tools/kiem_van.py` cho 3 file mobile: sạch.
- Worker B thử Playwright 390x844 gói Standard: tạo xuất kho, dải cảnh báo giảm 5 còn 4; Plus, Pro giữ nguyên.

## Dở dang, việc tiếp theo

- Không.
- Khác mẫu: kết quả luồng tích chọn ghi "Đã tạo N phiếu xuất kho bán hàng", chưa ghi dải số phiếu (XBH0121 đến XBH0124) vì `xuatKhoBh` chưa trả số phiếu.

## Bẫy, quyết định mới

- Không.
