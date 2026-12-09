# Sơ đồ Quy trình gói Plus, Pro theo kiểu bước của Standard (T1040)

- Ngày: 09/12/2026
- Người: Trum, agent: Claude Code điều phối, 3 Antigravity viết dữ liệu sơ đồ
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/types.ts`: thêm `QuyTrinhDef.buocKyPlus` và cờ `BuocKyQT.baoCao`.
- `src/ui/generic/QuyTrinhScreen.tsx`: gói S đọc `buocKyStandard`, gói PL và PR đọc `buocKyPlus`. Bước có `baoCao: true` lấy ô từ `baoCaoCuaPhanHe`, hiện ô nhỏ, giữ biểu tượng khai sẵn.
- `src/ui/HuongDanNhanh.tsx`: `luongCua` dùng `buocKyPlus` cho gói PL, PR, nên luồng "Đi tiếp" của Hướng dẫn nhanh khớp sơ đồ mới.
- `quy-trinh.ts` của 11 phân hệ có thêm `buocKyPlus`. Tiền, Bán hàng, Mua hàng, Kho, CCDC lấy khung bước Standard rồi chèn ô Plus, Pro. Thuế dựng từ luồng GTGT, không lấy luồng hộ kinh doanh. Danh mục, Giá thành, Tổng hợp, Tiện ích, TSCĐ dựng bước từ ô đang có.
- Soát ảnh Kho gói Pro: bỏ `rong` trong `buocKyPlus` của Tiền, Kho, CCDC, Danh mục, vì 5 bước mà xếp ô 2 cột thì tên ô vỡ từng chữ. Ô báo cáo mỗi ô một hàng, vì 2 ô một hàng bị cắt tên.
- Không xoá `buoc`, `hoiTu` cũ, vì `cuaPhanHe.ts` (tab Báo cáo) còn đọc hai trường này.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Script Playwright soi 11 phân hệ, gói PL và PR, khổ 1440x900: không ô nào tràn chữ, trang không cuộn ngang, không còn khung Báo cáo bên phải.
- Danh mục, Tiện ích: đường dẫn `quy-trinh` tự chuyển sang màn khác từ trước, nên chưa xem được sơ đồ mới trên web. Gói Plus ẩn TSCĐ, Giá thành.
- Chưa so bằng mắt với gói Standard.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Trum chốt 09/12/2026: ở sơ đồ Plus, ô chỉ Pro có vẫn ẩn như các màn khác của Plus (`anNgoaiGoi`), không hiện mờ.
