# Tấm Chia sẻ hoá đơn điện tử trên điện thoại (T1175)

- Ngày: 28/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Thêm `src/modules/ban-hang/MChiaSeHd.tsx`: tấm chọn người nhận, ứng dụng, lưu file PDF.
- `hddt.tsx`, hàm `HopXemHd`: nút Chia sẻ trên điện thoại mở tấm này, thay cho gọi thẳng bảng chia sẻ của máy.
- `HopChiaSeHd.tsx`: cho dùng chung danh sách `UNG_DUNG`.
- `app.css`: mục T1175 ở cuối file.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Bấm thử bằng Playwright khổ 390x844, gói Plus, mở từ Bán hàng POS: tìm tên không dấu, gửi 1 và nhiều người, đủ 5 ứng dụng, tải PDF, nút Mở, Esc và bấm nền chỉ đóng tấm. Đạt hết.
- Chưa thử trên điện thoại thật.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD157 trong `docs/QUYET-DINH.md`.
