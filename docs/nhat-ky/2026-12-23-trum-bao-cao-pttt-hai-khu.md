# Báo cáo 3.2.10: hai khu rõ ràng, số liệu mẫu khớp (T1115)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuBanHang.tsx`: `donChuaThu` chỉ để đơn nợ ở ngày mới nhất và khoảng 5% ngày rải rác của từng cửa hàng. Đơn App đã thu vẫn ghi khách là sàn giao đồ ăn.
- `thu-pos.ts`: đơn App đã đối soát có phiếu thu ngân hàng, đối tượng là sàn.
- `bao-cao.ts`: bỏ cột Số hoá đơn, đặt bề rộng tối thiểu cho từng cột tiền.
- `tuyChinhBC.ts`: ẩn sẵn Doanh thu tính thuế, Phí vận chuyển ở 3.2.10. Người dùng bật lại trong Cấu hình cột.
- `Table.tsx`: ô tiêu đề nhóm có thêm `data-nhom` để CSS nhận ra khu.
- `app.css`, mục T1115: kẻ xám giữa hai khu, hai dòng tổng chữ 12px. Bản đầu tô nền xanh dương, xanh lá, Trum chê màu mè nên đã bỏ.
- `bao-cao.ts`: mọi cột tiền khai cùng bề rộng 90 (`cotDeu`), Trum yêu cầu các cột đều nhau.
- `MBaoCaoDong.tsx`: thẻ trên điện thoại bỏ số đơn, giữ Đã thu.

## Đã kiểm

- Đối từng dòng tháng 9, 10 với đơn POS gốc, cả hai cách tính thuế: khớp. Còn lệch 3 trên 90 dòng tháng 9, 4 trên 21 dòng tháng 10.
- Màn 1440: bảng rộng 1336/1336 px, không ô nào bị cắt chữ.
- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: lần chạy đủ báo 2 lỗi quá giờ ở tour điện thoại của Thu chi, Sổ quỹ, lúc máy chạy 100% CPU. Chạy riêng bài T675 thì bản trước và bản sau khi sửa đều không lỗi. Chạy lại đủ bộ trước khi push.
- Mở Thu chi gói Standard trên khung điện thoại, đo 5 lượt xen kẽ: 1,18 giây, bản trước khi sửa 1,16 giây. Gói Pro đo lúc máy bận: 3,1 giây.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa câu về đơn app trong QD142.
- Báo cáo có hai dòng tổng trong lưới: Tổng trang và Tổng báo cáo. Đổi cỡ chữ thì nhắm `tr.bc-dong-tong`, bỏ sót một dòng là cột vẫn rộng như cũ.
