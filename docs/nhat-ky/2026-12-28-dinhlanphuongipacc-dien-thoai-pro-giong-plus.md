# Điện thoại gói Pro giống gói Plus, thêm tab Hạch toán (T1172)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, commit trên máy, chờ người dùng bảo mới push

## Đã làm

- `capButToan.ts` (file mới): tính bút toán theo từng dòng hàng, kèm tên hàng hoá. Tài khoản lấy cùng hàm với form web và 10.1.1.
- `MXemPhieu.tsx`, `MBanHangTay.tsx`, `MXuatBanPos.tsx`: thêm tab Hạch toán cho chứng từ bán hàng, kho, kiểm kê, tổng hợp. Bỏ Hạn thanh toán.
- `MDtThuChiXem.tsx`: phiếu chuyển quỹ có tab Đính kèm, Nợ/Có nằm ở Chi tiết, bỏ tab Hạch toán.
- `MNghiepVu.tsx`, `Screen.tsx`, `MobileShell.tsx`: mục Bán hàng của gói Pro mở `3-1-1?tay=1` như gói Plus, chung dữ liệu với web. Đường dẫn cũ `3-1-7` vẫn mở được.
- `MNghiepVu.tsx`, `MDsChungTuChuan.tsx`: Bán nội bộ là menu riêng của gói Pro.
- `MLapPhieu.tsx`: ô Xuất kho BH cho gói Pro, khối Hạch toán ghi tên hàng hoá, bỏ ô Hạn thanh toán.
- `MDsChungTuChuan.tsx`, `MChungTu.tsx`, `MCcdc.tsx`: bỏ các tab chỉ gói Pro có.
- `tools/kiem_tra.py`: ca phiếu chuyển quỹ theo thẻ mới.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong.
- Ca phiếu chuyển quỹ (T1138) trong `kiem_tra.py`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: chạy liền một mạch quá 10 phút trên máy này nên chia ra chạy theo gói và theo ca. Gói Standard, Pro không lỗi. 11 ca riêng không lỗi.
- Gói Plus còn 1 lỗi có từ trước: thanh tab chỉ có 94 màn, dưới ngưỡng 110 đã cũ (T1174).
- `kiem_van.py` các file đã sửa: 0 ĐỎ.
- Chạy thử trên khung 390px, gói Pro và Plus: menu, tab, tổng Nợ bằng tổng Có, lưu chứng từ bán có tích Xuất kho BH rồi mở phiếu xuất kho. Không có lỗi JavaScript.
- Chưa thử lập mới một chứng từ từ đầu tới lúc lưu, chỉ thử sửa rồi lưu. Chưa thử trên điện thoại thật.

## Dở dang, việc tiếp theo

- Hỏi Trum: gói Plus có trạng thái Ghi sổ, Chưa ghi sổ không. dinhlanphuongipacc nói có, QD81 (sửa 13/11/2026) ghi là không. Chưa sửa gói Plus.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.
- T1173: nút Thêm ở Xuất kho bán hàng mở màn giống phiếu bán hàng.

## Bẫy, quyết định mới

- QD156 trong `docs/QUYET-DINH.md`.
