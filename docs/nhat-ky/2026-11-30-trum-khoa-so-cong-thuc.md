# Khoá sổ hàng loạt gọn lại, công thức chế biến Pro dùng màn Plus (T993, T994)

- Ngày: 30/11/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity (2 worker song song) viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- T993 `src/modules/tong-hop/KhoaSoStandard.tsx`: hộp Khoá, Mở khoá hàng loạt bỏ chip lọc, ô tìm, Chọn tất cả, danh sách tích. Còn ô Cửa hàng (ChonHaiCot dạng thẻ), ô Tháng, lý do (mở khoá). Danh sách tháng tính theo cửa hàng đã chọn qua `dsKyKhoa`, `dsKyMo`; dưới ô tháng in mốc khoá từng cửa hàng.
- T993 `src/styles/app.css` mục Nhóm E T889: bỏ `margin-left: 0` của thân hộp, hộp rộng 600px. Hộp Lịch sử khoá sổ (cũng dùng `ks-tb-rong`) giữ rộng 760px, sát lề như cũ qua selector `.ks-dem-ls`.
- T993 `src/styles/app.css` mục cuối "Khoá sổ hàng loạt gọn lại (T993)": đưa popover lên trên hộp, ô thẻ cửa hàng cao tự do, dòng mốc khoá.
- T994 `src/modules/kho/CongThucPlus.tsx`: `CongThucDanhMucScreen` trả màn Plus cho mọi gói. Tab Kho 9.1.3 của Pro vẫn dùng `CongThucScreen`.
- T994 `src/modules/kho/CongThucPlusForm.tsx`: Thông tin chung thành 1 thẻ 2 phần (Công thức, Phạm vi áp dụng); thẻ NVL riêng có cột #, chân bảng "N nguyên vật liệu", bỏ hàng lọc, nút xoá là thùng rác; `nhanDvt` in "Tên - MÃ" ở ô trên và cột bảng.
- T994 `src/styles/app.css` mục cuối "Form công thức chế biến theo ngôn ngữ chung (T994)".

## Đã kiểm

- `npm run typecheck`: exit 0.
- `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: còn đúng 2 lỗi cũ T987 (`[PR] #/app/kho/chung-tu-kho`, `[PR] #/app/tong-hop/10-1-3`), không do đợt này.
- Chưa bấm thử bằng mắt hộp Khoá, Mở khoá và form công thức trên trình duyệt; diff đã soát theo spec.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
