# Danh mục cửa hàng điện thoại: cảnh báo hạn, đủ trường chi tiết (T1169)

- Ngày: 27/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/thue-bao.ts`: `hanCuaHang` là luật nhãn hạn thuê bao, dùng chung web và điện thoại.
- `src/app/trai-nghiem.tsx`, `GoiThueBao.tsx`: bỏ hạn dùng thử theo từng cửa hàng, dùng thử tính chung cả MST. Phiên cũ còn lưu `thu` thì không tính.
- `src/app/trai-nghiem.tsx`: banner gia hạn trên điện thoại ghi thêm MST của đơn vị, số đếm như web.
- `src/ui/mobile/MCuaHang.tsx`: banner chung của đơn vị ở đầu danh sách, thẻ ghi hạn dùng, chấm xám khi ngừng hoạt động.
- `src/ui/mobile/MCuaHang.tsx`: chi tiết thêm Trạng thái ở mọi gói. Gói Plus, Pro thêm Hạn dùng, hai ô định mức, Đồng bộ tiền bán hàng.
- `src/ui/mobile/MDanhSach.tsx`: thêm chỗ đặt nội dung trên danh sách (`truocDs`).
- `src/data/mock.ts`: `CUA_HANG_MAU_HAN`, 3 cửa hàng mẫu: đã hết hạn, sắp hết hạn, còn hạn dài. Hàm `cuaHangMauHan` trong `session.tsx` quyết định lúc nào hiện.
- Cửa hàng mẫu chỉ có ở Danh mục cửa hàng, Gói thuê bao, Danh sách đơn vị. Không có ở ô chọn cửa hàng, báo cáo vì chưa có số liệu.
- `src/styles/app.css`: mục T1169 cuối file.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi (chia ba nhóm chạy song song). Phần `kiem_tra_dot_11_a` ngoài `--nhanh` báo 4 lỗi ở Người dùng, Phân quyền, Cấu hình kế toán trên điện thoại, không thuộc việc này.
- So trường chi tiết giữa web và điện thoại ở mọi cửa hàng, 3 gói trên cổng 5180: khớp hết. Standard 11 trường, Plus và Pro 15 trường.
- Thử banner ở 9 tình trạng của đơn vị, so số đếm với web: khớp.
- Chưa bấm thử hết một đơn mua, gia hạn sau khi bỏ hạn dùng thử theo cửa hàng.

## Dở dang, việc tiếp theo

- Nút bỏ trống công ty và nút Lưu như web vẫn là việc T947.

## Bẫy, quyết định mới

- Ghi vào QD149: hạn dùng thử chung cho cả MST.
