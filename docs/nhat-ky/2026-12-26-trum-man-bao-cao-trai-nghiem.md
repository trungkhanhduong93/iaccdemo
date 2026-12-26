# Màn báo cáo và nút khi trải nghiệm gói (T1154, T1155)

- Ngày: 26/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity sửa code
- Trạng thái cuối phiên: Xong

## Đã làm

- T1154, `src/styles/app.css`: 6 luật bố cục báo cáo khớp cả khi màn nằm trong lớp bọc `.tn-boc`. Thuyết minh báo cáo tài chính cuộn được, cụm nút đầu trang về sát phải.
- T1155, `src/app/Topbar.tsx`: nút Trải nghiệm gói hiện gói đang xem. Chưa trải nghiệm thì vẫn hiện gói khuyên dùng.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Đo bằng Playwright ở cửa sổ 1856x906, đơn vị Góc Nhỏ, trải nghiệm Pro từ Standard: cụm nút cách mép phải 14px như Pro thật, tờ thuyết minh cuộn được. Trước khi sửa là 715px và không cuộn.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Ghi `docs/BAY.md`: lớp bọc `display: contents` làm hụt luật CSS con trực tiếp.
