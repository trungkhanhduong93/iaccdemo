# Onboard: bật Đồng bộ tiền bán hàng, tắt Đồng bộ thu chi FABi (T1208)

- Ngày: 30/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `dong-bo-fabi.ts`: đơn vị tạo lúc onboard (`fabi`, `moi`) mặc định tắt đồng bộ thu chi, tiền bán hàng vẫn bật. Ba đơn vị mẫu giữ như cũ.
- `OnboardFabi.tsx`: onboard xong thì hai công tắc về mặc định. Bỏ các câu báo số phiếu thu, chi sẽ lấy về, vì thu chi đang tắt.
- `BaBaiToanStandard.tsx`, `MTrangChuStandard.tsx`: lúc đang đổ dữ liệu chỉ đếm chứng từ bán hàng.
- `DongBoThuChiFabi.tsx`: không có phiếu thu chi đang về thì không báo 0 / 0.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Các ca của `kiem_tra.py --nhanh`, chạy chia phần trên bản build: không có lỗi.
- Chạy thử kết nối từ FABi (web, điện thoại), Thêm đơn vị kế toán (web): công tắc đúng, không có lỗi console.

## Dở dang, việc tiếp theo

- Ca `kiem_tra_t274_dien_thoai` (chỉ chạy với `--dien-thoai`) tìm tab Cần theo dõi ở Trang chủ gói Standard, tab này không còn. Ca hỏng từ trước T1208.

## Bẫy, quyết định mới

- Không.
