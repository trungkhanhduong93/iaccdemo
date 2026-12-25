# Đồng bộ IVT ở Mua hàng bỏ Thanh toán công nợ (T1136)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `dong-bo-ivt.ts`, `DongBoIvt.tsx`: chỉ lấy phiếu Nhập mua. Hộp đồng bộ ở Mua hàng không còn mục Loại phiếu.
- `mock.ts`, `dinh-khoan-pro.ts`: gỡ lý do CHI36 "Thanh toán nợ NCC từ IVT".
- QD146 ghi lại lý do bỏ. Task cho dev: IFASTER-950.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.`
- Playwright trên Edge, gói Standard: đồng bộ mua hàng ra 18 phiếu, Thu chi có 0 phiếu từ IVT. Kiểm kê ra 3 phiếu. Khoá sổ tháng 10 một cửa hàng thì 6 phiếu vào hộp cảnh báo.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Phiếu chi từ IVT về không biết trả cho phiếu nhập mua nào, nên trạng thái thanh toán của phiếu nhập mua sai. Muốn làm lại thì IVT phải gửi kèm mã phiếu nhập mua.
