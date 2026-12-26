# Dải gia hạn cửa hàng ở Trang chủ (T1153)

- Ngày: 26/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang

## Đã làm

- `src/app/trai-nghiem.tsx`: thêm `thueBaoDv` (dùng chung với màn Gói thuê bao) và dải `DaiGiaHan`.
- `src/app/Screen.tsx`: hiện dải ở Trang chủ, trên dải trải nghiệm.
- `src/modules/he-thong/GoiThueBao.tsx`: `?giahan` tích sẵn cửa hàng tới hạn, hiện đủ danh sách.
- `src/ui/mobile/MGoiThueBao.tsx`: `?giahan` mở danh sách của web, cuối `app.css` sửa tràn ngang.

- T1150: địa chỉ cửa hàng (dữ liệu mẫu) ở `mock.ts`, `cua-hang-fabi.ts`; cột mới ở Gói thuê bao; Địa chỉ ở Danh mục cửa hàng web, điện thoại. Điện thoại trước đó hiện địa chỉ công ty ở chi tiết cửa hàng, nay hiện địa chỉ cửa hàng. Cửa hàng lên sổ thêm lấy POS ID theo FABi.

- T1148: bỏ khoá gói Pro với hộ kinh doanh ở `GoiThueBao.tsx`, `DonThueBao.tsx` (QD152).

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- Thử tự động trên cổng 5180, web và điện thoại 390px: Standard không hiện, Plus và Pro hiện, đơn vị còn hạn dài không hiện, bấm Gia hạn tích sẵn 2 cửa hàng, sang đơn Gia hạn.
- Chưa bấm thanh toán đến cuối. Chưa làm mới Excel báo cáo hệ thống vì `tools/xuat_bao_cao_he_thong.py` thiếu module `build_present` trên máy này.

## Dở dang, việc tiếp theo

- Đơn vị Góc Nhỏ, Trà Lá ở Gói thuê bao đang liệt kê cửa hàng Phố Mây (`dsCuaHang` trong `session.tsx`), có từ trước, chưa sửa.
- T1152 còn dở: mới có công tắc, chưa đổi luồng chứng từ.

## Bẫy, quyết định mới

- Ghi QD151, QD152 vào `docs/QUYET-DINH.md`.
