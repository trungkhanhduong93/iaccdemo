# Báo cáo 2.2.2, 8.2.1, 5.2.5 và cột Kỳ trước (T1201)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `tong-hop/so-chi-tiet-tk.ts` (mới): Sổ chi tiết các tài khoản 2.2.2 theo mẫu S38-DN, S19-DNN, lấy dòng từ Sổ cái 10.4.5 và thêm cột số dư. Mở ở gói Pro, nhóm Sổ chi tiết.
- `ccdc/index.ts`: Báo cáo chi tiết chi phí trả trước 8.2.1. Còn lại = giá trị ban đầu - đã phân bổ đầu kỳ - phân bổ trong kỳ. Mở ở gói Pro theo Excel.
- `kho/doi-chieu-dinh-luong.ts` (mới): 5.2.5 tính thực tế xuất từ tồn kiểm kê, bỏ phiếu điều chỉnh sinh từ kiểm kê. Mặt hàng chưa có trong phiếu kiểm kê của kho thì ghi Chưa kiểm kê.
- B02, B03 và cột trong Thiết lập công thức: Năm nay, Năm trước đổi thành Kỳ này, Kỳ trước. Thuyết minh xem cả năm vẫn ghi Năm trước.
- `tools/xuat_bao_cao_he_thong.py`, `MBaoCaoTheoDoi.tsx`: sửa tên ba báo cáo cho khớp.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- 2.2.2 so với Sổ cái 10.4.5, tháng 9/2026: khớp đủ 246 dòng, lọc 10 đến 20 khớp 154 dòng. TT133 so 101 dòng của trang đầu, khớp.
- 8.2.1 so với 10.4.4: khớp 6 dòng, tổng còn lại 396.700.000.
- 5.2.5 ở gói Plus: 30 dòng có kiểm kê, 35 dòng chưa kiểm kê, tổng giá trị chênh lệch 3.204.000 khớp cộng tay.
- Mở ba báo cáo trên điện thoại: có số liệu, không tràn ngang.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
