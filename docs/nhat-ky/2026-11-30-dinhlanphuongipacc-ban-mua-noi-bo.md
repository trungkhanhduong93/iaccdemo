# Bán nội bộ, Mua nội bộ tự sinh phiếu hai chiều (T982)

- Ngày: 30/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiếu: Xong

## Đã làm

- `src/modules/ban-hang/noi-bo.ts` (mới): cấu hình `BNB_CFG`, `MNB_CFG`, phiếu mẫu `mauBnb`, `mauMnb` tham chiếu hai chiều, `dongMuaTuBan`, `mnbCuaBnb`.
- Màn mới Mua hàng nội bộ (4.1.7, gói Pro) khai ở `BO_SUNG` trong `src/app/plan.ts`, chèn sau Mua qua sơ chế; thêm vào `SidebarFlyout.tsx`, `src/modules/mua-hang/index.ts`.
- `src/ui/generic/ChungTuForm.tsx`: Bán nội bộ đầu phiếu mới (Kho xuất, Cửa hàng nhận chỉ đọc theo Kho nhận, Mã số thuế, Kênh bán mặc định Nội bộ, Địa chỉ, Ghi chú gợi ý "Bán hàng cho <cửa hàng>"); luôn Chưa thanh toán; người mua hoá đơn là Cửa hàng nhận, tên người mua là Người giao dịch; bỏ Đơn giá bao gồm thuế, giảm giá; lưu xong tự sinh phiếu Mua nội bộ (Chờ nhập hoặc Nhập kho luôn theo cấu hình Chưa ghi sổ); Mua nội bộ chỉ có nút Nhập kho, không sửa, không xoá; xoá Bán nội bộ chặn khi phiếu mua đã nhập kho, còn Chờ nhập thì xoá kèm; Tham chiếu xếp theo thứ tự phát sinh.
- Công việc của dòng tự lên theo Kho xuất (Bán nội bộ) và Kho nhập (Mua nội bộ, cột Công việc chỉ xem); lưu Bán nội bộ kiểm chi tiết đi kèm tài khoản (đối tượng, công việc, thành phẩm, hàng hoá) bằng `loiChiTietBan`.
- Lý do hệ thống `BH01` Bán hàng, `BH02` Bán hàng nội bộ (`src/data/mock.ts`, `danh-muc/index.ts`, `truong-dm.ts`): Nguồn Hệ thống, tích Chi phí, không Tài khoản, không sửa Tên, Dùng cho, không tắt; chứng từ bán mặc định lý do này, không hiện trên form (`ChungTuForm.tsx`, phiếu mẫu).
- `src/styles/app.css`: đầu phiếu Xuất bán POS (`xp637-*`) cùng cỡ chữ với form lập tay.
- `src/ui/generic/BangSua.tsx`: cột TK doanh thu, TK GVHB, TK g.giá, TK c.khấu cuối lưới (`tkBan`), tính dòng như bán hàng (`tinhDong`), ô thuế suất gõ để tìm.
- `src/ui/generic/VoucherScreen.tsx`: khoá xoá hàng loạt Mua nội bộ, chặn xoá Bán nội bộ khi phiếu mua đã nhập kho, xoá kèm phiếu mua đang Chờ nhập.
- `src/modules/tien/dinh-khoan-pro.ts`: `tkCongNoCuaGoc`, phiếu thu, chi sinh từ chứng từ bán, mua hạch toán Nợ quỹ / Có công nợ (131, 136) và Nợ công nợ (331, 336) / Có quỹ.
- `src/modules/danh-muc/doi-tuong-cua-hang.ts` (mới), `index.ts`, `DanhMucCuaHang.tsx`: mỗi cửa hàng là một đối tượng nội bộ (mã CH + mã cửa hàng, TK 136); đồng bộ cửa hàng tự sinh đối tượng.
- `src/modules/bao-cao/tt152.ts`, `danh-sach.ts`: kênh bán Nội bộ vào bộ lọc báo cáo.

## Đã kiểm

- `npm run typecheck`: không lỗi.
- Kiểm tay trên cổng 5180 gói Pro: danh sách, chi tiết, thêm, sửa, xoá Bán nội bộ và Mua nội bộ; thu, chi tiền hạch toán đúng TK; tham chiếu hai chiều.
- Chưa kiểm: bản điện thoại, cấu hình Chưa ghi sổ bật cho Mua nội bộ khi lưu phiếu bán mới, Hoá đơn bán hàng lập phiếu thu.

## Dở dang, việc tiếp theo

- Mã số thuế, địa chỉ của Cửa hàng nhận hiện lấy theo đơn vị, danh mục cửa hàng chưa có hai trường riêng.
- Cột TK kho trên phiếu Mua nội bộ chỉ xem; hạch toán Mua nội bộ chưa kiểm trên tab Hạch toán.
- Bản điện thoại chưa có màn Mua nội bộ.

## Bẫy, quyết định mới

- Không ghi vào `docs/BAY.md`. `docs/QUYET-DINH.md`: chưa ghi, chờ Trum duyệt luồng Bán nội bộ → Mua nội bộ.
