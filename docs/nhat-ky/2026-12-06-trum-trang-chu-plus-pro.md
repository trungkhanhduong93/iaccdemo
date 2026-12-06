# Trang chủ điện thoại Plus, Pro: ô kỳ, nút mở báo cáo, nền tab (T1017, T1018, T1019)

- Ngày: 06/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- T1017: tách bảng Chọn kỳ của `MTrangChuStandard.tsx` ra `src/ui/mobile/MChonKy.tsx`, Standard gọi lại y như cũ.
- T1017: chuyển tháng, năm đang xem từ `MDashboardNhaHang.tsx` lên `MTrangChuCoPhi` trong `MTrangChu.tsx`, bỏ hàng Năm, Tháng. Thêm ô kỳ cạnh ô cửa hàng, nút la bàn "Xem lại hướng dẫn" ở đầu thẻ Thao tác nhanh.
- T1018: hàm `The` trong `MDashboardNhaHang.tsx` nhận prop `act`, 8 thẻ gắn `NutMoBaoCao` cùng mã với web.
- T1019: `MNghiepVu.tsx`, `MBaoCao.tsx`, `MKhac.tsx` thêm class `m-nen-tc` khi gói khác S.
- CSS gom ở mục cuối `src/styles/app.css` "Trang chủ điện thoại Plus, Pro (T1017, T1018, T1019)".

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- Anti chạy Playwright 390x844 gói PL, PR, S: ô kỳ đổi T9 thì số liệu đổi, 8 nút mở đúng báo cáo, 3 tab PL, PR khớp dải màu trang chủ, S giữ nguyên. Claude chưa tự mở trình duyệt xem.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
