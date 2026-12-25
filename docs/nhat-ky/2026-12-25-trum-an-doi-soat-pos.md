# Ẩn màn Đối soát bán hàng với POS (T1140)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/bao-cao/danh-sach.ts`: bỏ mã 3.2.2 khỏi `MO_IFASTER`, màn ẩn ở mọi gói.
- `src/modules/home/BanLamViec.tsx`: gói Plus bỏ dòng việc và bước khoá sổ dẫn tới màn này; số bước đếm theo danh sách.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Mở 7 địa chỉ ở từng gói Free, Plus, Pro: không còn liên kết tới 3-2-2. Mở thẳng địa chỉ cũ không ra bảng đối soát.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.` (chạy ở cổng 5297 vì cổng 5180 phiên khác đang dùng)

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD147.
