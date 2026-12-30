# Quyền Thiết lập công thức báo cáo (T1058)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Kiểm lại hai phần đầu của việc: thẻ Công thức báo cáo đã nằm trong Cấu hình kế toán từ T1063, BCTC bản web đã tính theo cấu hình từ T1100. Không sửa thêm.
- Thêm `src/modules/tong-hop/cong-thuc/quyen.ts`: hàm `duocSuaCongThuc`. Quyền lưu trong phiên ở `quyenCongThuc`, theo tên chức vụ.
- Chức vụ và phân quyền, web và điện thoại: gói Pro có thêm dòng "Thiết lập công thức báo cáo" ở phân hệ Kế toán tổng hợp, chỉ có quyền Sửa.
- Không có quyền: danh sách, trình sửa, lịch sử công thức, màn xem báo cáo tự tạo chuyển sang chỉ xem.
- Thêm script kiểm `tools/kiem_cong_thuc_bc.py`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- `python tools/kiem_cong_thuc_bc.py so`: 23 ca, không lỗi. Bỏ 1121 khỏi dòng 111 của B01 TT99 thì dòng 110 giảm 1.004.700.181, bằng dư cuối kỳ 1121 trên Bảng cân đối số phát sinh. Khôi phục mẫu thì về số cũ.
- `python tools/kiem_cong_thuc_bc.py quyen`: 4 ca điện thoại, gói Plus, không lỗi.
- Chưa kiểm TT133, chưa mở màn xem báo cáo tự tạo bằng tài khoản không có quyền.

## Dở dang, việc tiếp theo

- Không. BCTC trên điện thoại chưa theo cấu hình, đã có T1210.
- Màn BCTC chưa có nút Sửa công thức mở thẳng dòng đang xem như mục 8.1 bản thiết kế. Chưa giao thành việc.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: QD164.
