# Bảng cân đối số phát sinh xem dạng lưới, lọc cửa hàng và tài khoản (T1125)

- Ngày: 24/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `BctcTheoMau.tsx`: mã 10.2.1 xem dạng lưới, đầu mẫu in chỉ ở bản Xem trước khi in. Cột Số tài khoản trước Tên tài khoản, tiêu đề 2 cấp Dư đầu kỳ, Phát sinh trong kỳ, Dư cuối kỳ (Nợ, Có).
- `tai-khoan-chi-tiet.ts` (mới): dòng tài khoản chi tiết dưới dòng tổng hợp in đậm. Sổ cái mẫu ghi ở tài khoản tổng hợp thì đưa về tài khoản con đầu tiên, riêng 421 về 4212.
- `tuyChinhBC.ts` (`boTkCon`), `ToGiay.tsx`, `ReportScreen.tsx`: cộng tổng không tính hai lần, ô lọc và ô tìm vẫn thấy dòng tổng hợp.
- `danh-sach.ts`, `so-cai.ts`: ô lọc Tài khoản, ô Cửa hàng khi xem tất cả cửa hàng. Số theo cửa hàng chia theo doanh thu tháng 9, không khớp Sổ quỹ.
- `ThanhChon.tsx`, `TrungTam.tsx`: báo cáo thuộc nhóm "Sổ sách kế toán theo <chế độ>" thì đường dẫn ghi đúng nhóm đó (`laSoSach`).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_tra.py --nhanh`: Không có lỗi. `kiem_van.py`: sạch.
- Xem tay gói Pro, TT99: lưới, lọc, bản xem trước khi in, chọn đủ tài khoản tổng vẫn đúng. Chưa xem TT133, chưa xem điện thoại.
- `xuat_bao_cao_he_thong.py` lỗi thiếu `build_present` trên máy này nên file Excel chưa làm mới.

## Dở dang, việc tiếp theo

- Chờ dinhlanphuongipacc bảo mới làm tương tự 10.2.2 đến 10.2.6 (`BctcTheoMau.tsx`) và báo cáo tự tạo (`XemBaoCaoTuTao.tsx`).

## Bẫy, quyết định mới

- Không.
