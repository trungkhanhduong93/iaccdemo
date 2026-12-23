# Công thức báo cáo khai theo từng ô, thêm Field nhóm, Bảng nhóm (T1114)

- Ngày: 23/12/2026
- Người: Trum, agent: Claude Code, Antigravity
- Trạng thái cuối phiên: Xong

## Đã làm
- Trình sửa công thức: mỗi ô cột số của một dòng khai riêng, bấm ô nào thì khung dưới sửa ô đó.
- Thêm cột Field nhóm, Bảng nhóm. Chọn Field nhóm thì Bảng nhóm tự điền. Dòng có nhóm tách thành nhiều dòng theo mã, tên lấy từ danh mục. Phần không có mã mang tên chỉ tiêu.
- Bỏ cột Ẩn khi in, bỏ nút Kiểm tra. Bấm Lưu vẫn kiểm, còn lỗi nặng thì không lưu.
- Hộp Tạo báo cáo còn hai lựa chọn: báo cáo trống, báo cáo mẫu. Chọn báo cáo mẫu thì hiện danh sách để sao chép.
- Mọi màn xem lấy dòng từ `dongHienBaoCao` trong `src/modules/tong-hop/cong-thuc/dong-hien.ts`.

## Đã kiểm
- `npm run typecheck`: không lỗi.
- Script so số có nhóm và không nhóm: TT99 đạt 64.363 phép so, TT133 đạt 44.345 phép so.
- Playwright: 18/18 bước tạo, khai, lưu, xem báo cáo tự tạo; 11/11 bước trên B02 ở TT99 và TT133. Console sạch.
- `python tools/kiem_tra.py --nhanh` trên bản tách: 2 lỗi, đều ở mục T675 (tour điện thoại, màn Thu chi và Sổ quỹ). Chạy riêng mục này trên bản trước T1114 (`ff9697a3`) cũng hỏng ở hai màn đó.
- B02 TT99 dòng 26 tách theo lý do nghiệp vụ: 96.300.000 + 403.070.000 = 499.370.000, bằng số trước khi tách.

## Dở dang, việc tiếp theo
- Trum xem lại danh sách báo cáo mẫu trong hộp Tạo báo cáo: đang gồm 6 báo cáo tài chính, 2 mẫu gợi ý, các báo cáo tự tạo.
- `CauHinhBaoCao.tsx` ghi phụ đề "Phương pháp trực tiếp" dưới cả B03 gián tiếp. Lỗi có từ trước, chưa sửa.
- Mục T675 trong `kiem_tra.py` hết giờ chờ ở màn Thu chi, Sổ quỹ. Lỗi có từ trước T1114, chưa tìm nguyên nhân. Bộ kiểm chưa in `Không có lỗi.` nên chưa push.

## Bẫy, quyết định mới
- QD143: khai công thức theo ô, Field nhóm, Bảng nhóm.
- Dòng có nhóm mà số liệu không có mã nào thì giữ dòng gốc kèm mã số, không tách.
- Hai phiên chung một thư mục: phiên kia lưu file thì Vite nạp lại trang, script Playwright hỏng giữa chừng. Kiểm trên bản tách riêng.
