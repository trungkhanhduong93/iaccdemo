# Số âm ở dải Tổng tiền, đọc số âm ô số dư (T1090)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuForm.tsx` DaiTong: bỏ cách in số âm riêng, dùng money nên số âm hiện (50) như mọi màn (theo T1089).
- `SoDuBanDau.tsx` soTien, tuSo và `ChiaSoDuQuy.tsx` docTien: chỉ hiểu là số âm khi dấu trừ đứng đầu hoặc cả chuỗi bọc ngoặc. "12-3" đọc ra 123, không ra -123.

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- Thử biểu thức nhận số âm: "12-3" không âm; "-123", "(123)", " (1.234) " là âm; "(12" không âm.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
