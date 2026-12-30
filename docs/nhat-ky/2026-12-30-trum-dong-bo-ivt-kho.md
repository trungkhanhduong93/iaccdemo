# Đồng bộ IVT ở phân hệ Kho gói Plus, Pro (T1211)

- Ngày: 30/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity viết code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/kho/DongBoIvtKho.tsx`: nút Đồng bộ IVT, nhãn vàng đếm phiếu chờ, hộp đồng bộ, bảng phiếu chờ. `src/app/ModuleTabs.tsx` đặt nút cạnh nút Hướng dẫn.
- `src/modules/kho/dong-bo-ivt-kho.ts`, `ivt-kieu.ts`: danh sách 14 loại chứng từ, hàm đồng bộ, hàm lấy phiếu chờ.
- `src/modules/kho/ivt-phieu-kho.ts`: 10 loại phiếu kho, nối cặp phiếu xuất với phiếu nhập.
- `src/modules/kho/ivt-phieu-tien.ts`: nhập mua, trả nhà cung cấp, xuất bán hàng, thanh toán công nợ.
- `src/ui/ChonHaiCot.tsx`, `src/ui/HopDongBo.tsx`: ô Loại chứng từ dạng bảng chọn hai cột, dòng phụ, mục khoá theo gói, gom thẻ dư thành "+N".
- `src/modules/kho/index.ts`: gói Pro mở lại 4 tab sơ chế, sản xuất.
- `src/ui/generic/ChungTuForm.tsx`: phiếu đồng bộ IVT đã ghi sổ xoá được.
- `src/modules/kho/bao-cao.ts`: tab Chứng từ kho tính cả phiếu lập tay, sửa, xoá và đồng bộ trong phiên.
- `src/modules/mua-hang/dong-bo-ivt.ts`: phiếu IVT ở Plus, Pro không có nút Sửa.
- `tools/kiem_dong_bo_ivt.py`: bộ kiểm riêng cho đồng bộ IVT ở Kho.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- `python tools/kiem_khoa_so_pro.py`: "47 mục. Không có lỗi."
- `python tools/kiem_cong_thuc_bc.py`: "Không có lỗi."
- `python tools/kiem_dong_bo_ivt.py`: "79 ca. Không có lỗi."
- Bấm nút Xoá trên từng loại phiếu IVT ở Plus, Pro: hộp xác nhận hoặc lý do chặn hiện đúng.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- `docs/QUYET-DINH.md`: thêm QD165, ghi chú ở QD146.
- Các báo cáo kho 5.2.x vẫn chỉ đọc phiếu mẫu, chưa cộng phiếu lập tay và phiếu đồng bộ.
- Dữ liệu IVT là phiếu mẫu trong code. Có backend thì thay phần `ds` của `NHOM_KHO`, `NHOM_TIEN`.
