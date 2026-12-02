# Tạo lại xuất kho BH khi tích chứng từ đã xuất kho (T1009)

- Ngày: 02/12/2026
- Người: Trum, agent: Claude Code, Antigravity nghiệm thu
- Trạng thái cuối phiên: Xong

## Đã làm

- `xuat-dinh-luong.ts` xuatKhoBh: đơn đã xuất kho thì ghi lịch sử tạo lại, giữ số phiếu, đếm vào `da`.
- `HopXuatDinhLuong.tsx`: thêm hộp xác nhận `HopTaoLaiXkbh`; `HopTienTrinhXkbh` có prop `lai`, dòng "Tạo lại X phiếu đã có, giữ số phiếu cũ".
- `ChungTuBanHang.tsx` taoXkbh: tạo cho dòng Chưa và Đã xuất kho, có dòng Đã xuất kho thì hỏi trước; dòng Không phát sinh bỏ qua.
- QD126 sửa theo T1009.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `kiem_van.py` 2 file tsx: 0 ĐỎ.
- `backup/nghiem_thu_t1009.py` (Playwright, gói S và PL): ALL_PASSED. Gói S tích 20 dòng: hỏi 2 phiếu, chạy 7/7, bỏ qua 13; Hủy giữ tích; dòng Không phát sinh hiện toast.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa QD126 trong `docs/QUYET-DINH.md`.
