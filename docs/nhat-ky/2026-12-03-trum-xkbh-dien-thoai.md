# Danh sách Xuất kho bán hàng điện thoại gói Standard (T1011)

- Ngày: 03/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MChungTu.tsx`: thêm `xdlStd` (màn 5.1.2, gói Standard). Bỏ nút Thêm phiếu xuất kho bán hàng, bỏ tổng tiền ở thẻ tổng và đầu nhóm ngày (đầu nhóm đếm số chứng từ), dòng ghi số chứng từ bán hàng tham chiếu (`_thamChieu`).
- `src/ui/mobile/MDsChungTuChuan.tsx` `MDsDongPhieu`: thêm prop `phai`, hiện bên phải khi không hiện tiền.
- Cuối `src/styles/app.css`: mục T1011, class `.m-t1011-tc`.
- Gói Plus, Pro giữ nguyên.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `kiem_van.py src/ui/mobile/MDsChungTuChuan.tsx`: sạch.
- Chụp 390x844 gói Standard `#/app/ban-hang/5-1-2`: không còn nút Thêm, không còn số tiền, bên phải dòng ghi XB2610-xxxx.
- `kiem_tra.py --nhanh`: còn 3 lỗi gói PR có sẵn của T987.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
