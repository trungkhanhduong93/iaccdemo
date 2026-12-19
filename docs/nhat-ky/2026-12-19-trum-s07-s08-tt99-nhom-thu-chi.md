# Sổ quỹ, sổ ngân hàng TT99 về nhóm Thu chi (T1101)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/modules/bao-cao/TrungTam.tsx`, hàm `layNhomBaoCao`: ở chế độ TT99, báo cáo 2.2.1 (Sổ quỹ tiền mặt S07-DN) và 2.2.3 (Sổ ngân hàng S08-DN) không gom vào nhóm Sổ sách kế toán theo TT99, trả về nhóm gốc Thu chi. Màn điện thoại và tab Báo cáo của phân hệ dùng chung hàm này nên đổi theo.
- TT133 giữ nguyên: S04a-DNN, S05-DNN vẫn ở nhóm thông tư.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: "Không có lỗi."
- Script Playwright riêng, gói Pro, Tất cả báo cáo: TT99 nhóm Thu chi 4 báo cáo, mở đầu bằng Sổ quỹ tiền mặt S07-DN, Sổ ngân hàng S08-DN; nhóm Sổ sách kế toán theo TT99 còn 6 báo cáo. TT133 nhóm Thu chi 2 báo cáo, nhóm thông tư 8 báo cáo như cũ.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
