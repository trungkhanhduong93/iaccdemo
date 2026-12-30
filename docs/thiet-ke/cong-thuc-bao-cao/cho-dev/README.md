# Công cụ khai công thức báo cáo: tài liệu cho dev accdev

Người đọc: dev làm accdev. Đọc xong thì dựng được bảng dữ liệu, bộ tính và màn khai công thức, rồi tự kiểm bằng 18 ca có số trong `vi-du/`.

Bản mẫu bấm thử: https://iaccdemo.pages.dev, chọn gói Pro, vào Hệ thống > Cấu hình kế toán > Công thức báo cáo.

## Làm gì trước

1. Đọc mục 1 (quyền) và mục 3 (dữ liệu cần có ở sổ cái).
2. Chạy `python tinh_mau.py` trong `vi-du/`. Máy cần Python 3.9 trở lên, không cần cài thêm gì.
3. Đọc mục 16: những gì accdev đã có, còn thiếu, xem ngày 24/12/2026.
4. Làm đợt 0 ở mục 13: sinh bút toán và sổ cái ở máy chủ, đủ cột ở mục 3.
5. Viết bộ tính ở máy chủ, chạy đủ 18 ca. Xong mới nối giao diện.

| Trong gói | Nội dung |
|---|---|
| `README.md` | File này |
| `vi-du/so-cai.json` | Số dư đầu năm 2026 và 36 bút toán quý 1/2026 |
| `vi-du/ca-test.json` | 18 ca: công thức vào, số phải ra |
| `vi-du/tinh_mau.py` | Bộ tính tham chiếu bằng Python, đọc để biết cách tính |
| `mau-goc/*.json` | 12 mẫu gốc: 6 báo cáo TT99, 6 báo cáo TT133 |
| `man-hinh/*.png` | 5 màn chụp từ bản mẫu |
| `tham-khao/db-cu.md` | Phần mềm iPOS cũ lưu công thức ở bảng nào, mã nguồn nào |
| `tham-khao/so-lech-trungdemo.md` | So công thức iPOS cũ với mẫu gốc |
| `tham-khao/ma-nguon/` | Mã TypeScript của bản mẫu, chỉ để tra |

Gói ngày 30/12/2026 thay gói 26/12/2026. Đã nạp mẫu cũ vào accdev thì nạp lại cả 12 file trong `mau-goc/`.

- B01, B03 trực tiếp, B03 gián tiếp của TT99 và TT133 lên `phienBanGoc` 3. B02 và B09 của hai chế độ lên bản 2. F01 giữ bản 1, riêng TT99 bớt dòng theo bộ tài khoản mới.
- Bộ tài khoản TT99 lấy theo Phụ lục II Thông tư 99/2025/TT-BTC.
- B01: dư Nợ vào tài sản, dư Có vào nguồn vốn, không bù trừ giữa các tài khoản. Mã 411 chỉ lấy 4111, nên sổ cái phải ghi vốn góp ở 4111. Hao mòn ghi ở 2141, không ghi ở 214.
- B03 có lọc theo lý do nghiệp vụ (cột `ld`). Sáu mã đang dùng ở mục 3.
- B01 của TT99 có 4 ô kế toán tự gõ, tả ở mục 3.
- `vi-du/so-cai.json`: vốn góp chuyển từ 411 sang 4111. Kết quả 18 ca giữ nguyên.

Tài liệu và mã của bản mẫu khác nhau ở đâu thì theo tài liệu này. Các chỗ khác đã biết nằm ở mục 15.

## 1. Ai dùng, quyền

Người dùng là kỹ thuật IACC. Họ khai công thức cho từng công ty khách. Khách không được vào mục này.

| Việc | Kỹ thuật IACC | Mọi tài khoản của khách |
|---|---|---|
| Thấy mục Công thức báo cáo | Có | Không |
| Sửa, tạo, chép, khôi phục công thức | Có | Không |
| Xem, in, xuất báo cáo đã khai | Có | Có, theo quyền xem báo cáo |

Máy chủ phải chặn, không chỉ ẩn menu:

- Mọi API ở mục 4.4 trừ hai API dành cho khách đều kiểm quyền kỹ thuật IACC. Thiếu quyền thì trả 403.
- Quyền này gắn với tài khoản nội bộ IACC. Màn phân quyền của khách không liệt kê nó, nên quản trị phía khách không cấp được cho ai.
- API trả báo cáo cho khách chỉ trả tên dòng, mã số và số. Không trả tài khoản, bộ lọc, biểu thức.
- Mỗi lần kỹ thuật lưu công thức, ghi nhật ký: ai, công ty nào, báo cáo nào, lúc nào.

## 2. Màn hình

| Ảnh | Màn | Việc làm ở đó |
|---|---|---|
| `1-danh-sach.png` | Danh sách báo cáo | Chọn báo cáo để sửa, tạo báo cáo mới |
| `2-trinh-sua.png` | Trình sửa công thức | Khai dòng và nguồn số liệu |
| `3-cau-hinh-cot.png` | Cấu hình cột | Khai cột số C01, C02 và cột phép tính |
| `4-xem-truoc.png` | Xem trước báo cáo | Chọn kỳ, xem số tính từ bản đang sửa, chưa cần lưu |
| `5-lich-su.png` | Lịch sử | Xem từng lần sửa, hoàn tác |

Trình sửa có hai bảng.

