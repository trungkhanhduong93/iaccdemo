# Báo cáo điện thoại gói Standard theo bản vẽ duyệt (T1029, T1030, T1031)

- Ngày: 08/12/2026
- Người: Trum, agent: Claude Code điều phối 3 Antigravity (Hydrogen High)
- Trạng thái cuối phiên: Xong

## Đã làm

- Bản vẽ duyệt: https://claude.ai/artifact/2dHXrCZx69zJmFztdxuWSn. Sửa QD77 (sổ 3.2.5), thêm QD131.
- `MBaoCaoDong.tsx`: nối 10.2.3 sang `MKetQuaKinhDoanh`, 4.2.8 sang `MMuaTheoHang` (thêm 4.2.8 vào bảng khuôn), doanh nghiệp TT58 + 3.2.5 vào `MSoTT152`.
- T1029: `MKetQuaKinhDoanh.tsx` mới. `MToGiay.tsx` đổi tiêu đề thành "Kết quả kinh doanh", thêm chip "So với: Tháng 8/2026".
- T1030: `MSoTT152.tsx` một khuôn bảng 2 cột cho S1a, S2a, S1-DNSN. `MSoBaoCao.tsx` ghi tiêu đề "Sổ <ký hiệu>", nút Excel bên trái phễu, bỏ nút xuất dính đáy. `MBaoCaoDau.tsx` thêm prop `nutTrai`, `tieuDeKhac`.
- T1031: `MBaoCaoChiTietMauD.tsx` nhánh 3.2.8 gom hoá đơn theo ngày, chân màn "Tổng doanh thu"; 5.2.10 giữ nguyên. `MMuaTheoHang.tsx` mới cho 4.2.8.
- CSS gom 3 mục T1029, T1030, T1031 cuối `src/styles/app.css`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: lần 1, 2 báo lỗi chập chờn ở Quy trình tiền gói Pro web (bấm ô Thu tiền mặt, Esc ở phiếu thu), không dính phần sửa, nhật ký 20/10 và 13/11 cũng gặp; lần 3 in `Không có lỗi.`.
- `python tools/kiem_van.py` 6 file .tsx: sạch.
- Chụp 390px các màn 10.2.3, 3.2.5 (3 ca), 3.2.8, 4.2.8, 5.2.10: không tràn ngang, không lỗi console, khớp bản vẽ.

## Dở dang, việc tiếp theo

- T1032: dữ liệu mẫu S2a lệch giữa dòng chi tiết và dòng thuế ngành.
- 12 lệch nhỏ ở phần dùng chung trong bản vẽ chưa làm. Tiêu đề dài như "Bảng kê chi tiết bán hàng" vẫn rớt 2 dòng ở đầu màn.
- Lớp CSS cũ `.m-s1a-*`, `.m-so-s1a` (T432, T553) không còn dùng, chưa gỡ.

## Bẫy, quyết định mới

- QD77 sửa mục sổ 3.2.5, QD131 mới (ghi khi nhận việc).
