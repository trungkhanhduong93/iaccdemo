# Nhãn gói và Số liệu mẫu ở mục Bán hàng trên điện thoại (T1170)

- Ngày: 27/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MNghiepVu.tsx`: mục Bán hàng tính nhãn gói theo tab Bán hàng (tay) của 3.1.1 như web. Standard xem Plus có nhãn Plus, Plus xem Pro bỏ nhãn Pro thừa.
- `src/app/Screen.tsx`: màn Bán hàng trên điện thoại hiện Số liệu mẫu và chặn lưu theo cùng cách tính đó, gồm danh sách, chi tiết, lập, sửa phiếu.

## Đã kiểm

- Đối chiếu nhãn từng mục Nghiệp vụ điện thoại với thanh tab web: Standard, Standard xem Plus, Standard xem Pro, Plus xem Pro. Khớp.
- Mở danh sách, lập phiếu mới rồi bấm Lưu phiếu trên điện thoại ở cả 4 trường hợp gói: đúng.
- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Chưa thử màn xem lại, sửa chứng từ cũ.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
