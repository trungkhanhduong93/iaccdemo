# Trình sửa công thức chia đôi, cột tính ở báo cáo thường (T1060, T1061, T1062)

- Ngày: 14/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity code
- Trạng thái cuối phiên: Xong

## Đã làm

- T1060: vẽ lại art `backup/art-T1055/index.html`, ảnh `b.png`, `g.png`. Trum duyệt sau khi rút gọn chữ giải thích và bỏ số tổng ở đầu thẻ Cộng, Trừ.
- T1061, `TrinhSua.tsx`: khung sửa công thức nằm bên trái, bảng xem thử bên phải, mặc định 50/50. Vạch giữa kéo được trong khoảng 30–70%, bấm đúp về 50%, phím mũi tên đổi 2%. Tỷ lệ lưu ở khoá `iacc-ct-chia`.
- T1061: 4 ô `<select>` đổi sang `Select` của `src/ui/Dropdown.tsx`.
- T1061: khu công thức dòng tổng dùng lớp `t1059-*` của hộp Cấu hình cột. Gồm mã `[mã] =` đứng trước ô gõ, dòng "Đọc là", số thử, bảng nút chèn mã dòng và phép tính. Biểu thức sai thì báo ngay dưới ô gõ.
- T1061: câu đọc công thức gom tài khoản cùng loại số (vd "Số dư Có cuối kỳ TK 331 + 333 + 334"). Câu ghi chú rút còn một câu. Đầu thẻ Cộng, Trừ chỉ còn tên cột.
- T1061, `app.css`: thêm mục `T1061` cuối file. Khung trình sửa cao vừa màn hình, hết dải trống phía dưới.
- T1062: nút "Cấu hình cột" ở báo cáo thường của Trung tâm báo cáo. Chỉ gói Pro, chỉ máy tính, không có ở báo cáo tài chính, tờ khai, báo cáo khoá, mẫu TT58, mẫu hộ kinh doanh. Cột tính lấy cột số theo mã chữ đầu tên cột (PSN, SDCK), chỉ hiện trên màn hình, không ra bản in, Excel. Sửa `tuyChinhBC.ts`, `ReportScreen.tsx`, `HopCauHinhCot.tsx`, `TuyChinhBC.tsx`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `backup/kiem-T1061.py`, `kiem-G1.py`, `kiem-F2.py`, `kiem-G2.py`, `kiem-T1057b.py`, `kiem-T1059.py`, `kiem-T1062.py`: exit 0.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- `python tools/kiem_van.py` cho `TrinhSua.tsx` và tài liệu đã sửa: 0 ĐỎ.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD135 (cột tính ở báo cáo thường, trình sửa chia đôi 50/50 thay bố cục trong QD134).
