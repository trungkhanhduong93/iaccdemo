# Thiết kế: người dùng tự cấu hình công thức báo cáo (gói Pro)

Việc T1054. Trum chốt các điểm chính ngày 13/12/2026, xem `backup/spec-T1054-T1059.md` và QD134.
Ý tưởng lấy từ phần mềm kế toán cũ, phân tích ở `db-cu.md` cùng thư mục. Tài liệu này không bê cú pháp, tên bảng của bản cũ.

Người đọc: Trum duyệt hướng làm; anti làm art (T1055) và code (T1056 đến T1059); dev server đọc mục 9 khi làm thật.

## 1. Bài toán

Báo cáo tài chính hiện tính cứng trong code (`src/modules/tong-hop/BaoCaoTaiChinh.tsx`, hàm `dongCdkt`, `dongKqkd`, `LuuChuyenTien`). Muốn đổi cách lấy số một chỉ tiêu phải sửa code.

Phần mềm cũ cho người dùng khai công thức, nhưng có 6 chỗ khó dùng, mục 10 của `db-cu.md` ghi đủ:

1. Lưới khai báo có khoảng 25 cột lọc, mỗi cột thêm một cờ phủ định.
2. Mỗi cột báo cáo phải khai nguồn riêng. B01 khai 2 lần cho Số cuối năm, Số đầu năm (800 dòng chi tiết cho 164 chỉ tiêu).
3. Tài khoản con bị bung cứng lúc lưu. Thêm tài khoản con mới thì báo cáo bỏ sót số.
4. Mọi công ty dùng chung một bộ, sửa là ghi đè, không có lịch sử, không khôi phục được mẫu.
5. Tỷ trọng, tỷ số viết bằng IIF lồng dài theo từng mã chỉ tiêu.
6. Lỗi chỉ báo chung một câu "Công thức khai báo sai!".

Bản mới giữ ý tưởng lõi (dòng là chỉ tiêu, chỉ tiêu lấy số từ tài khoản theo nguồn, chỉ tiêu tổng cộng trừ chỉ tiêu khác) và sửa cả 6 chỗ trên.

## 2. Phạm vi

Có trong đợt này:
- Sửa công thức B01, B02, B03 theo TT99 và TT133. Không xoá, không đổi mã, tên, thứ tự chỉ tiêu pháp định. Được thêm dòng con chi tiết dưới một chỉ tiêu, chọn ẩn dòng con khi in nộp.
- Tạo báo cáo quản trị mới: tự khai dòng, cột kỳ, cột phép tính.
- Lưu theo công ty, lịch sử phiên bản, khôi phục mẫu, chép giữa công ty, xuất nhập file.
- Chỉ gói Pro, chỉ trên máy tính. Điện thoại vẫn ẩn Cấu hình kế toán như T1050.

Để đợt sau: thuyết minh B09, nguồn kho, TSCĐ, thuế GTGT, kế hoạch ngân sách, lọc theo cửa hàng, khoản mục chi phí, bung dòng theo danh mục (GROUP_FIELD của bản cũ), xoay cột theo đơn vị.

## 3. Ba ý thiết kế chính

### 3.1 Khai công thức một lần, cột chỉ dịch kỳ

Công thức chỉ tiêu viết theo kỳ tương đối: "Dư Nợ cuối kỳ TK 131", "Phát sinh Có trong kỳ TK 511". Mỗi cột báo cáo chỉ nói cột đó lấy kỳ nào. Cột "Số đầu năm" của B01 là cùng công thức, tính ở thời điểm đầu năm. Cột "Năm trước" của B02 là cùng công thức, tính ở cùng kỳ năm trước.

B01 TT99 vì vậy khai 1 lần thay cho 2 lần như bản cũ. Người dùng sửa một chỉ tiêu, mọi cột đổi theo.

### 3.2 Tài khoản khớp theo đầu số lúc tính

Chọn TK 131 nghĩa là mọi tài khoản bắt đầu bằng 131 (1311, 1312…). Engine khớp đầu số khi tính, không lưu danh sách bung sẵn. Thêm tài khoản con mới thì báo cáo tự có số.

