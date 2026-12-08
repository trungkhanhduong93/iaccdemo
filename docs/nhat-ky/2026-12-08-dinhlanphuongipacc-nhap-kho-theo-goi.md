# Báo cáo nhập kho lên loại phiếu theo gói (T1028)

- Ngày: 08/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `kho/index.ts`: danh sách `LOAI_NHAP` theo gói, thêm nguồn Nhập mua sơ chế, Mua nội bộ, Nhập sơ chế, Nhập sản phẩm, Nhập điều chỉnh; đổi tên Nhập khác thành Nhập kho.
- `kho/bao-cao.ts`, `types.ts`, `ReportScreen.tsx`: `rows` nhận thêm gói để lọc phiếu; Chứng từ kho dùng cùng nguồn nhập.
- `MBaoCaoTongHopMauD.tsx`: nhãn loại nhập trên điện thoại đọc theo gói.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Playwright cổng 5180, 3 gói: cột, loại phiếu, dòng tổng web đúng gói; thẻ điện thoại mở được, không lỗi trang.
- Dữ liệu mẫu sơ chế, sản phẩm, điều chuyển nằm ở tháng 10 nên tháng 9 các cột đó trống.

## Dở dang, việc tiếp theo

- Không. Tổng hợp xuất kho chưa lọc theo gói.

## Bẫy, quyết định mới

- QD137.
