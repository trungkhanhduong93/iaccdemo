# Hướng dẫn nhanh Bán hàng POS gói Standard theo màn mới (T1008)

- Ngày: 03/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/huong-dan.ts` màn `3-1-1`: bỏ 4 bước Đồng bộ (nút này T1001 đã bỏ ở gói Standard). Thêm bước tích hoá đơn, bấm Tạo xuất kho BH, xem phiếu ở tab Xuất kho bán hàng. Lưu ý thêm dải cảnh báo chưa xuất kho và việc tạo lại phiếu giữ số cũ (T1009). Sơ đồ khung màn đổi ô Đồng bộ thành Tạo xuất kho BH.
- `src/modules/ban-hang/ChungTuBanHang.tsx`: nút Tạo xuất kho BH gắn `data-hd="xkbh"` để tour khoanh đúng chỗ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `kiem_van.py src/modules/ban-hang/huong-dan.ts`: sạch.
- `kiem_tra.py --nhanh`: tour T681 (6 màn Standard) và T675 (điện thoại) đều "đúng". Còn 3 lỗi gói PR có sẵn của T987.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
