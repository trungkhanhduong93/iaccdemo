# Công thức chế biến cân cột, tab Chứng từ làm lại (T995, T996)

- Ngày: 01/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity làm (2 worker)
- Trạng thái cuối phiên: Xong

## Đã làm

- Gom 10 ý của Trum, vẽ mẫu tab Chứng từ (15 bản tới khi Trum duyệt), chép mẫu vào `backup/mau-T996/`, viết spec `backup/spec-T995-T996.md`.
- T995 (anti, medium): `ChonNhieu` thêm prop `the` (`QuyDoiDvt.tsx`), `CongThucPlusForm.tsx` bật thẻ cho ô Cửa hàng, Kênh áp dụng, bảng NVL chia cột theo tỉ lệ, Mô tả đổi sang ô 1 dòng.
- Claude viết `khoaRieng`, `khoaDanhSo` trong `src/app/cau-hinh-ct.ts`; `ChungTuForm.tsx` sinh số theo cách riêng của cửa hàng nếu có.
- T996 (anti, high): `CauHinhChungTu.tsx`, `HeThong.tsx`, mục T996 cuối `app.css`. Bảng Số chứng từ theo cửa hàng đếm phiếu bằng đúng `khoaDanhSo` và điều kiện `demPhieu` như form.
- Claude chuyển CSS T995 từ file tạm vào mục `/* ── Công thức chế biến cân cột, ô thẻ (T995) ── */` cuối `app.css`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `kiem_van.py` cho `CauHinhChungTu.tsx`, `CongThucPlusForm.tsx`, nhật ký: sạch.
- `kiem_tra.py --nhanh`: còn 2 lỗi có từ trước, không do việc này: `#/app/kho/chung-tu-kho` (ReportScreen bỏ PageHead, commit 05915448) và `#/app/tong-hop/10-1-3` không có tiêu đề màn. Lỗi Quy trình tiền, phiếu thu Esc chỉ hiện lần chạy đầu, lần hai hết.

## Dở dang, việc tiếp theo

- Không. Chưa push, chờ Trum.

## Bẫy, quyết định mới

- QD123 trong `docs/QUYET-DINH.md`.
