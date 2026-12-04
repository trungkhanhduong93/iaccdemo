# Gói Plus mở Tiện ích, tab Đặt lịch đồng bộ (T1013)

- Ngày: 04/12/2026
- Người: Trum, agent: Claude Code (điều phối), Antigravity (3 worker)
- Trạng thái cuối phiên: Xong. `kiem_tra --nhanh` qua ở phiên T1014 (xem nhật ký `2026-12-04-trum-tao-xuat-kho-theo-cua-hang.md`)

## Đã làm

- `src/app/registry.ts`: gói Plus thôi ẩn phân hệ Tiện ích (`AN_PHAN_HE.PL` chỉ còn `tscd`).
- `src/modules/tien-ich/index.ts`: tab 11.3 đổi thành Đặt lịch đồng bộ, trỏ màn `DatLichDongBo`. Bỏ tab Quy trình. Các tab khác gắn `goi: ['S', 'PR']`, nên gói Plus chỉ thấy 11.3.
- `src/modules/tien-ich/DatLichDongBo.tsx` (mới): 3 tab nhỏ chia như Cấu hình kế toán. Chip lịch và nút Đặt lịch bên phải hàng tab. Bên dưới là lịch sử chạy (dữ liệu giả 4 lượt mỗi loại). Hộp Đặt lịch theo IVT Pro.
- `src/modules/tien-ich/ChonCuaHang.tsx` (mới): khung chọn cửa hàng cụ thể, có ô tìm, nút Đã chọn (N), Chọn tất cả.
- `src/styles/app.css`: mục cuối "Đặt lịch đồng bộ theo IVT Pro (T1013)", lớp `dlc-`.
- `src/app/SidebarFlyout.tsx`: menu bay đổi chữ thành Đặt lịch đồng bộ, bỏ Sơ đồ tiện ích.
- `src/ui/mobile/MNghiepVu.tsx`, `MTimKiem.tsx`: điện thoại gói Plus không hiện Tiện ích.
- `tools/kiem_tra.py`: bỏ địa chỉ `tien-ich/11-3`, `tien-ich/quy-trinh` khỏi bước duyệt màn điện thoại. Kiểm phân quyền T742 ở gói Plus không còn dò dòng Dashboard của Tiện ích. Thay bằng kiểm Dashboard vắng, Đặt lịch đồng bộ có mặt.
- Bản mẫu Trum duyệt: https://claude.ai/artifact/M2aAfZAUDUJDruHDaVk4vQ

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_van.py` cho 2 file mới: 0 ĐỎ, 2 VÀNG (nhãn trạng thái "Có lỗi", giữ theo IVT).
- `python tools/kiem_tra.py --nhanh` lần 1 ra 5 lỗi:
  - `[PR] #/app/kho/chung-tu-kho`, `#/app/kho/5-1-7`, `#/app/tong-hop/10-1-3`: không có tiêu đề màn.
  - Tour Xuất bán POS: hết giờ chờ.
  - Tour điện thoại Sổ quỹ: hết giờ bấm.
  - Cả 5 lỗi không dính màn Tiện ích. Lúc chạy, máy đang thiếu RAM.
- Lần 2 bị Claude Code tắt giữa chừng vì máy thiếu RAM. Chưa biết 5 lỗi trên là lỗi thật hay do máy chậm.

## Dở dang, việc tiếp theo

- Đóng bớt chương trình cho máy đủ RAM. Chạy `npm run dev` ở một cửa sổ, rồi chạy `python tools/kiem_tra.py --nhanh`.
- Còn lỗi ở `kho/chung-tu-kho`, `kho/5-1-7`, `tong-hop/10-1-3` thì so với `origin/main` trước commit T1013 xem lỗi có sẵn không.
- In `Không có lỗi.` thì làm mục "Ngay trước lệnh git push" trong AGENTS.md, rồi push.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD128.
- Bẫy bản mẫu: thân hộp flex cột có giới hạn chiều cao ép mục con co lại, nên khung danh sách còn 20px và không cuộn được. Đã chặn bằng `.dlc-than > * { flex-shrink: 0; }`.
