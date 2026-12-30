# Thẻ chi phí phân bổ dư đầu kỳ thêm mới không hiện (T1195)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ccdc/the-phan-bo.tsx`, `ccdc/index.ts`: thẻ mẫu và thẻ người dùng thêm đi chung hàm `moRongThe`, nên thẻ mới hiện ngay ở tab Tổng hợp và Chi tiết.
- `danhMucStore.ts`, `CatalogScreen.tsx`: sửa thẻ vừa thêm thì ghi đúng thẻ đó. Số thẻ mới không trùng số thẻ có sẵn, kể cả thẻ gói đang ẩn.
- Số thẻ mẫu đổi từ 4 sang 5 chữ số, vd TDK2512-00003, ở `ccdc/`, `tien/index.ts`, `MCcdc.tsx`, `tools/kiem_tra.py`.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Thêm hai thẻ, sửa tên một thẻ ở gói Standard, Plus, Pro: thẻ hiện đủ tên, số tiền, số thẻ 00004 và 00005.
- Gói Plus: Phân bổ, Xoá phân bổ tháng 10/2026 tính cả thẻ mới.
- Chưa thử xoá thẻ thêm mới ở kỳ chưa khoá sổ.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
