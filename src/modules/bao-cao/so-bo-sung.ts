// Sổ bổ sung theo thông tư (T47, kế hoạch mục 7.1, 7.3). Số liệu đọc từ nguồn có sẵn.
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import type { Goi } from '../../app/plan'
import { soCai } from '../tong-hop/so-cai'
import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { CUA_HANG, LY_CHI_PHI, NVL, TK_NGAN_HANG, daysOf, kqkd, tongKy } from '../../data/mock'
import { phanBoTrongThang, bangKePhanBoThang } from '../ccdc'
import { datLocDaXem } from '../../ui/bao-cao/tuyChinhBC'
import { chonCuaHang, tenQuyTm, tenTkNh } from './danh-sach'
import { between, pad, rng } from '../../ui/format'
import { tinhTrang } from '../../data/tai-san'
import { dsBienDong, dsPhieuTs, dsTaiSan, khDaTinh, soDaTinh, thangTinhMoiNhat } from '../tscd/kho-ts'
import { loaiTheoMa } from '../tscd/loai-ts'
import { hoaDonMuaChiPhiThang } from '../mua-hang/hoa-don-mua'

// ── 2.2.6 Sổ chi tiết tiền vay (TK 341) ──
const cols226: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'so', t: 'Số chứng từ', cls: 'code', w: 130 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'tk', t: 'TK đối ứng', c: true, w: 90 },
  { k: 'no', t: 'Phát sinh Nợ', num: true },
  { k: 'co', t: 'Phát sinh Có', num: true },
  { k: 'du', t: 'Số dư', num: true },
]

function rows226(thang: number): Row[] {
  const sc = soCai(thang)
  const du0 = -sc.mo['341']
  let du = du0
  let tongNo = 0
  let tongCo = 0
  const rows: Row[] = [
    { dienGiai: 'Số dư đầu kỳ', du: du0, _b: 1 },
  ]
  for (const b of sc.bt) {
    if (b[0] === '341' || b[1] === '341') {
      const no = b[0] === '341' ? b[2] : 0
      const co = b[1] === '341' ? b[2] : 0
      const tk = b[0] === '341' ? b[1] : b[0]
      du = du - no + co
      tongNo += no
      tongCo += co
      rows.push({
        ngay: `${pad(25)}/${pad(thang)}/2026`,
        so: `BN26${pad(thang)}-0025`,
        dienGiai: no > 0 ? 'Trả nợ gốc khế ước HĐV-2025-01 Vietcombank' : 'Vay theo khế ước HĐV-2025-01 Vietcombank',
        tk,
        no,
        co,
        du,
      })
    }
  }
  rows.push({ dienGiai: 'Cộng phát sinh', no: tongNo, co: tongCo, _t: 1 })
  rows.push({ dienGiai: 'Số dư cuối kỳ', du: -sc.cuoi['341'], _t: 1 })
  return rows
}

// ── 2.2.7 Sổ chi tiết tiền (Tiền mặt và tiền gửi ngân hàng chung) ──
const cols227: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 130 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'loaiTien', t: 'Loại tiền', c: true, w: 100 },
  { k: 'thu', t: 'Thu', num: true },
  { k: 'chi', t: 'Chi', num: true },
  { k: 'ton', t: 'Tồn', num: true },
]

function rows227(thang: number): Row[] {
  const sc = soCai(thang)
  const dauKy = (sc.mo['1111'] ?? 0) + (sc.mo['1121'] ?? 0)
  let ton = dauKy
  let tongThu = 0
  let tongChi = 0
  const rows: Row[] = [
    { dienGiai: 'Số dư đầu kỳ', ton: dauKy, _b: 1 },
  ]
  let ctIdx = 1
  for (const b of sc.bt) {
    const [tkNo, tkCo, tien, nhom] = b
    if (tkNo === '1121' && tkCo === '1111') {
      ton -= tien
      tongChi += tien
      rows.push({
        ngay: `${pad(Math.min(28, ctIdx * 2))}/${pad(thang)}/2026`,
        so: `PC26${pad(thang)}-${pad(ctIdx++, 4)}`,
        dienGiai: 'Nộp tiền bán hàng vào tài khoản ngân hàng',
        loaiTien: 'Tiền mặt',
        thu: 0,
        chi: tien,
        ton,
      })
      ton += tien
      tongThu += tien
      rows.push({
        ngay: `${pad(Math.min(28, ctIdx * 2))}/${pad(thang)}/2026`,
        so: `BC26${pad(thang)}-${pad(ctIdx++, 4)}`,
        dienGiai: 'Thu nộp tiền bán hàng vào tài khoản ngân hàng',
        loaiTien: 'Ngân hàng',
        thu: tien,
        chi: 0,
        ton,
      })
    } else if (tkNo === '1111' || tkCo === '1111' || tkNo === '1121' || tkCo === '1121') {
      const isThu = tkNo === '1111' || tkNo === '1121'
      const loaiTien = (tkNo === '1111' || tkCo === '1111') ? 'Tiền mặt' : 'Ngân hàng'
      const thu = isThu ? tien : 0
      const chi = isThu ? 0 : tien
      ton = ton + thu - chi
      tongThu += thu
      tongChi += chi
      const prefix = loaiTien === 'Tiền mặt' ? (isThu ? 'PT' : 'PC') : (isThu ? 'BC' : 'BN')
      let dg = 'Thu chi tiền'
      if (nhom === 'thu') dg = loaiTien === 'Tiền mặt' ? 'Thu tiền bán hàng bằng tiền mặt' : 'Thu tiền bán hàng chuyển khoản, thẻ, app'
      else if (nhom === 'trancc') dg = 'Chi trả tiền nhà cung cấp qua ngân hàng'
      else if (nhom === 'luong') dg = 'Chi trả lương nhân viên qua ngân hàng'
      else if (nhom === 'chikhac') dg = 'Chi phí hoạt động khác bằng tiền mặt'
      else if (nhom === 'tc') dg = 'Thu lãi tiền gửi ngân hàng'
      else if (nhom === 'laivay') dg = 'Chi trả lãi vay ngân hàng'
      else if (nhom === 'thukhac') dg = 'Thu nhập khác bằng tiền mặt'
      else if (nhom === 'travay') dg = 'Chi trả nợ gốc vay ngân hàng'
      else if (nhom === 'thuetruoc') dg = 'Chi trả trước tiền thuê mặt bằng'

      rows.push({
        ngay: `${pad(Math.min(28, ctIdx * 2))}/${pad(thang)}/2026`,
        so: `${prefix}26${pad(thang)}-${pad(ctIdx++, 4)}`,
        dienGiai: dg,
        loaiTien,
        thu,
        chi,
        ton,
      })
    }
  }
  rows.push({ dienGiai: 'Cộng phát sinh', thu: tongThu, chi: tongChi, _t: 1 })
  rows.push({ dienGiai: 'Số dư cuối kỳ', ton: (sc.cuoi['1111'] ?? 0) + (sc.cuoi['1121'] ?? 0), _t: 1 })
  return rows
}

