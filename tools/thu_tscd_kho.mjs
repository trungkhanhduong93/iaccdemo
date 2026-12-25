import assert from 'node:assert/strict'
import { createServer } from 'vite'

const v = await createServer({ server: { middlewareMode: true }, logLevel: 'error', appType: 'custom' })
await v.ssrLoadModule('/src/app/registry.ts')

const { heThongTk } = await v.ssrLoadModule('/src/modules/danh-muc/he-thong-tk.ts')
const { TAI_SAN_MAU } = await v.ssrLoadModule('/src/data/tai-san.ts')
const { MAN_CTK } = await v.ssrLoadModule('/src/modules/tong-hop/ket-chuyen/sinh.ts')
const { apKhoPhieu, suaPhieu, themPhieu, xoaPhieu } = await v.ssrLoadModule('/src/ui/generic/daXoa.ts')
const loaiTs = await v.ssrLoadModule('/src/modules/tscd/loai-ts.ts')
const khoTs = await v.ssrLoadModule('/src/modules/tscd/kho-ts.ts')
const sinhKh = await v.ssrLoadModule('/src/modules/tscd/sinh-kh.ts')

let soCa = 0
const kiem = (ten, fn) => {
  fn()
  soCa++
  console.log(`  [OK] ${ten}`)
}

// (1) 10 bộ tài khoản hợp lệ
kiem('10 bộ tài khoản hợp lệ trong TT133 và TT99, không phải TK tổng hợp', () => {
  for (const cd of ['TT133', 'TT99']) {
    const bang = new Map(heThongTk(cd).map(t => [t.so, t]))
    const ds = loaiTs.dsLoaiTs(cd)
    assert.equal(ds.length, 5)
    for (const l of ds) {
      for (const so of [l.tkNg, l.tkHm, l.tkCp]) {
        const tk = bang.get(so)
        assert.ok(tk, `${cd} thiếu TK ${so} (${l.ma})`)
        assert.equal(tk.laCha, false, `${cd} TK ${so} là tài khoản tổng hợp`)
      }
    }
  }
})

// (4) thangDaTinh() = 9/2026; soDaTinh 5 thẻ đúng bảng 0.3
kiem('thangDaTinh = 09/2026 và soDaTinh 5 thẻ mẫu khớp bảng 0.3', () => {
  assert.deepEqual(khoTs.thangDaTinh(), { thang: 9, nam: 2026 })
  const kyVong = {
    TS001: { nguyenGia: 486_000_000, haoMon: 162_000_000, conLai: 324_000_000, khNam: 91_125_000, soThangCon: 32 },
    TS002: { nguyenGia: 90_500_000, haoMon: 74_578_707, conLai: 15_921_293, khNam: 22_625_001, soThangCon: 7 },
    TS003: { nguyenGia: 267_000_000, haoMon: 103_833_338, conLai: 163_166_662, khNam: 66_750_003, soThangCon: 22 },
    TS004: { nguyenGia: 216_000_000, haoMon: 14_160_000, conLai: 201_840_000, khNam: 14_160_000, soThangCon: 57 },
    TS005: { nguyenGia: 546_800_000, haoMon: 134_927_955, conLai: 411_872_045, khNam: 68_349_996, soThangCon: 55 },
  }
  for (const ts of TAI_SAN_MAU) {
    assert.deepEqual(khoTs.soDaTinh(ts), kyVong[ts.ma], `Sai soDaTinh cho ${ts.ma}`)
  }
})

// (7) Chứng từ khác có sẵn 6 phiếu _kh (08, 09/2026), mỗi tháng cộng 31.250.000
kiem('Chứng từ khác có sẵn 6 phiếu _kh tháng 08-09/2026, mỗi tháng 31.250.000', () => {
  const dsKh = apKhoPhieu(MAN_CTK, []).filter(r => r._kh === true)
  assert.equal(dsKh.length, 6)
  const tong8 = dsKh.filter(r => r.thang === 8).reduce((s, r) => s + r.tien, 0)
  const tong9 = dsKh.filter(r => r.thang === 9).reduce((s, r) => s + r.tien, 0)
  assert.equal(tong8, 31_250_000)
  assert.equal(tong9, 31_250_000)
})

