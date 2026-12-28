# Nút Thanh toán ở chân phiếu bán hàng trên điện thoại (T1179)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong, đã push

## Đã làm

- `src/ui/mobile/MThanhToanNgay.tsx`: thêm nút dùng chung `NutThanhToan`, cùng kiểu với nút ở phiếu mua hàng.
- `src/ui/mobile/MBanHangTay.tsx`: bỏ nút Thanh toán ngay trong thẻ đầu. Chân màn có Thanh toán là nút chính, Trả lại và Xuất HĐĐT là nút phụ. Thu đủ rồi thì chân như cũ.
- `src/ui/mobile/MXuatBanPos.tsx`: bỏ nút trong thẻ đầu, thêm chân màn có nút Thanh toán khi chưa thu đủ. Gói Standard không có nút, như trước.
- Hoá đơn thay thế, điều chỉnh tăng còn công nợ dùng chung nút Thanh toán. Điều chỉnh giảm không có nút.
- `src/ui/generic/ChungTuForm.tsx`: điều chỉnh giảm chỉ còn Chưa thanh toán. Đổi sang điều chỉnh tăng thì ba lựa chọn hiện lại. Xem phiếu gói Pro: lý do điều chỉnh, thay thế nằm cùng hàng Lý do nghiệp vụ.
- `src/modules/ban-hang/tk-hang-ban.ts`: `butToanBan` trước đây bỏ qua dòng tiền âm. Nay dòng âm đảo Nợ, Có so với bán hàng. Áp dụng cả cho huỷ bán. `src/ui/mobile/capButToan.ts` đổi tên bút toán theo.
- `src/ui/generic/daXoa.ts`: chứng từ tiền âm chưa thanh toán thì Đã thu là 0.
- `src/modules/ban-hang/ChungTuBanHang.tsx`: hoá đơn điều chỉnh giảm mẫu để Chưa thanh toán.
- `src/styles/app.css`: mục T1179 ở cuối file. Đủ ba nút thì hai nút phụ bỏ biểu tượng để vừa máy hẹp.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `kiem_van.py`: không lỗi.
- Thử trên bản build, khổ 360px gói Plus và 390px gói Pro: nút đúng chỗ, lập phiếu thu xong thì tình trạng đổi sang Đã thanh toán và nút biến mất, không lỗi console.
- Thử web gói Pro: lập điều chỉnh giảm, tăng; xem bút toán điều chỉnh giảm, huỷ bán, bán hàng thường. Đúng chiều Nợ, Có.
- `kiem_tra.py --nhanh`: không có lỗi. Chạy chia hai phần, nới thời gian chờ tải trang vì máy quá tải.

## Dở dang, việc tiếp theo

- Điện thoại gói Pro: danh sách Bán hàng (3.1.7) không có hoá đơn thay thế, điều chỉnh. Web và điện thoại gói Plus có, vì lưu ở 3.1.1.
- Điện thoại chưa có chỗ lập hoá đơn thay thế, điều chỉnh, chỉ lập trên web.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Bẫy, quyết định mới

- Không.
