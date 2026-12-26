# Giá vốn Bán hàng POS và phiếu POS trên điện thoại (T1161, T1162)

- Ngày: 26/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuBanHang.tsx`: tab Hạch toán của đơn POS bỏ dòng giá vốn.
- `DanhSachButToan.tsx`: màn 10.1.1 không sinh bút toán giá vốn cho Bán hàng POS.
- `xuat-kho-ban.ts`, `xuat-dinh-luong.ts`: gói Plus, Pro đưa hàng theo dõi tồn kho của đơn POS vào phiếu Xuất kho bán hàng. Chưa tính giá vốn thì ghi 0, không lấy giá bán.
- `XuatDinhLuong.tsx`: Tk kho và diễn giải bút toán cho hàng bán thẳng.
- `thu-pos.ts`, `tk-phat-sinh.ts`: tham chiếu phiếu thu và kiểm tài khoản phát sinh theo cách mới.
- `MXuatBanPos.tsx`: khách theo bill, Thông tin VAT, dòng Tham chiếu, gói Standard bỏ nút xem hoá đơn.
- Plane IFASTER-994, 995: cập nhật chữ và ảnh theo design mới.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: in `Không có lỗi.`
- Đơn XB2610-3842 gói Pro: tab Hạch toán còn 131/5111 và 131/33311. Phiếu xuất kho có 632/1561, tổng 37.200 đ.
- Màn 10.1.1 lọc số XB2610, tài khoản 632: không còn dòng nào.
- Điện thoại so với web 6 đơn, cả ba gói: khách, Thông tin VAT, Tham chiếu giống nhau. Bấm số phiếu thu mở đúng phiếu.

## Dở dang, việc tiếp theo

- T1163: màn 10.1.1 chưa đọc phiếu Xuất kho bán hàng sinh từ đơn POS.

## Bẫy, quyết định mới

- QD154 trong `docs/QUYET-DINH.md`.
