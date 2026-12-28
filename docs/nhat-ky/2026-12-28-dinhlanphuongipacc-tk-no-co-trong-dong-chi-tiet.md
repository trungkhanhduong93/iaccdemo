# TK Nợ, TK Có trong dòng chi tiết phiếu thu, chi, chuyển quỹ điện thoại (T1177)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, code chờ người dùng bảo push

## Đã làm

- `src/ui/mobile/MDtThuChiXem.tsx`: bỏ khối Hạch toán riêng. Mỗi dòng ở thẻ Chi tiết ghi TK Nợ, TK Có, dưới mỗi tài khoản là chi tiết đi kèm (Đối tượng, Công việc, Thành phẩm, VTHH).
- Tài khoản lấy bằng `bosungDinhKhoan` như web. Phiếu chuyển quỹ có dòng đã ghi sẵn tài khoản thì theo dòng đó, trước đây luôn theo Từ quỹ, Đến quỹ ở đầu phiếu.
- Số tiền không lặp lại ở từng tài khoản vì bằng số tiền của dòng.
- Trình bày theo cột: nhãn Nợ, Có màu, số tài khoản, tên tài khoản. Chi tiết đi kèm nằm một dòng, nội dung thẳng mép với tên tài khoản.
- Phiếu chi có hoá đơn: đầu phiếu thêm Số, Ký hiệu, Ngày hoá đơn. Dưới Chi tiết có khối Kê khai hoá đơn: thuế suất, tiền trước thuế, tiền thuế, TK Nợ thuế, TK Có. Phiếu mẫu PC2610-0301 đến PC2610-0304.
- `src/styles/app.css`: mục T1177 cuối file.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Mở 14 phiếu thu, chi và phiếu chuyển quỹ cq-1 gói Pro ở khung 390px: đủ TK Nợ, TK Có, không tràn ngang, không lỗi console. Gói Standard, Plus không hiện tài khoản.
- `kiem_tra.py --nhanh` chia 3 phần chạy song song: chỉ T1132 báo quá 60 giây do máy chạy nhiều việc. Chạy riêng T1132: 21,9 giây, 0 lỗi.

## Dở dang, việc tiếp theo

- Form sửa phiếu trên điện thoại (`MDtThuChiLap.tsx`) chưa có phần hoá đơn. Sửa tiền một dòng thì tổng phiếu tính lại theo dòng, mất phần thuế.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Bẫy, quyết định mới

- Không.
