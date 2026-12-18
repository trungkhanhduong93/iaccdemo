# Phần mềm cũ: cách khai báo công thức báo cáo (DB TRUNGDEMO)

Nguồn: SQL Server `.\SQLEXPRESS`, DB `TRUNGDEMO`, Windows auth. Chỉ chạy SELECT, không ghi dữ liệu, không gọi proc.
Ngày soi: 13/12/2026.

## 1. Phiên bản

- `@@VERSION`: Microsoft SQL Server 2016 SP3 Express, 13.0.6404.1.
- Mức tương thích của DB là 100 (SQL 2008). Không dùng được `STRING_SPLIT`, `STRING_AGG`. Gộp chuỗi phải dùng `FOR XML PATH`.

## 2. Bảng và quan hệ

```
SYS_REPORT (314)                         SYS_RESOURCE (RES_ID, RES_VALUE)
  PK REPORT_ID                             RPT_NAME_<REPORT_ID>      = tên báo cáo
  PARENT_ID, TEMPLATE_TABLE, FILTER_LIST   RPTF_<REPORT_ID>_<FIELD>  = tiêu đề cột
  FORMULA (0/1), REPORT_GROUP              RPTFT_<REPORT_ID>_n       = chữ chân trang
   │                                       GRID_FRMFORMULA_*         = nhãn lưới khai công thức
   ├──< SYS_REPORT_CONFIG (163)   PK (REPORT_ID, CONFIG_ID)
   ├──< SYS_REPORTFIELD (26900)   PK (REPORT_ID, FIELD_ID)        cột hiển thị + công thức cột
   └──< SYS_REPORT_FORMULA (2199) PK (REPORT_ID, ID_FIELD), UNIQUE PR_KEY, FK TRAN_ID→SYS_TRAN
            │  (một dòng = một chỉ tiêu)
            └──< SYS_REPORT_FORMULA_DETAIL (5118)  PK PR_KEY, FR_KEY → FORMULA.PR_KEY (không có FK)
                     │  (một dòng chi tiết = một nguồn số cộng/trừ vào một cột)
                     └──> SYS_DATASOURCE (167)  FK DATASOURCE_ID
SYS_REPORT_GROUP (17)       nhóm báo cáo theo chế độ
REPORTFORMULAVIEW           view = FORMULA JOIN DETAIL ON PR_KEY = FR_KEY
REPORT_TEMPLATE (0 dòng)    khung dòng lúc chạy: C1..C30, GROUP_ID_1..5, APPLY_ALL_ROWS, IS_SUMMARY, APPLY_ALL_COLUMN_SAME
REPORT_DATA (0 dòng)        bảng đệm kết quả: REPORT_ID, ORGANIZATION_ID, DAY_START/END, ID_FIELD, C1..C30, cột chiều
```

Số liệu kiểm:
- 161 báo cáo có `FORMULA=1`, 153 báo cáo `FORMULA=0`. Một báo cáo bật `FORMULA=1` nhưng không có dòng nào.
- Không có dòng chi tiết mồ côi (FR_KEY nào cũng trỏ được về một chỉ tiêu).
- `PARENT_ID` của báo cáo công thức: `RPT_FINANCIALREPORT` (130, báo cáo dạng dòng), `RPT_FINANCIALREPORT2CROSSTAB` (30, báo cáo xoay cột), `RPT_BUDGET` (1).
- `SYS_REPORT` không có cột tên. Tên nằm ở `SYS_RESOURCE` khoá `RPT_NAME_<REPORT_ID>`. Có thêm bản EN, JP, KR (`SYS_RESOURCE_EN/JP/KR`).

## 3. Màn khai báo (theo SYS_RESOURCE)

Form `frmFormula`, tiêu đề "Khai công thức báo cáo". Ô "Báo cáo đích:", nút "Thêm dòng", "Xóa dòng". Lỗi chung: `ERR_MSG_WRONG_FORMULA` = "Công thức khai báo sai!".

Lưới trên (chỉ tiêu, bảng SYS_REPORT_FORMULA):

