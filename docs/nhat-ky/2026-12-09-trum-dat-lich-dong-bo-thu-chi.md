# Đặt lịch đồng bộ thêm tab thu chi (T1038)

- Ngày: 09/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity (Hydrogen High) code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tien-ich/DatLichDongBo.tsx`: thêm tab Đồng bộ thu chi (FABi) sau Đồng bộ kho, cùng khuôn tab Đồng bộ bán hàng, có chọn cửa hàng áp dụng.
- Hộp Đặt lịch của tab thu chi có thẻ công tắc "Đồng bộ thu chi tổng hợp", mặc định tắt, chữ i giải thích tải thu chi dạng tổng hợp theo phương thức thanh toán. Thẻ "Lấy lại cả phiếu đã có" giữ nguyên bên dưới.
- Bỏ chip xanh "Lịch tự động: …" trên thanh tab, vì trùng ô Lịch tự động ở thẻ lịch sử.
- `src/styles/app.css`: mục mới cuối file cho chữ i (`.dlc-goiy`), tooltip hiện phía trên để không bị cắt trong hộp.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong.
- Script Playwright 1440x900, gói PR: 4 tab đúng thứ tự, 0 chip "Lịch tự động", công tắc tổng hợp có ở tab thu chi và không có ở tab bán hàng, tooltip nằm trọn trong hộp.
- `python tools/kiem_tra.py --nhanh`: 1 lỗi "Form phiếu thu: Esc không quay về Quy trình". Ca này ở Thu chi, không dính màn 11.3. Chạy tay riêng ca đó: form mở, Esc về đúng Quy trình. Hôm nay ca này chập chờn 2 trong 4 lần chạy, ghi thành T1039.

## Dở dang, việc tiếp theo

- Không. Công tắc tổng hợp mới là bản mẫu giao diện, chưa đổi dữ liệu lịch sử chạy.

## Bẫy, quyết định mới

- Không.
