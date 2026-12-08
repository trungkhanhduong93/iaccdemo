# Điện thoại 10.2.3 thả xuống dòng con (T1033)

- Ngày: 09/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity (Hydrogen High) viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MKetQuaKinhDoanh.tsx`: gom dòng con (`_con`) vào dòng cha đứng ngay trước. Bỏ dòng con không phát sinh cả hai kỳ, giống web.
- Dòng Doanh thu bán hàng, Chi phí trong tháng, Chi phí phân bổ hàng tháng có mũi tên bên phải. Bấm mở, bấm lần nữa đóng, mặc định đóng.
- Dòng con thụt vào, chữ nhỏ hơn, ghi % doanh thu và % so kỳ trước qua `lech()`. Con của chi phí tăng là đỏ, con của doanh thu tăng là xanh. Bấm dòng con mở `_drill`.
- Chi phí NVL bấm mở màn Chi phí NVL theo `_drill` của dòng.
- Ô tìm khớp cả tên dòng con, dòng con khớp thì hiện dòng cha và tự mở.
- `src/styles/app.css`: lớp `m-kqkd-mui`, `m-kqkd-con`, nút dòng cha, thêm cuối mục T1029. Dòng không có mũi tên và dòng con chừa chỗ mũi tên bên phải để cột số tiền thẳng hàng.
- `docs/QUYET-DINH.md`: thêm một ý vào QD131.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh` chạy 2 lần, cả 2 lần báo 3 lỗi. Hai lỗi Quy trình tiền gói Pro web là T978, đã gặp từ trước. Lỗi thứ ba "Sổ quỹ: kiểm tour điện thoại lỗi Locator.click: Timeout" là lỗi mới. Lỗi này không dính phần sửa: CSS mới chỉ dùng lớp `m-kqkd-`, code mới chỉ chạy ở 10.2.3. Đã ghi việc T1034. Lần chạy thứ 3, sau khi sửa thẳng cột, chỉ còn 2 lỗi T978, lỗi Sổ quỹ không lặp lại.
- Thẳng cột: Playwright đo mép phải 29 ô số tiền khi mở hết dòng cha, cùng một chỗ (333px ở 390px, 305px ở 360px), không ô nào tràn, không rớt dòng.
- `python tools/kiem_van.py src/ui/mobile/MKetQuaKinhDoanh.tsx`: sạch.
- Playwright 390px gói S, doanh nghiệp TT58: mở, đóng dòng cha; bấm dòng con đổi đường dẫn; Chi phí NVL mở `chi-phi-nvl`; tìm tên lý do chi tự mở Chi phí trong tháng. Ở 360px không dòng con nào tràn ngang.
- Tổng dòng con bằng số dòng cha (tháng 9/2026): Doanh thu 2.776.634.000, Chi phí trong tháng 1.322.250.000, Chi phí phân bổ 49.850.000.

## Dở dang, việc tiếp theo

- T1034: tour điện thoại màn Sổ quỹ trong `kiem_tra.py` (khoảng dòng 5474-5506) hết giờ khi bấm. Cần tìm xem lỗi ở bộ kiểm hay ở màn.

## Bẫy, quyết định mới

- QD131 thêm ý 10.2.3 điện thoại thả xuống dòng con. Không ghi bẫy mới.
