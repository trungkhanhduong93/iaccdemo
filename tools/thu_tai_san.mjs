// Kiểm tra công thức khấu hao và hàm chặn biến động tài sản cố định (T1126).
import assert from 'node:assert/strict'
import {
  TAI_SAN_MAU,
  khauHaoThang,
  tinhTrang,
  soThangConLai,
  loiBienDong,
  loiTinhKhauHao,
  loiXoaKhauHao,
  lichKhauHao,
  doanSuDung,
  mucThang,
  ngayHetKh,
} from '../src/data/tai-san.ts'

function kiem(ten, ra, dung) {
  try {
    assert.deepStrictEqual(ra, dung)
  } catch (loi) {
    console.error(`SAI [${ten}]: ra=${JSON.stringify(ra)}, dung=${JSON.stringify(dung)}`)
    process.exit(1)
    throw loi
  }
}

const theoMa = (ma) => {
  const ts = TAI_SAN_MAU.find((x) => x.ma === ma)
  assert.ok(ts, `Thiếu tài sản mẫu ${ma}`)
  return ts
}

const tongHaoMonDen = (ngay) =>
  TAI_SAN_MAU.reduce((s, ts) => s + tinhTrang(ts, [], ngay).haoMon, 0)

const tongConLaiDen = (ngay) =>
  TAI_SAN_MAU.reduce((s, ts) => s + tinhTrang(ts, [], ngay).conLai, 0)

// 1. Tổng hao mòn 31/07, 31/08, 30/09/2026 và từng tài sản theo bảng 0.2
kiem('tongHaoMon 31/07/2026', tongHaoMonDen('31/07/2026'), 427_000_000)
kiem('tongHaoMon 31/08/2026', tongHaoMonDen('31/08/2026'), 458_250_000)
kiem('tongHaoMon 30/09/2026', tongHaoMonDen('30/09/2026'), 489_500_000)
kiem('tongConLai 30/09/2026', tongConLaiDen('30/09/2026'), 1_116_800_000)

const hm07 = {
  TS001: 141_750_000,
  TS002: 69_550_929,
  TS003: 89_000_004,
  TS004: 6_960_000,
  TS005: 119_739_067,
}
for (const [ma, dung] of Object.entries(hm07)) {
  kiem(`haoMon ${ma} 31/07/2026`, tinhTrang(theoMa(ma), [], '31/07/2026').haoMon, dung)
}

const hm09 = {
  TS001: 162_000_000,
  TS002: 74_578_707,
  TS003: 103_833_338,
  TS004: 14_160_000,
  TS005: 134_927_955,
}
for (const [ma, dung] of Object.entries(hm09)) {
  kiem(`haoMon ${ma} 30/09/2026`, tinhTrang(theoMa(ma), [], '30/09/2026').haoMon, dung)
}

// 2. Khấu hao tháng 10/2026 từng tài sản
const kh10 = {
  TS001: 10_125_000,
  TS002: 2_513_889,
  TS003: 7_416_667,
  TS004: 3_600_000,
  TS005: 7_594_444,
}
let tongKh10 = 0
for (const [ma, dung] of Object.entries(kh10)) {
  const tien = khauHaoThang(theoMa(ma), [], { thang: 10, nam: 2026 }).tien
  kiem(`khauHao 10/2026 ${ma}`, tien, dung)
  tongKh10 += tien
}
kiem('tongKhauHao 10/2026', tongKh10, 31_250_000)

// 3. Tài sản mới 120.000.000, 36 tháng, từ 16/10/2026
const tsMoi = {
  ma: 'TS006',
  ten: 'Máy mới',
  loai: 'MMTB',
  dvt: 'cái',
  soLuong: 1,
  ngayTang: '16/10/2026',
  ngayKh: '16/10/2026',
  nguyenGia: 120_000_000,
  soThang: 36,
  ch: 'q1',
}
kiem('tsMoi 10/2026', khauHaoThang(tsMoi, [], { thang: 10, nam: 2026 }).tien, 1_720_430)
kiem('tsMoi 11/2026', khauHaoThang(tsMoi, [], { thang: 11, nam: 2026 }).tien, 3_333_333)

