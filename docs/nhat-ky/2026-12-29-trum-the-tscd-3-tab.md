# Thẻ tài sản cố định chia 3 tab, thêm lịch sử thao tác (T1192, T1193)

- Ngày: 29/12/2026
- Người: Trum, agent: Claude Code (spec, kiểm), Antigravity (code)
- Trạng thái cuối phiên: Xong

## Đã làm

- `TheTaiSan.tsx`, `LichKhauHao.tsx`, `tscd-the.css`: phần dưới có 3 tab; ô Số phiếu ở Thông tin chung; Diễn giải xuống hàng 5. Lỗi lưu rơi vào ô nằm trong bảng thì tự về tab Quá trình sử dụng.
- `kiem-the.ts`: `doiThe` so từng ô khi sửa thẻ. Lưu mà không đổi gì thì không ghi lịch sử.
- `sinh-kh.ts`: `lichSuMauThe` dựng lịch sử cho 5 thẻ mẫu; tính, xoá khấu hao ghi vào từng thẻ.
- `HopBienDong.tsx`: lập, huỷ biến động ghi vào lịch sử thẻ.
- `ChungTuForm.tsx`: `LichSu` nhận thêm `mau`. `daXoa.ts`, `nhatKyMau.ts`: dòng có `rieng` không lên Nhật ký hệ thống. `MLichSu.tsx`: "Tính khấu hao" dùng biểu tượng ghi sổ.
- `tools/kiem_tra.py`: thêm `kiem_tra_t1192_the_tscd`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `node tools/thu_tai_san.mjs`, `node tools/thu_tscd_kho.mjs`: không lỗi.
- `python tools/kiem_tra.py --nhanh` (cổng 5181): in `Không có lỗi.`

## Dở dang, việc tiếp theo

- Không. Lỗi thấy khi làm đã ghi thành T1194: tab Lịch sử của thẻ chi phí phân bổ hiện lịch sử của phiếu mua hàng MH2610-0022.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`, QD145: thêm 2 dòng về 3 tab và nội dung Lịch sử.
