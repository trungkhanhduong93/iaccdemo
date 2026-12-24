# Bảng cân đối số phát sinh xem dạng lưới, lọc cửa hàng và tài khoản (T1125)

- Ngày: 24/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang (chờ xem rồi mới push)

## Đã làm

- `BctcTheoMau.tsx`: mã 10.2.1 bỏ đầu mẫu in trên màn xem, chỉ còn lưới như Sổ quỹ tiền mặt. Đầu mẫu in vẫn ở bản Xem trước khi in.
- `danh-sach.ts`: 10.2.1 thêm ô lọc Tài khoản. Ô Cửa hàng hiện khi thanh trên chọn Tất cả cửa hàng.
- `so-cai.ts`: `theoCuaHang` tính số riêng cửa hàng. Sổ cái mẫu không ghi cửa hàng nên chia theo doanh thu tháng 9, số theo cửa hàng không khớp Sổ quỹ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_tra.py --nhanh`: Không có lỗi. `kiem_van.py` 3 file: sạch.
- Xem tay gói Pro, TT99: lưới, lọc 1 cửa hàng và 2 tài khoản, Xem trước khi in. Chưa xem TT133, chưa xem điện thoại.

## Dở dang, việc tiếp theo

- Commit mới ở máy, chưa push. dinhlanphuongipacc xem xong đồng ý thì push.
- Sau đó làm tương tự 10.2.2 đến 10.2.6 (`BctcTheoMau.tsx`) và báo cáo tự tạo (`XemBaoCaoTuTao.tsx`).

## Bẫy, quyết định mới

- Không.
