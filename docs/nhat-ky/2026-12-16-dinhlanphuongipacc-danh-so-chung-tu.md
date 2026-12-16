# Đổi quy tắc số chứng từ mặc định và ký hiệu (T1069)

- Ngày: 16/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Mặc định đánh số: dấu - sau tháng, số thứ tự 5 chữ số (`cau-hinh-ct.ts`); phiếu lập mới cũng 5 chữ số (`daXoa.ts`, `hddt.tsx`, `the-phan-bo.tsx`).
- Đổi ký hiệu: HDM thành MDV, HDB thành BDV, UNC thành BN, TL thành TLB, TLN thành TLM, GTTS thành TS, TPB thành TCP, TPBDK thành TDK.
- Cấu hình kế toán, tab Chứng từ (`ds-loai-ct.ts`): bỏ DCCN, BSHD, BSG, DCTS, NKH, TLTS, DCCC, GGCC, KKCC, NVK; thêm Thẻ chi phí phân bổ đầu kỳ; đổi tên hai dòng thẻ; Hoá đơn bán hàng bỏ tuỳ chọn Kho xuất.
- Màn 3.1.3 đổi tên thành Bán hàng nội bộ.
- Mua hàng nội bộ mặc định bật Chưa ghi sổ khi thêm mới (`cauHinhCtMacDinh` trong `cau-hinh-ct.ts`).

- Thêm Xuất, Nhập điều chuyển vào danh sách đánh số; ký hiệu XDCK thành XNB, NDCK thành NNB; Nhập điều chuyển mặc định Chưa ghi sổ.

## Đã kiểm

- `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh`: chạy xong, `kiem_tra.py --nhanh` in Không có lỗi.

- Chưa xem tay trên trình duyệt. `xuat_bao_cao_he_thong.py` không chạy được trên máy này (thiếu module `build_present`), file xlsx chưa làm mới.

## Dở dang, việc tiếp theo

- Không. Lưu ý: số phiếu mẫu cũ vẫn 4 chữ số; thẻ chi phí phân bổ chưa sinh số theo mẫu lưu ở Cấu hình kế toán (như trước).

## Bẫy, quyết định mới

- Không ghi.
