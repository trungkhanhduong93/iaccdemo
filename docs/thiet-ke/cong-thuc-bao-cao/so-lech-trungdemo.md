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
