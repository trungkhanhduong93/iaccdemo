# Trải nghiệm gói và Gói thuê bao trên điện thoại (T1167)

- Ngày: 27/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/trai-nghiem.tsx`: banner ở Trang chủ gói Standard mở tấm "Khám phá gói kế toán chuyên nghiệp hơn"; banner trải nghiệm, dùng thử, gia hạn nằm trong Trang chủ điện thoại.
- `src/app/gioi-thieu-goi.tsx` (file mới): ô chọn gói, giá, chế độ kế toán, lợi ích từng gói. Dùng chung cho tấm trên và màn Gói thuê bao.
- `src/app/session.tsx`: `traiNghiemApp` (vào trải nghiệm trước), `daThuMst` (mỗi mã số thuế thử một lần), `doiDonViApp` (đổi đơn vị rồi quay lại vẫn ở gói dùng thử), `goiNhanApp` (gói ghi trên nhãn).
- `src/modules/he-thong/GoiThueBao.tsx`, `DonThueBao.tsx`: màn Gói thuê bao, gia hạn dạng thẻ, thêm cửa hàng, đơn hàng 2 trang, màn xác nhận thanh toán, hai ô chọn buổi hỗ trợ.
- `src/ui/mobile/MGoiThueBao.tsx` bỏ màn cũ. `quayLai.ts`, `MobileShell.tsx`: mũi tên đầu màn lùi từng bước trong màn nhiều bước.
- `src/ui/mobile/MCuaHang.tsx` nhận `?mo=<id>` để mở thẳng chi tiết một cửa hàng.
- `MTrangChu.tsx`, `MNghiepVu.tsx`, `MBaoCao.tsx`, `MKhac.tsx`: nhãn gói lấy từ `goiNhanApp`.
- `tools/kiem_tra.py`: đổi chỗ dò ở màn Gói thuê bao theo giao diện mới.

## Điện thoại khác web

- Nhãn gói cạnh logo: điện thoại ghi gói đang dùng thật, web ghi gói đang trải nghiệm.
- Dùng thử: điện thoại tính mỗi mã số thuế một lần cho cả Plus và Pro, web tính mỗi đơn vị một lần cho từng gói.
- Nút quay về: điện thoại chỉ có biểu tượng. Màu nút Nâng cấp cũng khác web.
- Ba gói: điện thoại là ô chọn, web là ba thẻ. Tiêu đề và dòng dưới tiêu đề ngắn hơn web.
- Thêm cửa hàng còn hạn gói trả phí vào Standard: điện thoại cho thêm, có cảnh báo mất số ngày và lối Mua gói trả phí. Web khoá nút.
- Chọn buổi hỗ trợ: điện thoại là hai ô bấm. Web dùng danh sách của trình duyệt nên kiểu chữ lệch với phần còn lại.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_van.py` các file sửa chữ: 0 ĐỎ.
- Bộ kiểm `kiem_tra.py --nhanh` trên cổng 5180, chia bốn phần chạy song song: 216 lượt mở màn và 11 ca phụ không lỗi. T1132 lần đầu báo chậm do chạy chung, chạy riêng 13,5 giây, đạt.
- Bề ngang 360: nhãn gói đúng ở Trang chủ, Nghiệp vụ, Báo cáo, Khác với Góc Nhỏ trải nghiệm Pro, dùng thử Pro, hết hạn dùng thử, không trải nghiệm; Phố Mây trải nghiệm Pro. Tiêu đề, dòng dưới ba gói nằm gọn một dòng.
- 28 ca điện thoại trong `kiem_tra.py` (không nằm trong lệnh `--nhanh`) đang đỏ sẵn từ trước. So bản build trước và sau khi sửa: không thêm lỗi nào, bớt một lỗi ở màn Gói thuê bao. Ghi thêm vào T1142.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Bổ sung QD149.
