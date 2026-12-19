# Cột số chỉ hiện mã, mẫu gốc số dư 4 dòng, số âm trong ngoặc (T1087, T1088, T1089)

- Ngày: 19/12/2026
- Người: Trum, agent: Claude Code điều phối 3 Antigravity
- Trạng thái cuối phiên: Xong

## Đã làm

- T1087: `LuoiThanhPhan.tsx` ô Cột số và danh sách thả xuống chỉ hiện mã cột (C01), cột hẹp 150 còn 80px.
- T1088: `mau-goc.ts` hàm b01 với TK Dư Nợ, Dư Có sinh 4 dòng cột cuối kỳ (+Dư Nợ ĐN, −Dư Có ĐN, +PS Nợ luỹ kế, −PS Có luỹ kế; TK Dư Có đảo bên) và 2 dòng cột đầu năm. TK lưỡng tính giữ 1 dòng qua b01MotDong. Tách đôi TT99 dòng 135, 320 và TT133 dòng 315 vì gộp TK lưỡng tính với TK Dư Nợ, Dư Có.
- T1089: `format.ts` money in số âm trong ngoặc (50); docSoChu, docSoVN đọc "(50)" ra -50. Sửa chỗ đọc lại chuỗi tiền ở `SoDuBanDau.tsx`, `ChiaSoDuQuy.tsx`, `mauNhapDm.ts`.

## Đã kiểm

- `npm run typecheck`: exit 0. `npm run build`: chạy xong, không lỗi.
- `python tools/kiem_tra.py --nhanh`: in "Không có lỗi.".
- B01 TT99, TT133 tháng 10/2026 trước và sau T1088: 0 dòng lệch, Tổng tài sản bằng Tổng nguồn vốn.
- Ô số trên HDDIEUCHINH: gõ -50 rời ô ra "(50)", sửa 60 ra "60".

## Dở dang, việc tiếp theo

- Không.

## Bẫy, quyết định mới

- Không.