Bảng trên là danh sách chỉ tiêu. Mỗi dòng có mã, tên, kiểu dòng, công thức dòng, một ô Khai báo cho mỗi cột số, Field nhóm, Bảng nhóm, và ba ô tích In đậm, Lấy số >= 0, Ẩn.

Bấm Khai báo ở một ô thì bảng dưới hiện nguồn số liệu của đúng ô đó, tức một dòng với một cột. Mỗi dòng ở bảng dưới là một thành phần: cộng hoặc trừ, nguồn, tài khoản, tài khoản đối ứng, các cột lọc. Ô `Pđ` đứng cạnh mỗi cột lọc nghĩa là phủ định, tức loại trừ các mã đã chọn.

Ví dụ trong ảnh 2, chỉ tiêu 02 "Các khoản giảm trừ doanh thu", cột C01:

| Phép tính | Nguồn | Tài khoản | Đối ứng | Pđ |
|---|---|---|---|---|
| + | PS Nợ trong kỳ | 521 | 911, 511 | có |
| - | PS Có trong kỳ | 521 | 911, 511 | có |
| + | PS Nợ trong kỳ | 511 | 911, 521 | có |

## 3. Dữ liệu cần có ở sổ cái

Đây là phần quyết định làm được hay không. Bộ tính cần mỗi bút toán có đủ một tài khoản Nợ, một tài khoản Có, một số tiền.

| Cột | Bắt buộc từ đợt | Ghi chú |
|---|---|---|
| Công ty | 1 | Mọi câu truy vấn phải lọc cột này |
| Ngày hạch toán | 1 | Tính kỳ theo ngày này, không theo ngày lập phiếu |
| Tài khoản Nợ, tài khoản Có | 1 | Tài khoản chi tiết |
| Số tiền quy ra đồng | 1 | Số nguyên hoặc decimal, không dùng float |
| Đối tượng | 1 | Để bù trừ công nợ 131, 331 theo từng khách, từng nhà cung cấp |
| Trạng thái ghi sổ | 1 | Chỉ tính bút toán đã ghi sổ |
| Các mã lọc ở mục 7 | 2 | Có mã nào thì mở cột lọc đó |

Số dư đầu năm cần cùng các cột: tài khoản, đối tượng, dư Nợ, dư Có. Tài khoản 131, 331 phải nhập đầu kỳ theo từng đối tượng.

Hai chỗ phải kiểm trên accdev:

1. **Tài khoản đối ứng.** Chứng từ một Nợ nhiều Có phải tách thành từng cặp Nợ, Có. Nếu sổ cái chỉ lưu từng vế riêng, B02 và B03 không tính được. Trong mẫu gốc, 34/34 thành phần của B02 TT133 và 46/46 của B02 TT99 có khai đối ứng.
2. **Mã lọc trên bút toán.** Mã nằm ở chứng từ mà không sang sổ cái thì phải chép sang lúc ghi sổ. Bút toán cũ cần chạy bổ sung một lần.

Số lượng cần cho 12 mẫu gốc, đếm từ file trong `mau-goc/`:

| Mẫu | Số dòng | Thành phần | Có đối ứng | Có bù trừ theo đối tượng |
|---|---|---|---|---|
| TT99 B01 | 149 | 476 | 0 | 18 |
| TT99 B02 | 21 | 46 | 46 | 0 |
| TT99 B03 trực tiếp | 30 | 72 | 70 | 0 |
| TT99 B03 gián tiếp | 41 | 132 | 98 | 0 |
| TT99 B09 | 116 | 354 | 0 | 2 |
| TT99 F01 | 72 | 426 | 0 | 52 |
| TT133 B01 | 70 | 300 | 0 | 14 |
| TT133 B02 | 16 | 34 | 34 | 0 |
| TT133 B03 trực tiếp | 27 | 64 | 62 | 0 |
| TT133 B03 gián tiếp | 38 | 128 | 94 | 0 |
| TT133 B09 | 108 | 328 | 2 | 2 |
| TT133 F01 | 50 | 294 | 0 | 32 |

Bốn mẫu B03 lọc theo lý do nghiệp vụ (cột `ld` ở mục 7). Tám mẫu còn lại không lọc cột nào. Đợt 1 cần mã lý do trên bút toán tiền, chưa cần mã công việc, mục chi phí.

| Mã lý do | Tên | B03 dùng để |
|---|---|---|
| `THU09` | Thu tiền từ thanh lý tài sản cố định | Đưa khoản thu vào mã 22, bỏ khỏi mã 01 và 06 |
| `CHI05` | Chi phí đầu tư mở rộng | Đưa khoản chi 331 vào mã 21, bỏ khỏi mã 02 |
| `CHI17` | Mua sắm tài sản cố định | Đưa khoản chi 331 vào mã 21, bỏ khỏi mã 02 |
| `CHI38` | Thanh lý tài sản cố định | Trừ khoản chi 811 ở mã 22, bỏ khỏi mã 07 |
| `CHI39` | Chi trả cổ tức, lợi nhuận | TT133: đưa khoản chi 3388 vào mã 35, bỏ khỏi mã 07 |
| `CHI40` | Trả trước tiền thuê đất một lần | TT99: đưa khoản chi 242 vào mã 21, bỏ khỏi mã 02 |

