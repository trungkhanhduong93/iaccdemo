# Bảng chi tiết phiếu giữ đủ 3 dòng trên màn thấp (T1185)

- Ngày: 28/12/2026
- Người: dinhlanphuongipacc, agent: Claude Code
- Trạng thái cuối phiên: Xong

## Đã làm

- `src/styles/app.css`, mục T1185 cuối file: thẻ `.ct-than-card` cao tối thiểu 290px, 324px khi tiêu đề có 2 hàng, 248px khi phiếu có 1, 2 dòng. Vùng `.fsf-b` cho cuộn dọc.
- Áp dụng cho mọi form dùng `.ct-co-dinh`: chứng từ chung, Bán hàng POS, Xuất định lượng, Bảng giá, Thẻ tài sản.

## Đã kiểm

- `npm run typecheck`, build: không lỗi. Đã chạy `kiem_tra.py --nhanh` trên bản build.
- Đo ở cửa sổ 1366x610, gói Pro: Bán nội bộ từ 102px lên 204px, Hoá đơn bán hàng từ 142px lên 206px, đủ 3 dòng ở tab Chứng từ và Hạch toán.
- Đo ở cửa sổ 1536x864: 9 màn, không màn nào có thêm thanh cuộn phiếu.
- Chưa xuất lại báo cáo Excel hệ thống: `tools/xuat_bao_cao_he_thong.py` cần thư mục `Present`, máy này không có.

## Dở dang, việc tiếp theo

Không.

## Bẫy, quyết định mới

- Không.
