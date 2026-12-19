# BCTC theo mẫu công thức vào nhóm sổ sách theo thông tư (T1100)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code điều phối, Antigravity (Gemini Hydrogen High) và Codex (GPT-6-Luna high) cùng làm một đề
- Trạng thái cuối phiên: Xong

## Đã làm

- `mau-goc-f01.ts`: thêm `taoS06TT99`, bảng cân đối số phát sinh S06-DN của TT99 trên khung F01, danh sách TK cấp 1 lấy từ `heThongTk('TT99')`, TK lưỡng tính lấy số dư theo đối tượng. `mau-goc.ts` thêm khoá `TT99:F01`.
- `bao-cao/BctcTheoMau.tsx` (mới): màn xem BCTC tính số bằng `tinhBaoCao` trên mẫu gốc đã gộp bản sửa của đơn vị. Nút Sửa công thức chỉ hiện ở gói Pro. Không tự vẽ khung tiêu đề, dùng khung của thanh chọn báo cáo.
- `Screen.tsx`: máy tính, chế độ TT99, TT133, mã 10.2.1 đến 10.2.6 mở `BctcTheoMau`. Điện thoại giữ màn cũ.
- `danh-sach.ts`: bỏ ẩn tạm TT99, TT133 của 10.2.1 đến 10.2.5; 10.2.3 bỏ hẳn `anTam`; thêm 10.2.6 (B03 gián tiếp); `giuBC` giữ 10.2.1 đến 10.2.6 ở TT99, TT133.
- `bao-cao/bctc-b03gt.ts` (mới): màn 10.2.6 chỉ gói Pro như 10.2.4. Gắn vào `tong-hop/index.ts` đúng một dòng `concat` và một dòng import, né phần T1025 đang giữ.

## Đã kiểm

- `npm run typecheck`, `npm run build`: không lỗi.
- S06-DN TT99 tháng 9 và 10: tổng Nợ bằng tổng Có cả 3 cặp cột (tháng 9: 4.563.640.976 / 18.985.422.410 / 5.164.296.181).
- Script Playwright riêng: 12 màn (6 báo cáo x TT99, TT133) có bảng số, không lỗi console; B02 ở TT58, TT152 vẫn màn cũ; gói Plus không thấy 10.2.6; điện thoại TT99 mở 10.2.2, 10.2.5, 10.2.6 không lỗi; Công thức báo cáo TT99 có S06-DN.
- `kiem_van` sạch với `BctcTheoMau.tsx`, `bctc-b03gt.ts`.
- Chấm hai worker cùng đề: anti 13 phút, đủ đề. Codex 25 phút, thiếu `giuBC` (B01, B03, B09, bảng cân đối không hiện), 10.2.6 mở mọi gói, thêm TT152 vào `anTam` 10.2.3 làm B02 TT152 hết mở. Lấy bài anti.

## Dở dang, việc tiếp theo

- Tên trong danh sách báo cáo lấy theo tên tính năng (`tenMan`), chưa theo `CAU_HINH_BC.ten`: B03 trực tiếp hiện "Báo cáo lưu chuyển tiền tệ", F01 TT133 hiện "Bảng cân đối số phát sinh". Đổi thì sửa `TrungTam.tsx:275, 305, 344`, ảnh hưởng tên mọi sổ có `ten` theo chế độ.
- Điện thoại vẫn dùng màn cũ của 10.2.x.

## Bẫy, quyết định mới

- Không.