// 4. Tháng cuối, tổng cả đời bằng nguyên giá, tháng sau bằng 0
const thangCuoi = [
  { ma: 'TS002', cuoi: { thang: 4, nam: 2027 }, sau: { thang: 5, nam: 2027 }, ngayCuoi: '30/04/2027', tienCuoi: 837_959 },
  { ma: 'TS003', cuoi: { thang: 7, nam: 2028 }, sau: { thang: 8, nam: 2028 }, ngayCuoi: '31/07/2028', tienCuoi: 7_416_655 },
  { ma: 'TS004', cuoi: { thang: 6, nam: 2031 }, sau: { thang: 7, nam: 2031 }, ngayCuoi: '30/06/2031', tienCuoi: 240_000 },
  { ma: 'TS005', cuoi: { thang: 4, nam: 2031 }, sau: { thang: 5, nam: 2031 }, ngayCuoi: '30/04/2031', tienCuoi: 1_772_069 },
]
for (const c of thangCuoi) {
  const ts = theoMa(c.ma)
  kiem(`thangCuoi ${c.ma}`, khauHaoThang(ts, [], c.cuoi).tien, c.tienCuoi)
  kiem(`sauThangCuoi ${c.ma}`, khauHaoThang(ts, [], c.sau).tien, 0)
  const ttCuoi = tinhTrang(ts, [], c.ngayCuoi)
  kiem(`caDoi ${c.ma}`, ttCuoi.haoMon, ts.nguyenGia)
  kiem(`trangThaiHet ${c.ma}`, ttCuoi.tt, 'het')
}

// Gom phần lẻ khi còn lại nhỏ hơn số tháng ở tháng cuối bình thường
const tsGom = {
  ma: 'TS_GOM',
  ten: 'Test gom lẻ',
  loai: 'MMTB',
  dvt: 'cái',
  soLuong: 1,
  ngayTang: '01/01/2026',
  ngayKh: '01/01/2026',
  nguyenGia: 100_000_010,
  soThang: 36,
  ch: 'q1',
}
kiem('gomPhanLe thang 36', khauHaoThang(tsGom, [], { thang: 12, nam: 2028 }).tien, 2_777_780)
kiem('gomPhanLe thang 37', khauHaoThang(tsGom, [], { thang: 1, nam: 2029 }).tien, 0)

// 5. TS002 thanh lý 15/10/2026
const bdTl = [{ kieu: 'tl', ma: 'TS002', so: 'TLTS2610-0001', ngay: '15/10/2026' }]
kiem('TS002 tl 10/2026', khauHaoThang(theoMa('TS002'), bdTl, { thang: 10, nam: 2026 }).tien, 1_216_398)
const ttTl = tinhTrang(theoMa('TS002'), bdTl, '15/10/2026')
kiem('TS002 tl haoMon 15/10/2026', ttTl.haoMon, 75_795_105)
kiem('TS002 tl conLai 15/10/2026', ttTl.conLai, 14_704_895)
kiem('TS002 tl trangThai', ttTl.tt, 'tl')
kiem('TS002 tl 11/2026', khauHaoThang(theoMa('TS002'), bdTl, { thang: 11, nam: 2026 }).tien, 0)

// 6. TS003 điều chuyển q5 sang td từ 16/10/2026
const bdDc = [{ kieu: 'dc', ma: 'TS003', so: 'DCTS2610-0001', ngay: '16/10/2026', chMoi: 'td' }]
const khDc = khauHaoThang(theoMa('TS003'), bdDc, { thang: 10, nam: 2026 })
kiem('TS003 dc tong 10/2026', khDc.tien, 7_416_667)
kiem('TS003 dc theoCh 10/2026', khDc.theoCh, [
  { ch: 'q5', tien: 3_588_710 },
  { ch: 'td', tien: 3_827_957 },
])

// Điều chuyển bất kỳ tổng tháng vẫn bằng đúng tháng không điều chuyển
const bdDcKhac = [{ kieu: 'dc', ma: 'TS001', so: 'DCTS2610-0002', ngay: '12/10/2026', chMoi: 'q5' }]
const khDc1 = khauHaoThang(theoMa('TS001'), bdDcKhac, { thang: 10, nam: 2026 })
kiem('TS001 dc tong bang thang thuong', khDc1.tien, khauHaoThang(theoMa('TS001'), [], { thang: 10, nam: 2026 }).tien)
kiem(
  'TS001 dc tong theoCh bang tien',
  khDc1.theoCh.reduce((s, x) => s + x.tien, 0),
  khDc1.tien,
)

