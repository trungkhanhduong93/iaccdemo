# Form thu, chi điện thoại: tài khoản ở từng dòng, hoá đơn của phiếu chi (T1178)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MDtThuChiLap.tsx`: bỏ ô Nợ, Có ở đầu phiếu. Mỗi dòng Chi tiết có ô TK Nợ, TK Có thẳng cột với ô khác, bấm mở danh sách có tìm. Chi tiết đi kèm nằm ngay dưới ô tài khoản.
- Tài khoản gợi ý theo lý do, đối tượng, quỹ bằng `dinhKhoanThuChi` như web. Lưu thì kiểm đủ tài khoản, chi tiết bằng `loiDinhKhoanO`.
- Ô tài khoản phía quỹ (chi: TK Có, thu: TK Nợ) lọc theo loại phiếu: tiền mặt chỉ TK 111, ngân hàng chỉ TK 112.
- Phiếu chi gói Pro có ô tích Có hoá đơn nằm trên mục Chi tiết. Bút toán thuế nằm dưới từng dòng: Thuế suất, Tiền thuế, TK Nợ, TK Có. Diễn giải, tiền trước thuế lấy theo dòng Chi tiết bằng `dongBoKk` của web, không hiện ô nhập. Dòng thuế thêm tay hoặc gõ lại trên web thì vẫn hiện hai ô này. Tổng phiếu gồm tiền thuế, sửa phiếu không mất phần thuế nữa.
- Lưu phiếu thì dòng thuế sang Kê khai mua vào qua `keKhaiCuaPhieuChi` trong `phieu-chi-hoa-don.ts`.
- Phiếu mẫu có hoá đơn gắn thêm `lk`, để sửa phiếu không nhân đôi dòng thuế.
- `src/ui/mobile/MTkDong.tsx`: tách phần TK Nợ, TK Có của màn xem ra file riêng.
- Màn xem ở gói Standard, Plus không hiện hoá đơn, kê khai thuế. dinhlanphuongipacc chốt hoá đơn phiếu chi chỉ có ở gói Pro.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- Thử ở khung 390px: thêm phiếu chi có thuế 8%, sửa phiếu PC2610-0301, mở form phiếu thu, chuyển quỹ, form gói Standard và Plus. Tổng tiền, dòng kê khai đúng, không lỗi console.
- `tools/kiem_tra.py --nhanh` chia 4 phần: không có lỗi.

## Dở dang, việc tiếp theo

- Web gói Standard vẫn hiện công tắc Có hoá đơn (`ChungTuForm.tsx`, điều kiện `s.goi !== 'PL'`). Chờ dinhlanphuongipacc đồng ý mới ẩn.
- Web chưa lọc TK 111, 112 theo loại phiếu (`dsTkPro` trong `ChungTuForm.tsx`), đang hiện mọi tài khoản. Chờ dinhlanphuongipacc chốt.
- Phiếu mẫu PC2610-0301 đến PC2610-0304 vẫn có ở gói Standard, Plus, tổng phiếu lớn hơn tổng dòng vì đã ẩn thuế.
- Ca kiểm 17A (chỉ có trong bộ đầy đủ, không có trong `--nhanh`) hỏng: kịch bản đợi `.m-lp` ngay, app đã hỏi chọn cửa hàng trước (`ChonCuaHangTruoc.tsx`). Cần cập nhật kịch bản, kèm phần tìm `.m-lp-hang-tk` đã bỏ ở T1178.
- Chưa làm mới Excel báo cáo hệ thống: `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Bẫy, quyết định mới

- Không.
