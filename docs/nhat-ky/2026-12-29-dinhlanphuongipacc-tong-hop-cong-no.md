# Bảng tổng hợp phát sinh công nợ (T1205), Thẻ chi tiết công nợ (T1206)

- Ngày: 29/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tong-hop/tong-hop-cong-no.ts` (mới): màn 10.4.7, mỗi đối tượng một dòng, dư đầu kỳ, phát sinh, dư cuối kỳ chia Nợ, Có, có dòng tổng cộng.
- `danh-sach.ts`, `plan.ts`, `tong-hop/index.ts`: mở cho gói Pro, TT99 và TT133, nằm trong nhóm Công nợ. Ô lọc Tài khoản (131, 331), Đối tượng (chọn tài khoản rồi thì chỉ còn đối tượng của tài khoản đó), Cửa hàng khi thanh trên xem tất cả cửa hàng.
- `nhat-ky-chung.ts`: dòng nhật ký mang thêm mã đối tượng `dt`, không hiện ra Sổ nhật ký chung.
- `MSoBaoCao.tsx`: điện thoại chọn khoảng ngày lẻ thì dư đầu, phát sinh, dư cuối tính lại.
- T1206, `src/modules/tong-hop/the-cong-no.ts` (mới): màn 10.4.8, mỗi đối tượng một phần gồm số dư đầu kỳ, từng dòng chứng từ, số dư cuối kỳ. Cùng nguồn số với 10.4.7. Nội dung lấy ghi chú trên chứng từ qua `ghiChuTheoSo` (`SoChungTu.tsx`); tháng 8 sổ mẫu có số không ứng với phiếu nào thì giữ diễn giải của sổ.
- T1206: bấm mã đối tượng hoặc bấm đúp dòng ở 10.4.7 mở thẻ ở tab mới qua `linkBaoCaoTabMoi`. Báo cáo khác muốn bấm đúp thì khai `bamDup` trong `ReportCfg`.
- T1206, `kyBaoCaoMobile.ts`: đường dẫn kèm khoảng ngày (`bcTu`, `bcDen`) để điện thoại giữ khoảng ngày lẻ; mở từ đường dẫn này thì hiện số liệu ngay, không hỏi bộ lọc.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Đối chiếu Sổ cái tháng 8, 9, 10/2026, TT99 và TT133, cả công ty, một cửa hàng, hai cửa hàng, cả khoảng ngày lẻ; đối chiếu Thẻ chi tiết công nợ với Bảng tổng hợp: 4.824 phép so, không lệch.
- Mở bản build bằng Chrome, gói Pro: nhóm báo cáo, lọc tài khoản, đối tượng, cửa hàng trên web, khung điện thoại 375. Không có lỗi console.
- Đủ các ca của `kiem_tra.py --nhanh` trên cổng 5180 (chạy chia phần): không có lỗi.

## Dở dang, việc tiếp theo

- Chưa xuất lại `docs/IACC-Cloud-Chi-Tiet-He-Thong.xlsx`. Dòng của báo cáo đã thêm trong `tools/xuat_bao_cao_he_thong.py`.

## Bẫy, quyết định mới

- Lúc làm dùng mã T1199, T1200. Ngày 30/12/2026 đổi thành T1205, T1206 vì hai mã cũ trùng việc của Trum.
- Sổ cái mẫu không chia số dư 01/08/2026 theo đối tượng, báo cáo chia theo tỷ lệ mẫu `TY_LE_DAU`.
- Công nợ khách hàng 3.2.9, Công nợ nhà cung cấp 4.2.3 dùng bộ số mẫu riêng, không lấy từ sổ cái, nên không khớp báo cáo này.
