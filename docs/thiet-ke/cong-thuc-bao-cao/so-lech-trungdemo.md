# Soát lệch công thức B01, B02, B03 giữa DB TRUNGDEMO và màn mới

Tài liệu đối chiếu bốn báo cáo TT200 trong DB `TRUNGDEMO` (SQL Server 2016 SP3 Express, compatibility level 100) với mẫu gốc (`src/modules/tong-hop/cong-thuc/mau-goc.ts`) và màn công thức mới (`kieu.ts`, `cot-loc.ts`, `cot.ts`, `tinh.ts`). Chỉ ghi lệch khi màn mới không ra được cùng con số, thiếu nguồn, thiếu cột lọc, thiếu cờ, hoặc bản mẫu iPOS đang khai lỗi.

## 1. B01 Bảng cân đối kế toán (`RPT_BCDKT_TT200`)

Số dòng iPOS đã soát: 164 chỉ tiêu (gồm 18 dòng trống làm khoảng cách) và 800 dòng chi tiết, trên 2 cột hiển thị `C1` ("Số cuối năm") và `C2` ("Số đầu năm").

```sql
SELECT COUNT(*) FROM SYS_REPORT_FORMULA WHERE REPORT_ID = 'RPT_BCDKT_TT200';
-- Kết quả: 164

SELECT COUNT(*)
FROM SYS_REPORT_FORMULA_DETAIL d
JOIN SYS_REPORT_FORMULA f ON f.PR_KEY = d.FR_KEY
WHERE f.REPORT_ID = 'RPT_BCDKT_TT200';
-- Kết quả: 800
```

