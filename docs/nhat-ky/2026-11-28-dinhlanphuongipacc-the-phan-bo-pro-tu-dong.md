# Thẻ chi phí phân bổ Pro: tự động phân bổ, bút toán, thẻ thiếu thông tin (T967)

- Ngày: 28/11/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `the-phan-bo.tsx`: cột Pro TK chi phí trả trước (chỉ đọc với thẻ ghi tăng), TK chi phí, Công việc, Sản phẩm; `thieuThongTin`, `daPhanBoKy` chặn thẻ thiếu; tab Chi tiết (`dongChiTietDs`, `moRongThe`); Lịch phân bổ thêm TK nợ, TK có; Bỏ phân bổ kỳ.
- `ccdc/index.ts`: tabTheo Tổng hợp, Chi tiết; nút Phân bổ cho Plus, Pro, chặn khi kỳ trước còn tồn.
- `GhiTangHangLoat.tsx`: cảnh báo thẻ thiếu, popup Bổ sung dạng bảng, mở thẻ ở tab mới.
- `HeThong.tsx`, `session.tsx`: cấu hình Tự động phân bổ chi phí trả trước.
- `DanhSachButToan.tsx`, `dinh-khoan-pro.ts`: bút toán phân bổ theo dòng thẻ, mang thẻ từ chứng từ gốc sang.
- `CatalogScreen.tsx`, `types.ts`, `truong-dm.ts`, `app.css`: tab ở danh sách kiểu chứng từ, ẩn Lưu và thêm, bố cục dòng lọc, tam giác cảnh báo.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi. `python tools/kiem_tra.py --nhanh`: Không có lỗi. `kiem_van.py` các file sửa: không mục ĐỎ.
- Chưa nhìn bằng mắt từng màn ở bản Pro (chỉ kiểm bằng lệnh). Chưa làm điện thoại (MThePhanBo, MCcdc).

## Dở dang, việc tiếp theo

- Thẻ tạo từ Ghi tăng bổ sung hàng loạt chưa mang TK, công việc, sản phẩm từ chứng từ gốc. Kỳ Bỏ phân bổ lưu trong phiên trình duyệt, chưa bền.

## Bẫy, quyết định mới

- QD121. Không có bẫy mới.
