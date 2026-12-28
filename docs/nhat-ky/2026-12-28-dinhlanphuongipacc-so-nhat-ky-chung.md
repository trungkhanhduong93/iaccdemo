# Sổ nhật ký chung ở nhóm báo cáo Tổng hợp (T1183)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tong-hop/nhat-ky-chung.ts` (mới): màn 2.2.4, tám cột Ngày ghi sổ, Số CT, Ngày CT, Diễn giải, Số hiệu TK, TK đối ứng, Phát sinh Nợ, Phát sinh Có. Mỗi bút toán của `soCai` ghi hai dòng Nợ, Có, tài khoản chi tiết theo TT99 hoặc TT133.
- `danh-sach.ts`: mở 2.2.4 ở TT99 và TT133, thêm ô lọc Tài khoản, xếp vào nhóm Tổng hợp thay vì nhóm Báo cáo tài chính.
- `ReportScreen.tsx`: lọc tài khoản thì dòng tổng tính lại.
- `tai-khoan-chi-tiet.ts`: tách hàm `tkLa` để hai báo cáo dùng chung cách đổi về tài khoản chi tiết.
- Bỏ màn 2.2.4 cũ ở Thu chi (`tien/data.ts`, ô Sổ nhật ký trong sơ đồ), vốn đang ẩn và chỉ có số bán hàng 3 ngày.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Trình duyệt, gói Pro, tháng 9/2026, TT99 và TT133: sổ nằm ở nhóm Tổng hợp, cộng Nợ và cộng Có đều 18.985.422.410, khớp Bảng cân đối số phát sinh. Lọc TK 1111 ở TT99 ra Nợ 1.023.550.000, Có 893.447.000, cũng khớp.
- Điện thoại khung 390, TT133: mở được, đủ cột.
- `python tools/kiem_tra.py --nhanh`: báo 4 lỗi, không lỗi nào ở màn này. Danh sách Bán hàng và Quên mật khẩu mở riêng thì bình thường, do lúc kiểm máy chạy hai bộ cùng lúc. Hai tour điện thoại gói Standard (Thu chi, Xuất bán POS) hết giờ, phải chạy lại trước khi push.

## Dở dang, việc tiếp theo

- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.
- Số chứng từ trong sổ là số mẫu, bấm vào mở phiếu mẫu cùng loại nên số tiền trên phiếu không khớp dòng sổ, giống Sổ quỹ và Sổ ngân hàng (T201).

## Bẫy, quyết định mới

- Không.