| Báo cáo | Mã dòng | iPOS khai gì | Màn mới khai được không | Đề xuất sửa |
|---|---|---|---|---|
| B01 | 131, 132, 136.1, 211, 212 (cột C2) | Cột C2 dùng `KT0905` (Dư nợ công nợ đầu kỳ) trên `1311`, `3311/3313`, `1385/1388/3388`, `1312`, `3312` | Không chọn được từ giao diện: `kieu.ts` có `soDuDoiTuong` mốc `dauKy`, nhưng `NGUON_LUA_CHON` trong `cot-loc.ts` chỉ có `cuoiKy` và `dauNam` | Thêm `soDuDoiTuong:no:dauKy` vào `NGUON_LUA_CHON`; rà lại cột `DN` của B01 lấy đầu năm (`dauNam`) hay đầu kỳ (`dauKy`) như iPOS |
| B01 | 311, 312, 319.1, 331, 332, 338.1, 338.2 (cột C2) | Cột C2 dùng `KT0906` (Dư có công nợ đầu kỳ). Riêng dòng `331` trong DB nhập nhầm cả `KT0902` và `KT0906` vào cùng `C1` | Không chọn được từ giao diện: `NGUON_LUA_CHON` trong `cot-loc.ts` thiếu `soDuDoiTuong:co:dauKy` | Thêm `soDuDoiTuong:co:dauKy` vào `NGUON_LUA_CHON`; bỏ lỗi nhập nhầm cột `C1` ở dòng `331` khi dựng mẫu |
| B01 | 131, 311 (mẫu `TT99:B01`: 130, 310) | Dùng `KT0901`/`KT0902` bù trừ dư nợ/có theo từng đối tượng; thêm `136.1`/`319.1` bù trừ đối tượng trên `1385, 1388, 3388` | Khai được nguồn `soDuDoiTuong`, nhưng `tinh.ts` hiện tạm tính bằng `soDu` (chưa bù trừ theo từng đối tượng) và `TT99:B01` chưa tách `1385, 1388, 3388` | Hoàn thiện tính `soDuDoiTuong` thật theo từng mã đối tượng khi lên dữ liệu thật; bổ sung dòng tách `1385, 1388, 3388` cho B01 đầy đủ |
| B01 | 153, 313 (và 20 dòng ẩn `15301..15310`, `3131..3139A`) | Tách thuế nộp thừa (`153`) và thuế phải nộp (`313`) bằng 20 dòng ẩn bật `POSITIVE_RESULT=1` cho từng TK `33311..3339` | Khai được nếu giữ 20 dòng ẩn `an: true, amVe0: true` rồi cộng bằng dòng `tong`, nhưng không gom gọn được vào một dòng vì `amVe0` nằm ở cấp `ChiTieu` chứ không ở cấp `ThanhPhan` | Thêm cờ `amVe0` (chỉ lấy dương) cho từng `ThanhPhan` nếu muốn gộp vào 1 dòng, hoặc giữ 20 dòng ẩn như iPOS khi mở rộng `TT99:B01` (mẫu hiện tại đang gộp hết `333` vào `310`) |
| B01 | 134, 317 (TK `337`); 154, 324 (TK `171`) | Lấy số dương bằng `POSITIVE_RESULT=1` cho phần Nợ (`134`, `154`) và phần Có (`317` đang ẩn, `324`) | Khai được bằng `amVe0: true` ở cấp dòng, nhưng `TT99:B01` hiện chưa có các dòng này | Bổ sung dòng cho `337` và `171` có bật `amVe0: true` khi hoàn thiện đủ bảng B01 |
| B01 | 421A, 421B (mẫu `TT99:B01`: gộp vào 421) | `421A` ở `C1` dùng `KT0001..KT0004` (dư đầu kỳ) còn `C2` bỏ trống; `421B` dùng `KT0102-KT0101` (`C1`) và `KT0104-KT0103` (`C2`) | Không khớp khi bật cột `DN` (`dauNam`): màn mới dùng chung 1 công thức cho mọi cột, nên `tinh.ts` ép nguồn `soDu` ở cột `DN` về đầu năm và `phatSinh:trongKy` trên cột `DN` không tự đổi thành kỳ trước | Giữ gộp `421` như `TT99:B01`, hoặc chỉ dùng `421a`/`421b` nếu cột so sánh hỗ trợ đầu kỳ trước và phát sinh kỳ trước riêng |
| B01 | 112, 155.1, 219, 263, 338.2, 333, 336 | Lỗi sẵn trong DB: `112` và `263` dùng TK giữ chỗ `XXX`; `155.1`, `219`, `338.2` dùng `2288X`, `2293X`, `34311XX`; `333` và `336` gõ nhầm `KT0006 - KT0003` | Khai lại được đúng trong màn mới, không nên chép nguyên xi từ DB | Thay `XXX` bằng TK đúng (như `1281, 1288` kỳ hạn không quá 3 tháng ở `112`), xoá hậu tố `X`/`XX`, sửa lại `KT0005`/`KT0004` |
| B01 | Toàn bảng (khác tên, rút gọn mẫu, ẩn dòng chuẩn) | DB có 146 dòng có nội dung theo TT200 (25 dòng chuẩn như `224..229`, `253..255`, `318`, `320..323` bị đặt `VISIBLE=0`; `255`, `337`, `340`, `342` rỗng); tiêu đề tiếng Anh. `TT99:B01` trong `mau-goc.ts` mới rút gọn 18 dòng, gộp `111+112`, `131..139`, `151..155`, `210..260`, `311..324`, `331..343`, `411..422` | Không phải lỗi khả năng khai của màn mới, chỉ là mẫu rút gọn | Khi hoàn thiện `TT99:B01`, mở rộng đủ các dòng pháp định theo TT99 và bật lại các dòng chuẩn đang bị ẩn trong DB |

## 2. B02 Báo cáo kết quả hoạt động kinh doanh (`RPT_BCKQKD_TT200`)

Số dòng iPOS đã soát: 17 chỉ tiêu và 45 dòng chi tiết, trên 3 cột được khai chi tiết (`C1` "Năm nay", `C2` "Năm trước", `C3` ẩn chứa kế hoạch) và cột `C4` ("Kế hoạch", hiển thị nhưng rỗng công thức).

```sql
SELECT COUNT(*) FROM SYS_REPORT_FORMULA WHERE REPORT_ID = 'RPT_BCKQKD_TT200';
-- Kết quả: 17

SELECT COUNT(*)
FROM SYS_REPORT_FORMULA_DETAIL d
JOIN SYS_REPORT_FORMULA f ON f.PR_KEY = d.FR_KEY
WHERE f.REPORT_ID = 'RPT_BCKQKD_TT200';
-- Kết quả: 45
```

