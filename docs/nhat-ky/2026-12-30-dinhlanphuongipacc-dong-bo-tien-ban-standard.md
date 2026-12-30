# Công tắc Đồng bộ tiền bán hàng cho gói Standard (T1152)

- Ngày: 30/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Dở dang

## Đã làm

- `DanhMucCuaHang.tsx`: cột và dòng chi tiết Đồng bộ tiền bán hàng hiện ở mọi gói. Hai cột định mức vẫn chỉ có ở gói Plus, Pro.
- `MCuaHang.tsx`: điện thoại làm giống web.
- Bỏ chữ Tự động, Không đồng bộ cạnh hai công tắc đồng bộ, trên web và điện thoại.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi. Chạy với tín hiệu tự nạp lại của Vite bị chặn trong trình duyệt kiểm.
- Mở danh mục Cửa hàng trên cổng 5180 ở gói Standard, Plus, Pro, bấm thử công tắc.
- Chưa làm mới `docs/IACC-Cloud-Chi-Tiet-He-Thong.xlsx`: `xuat_bao_cao_he_thong.py` cần `Present/tools/build_present.py`, máy này không có file đó.

## Dở dang, việc tiếp theo

- Công tắc mới lưu trạng thái ở `dong-bo-fabi.ts` (`batDongBoTienBan`), chưa đổi luồng chứng từ tiền bán hàng.

## Bẫy, quyết định mới

- Không.
