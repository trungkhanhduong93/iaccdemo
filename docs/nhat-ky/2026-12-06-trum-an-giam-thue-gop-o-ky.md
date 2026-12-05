# Ẩn Giảm thuế ở danh mục hàng hoá Standard, gộp ô kỳ trang chủ điện thoại Standard (T1015, T1016)

- Ngày: 06/12/2026
- Người: Trum, agent: Claude Code, Antigravity (T1016)
- Trạng thái cuối phiên: Xong

## Đã làm

- T1015: `src/modules/danh-muc/truong-dm.ts`, 2 ô "Giảm thuế theo quy định" thêm `goi: ['PL', 'PR']`. Gói Standard không còn ô này trong form Danh mục hàng hoá, cả web lẫn điện thoại (điện thoại dùng chung `CatalogPanel`). Phiếu bán hàng vẫn tính giảm thuế như cũ.
- T1016: `src/ui/mobile/MTrangChuStandard.tsx`, gộp chip Năm, Tháng thành chip "T10/2026". Bấm mở sheet Chọn kỳ: hàng năm ‹ 2026 ›, lưới 12 tháng, tháng chưa có dữ liệu bị mờ. Chip cửa hàng giãn hết chỗ còn lại.
- T1016: nút la bàn Xem lại hướng dẫn chuyển từ đầu trang xuống đầu thẻ Thao tác nhanh, cạnh ô (i). Giữ `aria-label="Xem lại hướng dẫn"` cho tour ở `HuongDan.tsx:88`. Thẻ Thao tác nhanh luôn hiện, kể cả khi chưa chọn thao tác nào.
- CSS ở cuối `src/styles/app.css`, mục T1016.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: 2 lỗi ở Quy trình tiền, ô Thu tiền mặt (gói PR). Đây là T978 có sẵn, không dính file đã sửa.
- Chưa xem tay trên điện thoại.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