| Báo cáo | Mã dòng | iPOS khai gì | Màn mới khai được không | Đề xuất sửa |
|---|---|---|---|---|
| B02 | 01 | Bật `GROUP_FIELD = EXTRA_ID_2`, `GROUP_TABLE = DM_EXTRA_2` để tự bung dòng `01` thành nhiều dòng con theo Khoản mục doanh thu | Không: `ChiTieu` trong `kieu.ts` chưa có cơ chế tự bung dòng động theo danh mục | Nếu cần tính năng này, thêm thuộc tính bung dòng theo `KhoaLoc` cho `ChiTieu`; nếu không, hướng dẫn người dùng tự thêm dòng con lọc cột `kmdt` |
| B02 | 01 (cột C3, C4) | Cột `C3` (đang ẩn) lấy nguồn `KH1001` ("Số kế hoạch kỳ này") trên `511`; cột `C4` ("Kế hoạch") hiện trên màn nhưng không có chi tiết hay `FORMULA` | Không: `kieu.ts` và `cot-loc.ts` chưa có nguồn kế hoạch / ngân sách và không có cột kế hoạch trong `COT_MAC_DINH` | Bỏ cột Kế hoạch trên mẫu B02 pháp định (chuẩn TT200/TT99 chỉ có kỳ này và kỳ trước), hoặc thêm loại cột kế hoạch nếu muốn giữ cho báo cáo quản trị |
| B02 | Toàn bộ 11 dòng chi tiết (cột C2) | Tiêu đề cột `C2` ghi "Năm trước", nhưng công thức lại dùng `KT0103`/`KT0104` (phát sinh kỳ liền trước) | Màn mới khai đúng hơn qua cột `KT` (`kyTruoc`) hoặc `CK` (`cungKyNamTruoc`), nhưng dữ liệu giả của `tinh.ts` hiện trả trống cho `CK` | Giữ tên cột `KT` là "Kỳ trước" như `mau-goc.ts`, hoặc dùng `CK` khi báo cáo có đủ dữ liệu năm trước |
| B02 | 01, 02 | Dòng `01` lấy `+KT0102` (không loại đối ứng) và `-KT0101` trừ đối ứng `911, 521`. Dòng `02` lấy `+KT0101 - KT0102` trên `521` loại đối ứng `511` | Khai được trên màn mới, nhưng công thức trong `TT99:B02` đang khác: `01` chỉ lấy `PS Có 511` trừ `911, 521`; `02` lấy `521` loại `911` (chưa loại `511`) cộng `PS Nợ 511` | Sửa dòng `02` trong `TT99:B02` thêm loại đối ứng `511` cho thành phần `521` để tránh dính bút toán kết chuyển cuối kỳ từ `521` sang `511` |
| B02 | 51, 52 | Dòng `51` (`8211`) và `52` (`8212`) khai `+KT0101` chỉ lấy đối ứng `911` (`CONTRA=911`) và `-KT0102` loại đối ứng `911` | Khai được, nhưng `TT99:B02` đang khai ngược lại: `+PS Nợ 8211/8212` trừ đối ứng `911` | Giữ cách của `TT99:B02` (vì chi phí thuế ghi nhận bên Nợ `821` đối ứng `3334`, chỉ loại bút toán kết chuyển `911`); cách khai chỉ đối ứng `911` của iPOS bị sai dấu nếu có phát sinh chuẩn |
| B02 | 23 (mẫu `TT99:B02`) | DB iPOS thiếu hoàn toàn dòng `23` ("Trong đó: Chi phí lãi vay"), nhảy từ `22` sang `24` | `TT99:B02` đã có dòng `23` (tạm lấy `635` trên dữ liệu giả) | Giữ dòng `23` trong `TT99:B02`; khi tách tiểu khoản thật dùng `6351` |
| B02 | 24, 25 (và tên gọi) | DB iPOS gán mã `24` cho Chi phí QLDN (`642`) và `25` cho Chi phí bán hàng (`641`), đảo ngược với chuẩn TT200/TT99 (`25` bán hàng, `26` QLDN); tên chỉ tiêu trộn tiếng Anh và tiếng Việt | Không lệch khả năng khai, chỉ là gõ nhầm mã trong DB iPOS | Giữ đúng mã `25` (`641`) và `26` (`642`) như `TT99:B02` |

## 3. B03 Lưu chuyển tiền tệ trực tiếp (`RPT_BLCTT_TT200`)

Số dòng iPOS đã soát: 30 chỉ tiêu và 50 dòng chi tiết, trên 2 cột hiển thị `C2` ("Năm nay", đặt trước) và `C1` ("Năm trước", đặt sau).

```sql
SELECT COUNT(*) FROM SYS_REPORT_FORMULA WHERE REPORT_ID = 'RPT_BLCTT_TT200';
-- Kết quả: 30

SELECT COUNT(*)
FROM SYS_REPORT_FORMULA_DETAIL d
JOIN SYS_REPORT_FORMULA f ON f.PR_KEY = d.FR_KEY
WHERE f.REPORT_ID = 'RPT_BLCTT_TT200';
-- Kết quả: 50
```

