# Công thức báo cáo gói Pro: màn cấu hình, trình sửa, báo cáo tự tạo (T1055, T1057, T1059)

- Ngày: 13/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity code
- Trạng thái cuối phiên: Xong (T1058 còn chờ T1025)

## Đã làm

- T1055: Trum duyệt art. Bản HTML gốc ở `backup/art-T1055/index.html`, ảnh PNG trong cùng thư mục có tấm cũ hơn HTML.
- T1057 lõi cột: cột kỳ, cột phép tính, kiểm vòng lặp giữa các cột, gộp phần công ty sửa vào mẫu gốc (`src/modules/tong-hop/cong-thuc/cot.ts`, `tinh.ts`, `kiem.ts`, `luu.ts`, `mau-goc.ts`).
- T1057 màn: màn tạm Hệ thống › Công thức báo cáo (`src/modules/he-thong/index.ts`, `cong-thuc-bao-cao/CauHinhBaoCao.tsx`). Trình sửa 2 ngăn theo art (`TrinhSua.tsx`): bảng chỉ tiêu bên trái, ngăn công thức dòng đang chọn bên phải. Ngăn phải có ô gõ số tài khoản, gợi ý TK có số dư chưa vào dòng nào, khôi phục theo mẫu, thêm và xoá dòng con.
- T1057 hộp Kiểm tra (`HopKiemTra.tsx`): lỗi nặng chặn lưu, cảnh báo cho "Vẫn lưu". Ngăn Lịch sử sửa công thức (`LichSu.tsx`).
- T1059: hộp Cấu hình cột (`HopCauHinhCot.tsx`), mẫu báo cáo tự tạo có bộ cột như art (`tu-tao.ts`), nhóm Báo cáo tự tạo ở Trung tâm báo cáo (`bao-cao/TrungTam.tsx`), màn xem báo cáo tự tạo có khung giấy như B01 (`bao-cao/XemBaoCaoTuTao.tsx`, mở bằng `/app/bao-cao/tat-ca?tuTao=<mã>`).
- CSS gom 4 mục cuối `src/styles/app.css`, tiêu đề có T1057, T1059.
- `tools/kiem_tra.py`: bài Quy trình tiền chờ form phiếu thu hiện hẳn thay cho chờ cố định 150 ms (dev server mở form chậm hơn 150 ms nên báo lỗi oan).
- QD134 ghi đủ. THIET-KE.md mục 8.3 thêm ghi chú: art thay mục này, không có cây tài khoản kéo thả.

## Đã kiểm

- `npm run typecheck`: không lỗi. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- So số: `node backup/chay-ts.mjs backup/so-T1056.ts` khớp 100%; `so-T1057a.ts`, `review-T1057.ts`, `kiem-F2.ts` exit 0.
- Giao diện: `backup/kiem-T1057b.py`, `kiem-T1059.py`, `kiem-F1.py`, `kiem-F2.py`, `kiem-F3.py`, `kiem-G1.py`, `kiem-G2.py` đều exit 0.
- `kiem_van.py` trên các file .tsx đã sửa: Sạch.
- So ảnh với art: trình sửa B01, hộp Cấu hình cột, màn xem báo cáo tự tạo khớp bố cục art.

## Dở dang, việc tiếp theo

- T1058: dời màn tạm vào Hệ thống › Cấu hình kế toán tab "Báo cáo", thêm quyền "Thiết lập công thức báo cáo", cho BCTC gói Pro tính theo cấu hình. Chờ T1025 (dinhlanphuongipacc giữ `HeThong.tsx`, `BaoCaoTaiChinh.tsx`).
- Các script kiểm `backup/kiem-*.py` nằm trong `backup/` (không vào git). Cần giữ lâu thì chuyển vào `tools/kiem_tra.py` ở T1058.

## Bẫy, quyết định mới

- QD134 ghi đủ.
- Bẫy: ảnh PNG trong `backup/art-T1055/` có tấm cũ hơn HTML. So giao diện thì chụp lại từ HTML bằng `goScreen('a'..'f')`. Không ghi BAY.md vì chỉ áp riêng đợt này.
