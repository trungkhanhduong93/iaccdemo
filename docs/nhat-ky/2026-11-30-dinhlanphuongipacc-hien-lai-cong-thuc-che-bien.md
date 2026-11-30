# Hiện lại tab Công thức chế biến ở Danh mục (T991)

- Ngày: 30/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/danh-muc/index.ts`: màn `cong-thuc-che-bien` mở cho gói Plus và Pro (trước chỉ Plus; tab ở Kho đã ẩn nên gói Pro không còn chỗ nào thấy).
- `src/modules/kho/CongThucPlus.tsx`: thêm `CongThucDanhMucScreen`, gói Plus dùng màn theo itax, gói Pro dùng `CongThucScreen` (QD99).

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: 2 lỗi ở gói Pro, `#/app/kho/chung-tu-kho` và `#/app/tong-hop/10-1-3` không có tiêu đề màn. Không thuộc phần đã sửa; thư mục lúc đó còn khoảng 50 file người khác sửa dở. Push theo yêu cầu của người dùng, chưa xác nhận nguyên nhân.
- Chưa mở xem tab trên trình duyệt ở gói Pro.

## Dở dang, việc tiếp theo

- Kiểm lại hai lỗi trên khi thư mục sạch. Chưa chạy `tools/xuat_bao_cao_he_thong.py`.

## Bẫy, quyết định mới

- Không
