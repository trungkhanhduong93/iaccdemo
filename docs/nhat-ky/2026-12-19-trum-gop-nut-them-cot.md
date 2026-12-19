# Gộp nút Thêm cột, khoá chéo công thức cột và công thức dòng (T1093)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity sửa code
- Trạng thái cuối phiên: Xong

## Đã làm

- `HopCauHinhCot.tsx`: hai nút thêm cột gộp thành "+ Thêm cột". Cột mới là cột trống, chưa có loại.
- `HopCauHinhCot.tsx`: cột trống hiện sẵn ô công thức cột. Gõ công thức thì cột thành cột tính, xoá trắng thì về cột trống.
- `HopCauHinhCot.tsx`: cột đã gắn thành phần ở lưới Chi tiết thì ẩn ô công thức, ghi "Đang lấy số từ N thành phần…". Cột gốc C01, C02 cùng luật.
- `HopCauHinhCot.tsx`: mở hộp thì cột tính chưa có công thức đổi về cột trống, hết báo đỏ "Chưa có công thức". Dòng đếm đổi thành "N/99 cột".
- `LuoiThanhPhan.tsx`: ô Cột số gõ mã cột đã có công thức thì viền đỏ, title "Cxx đã khai báo công thức cột".

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/kiem_van.py HopCauHinhCot.tsx`: 0 ĐỎ (anti chạy).
- Anti bấm thử bằng Playwright ở B01: một nút "+ Thêm cột"; C01 khoá công thức; cột mới gõ C01-C02 thành cột tính, Áp dụng được; lưới Chi tiết gõ mã cột tính thì viền đỏ.

## Dở dang, việc tiếp theo

- Ô "Số hiệu cột trên mẫu in" chỉ còn hiện ở cột đã gắn thành phần; cột trống và cột tính chưa sửa được số hiệu. Cần thì mở việc mới.

## Bẫy, quyết định mới

- Không.