// ── 3.2.5 Sổ doanh thu bán hàng ──
const cols325: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'so', t: 'Số hiệu', cls: 'code', w: 100 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'dt', t: 'Doanh thu chưa thuế', num: true },
  { k: 'vat', t: 'Thuế GTGT', num: true },
  { k: 'tong', t: 'Tổng thu', num: true },
]

function rows325(thang: number): Row[] {
  const ds = daysOf(thang, 2026)
  const ngayMap = new Map<number, { date: Date; dt: number; vat: number }>()
  for (const x of ds) {
    const d = x.date.getDate()
    const cur = ngayMap.get(d)
    if (!cur) ngayMap.set(d, { date: x.date, dt: x.dt, vat: x.vat })
    else { cur.dt += x.dt; cur.vat += x.vat }
  }
  const sorted = Array.from(ngayMap.values()).sort((a, b) => a.date.getTime() - b.date.getTime())
  let tongDt = 0
  let tongVat = 0
  const rows: Row[] = sorted.map(x => {
    const d = x.date.getDate()
    const ddmm = `${pad(d)}${pad(thang)}`
    tongDt += x.dt
    tongVat += x.vat
    return {
      ngay: `${pad(d)}/${pad(thang)}/2026`,
      so: `BH${ddmm}`,
      dienGiai: `Doanh thu bán hàng ngày ${pad(d)}/${pad(thang)}`,
      dt: x.dt,
      vat: x.vat,
      tong: x.dt + x.vat,
    }
  })
  rows.push({
    dienGiai: 'Tổng cộng',
    dt: tongDt,
    vat: tongVat,
    tong: tongDt + tongVat,
    _t: 1,
  })
  return rows
}

// ── 5.2.8 Sổ chi tiết vật liệu, dụng cụ, hàng hoá ──
const cols528: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 90 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 120 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'donGia', t: 'Đơn giá', num: true },
  { k: 'nhapSl', t: 'Nhập SL', num: true },
  { k: 'nhapTien', t: 'Nhập tiền', num: true },
  { k: 'xuatSl', t: 'Xuất SL', num: true },
  { k: 'xuatTien', t: 'Xuất tiền', num: true },
  { k: 'tonSl', t: 'Tồn SL', num: true },
  { k: 'tonTien', t: 'Tồn tiền', num: true },
]

function rows528(thang: number): Row[] {
  const gia = NVL[0].gia
  const r = rng('5.2.8' + thang)
  let tonSl = 18.5
  let tonTien = Math.round(tonSl * gia)
  let tongNhapSl = 0
  let tongNhapTien = 0
  let tongXuatSl = 0
  let tongXuatTien = 0
  const dim = thang === 10 ? 7 : 30
  const rows: Row[] = [
    { dienGiai: `${NVL[0].ten} · ĐVT: ${NVL[0].dvt} (Mã: ${NVL[0].ma})`, _b: 1 },
    { dienGiai: 'Tồn đầu kỳ', tonSl, tonTien, _b: 1 },
  ]
  for (let d = 1; d <= dim; d++) {
    if (d % 3 === 1) {
      const nSl = Math.round(between(r, 20, 30))
      const nTien = nSl * gia
      tonSl += nSl
      tonTien += nTien
      tongNhapSl += nSl
      tongNhapTien += nTien
      rows.push({
        ngay: `${pad(d)}/${pad(thang)}/2026`,
        so: `MH26${pad(thang)}-${pad(d * 7, 4)}`,
        dienGiai: 'Nhập mua từ Thực phẩm Tươi An Phú',
        donGia: gia,
        nhapSl: nSl,
        nhapTien: nTien,
        tonSl,
        tonTien,
      })
    }
    const xSl = Math.round(between(r, 6.5, 9.5) * 10) / 10
    const xTien = Math.round(xSl * gia)
    tonSl = Math.round((tonSl - xSl) * 10) / 10
    tonTien = Math.round(tonSl * gia)
    tongXuatSl = Math.round((tongXuatSl + xSl) * 10) / 10
    tongXuatTien += xTien
    rows.push({
      ngay: `${pad(d)}/${pad(thang)}/2026`,
      so: `XB26${pad(thang)}-Q1-${pad(d)}`,
      dienGiai: 'Bán hàng POS theo định lượng',
      donGia: gia,
      xuatSl: xSl,
      xuatTien: xTien,
      tonSl,
      tonTien,
    })
  }
  rows.push({
    dienGiai: 'Cộng phát sinh',
    nhapSl: tongNhapSl,
    nhapTien: tongNhapTien,
    xuatSl: tongXuatSl,
    xuatTien: tongXuatTien,
    _t: 1,
  })
  rows.push({
    dienGiai: 'Tồn cuối kỳ',
    tonSl,
    tonTien,
    _t: 1,
  })
  return rows
}

// ── 6.2.4 Sổ theo dõi nghĩa vụ thuế GTGT ──
const cols624: Col[] = [
  { k: 'dienGiai', t: 'Kỳ / Tuần theo dõi' },
  { k: 'dauRa', t: 'Thuế GTGT đầu ra phát sinh', num: true },
  { k: 'dauVao', t: 'Thuế GTGT đầu vào được khấu trừ', num: true },
  { k: 'khauTru', t: 'Số thuế đã khấu trừ', num: true },
  { k: 'phaiNop', t: 'Còn phải nộp', num: true },
]

