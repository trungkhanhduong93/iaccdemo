# Đổi nhãn công tắc Xuất định lượng thành Xuất kho BH (T1070)

- Ngày: 16/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Đổi nhãn công tắc và nhãn đã xuất ở `ChungTuForm.tsx`, `MLapPhieu.tsx`. Phần code nằm trong commit 9c1090b1 (T1069) do hai phiên chung một thư mục.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Chưa xem bằng mắt trên trình duyệt.
- Chưa làm mới file Excel báo cáo: `tools/xuat_bao_cao_he_thong.py` báo thiếu module `build_present`.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
