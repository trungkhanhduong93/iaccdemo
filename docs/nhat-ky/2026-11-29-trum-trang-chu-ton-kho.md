# Trang chủ Plus/Pro thẻ Tồn kho, bỏ thẻ Chi phí NVL 13 tháng; Xuất bán POS bỏ ô Cửa hàng (T973, T974, T975)

- Ngày: 29/11/2026
- Người: Trum, agent: Claude Code điều phối, 2 Antigravity (gemini-4-hydrogen-medium)
- Trạng thái cuối phiên: Xong

## Đã làm

- T973: trang chủ Plus/Pro bỏ thẻ "Chi phí NVL · 13 tháng · % doanh thu" ở web (`DashboardNhaHang.tsx`) và điện thoại (`MDashboardNhaHang.tsx`), xoá biến chỉ thẻ đó dùng.
- T974: chi tiết Xuất bán POS bỏ ô Cửa hàng (trùng chip cửa hàng đầu phiếu), ô Ghi chú lên thay chỗ, nhóm Hoá đơn hết ô Ghi chú. Web `ChungTuBanHang.tsx`, điện thoại `MXuatBanPos.tsx`.
- T975: thẻ KPI thứ 5 "Tồn kho": giá trị tồn cuối kỳ theo giá vốn bình quân (tổng gt1 của nhập xuất tồn), 5 chip đếm mặt hàng Hết, Dưới, Trong, Vượt ngưỡng, Khác, gộp mọi kho, theo tháng và cửa hàng đang chọn. Hàm `tonKhoTrangChu` trong `kho/data.ts`, `ChipTonKho` trong `DashboardNhaHang.tsx`, icon kho trong `VanhKhuyenNhaHang.tsx`, CSS mục T975 cuối `app.css`. Thẻ chưa bấm mở chi tiết.
- T975 dữ liệu giả: 3 NVL cuối (NVL010–012) tồn cuối 0 ở mọi kho, NVL012 âm 3 ở kho đầu cửa hàng 1. Màn Định mức tồn kho (5.1.13) khai đủ mọi kho cửa hàng, tồn hiện tại lấy từ nhập xuất tồn, min/max đặt quanh tồn để ra đủ dưới, trong, vượt ngưỡng (Trum duyệt).

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: chạy xong.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- `tonKhoTrangChu(10)`: Hết 3, Dưới 1, Trong 4, Vượt 2, Khác 3, tổng 13 = số mặt hàng, giá trị bằng tổng gt1 của `xnt(10)`.
- Playwright gói Pro, 1440 và 1280px: hàng KPI 5 thẻ trên 1 hàng, chip không tràn, không còn chữ "13 tháng · % doanh thu".
- Chưa mở xem bằng mắt bản điện thoại 390px.

## Dở dang, việc tiếp theo

- Không. Màn chi tiết khi bấm thẻ Tồn kho: Trum sẽ vẽ theo IVT Pro, giao việc mới.

## Bẫy, quyết định mới

- Không.