function rows624(thang: number): Row[] {
  const tk = tongKy(thang, 2026)
  const sc = soCai(thang)
  const tongDauRa = tk.vat
  const tongDauVao = sc.no['1331'] ?? 0
  const tongKhauTru = Math.min(tongDauRa, tongDauVao)
  const tongPhaiNop = Math.max(0, tongDauRa - tongDauVao)

  const ranhGioi = thang === 10 ? [[1, 7]] : [[1, 7], [8, 14], [15, 21], [22, 28], [29, 30]]
  let luyKeDauVao = 0
  let luyKeKhauTru = 0
  let luyKePhaiNop = 0
  const rows: Row[] = ranhGioi.map(([tu, den], idx) => {
    const isCuoi = idx === ranhGioi.length - 1
    const vatTuan = daysOf(thang, 2026)
      .filter(x => x.date.getDate() >= tu && x.date.getDate() <= den)
      .reduce((a, x) => a + x.vat, 0)
    const dauVao = isCuoi
      ? tongDauVao - luyKeDauVao
      : Math.round(tongDauVao * (vatTuan / (tongDauRa || 1)))
    luyKeDauVao += dauVao
    const khauTru = isCuoi
      ? tongKhauTru - luyKeKhauTru
      : Math.min(vatTuan, dauVao)
    luyKeKhauTru += khauTru
    const phaiNop = isCuoi
      ? tongPhaiNop - luyKePhaiNop
      : Math.max(0, vatTuan - khauTru)
    luyKePhaiNop += phaiNop

    return {
      dienGiai: `Tuần ${idx + 1} (${pad(tu)}/${pad(thang)} – ${pad(den)}/${pad(thang)})`,
      dauRa: vatTuan,
      dauVao,
      khauTru,
      phaiNop,
    }
  })
  rows.push({
    dienGiai: 'Tổng cộng',
    dauRa: tongDauRa,
    dauVao: tongDauVao,
    khauTru: tongKhauTru,
    phaiNop: tongPhaiNop,
    _t: 1,
  })
  return rows
}

// ── 6.2.5 Sổ theo dõi nghĩa vụ thuế khác ──
const cols625: Col[] = [
  { k: 'loaiThue', t: 'Loại thuế' },
  { k: 'phaiNop', t: 'Số phải nộp', num: true },
  { k: 'daNop', t: 'Số đã nộp', num: true },
  { k: 'conPhaiNop', t: 'Còn phải nộp', num: true },
]

function rows625(thang: number): Row[] {
  const q = kqkd(thang, 2026)
  return [
    { loaiThue: '1. Thuế môn bài (Lệ phí môn bài)', phaiNop: 'Không phát sinh', daNop: 'Không phát sinh', conPhaiNop: 'Không phát sinh' },
    { loaiThue: '2. Thuế thu nhập doanh nghiệp (tạm tính)', phaiNop: q.thue, daNop: 0, conPhaiNop: q.thue },
    { loaiThue: '3. Thuế thu nhập cá nhân', phaiNop: 'Không phát sinh', daNop: 'Không phát sinh', conPhaiNop: 'Không phát sinh' },
    { loaiThue: 'Tổng cộng', phaiNop: q.thue, daNop: 0, conPhaiNop: q.thue, _t: 1 },
  ]
}

// ── 7.2.3 Thẻ tài sản cố định ──
const cols723: Col[] = [
  { k: 'so', t: 'Số CT', cls: 'code', w: 120 },
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'nguyenGia', t: 'Nguyên giá', num: true },
  { k: 'nam', t: 'Năm', c: true, w: 70 },
  { k: 'haoMon', t: 'Giá trị hao mòn', num: true },
  { k: 'congDon', t: 'Cộng dồn', num: true },
]

const parseNgayTs = (s: string) => {
  const [d, m, y] = s.split('/').map(Number)
  return { d, m, y, so: y * 10000 + m * 100 + d }
}

const cuoiThangTs = (thang: number, nam: number) =>
  `${pad(new Date(nam, thang, 0).getDate())}/${pad(thang)}/${nam}`

function rows723(
  thang: number,
  _cn?: string,
  loc?: Record<string, string[]>,
  _tyLe?: boolean,
  _goi?: Goi,
  cheDo: CheDo = 'TT133',
): Row[] {
  const dsTs = dsTaiSan()
  if (!dsTs.length) return []
  const maChon = loc?.ts?.[0]?.split(' - ')[0].trim()
  const ts = (maChon ? dsTs.find(t => t.ma === maChon) : undefined) ?? dsTs[0]
  const bdTs = dsBienDong().filter(b => b.ma === ts.ma)
  const phieuTang = dsPhieuTs().find(p => p._ts?.ma === ts.ma)
  const soTang = String(phieuTang?.so ?? `TS${ts.ma.slice(2)}`)

  const moiNhat = thangTinhMoiNhat()
  const namXem = moiNhat.nam || 2026
  const kyXem = namXem * 12 + thang
  const kyTinh = moiNhat.nam * 12 + moiNhat.thang
  const chuaTinh = kyXem > kyTinh
  const kyDen = chuaTinh ? moiNhat : { thang, nam: namXem }
  const denNgay = kyDen.nam > 0 ? cuoiThangTs(kyDen.thang, kyDen.nam) : '01/01/2026'
  const xemDenNgay = cuoiThangTs(thang, namXem)
  const denNgaySo = parseNgayTs(denNgay).so
  const xemDenSo = parseNgayTs(xemDenNgay).so

  const ngayTang = parseNgayTs(ts.ngayTang)
  const ngayKh = parseNgayTs(ts.ngayKh)
  const suKien: { soNgay: number; thuTu: number; row: Row }[] = []

  if (ngayTang.so <= xemDenSo) {
    suKien.push({
      soNgay: ngayTang.so,
      thuTu: 0,
      row: {
        so: soTang,
        ngay: ts.ngayTang,
        dienGiai: 'Ghi tăng tài sản cố định',
        nguyenGia: ts.nguyenGia,
        nam: String(ngayTang.y),
        haoMon: 0,
        congDon: 0,
      },
    })
  }

  // Khấu hao tính tới tháng đã tính, tài sản thanh lý trước đó thì dừng ở ngày thanh lý
  const ngayTl = bdTs.find(b => b.kieu === 'tl')?.ngay
  const ngayDung = ngayTl && parseNgayTs(ngayTl).so < denNgaySo ? ngayTl : denNgay
  const dung = parseNgayTs(ngayDung)
  let congDonNam = 0
  if (kyDen.nam > 0) {
    for (let nam = ngayKh.y; nam <= dung.y; nam++) {
      const mStart = nam === ngayKh.y ? ngayKh.m : 1
      const mEnd = nam === dung.y ? dung.m : 12
      if (mEnd < mStart) continue
      const ngayMoc = nam < dung.y ? `31/12/${nam}` : ngayDung
      let hmNam = nam === ngayKh.y ? (ts.haoMonDau ?? 0) : 0
      for (let m = mStart; m <= mEnd; m++) {
        hmNam += khDaTinh(ts, { thang: m, nam })
      }
      congDonNam += hmNam
      if (hmNam > 0) {
        suKien.push({
          soNgay: parseNgayTs(ngayMoc).so,
          thuTu: 2,
          row: {
            so: `KH${String(nam).slice(-2)}${pad(mEnd)}-0001`,
            ngay: ngayMoc,
            dienGiai: `Trích khấu hao năm ${nam} (${mEnd - mStart + 1} tháng)`,
            nam: String(nam),
            haoMon: hmNam,
            congDon: congDonNam,
          },
        })
      }
    }
  }

  for (const b of bdTs) {
    if (b.kieu !== 'dg' && b.kieu !== 'tl') continue
    const nb = parseNgayTs(b.ngay)
    if (nb.so > xemDenSo) continue
    const tr = tinhTrang(ts, bdTs, b.ngay)
    let hmDen = congDonNam
    if (nb.so <= denNgaySo) {
      if (b.kieu === 'dg') {
        hmDen = soDaTinh(ts, { thang: nb.m, nam: nb.y }).haoMon
      }
    }
    suKien.push({
      soNgay: nb.so,
      thuTu: b.kieu === 'dg' ? 1 : 3,
      row: {
        so: b.so,
        ngay: b.ngay,
        dienGiai: b.kieu === 'dg' ? 'Đánh giá lại tài sản cố định' : 'Thanh lý tài sản cố định',
        nguyenGia: tr.nguyenGia,
        nam: String(nb.y),
        haoMon: 0,
        congDon: hmDen,
      },
    })
  }

  suKien.sort((a, b) => a.soNgay - b.soNgay || a.thuTu - b.thuTu)

  const cuoi = soDaTinh(ts, kyDen)
  const daTl = bdTs.some(b => b.kieu === 'tl' && parseNgayTs(b.ngay).so <= xemDenSo)
  const tenLoai = loaiTheoMa(ts.loai, cheDo)?.ten ?? ts.loai
  const rows: Row[] = [
    { dienGiai: `Tên: ${ts.ten} · Số hiệu: ${ts.ma} · Nhóm: ${tenLoai} · Ngày đưa vào sử dụng: ${ts.ngayTang}`, _b: 1 },
    ...suKien.map(x => x.row),
  ]
  if (chuaTinh) {
    rows.push({ dienGiai: `Tháng ${pad(thang)}/${namXem} chưa tính khấu hao.` })
  }
  rows.push({ dienGiai: 'Giá trị còn lại', nguyenGia: daTl ? 0 : cuoi.conLai, _t: 1 })
  return rows
}

