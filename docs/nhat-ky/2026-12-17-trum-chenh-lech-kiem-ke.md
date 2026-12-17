# Báo cáo kiểm kê trên app: chênh lệch lấy thừa trừ thiếu (T1075)

- Ngày: 17/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MBaoCaoKiemKe.tsx`: số ở đầu thẻ, nhãn cuối thẻ và cách đếm mặt hàng thừa, thiếu, khớp đều lấy số thừa trừ số thiếu. Trước đây mặt hàng có cả thừa 2 lẫn thiếu 1 hiện "+2 kg" và "Thừa 2". Giờ hiện "+1 kg" và "Thừa 1". Thừa bằng thiếu thì hiện "Khớp".

## Đã kiểm

- `npm run typecheck`: không lỗi.
- `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.`
- Chưa mở màn hình xem bằng mắt.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
