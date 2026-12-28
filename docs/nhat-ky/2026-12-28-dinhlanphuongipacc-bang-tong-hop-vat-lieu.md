# Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá (T1191)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/kho/tong-hop-vat-lieu.ts` (mới): màn 5.2.16, mẫu S11-DN (TT99), S07-DNN (TT133). Mỗi mặt hàng một dòng, chỉ có số tiền. So với mẫu có thêm cột Mã hàng hoá và Tk kho, nên ký hiệu cột chữ là A, B, C, D.
- Số tiền lấy từ Báo cáo xuất nhập tồn 5.2.3. Tk kho lấy ở danh mục hàng hoá.
- Bộ lọc: Tài khoản, Kho, Hàng hoá, Nhóm hàng hoá. Chọn 156 thì lấy cả hàng khai 1561, so theo đầu số tài khoản vì TT133 không có 1561.

## Đã kiểm

- `npm run typecheck`, build: không lỗi.
- Đối chiếu tháng 8, 9, 10/2026, TT99 và TT133, cả công ty và từng cửa hàng (24 lượt): khớp Báo cáo xuất nhập tồn từng dòng và dòng Cộng.
- Bản build, gói Pro: web TT99, TT133, lọc tài khoản 156, xem trước khi in, điện thoại khung 390.
- `kiem_tra.py --nhanh`, chạy trên bản build: Không có lỗi, 222 lượt mở màn.

## Dở dang, việc tiếp theo

- Chưa làm mới Excel báo cáo hệ thống: xem T1183, máy này thiếu module `build_present`.

## Bẫy, quyết định mới

- Không có.