// ── 7.2.4 Sổ theo dõi TSCĐ, CCDC tại nơi sử dụng ──
const cols724: Col[] = [
  { k: 'ngay', t: 'Ngày ghi tăng', w: 95 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 120 },
  { k: 'ten', t: 'Tên TSCĐ/CCDC' },
  { k: 'dvt', t: 'ĐVT', c: true, w: 70 },
  { k: 'sl', t: 'Số lượng', num: true, w: 80 },
  { k: 'donGia', t: 'Đơn giá', num: true },
  { k: 'thanhTien', t: 'Thành tiền', num: true },
]

const DS_CCDC = [
  { ma: 'CCDC0001', ten: 'Bộ nồi inox 50 lít', dvt: 'Bộ', sl: 2, donGia: 12_300_000, ngay: '05/01/2026' },
  { ma: 'CCDC0002', ten: 'Bàn ghế gỗ khu ngoài trời', dvt: 'Bộ', sl: 10, donGia: 8_640_000, ngay: '20/06/2026' },
  { ma: 'CCDC0003', ten: 'Máy POS cầm tay', dvt: 'Cái', sl: 4, donGia: 7_950_000, ngay: '01/08/2026' },
  { ma: 'CCDC0004', ten: 'Máy xay sinh tố công nghiệp', dvt: 'Cái', sl: 3, donGia: 6_300_000, ngay: '15/03/2026' },
  { ma: 'CCDC0005', ten: 'Dao thớt bếp trọn bộ', dvt: 'Bộ', sl: 5, donGia: 2_400_000, ngay: '10/02/2026' },
]

const CCDC_THEO_CH: Record<string, string[]> = {
  q1: ['CCDC0001', 'CCDC0005'],
  q5: ['CCDC0003', 'CCDC0004'],
  td: ['CCDC0002'],
}

function rows724(thang = 9, cn?: string): Row[] {
  const xemDenNgay = cuoiThangTs(thang, 2026)
  const xemDenSo = parseNgayTs(xemDenNgay).so
  const allBd = dsBienDong()
  const dsPhieu = dsPhieuTs()
  const tscdTheoCh = new Map<string, Row[]>()
  const themTs = (chId: string, row: Row) => {
    const ds = tscdTheoCh.get(chId) ?? []
    ds.push(row)
    tscdTheoCh.set(chId, ds)
  }

  for (const ts of dsTaiSan()) {
    if (parseNgayTs(ts.ngayTang).so > xemDenSo) continue
    const bdTs = allBd
      .filter(b => b.ma === ts.ma && b.kieu !== 'ngung' && parseNgayTs(b.ngay).so <= xemDenSo)
      .sort((a, b) => parseNgayTs(a.ngay).so - parseNgayTs(b.ngay).so)
    const sl = ts.soLuong || 1
    const dg0 = Math.round(ts.nguyenGia / sl)
    let chHienTai = ts.ch
    let ngHienTai = ts.nguyenGia
    themTs(chHienTai, {
      ngay: ts.ngayTang,
      so: String(dsPhieu.find(p => p._ts?.ma === ts.ma)?.so ?? ts.ma),
      ten: ts.ten,
      dvt: ts.dvt,
      sl,
      donGia: dg0,
      thanhTien: ts.nguyenGia,
    })

    for (const b of bdTs) {
      const ng = tinhTrang(ts, allBd, b.ngay).nguyenGia
      const dg = Math.round(ng / sl)
      if (b.kieu === 'dg') {
        // Đánh giá lại chỉ đổi nguyên giá, không đổi số lượng: ghi phần chênh để cộng cửa hàng về đúng nguyên giá mới
        themTs(chHienTai, { ngay: b.ngay, so: b.so, ten: `${ts.ten} (Đánh giá lại)`, dvt: ts.dvt, sl: 0, donGia: dg, thanhTien: ng - ngHienTai })
        ngHienTai = ng
      } else if (b.kieu === 'dc') {
        themTs(chHienTai, {
          ngay: b.ngay,
          so: b.so,
          ten: `${ts.ten} (Điều chuyển đi)`,
          dvt: ts.dvt,
          sl: -sl,
          donGia: dg,
          thanhTien: -ng,
        })
        const chMoi = tinhTrang(ts, allBd, b.ngay).ch
        themTs(chMoi, {
          ngay: b.ngay,
          so: b.so,
          ten: `${ts.ten} (Điều chuyển đến)`,
          dvt: ts.dvt,
          sl,
          donGia: dg,
          thanhTien: ng,
        })
        chHienTai = chMoi
      } else if (b.kieu === 'tl') {
        themTs(chHienTai, {
          ngay: b.ngay,
          so: b.so,
          ten: `${ts.ten} (Thanh lý)`,
          dvt: ts.dvt,
          sl: -sl,
          donGia: dg,
          thanhTien: -ng,
        })
      }
    }
  }

  const dsCh = cn ? CUA_HANG.filter(c => c.ten === cn || c.id === cn) : CUA_HANG
  const rows: Row[] = []
  let tongCong = 0
  for (const ch of dsCh) {
    rows.push({ ten: `Cửa hàng sử dụng: ${ch.ten}`, _b: 1 })
    for (const r of tscdTheoCh.get(ch.id) ?? []) {
      tongCong += Number(r.thanhTien ?? 0)
      rows.push(r)
    }
    for (const ma of CCDC_THEO_CH[ch.id] ?? []) {
      const cc = DS_CCDC.find(c => c.ma === ma)
      if (cc) {
        const tt = cc.sl * cc.donGia
        tongCong += tt
        rows.push({
          ngay: cc.ngay,
          so: `TCP${cc.ma.slice(2)}`,
          ten: cc.ten,
          dvt: cc.dvt,
          sl: cc.sl,
          donGia: cc.donGia,
          thanhTien: tt,
        })
      }
    }
  }
  rows.push({
    ten: 'Tổng cộng',
    thanhTien: tongCong,
    _t: 1,
  })
  return rows
}

