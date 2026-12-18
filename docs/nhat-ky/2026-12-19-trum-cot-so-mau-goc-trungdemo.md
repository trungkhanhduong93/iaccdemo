# Cột số C01..C99, Lý do nghiệp vụ, mẫu gốc từ TRUNGDEMO (T1084, T1085, T1086)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity làm 4 phần, 2 subagent soát
- Trạng thái cuối phiên: Xong

## Đã làm

- T1084: cột báo cáo Pro do thành phần sinh. `ThanhPhan.cot` bắt buộc C01..C99, `CotBaoCao.kieu` còn `dong`, `phepTinh`, `ky` (`ky` chỉ cho báo cáo thường). Sửa `kieu.ts`, `tinh.ts`, `cot.ts`, `luu.ts` (khoá `ct-bc2:`), `tu-tao.ts`, `kiem.ts`, `LuoiThanhPhan.tsx` (cột Cột số), `HopCauHinhCot.tsx` (nút "+ Thêm cột số", sửa tên, ký hiệu, chặn xoá cột còn thành phần hoặc nhập tay), `TrinhSua.tsx` (bảng nhập tay theo cột, kỳ), `XemTruocBaoCao.tsx`, `LichSu.tsx`.
- T1084: thêm nguồn Dư Nợ, Dư Có đầu kỳ trước, cuối kỳ trước (`tinh.ts`, `cot-loc.ts`).
- T1085: cột lọc `ld` đổi tên "Lý do nghiệp vụ", danh sách lấy `LY_DO` thu, chi (45 mục). `so-cai.ts` gắn mã lý do vào bút toán tiền.
- T1086: Claude trích công thức TRUNGDEMO (B01 164 dòng, B02 17, B03 30) ra `backup/T1086-trungdemo.json`, viết bảng đổi ở mục 5 `docs/thiet-ke/cong-thuc-bao-cao/so-lech-trungdemo.md`. Anti chép vào `mau-goc.ts` 6 mẫu theo mã dòng Thông tư 99/2025 (tổng tài sản 280, tổng nguồn vốn 440, thuế phải nộp 314, LNST 420; B02 30 = 20+21+22−(23+25+26)) và TT133 (182 = TK 242 + dòng ẩn thuế 333x nộp thừa). `kiem.ts` đổi mã tổng tài sản TT99 từ 270 sang 280.
- Sửa sau soát chéo: dư đầu kỳ trước tháng 9 ra trống, dư cuối kỳ trước tháng 8 ra trống (`tinh.ts` lấy sai tháng). Xoá cột còn tham chiếu qua ký hiệu, xoá cột còn số nhập tay, thêm thành phần khi mẫu không còn cột số.
- QD140 ghi vào `docs/QUYET-DINH.md`.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- Script `backup/T1086_nghiem_thu.mjs` tháng 10/2026: 6 mẫu không dòng Chi tiết nào thiếu C01, C02. B01 tổng tài sản bằng tổng nguồn vốn ở C01 (4.776.864.832) và C02 (3.405.316.000). B03 dòng 70 bằng dư tiền cuối kỳ 1.748.761.832, C02 bằng C01 tháng 9.
- Tháng 9: B03 dòng 70 cột kỳ trước ra 1.744.636.976, bằng C01 tháng 8.
- Subagent đối chiếu mã dòng TT99, TT133 trên mạng khớp với mẫu gốc. Nguồn là trang chép phụ lục (ketoanthienung.net, amis.misa.vn), chưa mở được văn bản gốc trên thuvienphapluat, mof.gov.vn.

## Dở dang, việc tiếp theo

- Không.
- Còn để ngỏ: tháng 1 chưa lùi sang tháng 12 năm trước khi tính kỳ trước (`tinh.ts`). Dữ liệu mẫu chỉ có 8 đến 10/2026 nên chưa ra số sai.
- B01 TT99 có 39 dòng Chi tiết chưa có thành phần (tài sản sinh học, dòng mới của TT99 không có TK trong dữ liệu mẫu). Kiểm mẫu báo nhẹ "chưa có thành phần".

## Bẫy, quyết định mới

- QD140 trong `docs/QUYET-DINH.md`. Không thêm bẫy.