Vì thế ô chọn tài khoản ở đây cho chọn cả tài khoản tổng hợp, khác luật QD119 của chứng từ. QD134 ghi ngoại lệ này.

### 3.3 Mẫu gốc cộng phần công ty sửa

Hệ thống giữ mẫu gốc theo chế độ, chỉ đọc. Công ty sửa dòng nào thì chỉ lưu dòng đó. Khi mở báo cáo, engine lấy mẫu gốc rồi đè phần công ty sửa lên. Mẫu gốc đổi (thông tư mới) thì dòng công ty chưa sửa tự theo. Dòng đã sửa giữ bản công ty, kèm nhãn "Mẫu gốc đã đổi sau khi bạn sửa" để kế toán xem lại.

## 4. Mô hình dữ liệu

Tên dưới đây dùng chung cho T1056 đến T1059 và cho server. Viết đúng từng chữ.

```ts
type MaMau = string                      // 'TT99:B01', 'TT133:B02'; báo cáo tự tạo: 'tu-tao:<id>'

interface MauBaoCao {
  ma: MaMau
  ten: string                            // 'Báo cáo tình hình tài chính'
  kyHieu?: string                        // 'B01-DN'
  loai: 'bctc' | 'tuTao'
  phienBanGoc: number                    // tăng khi hệ thống sửa mẫu gốc
  cot: CotBaoCao[]
  dong: ChiTieu[]
}

interface ChiTieu {
  id: string                             // khoá ổn định: mã chỉ tiêu với dòng pháp định, 'c-<ngẫu nhiên>' với dòng thêm
  ma?: string                            // '110'; dòng tiêu đề không có mã
  ten: string
  cap: 0 | 1 | 2 | 3                     // thụt lề
  kieu: 'tieuDe' | 'chiTiet' | 'tong' | 'nhapTay'
  thanhPhan?: ThanhPhan[]                // kieu = 'chiTiet'
  bieuThuc?: string                      // kieu = 'tong': '[110]+[120]-[130]'
  nhapTay?: Record<string, number>       // kieu = 'nhapTay': khoá là kỳ 'yyyy-mm'
  amVe0?: boolean                        // âm thì hiện 0
  dam?: boolean
  an?: boolean                           // ẩn khi xem và in
  nhom?: KhoaLoc                         // Field nhóm: tách dòng theo cột lọc này (QD143)
  phapDinh?: boolean                     // dòng của mẫu gốc; từ T1118 sửa được mã, tên, xoá được
  chaId?: string                         // dòng con thêm nằm dưới chỉ tiêu nào
  drill?: string                         // đường dẫn mở sổ chi tiết
}

interface ThanhPhan {
  id: string
  dau: 1 | -1
  nguon: Nguon
  tk: string[]                           // đầu số, vd ['131'] hoặc ['111', '112']
  doiUng?: { kieu: 'chi' | 'tru'; tk: string[] }   // chỉ lấy, hoặc trừ, bút toán đối ứng các TK này
  tungTkCon?: boolean                    // tính riêng từng TK con, chỉ cộng phần dương
}

type Nguon =
  | { loai: 'soDu'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' }
  | { loai: 'soDuDoiTuong'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' }
  | { loai: 'phatSinh'; ben: 'no' | 'co'; khoang: 'trongKy' | 'luyKe' | 'kyTruoc' | 'cungKyNamTruoc' }

interface CotBaoCao {
  id: string                             // 'C1', 'C2'…
  ten: string                            // 'Số cuối năm'
  kyHieu?: string                        // '4', '5' ở hàng ký hiệu cột
  kieu: 'ky' | 'phepTinh'
  ky?: 'kyNay' | 'kyTruoc' | 'cungKyNamTruoc' | 'dauNam' | 'luyKe' | { thang: number }
  bieuThuc?: string                      // kieu = 'phepTinh': '[C1]-[C2]', '([C1]-[C2])/[C2]', '[C1]/[C1:10]'
  dinhDang?: 'so' | 'phanTram'
}

interface BanGhiDe {                     // phần công ty sửa trên một mẫu BCTC
  maMau: MaMau
  donVi: string
  phienBanGoc: number                    // mẫu gốc lúc sửa
  sua: Record<string, Partial<ChiTieu>>  // khoá là ChiTieu.id; chỉ chứa trường công thức
  them: ChiTieu[]                        // dòng con thêm, có chaId
  suaLuc: string                         // ISO
  suaBoi: string
}

interface PhienBan {
  id: string
  maMau: MaMau
  donVi: string
  luc: string
  boi: string
  ghiChu?: string
  soDongDoi: number
  noiDung: BanGhiDe | MauBaoCao          // BCTC lưu BanGhiDe, báo cáo tự tạo lưu cả MauBaoCao
}
```

