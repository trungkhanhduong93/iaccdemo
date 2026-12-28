# Sổ cái hình thức Nhật ký chung, nhóm báo cáo Sổ chi tiết (T1189)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tong-hop/so-cai-nkc.ts` (mới): màn 10.4.5 Sổ cái, mẫu S03b-DN (TT99), S03b-DNN (TT133), đủ cột A, B, C, D, E, G, H, 1, 2. Mỗi tài khoản một phần: số dư đầu kỳ, phát sinh, cộng số phát sinh, số dư cuối kỳ. Ô lọc Tài khoản có cả tài khoản tổng hợp, chọn thì gộp mọi tài khoản con vào một phần.
- `nhat-ky-chung.ts`: tách `dongNhatKy` để hai sổ dùng chung dòng. Chọn nhiều cửa hàng thì tính một lần như Bảng cân đối số phát sinh, không cộng số đã làm tròn của từng cửa hàng.
- `danh-sach.ts`, `registry.ts`, `TrungTam.tsx`: nhóm Sổ chi tiết ngay trên nhóm Tổng hợp. Nhóm Báo cáo tài chính (Sổ sách kế toán ở TT58, TT152) chuyển từ đầu danh sách xuống ngay dưới nhóm Tổng hợp.
- `ToGiay.tsx`: dòng cộng chuyển trang của Sổ cái chỉ cộng tài khoản đang ghi. `chiaCot.ts`: cột Trang sổ hẹp như STT.
- `MSoBaoCao.tsx`: điện thoại chọn khoảng ngày lẻ thì số dư đầu, cộng, số dư cuối tính lại.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Đối chiếu tháng 8, 9, 10/2026, TT99 và TT133, xem cả công ty, một cửa hàng, hai cửa hàng: số dư cuối từng tài khoản khớp sổ cái mẫu, cộng phát sinh khớp Sổ nhật ký chung.
- Trình duyệt, gói Pro, TT99: thấy nhóm Sổ chi tiết, lọc TK 1111 và 1121, lọc cửa hàng Lê Lợi, bản xem trước khi in, khung điện thoại 375.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi, 220 lượt mở màn, chạy chung cho T1188 và T1189.

## Dở dang, việc tiếp theo

- Mẫu có dòng Cộng luỹ kế từ đầu quý, chưa làm: sổ cái mẫu bắt đầu từ tháng 8/2026, không có số tháng 7.
- Cột Trang sổ tạm tính 20 dòng một trang, không theo số trang khi in Sổ nhật ký chung.
- Chưa làm mới Excel báo cáo hệ thống: xem T1183, máy này thiếu module `build_present`.

## Bẫy, quyết định mới

- QD158: thứ tự nhóm báo cáo.