| Cột | Nhãn trên màn | Ghi chú |
|---|---|---|
| ID_FIELD | Mã chỉ tiêu | Khoá dòng, cũng là khoá sắp xếp (chuỗi) |
| ORDER_FIELD | Số TT | B01 dùng làm số thứ tự; B02 lại chứa mã thuyết minh `IV.08` |
| DESCRIPTION | Diễn giải | |
| ROW_FORMULA | Công thức dòng | Cộng trừ mã chỉ tiêu khác |
| FONT_BOLD | In đậm | |
| VISIBLE | Hiển thị | Dòng ẩn dùng làm dòng trung gian |
| POSITIVE_RESULT | Lấy kết quả > 0 | Âm thì về 0 |
| APPLY_ALL_ROWS | Áp giá trị cho tất cả dòng | Xem mục 7 |
| GROUP_FIELD, GROUP_TABLE | Field nhóm, Bảng nhóm | Bung một dòng thành nhiều dòng theo danh mục |
| LIST_ORDER | (ẩn) | Gần như luôn 0, không dùng |
| IS_SUMMARY | (không có nhãn) | Chưa rõ nghĩa |
| TRAN_ID | Mã ctừ | Luôn `FORMULA` |

Lưới dưới (chi tiết, bảng SYS_REPORT_FORMULA_DETAIL):

| Cột | Nhãn |
|---|---|
| COLUMN_NO | Cột số (ghi vào C1..C30) |
| DATASOURCE_ID | Nguồn số liệu |
| OPERATOR | Phép tính (`+`/`-`) |
| ACCOUNT_ID | Tài khoản (danh sách cách dấu phẩy) |
| ACCOUNT_ID_CONTRA + NOT_ACCOUNT_ID_CONTRA | Tk đ/ứng + Pđ (phủ định) |
| FIX_VALUE | Giá trị gõ vào |
| BUDGET_ID | Kế hoạch |
| SQLSTRING | Câu SQL sinh sẵn, không hiện trên lưới |

Bộ lọc chiều, mỗi cái có cờ `NOT_` (Pđ = phủ định): VAT_TAX_ID (Loại thuế), PR_DETAIL_ID / PR_DETAIL_CLASS_ID (Đối tượng / Nhóm), EXPENSE_ID / EXPENSE_CLASS_ID (Mục cphí / Nhóm), JOB_ID / JOB_CLASS_ID (Công việc / Nhóm), FA_CLASS_ID (Loại tài sản), FA_SOURCE_ID (Nguồn vốn), FA_OPERATION_ID (Lý do tăng giảm), ITEM_ID / ITEM_CLASS_ID / ITEM_CLASS1_ID, WAREHOUSE_ID / WAREHOUSE_CLASS_ID, ORGANIZATION_ID (Đơn vị), PRICE_LEVEL_ID, TRAN_ID (Ctừ), PRODUCT_ID (Sp), ITEM_PRODUCT_CLASS(1)_ID, BANK_ID, EXTRA_ID_1/2 (Loại đối tượng khách, Khoản mục doanh thu), EXTRA_CLASS_ID_1/2, ORGANIZATION_ID_DELIVERY.

Tần suất dùng trong 5118 dòng chi tiết:
- Tk đối ứng: 1200 dòng (652 dòng là phủ định).
- Công việc 227, Đơn vị 226, Mục chi phí 222, Mã chứng từ 142, Nhóm mục chi phí 138, Nhóm hàng 1: 126, Loại TSCĐ 109, Lý do tăng giảm TSCĐ 80.
- Giá trị gõ vào: 2. Không có tài khoản: 238. Các cờ phủ định khác: 22.

## 4. Từ vựng công thức

### 4.1 Nguồn số liệu (SYS_DATASOURCE, 167 mã)

Mã dùng nhiều nhất (số dòng chi tiết):