// ── 10.4.1 Sổ chi tiết doanh thu, chi phí ──
const cols1041: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 100 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'dt', t: 'Doanh thu', num: true },
  { k: 'cp', t: 'Chi phí', num: true },
  { k: 'cl', t: 'Chênh lệch', num: true },
]

function rows1041(thang: number): Row[] {
  const q = kqkd(thang, 2026)
  const cpHdThang = q.cpQlkd
  const ds = daysOf(thang, 2026)
  const ngayMap = new Map<number, { date: Date; dt: number; gv: number }>()
  for (const x of ds) {
    const d = x.date.getDate()
    const cur = ngayMap.get(d)
    if (!cur) ngayMap.set(d, { date: x.date, dt: x.dt, gv: x.gv })
    else { cur.dt += x.dt; cur.gv += x.gv }
  }
  const sorted = Array.from(ngayMap.values()).sort((a, b) => a.date.getTime() - b.date.getTime())
  const N = sorted.length
  const cpHdMoiNgay = Math.floor(cpHdThang / (N || 1))
  const cpHdDu = cpHdThang - cpHdMoiNgay * N

  let tongDt = 0
  let tongCp = 0
  let tongCl = 0
  const rows: Row[] = sorted.map((x, idx) => {
    const d = x.date.getDate()
    const cpHd = idx === N - 1 ? cpHdMoiNgay + cpHdDu : cpHdMoiNgay
    const cpNgay = x.gv + cpHd
    const clNgay = x.dt - cpNgay
    tongDt += x.dt
    tongCp += cpNgay
    tongCl += clNgay
    return {
      ngay: `${pad(d)}/${pad(thang)}/2026`,
      so: `BH26${pad(thang)}-${pad(d)}`,
      dienGiai: `Doanh thu và chi phí ngày ${pad(d)}/${pad(thang)}`,
      dt: x.dt,
      cp: cpNgay,
      cl: clNgay,
    }
  })
  rows.push({
    dienGiai: 'Cộng',
    dt: tongDt,
    cp: tongCp,
    cl: tongCl,
    _t: 1,
  })
  return rows
}

// ── 10.4.2 Sổ theo dõi vốn chủ sở hữu (TK 411, 421) ──
const cols1042: Col[] = [
  { k: 'ngay', t: 'Ngày', w: 95 },
  { k: 'so', t: 'Số CT', cls: 'code', w: 120 },
  { k: 'dienGiai', t: 'Diễn giải' },
  { k: 'tk', t: 'Tài khoản', c: true, w: 90 },
  { k: 'tang', t: 'Tăng (Có)', num: true },
  { k: 'giam', t: 'Giảm (Nợ)', num: true },
  { k: 'du', t: 'Số dư', num: true },
]

function rows1042(thang: number): Row[] {
  const sc = soCai(thang)
  const du411_0 = -sc.mo['411']
  const du421_0 = -sc.mo['421']
  const rows: Row[] = [
    { dienGiai: 'Số dư đầu kỳ - Vốn đầu tư của chủ sở hữu', tk: '411', du: du411_0, _b: 1 },
    { dienGiai: 'Số dư đầu kỳ - Lợi nhuận sau thuế chưa phân phối', tk: '421', du: du421_0, _b: 1 },
  ]
  let tongTang = 0
  let tongGiam = 0
  const btKc = sc.bt.find(b => (b[0] === '911' && b[1] === '421') || (b[0] === '421' && b[1] === '911'))
  if (btKc) {
    const isLai = btKc[0] === '911' && btKc[1] === '421'
    const tang = isLai ? btKc[2] : 0
    const giam = isLai ? 0 : btKc[2]
    tongTang += tang
    tongGiam += giam
    const ngay = thang === 10 ? '07/10/2026' : `30/${pad(thang)}/2026`
    const du421 = du421_0 + tang - giam
    rows.push({
      ngay,
      so: `PKC26${pad(thang)}-0042`,
      dienGiai: 'Kết chuyển lợi nhuận sau thuế chưa phân phối kỳ này',
      tk: '421',
      tang,
      giam,
      du: du421,
    })
  }
  rows.push({
    dienGiai: 'Cộng phát sinh',
    tang: tongTang,
    giam: tongGiam,
    _t: 1,
  })
  rows.push({
    dienGiai: 'Số dư cuối kỳ - Vốn đầu tư của chủ sở hữu',
    tk: '411',
    du: -sc.cuoi['411'],
    _t: 1,
  })
  rows.push({
    dienGiai: 'Số dư cuối kỳ - Lợi nhuận sau thuế chưa phân phối',
    tk: '421',
    du: -sc.cuoi['421'],
    _t: 1,
  })
  return rows
}

// ── 2.2.8 Tổng hợp quỹ tiền ──
/** Bấm tên quỹ mở Sổ quỹ tiền mặt hoặc Sổ ngân hàng, lọc sẵn quỹ đó, cùng kỳ (T185) */
const moSoQuy = (x: Row) => createElement(Link, {
  to: `/app/bao-cao/${x._so}`, className: 'bc-mo-so', title: `Xem ${x._so === '2-2-1' ? 'Sổ quỹ tiền mặt' : 'Sổ ngân hàng'}`,
  onClick: () => datLocDaXem(`/app/bao-cao/${x._so}`, { locQuy: [x.locQuy] }, String(x._ky)),
}, x.tenQuy)
const cols228: Col[] = [
  { k: 'ma', t: 'Mã', cls: 'code', w: 100 },
  { k: 'tenQuy', t: 'Tên quỹ', r: x => x._so ? moSoQuy(x) : x.tenQuy },
  { k: 'dau', t: 'Dư đầu kỳ', num: true },
  { k: 'thu', t: 'Thu', num: true },
  { k: 'chi', t: 'Chi', num: true },
  { k: 'cuoi', t: 'Dư cuối kỳ', num: true },
]