| Báo cáo | Mã dòng | iPOS khai gì | Màn mới khai được không | Đề xuất sửa |
|---|---|---|---|---|
| B03 trực tiếp | 60 (cột C1) | `C2` lấy `KT0001-KT0002+KT0003-KT0004`; `C1` ghép thêm `-KT0103+KT0104` để lùi về đầu kỳ trước ngay trong công thức chi tiết | Màn mới không tách công thức riêng cho từng cột, nhưng dùng `soDu:no:dauKy` trên `111, 112, 113` thì cột `KT` tự lấy đầu kỳ trước mà không cần trừ ngược | Khai `soDu:no:dauKy` trên `111, 112, 113` cho dòng `60`, bật thêm cột `KT` trên `COT_B03` trong `mau-goc.ts` |
| B03 trực tiếp | 61 (cột C1) | `C2` dùng `+KT0101-KT0102` (`111,112,113,128` đối ứng `413`); `C1` dùng `+KT2003-KT2004` (phát sinh năm trước) dù các dòng khác ở `C1` dùng `KT0103/KT0104` (kỳ trước) | Không có nguồn `phatSinh:namTruoc` tách khỏi khung của cột; `mau-goc.ts` cũng chưa có dòng `61` | Bổ sung dòng `61` dùng `PS Nợ/Có trong kỳ` trên `111, 112, 113, 128` chỉ đối ứng `413`, để cột `KT`/`CK` tự dịch khung thời gian nhất quán |
| B03 trực tiếp | 22, 35 (và đối ứng 02, 04, 06, 07) | Dòng `22` và `35` trong DB bị bỏ trống chi tiết (0 dòng). Dòng `02` lấy đối ứng `331, 151..158`; dòng `04` lấy `635, 335`; dòng `06` gộp nhầm nhiều TK chi phí (`621..642, 811`) còn `07` lại thiếu `133, 141, 242, 334` | Khai được hết bằng `doiUng` trong màn mới, nhưng `TT99:B03` đang thiếu phần II (`21..27`, `30`), thiếu `05`, `31..33`, `35`, `36`, `61`, thiếu cột `KT` (`hien: false`), và `02`/`04` thiếu đối ứng `15x`/`335` | Bổ sung đầy đủ các chỉ tiêu chuẩn B03 trực tiếp vào `mau-goc.ts`, bật cột `KT`, thêm `151..158` vào đối ứng dòng `02` và `335` vào đối ứng dòng `04` |
| B03 trực tiếp | Toàn bảng (tên gọi) | Tiêu đề trong DB viết bằng tiếng Anh (khác với B03 gián tiếp viết tiếng Việt) | Không ảnh hưởng số liệu | Giữ tên tiếng Việt chuẩn TT99/TT200 |

## 4. B03 Lưu chuyển tiền tệ gián tiếp (`RPT_BCLTT_GT200`)

Số dòng iPOS đã soát: 44 chỉ tiêu (gồm 3 dòng trống `200`, `300`, `610`) và 110 dòng chi tiết, trên 2 cột hiển thị `C2` ("Kỳ này", đặt trước) và `C1` ("Kỳ trước", đặt sau).

```sql
SELECT COUNT(*) FROM SYS_REPORT_FORMULA WHERE REPORT_ID = 'RPT_BCLTT_GT200';
-- Kết quả: 44

SELECT COUNT(*)
FROM SYS_REPORT_FORMULA_DETAIL d
JOIN SYS_REPORT_FORMULA f ON f.PR_KEY = d.FR_KEY
WHERE f.REPORT_ID = 'RPT_BCLTT_GT200';
-- Kết quả: 110
```

