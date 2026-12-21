# Hoá đơn trên phiếu xuất kho, mặc định Xuất HĐĐT (T1107)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuForm.tsx`: phiếu xuất kho, xuất điều chuyển có công tắc dưới Ngày chứng từ. Loại phiếu chưa có trong danh sách xuất hoá đơn điện tử là Lập kèm hoá đơn (số, ký hiệu, ngày nhập tay), có trong danh sách là Xuất HĐĐT.
- `ChungTuForm.tsx`: Xuất HĐĐT thì Email đứng chỗ Ghi chú, Ghi chú xuống hàng dưới; xem phiếu đã xuất bố cục như lúc thêm mới. Phiếu xuất điều chuyển mới có sẵn một dòng.
- `hddt.tsx`: cột Mặc định Xuất HĐĐT ở Cấu hình kế toán (`tuBat`), mặc định tắt; ký hiệu cho phiếu xuất kho (`kyHieuKho`).
- `MLapPhieu.tsx`: phiếu bán hàng điện thoại bật sẵn Xuất HĐĐT theo cấu hình.

## Đã kiểm

- `npm run typecheck`, `npm run build` trên bản sạch của commit: chạy xong.
- `python tools/kiem_tra.py --nhanh`: chạy trên cổng 5180, thư mục lúc đó còn thay đổi chưa commit của phiên khác.
- Xem tay gói Pro trên web: thêm mới xuất khác, xuất huỷ, xuất điều chuyển; xuất hoá đơn một phiếu xuất khác đã có; cột mới ở Cấu hình kế toán. Chưa xem điện thoại.

## Dở dang, việc tiếp theo

- Không. Chưa làm: công tắc hoá đơn cho phiếu kho trên điện thoại; hoá đơn của phiếu xuất kho chưa hiện ở menu Hoá đơn điện tử.

## Bẫy, quyết định mới

- Không. Tiền trên hoá đơn của phiếu xuất kho đang lấy tiền vốn, không thuế: cần Trum xác nhận.