function rows228(thang: number): Row[] {
  const sc = soCai(thang)
  const moTm = sc.mo['1111'] ?? 0
  const noTm = sc.no['1111'] ?? 0
  const coTm = sc.co['1111'] ?? 0

  const moNh = sc.mo['1121'] ?? 0
  const noNh = sc.no['1121'] ?? 0
  const coNh = sc.co['1121'] ?? 0

  const tmQ1_dau = Math.round(moTm * 0.45)
  const tmQ1_thu = Math.round(noTm * 0.45)
  const tmQ1_chi = Math.round(coTm * 0.45)
  const tmQ1_cuoi = tmQ1_dau + tmQ1_thu - tmQ1_chi

  const tmQ5_dau = Math.round(moTm * 0.3)
  const tmQ5_thu = Math.round(noTm * 0.3)
  const tmQ5_chi = Math.round(coTm * 0.3)
  const tmQ5_cuoi = tmQ5_dau + tmQ5_thu - tmQ5_chi

  const tmTd_dau = moTm - tmQ1_dau - tmQ5_dau
  const tmTd_thu = noTm - tmQ1_thu - tmQ5_thu
  const tmTd_chi = coTm - tmQ1_chi - tmQ5_chi
  const tmTd_cuoi = tmTd_dau + tmTd_thu - tmTd_chi

  const vcb_dau = Math.round(moNh * 0.65)
  const vcb_thu = Math.round(noNh * 0.65)
  const vcb_chi = Math.round(coNh * 0.65)
  const vcb_cuoi = vcb_dau + vcb_thu - vcb_chi

  const tcb_dau = moNh - vcb_dau
  const tcb_thu = noNh - vcb_thu
  const tcb_chi = coNh - vcb_chi
  const tcb_cuoi = tcb_dau + tcb_thu - tcb_chi

  // Tên quỹ trùng danh sách bộ lọc Quỹ tiền của sổ quỹ, sổ ngân hàng để bấm mở sổ lọc đúng quỹ (T185)
  const quyTm = (ngan: string) => ({ tenQuy: tenQuyTm(ngan), locQuy: tenQuyTm(ngan), _so: '2-2-1', _ky: thang })
  const quyNh = (i: number) => ({ tenQuy: tenTkNh(TK_NGAN_HANG[i]), locQuy: tenTkNh(TK_NGAN_HANG[i]), _so: '2-2-3', _ky: thang })
  const ds: Row[] = [
    { ma: 'TM-Q1', ...quyTm(CUA_HANG[0].ngan), dau: tmQ1_dau, thu: tmQ1_thu, chi: tmQ1_chi, cuoi: tmQ1_cuoi },
    { ma: 'TM-Q5', ...quyTm(CUA_HANG[1].ngan), dau: tmQ5_dau, thu: tmQ5_thu, chi: tmQ5_chi, cuoi: tmQ5_cuoi },
    { ma: 'TM-TD', ...quyTm(CUA_HANG[2].ngan), dau: tmTd_dau, thu: tmTd_thu, chi: tmTd_chi, cuoi: tmTd_cuoi },
    { ma: 'VCB-001', ...quyNh(0), dau: vcb_dau, thu: vcb_thu, chi: vcb_chi, cuoi: vcb_cuoi },
    { ma: 'TCB-002', ...quyNh(1), dau: tcb_dau, thu: tcb_thu, chi: tcb_chi, cuoi: tcb_cuoi },
  ]

  const tongDau = ds.reduce((a, x) => a + x.dau, 0)
  const tongThu = ds.reduce((a, x) => a + x.thu, 0)
  const tongChi = ds.reduce((a, x) => a + x.chi, 0)
  const tongCuoi = ds.reduce((a, x) => a + x.cuoi, 0)

  ds.push({
    tenQuy: 'Tổng cộng',
    dau: tongDau,
    thu: tongThu,
    chi: tongChi,
    cuoi: tongCuoi,
    _t: 1,
  })

  return ds
}

// ── 2.2.9 Báo cáo dòng tiền ──
// Nhóm chỉ tiêu, cột theo iFaster (T185): Kỳ này chia Tổng, Tiền mặt, Ngân hàng; Kỳ trước. Khoản iFaster không tách (lương, lãi vay, nộp tiền mặt vào ngân hàng...) vào Thu khác, Chi khác để tiền cuối kỳ khớp sổ
const cols229: Col[] = [
  { k: 'chiTieu', t: 'Chỉ tiêu' },
  { k: 'tongNay', t: 'Tổng kỳ này', num: true, nhom: 'Kỳ này' },
  { k: 'tienMat', t: 'Tiền mặt', num: true, nhom: 'Kỳ này' },
  { k: 'nganHang', t: 'Ngân hàng', num: true, nhom: 'Kỳ này' },
  { k: 'kyTruoc', t: 'Kỳ trước', num: true },
]

type DongTien = Record<'dau' | 'thuBh' | 'thuKh' | 'thuNcc' | 'thuKhac' | 'chiMh' | 'chiNcc' | 'chiKh' | 'chiKhac', [tm: number, nh: number]>

function tinhDongTien(thang: number): DongTien {
  const sc = soCai(thang)
  const d: DongTien = {
    dau: [sc.mo['1111'] ?? 0, sc.mo['1121'] ?? 0],
    thuBh: [0, 0], thuKh: [0, 0], thuNcc: [0, 0], thuKhac: [0, 0], chiMh: [0, 0], chiNcc: [0, 0], chiKh: [0, 0], chiKhac: [0, 0],
  }
  const app = sc.bt.filter(b => b[3] === 'thu' && b[0] === '1121').at(-1)   // tiền ứng dụng giao hàng trả sau: thu công nợ khách hàng
  const muaHang = sc.bt.filter(b => b[3] === 'trancc')[0]                     // trả tiền hàng mua; lần trả sau là trả nhà cung cấp dịch vụ
  for (const b of sc.bt) {
    const [tkNo, tkCo, tien, nhom] = b
    const thu = tkNo === '1111' ? 0 : tkNo === '1121' ? 1 : -1
    const chi = tkCo === '1111' ? 0 : tkCo === '1121' ? 1 : -1
    if (thu >= 0) {
      const k = tkCo === '131' ? (b === app ? 'thuKh' : 'thuBh') : tkCo === '331' ? 'thuNcc' : 'thuKhac'
      d[k][thu as 0 | 1] += tien
    }
    if (chi >= 0) {
      const k = tkNo === '331' ? (b === muaHang ? 'chiMh' : 'chiNcc') : tkNo === '131' ? 'chiKh' : nhom === 'mua' ? 'chiMh' : 'chiKhac'
      d[k][chi as 0 | 1] += tien
    }
  }
  return d
}