Luật dữ liệu:
- Một dòng chỉ một kiểu. Bản cũ có 8 dòng vừa có công thức tổng vừa có chi tiết, không rõ bên nào thắng. Bản mới cấm.
- Trường được đè ở dòng pháp định: `kieu`, `thanhPhan`, `bieuThuc`, `nhapTay`, `amVe0`. Mọi trường khác lấy theo mẫu gốc.
- Nhập tay lưu theo kỳ. Bản cũ để một số cố định cho mọi kỳ.

## 5. Nguồn số liệu

Người dùng chọn ba ô: Loại, Bên, Thời điểm. Thẻ chip đọc thành câu, vd "Dư Nợ cuối kỳ · 131".

| Loại | Bên | Thời điểm | Cách tính |
|---|---|---|---|
| Số dư | Nợ | Đầu năm, đầu kỳ, cuối kỳ | Tổng dư Nợ trừ dư Có của các TK khớp đầu số |
| Số dư | Có | như trên | Ngược dấu dòng trên |
| Số dư theo đối tượng | Nợ | như trên | Cộng các đối tượng đang dư Nợ, không bù với đối tượng dư Có |
| Số dư theo đối tượng | Có | như trên | Cộng các đối tượng đang dư Có |
| Phát sinh | Nợ | Trong kỳ, luỹ kế từ đầu năm, kỳ trước, cùng kỳ năm trước | Tổng phát sinh Nợ, áp lọc đối ứng nếu có |
| Phát sinh | Có | như trên | Tổng phát sinh Có |

Thêm loại dòng Nhập tay (gõ số theo kỳ) và Chỉ tiêu tổng (cộng trừ chỉ tiêu khác). Tổng cộng 14 lựa chọn nguồn như Trum chốt.

Ví dụ khai lại B01, B02 của bản cũ:
- B01 dòng 131 Phải thu khách hàng: "+ Dư Nợ theo đối tượng cuối kỳ · 131".
- B01 dòng 313 Thuế phải nộp: "+ Dư Có cuối kỳ · 333, từng TK con chỉ lấy số dương". Bản cũ cần 10 dòng ẩn để làm việc này.
- B02 dòng 01 Doanh thu: "+ Phát sinh Có trong kỳ · 511, trừ đối ứng 911, 521".
- B03 dòng 03 Chi trả người lao động: "− Phát sinh Có trong kỳ · 111, 112, chỉ đối ứng 334".

Kỳ đang xem quyết định "đầu kỳ", "cuối kỳ". Cột báo cáo dịch kỳ trước khi tính (mục 3.1):

| Cột kỳ | Từ ngày | Đến ngày |
|---|---|---|
| Kỳ này | đầu kỳ chọn | cuối kỳ chọn |
| Kỳ trước | lùi một độ dài kỳ | |
| Cùng kỳ năm trước | lùi 12 tháng | |
| Đầu năm | ngày đầu năm tài chính | ngày đầu năm tài chính (cuối kỳ = số dư mở đầu năm) |
| Luỹ kế | đầu năm tài chính | cuối kỳ chọn |
| Tháng m | ngày 1 tháng m | cuối tháng m |

## 6. Cách tính