// (6a) Tính riêng q5 trước
kiem('Tính riêng q5 tháng 10/2026: số KH2610-0002, thangDu=false, thangDaTinh=9/2026, moiNhat=10/2026', () => {
  const kq = sinhKh.tinhKhauHao({ thang: 10, nam: 2026 }, ['q5'], 'TT99', 'Tester')
  assert.equal(kq.tinh.length, 1)
  assert.equal(kq.tinh[0].so, 'KH2610-0002')
  assert.equal(kq.tinh[0].tien, 7_416_667)
  assert.equal(khoTs.thangDu({ thang: 10, nam: 2026 }), false)
  assert.deepEqual(khoTs.thangDaTinh(), { thang: 9, nam: 2026 })
  assert.deepEqual(khoTs.thangTinhMoiNhat(), { thang: 10, nam: 2026 })
})

// (6b) Tính 10/2026 cả 3 cửa hàng theo TT99
kiem('Tính 10/2026 cả 3 cửa hàng TT99: đúng số chứng từ, số tiền, Nợ 6424 / Có 2141', () => {
  const kq = sinhKh.tinhKhauHao({ thang: 10, nam: 2026 }, ['q1', 'q5', 'td'], 'TT99', 'Tester')
  assert.equal(kq.tinh.length, 3)
  assert.deepEqual(
    kq.tinh.map(x => [x.so, x.tien]),
    [
      ['KH2610-0001', 12_638_889],
      ['KH2610-0002', 7_416_667],
      ['KH2610-0003', 11_194_444],
    ],
  )
  assert.equal(khoTs.thangDu({ thang: 10, nam: 2026 }), true)
  assert.deepEqual(khoTs.thangDaTinh(), { thang: 10, nam: 2026 })
  const ctq1 = apKhoPhieu(MAN_CTK, []).find(r => r.so === 'KH2610-0001')
  assert.ok(ctq1 && ctq1._dong.length > 0)
  assert.equal(ctq1._dong[0].tkNo, '6424')
  assert.equal(ctq1._dong[0].tkCo, '2141')
})

// (5) Điều chuyển TS003 sang td ngày 16/10 khi td đã tính tháng 10
kiem('Điều chuyển TS003 sang td ngày 16/10 bị chặn khi td đã tính tháng 10', () => {
  const msg = khoTs.kiemBienDong('TS003', '16/10/2026', 'td')
  assert.equal(msg, 'Tháng 10/2026 đã tính khấu hao, xoá khấu hao tháng đó trước.')
})

