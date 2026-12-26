# Điện thoại tạm ẩn Tiện ích bổ sung (T1166)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MNghiepVu.tsx`: bỏ nhóm Tiện ích bổ sung (Dashboard, Truy cập web, Nhật ký thao tác) khỏi màn Nghiệp vụ ở mọi gói. Trước đó chỉ ẩn ở gói Plus (T1013).
- `src/ui/mobile/MTimKiem.tsx`: ô tìm kiếm cũng không ra các mục này.
- Bản web giữ nguyên.

## Đã kiểm

- Mở màn Nghiệp vụ trên điện thoại ở gói Standard, Plus, Pro: không còn nhóm Tiện ích, không lỗi.
- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh` trên cổng 5180: Không có lỗi. Lúc chạy, thư mục còn phần gói thuê bao sửa dở, chưa commit.
- Gõ Dashboard, Truy cập web, Nhật ký thao tác vào ô tìm kiếm ở gói Plus, Pro: không ra mục nào.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Dở dang, việc tiếp theo

- Không. Muốn mở lại thì bỏ dòng có ghi chú T1166 ở hai file trên. Gói Plus cũng hiện theo, muốn giữ ẩn ở Plus thì trả lại điều kiện của T1013.

## Bẫy, quyết định mới

- Không.