Đầu vào: mẫu đã gộp (mục 7), kỳ đang xem, sổ cái. Đầu ra: bảng giá trị theo (dòng, cột) và bảng diễn giải từng thành phần cho ô "Vì sao ra số này".

1. Dựng đồ thị phụ thuộc từ `bieuThuc` của các dòng tổng. Sắp xếp tô pô. Gặp vòng thì dừng, trả lỗi nặng kèm chuỗi mã, vd "110 → 120 → 110".
2. Với mỗi cột kiểu `ky`: tính khung ngày theo bảng mục 5, rồi:
   1. Tính dòng chi tiết: cộng các thành phần, mỗi thành phần = dấu × giá trị nguồn trên các TK khớp đầu số.
   2. Tính dòng nhập tay: lấy số của kỳ cuối khung.
   3. Tính dòng tổng theo thứ tự tô pô.
   4. Áp `amVe0`.
3. Tính cột `phepTinh` trên từng dòng sau khi xong mọi cột kỳ. `[C1:10]` là ô cột C1 của dòng mã 10, dùng cho tỷ trọng so với doanh thu. Ý này thay cờ APPLY_ALL_ROWS và chuỗi IIF của bản cũ.
4. Chia cho 0 thì ô để trống, không báo lỗi khi xem.

Biểu thức chỉ nhận `[mã]`, `[Cn]`, `[Cn:mã]`, số, `+ - * /`, ngoặc. Engine tự viết bộ tách từ, không dùng `eval`, `new Function`.

Prototype trên iaccdemo đọc `soCai(thang)` ở `src/modules/tong-hop/so-cai.ts`:
- `mo`, `cuoi` là số dư (dương là dư Nợ), `no`, `co` là phát sinh, `bt` là bút toán `[no, co, tien, nhom]` dùng cho lọc đối ứng.
- Dữ liệu giả bắt đầu 01/08/2026, nên coi số dư mở 01/08 là số dư đầu năm. Kỳ là tháng 8, 9, 10/2026.
- Không có dữ liệu năm trước: nguồn, cột "cùng kỳ năm trước" ra trống, chip ghi "chưa có dữ liệu".
- Sổ cái giả không có đối tượng: "Số dư theo đối tượng" tạm bằng "Số dư", ghi chú trong code.
- Khoá tài khoản của sổ cái giả theo TT133 (`6421`, `821`). Mẫu TT99 khai số hiệu TT99 (`641`, `8211`). Engine đổi khoá sổ cái qua `tkTheoCheDo(khoa, cd).so` (`so-cai.ts:35`) trước khi khớp đầu số.

## 7. Lưu theo công ty

Gộp mẫu khi mở một BCTC:
1. Lấy mẫu gốc `MauBaoCao` theo `ma` = `<chế độ của đơn vị>:<B01|B02|B03>`.
2. Với mỗi `id` trong `BanGhiDe.sua`: đè các trường cho phép (mục 4).
3. Chèn `BanGhiDe.them` ngay sau dòng có `id = chaId` và các dòng con trước đó của nó.
4. Bỏ các dòng có `id` trong `BanGhiDe.xoa` (T1118).
5. `BanGhiDe.phienBanGoc` nhỏ hơn `MauBaoCao.phienBanGoc` thì đánh dấu các dòng đã sửa là "Mẫu gốc đã đổi sau khi bạn sửa".

Khôi phục một dòng là xoá khoá đó khỏi `sua`. Khôi phục cả báo cáo là xoá `BanGhiDe`. Cả hai đều tạo một `PhienBan` mới, nên khôi phục nhầm vẫn quay lại được.

Đổi chế độ kế toán (TT99 sang TT133) thì mã mẫu đổi, công ty dùng bộ sửa của chế độ mới. Bộ sửa của chế độ cũ vẫn giữ.

Báo cáo tự tạo thuộc hẳn về công ty, lưu nguyên `MauBaoCao` với `loai = 'tuTao'`.

Khoá localStorage của prototype, theo mẫu `bc-tuy-chinh:<donVi>:<mã>` ở `src/ui/bao-cao/tuyChinhBC.ts:270`:

