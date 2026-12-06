# Kết chuyển cuối kỳ (T1025)

- Ngày: 06/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang (chờ push)

## Đã làm

- `src/modules/tong-hop/ket-chuyen/`: `du-lieu.ts` (danh mục, bộ mặc định TT99, TT133, kiểm tra khi lưu), `sinh.ts` (tính số dư từ sổ cái giả, sinh chứng từ vào Chứng từ khác), `KetChuyen.tsx` (màn 10.1.5), `DanhMuc.tsx` (Thiết lập bút toán).
- `tong-hop/index.ts` 10.1.5 chuyển sang màn tự viết; `HeThong.tsx` thêm thẻ Kết chuyển cuối kỳ ở Cấu hình chung; `session.tsx` thêm `kyKetChuyen`; `mock.ts` thêm lý do KHAC07; `BaoCaoTaiChinh.tsx` đọc `?ky=` để mở đúng tháng; CSS riêng `src/styles/ket-chuyen.css` (không đụng `app.css` vì đang có sửa chưa commit của người khác).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Trên 5180: chạy tháng 9, tháng 10 sinh chứng từ KC2610-xxxx thấy ở Chứng từ khác; quý 3 sau khi đổi Cấu hình chung; mở form Thêm bút toán.
- Chưa kiểm: Sửa, Xoá bút toán trong danh mục bằng tay; màn điện thoại (MKhoaSo, MTacVu còn nhắc 10.1.5); Xem báo cáo vì 10.2.1 đang ẩn tạm (QD45).

## Dở dang, việc tiếp theo

- Hỏi người dùng có push không (`git fetch`, `git pull --rebase` rồi push; cây làm việc còn 3 file của người khác chưa commit).
- Số liệu chi tiết (đối tượng, công việc...) là chia giả theo tỷ lệ vì sổ cái giả chưa có chi tiết.

## Bẫy, quyết định mới

- QD130. Không có bẫy mới.
