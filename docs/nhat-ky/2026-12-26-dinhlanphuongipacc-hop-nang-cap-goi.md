# Hộp xác nhận nâng cấp gói, thời hạn 3 năm (T1164)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `trai-nghiem.tsx`: thêm `useNangCap`, hộp xác nhận nâng cấp khi đang trải nghiệm gói cao hơn. Làm lại hộp Dùng thử.
- `Screen.tsx`: nút Nâng cấp dùng chung `useNangCap`.
- `GoiThueBao.tsx`: làm lại hộp Thay đổi gói dịch vụ. Màn đơn hàng bỏ dải "Bạn đang trải nghiệm gói".
- `thue-bao.ts`, `DonThueBao.tsx`: thêm thời hạn 3 năm, tặng 6 tháng.
- `Topbar.tsx`: chỉ còn một gói cao hơn thì nút Trải nghiệm vào thẳng. Đang trải nghiệm gói đó thì ẩn nút.
- `app.css`: mục T1164 ở cuối file, các class `tn-nc`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi. `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Bấm thử trên cổng 5180: Huỷ bỏ, Xác nhận ở Trang chủ (web, điện thoại), nút trong hộp Số liệu mẫu, hộp Thay đổi gói, hộp Dùng thử, nút Trải nghiệm Pro.
- Thanh toán giả lập đơn Plus 3 năm, 3 cửa hàng: 17.700.000 đ, hạn mới 07/04/2030.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Thêm vào QD148 (thời hạn 3 năm) và QD149 (hỏi xác nhận khi nâng cấp).
