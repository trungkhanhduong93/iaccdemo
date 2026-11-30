# Gói Standard ẩn tab Chứng từ kho, Cấu hình kế toán chỉ còn Cấu hình chung (T989, T990)

- Ngày: 30/11/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- T989: `src/modules/kho/index.ts`, tab Chứng từ kho (CT_KHO) thêm `goi: ['PL', 'PR']`. Gói Standard không còn tab này.
- T990: `src/modules/he-thong/HeThong.tsx`, danh sách tab Cấu hình kế toán (dsTab). Gói Standard chỉ còn tab Cấu hình chung, Plus, Pro giữ đủ 3 tab.

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: exit 0.
- Playwright đăng nhập theo gói. Gói S: không có tab Chứng từ kho, tab cấu hình chỉ có "Cấu hình chung". Gói PL: có tab Chứng từ kho, tab cấu hình có "Cấu hình chung", "Thuế và hóa đơn", "Chứng từ".
- `python tools/kiem_tra.py --nhanh`: còn đúng 2 lỗi cũ của T987 (`kho/chung-tu-kho`, `tong-hop/10-1-3` ở gói PR), không có lỗi mới.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
