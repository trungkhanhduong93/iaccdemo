# Danh mục Hàng hoá, thuế theo ngành nghề (T1104)

- Ngày: 21/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- Danh mục Hàng hoá thêm cột Loại hàng hoá, bỏ tab phân loại (`danh-muc/index.ts`, `CatalogScreen.tsx`, `MDanhMuc.tsx`).
- Ô chọn ngành nghề hiện mã, thuế GTGT, TNCN hoặc TNDN. Hộ kinh doanh thêm cột Thuế TNCN (`truong-dm.ts`, `danh-muc/index.ts`).
- Gói Standard: ngành nghề của hàng hoá lấy theo nhóm hàng hoá, chỉ xem (`ui/generic/theoNhom.ts`).
- Doanh nghiệp GTGT khấu trừ và TNDN theo lợi nhuận: ẩn ngành nghề, chỉ còn Thuế suất GTGT.
- Doanh nghiệp gói Standard: cách tính thuế đã chọn không còn bị trả về tỷ lệ % (`session.tsx`, `HeThong.tsx`, `MHeThong.tsx`, `OnboardFabi.tsx`).

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Xem tay trên cổng 5180 bản máy tính, gói Standard, doanh nghiệp. Chưa xem điện thoại, hộ kinh doanh, gói Plus, Pro.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: bổ sung ở QD93 và QD79.
