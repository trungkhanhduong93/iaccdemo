# Thẻ Hạch toán ở phiếu chuyển quỹ trên điện thoại (T1141)

- Ngày: 25/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `MDtThuChiXem.tsx`: gói Pro, phiếu chuyển quỹ có thẻ Chi tiết, Hạch toán, Lịch sử. Bỏ thẻ Đính kèm và khối Hạch toán nằm dưới thẻ Chi tiết. Mỗi dòng tiền thành một cặp Nợ, Có theo quỹ.
- `MButToan.tsx` (mới): tách khối bút toán của Nhập mua ra dùng chung. `MXemPhieu.tsx` gọi lại khối này.
- Phiếu thu, phiếu chi và gói Plus không đổi, vẫn có thẻ Đính kèm.
- `tools/kiem_tra.py`: ca chuyển quỹ kiểm tên thẻ của gói Pro, gói Plus và cặp Nợ 1121, Có 1111.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`, chia hai phần chạy song song: 218 lượt mở màn và 11 ca sau đều "Không có lỗi."
- So ảnh thẻ Hạch toán của chuyển quỹ với Nhập mua ở khổ 390 px: cùng bố cục, thẻ thẳng lề khung.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
