# Hạch toán phiếu chuyển quỹ trên điện thoại (T1138)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/ui/mobile/MDtThuChiLap.tsx`: phiếu chuyển quỹ hiện Nợ theo Đến quỹ, Có theo Từ quỹ, đổi quỹ thì tài khoản đổi theo. Trước đó ghi cứng Nợ 1111, Có 131. Gói Plus bỏ dòng Nợ, Có ở mọi phiếu thu, chi, chuyển quỹ (QD81).
- `src/ui/mobile/MDtThuChiXem.tsx`: khối Hạch toán của phiếu chuyển quỹ nằm trên phần Chi tiết, một cặp Nợ, Có cho cả phiếu, lấy tài khoản bằng `tkQuyCua` như bản web.
- `tools/kiem_tra.py`: thêm `kiem_tra_t1138_chuyen_quy`, kiểm phiếu `cq-1` gói Pro có Nợ 1121, Có 1111, gói Plus không hiện.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: `Không có lỗi.` Ca T1138 thêm sau khi lệnh này bắt đầu, chạy riêng: đạt.
- Chưa kiểm trên điện thoại thật, chỉ khung 390 trên Chrome.
- Đợt 17A của `kiem_tra.py --dien-thoai` dừng ở màn chọn cửa hàng khi mở phiếu chi mới. Việc này không do T1138, chưa sửa.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không. Trum chốt giữ QD81: gói Plus không hạch toán.