// (6c) Thêm thẻ thiếu số tháng ở q5, bổ sung rồi tính lại
kiem('Thẻ 48tr thiếu số tháng ở q5 -> báo thiếu, bổ sung -> sót, tính lại -> 8.577.957 vẫn KH2610-0002', () => {
  const ts6 = {
    ma: 'TS006',
    ten: 'Máy xay hạt cà phê',
    loai: 'MMTB',
    dvt: 'cái',
    soLuong: 1,
    ngayTang: '05/10/2026',
    ngayKh: '05/10/2026',
    nguyenGia: 48_000_000,
    soThang: 0,
    ch: 'q5',
  }
  const id6 = 'ts-TS006-test'
  themPhieu(khoTs.MAN_TS, {
    id: id6,
    so: khoTs.soPhieuKe('TS', '05/10/2026'),
    ngay: '05/10/2026',
    gio: '09:00',
    thang: 10,
    doiTuong: '',
    maDt: '',
    cn: 'Phố Mây Nguyễn Trãi',
    dienGiai: 'Ghi tăng TS006',
    loai: 'tang',
    tien: 48_000_000,
    thue: 0,
    tong: 48_000_000,
    nguon: 'tay',
    tt: 'ghi',
    _ts: ts6,
  })

  const kq1 = sinhKh.tinhKhauHao({ thang: 10, nam: 2026 }, ['q5'], 'TT99', 'Tester')
  assert.equal(kq1.thieu.length, 1)
  assert.deepEqual(kq1.thieu[0].thieu, ['Số tháng KH'])

  suaPhieu(khoTs.MAN_TS, id6, { _ts: { ...ts6, soThang: 36 } })
  assert.deepEqual(khoTs.theCuaCh({ thang: 10, nam: 2026 }, 'q5').sot, ['TS006'])
  assert.equal(khoTs.thangDu({ thang: 10, nam: 2026 }), false)

  const kq2 = sinhKh.tinhKhauHao({ thang: 10, nam: 2026 }, ['q5'], 'TT99', 'Tester')
  assert.equal(kq2.tinh[0].tien, 8_577_957)
  assert.equal(kq2.tinh[0].so, 'KH2610-0002')
  const dsKhQ5 = apKhoPhieu(MAN_CTK, []).filter(r => r.so === 'KH2610-0002')
  assert.equal(dsKhQ5.length, 1)

  xoaPhieu(khoTs.MAN_TS, [{ id: id6, so: 'TS2610-0001' }], 'Tester')
  sinhKh.tinhKhauHao({ thang: 10, nam: 2026 }, ['q5'], 'TT99', 'Tester')
})

// Kiểm thêm soDaTinh với đánh giá lại (0.3: TS001 đánh giá lại 01/11/2026 sau khi tính tháng 10)
kiem('soDaTinh với đánh giá lại TS001 ngày 01/11/2026 giữ nguyên hao mòn và khớp còn lại mới', () => {
  const idDg = 'bd-TS001-dg-test'
  themPhieu(khoTs.MAN_TS, {
    id: idDg,
    so: khoTs.soPhieuKe('DGL', '01/11/2026'),
    ngay: '01/11/2026',
    gio: '09:00',
    thang: 11,
    doiTuong: '',
    maDt: '',
    cn: 'Phố Mây Lê Lợi',
    dienGiai: 'Đánh giá lại TS001',
    loai: 'dg',
    tien: 341_000_000,
    thue: 0,
    tong: 341_000_000,
    nguon: 'tay',
    tt: 'ghi',
    _bd: { kieu: 'dg', ma: 'TS001', so: 'DGL2611-0001', ngay: '01/11/2026', conLaiMoi: 341_000_000, soThangMoi: 31 },
  })
  const soSau = khoTs.soDaTinh(TAI_SAN_MAU[0])
  assert.equal(soSau.haoMon, 172_125_000)
  assert.equal(soSau.conLai, 341_000_000)
  assert.equal(soSau.nguyenGia, 513_125_000)
  assert.equal(soSau.soThangCon, 31)
  xoaPhieu(khoTs.MAN_TS, [{ id: idDg, so: 'DGL2611-0001' }], 'Tester')
})

// (8) Xoá 08/2026 khi 09 còn; xoá q1 tháng 09
kiem('Xoá 08/2026 bị chặn theo tháng mới nhất; xoá q1 tháng 09 -> thangDaTinh=8/2026, chặn tính 10/2026', () => {
  assert.equal(khoTs.loiXoa({ thang: 8, nam: 2026 }, 'q1'), 'Xoá khấu hao tháng 10/2026 trước.')
  assert.deepEqual(sinhKh.xoaKhauHao({ thang: 8, nam: 2026 }, ['q1', 'q5', 'td'], 'Tester'), [])

  sinhKh.xoaKhauHao({ thang: 10, nam: 2026 }, ['q1', 'q5', 'td'], 'Tester')
  assert.equal(khoTs.loiXoa({ thang: 8, nam: 2026 }, 'q1'), 'Xoá khấu hao tháng 09/2026 trước.')

  const daXoa9 = sinhKh.xoaKhauHao({ thang: 9, nam: 2026 }, ['q1'], 'Tester')
  assert.equal(daXoa9.length, 1)
  assert.deepEqual(khoTs.thangDaTinh(), { thang: 8, nam: 2026 })
  assert.equal(khoTs.loiTinh({ thang: 10, nam: 2026 }, 'q5'), 'Tính khấu hao tháng 09/2026 trước.')
})