function rows229(thang: number): Row[] {
  const nay = tinhDongTien(thang)
  const truoc = tinhDongTien(thang === 8 ? 7 : thang - 1)
  const cong = (d: DongTien, ...ks: (keyof DongTien)[]): [number, number] => [ks.reduce((a, x) => a + d[x][0], 0), ks.reduce((a, x) => a + d[x][1], 0)]
  const THU: (keyof DongTien)[] = ['thuBh', 'thuKh', 'thuNcc', 'thuKhac']
  const CHI: (keyof DongTien)[] = ['chiMh', 'chiNcc', 'chiKh', 'chiKhac']
  const tinh = (d: DongTien) => {
    const thu = cong(d, ...THU), chi = cong(d, ...CHI)
    const thuan: [number, number] = [thu[0] - chi[0], thu[1] - chi[1]]
    return { dau: d.dau, thu, chi, thuan, cuoi: [d.dau[0] + thuan[0], d.dau[1] + thuan[1]] as [number, number] }
  }
  const n = tinh(nay), t = tinh(truoc)
  const dong = (chiTieu: string, v: [number, number], vTr: [number, number], co: Row = {}): Row =>
    ({ chiTieu, tienMat: v[0], nganHang: v[1], tongNay: v[0] + v[1], kyTruoc: vTr[0] + vTr[1], ...co })
  const con = (chiTieu: string, k: keyof DongTien) => dong(chiTieu, nay[k], truoc[k], { _i: 1 })
  return [
    dong('I. Tiền đầu kỳ', n.dau, t.dau, { _b: 1 }),
    dong('Tiền mặt', [n.dau[0], 0], [t.dau[0], 0], { _i: 1 }),
    dong('Tiền gửi ngân hàng', [0, n.dau[1]], [0, t.dau[1]], { _i: 1 }),
    dong('II. Tổng tiền thu trong kỳ', n.thu, t.thu, { _b: 1 }),
    con('Thu bán hàng, cung cấp dịch vụ', 'thuBh'),
    con('Thu công nợ khách hàng', 'thuKh'),
    con('Thu từ nhà cung cấp', 'thuNcc'),
    con('Thu khác', 'thuKhac'),
    dong('III. Tổng tiền chi trong kỳ', n.chi, t.chi, { _b: 1 }),
    con('Chi mua hàng, nguyên vật liệu', 'chiMh'),
    con('Chi trả nhà cung cấp', 'chiNcc'),
    con('Chi trả khách hàng', 'chiKh'),
    con('Chi khác', 'chiKhac'),
    dong('IV. Dòng tiền thuần (II - III)', n.thuan, t.thuan, { _b: 1 }),
    dong('V. Tiền cuối kỳ (I + IV)', n.cuoi, t.cuoi, { _b: 1, _t: 1 }),
  ]
}

// ── 10.4.3 Sổ chi phí ──
const cols1043: Col[] = [
  { k: 'so', t: 'Số chứng từ', cls: 'code', w: 130 },
  { k: 'ngay', t: 'Ngày chứng từ', w: 95 },
  { k: 'nd', t: 'Nội dung' },
  { k: 'lyDo', t: 'Lý do', w: 160 },   // lý do chi lấy ở danh mục Lý do thu, chi (T221)
  { k: 'cp', t: 'Chi phí phát sinh', num: true },
]

const DS_CHI_PHI = [
  { kmcp: 'Thuê mặt bằng Lê Lợi', nhomCp: 'Chi phí mặt bằng', lyDo: 'Chi tiền thuê nhà', nd: 'Chi tiền thuê mặt bằng cửa hàng Lê Lợi', cp: 65_000_000, ngay: 5 },
  { kmcp: 'Thuê mặt bằng Nguyễn Trãi', nhomCp: 'Chi phí mặt bằng', lyDo: 'Chi tiền thuê nhà', nd: 'Chi tiền thuê mặt bằng cửa hàng Nguyễn Trãi', cp: 42_000_000, ngay: 5 },
  { kmcp: 'Thuê mặt bằng Thảo Điền', nhomCp: 'Chi phí mặt bằng', lyDo: 'Chi tiền thuê nhà', nd: 'Chi tiền thuê mặt bằng cửa hàng Thảo Điền', cp: 55_000_000, ngay: 6 },
  { kmcp: 'Tiền điện', nhomCp: 'Chi phí tiện ích', lyDo: 'Chi phí khác', nd: 'Thanh toán tiền điện 3 cửa hàng kỳ này', cp: 18_500_000, ngay: 10 },
  { kmcp: 'Tiền nước', nhomCp: 'Chi phí tiện ích', lyDo: 'Chi phí khác', nd: 'Thanh toán hoá đơn tiền nước sinh hoạt', cp: 4_200_000, ngay: 11 },
  { kmcp: 'Tiền gas công nghiệp', nhomCp: 'Chi phí tiện ích', lyDo: 'Chi phí khác', nd: 'Chi tiền đổi gas bếp công nghiệp', cp: 8_900_000, ngay: 12 },
  { kmcp: 'Lương nhân viên bếp', nhomCp: 'Chi phí nhân công', lyDo: 'Thanh toán tiền lương', nd: 'Chi trả lương nhân viên bộ phận bếp', cp: 78_000_000, ngay: 15 },
  { kmcp: 'Lương nhân viên phục vụ', nhomCp: 'Chi phí nhân công', lyDo: 'Thanh toán tiền lương', nd: 'Chi trả lương nhân viên phục vụ bàn', cp: 52_000_000, ngay: 15 },
  { kmcp: 'Lương quản lý cửa hàng', nhomCp: 'Chi phí nhân công', lyDo: 'Thanh toán tiền lương', nd: 'Chi trả lương quản lý và giám sát ca', cp: 36_000_000, ngay: 15 },
  { kmcp: 'Quảng cáo Facebook & TikTok', nhomCp: 'Chi phí bán hàng', lyDo: 'Chi phí khác', nd: 'Chi phí chạy chiến dịch quảng cáo món mới', cp: 25_000_000, ngay: 18 },
  { kmcp: 'Phí giao hàng Grab & ShopeeFood', nhomCp: 'Chi phí bán hàng', lyDo: 'Chi phí khác', nd: 'Chi phí chiết khấu ứng dụng giao thức ăn', cp: 14_600_000, ngay: 20 },
  { kmcp: 'Dụng cụ vệ sinh & hoá chất', nhomCp: 'Chi phí quản lý', lyDo: 'Chi phí công cụ dụng cụ', nd: 'Mua sắm hoá chất tẩy rửa và vệ sinh', cp: 5_400_000, ngay: 22 },
  { kmcp: 'Văn phòng phẩm & in ấn', nhomCp: 'Chi phí quản lý', lyDo: 'Chi phí khác', nd: 'Chi tiền in thực đơn và giấy tờ quản lý', cp: 3_200_000, ngay: 25 },
]

