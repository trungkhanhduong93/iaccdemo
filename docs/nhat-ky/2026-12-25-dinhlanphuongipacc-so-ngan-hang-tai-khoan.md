# Sổ ngân hàng thêm cột và ô lọc tài khoản (T1137)

- Ngày: 25/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/bao-cao/danh-sach.ts`: ô lọc Tài khoản 112 và tài khoản con, dùng chung hàm với Sổ quỹ.
- `src/ui/generic/ReportScreen.tsx`: cột Tài khoản trước TK đối ứng, lọc quỹ ngân hàng theo tài khoản chọn.
- Cùng file: chứng từ có thuế GTGT tách hai dòng hạch toán (tiền hàng hoặc chi phí, rồi thuế).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Xem trên cổng 5180 gói Pro TT99: cột mới, lọc 112 và 1122. Chưa xem TT133, điện thoại.

## Dở dang, việc tiếp theo


## Bẫy, quyết định mới

- Không.