// Các ca từ review chéo T1132: xoá tháng, huỷ phiếu, khoá sổ, báo cáo khi mới tính một phần
const baoCao = await v.ssrLoadModule('/src/modules/tscd/bao-cao-ts.ts')
const { KHOA_SO_CH } = await v.ssrLoadModule('/src/data/mock.ts')
const { doanSuDung, tinhTrang } = await v.ssrLoadModule('/src/data/tai-san.ts')
const T9 = { thang: 9, nam: 2026 }, T10 = { thang: 10, nam: 2026 }, T11 = { thang: 11, nam: 2026 }
const TAT = ['q1', 'q5', 'td']
const tinh = (k, chs) => sinhKh.tinhKhauHao(k, chs, 'TT133', 'Tester')
const lap = bd => themPhieu(khoTs.MAN_TS, { id: `thu-${bd.so}`, so: bd.so, ngay: bd.ngay, gio: '09:00', thang: Number(bd.ngay.slice(3, 5)), loai: bd.kieu, tien: 0, tong: 0, tt: 'ghi', _bd: bd })
const huy = (...sos) => xoaPhieu(khoTs.MAN_TS, sos.map(so => ({ id: `thu-${so}`, so })), 'Tester')
const bc = (ma, thang) => baoCao.BC_TS[ma].rows(thang, undefined, {}, false, 'PR', 'TT133')
const canDoi722 = thang => {
  for (const r of bc('7.2.2', thang)) {
    if (r._b) continue
    assert.equal(r.ngDau + r.ngTang - r.ngGiam, r.ngCuoi, `nguyên giá ${r.loai}`)
    assert.equal(r.hmDau + r.hmTang - r.hmGiam, r.hmCuoi, `hao mòn ${r.loai}`)
  }
}
tinh(T9, ['q1'])

kiem('Xoá tháng 10 bị chặn khi thẻ có phiếu ở tháng 11, huỷ phiếu xong xoá được', () => {
  tinh(T10, TAT)
  lap({ kieu: 'dg', ma: 'TS001', so: 'DGL2611-0001', ngay: '01/11/2026', conLaiMoi: 341_000_000, soThangMoi: 31 })
  assert.equal(khoTs.loiXoa(T10, 'q1'), 'Huỷ phiếu DGL2611-0001 ngày 01/11/2026 của thẻ TS001 trước.')
  assert.equal(khoTs.loiXoa(T10, 'q5'), undefined)
  assert.deepEqual(sinhKh.xoaKhauHao(T10, ['q1'], 'Tester'), [])
  huy('DGL2611-0001')
  assert.equal(khoTs.loiXoa(T10, 'q1'), undefined)
  sinhKh.xoaKhauHao(T10, TAT, 'Tester')
})

