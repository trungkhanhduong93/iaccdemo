# Hộp Đồng bộ tiền từ FABi gói Standard (T1207)

- Ngày: 30/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/tien/DongBoThuChiFabi.tsx`: gói Standard đổi tiêu đề thành Đồng bộ tiền từ FABi, truyền hai loại tiền Tiền bán hàng, Thu chi. Loại nào đang tắt ở danh mục Cửa hàng thì không hiện. Hộp kết quả ghi số cửa hàng theo từng loại.
- `src/ui/HopDongBo.tsx`: thêm thuộc tính `mucCon`, `conSan`. Có `mucCon` thì danh sách hiện dạng bảng: ô tích chọn cửa hàng, mỗi loại tiền một cột công tắc. Tắt công tắc cuối thì bỏ chọn cửa hàng. Cửa hàng tắt cả hai loại thì không chọn được.
- `src/styles/app.css`: mục T1207 cuối file, hộp rộng 740px, công tắc nhỏ, màu nhạt.
- Gói Plus, Pro và các hộp đồng bộ khác giữ như cũ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_van.py` hai file giao diện: sạch.
- Chạy thử bằng trình duyệt trên cổng 5180: bật, tắt ở danh mục rồi mở hộp, chọn, bỏ chọn, Chọn tất cả, tìm, Đồng bộ ngay; gói Pro vẫn là hộp cũ.
- Đủ các mục của `kiem_tra.py --nhanh`: không có lỗi. Cổng 5180 tắt giữa chừng nên bộ kiểm đọc bản build của riêng commit này, chia 3 luồng. T1132 quá giới hạn 60 giây khi chạy chung, chạy riêng mất 37 giây, không lỗi.
- `python tools/xuat_bao_cao_he_thong.py` không chạy được trên máy này (thiếu `../Present/tools/build_present`), chưa làm mới file Excel.

## Dở dang, việc tiếp theo

- Bản mẫu chưa có dữ liệu tiền bán hàng để đồng bộ. Cột Tiền bán hàng mới hiện số cửa hàng ở hộp kết quả, chưa sinh chứng từ. Luồng chứng từ theo công tắc này thuộc T1152.

## Bẫy, quyết định mới

- Không.
