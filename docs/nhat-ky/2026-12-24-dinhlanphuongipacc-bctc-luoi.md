# Báo cáo tài chính xem dạng lưới, sửa tiêu đề bị cắt chữ (T1125)

- Ngày: 24/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `BctcTheoMau.tsx`: 10.2.2 đến 10.2.6 xem dạng lưới như 10.2.1, đầu mẫu in chỉ ở Xem trước khi in; ô Cửa hàng lọc được số.
- `app.css` (cuối file): ô tiêu đề cột lẻ đã kéo giãn (`th.tbl-le.da-keo`) không còn cắt chữ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_tra.py --nhanh`: Không có lỗi.
- Xem tay gói Pro, TT99: lưới 10.2.2 đến 10.2.6, bản xem trước khi in của 10.2.2, tiêu đề ở cân đối số phát sinh và dòng tiền. Chưa xem TT133, điện thoại.

## Dở dang, việc tiếp theo

- Báo cáo tự tạo (`XemBaoCaoTuTao.tsx`) vẫn xem dạng mẫu in.

## Bẫy, quyết định mới

- Không.