| Mã | Nghĩa | Dùng |
|---|---|---|
| KT0002 / KT0001 | Số dư Có / Nợ đầu năm | 819 / 811 |
| KT0102 / KT0101 | Phát sinh Có / Nợ kỳ này | 669 / 622 |
| KT0005 / KT0006 | PS Nợ / Có đến cuối kỳ (lũy kế từ đầu năm) | 404 / 404 |
| KT0104 / KT0103 | PS Có / Nợ kỳ trước | 241 / 229 |
| KT0003 / KT0004 | PS Nợ / Có đến đầu kỳ | |
| KT2003 / KT2004 | PS Nợ / Có năm trước | |
| KT2001 / KT2002 | Số dư đầu năm trước | |
| KT0901 / KT0902 | Dư Nợ / Có công nợ cuối kỳ, bù trừ theo từng đối tượng | |
| KT0903..KT0908 | Dư công nợ theo đối tượng: đầu năm, đầu kỳ, đầu kỳ trước | |
| TSCD01..TSCD14 | Nguyên giá, khấu hao, tăng, giảm TSCĐ | SQL rỗng |
| VT0000..VT3002 | Kho: SL và tiền nhập, xuất, mua, bán; kỳ này, đầu kỳ, cuối kỳ, kỳ trước, năm trước; VT3001/3002 tỷ lệ thu hồi, hao hụt | |
| VAT001..VAT008 | Thuế GTGT theo VAT_TRANSACTION_VIEW | |
| KH1001..KH4001 | Kế hoạch, ngân sách (BUDGET_VIEW) | |
| SL0001.. | Số dư theo số lượng | |
| KT3000..KT3009 | Chi phí dở dang, phân bổ | |
| 000000 | Giá trị gõ vào (FIX_VALUE) | |

Nhiều mã đã khai báo nhưng không ai dùng: theo quý, lũy kế năm, cùng kỳ năm trước, nhóm SL.

View nguồn: `BALANCE_VIEW` (số dư đầu, UNION DEB/CRD từ BALANCE và BALANCE_DETAIL), `LEDGER_VIEW`, `BUDGET_VIEW`, `VAT_TRANSACTION_VIEW`, `WAREHOUSE_VIEW` (ISSUE_RECEIVE N/X), `WAREHOUSE_BALANCE_VIEW`, `PURCHASE_VIEW`, `SALE_VIEW`, `CA_RATIO_VIEW`. Ở cả hai view chính, AMOUNT bên Có là số dương. `LEDGER_VIEW` có dữ liệu từ 01/01/2018 tới 24/05/2026, 3 ORGANIZATION_ID.

### 4.2 Dấu và câu SQL sinh sẵn

- `OPERATOR='-'` luôn đi với SQL `sum(0-AMOUNT)`: 2077 dòng.
- `OPERATOR='+'` đi với `sum(AMOUNT)` (2856 dòng) hoặc SQL rỗng (185 dòng).
- Dấu đã nằm sẵn trong SQLSTRING. Bộ máy chỉ việc cộng hết kết quả các dòng chi tiết cùng (chỉ tiêu, cột).
- Tài khoản ghi theo hai kiểu: `ACCOUNT_ID IN (...)` đã bung sẵn tài khoản con lúc lưu (2397 dòng), và `ACCOUNT_ID LIKE 'xxx%'` (2297 dòng).
- Lọc đối ứng: `and ( ACCOUNT_ID_CONTRA IN (...))`, phủ định thì `and not (...)`.
- SQLSTRING không chứa điều kiện ngày. Ngày được ghép lúc chạy, theo loại nguồn (đầu năm, kỳ này, đến cuối kỳ...).
- Nguồn TSCD có SQLSTRING rỗng: phần mềm tự tính trong code.
- Nguồn `000000` dùng `select sum(fix_value) ... from Dm_Report_Formula_Detail`, tên bảng cũ, không còn trong DB.

### 4.3 Công thức dòng (ROW_FORMULA)

- Chỉ gồm mã chỉ tiêu nối bằng `+`, `-`. Đúng một chỗ dùng `*` và `/`: `RPT_DTHUW` dòng `03` = `02*05/01`.
- Mã chỉ tiêu có thể chứa dấu chấm và chữ: `155.1`, `3139A`, `338.1`.
- Không có mã tham chiếu hỏng, không có vòng lặp. Lồng sâu tối đa 6 tầng (B01 dòng 270, 440). Bộ máy phải tính đệ quy hoặc theo thứ tự phụ thuộc.
- 8 dòng có cả ROW_FORMULA lẫn dòng chi tiết, không rõ cái nào thắng. Ví dụ `RPT_BCDKT_QD15` dòng `314`, `RPT_BCKQKD_QUANG` dòng `023` (`02-021-022`), `RPT_TKVAT` dòng `23`.
- 559 dòng không có cả hai: dòng tiêu đề hoặc dòng trống.

