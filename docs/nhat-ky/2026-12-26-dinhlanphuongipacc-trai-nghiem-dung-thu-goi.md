# Trải nghiệm, dùng thử gói (T1146)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/trai-nghiem.tsx` (mới): dải ở Trang chủ, hộp Dùng thử, chữ Số liệu mẫu, chặn nút Lưu và Ctrl+S.
- `session.tsx`: ghi ngày dùng thử theo đơn vị và gói. `Screen.tsx`: bọc màn ngoài gói.
- Nhãn gói ở `Shell.tsx`, `SidebarFlyout.tsx`, `ModuleTabs.tsx`, `MNghiepVu.tsx`.
- `Topbar.tsx`: nút Nâng cấp. `MKhac.tsx`: trải nghiệm trên điện thoại giữ được gói gốc.
- `xuatBangExcel.ts`: file xuất lúc xem thử ghi SỐ LIỆU MẪU. `app.css`: mục T1146 ở cuối.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Xem tay trên cổng 5180: trải nghiệm Plus, chặn Lưu, dùng thử, hết hạn (điện thoại), thoát.
- Chưa kiểm: file Excel xuất ra, bản in, nhãn ở menu Nghiệp vụ điện thoại, trải nghiệm Pro.

## Dở dang, việc tiếp theo

- Commit: cây làm việc còn file sửa của phiên khác (`plan.ts`, `mock.ts`, `HeThong.tsx`, `DonThueBao.tsx`, `MGoiThueBao.tsx`), `Topbar.tsx` và `app.css` có cả hai phần. origin/main có commit mới của Trum, cần kéo về trước khi push.
- Màn gói Standard đã có nhưng Plus thêm cột, ô: chưa gắn nhãn, chưa khoá.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD149.

## Sửa thêm trước khi commit (phiên khác, cùng ngày)

- Nhãn tính năng theo gói đang trải nghiệm (Pro thì mọi nhãn là Pro). Thêm nhãn cho tab con Bán hàng, tab Báo cáo, mục Thuế GTGT; nhãn bé, nhích lên.
- Dải Trang chủ tô nổi; Trang chủ bỏ nút Quay về ở thanh trên; bỏ nút Nâng cấp ở thanh trên.
- Nút Nâng cấp mở Gói thuê bao kèm gói chọn sẵn, bấm Mua hàng là sang đơn thanh toán. Nhãn Khuyên dùng khi đang dùng Standard.
- Đơn vị mẫu Phố Mây (Plus) thành hộ kinh doanh, MST 12 số; Góc Nhỏ MST 12 số; dữ liệu lưu cũ của hai đơn vị được bỏ một lần.