| Khoá | Giá trị |
|---|---|
| `ct-bc:<donVi>:<maMau>` | `BanGhiDe` |
| `ct-bc-tu-tao:<donVi>` | `MauBaoCao[]` |
| `ct-bc-ls:<donVi>:<maMau>` | `PhienBan[]`, giữ 30 bản mới nhất |

Chép từ công ty khác: chọn công ty nguồn trong cùng tài khoản, chọn báo cáo, xem số dòng sẽ đổi, bấm Chép. Ghi thành một phiên bản mới.

Xuất file: JSON `{ "dinhDang": "iacc-cong-thuc-bc", "phienBan": 1, "cheDo": "TT99", "banGhiDe": [...], "tuTao": [...] }`. Nhập file khác chế độ thì từ chối, báo "File dùng chế độ TT133, công ty đang dùng TT99".

Hiệu lực: kỳ nào cũng tính theo bản mới nhất. Xem kỳ đã khoá sổ (`KHOA_SO_DEN` ở `src/data/mock.ts:11`) mà công thức sửa sau ngày khoá thì màn BCTC hiện dải vàng: "Báo cáo tính theo công thức sửa ngày 13/12/2026, khác bản lúc khoá sổ."

## 8. Giao diện

Trum duyệt art T1055 ngày 13/12/2026: https://claude.ai/artifact/GbC1CLjEwWyXpQhcaPbYDx, file gốc `backup/art-T1055/index.html` (không vào git). Art là chuẩn giao diện. Mục nào dưới đây lệch art thì làm theo art.

### 8.1 Chỗ đặt

- Hệ thống › Cấu hình kế toán › tab thứ tư "Báo cáo". Chỉ gói Pro. Người không có quyền "Thiết lập công thức báo cáo" xem được ở chế độ chỉ đọc.
- Màn BCTC (10.2.2, 10.2.3, 10.2.4) có nút "Sửa công thức" trên thanh công cụ. Rê chuột lên một dòng hiện bút chì, bấm thì mở trình sửa đúng dòng đó (`?mau=TT99:B01&dong=110`).
- Báo cáo tự tạo hiện ở Trung tâm báo cáo, nhóm "Báo cáo tự tạo".

### 8.2 Tab Báo cáo

Hai khối thẻ:
- "Báo cáo tài chính · TT99": ba thẻ B01, B02, B03. Mỗi thẻ ghi "Theo mẫu" hoặc "Đã sửa 3 dòng · 13/12/2026 · Kế toán trưởng". Bấm thẻ mở trình sửa.
- "Báo cáo tự tạo": các thẻ báo cáo của công ty và thẻ "+ Tạo báo cáo". Tạo mới cho chọn: Báo cáo trống hoặc Báo cáo mẫu, chép từ một báo cáo đang có (QD143).

Góc phải: "Chép từ công ty…", "Xuất file", "Nhập file".

### 8.3 Trình sửa kiểu Notion

Ghi chú 13/12/2026: art đã duyệt (T1055) thay mục này. Trình sửa là 2 ngăn: bảng chỉ tiêu bên trái, ngăn công thức dòng đang chọn bên phải, thêm tài khoản bằng ô gõ số. Không có cây tài khoản kéo thả. Phần dưới giữ để tra ý tưởng gốc.

Mở toàn màn, thanh trên cùng:
- Tên báo cáo, ô chọn kỳ chạy thử (mặc định kỳ đang làm việc).
- Nút "Lịch sử", "Khôi phục mẫu" (chỉ BCTC), "Lưu".

Thân là danh sách dòng chỉ tiêu, mỗi dòng gồm:
- Tay nắm ⋮⋮ để kéo đổi thứ tự hoặc kéo ngang để thụt cấp. Dòng của mẫu gốc cũng sửa được mã, tên, xoá được (T1118).
- Mã, tên. Tên dòng pháp định không sửa được.
- Công thức dạng thẻ chip: "+ Dư Nợ cuối kỳ · 131", "− Phát sinh Có trong kỳ · 111, 112 · chỉ đối ứng 334". Dòng tổng hiện "[110 Tiền] + [120 Đầu tư tài chính]".
- Số chạy thử của từng cột kỳ. Bấm số mở hộp "Vì sao ra số này": từng thành phần, từng TK, số của nó.
- Chấm xanh "Đã sửa" và menu ⋯ (Khôi phục theo mẫu, So với mẫu gốc, Thêm dòng con, Xoá dòng con).

