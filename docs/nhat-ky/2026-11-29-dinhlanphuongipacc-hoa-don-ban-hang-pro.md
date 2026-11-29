# Hoá đơn bán hàng Pro như chứng từ bán hàng lập tay (T972)

- Ngày: 29/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/index.ts`: cấu hình `HDB` cho 3.1.2 dựa trên `BAN_TAY` (dòng hàng như lập tay), cờ `khongXuatKho`, `hdDienTu`; hoá đơn mẫu đã ghi sổ có `_hd` (đã xuất HĐĐT), nháp chưa phát hành.
- `src/modules/types.ts`: thêm `khongXuatKho`, `hdDienTu` vào `VoucherCfg`. `src/ui/generic/nhom.ts`: bán hàng `khongXuatKho` không có kho.
- `src/modules/ban-hang/xuat-kho-ban.ts` (mới): `theoDoiTonKho`, `loaiHangBan`, `xuatTheoDinhLuong` đọc danh mục hàng hoá 1.2.
- `src/modules/ban-hang/tk-hang-ban.ts`: `butToanBan` chỉ ghi giá vốn cho hàng theo dõi tồn kho (bán nội bộ: mọi dòng; hoá đơn bán hàng: không); `loiChiTietBan` bỏ kiểm Tk giá vốn, Tk kho khi `khongXuatKho`.
- `src/modules/kho/xuat-dinh-luong.ts`: chỉ đưa thành phẩm không theo dõi tồn vào Xuất kho định lượng, bỏ phiếu rỗng; gói Pro lấy cả chứng từ bán hàng lập tay.
- `src/ui/generic/ChungTuForm.tsx`: prop `hdDienTu` thành `banTay`; HĐĐT chỉ khi Cấu hình bật Xuất hoá đơn điện tử (hoặc phiếu đã có `_hd`, hoá đơn thay thế, điều chỉnh), tắt thì ô Lập kèm hoá đơn; Kênh bán theo `banTay`. Hoá đơn bán hàng ẩn cột giá vốn, Tk Gvhb, phí dịch vụ, theo dõi tồn, bỏ nút Đơn giá bao gồm thuế, gợi ý Thành phẩm theo mã hàng. Bán nội bộ: TK công nợ 136 đầu phiếu, TK doanh thu dòng mặc định theo danh mục, hạch toán theo dòng. Ghi chú kéo dài: `rowGap` 6.
- `src/modules/ban-hang/BangHangBan.tsx`: `tinhDong` nhận gõ Thành tiền (đơn giá tính ngược, giữ thành tiền khi không đổi số lượng, đơn giá); prop `goTien`, `chonTp`, `khongPhi`.
- `src/ui/generic/VoucherScreen.tsx`: truyền `hdDienTu` từ cấu hình màn. `src/modules/ban-hang/hddt.tsx`: export `maCqt`, `maTraCuu`.
- `src/ui/ChonDanhMuc.tsx`, `src/styles/app.css`: nút Bỏ chọn ở đầu danh sách xổ khi ô đang có giá trị.
- `tools/kiem_tra.py`: mục T233 chấp nhận cột `Tk dthu` ở 3.1.2.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.` Hai lần trước báo lỗi Quy trình tiền (Thu tiền mặt) do form mở ~300ms, mục kiểm chỉ chờ 150ms; chạy lại thì qua.
- Trên cổng 5180: form Hoá đơn bán hàng mới, phiếu đã xuất HĐĐT, tắt kết nối HĐĐT ra ô Lập kèm hoá đơn, bỏ mã hàng gõ Thành tiền rồi Lưu và xuất HĐĐT thành công, Bán nội bộ hạch toán theo dòng, nút Bỏ chọn.
- Chưa kiểm điện thoại.

## Dở dang, việc tiếp theo

- Không. Thư mục lúc push còn việc dở của phiên khác (tham chiếu phiếu thu ↔ xuất kho định lượng, `ChungTuBanHang.tsx`, Tờ khai GTGT); commit này chỉ lấy phần T972.

## Bẫy, quyết định mới

- Không.