### 4.4 Công thức cột (SYS_REPORTFIELD.FORMULA)

- 273 công thức trên 98 báo cáo. Cú pháp là `DataColumn.Expression` của .NET.
- Hàm: IIF (274 lần), SUBSTRING (84), CONVERT (3, vd `CONVERT(QTY_IN,'System.Int32')`), LEN, SUM, AVG.
- Toán tử: `+ - * /`, `= <> > >= <`, `AND OR NOT LIKE`.
- Tham chiếu: ID_FIELD, C1..C30, EXTRA_1..5, các cột nguồn.
- Ví dụ: `IIF(C8<>0,C1*100/C8,0)` (tỷ trọng), `IIF(C23<>0,C21/C23,0)`.
- Có chỗ viết IIF lồng dài theo từng ID_FIELD để tính tỷ số riêng cho từng dòng: RPT_BCTONG, RPT_LNH04, RPTKQKD_CUS1, RPT_TRUNG2.

SYS_REPORTFIELD còn giữ: FIELD_TYPE (STRING, NUMBER, PERCENT, DATE), VISIBLE, DECIMAL_DIGIT, FIELD_WIDTH, FIELD_ORDER, IS_SUM, PART, SHOW_IN_GROUP, HIDE_DETAIL. Tiêu đề cột không nằm ở đây mà ở `SYS_RESOURCE`, khoá `RPTF_<REPORT_ID>_<FIELD_ID>`.

## 5. Ma trận dòng × cột

Mỗi báo cáo là một lưới: dòng = chỉ tiêu (ID_FIELD), cột = C1..C30.

Giá trị một ô (dòng r, cột c) tính như sau:
1. Dòng r có chi tiết: cộng kết quả mọi dòng chi tiết có `COLUMN_NO = c`. Mỗi dòng chi tiết = chạy SQLSTRING + điều kiện ngày theo nguồn.
2. Dòng r có ROW_FORMULA: lấy giá trị cột c của các dòng được nhắc tới, cộng trừ theo công thức.
3. `POSITIVE_RESULT=1`: âm thì về 0.
4. Sau khi xong mọi dòng: tính công thức cột (C9 từ C1, C8...) trên từng dòng.
5. `FIELD_ORDER`, `VISIBLE` quyết định thứ tự và việc hiện cột.

Một công thức dòng dùng chung cho mọi cột. Mỗi cột có nguồn chi tiết riêng (C1 kỳ này, C2 kỳ trước, C3 kế hoạch...).

Báo cáo xoay cột (`PARENT_ID = RPT_FINANCIALREPORT2CROSSTAB`) dùng `SYS_REPORT_CONFIG.CROSS_TAB_TABLE_NAME` (MONTH, DAY, WEEK, DM_JOB, DM_ORGANIZATION) để bung cột theo tháng, ngày, tuần, công việc hoặc đơn vị.

## 6. Ví dụ từng dòng

### 6.1 B01 Bảng cân đối kế toán TT200 (`RPT_BCDKT_TT200`)

164 chỉ tiêu, 800 dòng chi tiết, 2 cột. Tiêu đề: C1 "Số cuối năm", C2 "Số đầu năm".

| Cột | Tài sản (dấu dương) | Nghĩa |
|---|---|---|
| C1 | KT0001 +, KT0002 −, KT0005 +, KT0006 − | Dư đầu năm + PS đến cuối kỳ = dư cuối kỳ |
| C2 | KT0001 +, KT0002 −, KT0003 +, KT0004 − | Dư đầu năm + PS đến đầu kỳ = dư đầu kỳ |

