# Nút Lưu là nút chính ở mọi form (T1076)

- Ngày: 18/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/generic/ChungTuForm.tsx`: form chứng từ xếp Lưu và thêm (nút viền) trước, Lưu (nút xanh) ngoài cùng bên phải. Phiếu hoá đơn điện tử giữ nhãn cũ. Phiếu nhập điều chuyển chỉ có nút Lưu, giờ nút này màu xanh. Hoá đơn thay thế, điều chỉnh và phiếu nhập điều chuyển chờ giữ nguyên.
- `src/ui/generic/CatalogScreen.tsx`: chân form danh mục khi thêm mới đổi chỗ y như trên.
- `src/modules/danh-muc/ThemBangGia.tsx`: chân form bảng giá đổi chỗ y như trên.
- Hệ thống tài khoản và form danh mục kiểu khác đã xếp đúng từ trước, không sửa. Giao diện điện thoại không đụng.
- `docs/QUYET-DINH.md`: ghi QD138.

## Đã kiểm

- `npm run typecheck`: không lỗi.
- `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.`
- Chưa mở màn hình xem bằng mắt.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD138: nút Lưu là nút chính ở mọi form.
