# Gợi ý gói theo mã số thuế, kính lúp tra MST (T1145)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `Topbar.tsx`: nhãn trên nút Trải nghiệm gói là Plus khi MST 12 số hoặc chưa có MST, còn lại Pro. Đang dùng từ Plus thì là Pro.
- `HeThong.tsx` (Thông tin đơn vị): kính lúp cuối ô Mã số thuế, tra cứu giả lập, điền tên đơn vị, địa chỉ.

## Đã kiểm

- `npm run build`, `python tools/kiem_tra.py --nhanh`: không có lỗi.
- `kiem_van.py`: không có mục đỏ, `HeThong.tsx` còn 1 mục vàng kiểu bỏ dấu có từ trước.
- Xem trên cổng 5180 với đơn vị MST 10 số. Chưa xem ca MST 12 số, chưa có MST; chưa bấm thử kính lúp.
- Chưa làm mới file Excel báo cáo hệ thống: máy này thiếu `../Present/tools/build_present.py`.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
