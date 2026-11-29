# Thẻ Công nợ có nợ quá hạn, bảng cửa hàng chữ to hơn (T976, T977)

- Ngày: 29/11/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity code T976
- Trạng thái cuối phiên: Xong

## Đã làm

- T976: `soLieuDashboardNhaHang.ts` thêm `CT_CON_NO` (chứng từ còn nợ giả) và `noQuaHan(thang, loai)`: gom theo đối tượng, chứng từ phát sinh quá 30 ngày tính tới ngày cuối tháng đang chọn, trả top 3, số đối tượng, tổng.
- T976: `DashboardNhaHang.tsx` thêm `KhoiNoQuaHan` (dùng chung web, điện thoại), bỏ dòng Phải thu trừ phải trả. `MDashboardNhaHang.tsx` làm y vậy. Link Xem tất cả: phải thu mở 3.2.9, phải trả mở 4.2.3.
- T976: cuối `app.css` mục T976: dòng Đầu kỳ, Phát sinh, Đã thu, Cuối kỳ thu từ 9px xuống 5px, khối quá hạn.
- T977: cuối `app.css` mục T977: bảng Kết quả kinh doanh theo cửa hàng chữ 14px, tiêu đề phụ 12.5px, cột Cửa hàng 17%, đệm ô 12px 14px.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_van.py` hai file dashboard: 0 ĐỎ.
- `python tools/kiem_tra.py --nhanh`: 2 lỗi ở màn Quy trình tiền (bấm ô Thu tiền mặt, Esc về Quy trình). Phần sửa không đụng màn này; ghi việc mới T978.

## Dở dang, việc tiếp theo

- Không. Lỗi kiem_tra Quy trình tiền tách thành T978.

## Bẫy, quyết định mới

- Không.