- Nguồn vốn đảo dấu. Dòng 411, 421: KT0002 +, KT0001 −, KT0006 +, KT0005 −.
- Dòng 131 dùng KT0901 trên 1311. Dòng 311 dùng KT0902 trên 3311, 3313. Đây là dư công nợ bù trừ theo từng khách, nhà cung cấp, nên không bị bù chéo giữa hai bên.
- Dòng 153 = `15301+...+15310`, dòng 313 = `3131+...+3139A`. Các dòng con (33311...3339) bị ẩn, bật `POSITIVE_RESULT=1`, dấu ngược nhau. Cách này tách thuế nộp thừa (lên tài sản) khỏi thuế phải nộp (lên nợ phải trả).
- Công thức tổng: `100=110+120+130+140+150`, `270=100+200`, `440=300+400`, `338=338.1+338.2-338.3+338.4`.
- Dòng 112 có tài khoản giữ chỗ `XXX`.
- SYS_REPORT: PARENT_ID `RPT_FINANCIALREPORT`, TEMPLATE_TABLE `Rpt_Template1 ` (có dấu cách cuối), mẫu in `RPT_BCDKT_QT48` dùng chung với QĐ48, FILTER_LIST `DM_JOB_CLASS,DM_JOB`, loại tiền TTE_HT, VND.

### 6.2 B02 Kết quả kinh doanh TT200 (`RPT_BCKQKD_TT200`)

17 chỉ tiêu, 45 dòng chi tiết. Nguồn theo cột: C1 = KT0101/0102 (11+11 dòng), C2 = KT0103/0104 (11+11), C3 = KH1001 (1 dòng). Tiêu đề: C1 "Năm nay", C2 "Năm trước", C4 "Kế hoạch". C3 bị ẩn.

- Dòng 01 doanh thu: KT0102 + trên 511, KT0101 − trên 511, cả hai loại đối ứng (911, 521). Nghĩa là PS Có thuần, bỏ bút kết chuyển.
- Dòng 02 giảm trừ: KT0101 + trên 521, KT0102 − trên 521, loại đối ứng 511.
- Dòng 11 giá vốn: KT0101 + trên 632, KT0102 − trên 632, loại đối ứng 911.
- Dòng 51 thuế TNDN: KT0101 trên 8211 với đối ứng 911 (lấy đúng bút kết chuyển, không phủ định).
- Công thức: `10=01-02`, `20=10-11`, `30=20+21-22-24-25`, `40=31-32`, `50=30+40`, `60=50-51-52`.
- ORDER_FIELD chứa mã thuyết minh (`IV.08`...) hoặc rỗng.

### 6.3 B03 Lưu chuyển tiền tệ trực tiếp TT200 (`RPT_BLCTT_TT200`)

30 chỉ tiêu. Tiêu đề: C1 "Năm trước", C2 "Năm nay". FIELD_ORDER đặt C2 (3) trước C1 (4).

- Chi tiết là KT0103/KT0104 (C1) và KT0101/KT0102 (C2) trên 111, 112, 113, lọc theo danh sách đối ứng.
  - Dòng 01 thu bán hàng: đối ứng 121, 131, 511...
  - Dòng 02 chi nhà cung cấp: đối ứng 331, 15x...
  - Dòng 03 chi lương: đối ứng 334.
- Dòng 60 tiền đầu kỳ. Dòng 61 ảnh hưởng tỷ giá: KT2003/2004 với đối ứng 413.

### 6.4 B03 gián tiếp (`RPT_BCLTT_GT200`)

- Dòng 20 = `50-30-40`, còn dòng 50 tính thẳng từ tài khoản tiền. Báo cáo luôn khớp vì dòng 20 được tính ngược, không phản ánh lỗi khai báo.
- Dòng 09 dùng KT0907/KT0905 cho biến động phải thu.
- Dòng 06 "Chi phí lãi vay" để trống tài khoản, chỉ lọc đối ứng 911.

## 7. Cờ đặc biệt

- **APPLY_ALL_ROWS**: giá trị của dòng được rải vào cột đó cho mọi dòng, để công thức cột tính tỷ trọng. Đây là suy luận có bằng chứng, chưa thấy code. Ví dụ `RPT_BCLL`: dòng 02 "Tổng doanh thu" bật cờ, ẩn, ghi vào C8. Sau đó C9 = `IIF(C8<>0,C1*100/C8,0)`.
- **GROUP_FIELD / GROUP_TABLE**: bung một chỉ tiêu thành nhiều dòng theo danh mục. Cặp hay gặp: EXPENSE_ID/DM_EXPENSE (25), ITEM_CLASS1_ID/DM_ITEM_CLASS1 (12), JOB_ID/DM_JOB, PR_DETAIL_ID/DM_PR_DETAIL, PRODUCT_ID/DM_PRODUCT.
- **SYS_REPORT_CONFIG**: GROUP_FIELD (vd `EXPENSE_ID,EXPENSE_NAME`), CROSS_TAB_TABLE_NAME, TRAN_ID_TRANSFER, INTERVAL_n_START/END (khoảng tuổi nợ 0-45, 46-90...), TRAN_ID_SALE_LIST...
- Tổ hợp cờ (APPLY_ALL_ROWS, IS_SUMMARY, POSITIVE_RESULT, VISIBLE): (0,1,0,1) 1127; (0,0,0,1) 677; (0,1,0,0) 149; (0,1,1,0) 80; (1,1,0,0) 70; còn lại ít.

