# Đầu phiếu Xuất bán POS Plus, Pro chia 4 khối, cột Kho xuất (T984)

- Ngày: 30/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiếu: Xong

## Đã làm

- `ChungTuBanHang.tsx` (ChiTiet): Plus, Pro đầu phiếu 4 khối không tiêu đề. 1 Mã hoá đơn, Số đơn POS, Kênh bán hàng. 2 hai dọc: Khách hàng, Địa chỉ, Ghi chú | Mã số thuế, Người giao dịch, Lý do nghiệp vụ (rộng 2:1). 3 Số hoá đơn (link kèm mắt xem khi cửa hàng bật HĐĐT), Ký hiệu, Ngày hoá đơn. 4 Ngày chứng từ, Tk công nợ (Tk thanh toán khi đã thu), Tk thuế. Standard giữ nguyên.
- Bảng Hàng bán Plus, Pro thêm cột Kho xuất ngay sau #, theo kho của cửa hàng.
- `app.css` cuối file, mục T984: lưới 4 khối, nhãn hẹp, dọc 2 khối khách rộng tối thiểu 262px cho MST 14 ký tự, dưới 1400px xếp 2x2; Số hoá đơn link cùng cỡ chữ với ô cạnh nó (cả `.ct-so-hd` ở form lập tay).

## Đã kiểm

- `npm run typecheck`, `npm run build` sạch. Xem tay phiếu XB2610-3848, XB2610-3843 ở 1024px và 1900px.
- `kiem_tra.py --nhanh` báo 2 lỗi ở form Phiếu thu (Quy trình tiền không mở phiếu thu, Esc không quay về); không đụng module tiền, chưa xác định được nguyên nhân.

## Dở dang, việc tiếp theo

- Phiếu Xuất bán POS 3 phiếu mới nhất (`tt: i < 3 ? 'nhap'`, dòng 396) là dữ liệu mẫu hiện nhãn Chưa ghi sổ; Trum quyết có giữ không.
- Chưa xem tận mắt `.ct-so-hd` ở Bán hàng, Bán nội bộ khi đã xuất hoá đơn.
- Chưa chạy `xuat_bao_cao_he_thong.py` vì thư mục đang có sửa dở của việc khác.
