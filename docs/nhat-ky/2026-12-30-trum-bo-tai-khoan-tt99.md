# Bộ tài khoản TT99 theo Phụ lục II (T1204)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code, Antigravity
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/danh-muc/he-thong-tk.ts`, `he-thong-tk-en.ts`: khối TT99 thêm 332, 1383, 215 và tài khoản con, 2295, 2414, 3525, 6275. Bỏ 161, 1385, 3385, 3524, 417, 441, 461, 466, 611, 631. Đổi tên 112, 2413, 3387, 4112, 419. Khối TT133 giữ nguyên.
- `mau-goc.ts`, `mau-goc-b09.ts`: phần TT99 bỏ các số trên. Đã xuất lại `cho-dev/mau-goc/TT99-*.json`.
- `docs/QUYET-DINH.md`: QD163, trả lời sáu câu hỏi của anh Quý.

## Đã kiểm

- `npm run typecheck`, `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `cho-dev/vi-du/tinh_mau.py`: 18 ca, 0 sai.

## Dở dang, việc tiếp theo

- Công thức B01, B03 theo QD161, QD163: T1200.
- Chưa mở 41111, 41112, 6231 đến 6238, 82111, 82112. Bút toán đang ghi thẳng 4111, 623, 8211, mở tài khoản con thì bản Pro chặn (QD119). Muốn mở thì đổi bút toán cùng lúc.

## Bẫy, quyết định mới

- QD163. Danh sách tài khoản lấy từ bản chép Phụ lục II trên mạng, chưa đối chiếu Công báo. Kế toán trưởng duyệt ở T04.