## 8. Bộ máy tính

- Trong DB không có proc hay function nào đọc các bảng công thức. Chỉ có view `REPORTFORMULAVIEW`.
- Bộ máy nằm ở phần mềm client .NET. Bằng chứng: công thức cột viết theo cú pháp `DataColumn.Expression` (IIF, `CONVERT(x,'System.Int32')`).
- Quy trình suy ra:
  1. Lưu công thức: client sinh SQLSTRING, bung tài khoản con thành danh sách `IN`.
  2. Chạy báo cáo: với mỗi dòng chi tiết, ghép điều kiện ngày theo DATASOURCE_ID rồi chạy SQLSTRING.
  3. Cộng theo (chỉ tiêu, cột), tính ROW_FORMULA, cắt âm, rải APPLY_ALL_ROWS.
  4. Đổ vào DataTable, tính công thức cột, in theo mẫu.
- Biến hệ thống liên quan (SYS_SYSTEMVAR): `CLOSING_ENTRY_TRAN_ID=KC` (mã chứng từ kết chuyển), `REPORT_METHOD=NKC` (hình thức Nhật ký chung), `TRAN_ID_EXCLUDE_RPT_WAREHOUSE_BALANCE=XCK`. Không có biến chế độ kế toán.

## 9. Lưu theo công ty, bản gốc và bản sửa, chế độ

- Bảng công thức không có cột công ty hay người dùng. ORGANIZATION_ID ở bảng chi tiết chỉ là bộ lọc. Mọi đơn vị trong DB dùng chung một bộ công thức.
- `REPORT_DATA` có ORGANIZATION_ID, nhưng đó là bảng đệm kết quả, đang rỗng.
- `USER_ID` ở SYS_REPORT_CONFIG, SYS_DATASOURCE luôn là `ADMIN`.
- Không tách bản gốc của hệ thống với bản người dùng sửa. Sửa là ghi đè thẳng. Không có phiên bản, không có lịch sử sửa.
- Chế độ kế toán chỉ thể hiện qua bản báo cáo riêng và hậu tố tên: `_QD15`, `_QD48`, `_TT200`. TT133 chỉ có nhóm thuyết minh (nhóm 17).
- SYS_REPORT_GROUP: 10 "Tổng hợp 15", 11 "Thuyết minh 15", 12 "Tổng hợp", 13 "Thuyết minh", 17 "Thuyết minh 133", 99 "Khác".
- Có nhiều báo cáo tự làm, báo cáo thử lẫn trong cùng bảng: RPT_TRUNG*, RPT_TRAINING, TEST_DONGIA.

## 10. Điểm yếu

