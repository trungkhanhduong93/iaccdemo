# Nút Kiểm kê ngay tràn khỏi ô Tồn cuối kỳ (T1000)

- Ngày: 02/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Màn Chi phí NVL (Standard, kiểm kê định kỳ), ô Tồn cuối kỳ ở thẻ tổng: chữ đỏ và nút Kiểm kê ngay để `nowrap`. Ô chỉ rộng khoảng 250px nên nút tràn ra ngoài.
- Thêm mục T1000 cuối `src/styles/app.css`: `.nvl-kk-hang` cho xuống dòng, nút nằm dưới chữ đỏ.

## Đã kiểm

- Script đo ngoài repo `D:/trum/plane/ghi_task/do_tran_t1000.mjs`, đo 12 ca (rộng 1100 đến 1920, tất cả cửa hàng và một cửa hàng). Trước khi sửa: tràn 12 ca. Sau khi sửa: "Không tràn."
- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: 3 lỗi cũ của T987 (`#/app/kho/chung-tu-kho`, `#/app/kho/5-1-7`, `#/app/tong-hop/10-1-3` gói PR trắng trang). Không dính mục CSS này, Trum cho push.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