Tài khoản đối ứng chưa có dòng trên B03 thì thu vào mã 06, chi vào mã 07. Báo cáo liệt kê các tài khoản đó kèm số tiền. Công ty tự thêm một tài khoản vào dòng khác của B03 thì thêm nó vào danh sách trừ của mã 06, 07, không thì số bị cộng hai lần.

B01 của TT99 có 4 ô kế toán tự gõ, vì sổ cái không cho biết thời hạn còn lại:

| Ô gõ | Tài khoản | Chuyển từ mã | Sang mã |
|---|---|---|---|
| Vay phải trả trong 12 tháng tới | 341, dư Có | 339 | 321 |
| Phần dài hạn của súc vật nuôi | 2152 | 151 | 236 |
| Phần dài hạn của cây trồng | 2153 | 152 | 237 |
| Phần dài hạn của dự phòng tài sản sinh học | 2295 | 153 | 238 |

- Lưu số gõ theo đơn vị, cửa hàng, kỳ. Không ghi vào mẫu công thức.
- Số gõ không được lớn hơn số dư tài khoản. Số dư sau đó giảm xuống dưới số đã gõ thì báo trên báo cáo.
- Kỳ đã khoá sổ thì khoá ô. Cột đầu năm lấy số đã gõ ở tháng 12 năm trước.
- 341 dư Nợ thì báo khi lập báo cáo.

## 4. Lưu công thức

### 4.1. Cấu trúc một báo cáo

```json
{
  "ma": "TT99:B02",
  "ten": "Báo cáo kết quả hoạt động kinh doanh",
  "loai": "bctc",
  "phienBanGoc": 2,
  "cot": [
    {"id": "C01", "ma": "C01", "ten": "Năm nay", "kieu": "dong", "dinhDang": "so", "hien": true}
  ],
  "dong": [
    {
      "id": "01", "ma": "01", "ten": "1. Doanh thu bán hàng và cung cấp dịch vụ",
      "cap": 0, "kieu": "chiTiet",
      "thanhPhan": [
        {
          "id": "01-1", "cot": "C01", "dau": 1,
          "nguon": {"loai": "phatSinh", "ben": "co", "khoang": "trongKy"},
          "tk": ["511"],
          "doiUng": {"kieu": "tru", "tk": ["911", "521"]},
          "loc": {"dv": {"ma": ["CH1"], "pd": false}}
        }
      ]
    },
    {"id": "10", "ma": "10", "ten": "3. Doanh thu thuần", "cap": 0, "kieu": "tong", "bieuThuc": "[01]-[02]"}
  ]
}
```

Báo cáo:

| Trường | Nghĩa |
|---|---|
| `loai` | `bctc`: sửa trên mẫu gốc. `tuTao`: kỹ thuật tự dựng |
| `phienBanGoc` | Số bản của mẫu gốc lúc sửa |

Cột:

| Trường | Nghĩa |
|---|---|
| `kieu` | `dong`: cột số, mỗi dòng khai nguồn riêng. `phepTinh`: tính từ cột khác |
| `bieuThuc` | Chỉ cột `phepTinh`, vd `[C01]-[C02]` |
| `dinhDang` | `so` hoặc `phanTram` |
| `hien` | `false` thì vẫn tính, không in |
| `congDon` | Chỉ cột `phepTinh`, xem bước 5 ở mục 8 |

Dòng:

| Trường | Nghĩa |
|---|---|
| `kieu` | `chiTiet` lấy từ sổ cái; `tong` theo công thức dòng; `nhapTay` gõ số; `tieuDe` chỉ có chữ |
| `thanhPhan` | Các nguồn số liệu, mỗi nguồn ghi rõ thuộc cột nào |
| `nhapTay` | Số gõ, lưu theo cột rồi theo tháng cuối kỳ: `{"C01": {"2026-02": 5000000}}` |
| `amVe0` | Ô tích Lấy số >= 0 |
| `an` | Vẫn tính, không in |
| `nhom` | Field nhóm, là khoá của một cột lọc ở mục 7 |
| `cap`, `dam`, `chaId` | Lùi đầu dòng, in đậm, dòng cha |

Thành phần:

| Trường | Nghĩa |
|---|---|
| `dau` | `1` cộng, `-1` trừ |
| `nguon` | Xem mục 6 |
| `tk` | Đầu số tài khoản, vd `["64"]` lấy cả 641, 642 |
| `doiUng` | `kieu` là `chi` (chỉ lấy) hoặc `tru` (loại trừ) |
| `loc` | Các cột lọc. `pd: true` là loại trừ |
| `giaTri` | Số gõ vào, chỉ dùng với nguồn `giaTri` |

Lưu đầu số tài khoản đúng như người dùng gõ. Không bung ra danh sách tài khoản con lúc lưu. Phần mềm cũ làm vậy nên mở thêm tài khoản con là báo cáo thiếu số.

### 4.2. Mẫu gốc và bản sửa của công ty

Mẫu gốc theo TT99, TT133 dùng chung cho mọi công ty, chỉ đọc. Công ty sửa dòng nào thì chỉ lưu dòng đó. Khi thông tư đổi, IACC cập nhật mẫu gốc một lần, công ty chưa sửa nhận bản mới ngay.

Bản sửa của công ty gồm:

| Trường | Nghĩa |
|---|---|
| `sua` | `{id dòng: các trường đã đổi}` |
| `them` | Các dòng thêm mới |
| `xoa` | Id các dòng đã xoá |
| `cot` | Cả bộ cột, chỉ có khi công ty đổi cột |
| `phienBanGoc` | Bản mẫu gốc lúc sửa |

