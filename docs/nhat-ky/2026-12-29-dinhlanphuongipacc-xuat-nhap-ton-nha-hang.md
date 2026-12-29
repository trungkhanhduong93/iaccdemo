# Báo cáo xuất nhập tồn nhà hàng (T1196)

- Ngày: 29/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/kho/xnt-nha-hang.ts` (mới): chia tổng nhập, tổng xuất của Báo cáo xuất nhập tồn 5.2.3 ra từng loại phiếu. Loại nào có phát sinh trong kỳ mới có cột.
- `XuatNhapTon.tsx`: màn 5.2.17 dùng chung màn 5.2.3, chỉ khác khi có `layNguon`. Vẫn xem một kho như QD124.
- `kho/index.ts`: loại nhập lấy ở `LOAI_NHAP`, loại xuất lấy ở `XUAT_NHA_HANG`. Chuyển kho không vào báo cáo.
- `plan.ts`, `danh-sach.ts`: mở cho gói Plus, Pro, đứng ngay dưới 5.2.3.
- Cột Khách trả lại ghi là Hàng bán trả lại, dinhlanphuongipacc chốt, chỉ ở báo cáo này. Báo cáo kho khác giữ tên cũ.
- Gói Pro có cột Tk kho sau cột ĐVT, lấy ở danh mục hàng hoá như 5.2.16.
- Điện thoại: màn này đi qua `MSoBaoCao` (sửa `manMobile.ts`), bảng vuốt ngang, có nhãn kho đang xem.
- Giá trị từng loại mặc định ẩn. Hiện đủ thì bản in A4 ngang có 39 cột, chữ tràn ô.
- Có thêm dòng hàng sơ chế, bán thành phẩm khi trong kỳ có phiếu. 5.2.3 không có nhóm hàng này.

## Đã kiểm

- `npm run typecheck`, build: không lỗi. `kiem_tra.py --nhanh`: Không có lỗi, 224 lượt mở màn (chạy trước khi đổi tên cột Hàng bán trả lại).
- Tháng 8, 9, 10/2026, gói Plus và Pro, 5 kho (30 lượt): cộng các loại bằng tổng nhập, tổng xuất, cả số lượng và giá trị.
- Bản build trên trình duyệt: web gói Plus, Pro, bản in tháng 9 và tháng 10, điện thoại khung 390. 5.2.3 giữ nguyên.
- Từng mặt hàng chung với 5.2.3: tồn đầu, nhập, xuất, tồn cuối bằng nhau.

## Dở dang, việc tiếp theo

- Số liệu mẫu của 5.2.3 không cộng từ phiếu. Nhập mua, Bán hàng POS nhận phần còn lại sau khi trừ các loại khác. Phiếu cộng lại quá 70% tổng thì số các loại được co lại, nên có chỗ không bằng số trên phiếu.
- Thẻ kho mở từ báo cáo này vẫn chỉ có phiếu nhập mua và bán hàng POS, chưa chia theo loại phiếu.
- Tháng 10 gói Pro, dòng Tổng cộng lớn hơn 5.2.3 do có thêm hàng sơ chế, bán thành phẩm.
- Chưa làm mới Excel báo cáo hệ thống: xem T1183.

## Bẫy, quyết định mới

- Không có.