function rows1043(thang: number, _cn?: string, _loc?: Record<string, string[]>, _tyLe?: boolean, goi?: Goi): Row[] {
  // Sổ chi phí chỉ lấy khoản có lý do được tích là chi phí ở danh mục Lý do nghiệp vụ (T231)
  const filtered = DS_CHI_PHI.filter(x => (thang !== 10 || x.ngay <= 7) && LY_CHI_PHI.includes(x.lyDo))
  let tongCp = 0
  const rows: Row[] = filtered.map((x, idx) => {
    tongCp += x.cp
    return {
      so: `PC26${pad(thang)}-${pad(idx + 1, 4)}`,
      ngay: `${pad(x.ngay)}/${pad(thang)}/2026`,
      nd: x.nd,
      lyDo: x.lyDo,
      kmcp: x.kmcp,
      nhomCp: x.nhomCp,
      cp: x.cp,
    }
  })
  // Hoá đơn mua hàng không qua kho có lý do là chi phí (T821): số tiền trước thuế, lý do của hoá đơn
  hoaDonMuaChiPhiThang(thang).forEach(r => {
    const cp = Number(r.tien ?? 0)
    tongCp += cp
    rows.push({ so: String(r.so), ngay: String(r.ngay).split(' ')[0], nd: String(r.dienGiai ?? ''), lyDo: String(r._lyDo), kmcp: String(r.dienGiai ?? ''), nhomCp: 'Hoá đơn mua hàng', cp })
  })
  // Lý do Chi phí phân bổ nhiều kỳ không lấy phiếu chi, lấy số phân bổ từng tháng của thẻ chi phí, ghi ngày cuối tháng (T700)
  const cuoi = `${pad(new Date(2026, thang, 0).getDate())}/${pad(thang)}/2026`
  phanBoTrongThang(thang, goi).forEach(r => {
    const ten = String(r.ten), cp = Number(r.kyNay)
    tongCp += cp
    rows.push({
      so: String(r.soThe), ngay: cuoi, nd: `Phân bổ tháng ${thang}/2026: ${ten}`,
      lyDo: /thuê|tiền nhà/i.test(ten) ? 'Chi tiền thuê nhà' : 'Chi phí chờ phân bổ',
      kmcp: String(r.loai), nhomCp: 'Chi phí phân bổ', cp,
    })
  })
  rows.push({
    nd: 'Tổng cộng',
    cp: tongCp,
    _t: 1,
  })
  return rows
}

// ── 10.4.4 Bảng kê chi phí phân bổ nhiều kỳ: mỗi dòng chi tiết của thẻ một hàng (T934) ──
const cols1044: Col[] = [
  { k: 'soThe', t: 'Mã thẻ', cls: 'code', w: 130 },
  { k: 'ten', t: 'Tên mục chi phí' },
  { k: 'loai', t: 'Loại thẻ', w: 140 },
  { k: 'soKy', t: 'Số tháng PB', num: true, w: 90 },
  { k: 'kyDaPb', t: 'Số tháng đã PB', num: true, w: 100 },
  { k: 'kyCon', t: 'Số tháng còn lại', num: true, w: 100 },
  { k: 'nguyenGia', t: 'Nguyên giá', num: true },
  { k: 'daPb', t: 'Đã PB tới đầu kỳ', num: true },
  { k: 'dauKy', t: 'Giá trị đầu kỳ', num: true },
  { k: 'kyNay', t: 'Phân bổ trong kỳ', num: true },
  { k: 'luyKe', t: 'Giá trị phân bổ luỹ kế', num: true },
  { k: 'con', t: 'Giá trị còn lại', num: true },
]

// Chỉ dòng còn giá trị đầu kỳ, đầu kỳ đã hết phân bổ thì bỏ; cuối bảng có dòng Tổng cộng các cột giá trị
function rows1044(thang: number, cn?: string, loc?: Record<string, string[]>, _tyLe?: boolean, goi?: Goi): Row[] {
  // Cửa hàng chọn trên thanh trên, hoặc ô lọc Cửa hàng khi xem tất cả cửa hàng (tên cửa hàng trên thẻ)
  const chon = cn ? CUA_HANG.filter(c => c.id === cn).map(c => c.ten) : chonCuaHang(loc ?? {})
  const ds = bangKePhanBoThang(thang, goi).filter(r => Number(r.dauKy) > 0 && (!chon.length || chon.includes(String(r.cn))))
  const tong = (k: string) => ds.reduce((s, r) => s + Number(r[k] ?? 0), 0)
  return [...ds, { ten: 'Tổng cộng', nguyenGia: tong('nguyenGia'), daPb: tong('daPb'), dauKy: tong('dauKy'), kyNay: tong('kyNay'), luyKe: tong('luyKe'), con: tong('con'), _t: 1 }]
}

export const SO_BO_SUNG: Record<string, ReportCfg> = {
  '2.2.6': { kieu: 'bangke', cols: cols226, rows: rows226 },
  '2.2.7': { kieu: 'bangke', cols: cols227, rows: rows227 },
  '2.2.8': { kieu: 'bangke', cols: cols228, rows: rows228 },
  '2.2.9': { kieu: 'bangke', cols: cols229, rows: rows229 },
  '3.2.5': { kieu: 'bangke', cols: cols325, rows: rows325 },
  '5.2.8': { kieu: 'bangke', cols: cols528, rows: rows528 },
  '6.2.4': { kieu: 'bangke', cols: cols624, rows: rows624 },
  '6.2.5': { kieu: 'bangke', cols: cols625, rows: rows625 },
  '7.2.3': { kieu: 'bangke', cols: cols723, rows: rows723 },
  '7.2.4': { kieu: 'bangke', theoCn: true, cols: cols724, rows: rows724 },
  '10.4.1': { kieu: 'bangke', cols: cols1041, rows: rows1041 },
  '10.4.2': { kieu: 'bangke', cols: cols1042, rows: rows1042 },
  '10.4.3': { kieu: 'bangke', cols: cols1043, rows: rows1043 },
  '10.4.4': { kieu: 'bangke', theoCn: true, cols: cols1044, rows: rows1044 },
}