Lúc tính, ghép theo thứ tự:

1. Chép mẫu gốc.
2. Có `cot` thì thay bộ cột.
3. Đè `sua` vào từng dòng theo id.
4. Chèn `them` ngay sau dòng cha và các dòng con đã có. Không có cha thì thêm vào cuối.
5. Bỏ các dòng trong `xoa`.

Mẫu gốc lên bản mới mà công ty đã sửa thì giữ bản sửa và báo cho kỹ thuật biết để xem lại.

Báo cáo tự tạo không có mẫu gốc, lưu nguyên cả báo cáo.

### 4.3. Bảng dữ liệu gợi ý

Tên và kiểu dữ liệu tuỳ chuẩn của accdev. Phần công thức nên để một cột JSON, vì lúc nào cũng đọc và ghi cả báo cáo.

| Bảng | Cột chính |
|---|---|
| `rpt_mau_goc` | chế độ, mã báo cáo, phiên bản, nội dung JSON |
| `rpt_ban_ghi_de` | công ty, mã báo cáo, phiên bản gốc, nội dung JSON, version, người sửa, lúc sửa |
| `rpt_tu_tao` | công ty, mã báo cáo, nội dung JSON, version, người sửa, lúc sửa |
| `rpt_phien_ban` | công ty, mã báo cáo, nội dung JSON trước khi sửa, người sửa, lúc sửa |
| `rpt_anh_khoa_so` | công ty, mã báo cáo, kỳ, công thức và số lúc khoá sổ |

### 4.4. API gợi ý

| API | Việc | Ai gọi được |
|---|---|---|
| `GET /bao-cao/mau?cheDo=TT99` | Danh sách báo cáo, có cờ đã sửa | Kỹ thuật |
| `GET /bao-cao/mau/{ma}` | Công thức đã ghép | Kỹ thuật |
| `PUT /bao-cao/mau/{ma}` | Lưu, gửi kèm `version`. Lệch thì trả 409 | Kỹ thuật |
| `POST /bao-cao/mau/{ma}/kiem` | Trả lỗi nặng và cảnh báo | Kỹ thuật |
| `POST /bao-cao/mau/{ma}/xem-truoc` | Tính bản gửi lên, không lưu | Kỹ thuật |
| `GET /bao-cao/mau/{ma}/phien-ban` | Lịch sử | Kỹ thuật |
| `POST /bao-cao/mau/{ma}/phien-ban/{id}/khoi-phuc` | Khôi phục | Kỹ thuật |
| `POST /bao-cao/chep` | Chép công thức sang công ty khác | Kỹ thuật |
| `GET /bao-cao/xuat`, `POST /bao-cao/nhap` | Xuất, nhập file JSON | Kỹ thuật |
| `GET /bao-cao/xem` | Danh sách báo cáo khách xem được | Khách, kỹ thuật |
| `POST /bao-cao/xem/{ma}/tinh` | Trả số theo kỳ, không trả công thức | Khách, kỹ thuật |

## 5. Gom sổ cái

`tinh_mau.py` duyệt từng bút toán cho dễ đọc. Máy chủ không làm vậy. B01 TT99 có 428 thành phần. Mỗi thành phần chạy một câu SQL thì phải chạy 428 câu cho một lần xem.

Cách làm:

1. Đọc công thức, liệt kê các khoảng ngày cần dùng. B02 cần hai khoảng: kỳ này, kỳ trước.
2. Mỗi khoảng chạy một câu gom theo tài khoản. Thêm cột gom khi công thức có dùng: tài khoản đối ứng, đối tượng, cột lọc.
3. Nạp kết quả vào bộ nhớ. Khớp đầu số, đối ứng, cột lọc trên bảng đã gom này.
4. Tính theo mục 8.

Phát sinh, có đối ứng:

```sql
SELECT tk_no, tk_co, SUM(so_tien) AS tien
FROM so_cai
WHERE cong_ty = :cong_ty AND da_ghi_so = 1
  AND ngay_hach_toan >= :tu AND ngay_hach_toan <= :den
GROUP BY tk_no, tk_co;
```

Số dư theo đối tượng, tính hết ngày `:chot`:

```sql
SELECT tk, doi_tuong, SUM(tien) AS du
FROM (
  SELECT tk, doi_tuong, du_no - du_co AS tien
  FROM so_du_dau WHERE cong_ty = :cong_ty AND nam = :nam
  UNION ALL
  SELECT tk_no, doi_tuong, so_tien FROM so_cai
  WHERE cong_ty = :cong_ty AND da_ghi_so = 1
    AND ngay_hach_toan >= :dau_nam AND ngay_hach_toan <= :chot
  UNION ALL
  SELECT tk_co, doi_tuong, -so_tien FROM so_cai
  WHERE cong_ty = :cong_ty AND da_ghi_so = 1
    AND ngay_hach_toan >= :dau_nam AND ngay_hach_toan <= :chot
) x
GROUP BY tk, doi_tuong;
```

Cần nhớ:

