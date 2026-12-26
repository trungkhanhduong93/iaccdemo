# 26/12/2026, Trum: bút toán Xuất kho bán hàng ở 10.1.1 (T1163)

## Đã làm

- Màn 10.1.1 gói Pro bỏ phiếu mẫu 5.1.2, đọc phiếu Xuất kho bán hàng thật của đơn POS và chứng từ bán hàng lập tay.
- Tab Hạch toán của phiếu và màn 10.1.1 dùng chung `butToanXdl` trong `src/modules/kho/xuat-dinh-luong.ts`. Kho xuất, Tk kho, Tk chi phí cũng chuyển về file này.
- Dòng 632 có công việc, thành phẩm. Dòng 152, 156 có mã vật tư. Ghi chú có số đơn POS nên tìm theo số đơn là ra.
- Phiếu chưa tạo, dòng chưa có giá vốn thì không có bút toán, giống tab Hạch toán của phiếu.
- `dongDanhMuc` trong `tk-hang-ban.ts` nhớ bảng mã hàng trong một lượt chạy, bỏ khi danh mục đổi. Trước đây mỗi dòng dựng lại cả danh mục.

## Đã kiểm

- Tổng tháng 10/2026: màn 5.1.2 và 10.1.1 cùng 206.815.940 đ.
- Phiếu XBH2610-0003 có 9 dòng, 119.290 đ. Phiếu XBH2610-0031 có 2 dòng, 15.300 đ. Cả hai khớp 10.1.1.
- Mở 10.1.1 trên bản build khoảng 5 giây. Bản online trước khi sửa khoảng 8 giây.
- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh` không có lỗi.

## Dở dang, việc tiếp theo

- Không có.

## Quyết định mới

- Không có. Làm theo QD154.