| Báo cáo | Mã dòng | iPOS khai gì | Màn mới khai được không | Đề xuất sửa |
|---|---|---|---|---|
| B03 gián tiếp | Toàn báo cáo | Bộ 44 dòng từ `01` đến `70` theo phương pháp gián tiếp | Chưa có mẫu gốc B03 gián tiếp trong `mau-goc.ts` (hiện chỉ có `TT99:B03` và `TT133:B03` trực tiếp) | Tạo thêm mẫu gốc `B03_GIANTIEP` (hoặc mục chuyển đổi) trong `mau-goc.ts` |
| B03 gián tiếp | 09, 11 | `C2` dùng `KT0901/KT0905` (dòng `09`) và `KT0902/KT0906` (dòng `11`) trên `131, 331`; `C1` dùng thêm `KT0907/KT0908` (đầu kỳ trước). Lưu ý dòng `11` cột `C1` ở DB bị đảo dấu `+KT0103-KT0104` ngược với `C2` (`+KT0102-KT0101`) | Thiếu `soDuDoiTuong:no:dauKy` và `soDuDoiTuong:co:dauKy` trong `NGUON_LUA_CHON` (`cot-loc.ts`). Khi có 2 nguồn này, màn mới dùng `soDuDoiTuong:dauKy - soDuDoiTuong:cuoiKy` thì cột `KT` tự dịch sang đầu/cuối kỳ trước mà không cần `KT0907/KT0908` | Thêm `soDuDoiTuong:no:dauKy` và `soDuDoiTuong:co:dauKy` vào `NGUON_LUA_CHON`; sửa lỗi đảo dấu ở dòng `11` khi chuyển công thức sang mẫu mới |
| B03 gián tiếp | 06 | Bỏ trống `ACCOUNT_ID`, chỉ khai `ACCOUNT_ID_CONTRA = 911` (`-KT0101+KT0102` ở `C2`, `-KT0103+KT0104` ở `C1`) | Không: `khopDauSo` trong `tinh.ts` trả về `false` khi `tk` rỗng nên luôn ra 0; bản thân iPOS cũng khai thiếu TK `635` (lọc mỗi `911` làm cộng cả lãi/lỗ kết chuyển) | Khai rõ TK `635` (hoặc `6351`) đối ứng `911` hoặc loại `911` tuỳ cách hạch toán; bắt buộc nhập `tk` trên giao diện |
| B03 gián tiếp | 22 | Lọc `111,112,113` đối ứng `711`/`811` kèm cột lọc `EXPENSE_ID = 06001` (Mục chi phí thanh lý TSCĐ) | Đã có cột `mcp` trong `cot-loc.ts`, nhưng hiện đang đặt `tinh: false` nên `tinh.ts` bỏ qua không tính (đang xử lý ở việc T1081) | Hoàn thành bật `tinh: true` cho cột lọc `mcp` trong `cot-loc.ts` và `tinh.ts` |
| B03 gián tiếp | 20, 60 | Dòng `20` tính ngược bằng `50-30-40` (dòng `50` tính thẳng từ `111,112,113`) để báo cáo luôn khớp, che lỗi khai báo ở các dòng `01..17`. Dòng `60` ở `C1` trừ ngược `-KT0103+KT0104` | Màn mới khai được công thức cộng thẳng `08+09+...+17` cho dòng `20` và `soDu:no:dauKy` cho dòng `60` | Dùng `20 = [08]+[09]+[10]+[11]+[12]+[13]+[14]+[15]+[16]+[17]` và `50 = [20]+[30]+[40]` để bắt được lỗi nếu các dòng trung gian bị lệch |

## Trả lời câu hỏi mở `db-cu.md` mục 11

Đã đối chiếu trực tiếp trên DB `TRUNGDEMO` (chi tiết từng câu đã cập nhật vào mục 11 của `docs/thiet-ke/cong-thuc-bao-cao/db-cu.md`):