- Truyền tham số, không ghép chuỗi mã tài khoản hay mã lọc vào câu SQL.
- Tên cột gom lấy từ danh sách cố định ở mục 7, không lấy từ dữ liệu người dùng gửi lên.
- Chỉ mục gợi ý: (công ty, ngày hạch toán), kèm sẵn tài khoản Nợ, tài khoản Có, số tiền.
- Kỳ vắt qua đầu năm thì số dư phải lấy đầu năm của năm chứa ngày chốt.
- Lưu tạm kết quả theo (công ty, mã báo cáo, version công thức, kỳ, bộ lọc, mốc ghi sổ mới nhất). Có bút toán mới ghi hoặc bỏ ghi thì bỏ kết quả tạm.
- Đã khoá sổ thì đọc từ `rpt_anh_khoa_so`, không tính lại.

## 6. Từ điển nguồn số liệu

Có 25 nguồn. Cột mã iPOS để tra công thức cũ khi chuyển dữ liệu.

Phát sinh, `loai: "phatSinh"`:

| Tên trên màn | `ben` | `khoang` | Khoảng ngày | Mã iPOS |
|---|---|---|---|---|
| PS Nợ trong kỳ | `no` | `trongKy` | Từ ngày đến ngày của báo cáo | KT0101 |
| PS Có trong kỳ | `co` | `trongKy` | Như trên | KT0102 |
| PS Nợ đến cuối kỳ | `no` | `luyKe` | Đầu năm tài chính đến cuối kỳ | KT0005 |
| PS Có đến cuối kỳ | `co` | `luyKe` | Như trên | KT0006 |
| PS Nợ kỳ trước | `no` | `kyTruoc` | Kỳ liền trước, cùng độ dài | KT0103 |
| PS Có kỳ trước | `co` | `kyTruoc` | Như trên | KT0104 |
| PS Nợ cùng kỳ năm trước | `no` | `cungKyNamTruoc` | Lùi 12 tháng | KT0113 |
| PS Có cùng kỳ năm trước | `co` | `cungKyNamTruoc` | Như trên | KT0114 |

Số dư, `loai: "soDu"`. Mỗi mốc có hai nguồn, dư Nợ và dư Có:

| Tên trên màn | `moc` | Tính hết ngày | Mã iPOS |
|---|---|---|---|
| Dư đầu năm | `dauNam` | Ngày trước đầu năm tài chính | KT0001 Nợ, KT0002 Có |
| Dư đầu kỳ | `dauKy` | Ngày trước ngày bắt đầu kỳ | Ghép: đầu năm với KT0003, KT0004 |
| Dư cuối kỳ | `cuoiKy` | Ngày cuối kỳ | Ghép: đầu năm với KT0005, KT0006 |
| Dư đầu kỳ trước | `dauKyTruoc` | Ngày trước ngày bắt đầu kỳ trước | Không có mã riêng |
| Dư cuối kỳ trước | `cuoiKyTruoc` | Ngày trước ngày bắt đầu kỳ này | Bằng dư đầu kỳ |

Số dư theo đối tượng, `loai: "soDuDoiTuong"`, có ba mốc `dauNam`, `dauKy`, `cuoiKy`, mỗi mốc hai bên Nợ, Có. iPOS dùng KT0901, KT0902 cho cuối kỳ và nhóm mã từ KT0903 cho các mốc khác, xem `tham-khao/db-cu.md`.

Nguồn còn lại là Giá trị gõ vào, `loai: "giaTri"`, mã iPOS 000000.

Ví dụ ngày với kỳ báo cáo 01/03/2026 đến 31/03/2026, năm tài chính bắt đầu 01/01:

| Khoá | Ngày |
|---|---|
| `luyKe` | 01/01/2026 đến 31/03/2026 |
| `kyTruoc` | 01/02/2026 đến 28/02/2026 |
| `cungKyNamTruoc` | 01/03/2025 đến 31/03/2025 |
| `dauKy`, `cuoiKyTruoc` | hết 28/02/2026 |
| `dauKyTruoc` | hết 31/01/2026 |

Kỳ tròn tháng thì lùi theo số tháng. Kỳ lẻ ngày thì lùi đúng số ngày: 10/03 đến 19/03 có kỳ trước là 28/02 đến 09/03.

## 7. Cột lọc

Có 21 cột. Khoá ghi trong `loc` và `nhom`.

| Khoá | Cột | Khoá | Cột |
|---|---|---|---|
| `ctu` | Loại chứng từ | `sp` | Sản phẩm |
| `dt` | Đối tượng | `kho` | Kho |
| `ndt` | Nhóm đối tượng | `quy` | Quỹ |
| `ldt` | Loại đối tượng khách | `nh` | Tài khoản ngân hàng |
| `cv` | Công việc | `nt` | Ngoại tệ |
| `ncv` | Nhóm công việc | `kmdt` | Khoản mục doanh thu |
| `mcp` | Mục chi phí | `thue` | Loại thuế |
| `nmcp` | Nhóm mục chi phí | `lts` | Loại tài sản |
| `dv` | Đơn vị, cửa hàng | `nv` | Nguồn vốn |
| `hh` | Hàng hoá | `ld` | Lý do nghiệp vụ |
| `nhh` | Nhóm hàng | | |

Thứ tự làm nên theo mức dùng thật. Trong 5.118 dòng chi tiết của DB iPOS cũ: Công việc 227 dòng, Đơn vị 226, Mục chi phí 222, Loại chứng từ 142, Nhóm mục chi phí 138. Tài khoản đối ứng có 1.200 dòng.

Luật lọc:

