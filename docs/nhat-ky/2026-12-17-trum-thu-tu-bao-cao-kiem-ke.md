# Báo cáo kiểm kê trên app: xếp lại dòng phần bung (T1074)

- Ngày: 17/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MBaoCaoKiemKe.tsx`: phần bung của từng mặt hàng xếp lại theo thứ tự Tồn hệ thống, Số lượng thừa, Số lượng thiếu, Tồn thực tế. Mặt hàng khớp vẫn có dòng Chênh lệch, nằm giữa hai dòng tồn. Bỏ vạch đứt ngăn hai dòng tồn vì hai dòng giờ không còn đứng cạnh nhau.

## Đã kiểm

- `npm run typecheck`: không lỗi.
- `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.`
- Chưa mở màn hình xem bằng mắt.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