// 7. TS004 ngừng từ 11/10/2026, có ngayLai 01/12/2026
const bdNgungKhongLai = [{ kieu: 'ngung', ma: 'TS004', so: 'NKH2610-0001', ngay: '11/10/2026' }]
kiem('TS004 ngung 10/2026', khauHaoThang(theoMa('TS004'), bdNgungKhongLai, { thang: 10, nam: 2026 }).tien, 1_161_290)
kiem('TS004 ngung 11/2026', khauHaoThang(theoMa('TS004'), bdNgungKhongLai, { thang: 11, nam: 2026 }).tien, 0)
kiem('TS004 ngung tt 30/11/2026', tinhTrang(theoMa('TS004'), bdNgungKhongLai, '30/11/2026').tt, 'ngung')

const bdNgungCoLai = [
  { kieu: 'ngung', ma: 'TS004', so: 'NKH2610-0001', ngay: '11/10/2026', ngayLai: '01/12/2026' },
]
kiem('TS004 ngung coLai 12/2026', khauHaoThang(theoMa('TS004'), bdNgungCoLai, { thang: 12, nam: 2026 }).tien, 3_600_000)
kiem('TS004 ngung coLai tt 01/12/2026', tinhTrang(theoMa('TS004'), bdNgungCoLai, '01/12/2026').tt, 'dang')

// 8. TS001 đánh giá lại 01/11/2026
const ts1 = theoMa('TS001')
const ttTruocDg = tinhTrang(ts1, [], '31/10/2026')
kiem('TS001 conLai cu 31/10/2026', ttTruocDg.conLai, 313_875_000)
kiem('TS001 haoMon dau ngay 01/11/2026', ttTruocDg.haoMon, 172_125_000)
kiem('TS001 soThangConLai 01/11/2026', soThangConLai(ts1, [], '01/11/2026'), 31)

const bdDg = [
  { kieu: 'dg', ma: 'TS001', so: 'DGL2611-0001', ngay: '01/11/2026', conLaiMoi: 341_000_000, soThangMoi: 31 },
]
kiem('TS001 dg khauHao 11/2026', khauHaoThang(ts1, bdDg, { thang: 11, nam: 2026 }).tien, 11_000_000)
const ttSauDg = tinhTrang(ts1, bdDg, '30/11/2026')
kiem('TS001 dg nguyenGia moi', ttSauDg.nguyenGia, 513_125_000)
kiem('TS001 dg haoMon 30/11/2026', ttSauDg.haoMon, 183_125_000)
kiem('TS001 dg conLai 30/11/2026', ttSauDg.conLai, 330_000_000)

// 9. Nghiệm thu (7): điều kiện chặn loiBienDong, loiTinhKhauHao, loiXoaKhauHao
const daTinh09 = { thang: 9, nam: 2026 }
kiem(
  'loiBienDong thang da tinh',
  loiBienDong(theoMa('TS002'), [], '15/09/2026', daTinh09),
  'Tháng 09/2026 đã tính khấu hao, xoá khấu hao tháng đó trước.',
)
kiem(
  'loiBienDong thang truoc chua tinh',
  loiBienDong(theoMa('TS002'), [], '05/11/2026', daTinh09),
  'Chưa tính khấu hao tháng 10/2026, tính xong mới lập được phiếu.',
)
kiem('loiBienDong hop le 15/10/2026', loiBienDong(theoMa('TS002'), [], '15/10/2026', daTinh09), undefined)
kiem(
  'loiBienDong da thanh ly',
  loiBienDong(theoMa('TS002'), bdTl, '20/10/2026', daTinh09),
  'Tài sản TS002 đã thanh lý ngày 15/10/2026.',
)
kiem(
  'loiBienDong co phieu sau ngay',
  loiBienDong(theoMa('TS003'), bdDc, '10/10/2026', daTinh09),
  'Tài sản TS003 có phiếu DCTS2610-0001 ngày 16/10/2026, sau ngày đang nhập.',
)

kiem('loiTinhKhauHao hop le 10/2026', loiTinhKhauHao({ thang: 10, nam: 2026 }, daTinh09), undefined)
kiem(
  'loiTinhKhauHao thieu thang truoc',
  loiTinhKhauHao({ thang: 11, nam: 2026 }, daTinh09),
  'Tính khấu hao tháng 10/2026 trước.',
)
kiem(
  'loiTinhKhauHao da tinh',
  loiTinhKhauHao({ thang: 9, nam: 2026 }, daTinh09),
  'Tháng 09/2026 đã tính khấu hao, xoá khấu hao tháng đó trước.',
)

