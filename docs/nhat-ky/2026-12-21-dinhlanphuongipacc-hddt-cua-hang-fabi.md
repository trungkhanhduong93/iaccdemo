# Cửa hàng kết nối hoá đơn điện tử từ FABi, chọn chứng từ xuất (T1102)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, chưa push

## Đã làm

- Cấu hình kế toán, tab Thuế và hóa đơn: bỏ khung kết nối iPOS Invoice, khung Thông tin mặc định; bảng cửa hàng chỉ đọc, thêm cột Tên đối tượng không lấy hoá đơn; khung mới Chứng từ xuất hoá đơn điện tử (`hddt.tsx`, `HeThong.tsx`, cuối `app.css`).
- Chỉ loại chứng từ được chọn, cửa hàng trong danh sách mới có công tắc, nút Xuất HĐĐT (`ChungTuForm.tsx`, `ChungTuBanHang.tsx`, `MBanHangTay.tsx`, `MLapPhieu.tsx`).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: chưa qua. Hai lần đều dừng vì quá 30 giây chờ (nút In báo cáo; màn báo cáo tài chính 10.2), mở tay 3 màn 10.2 thì hiện bình thường. Phải chạy lại cho ra `Không có lỗi.` trước khi push.
- `python tools/xuat_bao_cao_he_thong.py`: lỗi thiếu module `build_present`, chưa làm mới file Excel.
- Xem tay tab Thuế và hóa đơn gói Pro trên cổng 5180. Chưa thử bỏ tích một loại chứng từ rồi mở chứng từ đó, chưa xem điện thoại, gói Plus.

## Dở dang, việc tiếp theo

- Commit còn trên máy, chờ người dùng bảo push.
- Chỉ Bán hàng, Hoá đơn bán hàng có nút phát hành hoá đơn; Bán hàng nội bộ, Hàng bán trả lại, các phiếu xuất kho chọn được nhưng form chưa có nút.
- Ô chọn chứng từ dùng `ChonHaiCot`, kèm bảng danh sách đã chọn, có Mẫu số, Ký hiệu mặc định; ký hiệu để Theo cửa hàng thì lấy của cửa hàng. Ô chọn ghi đủ tên (`dayDu`). Mẫu số cũng có Theo cửa hàng; ký hiệu lọc theo mẫu số (dữ liệu giả lập mẫu 1, 2, 5, 6). Xuất điều chuyển cố định mẫu 6, ký hiệu loại N; theo TT32/2025, chưa đối chiếu được Phụ lục I của TT91/2026. Ký hiệu mặc định tự điền khi thêm mới, chọn lại được trên phiếu web và hộp Xuất HĐĐT (bỏ gõ tay); phiếu trên điện thoại chưa có ô chọn. Bật công tắc Xuất HĐĐT trên phiếu web thì điền lại ký hiệu mặc định; ô ký hiệu có ô tìm.
- Dữ liệu mẫu cho cả 3 cửa hàng đều đã kết nối.

## Bẫy, quyết định mới

- QD141 trong `docs/QUYET-DINH.md`.
