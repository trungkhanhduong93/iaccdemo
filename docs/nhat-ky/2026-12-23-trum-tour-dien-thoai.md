# Sửa Hướng dẫn nhanh trên điện thoại (T1116)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MHuongDanNhanh.tsx`: tìm danh sách cửa hàng theo lớp mới `.ccht-tb-ds`, `.ccht-tb-dong` của hộp ThongBao.
- `src/ui/mobile/MLapPhieuKho.tsx`: nối form kiểm kê với hướng dẫn (ô Chi tiết, nút Lưu, báo phiếu đã lưu). Đang chạy hướng dẫn thì lưu xong về danh sách, lưu thường vẫn mở phiếu vừa lập.
- `tools/kiem_tra.py`, mục T675: chờ hộp lọc Sổ quỹ hiện rồi mới đóng, báo lỗi khi hướng dẫn không lưu được phiếu mẫu.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `tools/kiem_tra.py --nhanh`, chia 2 phần chạy song song, đủ mọi mục: 215 lượt mở màn và 9 mục riêng, không có lỗi.
- Mục T675 trước khi sửa báo lỗi Thu chi, Kiểm kê; sau khi sửa báo đúng cả 5 màn.
- Kiểm kê: tắt hướng dẫn thì phiếu mẫu và phiếu điều chỉnh sinh kèm đều mất. Lưu ngoài hướng dẫn mở phiếu vừa lập như cũ.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- `docs/BAY.md`: Hướng dẫn nhanh điện thoại đứng ở bước chọn cửa hàng.
