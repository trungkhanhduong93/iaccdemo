# Công thức báo cáo vào Cấu hình kế toán, kéo cột, gọn trình sửa, lọc theo danh mục (T1063, T1064, T1065, T1066, T1067)

- Ngày: 14/12/2026
- Người: Trum, agent: Claude Code điều phối, 2 Antigravity code, 1 Antigravity soát chéo
- Trạng thái cuối phiên: Xong

## Đã làm

- T1063: thêm thẻ Công thức báo cáo vào Cấu hình kế toán, sau thẻ Chứng từ, chỉ gói Pro (`HeThong.tsx`). Thẻ mở theo `?tab=bc`. Bỏ màn tạm khỏi menu (`he-thong/index.ts`). Đường dẫn cũ chuyển sang thẻ mới (`Screen.tsx`). `XemBaoCaoTuTao.tsx` đổi đường dẫn. `CauHinhBaoCao.tsx` bỏ lớp `page`.
- T1064: hộp Cấu hình cột kéo thả đổi thứ tự mọi cột số (`HopCauHinhCot.tsx`). `cotHien` trong `cot.ts` giữ thứ tự mảng, không ép cột kỳ lên trước. `ReportScreen.tsx` lưu thứ tự vào tuỳ chỉnh `cot`, không ghim độ rộng từ `colsGoc`.
- T1066: trình sửa bỏ cột Kỳ này và số từng khoản ở khu Cộng, Trừ. Bảng xem thử cuộn ngang, cột Chỉ tiêu và Mã dính trái (`TrinhSua.tsx`, `app.css`). Số tổng đầu ngăn lấy cột kỳ đầu tiên, không lấy cột tính.
- T1065: khu Dòng trong báo cáo hiện 2 hàng chip, nút Xem thêm (n), Thu gọn (`TrinhSua.tsx`).
- T1067: `ThanhPhan` thêm `locDm` (`kieu.ts`). Popover Lọc có mục Theo danh mục theo `dsTheoDoiChiTiet`, hộp chọn tích nhiều có ô tìm, chip "Quỹ: …". Số xem thử chưa lọc theo danh mục.

## Đã kiểm

- `npm run typecheck`: exit 0.
- `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- `python tools/kiem_van.py` cho `TrinhSua.tsx`, `HopCauHinhCot.tsx`: sạch.
- Anti chạy Playwright theo nghiệm thu từng việc trong spec: đạt.
- Chưa có ca kiểm riêng cho T1063–T1067 trong `tools/kiem_tra.py`.

## Dở dang, việc tiếp theo

- Không. T1058 còn phần quyền mới và BCTC Pro tính theo cấu hình.
- dinhlanphuongipacc cần `git pull --rebase` trước khi push T1025 vì `HeThong.tsx` đã đổi `dsTab`.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD136.
