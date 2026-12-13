# 13/12/2026, Trum: giao diện điện thoại đợt 13/12 (T1045 đến T1052)

## Đã làm

- Vẽ bản mẫu trên canvas, Trum duyệt: phân quyền (T1046), Khoá sổ Standard (T1047), 5 thẻ trang chủ phương án B (T1049). Bản vẽ lưu ở `backup/art-T1045/`, spec ở `backup/spec-T1045-T1052.md`.
- Giao 3 anti chạy song song. Anti A: T1046, T1048, T1050. Anti B: T1049, T1051, T1052. Anti C: T1045, T1047. Không vòng sửa nào.
- Ghi QD132 (phân quyền điện thoại theo tính năng), QD133 (cấu hình kế toán chỉ làm trên web).

- T1053 (sau push): mũi tên ở 5 thẻ KPI trang chủ ghim sát góc trên phải, cách mép 8px. Claude tự sửa, 4 dòng CSS.

## Kiểm

- `npm run typecheck`, `npm run build` exit 0. `python tools/kiem_tra.py --nhanh` in "Không có lỗi.".
- Ảnh trước, sau ở `backup/anh-T1045/`.

## Chốt giữa chừng

- T1049: số tiền bỏ chữ "đ"; thẻ Tồn kho ghi "giá trị cuối tháng" và số mã dưới định mức (hết + dưới), bỏ 5 chip; icon nét mảnh ghi đè CSS dưới `.m-dnh`.
- T1045: số dư ban đầu xuống dòng phụ bên trái như "Nhóm:" của Khách hàng.
- T1047: chip Cửa hàng chọn từng cửa hàng như web, không có Tất cả.
- T1048: `HeThong.tsx` đang được T1025 ghi; chỉ sửa khúc ThongTinDonVi.

## Dở dang, việc tiếp theo

- Không.