Bấm một dòng thì mở rộng ngay tại chỗ, hiện từng thành phần thành một hàng ô chọn: Dấu, Loại, Bên, Thời điểm, Tài khoản, Đối ứng, Từng TK con. Gõ "/" ở dòng trống hiện menu: Số dư, Số dư theo đối tượng, Phát sinh, Nhập tay, Chỉ tiêu tổng, Dòng tiêu đề.

Dòng tổng có nút "Gõ công thức" để chuyển sang ô chữ `[110]+[120]-[130]`. Gõ `[` thì hiện gợi ý mã kèm tên.

Bên phải là panel Hệ thống tài khoản dạng cây, có ô tìm, mỗi TK ghi số dư cuối kỳ chạy thử. TK có số dư mà chưa nằm trong chỉ tiêu nào có chấm cam. Kéo một TK thả vào dòng thì thêm thành phần với nguồn đoán sẵn theo loại TK:

| Đầu số TK | Nguồn đoán sẵn |
|---|---|
| 1, 2 | Dư Nợ cuối kỳ |
| 3, 4 | Dư Có cuối kỳ |
| 5, 7 | Phát sinh Có trong kỳ, trừ đối ứng 911 |
| 6, 8 | Phát sinh Nợ trong kỳ, trừ đối ứng 911 |

Giữ Alt khi thả thì dấu là trừ. Thả xong chip sáng lên 1 giây và số chạy thử đổi ngay.

### 8.4 Kiểm tra khi lưu

Bấm Lưu thì kiểm. Có lỗi nặng thì không lưu. Hộp kết quả liệt kê lỗi, bấm từng lỗi nhảy tới dòng.

Lỗi nặng:
- Biểu thức nhắc mã không có trong báo cáo: "Dòng 270 nhắc mã 105, báo cáo không có mã này."
- Tham chiếu vòng: "Vòng tính: 110 → 120 → 110."
- Biểu thức sai cú pháp: "Dòng 440: thiếu dấu đóng ngoặc."
- Mã trùng ở hai dòng.
- Dòng chi tiết có thành phần chưa chọn tài khoản.

Cảnh báo, vẫn cho lưu:
- TK có số dư cuối kỳ chạy thử nhưng chưa nằm trong chỉ tiêu nào của B01.
- B01 kỳ chạy thử có Tổng tài sản khác Tổng nguồn vốn, ghi số lệch.
- Một TK cùng nguồn nằm ở hai dòng chi tiết cùng cộng vào một dòng tổng (dễ cộng trùng).
- Tài khoản không có trong hệ thống tài khoản của công ty.

### 8.5 Lịch sử

Ngăn kéo bên phải: mỗi bản ghi giờ, người sửa, số dòng đổi, ghi chú. Bấm một bản thì xem khác biệt từng dòng (cũ gạch, mới xanh). Nút "Khôi phục bản này" tạo một bản mới bằng nội dung bản đó.

### 8.6 Báo cáo tự tạo

Dùng cùng trình sửa với BCTC. Cột của báo cáo khai ở hộp "Cấu hình cột" (mục 8.7), mở từ nút "Cấu hình cột" hoặc bấm tiêu đề một cột trên bảng.

### 8.7 Cấu hình cột

Mọi báo cáo dùng chung một hộp, cả BCTC mẫu (B01, B02, B03) lẫn báo cáo tự tạo. Hộp rộng, chia hai khung.