kiem('Cả cửa hàng ngừng tháng 10, tháng 11 đã tính: không lập, không huỷ phiếu tháng 10', () => {
  lap({ kieu: 'ngung', ma: 'TS004', so: 'NKH2610-0001', ngay: '01/10/2026', ngayLai: '01/11/2026' })
  lap({ kieu: 'ngung', ma: 'TS005', so: 'NKH2610-0002', ngay: '01/10/2026', ngayLai: '01/11/2026' })
  tinh(T10, TAT)
  assert.equal(khoTs.lanTinh(T10, 'td'), undefined)
  tinh(T11, TAT)
  assert.equal(khoTs.kiemHuyBienDong('TS004'), 'Xoá khấu hao tháng 11/2026 trước.')
  assert.equal(khoTs.kiemBienDong('TS004', '20/10/2026'), 'Xoá khấu hao tháng 11/2026 trước.')
  sinhKh.xoaKhauHao(T11, TAT, 'Tester')
  sinhKh.xoaKhauHao(T10, TAT, 'Tester')
  assert.equal(khoTs.kiemHuyBienDong('TS004'), undefined)
  huy('NKH2610-0001', 'NKH2610-0002')
})

kiem('Khoá sổ tháng 10 thì không lập, không huỷ phiếu tháng 10 của cửa hàng đó', () => {
  lap({ kieu: 'dg', ma: 'TS001', so: 'DGL2610-0001', ngay: '05/10/2026', conLaiMoi: 341_000_000, soThangMoi: 31 })
  KHOA_SO_CH.q1 = { ...T10 }
  assert.match(khoTs.kiemHuyBienDong('TS001'), /đã khoá sổ tháng 10\/2026\.$/)
  assert.match(khoTs.kiemBienDong('TS001', '15/10/2026'), /đã khoá sổ tháng 10\/2026\.$/)
  delete KHOA_SO_CH.q1
  assert.equal(khoTs.kiemHuyBienDong('TS001'), undefined)
  huy('DGL2610-0001')
})

kiem('Đoạn thanh lý và tình trạng thẻ ra cùng hao mòn', () => {
  const bd = [{ kieu: 'tl', ma: 'TS002', so: 'TL', ngay: '15/10/2026' }]
  assert.equal(doanSuDung(TAI_SAN_MAU[1], bd, '')[1].haoMonDau, 75_795_105)
  assert.equal(tinhTrang(TAI_SAN_MAU[1], bd, '15/10/2026').haoMon, 75_795_105)
})

kiem('Đánh giá lại 16/10, mới tính một cửa hàng khác: báo cáo theo số đã tính', () => {
  lap({ kieu: 'dg', ma: 'TS001', so: 'DGL2610-0002', ngay: '16/10/2026', conLaiMoi: 341_000_000, soThangMoi: 31 })
  tinh(T10, ['q5'])
  const r = bc('7.2.1', 10).find(x => x.soHieu === 'TS001')
  const so = khoTs.soDaTinh(TAI_SAN_MAU[0], T10)
  assert.deepEqual([r.nguyenGia, r.conLai], [so.nguyenGia, so.conLai])
  assert.deepEqual([so.nguyenGia, so.conLai], [503_000_000, 341_000_000])
  canDoi722(10); canDoi722(11)
  const cuoi = bc('7.2.2', 10).find(x => x._t), dau = bc('7.2.2', 11).find(x => x._t)
  assert.deepEqual([dau.ngDau, dau.hmDau], [cuoi.ngCuoi, cuoi.hmCuoi])
  sinhKh.xoaKhauHao(T10, TAT, 'Tester')
  huy('DGL2610-0002')
})

kiem('Đánh giá giảm rồi thanh lý cùng tháng: đầu + tăng - giảm = cuối', () => {
  lap({ kieu: 'dg', ma: 'TS002', so: 'DGL2610-0003', ngay: '05/10/2026', conLaiMoi: 1_000_000, soThangMoi: 5 })
  lap({ kieu: 'tl', ma: 'TS002', so: 'TL2610-0001', ngay: '20/10/2026' })
  canDoi722(10)
  tinh(T10, TAT)
  canDoi722(10)
  sinhKh.xoaKhauHao(T10, TAT, 'Tester')
  huy('TL2610-0001', 'DGL2610-0003')
})

console.log(`Kho TSCĐ: đủ ${soCa} ca.`)
await v.close()
process.exit(0)
