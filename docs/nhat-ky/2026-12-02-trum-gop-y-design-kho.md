# Góp ý design 01/12: mã hóa đơn Standard, Nhập xuất tồn một kho, ô Kho theo cửa hàng (T997, T998, T999)

- Ngày: 02/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity sửa code (3 worker)
- Trạng thái cuối phiên: Xong

## Đã làm

- T997 (IFASTER-682, 685): `ChungTuBanHang.tsx` gói Standard bỏ cột Số chứng từ, cột Mã hóa đơn `#` 5 ký tự cuối đứng đầu, bấm mở phiếu. `tien/thu-pos.ts` thêm `_maHdPos`; `VoucherScreen.tsx` cột Tham chiếu gói Standard hiện `#` 5 ký tự cuối, title và ô tìm giữ mã đủ.
- T998 (IFASTER-688): `XuatNhapTon.tsx` tính theo một kho `khoXem`, ghi kho vào bộ lọc bằng `datLocDaXem`; link Thẻ kho mang kho đang xem. `TheKho.tsx` đường dẫn đủ ma, kho, ky thì bỏ popup điều kiện T844; đổi cửa hàng thì xoá kho cũ.
- T999 (IFASTER-689, 692): `loc-nguon.ts` thêm `khoCuaCn`, `LOC_KHO_BC_MOT`; `danh-sach.ts` 5.2.3 chọn một kho, 5.2.2, 5.2.4, 5.2.14 lấy kho theo cửa hàng. `tuyChinhBC.ts` `useTrangThaiLoc` lọc bỏ kho ngoài cửa hàng đang chọn lúc đọc (`locBoKhoNgoaiCn`). Điện thoại `MBaoCaoLoc.tsx`, `MBaoCaoDong.tsx` cùng luật.

## Đã kiểm

- `npm run typecheck`: thoát 0. `npm run build`: thoát 0.
- `python tools/kiem_tra.py --nhanh`: 5 lỗi, đều có từ trước: chung-tu-kho, 10-1-3 (T987), Quy trình tiền 2 lỗi (T978), `kho/5-1-7` Tính giá vốn mất tiêu đề sau T770 (ghi thêm vào T987). Không lỗi nào dính file đã sửa.
- Chưa giao worker review chéo, coordinator tự đọc diff từng file.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD124 trong `docs/QUYET-DINH.md`.
