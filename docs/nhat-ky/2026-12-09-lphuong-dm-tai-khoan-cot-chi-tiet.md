# Danh mục tài khoản: cột chi tiết, tiền tệ chính (T1036)

- Ngày: 09/12/2026
- Người: LPhuong, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/danh-muc/HeThongTaiKhoan.tsx`: thêm cột Tiền tệ, Tên tiếng Anh (ẩn, hiện khi `useThongBao().nn === 'en'`), Tài khoản cha và Cấp (ẩn, bật ở Tuỳ chỉnh cột), 6 cột chi tiết bật tắt (`COT_CHI_TIET`); bỏ chữ Đang dùng, bỏ ô Cách tính tỷ giá xuất. Sửa bật tắt, loại tiền lưu trong `chinh` (`ct`, `ngoaiTe`, `tienTe`), nhớ trong phiên.
- `src/modules/danh-muc/tien-te.ts` (mới): danh mục tiền tệ có sẵn, `TIEN_TE_MAC_DINH = 'VND'`; `index.ts` mục 1.9 dùng danh sách này.
- `src/modules/he-thong/HeThong.tsx`, `src/app/session.tsx`: thẻ Tiền tệ chính ở Cấu hình kế toán, lưu `tienTeChinh` theo đơn vị.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Xem trên cổng 5180: cột, bật tắt, 1112 và 1122 hiện USD, thẻ Tiền tệ chính hiện VND.
- `python tools/kiem_tra.py --nhanh`: không ra "Không có lỗi.", lỗi đổi giữa các lần chạy (tour Sổ quỹ, Kiểm kê, Quỹ tiền, Quy trình tiền Thu tiền mặt). Cất code của phiên này đi vẫn lỗi như vậy nên không do phiên này. Chưa kiểm lại sạch.

## Dở dang, việc tiếp theo

- Tiền tệ chính chưa được màn nào dùng, mới lưu giá trị. Bật tắt chi tiết chỉ nhớ trong phiên, chưa nối dữ liệu thật.
- Tra lỗi `kiem_tra.py --nhanh` chập chờn (xem T1034).

## Bẫy, quyết định mới

- Không.
