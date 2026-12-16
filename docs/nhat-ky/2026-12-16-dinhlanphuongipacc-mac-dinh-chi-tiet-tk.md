# Mặc định theo dõi chi tiết tài khoản theo sheet TT99 (T1072)

- Ngày: 16/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Xuất danh mục tài khoản TT99, TT133 ra Excel cho người dùng rà (file không commit).
- `he-thong-tk.ts`: `chiTietTheoTk` theo sheet TT99 đã sửa, dùng cho cả TT99 và TT133.
- `HeThongTaiKhoan.tsx`: màn 1.1 và `dsTheoDoiChiTiet` lấy từ `chiTietTheoTk`.
- `tk-hang-ban.ts`: thành phẩm của dòng bán = mã hàng, không bắt chọn lại khi đã có mã hàng.

## Đã kiểm

- So `chiTietTheoTk` với 4 cột Đối tượng, Vật tư, Công việc, Thành phẩm của sheet TT99: lệch 0 tài khoản.
- `npm run typecheck`, `npm run build`: không lỗi.

## Dở dang, việc tiếp theo

- Không. Còn để ý: số dư ban đầu chi tiết của 141, 3411 đang chọn đối tượng từ danh mục nhà cung cấp. Tên tiếng Anh một số tài khoản TT133 đang lấy theo tên TT99.

## Bẫy, quyết định mới

- Không.
