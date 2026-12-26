# Gói gửi dev bản 26/12/2026 (T1144)

- Ngày: 26/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/mau-goc/`: xuất lại từ `mau-goc.ts`. Chỉ `TT99-B03GT.json`, `TT133-B03GT.json` đổi, do T1125 sửa mẫu sau khi đóng gói ngày 24/12.
- `cho-dev/README.md`: ghi hai mẫu lên bản 2, thêm 2 câu hỏi cho kế toán trưởng ở mục 14.
- Gói zip nằm ở máy Trum: `D:\IACC-CLOUD\xuat-dev\2026-12-26\`, script dựng ở thư mục `tool` trong đó.
- `tool/gop_app.py`: nhúng cả ảnh trong `assets/`. Bản một file ngày 16/12, 22/12 mở lên bị mất logo và ảnh màn trống.

## Đã kiểm

- `npm run typecheck`, build bản gộp: chạy xong, không lỗi.
- `python tinh_mau.py`: 18 ca, 0 sai. So với `tinh.ts` của bản mẫu: 14 ca, 0 sai.
- Mở bản một file bằng `file://` trên Edge, 3 gói, 37 lượt mở màn: không lỗi JS, không ảnh hỏng.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Sửa `src/modules/tong-hop/cong-thuc/mau-goc*.ts` thì phải xuất lại `cho-dev/mau-goc/`, hai chỗ không tự đồng bộ.