Khung trái là danh sách cột, hai nhóm:
- Cột mặc định của phần mềm, mã cố định: KN Kỳ này, KT Kỳ trước, DN Đầu năm, LK Luỹ kế từ đầu năm, CK Cùng kỳ năm trước. Mỗi cột một công tắc Hiện.
- Cột tính, mã tự sinh C01 đến C99, tối đa 99 cột. Chỉ hiện cột đã có, bấm "+ Thêm cột tính" mới sinh cột mới với mã trống nhỏ nhất.
- Mỗi nhóm có nút "Ẩn cột tắt" hoặc "Hiện N cột tắt". Cột đang chọn luôn hiện.
- Mỗi dòng ghi mã, tên, công thức đọc bằng mã hoặc câu lỗi màu đỏ.

Khung phải sửa cột đang chọn:
- Cột mặc định: mô tả lấy số kỳ nào, công tắc Hiện. Cột tính dùng được mã cột mặc định kể cả khi nó đang ẩn.
- Cột tính: tên, nút thùng rác, ô công thức `C01 = …`, dòng "Đọc là" kèm số thử trên dòng đầu có số.
- Dựng công thức bằng cách bấm chip: cột mặc định, cột tính khác, phép tính `+ − × ÷ ( ) ;`, so sánh `= <> > < >= <=`, hàm. Gõ tay vẫn được, gõ chữ thì gợi ý mã cột.
- Hàm: IF(điều kiện; đúng; sai), AND, OR, ABS, ROUND(số; chữ số lẻ), MIN, MAX. So sánh trả 1 hoặc 0. Chia cho 0 ra 0, không cần hàm bắt lỗi. Nút "Xem bảng hàm" mở bảng cách viết, ý nghĩa, ví dụ.
- Hiện số dạng: Số tiền hoặc Tỷ lệ %.
- Dòng tổng: công tắc "Cộng dồn (Sum) các dòng con". Bật thì dòng tổng bằng tổng số của cột ở các dòng con. Tắt thì dòng tổng tính lại công thức trên số tổng. Cột Tỷ lệ % mà bật cộng dồn là lỗi. Cột tính mới bật sẵn, cột % tắt sẵn.

Luật:
- Báo cáo hiện cột mặc định trước, cột tính sau, theo thứ tự ở khung trái.
- Xoá cột đang được công thức khác dùng thì chặn, báo cột nào đang dùng.
- Cột dùng một cột đang lỗi thì báo "Cột C01 đang lỗi, sửa cột đó trước".
- Bấm Áp dụng mà còn cột đang hiện có lỗi thì không đóng hộp, nhảy tới cột lỗi. Huỷ trả lại như lúc mở.
- Bấm nền hoặc Esc không đóng hộp.

## 9. Ghi chú cho dev server

iaccdemo không làm phần này. Khi làm thật, tách thành việc riêng.

Bảng (Postgres):

| Bảng | Cột chính | Ghi chú |
|---|---|---|
| `rpt_mau_goc` | `ma`, `che_do`, `phien_ban`, `noi_dung jsonb`, `hieu_luc_tu` | Toàn hệ thống, chỉ đội sản phẩm sửa |
| `rpt_ban_ghi_de` | `cong_ty_id`, `ma_mau`, `phien_ban_goc`, `noi_dung jsonb`, `sua_boi`, `sua_luc`, `version` | Khoá chính (`cong_ty_id`, `ma_mau`) |
| `rpt_tu_tao` | `id`, `cong_ty_id`, `ten`, `noi_dung jsonb`, `version` | |
| `rpt_phien_ban` | `id`, `cong_ty_id`, `ma_mau`, `noi_dung jsonb`, `boi`, `luc`, `ghi_chu`, `so_dong_doi` | Chỉ thêm, không sửa |
| `rpt_anh_khoa_so` | `cong_ty_id`, `ma_mau`, `ky`, `gia_tri jsonb`, `phien_ban_id` | Chụp số BCTC lúc khoá sổ để so |