1. Câu 1 (`KT0103/0104`): DB chứng minh là kỳ liền trước (khác `KT0113/0114` cùng kỳ năm trước), dựa vào tên trong `SYS_DATASOURCE` và công thức dòng `60` ở B03, dòng `09` ở B03GT.
2. Câu 2 (`IS_SUMMARY`): Không đồng nghĩa dòng tổng; trong B01 chỉ 18 dòng trống có `0`, còn trong B03GT nửa dưới báo cáo từ dòng `300` đều là `0`.
3. Câu 3 (8 dòng có cả `ROW_FORMULA` và chi tiết): Xác nhận đủ 8 dòng trong DB, nhưng không có proc/dữ liệu đệm để biết client chọn bên nào thắng.
4. Câu 4 (`PART`, `SHOW_IN_GROUP`, `HIDE_DETAIL`): `PART > 1` (2..4) chỉ có ở 4 báo cáo không dùng công thức; `SHOW_IN_GROUP` và `HIDE_DETAIL` chỉ bật ở các báo cáo nhật ký/tài sản; 4 báo cáo BCTC đều bằng `1, 0, 0`.
5. Câu 5 (thứ tự tính `APPLY_ALL_ROWS`): Không nằm trong DB (code client .NET).
6. Câu 6 (lúc nào sinh lại `SQLSTRING`): DB chứng minh chỉ sinh khi lưu công thức, không tự cập nhật theo `DM_ACCOUNT` (còn sót `1552` và giữ `11221` cũ; `sys.triggers` không có trigger đồng bộ công thức).
7. Câu 7 (`KT0901/0902` bù trừ mức nào): `SQLSTRING` chỉ là `select sum(AMOUNT) from LEDGER_VIEW ...` không có `GROUP BY`, nhóm theo `PR_DETAIL_ID` trên nhiều TK cùng dòng (như `1385,1388,3388`) do client xử lý.
8. Câu 8 (`TSCD01..14`): Lấy từ bộ bảng/view `ASSET`, `ASSET_DETAIL`, `ASSET_DEP`, `ASSET_VIEW` qua điều kiện `FA_CLASS_ID`, `FA_OPERATION_ID`, `FA_SOURCE_ID`.
9. Câu 9 (C4 "Kế hoạch" của B02): Trong DB `C4` không có `FORMULA` trong `SYS_REPORTFIELD`, không có `SYS_REPORT_CONFIG`, còn `KH1001` lại ghi nhầm vào `C3` đang ẩn.
10. Câu 10 (`ORGANIZATION_ID`): Chỉ 225/5118 dòng chi tiết có `ORGANIZATION_ID` trong `SQLSTRING`; 4892 dòng còn lại (gồm cả 4 BCTC) để client tự ghép điều kiện đơn vị lúc chạy.

## 5. Đổi sang TT99, TT133 (T1086)

Dữ liệu trích đủ ở `backup/T1086-trungdemo.json`: B01 164 chỉ tiêu, 800 dòng chi tiết; B02 17 chỉ tiêu, 45 dòng; B03 trực tiếp 30 chỉ tiêu, 50 dòng. Khớp số đếm ở mục 1 đến 3. Ba báo cáo không dùng cột lọc nào ngoài TK đối ứng.

### Nguồn KT sang Nguon

| Mã iPOS | Tên | Nguon |
|---|---|---|
| KT0101, KT0102 | PS Nợ, Có kỳ này | phatSinh no/co trongKy |
| KT0103, KT0104 | PS Nợ, Có kỳ trước | phatSinh no/co kyTruoc |
| KT2003, KT2004 | PS Nợ, Có năm trước | phatSinh no/co kyTruoc (B03 dòng 61 cột năm trước, đổi cho cùng kỳ với các dòng khác) |
| KT0001 − KT0002 + KT0003 − KT0004 | Dư đầu năm cộng PS đến đầu kỳ | soDu dauKy |
| như trên, trừ thêm KT0103, cộng KT0104 | Dư đầu kỳ trước | soDu dauKyTruoc |
| KT0901, KT0902 | Dư nợ, dư có công nợ cuối kỳ | soDuDoiTuong no/co cuoiKy |
| KT0905, KT0906 | Dư nợ, dư có công nợ đầu kỳ | soDuDoiTuong no/co dauKy (cột Số đầu năm của B01 dùng dauNam) |
| KH1001 | Kế hoạch | bỏ (cột C3, C4 không làm) |

Dấu `!` trước TK đối ứng là Pđ (doiUng kieu 'tru'), không có `!` là doiUng kieu 'chi'.

### Cột

- B01: C1 Số cuối năm → cot 'C01'; C2 Số đầu năm → 'C02'.
- B02: C1 → 'C01' Năm nay; C2 → 'C02' Năm trước (iPOS lấy kỳ trước, Trum chốt 18/12/2026 giữ như iPOS).
- B03 trực tiếp: iPOS đặt C2 "Năm nay" trước, C1 "Năm trước" sau. C2 → 'C01', C1 → 'C02'.

### B02

Mã dòng iPOS theo khuôn cũ (`24` chi phí quản lý, `25` chi phí bán hàng, thiếu lãi vay). Pha 2 dùng đúng mã chuẩn pháp lý Thông tư 99/2025 (`B02-DN`) và Thông tư 133/2016 (`B02-DNN`):

