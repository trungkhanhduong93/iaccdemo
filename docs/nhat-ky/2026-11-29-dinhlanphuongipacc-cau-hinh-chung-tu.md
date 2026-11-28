# Cấu hình kế toán: tab Chứng từ, đánh số chứng từ (T968)

- Ngày: 29/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `HeThong.tsx`: Cấu hình kế toán 3 tab, Hệ thống bỏ dòng tên tab, nút Lưu lên dòng tab con hoặc đầu thẻ; Tính giá xuất kho chuyển từ Thông tin đơn vị; làm tròn số nhập số, thêm đơn giá ngoại tệ (`lam-tron-so.ts`).
- Mới `CauHinhChungTu.tsx`, `cau-hinh-ct.ts`, `ds-loai-ct.ts`: cấu hình theo loại chứng từ, đánh số nhiều thành phần; `ChungTuForm.tsx` đọc cấu hình, sinh số theo mẫu (`demPhieu` ở `daXoa.ts`).
- `hddt.tsx`: mẫu số chọn 9 mẫu (3, 4, 7, 8, 9 mờ), ký hiệu theo cửa hàng dạng bảng; `Dropdown.tsx` thêm `off` cho lựa chọn mờ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Chưa kiểm hết từng loại trong 39 loại chứng từ; chưa kiểm điện thoại (cấu hình chỉ web).

## Dở dang, việc tiếp theo

- Không. Điện thoại, thẻ thanh toán sinh tự động chưa dùng mẫu đánh số; muốn dùng thì nối `danhSoDaLuu` vào `soKeTiep` ở các màn đó.

## Bẫy, quyết định mới

- QD122 (chờ Trum duyệt), sửa QD107 về mẫu số hoá đơn; đổi mặc định chứng từ mới thành Đã ghi sổ.
