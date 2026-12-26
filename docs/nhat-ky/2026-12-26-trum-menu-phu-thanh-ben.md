# Bật lại menu phụ ở thanh bên (T1149)

- Ngày: 26/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/ModuleTabs.tsx`: tách danh sách tab ra hàm `tabThanh`, thanh tab và menu phụ dùng chung.
- `src/app/SidebarFlyout.tsx`: menu phụ hiện các tab từ `tabThanh`, trên 10 tab thì chia 2 cột. Xoá danh sách khai tay của các phân hệ, giữ phần Danh mục cho `MKhac.tsx`.
- `src/app/Shell.tsx`: bỏ cờ `coMenuPhu` (T227 tắt từ 14/10/2026).
- `src/styles/app.css`: mục T1149 ở cuối file.
- `src/styles/app.css`, mục T1146: nhãn gói bé cao từ 13 lên 17px, chữ từ 8.5 lên 10px, hết dính viền.
- `src/app/Shell.tsx`: phân hệ có menu phụ thì bỏ chú thích `title`, vì nó đè lên tên menu.
- `tools/kiem_tra.py`: thêm ca rê chuột từng phân hệ, so menu phụ với thanh tab, bắt lỗi tràn màn hình.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- Một lượt `kiem_tra.py --nhanh` treo 40 phút rồi bị dừng, chưa rõ nguyên nhân. Chạy lại bằng `python -u` thì xong, không lỗi.
- Script riêng ở khổ 1280x650, đủ 3 gói, thanh bên mở rộng và thu gọn: mọi phân hệ có menu phụ khớp thanh tab. Bấm mục trong menu thì mở đúng màn và menu đóng; đưa chuột ra ngoài thì menu tắt.
- Chưa thử trên máy tính bảng cảm ứng.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD150 trong `docs/QUYET-DINH.md`.