| iPOS | TT99 (`B02-DN`) | TT133 (`B02-DNN`) | Ghi chú |
|---|---|---|---|
| 01, 02, 10, 11, 20 | giữ mã | giữ mã | |
| (không có) | 21 Lãi/lỗ bán, thanh lý BĐSĐT | bỏ | `he-thong-tk.ts` không có TK riêng, để dòng không chi tiết (ra 0) |
| 21 (515) | 22 Doanh thu hoạt động tài chính | 21 | |
| 22 (635) | 23 Chi phí tài chính | 22 | |
| (không có) | 24 Trong đó: Chi phí đi vay | 23 Trong đó: Chi phí lãi vay | PS Nợ 635 đối ứng `335, 341, 111, 112` |
| 25 (641) | 25 Chi phí bán hàng | gộp vào 24 | TT133 không có TK 641 |
| 24 (642) | 26 Chi phí quản lý doanh nghiệp | 24 Chi phí quản lý kinh doanh | TT133: 642 (`6421 + 6422`) |
| `30 = 20+21-22-24-25` | `30 = 20+21+22-(23+25+26)` | `30 = 20+21-22-24` | |
| 31, 32, 40, 50, 51 | giữ mã | giữ mã | 51 lấy PS Nợ `8211` (TT133: `821`) trừ đối ứng `911` (và trừ PS Có trừ `911`); giữ chuẩn đã soát ở mục 2 |
| 52 (8212) | 52 | bỏ | TT133 không có thuế hoãn lại |
| `60 = 50-51-52` | giữ | `60 = 50-51` | |
| (không có) | 70, 71 Lãi cơ bản / suy giảm trên cổ phiếu | bỏ | dòng không chi tiết (ra 0) |

### B03 trực tiếp

Mã dòng iPOS trùng mã TT99 (`B03-DN`). Riêng TT133 (`B03-DNN`) gộp phần II còn 5 dòng (`21..25`: gộp chi tiết công cụ nợ, góp vốn thành `23, 24`, thu lãi/cổ tức là `25`). Phần III còn 5 dòng (`34` gộp trả nợ gốc vay và thuê tài chính, `35` cổ tức đã trả). TK tiền `111, 112, 113`: TT133 không có `113`, đổi thành `111, 112`.

| Dòng | Đổi | Lý do |
|---|---|---|
| 06 | Bỏ `711` khỏi đối ứng (TT133 bỏ thêm `315, 344, 347, 357, 621..627, 641, 161, 243, 244`) | Tránh đếm trùng `711` với dòng 22 |
| 07 | Bỏ `635` và tách `333` bỏ `3334` (`3331..3333, 3335..3339`) | Tránh đếm trùng `635` với dòng 04 và `3334` với dòng 05 |
| 22 | iPOS để trống. Khai PS Nợ `111, 112, 113` (TT133: `111, 112`) đối ứng `711` | Thu thanh lý TSCĐ, Trum duyệt 19/12/2026 |
| 35 | TT99: PS Có `111, 112, 113` đối ứng `3412` (Trum duyệt 19/12/2026). TT133: PS Có `111, 112` đối ứng `421` | TT133 gộp nợ thuê tài chính vào dòng 34, dòng 35 là cổ tức đã trả |
| 60 C02 | dư đầu kỳ trước (`soDu dauKyTruoc`) | iPOS trừ PS kỳ trước ngay trong công thức |
| 70 | dòng tổng `50 + 60 + 61` | giữ |

### B01

Danh sách chỉ tiêu iPOS (TT200), dấu `*` là dòng ẩn: xem `backup/T1086-trungdemo.json` khoá `RPT_BCDKT_TT200`. Đổi sang văn bản TT99/2025 (`B01-DN`) và TT133/2016 (`B01a-DNN`):

