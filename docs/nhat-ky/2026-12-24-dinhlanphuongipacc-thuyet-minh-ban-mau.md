# Bản mẫu màn soạn thuyết minh BCTC theo khối (T1133)

- Ngày: 24/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Màn mới `src/modules/bao-cao/thuyet-minh/`: `khoi.ts` (mục lục I đến VIII, các khối), `so-lieu.ts` (tính số, lưu nội dung theo đơn vị, chế độ, năm), `ThuyetMinh.tsx` (mục lục, tờ sửa tại chỗ, khung nguồn số, đối chiếu B01/B02, chốt, xem bản in).
- `Screen.tsx`: 10.2.5 TT99, TT133 trên máy tính mở màn mới.
- `ThanhChon.tsx`: báo cáo không nằm trong nhóm vẫn hiện đúng tên (trước đó 10.2.5 hiện nhầm "Sổ chi phí").
- `app.css` mục T1133.

- Sửa theo góp ý: mục lục thoáng hơn; gộp Lưu và Chốt thành một nút Lưu (đã lưu thì thành Sửa); cảnh báo đầu tờ khi sổ đổi sau khi lưu (nút Lấy lại số liệu) hoặc khi lệch báo cáo tài chính; ghim thanh nút khi cuộn.

- Đang soạn: nút Lấy lại số liệu cho cả tờ (hỏi trước khi bỏ số sửa tay) và nút ở đầu mỗi bảng con; dòng nhập tay giữ nguyên.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_tra.py --nhanh`: Không có lỗi. `kiem_van.py`: 0 đỏ.
- Xem tay cổng 5180, TT99: số bảng, sửa tay, báo lệch, trả lại, chốt, bỏ chốt, thêm dòng, xem bản in. TT133: mở được, không khối lệch. Chưa bấm In thật, chưa xem điện thoại.
- `xuat_bao_cao_he_thong.py` chưa chạy được trên máy này: thiếu module `build_present`. File Excel chưa làm mới.

## Dở dang, việc tiếp theo

- Chờ kế toán đối chiếu mục lục, cột từng bảng, câu soạn sẵn với mẫu B09-DN, B09-DNN gốc.
- Số mẫu: chi tiết khách hàng, người bán, tăng giảm TSCĐ chia theo tỷ lệ. Kỳ tính là tháng 8 đến 10/2026, chưa có năm trước.
- Chưa làm: xuất Word/Excel, lấy nội dung từ năm trước, bản điện thoại.

## Bẫy, quyết định mới

- Bẫy: `tinhBaoCao` chỉ tính được kỳ nằm trong tháng 8 đến 10/2026. Truyền kỳ cả năm (từ tháng 1) thì mọi số ra 0.

Bổ sung: nút Lưu, Xuất, In nằm ở đầu màn trước Hướng dẫn. In mở khung Xem trước khi in như báo cáo khác, đóng thì về màn soạn. Xuất có Excel, CSV, PDF, HTML, XML.
Tờ thuyết minh tự cuộn, nguồn số hiện thành ô nổi cạnh ô đang bấm (bỏ cột bên phải). Xuất thêm Word (.docx, gói bằng ui/zip; đã mở thử tệp mẫu bằng Word). Kéo mép tiêu đề cột để đổi độ rộng, bấm đúp về mặc định.
Chọn kỳ báo cáo (cả năm, 6 tháng, quý, tháng) trong hộp khi mở báo cáo, đổi kỳ bằng tên kỳ cạnh tiêu đề, mỗi kỳ lưu riêng. Kỳ giữa niên độ vẫn dùng mẫu đầy đủ, chưa làm mẫu rút gọn B09a.
Mở báo cáo thì hiện hộp Chọn kỳ báo cáo, ghi rõ sẽ mở bản đã lưu, bản nháp hay lấy số theo sổ.
