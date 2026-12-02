# Xuất kho BH ở danh sách Bán hàng POS (T1001)

- Ngày: 02/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang

## Đã làm

- `ChungTuBanHang.tsx`: cột chọn, cột Trạng thái xuất kho, nút Xuất kho BH, dòng cảnh báo cùng hàng nút, ô lọc Trạng thái xuất kho cho mọi gói; Standard bỏ Đồng bộ lại.
- `xuat-dinh-luong.ts`: Standard xuất hàng theo dõi tồn kho (`monTon`), hàm `xuatKhoBh`, `lyDoChuaXuatBh`, 5 đơn mẫu chưa xuất; số phiếu XBH.
- `HopXuatDinhLuong.tsx`: popup `HopChuaXuatBh`. `plan.ts`: `THEO_ROADMAP` mở 5.1.2 cho gói Standard.
- Đổi tên Xuất kho định lượng thành Xuất kho bán hàng ở tab, tiêu đề phiếu, lý do XK03, cột Số lượng bán. Điện thoại nhận phiếu theo mã màn 5.1.2, không theo tiền tố.
- `CongCuDs.tsx`: `NutDongBo` thêm tham số `phu` (nền trắng). CSS cuối `app.css`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_van.py` trên 4 file: 0 ĐỎ.
- Gói Standard thử tay trên cổng 5180: cột, nút, cảnh báo, popup, xuất 1 đơn, phiếu hiện ở tab Xuất kho bán hàng.
- Chưa chạy `kiem_tra.py --nhanh` (cổng 5180 chạy bản cũ ở thư mục IACC DEMO). Chưa thử Plus, Pro trên trình duyệt, chưa thử điện thoại.

## Dở dang, việc tiếp theo

- Thư mục IACC DEMO còn 4 commit cục bộ chưa push (T770, T997, T945 x2), commit T997 xung đột khi rebase lên main (VoucherScreen.tsx, gen.ts, MDtThuChiDs.tsx). Cần giải quyết trước khi pull.
- Chạy `python tools/kiem_tra.py --nhanh` sau khi gộp, thử gói Plus, Pro.
- Ô Ghi chú phiếu còn chữ "theo định lượng món bán"; chưa rà báo cáo, mẫu in dùng cụm Xuất kho định lượng.

## Bẫy, quyết định mới

- QD125. Tiền tố XBH trùng phiếu Xuất bán hàng của Kho (5.1.2-2), tách bằng mã màn ở `MChungTu.tsx`, `MXemPhieu.tsx`.
