# Danh mục Lý do nghiệp vụ: nguồn, Dùng cho theo loại chứng từ (T991)

- Ngày: 30/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/data/mock.ts`: lý do có nguồn FABi (THU, CHI, trừ CHI35), Hệ thống (BH01, BH02, XK03, XK04), Thủ công (còn lại, kể cả Chi phí chờ phân bổ); thêm `dungMd` là Dùng cho mặc định; DS_DUNG_CHO thành 13 loại chứng từ; XK03, XK04, BH01, BH02 đều tích Chi phí trong kỳ.
- `src/modules/danh-muc/truong-dm.ts`: Dùng cho của lý do FABi, Hệ thống không bỏ tích mục mặc định (`giuChon`), thêm mục khác được; Tài khoản, Chi phí trong kỳ, phân bổ sửa được ở lý do Hệ thống; hai ô tích luôn hiện, nghiệp vụ không áp dụng thì mờ; chỉ lý do Thủ công có nút Xoá; form Nhóm lý do (`nhom-ly-do`) Tên nhóm nhiều dòng.
- `src/ui/generic/CatalogScreen.tsx`: ô chọn nhiều nhận `giuChon`.
- `src/modules/danh-muc/index.ts`: bỏ cột, bộ lọc Dùng cho và cột Số lý do ở Nhóm lý do; danh sách Lý do luôn hiện ô tích hai cột chi phí.
- `src/ui/generic/ChungTuForm.tsx`: phiếu bán gói Pro, chế độ xem, có ô Lý do nghiệp vụ dưới Địa chỉ; Bán nội bộ Pro chia đôi hàng Kênh bán, Lý do; lý do huỷ, xuất khác, điều chuyển, nhập khác lọc theo Dùng cho mới.
- `giaTriMacDinh.ts`, `MLapPhieu.tsx`, `MXemPhieu.tsx`, `danhMucStore.ts`: đổi lọc Xuất kho thành Xuất huỷ, Xuất khác.

## Đã kiểm

- Bản tạm gồm `main` cũ cộng đúng phần của phiên này: `npx tsc --noEmit` không lỗi, `npm run build` chạy xong.
- `kiem_tra.py --nhanh`: lần đầu báo 4 lỗi gói PR (Chứng từ kho, Tổng hợp 10.1.3 đã ghi ở T987; Quy trình tiền không mở form phiếu thu; Esc form phiếu thu), hai lần sau ngắt giữa chừng vì dev server chung bị tải lại. Chưa có lần chạy sạch.
- Chưa mở giao diện xem tận mắt các form vừa sửa.

## Dở dang, việc tiếp theo

- Chạy lại `python tools/kiem_tra.py --nhanh` khi không ai sửa file; xác nhận 2 lỗi Quy trình tiền, Esc form phiếu thu có phải do phần này không (nghi do việc sửa dở của người khác).
- Màn điện thoại (`MDanhMuc.tsx:392`, `MDtThuChiLap.tsx`, `MLapPhieu.tsx:1025`) chưa chỉnh theo danh sách Dùng cho mới ngoài các chỗ đổi tên.
- Xem lại: XK04 (Điều chuyển) là lý do Hệ thống, không xoá được.

## Bẫy, quyết định mới

- Không ghi vào `docs/BAY.md`, `docs/QUYET-DINH.md`.
