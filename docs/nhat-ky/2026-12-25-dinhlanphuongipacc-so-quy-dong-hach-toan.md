# Sổ quỹ tiền mặt theo dòng hạch toán (T1135)

- Ngày: 25/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tien/SoQuy.tsx`: phiếu thu bán hàng tách dòng doanh thu (5111) và thuế GTGT 8% (33311), thêm cột Tài khoản, lọc quỹ theo tài khoản chọn.
- `src/modules/bao-cao/danh-sach.ts`: thêm ô lọc Tài khoản (111 và tài khoản con), bỏ ô tự sinh từ cột TK đối ứng.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `kiem_van.py` hai file: không lỗi.
- `kiem_tra.py --nhanh`: lần đầu báo 3 lỗi form lập chứng từ, chạy lại trước khi push in `Không có lỗi.`
- Xem trên cổng 5180 gói Pro TT99: bảng, tổng không đổi, lọc 111 và 1112. Chưa xem TT133, điện thoại.

## Dở dang, việc tiếp theo

- Sổ quỹ điện thoại vẫn ghi một dòng mỗi phiếu.

## Bẫy, quyết định mới

- Không.
