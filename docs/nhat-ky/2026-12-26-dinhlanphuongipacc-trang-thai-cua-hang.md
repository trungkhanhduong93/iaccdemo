# Cột Trạng thái ở Danh mục cửa hàng (T1156)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang

## Đã làm

- `DanhMucCuaHang.tsx`: thêm cột Trạng thái (công tắc, không chữ) ở cuối bảng và cuối hộp chi tiết.
- `DanhMucCuaHang.tsx`: cột Đồng bộ tiền bán hàng (T1152) đứng ngay trước Đồng bộ thu chi FABi.
- `session.tsx`: thêm `cnActive`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present`.

## Dở dang, việc tiếp theo

- Công tắc Trạng thái, Đồng bộ tiền bán hàng mới lưu bật tắt, chưa đổi ô chọn cửa hàng, chứng từ, sổ quỹ. Chờ người dùng chốt khi tắt thì ngừng gì.
- Bản điện thoại chưa có hai công tắc này.

## Bẫy, quyết định mới

- Không.
