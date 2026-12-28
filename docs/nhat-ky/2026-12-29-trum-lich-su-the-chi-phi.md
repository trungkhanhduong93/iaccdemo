# Lịch sử của thẻ chi phí phân bổ (T1194)

- Ngày: 29/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `CatalogScreen.tsx`: tab Lịch sử lấy nhật ký theo số thẻ và thao tác có sẵn của thẻ. Lưu thẻ mới hoặc sửa thẻ thì ghi nhật ký; lưu mà không đổi gì thì không ghi.
- `the-phan-bo.tsx`: thêm `lichSuMauThe`, `moTaDoiThe`, chuyển từ `MThePhanBo.tsx` sang để web và điện thoại dùng chung. Thêm so tài khoản, loại thẻ, ngày ghi tăng, dòng thêm, dòng xoá.
- `the-phan-bo.tsx`: nút Bỏ phân bổ ghi nhật ký vào `dm/8-1-1`, cùng chỗ với điện thoại. Trước đó ghi vào `ccdc/8-1-1` nên không tab nào đọc.
- `MLichSu.tsx`: thẻ lập trong phiên chỉ hiện thao tác thật, không kèm thao tác mẫu.
- `kiem_tra.py`: thêm `kiem_tra_t1194_lich_su_the_cp`.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `node tools/thu_tai_san.mjs`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: `Không có lỗi.`, chạy trên bản đã gộp T1187.
- Ca T1194 ở gói Free, Plus, Pro: không còn chữ của phiếu MH2610-0022; lưu không đổi gì thì không thêm dòng; đổi số tháng 12 thành 10 thì thêm đúng 1 dòng.
- Thử riêng ở gói Plus: thẻ dư đầu kỳ lập mới có 1 thao tác, đúng người, đúng giờ; điện thoại mở TCP2601-0005 đúng 2 thao tác.
- Chưa thử tay: thêm, xoá dòng trong thẻ và nút Bỏ phân bổ.

## Dở dang, việc tiếp theo

- Không. Lỗi thẻ dư đầu kỳ mới lưu không hiện trong danh sách đã ghi thành T1195.

## Bẫy, quyết định mới

- Không.
