# Tạo xuất kho BH theo tích chọn ở Bán hàng POS (T1007)

- Ngày: 02/12/2026
- Người: Trum, agent: Claude Code điều phối 3 Antigravity
- Trạng thái cuối phiên: Xong

## Đã làm

- `ChungTuBanHang.tsx`: nút Tạo xuất kho BH mờ khi chưa tích, ghi số chứng từ đã tích; hàm `taoXkbh` chạy modal tiến trình, chỉ tạo cho chứng từ Chưa xuất kho; modal chưa xuất gọi cùng hàm.
- `HopXuatDinhLuong.tsx`: thêm `HopTienTrinhXkbh` (đếm k/N hóa đơn); `HopChuaXuatBh` có cột tích, Chọn tất cả, chân Đã chọn s/t, nút Tạo xuất kho BH, prop `onTao`.
- `XuatDinhLuong.tsx`: gói Standard bỏ nút Tạo xuất kho bán hàng. `xuat-dinh-luong.ts`: Standard ghi chú "Xuất kho hàng bán thẳng", lý do mặc định "Chưa bấm Tạo xuất kho BH".
- CSS cuối `app.css` mục T1007. Mẫu duyệt: https://claude.ai/artifact/Ky9AQXkPHjEujCx2bt9jC4. Spec `backup/spec-T1007.md`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_van.py` 3 file tsx: 0 ĐỎ.
- Anti thử Playwright gói Standard và Plus trên cổng 5180: nút mờ/sáng, modal 0/2 tới 2/2 kèm dòng bỏ qua 1, dòng đổi Đã xuất kho, Xem phiếu xuất kho sang 5.1.2.
- `kiem_tra.py --nhanh`: 7 lỗi, không do T1007. 3 lỗi gói PR là T987. 4 lỗi tour Xuất bán POS (dongBo, hdbNgay, hdbDs, hdbNut) do T1001 bỏ nút Đồng bộ lại ở Standard, ghi việc T1008.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- QD126 trong `docs/QUYET-DINH.md`.
