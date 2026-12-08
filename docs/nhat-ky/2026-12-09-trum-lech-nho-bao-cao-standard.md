# Báo cáo điện thoại Standard: 12 lệch nhỏ dùng chung, tiêu đề một dòng (T1035, gộp T1032)

- Ngày: 09/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- So 4 màn 10.2.3, 3.2.5 (3 mẫu sổ), 3.2.8, 4.2.8 với bản vẽ duyệt https://claude.ai/artifact/2dHXrCZx69zJmFztdxuWSn ở khung 390 px. Bố cục khớp bản vẽ, lệch còn lại nằm ở 12 mục dùng chung.
- Mục 1, chip lọc: `MSoBaoCao.tsx`, `MToGiay.tsx` chỉ hiện chip điều kiện khác Kỳ, CN khi đã chọn khác "Tất cả". Chip ở `MToGiay` lấy nhãn từ `CAU_HINH_BC`, không còn hiện tên khoá.
- Mục 2: sổ ngân hàng 2.2.3 đổi chip "TK" thành "Quỹ".
- Mục 3: `MBaoCaoLoc.tsx` bỏ ô Cửa hàng thứ hai do cấu hình 2.2.1 khai thêm.
- Mục 4: số âm ở 5.2.15 và giảm giá ở 3.2.7 đổi từ cam sang `--red`.
- Mục 5: đơn vị "đ" ở dòng chi tiết đã đúng từ trước, không sửa.
- Mục 6: thanh Tổng 3.2.7 (`MTongHopBanHang.tsx`) và 5.2.9, 4.2.3, 5.2.3 (`MBaoCaoTongHopMauD.tsx`, T1028 đang giữ file, chỉ thêm 1 dòng) có dòng phụ.
- Mục 7: tiêu đề màn báo cáo một dòng, cắt "…" (cuối `app.css`, mục T1035). 12 màn Standard đều vừa một dòng, chỉ màn chờ tải của 4.2.8 bị cắt.
- Mục 8: danh sách báo cáo điện thoại hiện mã cho báo cáo chỉ có slug (3.2.7, 3.2.8, 4.2.7, 4.2.8).
- Mục 9: `gen.ts` `soChiTiet` lấy diễn giải "Thu …" cho phiếu thu, còn lại cho phiếu chi. Số sổ quỹ, sổ ngân hàng trên web cũng đổi theo.
- Mục 10: `.m-chip-xem`, `.m-ds-nut-trang-thai`, `.m-sq-btn-ic.on` dùng biến màu.
- Mục 11: sổ 3.2.5 của doanh nghiệp TT58 đã có từ T1030.
- Mục 12, gộp T1032: sổ S1a, S2a, S2b, S2c (`tt152.ts` `banHang`) lấy dòng món của 3.2.8 (`dongBan`, `tienDong` xuất từ `ban-hang/bao-cao.ts`). Tổng sổ bằng tổng 3.2.8 cùng kỳ: 2.771.498.801 tháng 9.
- Gốc lỗi T1032: `docNgay` đọc "2026-09-01" theo UTC thành 07:00 giờ VN, nên mọi sổ điện thoại lọc theo kỳ rớt dòng ngày 01. Sửa `ChonNgay.tsx` đọc YYYY-MM-DD theo giờ máy. Thuế ngành S2a giờ khớp dòng cộng.
- Ảnh tổng hợp 15 màn Standard và nháp 4 task Plane để ở scratchpad phiên, chưa đăng Plane (Trum dặn chỉ ghi nháp).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: lần 1 báo 2 lỗi ở ca Quy trình tiền → Thu tiền mặt (bộ kiểm chờ 150 ms, form tải lần đầu chậm hơn; chạy tay chờ 1 giây thì mở đúng, Esc về đúng). Lần 2 in `Không có lỗi.`
- `python tools/kiem_van.py` `MTongHopBanHang.tsx`, `MBaoCaoTongHopMauD.tsx`: sạch.
- Đo bằng Playwright 390 px: tiêu đề 12 màn cao 19 px (một dòng). S1a, S2a, 3.2.7, 3.2.8 cùng 2.771.498.801. S2a thuế GTGT 3% 73.179.981 trên cộng ngành 1 2.439.332.685.

## Dở dang, việc tiếp theo

- 10.2.3: hàng chip có thêm chip CN nên chip "So với" bị đẩy ra ngoài, phải vuốt ngang mới thấy. Đầu cột vẫn ghi "so kỳ trước", bản vẽ ghi "so tháng 8". Muốn đổi thì phải truyền kỳ qua `MBaoCaoDong.tsx` (T1028 đang giữ).
- Doanh thu 10.2.3 (2.776.634.000) và sổ S1-DNSN vẫn lấy từ `kqkd`, lệch tổng 3.2.8 (2.771.498.801).
- Đăng 4 task Plane module "Báo cáo Standard" khi Trum cho.
- Lớp CSS cũ `.m-s1a-*`, `.m-so-s1a` (T432, T553) chưa gỡ.

## Bẫy, quyết định mới

- Bẫy: `docNgay` (`ChonNgay.tsx`) từng đọc chuỗi YYYY-MM-DD theo UTC. Kỳ báo cáo điện thoại lưu dạng YYYY-MM-DD nên so với ngày dòng dd/mm/yyyy bị lệch 7 giờ. Ghi vào `docs/BAY.md`.
