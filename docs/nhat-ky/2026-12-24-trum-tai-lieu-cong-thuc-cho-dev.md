# Tài liệu công cụ khai công thức báo cáo cho dev accdev (T1124)

- Ngày: 24/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/CHO-DEV.md`: tài liệu 16 mục cho dev. Mục 16 ghi hiện trạng accdev, xem bằng tài khoản thử, chỉ gọi API đọc.
- `cho-dev/vi-du/`: sổ cái mẫu 36 bút toán, 18 ca có số, bộ tính tham chiếu Python.
- `cho-dev/mau-goc/`: 12 mẫu gốc TT99, TT133 xuất ra JSON.
- `cho-dev/man-hinh/`: 5 ảnh chụp từ bản mẫu.
- Đóng gói ở `backup/cong-thuc-bao-cao-cho-dev-2026-12-24.zip`, không đưa vào git.

## Đã kiểm

- `python tinh_mau.py` chạy từ bản giải nén: 18 ca, 0 sai.
- So với bộ tính của bản mẫu: 14 ca ra cùng số. Bốn ca 05, 16, 17, 18 không so được, lý do ở mục 15 của tài liệu.
- 12 mẫu gốc chạy qua bộ tính, không báo lỗi. B01 TT99 cân cả ba tháng.
- `python tools/kiem_van.py CHO-DEV.md`: sạch.
- Không chạy typecheck, build vì không sửa `src/`.

## Dở dang, việc tiếp theo

- Chưa đối chiếu số với accdev: chưa thấy API sổ cái, tài khoản thử không có đơn vị gói Accounting Pro.
- Mục 14 của tài liệu còn 5 câu hỏi cần kế toán trưởng, Trum và dev trả lời.

## Bẫy, quyết định mới

- QD144: khách không được vào mục Công thức báo cáo.
