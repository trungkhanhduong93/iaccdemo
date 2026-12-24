# Đồng bộ mua hàng, kiểm kê từ IVT cho gói Standard (T1134)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/mua-hang/dong-bo-ivt.ts`: phiếu IVT mẫu, tạo phiếu Mua hàng, Phiếu chi, Kiểm kê kèm phiếu điều chỉnh, tạo nhà cung cấp và hàng hoá thiếu, giữ danh sách phiếu chờ.
- `src/modules/mua-hang/DongBoIvt.tsx`: nút Đồng bộ IVT, hộp chọn kỳ, hộp cảnh báo, nhãn vàng. Gắn vào `VoucherScreen.tsx`, chỉ hiện ở gói Standard.
- `ChungTuForm.tsx`, `MXemPhieu.tsx`, `MDtThuChiXem.tsx`: phiếu đồng bộ về ẩn nút Sửa, giữ nút Xoá. Câu hỏi xoá chỉ cách lấy lại.
- `DongBoThuChiFabi.tsx`: tích "Đồng bộ lại phiếu đã có" thì phiếu FABi đã xoá về lại.
- `daXoa.ts`: thêm `khoiPhucPhieu`, `napPhieu`. Đồng bộ lại ghi đè nội dung, giữ liên kết phiếu chi đã trả.
- `mock.ts`: lý do CHI36 "Thanh toán nợ NCC từ IVT", đối ứng 331.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.`
- Playwright trên Edge, gói Standard: đồng bộ mua hàng, kiểm kê; phiếu kỳ khoá sổ vào hộp cảnh báo; mở khoá sổ rồi đồng bộ lại; xoá phiếu, đồng bộ không tích thì không về, có tích thì về lại đúng số cũ. Không lỗi console.
- Phiếu FABi ở cả 3 gói: có nút Xoá, không có nút Sửa. Gói Standard xoá rồi lấy lại được.
- Điện thoại 390 px: phiếu FABi không có nút Sửa phiếu, phiếu lập tay vẫn có.

## Dở dang, việc tiếp theo

- Màn điện thoại chưa có nút Đồng bộ IVT. Trum cần thì mở việc mới.

## Bẫy, quyết định mới

- QD146. Chọn đúng 1 cửa hàng trong hộp đồng bộ thì ra ca lỗi giả "IVT không phản hồi" (T950), muốn thử ca chạy được thì chọn từ 2 cửa hàng.
