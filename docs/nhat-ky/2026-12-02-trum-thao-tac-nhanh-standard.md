# Thao tác nhanh Standard trả về 5 nút cũ (T1010)

- Ngày: 02/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/home/BaBaiToanStandard.tsx` `TT_NHANH_STANDARD`: bỏ Xuất huỷ, Xuất khác, thêm lại Kê khai thuế cuối danh sách.
- `src/app/thaoTacNhanh.ts` `MAC_DINH_STANDARD`: `thu, chi, nhap-mua, kiem-ke, ke-khai-thue`. Ứng viên Xuất huỷ, Xuất khác ở Tuỳ chỉnh giữ nguyên.
- Ghi QD127.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `kiem_tra.py --nhanh`: 7 lỗi có sẵn, không do T1010 (3 lỗi gói PR là T987, 4 lỗi tour Xuất bán POS là T1008).

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD127 trong `docs/QUYET-DINH.md`. Dashboard Plus, Pro dùng chung `TT_NHANH_STANDARD` nên cũng về 5 nút.