- Nhiều cột cùng khai thì bút toán phải khớp tất cả.
- Nhiều mã trong một cột thì khớp một mã là đủ.
- Tích phủ định thì loại các mã đã chọn. Bút toán không có mã ở cột đó vẫn được tính.
- Các cột nhóm (`ndt`, `ncv`, `nmcp`, `nhh`) lấy từ danh mục lúc tính, không cần lưu ở sổ cái.
- Lọc số dư theo cột nào thì số dư đầu năm cũng phải có mã ở cột đó. Không có thì số dư chỉ gồm phát sinh trong năm.

## 8. Cách tính, theo đúng thứ tự

**Bước 1. Dòng Nguồn số liệu, từng cột số.** Cộng các thành phần của ô đó, nhân với `dau`.

- Phát sinh: cộng tiền các bút toán có tài khoản bên `ben` khớp đầu số, qua được đối ứng và cột lọc.
- Số dư: tính Nợ trừ Có cho từng tài khoản chi tiết. Lấy dư Nợ thì chỉ cộng tài khoản dương. Lấy dư Có thì chỉ cộng tài khoản âm, đổi dấu. Không bù giữa các tài khoản.
- Số dư theo đối tượng: như số dư, nhưng xét từng cặp (tài khoản, đối tượng).

Ví dụ ca 05. KH001 còn nợ 78 triệu, KH002 ứng trước 10 triệu, cùng tài khoản 131:

| Nguồn | Kết quả |
|---|---|
| Dư Nợ đối tượng cuối kỳ, TK 131 | 78 triệu, vào Phải thu khách hàng |
| Dư Có đối tượng cuối kỳ, TK 131 | 10 triệu, vào Người mua trả tiền trước |
| Dư Nợ cuối kỳ, TK 131 | 68 triệu, dùng cho B01 là sai |

**Bước 2. Dòng Nhập tay.** Đọc số theo cột và tháng cuối kỳ. Chưa nhập thì ô trống. Dòng tổng coi ô trống là 0.

**Bước 3. Lấy số >= 0.** Dòng có tích mà ra số âm thì đổi về 0 ngay, trước khi dòng khác dùng tới. Ca 12: dòng con âm 11 triệu về 0 nên dòng tổng ra -105, không phải -116.

**Bước 4. Dòng Công thức dòng.** Xếp thứ tự theo phụ thuộc rồi mới tính. Dòng tổng thường đứng trên các dòng con nên không tính từ trên xuống được. Tính xong thì áp Lấy số >= 0 của chính dòng đó.

**Bước 5. Cột phép tính.** Tính sau khi mọi cột số đã xong, cho từng dòng.

- Chia cho 0 thì ra 0.
- `phanTram`: máy chủ trả số đã nhân 100.
- `congDon` bật: dòng tổng cộng số của cột đó ở các dòng con theo công thức dòng. Tắt: áp công thức cột lên số của chính dòng tổng. Xem ca 11. Cột phần trăm không được bật `congDon`.

**Bước 6. Field nhóm.** Dòng có `nhom` được in thành nhiều dòng, mỗi mã một dòng.

- Tên lấy từ danh mục, thứ tự theo danh mục, ô mã số để trống.
- Phần không có mã gom vào một dòng mang tên chỉ tiêu, nằm cuối.
- Mã có mọi cột bằng 0 thì không in.
- Tổng của chỉ tiêu không đổi. Dòng khác nhắc mã chỉ tiêu vẫn lấy tổng đó.
- Với nguồn số dư, tính dư của cả tài khoản trước, rồi mới chia số cho từng mã.

**Bước 7. Trả về.** Bỏ dòng tích Ẩn và cột `hien: false`. Chỉ làm tròn lúc hiển thị, không làm tròn giữa chừng.

## 9. Công thức dòng, công thức cột

| Cách viết | Nghĩa |
|---|---|
| `[01]-[02]` | Lấy chỉ tiêu mã 01 trừ mã 02, dùng ở công thức dòng |
| `[C01]-[C02]` | Lấy cột C01 trừ C02 trên cùng dòng, dùng ở công thức cột |
| `[C01:10]` | Ô cột C01 của chỉ tiêu mã 10, dùng ở công thức cột |

Phép tính: `+ - * /`, ngoặc tròn, so sánh `= <> < > <= >=`. Hàm: `IF`, `AND`, `OR`, `ABS`, `ROUND`, `MIN`, `MAX`. Tham số cách nhau bằng dấu `;` hoặc dấu phẩy. Số thập phân dùng dấu chấm.

Ví dụ tỷ lệ từng dòng trên doanh thu thuần: cột phần trăm, công thức `[C01]/[C01:10]`.

Tự viết bộ phân tích, không đưa chuỗi vào `eval` hay vào SQL. Hàm `phan_tich` trong `tinh_mau.py` dài khoảng 75 dòng, chuyển sang ngôn ngữ khác được.

## 10. Kiểm khi lưu

Máy chủ kiểm lại, kể cả khi giao diện đã kiểm.

Lỗi nặng, không cho lưu:

| Lỗi | Câu báo |
|---|---|
| Trùng mã | Mã chỉ tiêu 110 bị trùng. |
| Nhắc mã không có | Dòng 100 nhắc mã 115, báo cáo không có mã này. |
| Vòng tính | Vòng tính: 110 → 120 → 110. |
| Sai cú pháp dòng, cột | Dòng 100: thiếu dấu đóng ngoặc |
| Cột nhắc cột không có, vòng cột | Báo tên cột và lý do |
| Thành phần ghi vào cột đã xoá | Dòng 110: thành phần ghi vào cột C03 không có trong báo cáo |
| Thành phần thiếu tài khoản | Dòng 110 có thành phần chưa chọn tài khoản. |

