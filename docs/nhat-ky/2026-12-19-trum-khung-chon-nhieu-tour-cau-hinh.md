# Khung chọn nhiều ở Công thức báo cáo, tour Cấu hình kế toán (T1096, T1097)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code, Antigravity (phần giao diện khung chọn theo mẫu)
- Trạng thái cuối phiên: Xong

## Đã làm

- T1096: `LuoiThanhPhan.tsx` (OLoc) làm lại khung chọn nhiều hai ngăn theo mẫu Trum duyệt: lưới Mã, Tên, ô tích ở tiêu đề thay thanh "Chọn tất cả", hàng tìm theo từng cột dưới tiêu đề, vạch kéo giãn cột Mã (bấm đúp về mặc định), chữ dài cắt "…", chân ngăn "Hiện x / y", khung rộng 820px.
- T1096: ngăn Đã chọn tra tên cả tài khoản tổng hợp gõ tay (111, 112…) qua prop `tenMa`.
- T1096: CSS gom ở mục T1096 cuối `app.css`, mọi luật nằm dưới `.ltp-pop-hc`; gỡ khối `.ltp-pop-hc` cũ.
- T1097: `he-thong/huong-dan.ts` viết lại tour Cấu hình kế toán 9 bước theo 4 tab; `HeThong.tsx` gắn `data-hd` tabSo, tabThue, tabCt, tabBc và thueHd; `CauHinhBaoCao.tsx` gắn `data-hd="dsBc"`. Bước có `bam` tự bấm sang tab.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- `python tools/kiem_van.py src/modules/he-thong/huong-dan.ts`: 0 ĐỎ, 2 VÀNG (chữ "hóa" theo tên tab, câu mở đầu dài).
- Ảnh khung thật do anti chụp khớp mẫu. Tour T1097 chưa chạy thử bằng trình duyệt.

## Dở dang, việc tiếp theo

- Không. Nên chạy thử tour Cấu hình kế toán ở gói Pro; gói Standard ba bước cuối không có tab để khoanh.

## Bẫy, quyết định mới

- Không.
