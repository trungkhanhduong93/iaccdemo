# Dời nhãn phiếu thu chi chưa đồng bộ, gói Pro (T1182)

- Ngày: 28/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/app/ModuleTabs.tsx`: gói Pro không hiện nhãn trên thanh tab. Gói Standard, Plus giữ nguyên.
- `src/ui/generic/VoucherScreen.tsx`: gói Pro hiện nhãn ở hàng dưới bộ lọc, tab Tiền mặt và Ngân hàng. Tab Chuyển quỹ và các màn sổ không có nhãn.
- `src/styles/app.css`: mục T1182 bỏ lề trái của nhãn để thẳng hàng với bộ lọc.

## Đã kiểm

- `npm run typecheck`, `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: Không có lỗi.
- Đo bằng Playwright ở 1440 và 1100 px: gói Pro nhãn nằm bên trái hàng dưới bộ lọc, không tràn, bấm vẫn mở hộp danh sách phiếu. Gói Standard, Plus nhãn vẫn ở thanh tab.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
