# Xem phiếu Xuất kho bán hàng điện thoại gói Standard hết lặp (T1012)

- Ngày: 03/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MXemPhieu.tsx` `renderMonXdl`: gói Standard xuất thẳng hàng bán, dòng xuất trùng món nên thẻ lặp tên, mã. Thẻ gộp còn tên, mã, một dòng Số lượng xuất kèm ĐVT. Tiêu đề mục đổi thành Hàng hoá xuất. Plus, Pro giữ thẻ món kèm nguyên vật liệu.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Chụp 390x844 gói Standard phiếu XBH2610-0029: mỗi thẻ một dòng "Số lượng xuất: 2 Chai", không còn dòng lặp.
- `kiem_tra.py --nhanh`: còn lỗi có sẵn, 3 lỗi gói PR (T987), 2 lỗi Quy trình tiền (T978).

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
