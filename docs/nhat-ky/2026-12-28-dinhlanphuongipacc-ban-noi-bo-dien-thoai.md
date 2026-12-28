# Bán nội bộ trên điện thoại theo giao diện Bán hàng (T1180, T1186)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `MXemPhieu.tsx`: xem phiếu Bán nội bộ theo khuôn Bán hàng. Thông tin chung có Kho xuất, Kho nhận, Mã số thuế, Người giao dịch, Ngày chứng từ, Ghi chú, Tham chiếu phiếu mua nội bộ. Chân có nút ba chấm, Sửa phiếu, Thanh toán (lập phiếu thu). Ghi sổ, Bỏ ghi sổ chuyển vào nút ba chấm.
- `MLapPhieu.tsx`: thêm, sửa phiếu có ô Kho nhận bắt buộc, thuộc cửa hàng khác cửa hàng xuất. Có Người giao dịch, Ghi chú gợi ý theo cửa hàng nhận. Bỏ ô Thanh toán ngay như web.
- `MLapPhieu.tsx`: khi xuất hoá đơn điện tử, người mua là cửa hàng nhận, cấu hình lấy theo màn 3.1.3.
- `MLapPhieu.tsx`: ô hoá đơn theo Cấu hình kế toán như web. Loại chứng từ Bán nội bộ có xuất HĐĐT thì hiện Xuất HĐĐT, không thì hiện Lập kèm hoá đơn để nhập số, ký hiệu, ngày. Mặc định chưa bật cho Bán nội bộ.
- `MChungTu.tsx`: danh sách tên Bán nội bộ, có nhãn trạng thái thanh toán, nhãn VAT.
- Người dùng chốt ẩn Cửa hàng nhận, Địa chỉ, Kênh bán, Lý do nghiệp vụ ở màn xem và màn thêm, sửa. Dữ liệu vẫn lưu. Mã số thuế chỉ ẩn ở màn thêm, sửa.
- T1186, `muaNoiBo.ts`: lưu phiếu Bán nội bộ thì sinh phiếu Mua nội bộ ở cửa hàng nhận, hai phiếu tham chiếu nhau. Phiếu mua Chờ nhập thì sửa phiếu bán đổi theo, xoá phiếu bán xoá luôn. Phiếu mua đã nhập kho thì giữ nguyên, không cho xoá phiếu bán. Quy tắc lấy từ `ndMua` trong `ChungTuForm.tsx`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Bấm thử gói Pro ở bề ngang 375px: danh sách, xem, thêm, báo lỗi thiếu Kho nhận, lưu, mở sửa. Không lỗi console, không tràn ngang.
- `kiem_tra.py --nhanh` trên bản chụp tách riêng (HEAD a71bee81 cộng 3 file của việc này): Không có lỗi. Chạy thẳng trong thư mục chung thì đứt giữa chừng vì phiên khác đang sửa file.
- Bấm thử nút Thanh toán (ra phiếu thu, phiếu thành Đã thanh toán), Lập kèm hoá đơn, Lưu và Xuất HĐĐT: phiếu xem lại đúng thông tin hoá đơn.
- T1186 trên bản gộp với T1182: bấm thử thêm, sửa, xoá ở cả hai trường hợp Chờ nhập, Đã nhập kho đều đúng. Chưa bấm thử phiếu mua mang theo số hoá đơn.

## Dở dang, việc tiếp theo

- Phiếu Mua nội bộ xem trên điện thoại đang có tiêu đề Phiếu mua hàng.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Bẫy, quyết định mới

- Không.