API:
- `GET /bao-cao/mau?cheDo=TT99` trả danh sách mẫu kèm trạng thái đã sửa.
- `GET /bao-cao/mau/{ma}` trả mẫu đã gộp (mục 7).
- `PUT /bao-cao/mau/{ma}` lưu bản ghi đè, gửi kèm `version`. Lệch `version` trả 409 để hai người sửa cùng lúc không đè nhau.
- `POST /bao-cao/mau/{ma}/kiem` trả lỗi nặng và cảnh báo theo mục 8.4. Server kiểm lại khi PUT, không tin kết quả kiểm ở trình duyệt.
- `POST /bao-cao/mau/{ma}/tinh` nhận `{ ky, cot? }`, trả giá trị và diễn giải. Trình sửa gọi khi chạy thử.
- `GET /bao-cao/mau/{ma}/phien-ban`, `POST .../phien-ban/{id}/khoi-phuc`.
- `POST /bao-cao/chep` nhận `{ tuCongTy, maMau[] }`. Kiểm người gọi có quyền ở cả hai công ty.
- `GET /bao-cao/xuat`, `POST /bao-cao/nhap`.

Engine phía server:
- Gom số một lần cho mỗi (nguồn, khung ngày): một câu `GROUP BY tai_khoan` trên sổ cái, thêm `tai_khoan_doi_ung` khi có lọc đối ứng, thêm `doi_tuong` khi có nguồn theo đối tượng. Không chạy một câu SQL cho mỗi thành phần như bản cũ.
- Khớp đầu số trong bộ nhớ trên kết quả đã gom.
- Cache theo (công ty, mẫu, kỳ, mốc dữ liệu sổ cái). Ghi sổ, bỏ ghi sổ thì xoá cache của kỳ đó.
- Biểu thức là dữ liệu. Tách từ theo danh sách cho phép ở mục 6, không ghép chuỗi vào SQL.
- Khoá sổ: chụp giá trị BCTC vào `rpt_anh_khoa_so` để màn BCTC so được với bản đang tính.
- Quyền "Thiết lập công thức báo cáo" kiểm ở mọi API ghi. API đọc và tính chỉ cần quyền xem báo cáo.

## 10. Cách nghiệm thu từng việc

| Việc | Nghiệm thu |
|---|---|
| T1056 | Script so số: tháng 8, 9, 10, mẫu gốc TT99 và TT133, mọi mã chỉ tiêu B01, B02 ra đúng bằng `dongCdkt`, `dongKqkd` hiện tại, in "Khớp 100%". Mã nào không dựng lại được từ sổ cái thì liệt kê, không sửa số cho khớp. Ca vòng 110 → 120 → 110 trả lỗi nặng. |
| T1057 | Kéo TK 131 vào dòng 130, số chạy thử đổi đúng; lưu công thức vòng, hộp lỗi hiện "Vòng tính"; Khôi phục theo mẫu làm mất chấm "Đã sửa"; ảnh màn khớp art đã duyệt. |
| T1058 | Gói Pro bỏ TK 1121 khỏi dòng 110 B01, màn 10.2.2 kỳ tháng 9 dòng 110 giảm đúng số dư 1121; khôi phục thì về số cũ; gói Plus không thấy tab Báo cáo. |
| T1059 | Tạo "Chi phí theo tháng" 2 dòng, cột Kỳ này, Kỳ trước, % chênh lệch; Trung tâm báo cáo có nhóm "Báo cáo tự tạo" chứa nó, cột % bằng (C1 − C2) / C2. |

Mọi việc code chạy `npm run typecheck`, `npm run build`, `python tools/kiem_tra.py --nhanh` in "Không có lỗi.".

## 11. Câu hỏi còn mở cho kế toán trưởng

Không chặn prototype, cần trả lời trước khi làm thật:
1. Mẫu gốc B01, B02, B03 TT99 khai đủ chỉ tiêu theo văn bản gốc. Prototype chỉ có các chỉ tiêu đang hiện trong `dongCdkt`, `dongKqkd`.
2. B03 gián tiếp có làm không. Bản cũ tính ngược dòng 20 để báo cáo luôn khớp, che lỗi khai báo.
3. "Số dư theo đối tượng" gom theo đối tượng hay theo đối tượng cộng tài khoản chi tiết.