1. SQL sinh sẵn đã bung tài khoản con. Thêm tài khoản con mới thì báo cáo bỏ sót tới khi có người mở công thức và lưu lại.
2. Dấu lưu hai lần: ở OPERATOR và trong SQLSTRING. Hai chỗ lệch nhau thì không ai biết.
3. Trong SQLSTRING còn tên bảng cũ `Dm_Report_Formula_Detail` (nguồn 000000).
4. Tỷ số theo từng dòng phải viết IIF lồng dài, gắn cứng ID_FIELD. Đổi mã chỉ tiêu là hỏng.
5. LIST_ORDER bỏ không. Thứ tự dòng dựa vào chuỗi ID_FIELD, nên mã `155.1`, `3139A` dễ xếp sai.
6. Không tách theo công ty, theo chế độ, không có phiên bản, không ghi ai sửa. Chỉ ADMIN.
7. "Giá trị gõ vào" cố định trong công thức, không theo kỳ.
8. Dòng có cả công thức lẫn chi tiết (8 dòng): kết quả phụ thuộc thứ tự xử lý trong code.
9. Tài khoản giữ chỗ `XXX` vẫn nằm trong báo cáo chính thức (B01 dòng 112).
10. Lưới chi tiết rất rộng: khoảng 25 bộ lọc chiều, mỗi cái thêm một cờ phủ định.
11. B03 gián tiếp tính ngược dòng 20 để luôn khớp, che lỗi khai báo.
12. B02: cột "Kế hoạch" hiện ra là C4, nhưng nguồn KH1001 ghi vào C3 (đang ẩn), C4 không có chi tiết hay công thức. Cột kế hoạch nhiều khả năng luôn trống.
13. DB không kiểm vòng lặp, mã chỉ tiêu hỏng. Mọi kiểm nằm ở client, chỉ có một thông báo chung "Công thức khai báo sai!".
14. Bộ máy nằm trong client. Muốn dựng lại trên web phải viết lại toàn bộ phần ghép ngày, tính dòng, tính cột.

## 11. Câu hỏi còn mở

1. "Kỳ trước" (KT0103/0104) là kỳ liền trước cùng độ dài, hay cùng kỳ năm trước? Tiêu đề B02/B03 ghi "Năm trước".
   - Trả lời (TRUNGDEMO): Là kỳ liền trước. `SYS_DATASOURCE` tách riêng `KT0103/KT0104` ("PS Nợ/Có kỳ trước") với `KT0113/KT0114` ("PS nợ/có kỳ này năm trước") và `KT2003/KT2004` ("Phát sinh nợ/có năm trước"). Ngoài ra dòng `60` của B03 (`RPT_BLCTT_TT200`, `RPT_BCLTT_GT200`) lấy `C1 = KT0001-KT0002+KT0003-KT0004-KT0103+KT0104` (số dư đầu kỳ này trừ phát sinh kỳ trước để lùi về đầu kỳ trước), và dòng `09` B03GT lấy `KT0907-KT0905` (`Dư đầu kỳ trước - Dư đầu kỳ này`). Tiêu đề B02/B03 ghi "Năm trước" vì giả định kỳ chạy là cả năm.
2. IS_SUMMARY nghĩa là gì? 1127 dòng bật cờ này.
   - Trả lời (TRUNGDEMO, một phần): Trong 2199 dòng `SYS_REPORT_FORMULA`, có 1468 dòng `IS_SUMMARY=1` và 731 dòng `IS_SUMMARY=0`. Cờ này không đồng nghĩa dòng tổng: ở `RPT_BCDKT_TT200` chỉ 18 dòng trống có `0`, toàn bộ 146 dòng còn lại (cả tổng và chi tiết) đều `1`; ở `RPT_BCLTT_GT200` nửa trên đến dòng `201` là `1`, từ dòng `300` trở xuống (gồm cả dòng tổng `40`, `70`) đều `0`. Cách chia khối dữ liệu trong code client chưa thấy trong DB.
3. Dòng có cả ROW_FORMULA và chi tiết: cộng cả hai, hay một bên thắng?
4. PART, SHOW_IN_GROUP, HIDE_DETAIL ở SYS_REPORTFIELD dùng thế nào?
   - Trả lời (TRUNGDEMO): Trong 26900 dòng `SYS_REPORTFIELD`, `PART > 1` (từ 2 đến 4) chỉ gặp ở 4 báo cáo không dùng công thức (`RPT_BKNMDAY`, `RPT_DTGVTN3`, `RPT_NKTT`, `RPT_SALEKIT2CROSSTAB`). `SHOW_IN_GROUP=1` (260 dòng) và `HIDE_DETAIL=1` (73 dòng) cũng chỉ bật ở báo cáo nhật ký, tài sản (`RPT_ACCOUNTJOURNAL`, `RPT_ASSETJOURNAL`, `RPT_ASSETBYMONTH`); cả 4 báo cáo `B01/B02/B03TT/B03GT` đều đặt `PART=1, SHOW_IN_GROUP=0, HIDE_DETAIL=0`.