kiem('loiXoaKhauHao hop le 09/2026', loiXoaKhauHao({ thang: 9, nam: 2026 }, daTinh09), undefined)
kiem(
  'loiXoaKhauHao khong phai thang moi nhat',
  loiXoaKhauHao({ thang: 8, nam: 2026 }, daTinh09),
  'Xoá khấu hao tháng 09/2026 trước.',
)

// Đánh giá lại giữa tháng: 15 ngày đầu theo mức cũ, 16 ngày sau theo mức mới, còn lại cũ đã trừ 15 ngày đầu
const bdDgGiua = [{ kieu: 'dg', ma: 'TS001', so: 'DGL2610-0001', ngay: '16/10/2026', conLaiMoi: 341_000_000, soThangMoi: 31 }]
kiem('dgGiuaThang truoc', tinhTrang(theoMa('TS001'), [], '15/10/2026').conLai, 319_100_806)
kiem('dgGiuaThang 10/2026', khauHaoThang(theoMa('TS001'), bdDgGiua, { thang: 10, nam: 2026 }).tien, 10_576_613)
const ttDgGiua = tinhTrang(theoMa('TS001'), bdDgGiua, '31/10/2026')
kiem('dgGiuaThang nguyenGia', ttDgGiua.nguyenGia, 507_899_194)
kiem('dgGiuaThang conLai', ttDgGiua.conLai, 335_322_581)

// 10. G1 (1): haoMonDau và soThang = 0
const tsHmDau = {
  ma: 'TS_HMDAU',
  ten: 'Máy dùng trước',
  loai: 'MMTB',
  dvt: 'cái',
  soLuong: 1,
  ngayTang: '01/10/2026',
  ngayKh: '01/10/2026',
  nguyenGia: 100_000_000,
  haoMonDau: 40_000_000,
  soThang: 20,
  ch: 'q1',
}
kiem('haoMonDau 10/2026', khauHaoThang(tsHmDau, [], { thang: 10, nam: 2026 }).tien, 3_000_000)
const ttHmDau = tinhTrang(tsHmDau, [], '31/10/2026')
kiem('haoMonDau tinhTrang haoMon', ttHmDau.haoMon, 43_000_000)
kiem('haoMonDau tinhTrang conLai', ttHmDau.conLai, 57_000_000)

const tsKhongKh = { ...tsHmDau, ma: 'TS_0THANG', soThang: 0 }
kiem('soThang 0 khauHao', khauHaoThang(tsKhongKh, [], { thang: 10, nam: 2026 }).tien, 0)
kiem('soThang 0 lich', lichKhauHao(tsKhongKh, []), [])
kiem('soThang 0 mucThang', mucThang(tsKhongKh, [], '31/10/2026'), { muc: 0, soThang: 0 })
kiem('soThang 0 ngayHetKh', ngayHetKh(tsKhongKh, []), '')

// 11. G1 (2): lichKhauHao
const lichTs1 = lichKhauHao(ts1, [])
kiem('lich TS001 soDong', lichTs1.length, 48)
kiem('lich TS001 dongCuoi k', lichTs1[47].k, { thang: 5, nam: 2029 })
kiem('lich TS001 dongCuoi cuoiKy', lichTs1[47].cuoiKy, 0)

const lichTsMoi = lichKhauHao(tsMoi, [])
kiem('lich tsMoi soDong', lichTsMoi.length, 37)
kiem('lich tsMoi dongDau', lichTsMoi[0].tien, 1_720_430)
kiem('lich tsMoi dongCuoi k', lichTsMoi[36].k, { thang: 10, nam: 2029 })
kiem('lich tsMoi dongCuoi tien', lichTsMoi[36].tien, 1_612_915)
kiem(
  'lich tsMoi tongTien',
  lichTsMoi.reduce((s, d) => s + d.tien, 0),
  120_000_000,
)

