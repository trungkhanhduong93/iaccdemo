# Bảng tổng hợp chữ T tài khoản (T1198)

- Ngày: 29/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tong-hop/chu-t.ts` (mới): màn 10.4.6, mỗi tài khoản một phần gồm số dư đầu kỳ, mỗi tài khoản đối ứng một dòng Nợ, Có, dòng tổng cộng. Cột Tài khoản đứng trước cột Tk đối ứng.
- `danh-sach.ts`, `plan.ts`, `tong-hop/index.ts`: mở cho gói Pro, TT99 và TT133, nằm trong nhóm Sổ chi tiết, ngay dưới Sổ cái. Ô lọc Tài khoản chọn được nhiều tài khoản.
- Chọn tài khoản tổng hợp thì gộp mọi tài khoản con vào một phần. Không chọn thì hiện mọi tài khoản chi tiết có phát sinh.
- `MSoBaoCao.tsx`: điện thoại chọn khoảng ngày lẻ thì số dư đầu, phát sinh tính lại.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Đối chiếu Sổ cái tháng 8, 9, 10/2026, TT99 và TT133, cả công ty và một cửa hàng, cả khoảng ngày lẻ: 1.704 phép so, không lệch.
- Mở bản build bằng Chrome, gói Pro: nhóm báo cáo, bảng trên web, lọc hai tài khoản, xem trước khi in, khung điện thoại 375. Không có lỗi console.
- Đủ các ca của `kiem_tra.py --nhanh` trên bản đã gộp T478, chạy chia phần: không có lỗi.

## Dở dang, việc tiếp theo

- Chưa xuất lại `docs/IACC-Cloud-Chi-Tiet-He-Thong.xlsx`: máy này thiếu `Present/tools/build_present.py`. Dòng của báo cáo đã thêm trong `tools/xuat_bao_cao_he_thong.py`, máy Trum chạy lại là có.

## Bẫy, quyết định mới

- Cập nhật QD158: nhóm Sổ chi tiết có thêm báo cáo này.
