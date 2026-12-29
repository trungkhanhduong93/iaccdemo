# Khoá sổ gói Pro theo cửa hàng, MST, phân hệ (T478)

- Ngày: 29/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/khoa-so.ts` (mới): hỏi mốc khoá theo cửa hàng, phân hệ; hộp chặn lưu phiếu; quyền màn Khoá sổ.
- `src/data/mock.ts`: `KHOA_SO_PH` giữ mốc khoá từng cặp cửa hàng, phân hệ. `KHOA_SO_CH` là mốc thấp nhất, Standard và Plus đọc như cũ.
- `src/modules/tong-hop/khoa-so-pro.ts`, `KhoaSoPro.tsx` (mới): logic dùng chung và màn web. `src/ui/mobile/MKhoaSoGoiPro.tsx` (mới): màn điện thoại.
- Chặn lưu phiếu: `ChungTuForm.tsx`, `MLapPhieu.tsx`, `MLapPhieuKho.tsx`, `MDtThuChiLap.tsx`. Thanh toán ngay, Thu tiền ngay: `ChungTuForm.tsx`, `ChungTuBanHang.tsx`, `MThanhToanNgay.tsx`.
- Chặn chạy lại: `KetChuyen.tsx`, `TinhGiaVonModal.tsx`.
- Phân quyền: `HeThong.tsx`, `MHeThong.tsx`, ẩn menu ở `registry.ts`.
- `tools/kiem_khoa_so_pro.py` (mới): kiểm bằng trình duyệt, chia 4 phần `man`, `quyen`, `phieu`, `dt` để chạy song song.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_khoa_so_pro.py`: 47 mục, không lỗi (`man` 24, `quyen` 5, `phieu` 8, `dt` 10).
- `kiem_tra.py --nhanh`: lần đầu báo 3 lỗi ở tour Thu chi và thẻ TSCĐ, lúc đó code còn đang sửa. Chạy lại đủ các ca trên code cuối, chia 3 tiến trình: 224 lượt mở màn và 13 ca riêng, không lỗi.
- Chưa có ca tự động cho: chặn kết chuyển, chặn tính giá vốn, Thanh toán ngay và Thu tiền ngay trên điện thoại, Thu tiền ngay trên web, phiếu kho và phiếu mua bán trên điện thoại.

## Dở dang, việc tiếp theo

- Điện thoại gói Plus vẫn dùng màn Khoá sổ cũ trong `MKhoaSo.tsx`, bấm khoá chỉ là mẫu. Chưa có yêu cầu sửa.

## Bẫy, quyết định mới

- QD160 trong `docs/QUYET-DINH.md`.
- Phiếu thu, chi trên điện thoại lưu ở `MDtThuChiLap.tsx`, không đi qua `MLapPhieu.tsx`. Thêm điều kiện chặn lưu thì sửa cả hai.
