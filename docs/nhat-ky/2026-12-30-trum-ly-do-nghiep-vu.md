# Lý do nghiệp vụ thay Mục chi phí, tài khoản mặc định theo chế độ (T1199)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code (điều phối), Antigravity (4 lượt code)
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/data/mock.ts`: bảng tài khoản mặc định của lý do cho TT133 (`TK_LY_DO`) và phần khác của TT99 (`TK_LY_DO_TT99`), tra bằng `tkMacDinhLyDo(ten, cheDo)`. Đổi tên CHI17, KHAC01. Thêm CHI36 gas, CHI37 phí app, CHI38 thanh lý tài sản cố định.
- `gen.ts`, `danhMucStore.ts`, `dinh-khoan-pro.ts`, `ChungTuForm.tsx`, `MDtThuChiLap.tsx`, `MLapPhieu.tsx`: điền tài khoản theo chế độ của đơn vị.
- `phieu-dinh-ky.ts`, `phieu-chi-hoa-don.ts`, `dong-bo-fabi.ts`, `goc-mau.ts`: phiếu mẫu lấy tài khoản theo chế độ, bỏ số ghi cứng. Phiếu chi mẫu có hoá đơn dùng lý do có trong danh mục.
- `so-cai.ts`, `nhat-ky-chung.ts`, `so-chi-phi.ts`, `cot-loc.ts`, `kieu.ts`, `LuoiThanhPhan.tsx`: bỏ khoá mục chi phí, dùng lý do nghiệp vụ.
- `danh-sach.ts`, `so-bo-sung.ts`, `the-phan-bo.tsx`: báo cáo 10.4.3 lọc và chia nhóm theo lý do.
- `soLieuDashboardNhaHang.ts`, `DashboardNhaHang.tsx`, `moBaoCao.tsx`, `MDashboardNhaHang.tsx`: thẻ Cơ cấu chi phí gói Pro lấy số sổ cái, mở 9.2.1.
- `tuyChinhBC.ts`: bỏ khoá nhóm cũ `kmcp`, `nhomCp` trong tuỳ chỉnh báo cáo đã lưu trên máy.
- `tools/kiem_tra.py`: ca T233 chờ tài khoản 3341 thay cho 334 ở TT99, vì 334 là tài khoản tổng hợp (QD119).

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`, chạy chia 3 phần: không có lỗi.
- 21.052 dòng phiếu thu, chi mẫu ở TT133 và TT99: đủ tài khoản chi tiết, đúng tài khoản của lý do.
- Số dư, phát sinh sổ cái tháng 7 tới tháng 10, cả công ty và 3 cửa hàng: khớp bản trước khi sửa.
- Thẻ Cơ cấu chi phí tháng 10/2026: 308.123.000, khớp 9.2.1 ở cả TT99 và TT133.

## Dở dang, việc tiếp theo

- Chi phí cửa hàng trong sổ cái mẫu TT99 vẫn dồn vào 6411, chưa tách 6413, 6417, 6418 như phiếu.
- Công thức báo cáo người dùng tự lập có lọc theo mục chi phí thì phải chọn lại theo lý do.
- T1203: báo cáo 10.4.3 trên điện thoại hiện toàn số 0, lỗi có từ trước.

## Bẫy, quyết định mới

- QD162: ghi bảng tài khoản mặc định Trum đã chốt.
