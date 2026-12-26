# Nâng cấp gói cho cả đơn vị, mua gói trên điện thoại (T1157, T1158, T1159)

- Ngày: 26/12/2026
- Người: Trum, agent: Claude Code điều phối, 3 Antigravity viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- `GoiThueBao.tsx`: mọi đường nâng cấp ra thẳng đơn cả đơn vị. Đọc thêm `?doi=`, `?them=1`. Trả tiền xong thì xoá tham số khỏi đường dẫn.
- `session.tsx`: `dsDonVi` lấy gói đã mua. `cheDoDv` nhớ thông tư theo đơn vị. `traiNghiem` nhớ cách tính thuế. Thêm `cuaHangThueBao`, `boThu`, dời `daRoiCty` về đây.
- `trai-nghiem.tsx`: `laNutChan` chặn mọi nút ghi dữ liệu ở màn Số liệu mẫu, trừ nút xoá bộ lọc, xoá lựa chọn.
- `MGoiThueBao.tsx`, `MKhac.tsx`: mua, gia hạn, đổi gói mở đơn của `GoiThueBao`. CSS ở mục T1158 cuối `app.css`.
- `thong-bao/data.ts`, `BanLamViec.tsx`: đường dẫn mở đúng màn gia hạn, màn thêm cửa hàng.
- `thue-bao.ts`, `huong-dan.ts`: sửa chữ theo cách mua mới.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Bài kiểm riêng bấm trên trình duyệt (`backup/do-nang-cap.py`, chỉ có trên máy Trum): 25/25 đạt. Trước khi sửa đạt 1/20 ở phần web và điện thoại.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- `python tools/kiem_van.py` cho các file có chữ: 0 ĐỎ.

## Dở dang, việc tiếp theo

- Không. Việc mới thấy thêm: T1160, cách tính thuế đang lưu chung cho mọi đơn vị.

## Bẫy, quyết định mới

- QD153: nâng cấp gói là mua cho cả đơn vị.