- `B01-DN` (TT99/2025) đổi mã so với TT200: `150..153` là Tài sản sinh học ngắn hạn (chưa có TK trong `he-thong-tk.ts`, để dòng không chi tiết ra 0); `160..165` là Tài sản ngắn hạn khác (`163` là Thuế và các khoản khác phải thu Nhà nước); `230..238` là Tài sản sinh học dài hạn (để dòng không chi tiết ra 0); `240` BĐSĐT; `250` Tài sản dở dang dài hạn; `260` Đầu tư tài chính dài hạn; `270` Tài sản dài hạn khác; **`280` là TỔNG CỘNG TÀI SẢN** (cập nhật kèm `kiem.ts:281` `maTs = '280'`). Bên nguồn vốn: `313` là Phải trả cổ tức, lợi nhuận (chưa có TK riêng, ra 0); **`314` là Thuế và các khoản phải nộp Nhà nước ngắn hạn**; `315..325` dịch +1; `339` Vay dài hạn (`341, 3431`); `340` Trái phiếu chuyển đổi (`3432`); **`420` là Lợi nhuận sau thuế chưa phân phối** (`420a, 420b` để không chi tiết, gộp vào `420` theo T1082).
- Thuế `333x` nộp thừa / phải nộp: TT99 tách 10 dòng ẩn `16301..16310` cộng vào `163`, và 10 dòng ẩn `31401..31410` cộng vào `314`. TT133 tách `182` thành dòng tổng (`182.0` ẩn cho TK `242` + 10 dòng ẩn `18201..18210` cho `333x` dư Nợ) và 10 dòng ẩn `3131..3139A` cộng vào `313` (đều bật `an: true, amVe0: true`).
- Lỗi sẵn trong DB sửa thành TK đúng: `112` (tương đương tiền) và `273` (TT200 `263`, thiết bị dài hạn) bỏ TK giữ chỗ `XXX` (để không chi tiết); `155.1` `2288X` → `2288` (đặt ở `274` Tài sản dài hạn khác); `219` `2293X` → `2293` (đặt ở `136`, không lặp ở `216`); `338.2` `34311XX` → `3431` (đặt ở `339`); `333`, `336` sửa mã TK gõ nhầm.
- Chuẩn hoá tiểu khoản tách ngắn/dài hạn chưa có trong `he-thong-tk.ts` và sổ cái giả (`so-cai.ts`): `1311/1312` → `131` (ở `131, 312`; `211, 332` để không chi tiết); `3311/3312/3313` → `331` (ở `132, 311`; `212, 331` để không chi tiết); `1541` → `154` (ở `141`; `251` không chi tiết); `2421` → `242` (ở `161`; `271` không chi tiết); `2141` → `214` (ở `223` TT99 và `152` TT133 để khớp số dư `214` trong `so-cai.ts`); `4111` → `411` (ở `411` để khớp số dư `411` trong `so-cai.ts`; `411a, 411b` không chi tiết); `34111/34112` → `341` (đặt ở `339` TT99 và `316` TT133); `3351` → `335` (ở `316`); `33871` → `3387` (ở `319`); `13681` → `1368` (ở `133`); `33681` → `3368` (ở `317`); `12831` → `1283` và `2441` → `244` (ở `135`); `3389` (không có trong `he-thong-tk.ts`) → bỏ khỏi `320`. Các dòng lưỡng tính vốn (`4112, 412, 413, 421`) khai cả `+Dư Có` và `-Dư Nợ` để xử lý đúng số âm.
- TT133 (`B01a-DNN`) dùng đủ các dòng pháp lý `110, 120 (121..124), 130 (131..136), 140 (141..142), 150 (151..152), 160 (161..162), 170, 180 (181..182), 200, 300 (311..320), 400 (411..417), 500`.

### Nguồn pháp lý đã tra (Pha 2)

- TT99/2025/TT-BTC (`B01-DN`): `https://cdn.thuvienphapluat.vn/uploads/tvpldatanew/phap-luat-doanh-nghiep/ngothituyetnhi/2026-12-11/Mau-B01-DN.doc` và `https://cdn.thuvienphapluat.vn/uploads/mst/images/MinhThu/b01-dn.pdf`
- TT99/2025/TT-BTC (`B02-DN`): `https://cdn.thuvienphapluat.vn/uploads/tvpldatanew/phap-luat-doanh-nghiep/ngothituyetnhi/2026-12-11/Mau-B02-DN.doc`
- TT99/2025/TT-BTC (`B03-DN`): `https://cdn.thuvienphapluat.vn/uploads/tvpldatanew/phap-luat-doanh-nghiep/ngothituyetnhi/2026-12-11/Mau-B03-DN.doc`
- Bộ Tài chính (giới thiệu TT99/2025/TT-BTC): `https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep`
- TT133/2016/TT-BTC (`B01a-DNN`): `https://helpact.misa.vn/kb/nguyen-tac-va-cach-lay-so-lieu-lap-bao-cao-tai-chinh-theo-tt133/`
- TT133/2016/TT-BTC (`B02-DNN`): `https://files.thuvienphapluat.vn/uploads/DocForms/2/8/4/9/284997/PH%E1%BB%A4%20L%E1%BB%A4C%202-B02-DNN.docx`
- TT133/2016/TT-BTC (`B03-DNN`): `https://vnlawfirm.vn/bieu-mau/mau-bao-cao-luu-chuyen-tien-te-theo-thong-tu-133/`
