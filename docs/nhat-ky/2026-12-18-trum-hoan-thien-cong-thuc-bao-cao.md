# Hoàn thiện màn Công thức báo cáo sau T1077 (T1078–T1083)

- Ngày: 18/12/2026
- Người: Trum, agent: Claude Code điều phối, 4 Antigravity (Hydrogen High) làm T1078, T1079+T1080, T1081, T1082
- Trạng thái cuối phiên: Xong

## Đã làm

- T1078 `TrinhSua.tsx`: bảng Chỉ tiêu và khu Chi tiết dòng chung một khung cao tới đáy cửa sổ, vạch kéo ngang (mặc định 55/45, mỗi bên tối thiểu 160px). Menu Kiểu dòng chia toạ độ cho `heSoZoom()` nên mở sát chip. Cột Công thức dòng chỉ hiện ở dòng kiểu Công thức dòng. Bỏ cột trạng thái cuối, chấm "đã sửa" dời vào ô STT. CSS ở cuối `app.css`, mục T1078.
- T1079 `LuoiThanhPhan.tsx`: tiêu đề "Chi tiết dòng <mã>", bỏ cột Ghi chú cùng hàm `ghiChuDong`, chú thích "Pđ: phủ định".
- T1080 `app.css`: 22 mã màu cứng ở mục T1077 W3 đổi sang biến `:root`; ô chọn Kỳ ở Xem trước báo cáo có viền; ngăn Lịch sử rộng `min(720px, 94vw)`.
- T1081: bút toán giả (`so-cai.ts`, kiểu `BT`) có thêm phần tử thứ 5 chứa mã theo cột lọc; `tinh.ts` lọc theo mã, có phủ định; 21 cột ở `cot-loc.ts` chuyển sang `tinh: true`.
- T1082: soát công thức B01, B02, B03 trực tiếp, B03 gián tiếp với DB TRUNGDEMO, kết quả ở `docs/thiet-ke/cong-thuc-bao-cao/so-lech-trungdemo.md` (24 dòng lệch). Thêm câu trả lời vào mục 11 của `db-cu.md`.
- T1083: `cot-loc.ts` thêm nguồn Dư Nợ, Dư Có đối tượng đầu kỳ; `mau-goc.ts` TT99 B02 dòng 02 loại thêm đối ứng 511.

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: exit 0.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi."
- Số B01, B02 của TT99 và TT133 kỳ 9/2026, cùng số dư sổ cái tháng 9: trước và sau T1081, T1083 giống từng số (so 2 file JSON bằng `cmp`).
- T1078: anti đo bằng Playwright ở 1600×900 và 1920×1080: menu cách chip 3,6px, lệch trái 0px; khung hở đáy 7px.
- Chưa xem tay giao diện T1079, T1080 ngoài `kiem_tra`.
- Anti T1081 treo ở lệnh `npx tsx -e` 30 phút, phải dừng; Claude chạy lại bước so số.

## Dở dang, việc tiếp theo

- Từ bảng lệch T1082, Trum đã chọn làm tiếp (chưa mở mã): thêm mẫu B03 gián tiếp; bổ sung đủ dòng B03 trực tiếp (dòng 60, 61, dòng trống); bổ sung đủ dòng pháp định B01 theo TT99.
- Bỏ qua theo đề xuất được Trum duyệt: lỗi gõ của DB iPOS, cột Kế hoạch, tự bung dòng theo đối tượng, tách 421a/421b.

## Bẫy, quyết định mới

- Không.