Cảnh báo, vẫn cho lưu:

- Dòng Nguồn số liệu chưa khai nguồn nào.
- Nguồn Giá trị gõ vào chưa nhập số.
- Tài khoản không có trong hệ thống tài khoản của công ty.
- Cùng tài khoản, cùng nguồn ở hai dòng cùng cộng vào một dòng tổng.
- B01: tài khoản còn số dư mà không chỉ tiêu nào lấy.
- B01: tổng tài sản khác tổng nguồn vốn. TT99 so mã 280 với 440, TT133 so mã 200 với 500.

## 11. Lịch sử, chép công thức

- Mỗi lần lưu, cất bản trước khi sửa. Bản mẫu giữ 30 lần gần nhất, bản thật nên giữ hết.
- Khôi phục được cả báo cáo, hoặc một dòng về mẫu gốc. Khôi phục cũng ghi thành một lần sửa.
- Hai kỹ thuật cùng sửa một báo cáo: người lưu sau nhận 409, mở lại bản mới. Không ghi đè.
- Chép sang công ty khác: chỉ cho chép khi cùng chế độ kế toán. Mã lọc không có ở công ty đích thì liệt kê ra trước khi chép.
- File xuất dạng `{"dinhDang": "iacc-cong-thuc-bc", "phienBan": 1, "cheDo": "TT99", "banGhiDe": [], "tuTao": []}`. Nhập file khác chế độ thì từ chối.

## 12. 18 ca kiểm

Kỳ và số vào nằm trong `ca-test.json`. Mỗi ca có `ky`, `mau` (công thức) hoặc `mauFile` (tên file trong `mau-goc/`), `ketQua` là số phải ra, `loi` nếu ca phải báo lỗi, `tach` nếu dòng được tách theo nhóm.

| Ca | Kiểm |
|---|---|
| 01 | Doanh thu, loại bút toán kết chuyển 911, 521 |
| 02 | Chỉ lấy theo tài khoản đối ứng, dấu trừ |
| 03 | Khớp tài khoản theo đầu số |
| 04 | Số dư không bù giữa các tài khoản |
| 05 | Công nợ bù trừ theo từng đối tượng |
| 06 | Năm mốc số dư |
| 07 | Các khoảng phát sinh |
| 08 | Cột lọc, phủ định, lọc hai cột |
| 09 | Dòng tổng nhiều tầng, đứng trước dòng con |
| 10 | Cột phép tính, phần trăm, chia cho 0 |
| 11 | Cộng dồn bật và tắt |
| 12 | Lấy số >= 0 trước khi cộng |
| 13 | Nhập tay, giá trị gõ vào |
| 14 | Field nhóm |
| 15 | Vòng tính |
| 16 | Mã thiếu, mã trùng |
| 17 | B01 TT99 tháng 1/2026: tài sản bằng nguồn vốn, 406 triệu |
| 18 | B02 TT99 tháng 2/2026: lợi nhuận 14 triệu |

`python tinh_mau.py 05` in bảng số của riêng ca 05.

Chạy lại ngày 30/12/2026: bộ tính Python đúng cả 18 ca. Ngày 24/12/2026 so với mã của bản mẫu: 14 ca ra cùng số. Bốn ca 05, 16, 17, 18 không so theo cách này, lý do ở mục 15.

## 13. Chia đợt, nghiệm thu

| Đợt | Làm | Đạt khi |
|---|---|---|
| 0 | Lưu tài khoản Nợ, Có và đối tượng khi ghi chứng từ. Sinh bút toán vào sổ cái, nhập số dư đầu năm, API bảng cân đối phát sinh | Một công ty thật, một tháng: tổng Nợ bằng tổng Có, số dư 111, 112 khớp sổ quỹ, 131, 331 khớp báo cáo công nợ |
| 1 | Bộ tính ở máy chủ, 12 mẫu gốc, khách xem được báo cáo. Chưa có màn sửa | Đúng 18 ca. Một công ty thật: B01 cân, B02, B03 khớp bản kế toán đã nộp |
| 2 | Màn khai công thức cho kỹ thuật IACC, mã lọc trên sổ cái, kiểm khi lưu, lịch sử | Kỹ thuật tự khai một báo cáo quản trị thật mà không nhờ dev |
| 3 | Chép giữa các công ty, xuất nhập file, chụp số khi khoá sổ, chuyển công thức từ iPOS cũ | Chép một bộ công thức sang công ty thứ hai, số ra đúng |

Kiểm thêm ở mọi đợt:

- Đăng nhập bằng quản trị của khách, gọi thẳng API sửa công thức: phải nhận 403.
- Công ty A gọi mã báo cáo của công ty B: phải nhận 404 hoặc 403.
- Tốc độ, mức đề xuất: B01 của công ty có 500.000 bút toán một năm trả về trong 3 giây ở lần tính đầu.

## 14. Câu hỏi cần chốt

