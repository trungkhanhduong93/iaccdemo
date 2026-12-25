# Gói thuê bao bán theo cửa hàng (T1143)

- Ngày: 25/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong phần web, đã push

## Đã làm

- `src/app/thue-bao.ts` (mới): giá, voucher, hạn, dữ liệu mẫu.
- `src/modules/he-thong/GoiThueBao.tsx` (viết lại, khối FAQ thay bằng liên kết), `DonThueBao.tsx` (mới): đơn hàng, luồng mua.
- `plan.ts`: giá mới, bỏ giá theo tháng, sửa tính năng Plus, Pro. `session.tsx`: thêm `thueBao`.
- `MGoiThueBao.tsx`, `OnboardFabi.tsx`: bỏ giá theo tháng. `huong-dan.ts`, cuối `app.css`.
- Sau góp ý: bảng đơn hàng gọn, ghi chú thành nhãn cùng hàng; Gói thuê bao hiện cả ở gói Standard (`he-thong/index.ts`, `Topbar.tsx`).
- Bỏ bảng so sánh 120 tính năng, thay bằng liên kết.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `python tools/xuat_bao_cao_he_thong.py`: hỏng, thiếu module `build_present` trên máy này, chưa làm mới file xlsx.
- Bấm thử trên cổng 5180: gia hạn kèm mã TB10, mua thêm cửa hàng, mở luồng Mua gói ở gói Standard.
- Chưa bấm thử: đặt training, nâng gói, hạ gói, đơn vị dùng thử, hộ kinh doanh.

## Sửa lần 2 theo bản đề xuất đã chỉnh

- Gộp 12 commit mới, đổi mã việc sang T1143, QD148 vì trùng.
- Viết lại `GoiThueBao.tsx`, `DonThueBao.tsx`: danh sách cửa hàng, Mua hàng và Gia hạn, Thay đổi gói dịch vụ, đơn hàng kèm thông tin xuất hoá đơn, câu hỏi thường gặp.
- Đã kiểm: typecheck, build, `kiem_tra.py --nhanh`. Bấm thử gia hạn, Pro sang Plus, về Standard, mở đơn mua mới.
- Chưa bấm thử: đặt training, Plus lên Pro, đơn vị dùng thử, hộ kinh doanh.
- Chưa làm mới file xlsx vì máy thiếu module `build_present`.

## Thêm cửa hàng

- Nút Thay đổi gói dịch vụ lên ô thông tin đơn vị, thêm Mua thêm cửa hàng, Thêm cửa hàng. Gói và hạn cũ của cửa hàng chưa gán là dữ liệu mẫu `GOI_CU_MAU`.
- Chờ xác nhận: đơn vị Standard thêm miễn phí cửa hàng không còn hạn.
- Đã bấm thử: mua thêm 4 cửa hàng ở gói Pro tới thanh toán; cảnh báo ở gói Standard.

## Thông tin thanh toán

- Tài khoản nhận tiền thật của iPOS.vn (Techcombank 11722990944013) ở `TK_NHAN`. Mã VietQR vẽ tại máy ở `src/ui/MaVietQr.tsx`, không thêm thư viện.
- Quét mã trên bản mẫu là chuyển tiền thật.

## Chỉnh giao diện theo góp ý (26/12/2026)

- Đơn hàng hai cột trong một khung, ô Người giới thiệu (kiểm giả lập: email @ipos.vn hoặc DTxxx), thẻ gói hiện giá tháng, màn đổi gói ghim cảnh báo cạnh nút Xác nhận, hộp Thay đổi gói có dấu cảnh báo.
- Đã kiểm: typecheck, build, `kiem_tra.py --nhanh`, bấm thử trên cổng 5180.

- Thêm: đơn hàng tách theo cửa hàng (để đồng bộ Hermes, chưa nối), dòng số cửa hàng × số năm, Số hợp đồng, thanh Thanh toán ghim đáy, màn Mua phí hỗ trợ thêm cùng bố cục.

## Dở dang, việc tiếp theo

- Điện thoại (`MGoiThueBao.tsx`) mới đổi giá, còn nút đổi gói kiểu cũ, chưa có hạn theo cửa hàng và luồng mua.
- Hết hạn "chỉ xem" mới hiện nhãn, chưa khoá thao tác ở các màn khác.
- Chuyển cửa hàng giữa đơn vị (đề xuất mục 6) chưa làm, nằm ở màn Danh sách đơn vị.
- Đơn chờ thanh toán chưa làm.

## Bẫy, quyết định mới

- QD148 trong `docs/QUYET-DINH.md`.
