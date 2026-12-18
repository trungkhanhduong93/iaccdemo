# Khai công thức dòng báo cáo theo lưới kiểu iPOS (T1077)

- Ngày: 18/12/2026
- Người: Trum, agent: Claude Code điều phối, 3 Antigravity (Hydrogen High) code
- Trạng thái cuối phiên: Xong

## Đã làm

- Bước 0 (Claude): `kieu.ts` thêm `KhoaLoc`, `LocThanhPhan`, nguồn `giaTri`, `ThanhPhan.loc`, `ThanhPhan.giaTri`, `KetQua.chuaTinh`; bỏ `locDm`, `tungTkCon`; `TruongDe` thêm `dam`, `an`, `anKhiNop`. Tạo `cot-loc.ts`: 21 cột lọc, 19 nguồn số liệu.
- W1: `tinh.ts` lấy số dư Nợ/Có từng TK chi tiết bằng max(0) rồi cộng, như Bảng cân đối tài khoản; nguồn Giá trị gõ vào; thành phần lọc cột chưa tính thì không cộng, ghi `chuaTinh`. `kiem.ts`, `mau-goc.ts`, `luu.ts` (đọc bản ghi cũ còn `locDm`, `tungTkCon`). Hộp `XemTruocBaoCao.tsx`.
- W2: `TrinhSua.tsx` viết lại khung: thanh trên, lưới chỉ tiêu ở trên (Kiểu dòng 3 loại, Công thức dòng, In đậm, Lấy số >= 0, Ẩn, Ẩn khi in), khối công thức dòng ở dưới. Xoá khung phải, cột số kỳ, hộp chọn danh mục cũ.
- W3: `LuoiThanhPhan.tsx`: lưới thành phần cuộn ngang, 4 cột đứng yên, cột lọc nhóm 2 tầng, ô Pđ, nút ⋯ mở hộp hai cột.
- Claude gộp CSS 3 anti vào cuối `app.css` mục T1077, thêm `dam`, `an`, `anKhiNop` vào `chepTruongDe`.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- B01 TT99 và TT133 tháng 9/2026: tổng tài sản = tổng nguồn vốn = 4.674.796.181. B02 TT99 không đổi (dòng 10 = 2.776.634.000, dòng 60 = 346.382.000). Số do W1 đo.
- Chụp màn B02 TT99 ở 1600x1000: bố cục khớp bản vẽ, hộp Xem trước mở được, không lỗi trang.
- Chưa đọc từng dòng diff `TrinhSua.tsx` (+500/-1559); dựa vào typecheck, kiem_tra và kịch bản Playwright của W2 (đổi kiểu, lưu, tải lại, thêm, xoá, khôi phục dòng).

## Dở dang, việc tiếp theo

- Không. Ghi nhận: cả 21 cột lọc đang `tinh: false` vì sổ cái giả (`so-cai.ts`) chỉ có nợ, có, tiền, nhóm. Muốn tính thật phải thêm mã đối tượng, quỹ, hàng hoá vào bút toán giả.
- Lưới chỉ tiêu cao cố định khoảng 8 dòng, dưới màn còn trống. Trum muốn kéo giãn thì mở việc mới.

## Bẫy, quyết định mới

- QD139 đã chốt trước phiên. Không thêm bẫy.
