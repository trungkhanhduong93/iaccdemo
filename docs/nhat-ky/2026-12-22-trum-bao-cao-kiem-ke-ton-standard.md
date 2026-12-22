# Báo cáo kiểm kê gói Standard có Tồn hệ thống, Tồn thực tế (T1110)

- Ngày: 22/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/kho/bao-cao.ts`, `baoCaoKiemKe`: hai cột tồn hệ thống, tồn thực tế bỏ giới hạn gói Plus, Pro. Gói Standard thấy hai cột này trước Thừa, Thiếu.
- Gói Standard vẫn ẩn Tồn đầu, Nhập trong kỳ, Xuất trong kỳ như T502.
- Đổi tên cột "Tồn cuối hệ thống", "Tồn cuối thực tế" thành "Tồn hệ thống", "Tồn thực tế" ở mọi gói, giống bảng chi tiết phiếu kiểm kê.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- Script Playwright riêng mở Báo cáo kiểm kê ở 3 gói, không lỗi trang. Standard có cột Mã hàng, Tên hàng, ĐVT, Kho, Tồn hệ thống, Tồn thực tế, Thừa, Thiếu. Plus, Pro có thêm Tồn đầu, Nhập, Xuất. Dòng NVL001 Kho bar Lê Lợi: tồn hệ thống 42, thiếu 2, tồn thực tế 40.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
