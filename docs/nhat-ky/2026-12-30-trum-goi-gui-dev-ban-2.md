# Gói gửi dev bản 2 ngày 30/12/2026 (T1212)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/ban-hang/so-fabi.ts` (mới): tách `KT_FABI`, `soFabi` khỏi `ChungTuBanHang.tsx`. Sáu file đang dùng `soFabi` đổi sang import từ đây.
- `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/mau-goc/`: xuất lại 10 file B01, B02, B03, B03GT, B09 từ code. Bản cũ còn thiếu phần sửa của T1200, T1201.
- `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/vi-du/so-cai.json`: `411` đổi thành `4111`, ca kiểm số 17 ra đúng.
- `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/README.md`: thêm bảng mã lý do lọc B03, 4 ô gõ của B01, bỏ 2 câu hỏi đã chốt.
- Gộp bản T1213 của dinhlanphuongipacc trước khi đóng gói.
- Gói zip nằm ngoài repo: `D:\IACC-CLOUD\xuat-dev\2026-12-30-ban-2\`. Danh sách thay đổi theo 66 tính năng 1.x cập nhật bằng `tool/cap_nhat_1x.py` trong gói.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi, trên bản đã gộp T1213.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Bản một file: mở 66 màn 1.x, mỗi màn 3 lượt (Plus, Pro, điện thoại Pro), 0 lỗi JS. Mở thêm 66 lượt màn mới và đăng nhập, không lỗi.
- 18 ca kiểm công thức báo cáo: 0 sai.
- Chưa kiểm: bản zip trên máy của dev.

## Dở dang, việc tiếp theo

- Phần đã chốt nhưng chưa sửa trên bản mẫu nằm ở T1202, T1210.
- Tiện ích hỗ trợ kiểm tra cuối kỳ (10.1.4) còn hiện chữ mẫu.

## Bẫy, quyết định mới

- `docs/BAY.md`: bản một file trắng màn vì import vòng.