| Câu hỏi | Ai trả lời | Đang tạm lấy |
|---|---|---|
| Công nợ bù trừ theo từng cặp (tài khoản, đối tượng), hay gộp mọi tài khoản cùng dòng của một đối tượng như iPOS cũ, vd 1385 với 3388? | Kế toán trưởng | Từng cặp |
| Cột "Năm trước" của B02, B03 khi in theo tháng: kỳ liền trước hay cùng kỳ năm trước? Mẫu gốc đang theo iPOS cũ, là kỳ liền trước | Kế toán trưởng | Kỳ liền trước |
| Khách ở gói nào được xem báo cáo tự tạo? | Trum | Gói Pro |
| Máy chủ accdev đã có bảng bút toán, sổ cái chưa? Nhìn từ giao diện thì chưa thấy API nào (mục 16) | Dev | Chưa có, phải làm đợt 0 |
| accdev có loại tài khoản nội bộ IACC tách khỏi tài khoản khách chưa? Tab hiện tại chưa phân biệt (mục 16) | Dev | Chưa biết |

Đã chốt ngày 29/12/2026 cho B03 gián tiếp TT133: mã 09 = 01 + 02, vẫn in dòng 40 và 50.

## 15. Bản mẫu khác bản thật ở đâu

| Bản mẫu iaccdemo | Bản thật phải làm |
|---|---|
| Ai ở gói Pro cũng mở xem được công thức. Sửa thì cần quyền Thiết lập công thức báo cáo, mặc định Kế toán trưởng có | Chỉ kỹ thuật IACC, theo mục 1 |
| B01, B03 trên điện thoại còn dùng mẫu rút gọn cũ, chưa có 4 ô gõ | Tính cùng mẫu với web |
| Nguồn số dư theo đối tượng chưa bù trừ theo từng đối tượng | Làm đúng ca 05, 17 |
| Tính trong trình duyệt, lưu ở trình duyệt | Tính và lưu ở máy chủ |
| Sổ cái giả, chỉ có số từ tháng 8 đến tháng 10/2026 | Sổ cái thật |
| Cảnh báo B01 lệch, trùng tài khoản chạy trên số giả | Chạy trên sổ cái thật của công ty |

Ca 16 không so bằng bộ tính của bản mẫu vì bản mẫu kiểm mã thiếu, mã trùng ở file riêng `kiem.ts`. Ca 17, 18 dùng nguyên file mẫu gốc nên chỉ chạy bằng `tinh_mau.py`.

## 16. Hiện trạng accdev ngày 24/12/2026

Cách xem: đăng nhập https://acc.iposdev.com bằng tài khoản thử, đọc mã giao diện và gọi các API chỉ đọc. Không xem được mã máy chủ và cơ sở dữ liệu. Tài khoản thử có 11 đơn vị, tất cả gói `IACC_STD`, nên chưa mở được màn nào của gói Accounting Pro trên dữ liệu thật.

| Phần | Trạng thái | Căn cứ |
|---|---|---|
| Phiếu thu chi, nhập kho, xuất kho, quỹ, công nợ | Có API, có dữ liệu | `/api/v2/service/payment/*`, `/api/v2/service/stock-in/*`, `/api/v1/service/stock-out/*` |
| Danh mục tài khoản | Có API, chỉ mở cho gói Accounting Pro | `/api/v2/catalog/account/get-list` trả lỗi 400 với gói Standard |
| Màn Công thức báo cáo | Có giao diện và bộ tính chép từ bản mẫu. Tính trong trình duyệt trên sổ cái giả, lưu ở `localStorage` | `index-BtDo1TDv.js`, `engine-D7wz2aiE.js`, không gọi API |
| Bảng cân đối, cân đối phát sinh, nhật ký chung, sổ cái tài khoản, thuyết minh | Số viết cứng trong mã | `financial-report-i8-P81I0.js` |
| Chứng từ tổng hợp, kết chuyển, khoá kỳ kế toán | Số viết cứng trong mã | `general-voucher-XScCZ5KP.js`, `period-end-Kwt28teO.js` |
| Sổ cái, nhật ký chung, lưu công thức | Không thấy API | Không có trong 347 đường API mà giao diện khai báo |

Ba việc phải sửa trước khi nối bộ tính:

1. **Tài khoản Nợ, Có nhập ở phiếu thu chi bị mất khi lưu.** Gói Pro có lưới hạch toán với `debit_account`, `credit_account` và mã đối tượng, công việc, sản phẩm, khoản mục cho từng vế. Theo mã giao diện, lưới này nằm ở biến riêng, còn hàm lưu chỉ gửi nội dung phiếu tới `/api/v2/service/payment/create`. Phiếu thu chi, nhập, xuất đọc từ tài khoản thử cũng không có trường `debit_account`. Dev mở một đơn vị Pro, lưu thử một phiếu rồi xem gói tin gửi đi để xác nhận.
2. **Phiếu nhập kho mới có `debt_account` và `vat_account`.** Phiếu chưa có tài khoản hàng tồn kho ở từng dòng hàng. Phiếu xuất kho chưa có tài khoản nào.
3. **Tab Công thức báo cáo đang mở cho mọi đơn vị gói Pro.** Giao diện chỉ kiểm gói, quyền sửa đi theo quyền cấu hình hệ thống của khách. Phải đổi theo mục 1: khách không thấy tab, máy chủ trả 403.

Bộ tính trong trình duyệt nên bỏ khi làm đợt 1. Nó mang theo chỗ chưa bù trừ công nợ theo từng đối tượng ghi ở mục 15.

Chưa đối chiếu được số nào của tài liệu này với sổ cái thật trên accdev. Cần một đơn vị doanh nghiệp gói Accounting Pro và sổ cái của đợt 0.
