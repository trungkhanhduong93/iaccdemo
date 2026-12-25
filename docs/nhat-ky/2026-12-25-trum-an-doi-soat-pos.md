# Ẩn hai màn đối soát 3.2.2, 11.7 (T1140)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/bao-cao/danh-sach.ts`: bỏ mã 3.2.2 khỏi `MO_IFASTER`, màn ẩn ở mọi gói.
- `src/modules/tien-ich/index.ts`: màn 11.7 khai `goi: []`, ẩn ở mọi gói.
- `src/modules/tien-ich/quy-trinh.ts`: bước Đối soát tự động đổi thành Khớp sao kê ngân hàng.
- `src/modules/home/BanLamViec.tsx`: bỏ ô, dòng việc, bước khoá sổ về đối soát; số bước đếm theo danh sách. `src/styles/app.css`: `.flow` còn 4 cột.
- `TongQuan.tsx`, `TienIch.tsx`: bỏ cảnh báo Doanh thu lệch hoá đơn. `CuoiKy.tsx`: dòng Doanh thu FABi khớp sổ mở danh sách Bán hàng POS.
- `tools/kiem_tra.py`: ca 11.7 trên điện thoại đổi thành kiểm màn đã ẩn ở 3 gói; bỏ ảnh `08-doi-soat`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Mở các màn liên quan ở từng gói Free, Plus, Pro: không còn chữ, liên kết tới 3-2-2, 11-7. Mở thẳng địa chỉ cũ không ra bảng đối soát.
- Ca đợt 13A trên điện thoại: màn 11.7 không còn mở được ở 3 gói. Ca này còn báo 1 lỗi có từ trước: danh sách màn chưa có bản điện thoại đã cũ, ghi thành T1142.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.` (chạy ở cổng 5297 vì cổng 5180 phiên khác đang dùng)

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD147.