5. Thứ tự tính trong client: chi tiết trước hay công thức trước, APPLY_ALL_ROWS chạy lúc nào?
6. SQLSTRING được sinh lại khi nào: chỉ khi lưu công thức, hay cả khi thêm tài khoản?
   - Trả lời (TRUNGDEMO): Chỉ sinh khi lưu công thức, không tự cập nhật khi sửa `DM_ACCOUNT`. Bằng chứng: `sys.triggers` trên `DM_ACCOUNT` chỉ có trigger `ACCOUNT_DELETE`, không có trigger đụng `SYS_REPORT_FORMULA_DETAIL`; đồng thời `DM_ACCOUNT` đang có TK `1552` (con của `155`) nhưng `SQLSTRING` dòng `141` của `RPT_BCDKT_TT200` chỉ liệt kê `('155','1551','1557')` (sót `1552`), còn dòng `111` vẫn giữ `'11221'` dù `DM_ACCOUNT` không còn TK này.
7. KT0901/0902 bù trừ công nợ theo đối tượng ở mức nào: PR_DETAIL_ID hay cả tài khoản chi tiết?
   - Trả lời (TRUNGDEMO, một phần): `SQLSTRING` của `KT0901..KT0908` đều chỉ viết `select sum(AMOUNT) as tong_tien from LEDGER_VIEW where 1=1 and ( ACCOUNT_ID IN (...) )` (không có `GROUP BY`). Các dòng như `132` (`3311,3313`), `136.1`/`319.1` (`1385,1388,3388`) và `09`/`11` B03GT (`131,331`) gộp nhiều TK trong một dòng chi tiết. Client tự thêm phần nhóm theo `PR_DETAIL_ID` trên tập TK đã chọn; việc có tách thêm theo `ACCOUNT_ID` không thấy từ DB.
8. Nguồn TSCD01..14 (SQL rỗng) lấy số từ bảng nào, tính thế nào?
   - Trả lời (TRUNGDEMO, phần bảng nguồn): DB có bộ bảng/view tài sản `ASSET`, `ASSET_DETAIL`, `ASSET_DEP`, `ASSET_VIEW` (chứa đủ `FA_CLASS_ID`, `FA_SOURCE_ID`, `FA_OPERATION_ID`, `VALUE_PREVIOUS`, `VALUE_INCREASE`, `VALUE_ORIG`, `DEP_VALUE_PREVIOUS`, `DEP_VALUE_ACCU`, `DEP_VALUE_CURRENT`, `REMAIN_VALUE_ORIG`, `EFFECTIVE_DATE`, `END_DATE`, `ORGANIZATION_ID`). Chi tiết dùng `TSCD01..14` truyền các mã lọc `FA_CLASS_ID`, `FA_OPERATION_ID` để client truy vấn trực tiếp các bảng/view này.
9. Cột C4 "Kế hoạch" của B02 có công thức ở mẫu in hay thật sự bỏ trống?
   - Trả lời (TRUNGDEMO): Trong DB `RPT_BCKQKD_TT200`, `SYS_REPORTFIELD` để `C4` (`VISIBLE=1`, `FIELD_ORDER=5`) và `C3` (`VISIBLE=0`, `FIELD_ORDER=12`) đều có `FORMULA` rỗng, `SYS_REPORT_CONFIG` không có dòng cấu hình nào cho báo cáo này, còn dòng chi tiết `KH1001` lại ghi `COLUMN_NO = 3`. Cột `C4` không có công thức trong DB (nếu mẫu in `Rpt_Template1` không tự gán thêm thì cột này bỏ trống).
10. Khi chạy báo cáo cho một đơn vị, client tự thêm điều kiện ORGANIZATION_ID, hay lấy chung mọi đơn vị?
   - Trả lời (TRUNGDEMO): Client tự thêm lúc chạy. Trong 5118 dòng `SYS_REPORT_FORMULA_DETAIL`, chỉ 225 dòng (trùng nhóm 226 dòng có gán sẵn cột `ORGANIZATION_ID`) chứa `ORGANIZATION_ID` trong `SQLSTRING`; 4892 dòng còn lại (gồm cả 4 báo cáo B01, B02, B03TT, B03GT) không ghi `ORGANIZATION_ID` trong `SQLSTRING`, trong khi cả `LEDGER_VIEW` và `BALANCE_VIEW` đều có cột `ORGANIZATION_ID` và DB có 3 đơn vị.
