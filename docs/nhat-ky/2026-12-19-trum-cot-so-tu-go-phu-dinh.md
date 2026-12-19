# Ô Cột số tự gõ, đổi tên PS đến cuối kỳ, tiêu đề cột lọc hai tầng (T1091)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `LuoiThanhPhan.tsx` OCotSo: bỏ danh sách thả xuống, ô gõ mã cột, rời ô hoặc Enter thì chốt, tự viết hoa. Mã chưa có cột thì viền đỏ, rê chuột báo "Chưa có cột …".
- `cot-loc.ts`: nhãn "PS Nợ luỹ kế", "PS Có luỹ kế" đổi thành "PS Nợ đến cuối kỳ", "PS Có đến cuối kỳ". Khoá trong dữ liệu giữ nguyên `phatSinh:*:luyKe`.
- `LuoiThanhPhan.tsx` tiêu đề: tên cột lọc gộp trên 2 ô, tầng dưới ghi "Chọn" và "Pđ" (HeaderCon). Cột cố định và "Giá trị gõ vào" chiếm 2 tầng.
- `app.css` mục T1091: tầng tiêu đề thứ ba dính đầu khung cuộn, vạch dọc đậm sau mỗi cặp Chọn, Pđ.

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- Chưa chụp màn hình lưới Chi tiết dòng, Trum xem trên bản online.

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
