# Gói thuê bao đợt 1: dùng thử, đơn chờ, khoá nút (T1211)

- Ngày: 30/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/session.tsx`: lượt dùng thử lưu ở `thu` theo đơn vị, thay `dungThu` và `dungThuGoi`. Gói đang thử là gói thật. Qua ngày cuối thì phiên tự về Standard, trả lại chế độ kế toán cũ. F5 không xoá lượt thử nữa.
- `src/app/trai-nghiem.tsx`: hàm `xetGoi` trả lời mua, thử, đổi gói được không và lý do; mọi nút đều hỏi hàm này. Hộp Dùng thử, dải đang thử, dải đã hết thử theo câu mới.
- `src/app/thue-bao.ts`, `src/modules/he-thong/don-cho.ts`: đơn hàng có trạng thái chờ thanh toán, chờ kích hoạt, đã huỷ. `kichHoatDon` mở gói khi đơn xong.
- `src/modules/he-thong/GoiThueBao.tsx`, `DonThueBao.tsx`: dải đơn chờ, Thanh toán tiếp, hộp Huỷ đơn, thẻ gói khoá kèm lý do, nhãn Sắp ra mắt, khung chờ, lỗi tải. Bỏ lối tự chuyển về Standard.
- `src/app/BangThu.tsx`: bảng Trạng thái thử, mở từ menu tài khoản trên web. Đang hiện cả trên bản online. Bản bán build với `VITE_BAN_BAN=1` thì ẩn (`src/app/ban-dev.ts`).
- Dữ liệu mẫu: Công ty TNHH Bếp Xanh (doanh nghiệp, Standard), cửa hàng Phố Mây Biên Hoà chưa có mã POS.
- Làm luôn hai điểm của đợt 2 vì dùng chung chỗ sửa: bỏ câu giữ đơn 24 giờ, mua lại thì không bắt buộc phí triển khai.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Thử từng ca bằng Chrome trên cổng 5180: 1.1 đến 1.6, 2.1 đến 2.14 đạt. Mua đúng gói đang thử còn 9 ngày thì hạn ra 16/10/2027, đúng.
- Điện thoại khổ 390: mua Plus, mở lại đơn chờ, thanh toán xong lên gói. Không lỗi trang.
- Ca 1.7: lập phiếu nhập kho và phiếu chi khi đang thử Plus, cho hết hạn, rồi mua Plus. Phiếu nhập kho ẩn rồi hiện lại, đạt. Phiếu chi vẫn hiện ở Standard vì Thu chi là màn chung, chờ chốt có ẩn không.
- Sửa lỗi dinhlanphuongipacc báo: đơn vị đã hết thử Plus mà dải vẫn ghi Plus sắp ra mắt. Gói đã dùng thử thì coi như đã mở bán, nút Nâng cấp bấm được.
- Dải đang thử và lý do khoá thẻ Standard thêm ý "mà chưa mua" theo góp ý của dinhlanphuongipacc, khác nguyên văn của anh Quý.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- `kiem_tra.py --dien-thoai`: dừng ở đợt 5 vì `.m-xp-nut-menu`, lỗi cũ (T525, T696). Chạy riêng ca Gói thuê bao, đăng nhập, khởi tạo: phần Gói thuê bao và khởi tạo không lỗi. Còn 5 lỗi ở màn Người dùng, Chức vụ và phân quyền, Cấu hình kế toán, Nghiệp vụ, đợt này không sửa các màn đó. Hai lỗi phân quyền do bộ kiểm tìm class không còn trong code. Ba lỗi kia chưa tìm nguyên nhân.
- Chưa làm mới Excel báo cáo hệ thống: máy này thiếu `Present/tools/build_present.py`.

## Dở dang, việc tiếp theo

- Đợt 2 (T1212): M3, M4, M5 trong `docs/ke-hoach-goi-thue-bao.md`.
- Bản mẫu đang để `GOI_MO` chỉ có Standard, nên nút mua, thử Plus, Pro đều khoá. Muốn thử thì tích Đang mở bán trong bảng Trạng thái thử.
- Trang tính năng ngoài gói đã có nút Dùng thử, nhưng Standard, Plus bị chuyển về Trang chủ nên chưa thấy. Chờ anh Quý trả lời có mở trang này không.

## Bẫy, quyết định mới

- QD165, QD166 (giá ưu đãi từ cửa hàng thứ 4), chờ Trum xác nhận.