const bdDgDc = [
  { kieu: 'dg', ma: 'TS001', so: 'DGL2611-0001', ngay: '01/11/2026', conLaiMoi: 341_000_000, soThangMoi: 31 },
  { kieu: 'dc', ma: 'TS001', so: 'DCTS2612-0001', ngay: '10/12/2026', chMoi: 'q5' },
]
const lichDgDc = lichKhauHao(ts1, bdDgDc)
const dong12 = lichDgDc.filter((d) => d.k.thang === 12 && d.k.nam === 2026)
kiem('lich dg+dc 12/2026 soDong', dong12.length, 2)
kiem('lich dg+dc 12/2026 q1', { ch: dong12[0].ch, tien: dong12[0].tien }, { ch: 'q1', tien: 3_193_548 })
kiem('lich dg+dc 12/2026 q5', { ch: dong12[1].ch, tien: dong12[1].tien }, { ch: 'q5', tien: 7_806_452 })
kiem('lich dg+dc 12/2026 noiSoDu', dong12[1].dauKy, dong12[0].cuoiKy)

// Điều chuyển đúng ngày 01 chỉ ra 1 dòng
const bdDcNgay1 = [{ kieu: 'dc', ma: 'TS001', so: 'DCTS2612-0002', ngay: '01/12/2026', chMoi: 'q5' }]
const dongDc1 = lichKhauHao(ts1, bdDcNgay1).filter((d) => d.k.thang === 12 && d.k.nam === 2026)
kiem('lich dc ngay 01 soDong', dongDc1.length, 1)
kiem('lich dc ngay 01 ch', dongDc1[0].ch, 'q5')

// Ngừng có ngày lại: bỏ tháng tiền 0, nối lại từ tháng có ngayLai
const lichNgungLai = lichKhauHao(theoMa('TS004'), bdNgungCoLai)
kiem(
  'lich ngung coLai bo thang 11/2026',
  lichNgungLai.some((d) => d.k.thang === 11 && d.k.nam === 2026),
  false,
)

// 12. G1 (3): doanSuDung
const doan = doanSuDung(ts1, bdDgDc, 'TS2506-0001')
kiem('doanSuDung soDoan', doan.length, 3)
kiem(
  'doanSuDung kieu',
  doan.map((d) => d.kieu),
  ['tang', 'dg', 'dc'],
)
kiem(
  'doanSuDung muc',
  doan.map((d) => d.muc),
  [10_125_000, 11_000_000, 11_000_000],
)
kiem(
  'doanSuDung ngay',
  doan.map((d) => [d.tuNgay, d.denNgay]),
  [
    ['01/06/2025', '31/10/2026'],
    ['01/11/2026', '09/12/2026'],
    ['10/12/2026', ''],
  ],
)

const doanTl = doanSuDung(theoMa('TS002'), bdTl, 'TS2404-0001')
kiem('doanSuDung tl cuoi', doanTl[doanTl.length - 1].tuNgay, '15/10/2026')
kiem('doanSuDung tl denNgay', doanTl[doanTl.length - 1].denNgay, '15/10/2026')

const doanNgungLai = doanSuDung(theoMa('TS004'), bdNgungCoLai, 'TS2606-0001')
kiem(
  'doanSuDung ngung+lai kieu',
  doanNgungLai.map((d) => d.kieu),
  ['tang', 'ngung', 'lai'],
)

// 13. G1 (4): mucThang
kiem('mucThang TS004 30/09/2026', mucThang(theoMa('TS004'), [], '30/09/2026'), { muc: 3_600_000, soThang: 60 })
kiem('mucThang TS001 sau dg', mucThang(ts1, bdDgDc, '30/11/2026'), { muc: 11_000_000, soThang: 31 })

// 14. G1 (5): ngayHetKh
const hetKhMau = {
  TS001: '31/05/2029',
  TS002: '10/04/2027',
  TS003: '31/07/2028',
  TS004: '02/06/2031',
  TS005: '07/04/2031',
}
for (const [ma, dung] of Object.entries(hetKhMau)) {
  kiem(`ngayHetKh ${ma}`, ngayHetKh(theoMa(ma), []), dung)
}
kiem('ngayHetKh TS004 ngung', ngayHetKh(theoMa('TS004'), bdNgungKhongLai), '')
kiem('ngayHetKh TS002 tl', ngayHetKh(theoMa('TS002'), bdTl), '15/10/2026')
kiem('ngayHetKh TS004 ngung+lai', ngayHetKh(theoMa('TS004'), bdNgungCoLai), '23/07/2031')

console.log('Không có lỗi.')
