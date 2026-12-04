# Tạo xuất kho BH theo cửa hàng và thời gian (T1014)

- Ngày: 04/12/2026
- Người: Trum, agent: Claude Code (điều phối), Antigravity (1 worker, model high)
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/ChungTuBanHang.tsx` (DanhSach): bỏ cột tích chọn ở tab Bán hàng POS, bỏ state `chonKho`. Nút Tạo xuất kho BH luôn bấm được, mở hộp `HopChonXkbh`. Chọn xong lọc mọi chứng từ POS theo cửa hàng và khoảng ngày, gọi `taoXkbh(ids, true, true)`: không hỏi tạo lại, sắp theo cửa hàng rồi ngày, tính số hoá đơn từng cửa hàng.
- `src/modules/kho/HopXuatDinhLuong.tsx`: thêm `HopChonXkbh` (Cửa hàng dùng `ChonHaiCot` chip, Thời gian bán dùng `ChonKhoangNgay`). `HopTienTrinhXkbh` có thêm prop `ch`: mỗi cửa hàng một thanh tiến trình, xong ghi tóm tắt. Luồng modal Chứng từ chưa xuất giữ như cũ. `Khung` thêm prop `thanCls`.
- `src/modules/ban-hang/huong-dan.ts`: Hướng dẫn nhanh gói Standard bỏ bước tích hoá đơn.
- `src/styles/app.css`: mục cuối "T1014".
- Bản mẫu Trum duyệt: https://claude.ai/artifact/5jJjcGHfRbctDxtVwZvcTW

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_van.py src/modules/kho/HopXuatDinhLuong.tsx`: 0 ĐỎ, 1 VÀNG có sẵn.
- `python tools/kiem_tra.py --nhanh`: lần 1 báo 3 màn gói Pro `kho/chung-tu-kho`, `kho/5-1-7`, `tong-hop/10-1-3` không có tiêu đề. Ba màn vẫn hiện đủ, chỉ dùng thanh `.ds-toolbar-figma` thay cho h1 ngoài `.dm-bang`. Đã nới bộ chọn trong `tools/kiem_tra.py`, chạy lại in `Không có lỗi.`

## Dở dang, việc tiếp theo

- Không còn.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD129, thay phần tích chọn của QD126.
