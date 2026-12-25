// Ba báo cáo TSCĐ (7.2.1, 7.2.2, 7.2.5) tính từ kho phiếu và công thức khấu hao (T1131).
import type { Col, ReportCfg, Row } from '../types'
import type { CheDo } from '../../app/che-do'
import type { Goi } from '../../app/plan'
import { CUA_HANG } from '../../data/mock'
import { tinhTrang, type BienDong, type KyTs, type TaiSan } from '../../data/tai-san'
import { money } from '../../ui/format'
import { chonCuaHang } from '../bao-cao/danh-sach'
import { dsBienDong, dsPhieuTs, dsTaiSan, khDaTinh, soDaTinh, thangTinhMoiNhat } from './kho-ts'
import { LOAI_MAU, loaiTheoMa, tkCuaThe } from './loai-ts'

const TK_CHI_PHI = ['6421', '6422', '6424', '6427', '6428', '641', '6414', '6417', '627', '6274', '154']

const pad2 = (n: number) => String(n).padStart(2, '0')

function ngayCuoiThang(thang: number, nam: number): string {
  const d = new Date(nam, thang, 0).getDate()
  return `${pad2(d)}/${pad2(thang)}/${nam}`
}

const kySo = (k: KyTs) => k.nam * 12 + k.thang
const kyTruoc = (k: KyTs): KyTs => (k.thang === 1 ? { thang: 12, nam: k.nam - 1 } : { thang: k.thang - 1, nam: k.nam })
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`

function ngayThanhSo(s: string): number {
  const [d, m, y] = s.split('/').map(Number)
  return y * 10000 + m * 100 + d
}

function trongKy(ngay: string, k: KyTs): boolean {
  const [, m, y] = ngay.split('/').map(Number)
  return m === k.thang && y === k.nam
}

function chIdCua(cn?: string): string | undefined {
  if (!cn) return undefined
  return CUA_HANG.find(c => c.ten === cn || c.id === cn)?.id ?? cn
}

function khTheoCh(ts: TaiSan, k: KyTs, chId?: string): number {
  return khDaTinh(ts, k, chId)
}

function dsLoaiTheoThuTu(ds: TaiSan[]): string[] {
  const thuTu = LOAI_MAU.map(l => l.ma)
  for (const ts of ds) {
    if (!thuTu.includes(ts.loai)) thuTu.push(ts.loai)
  }
  return thuTu
}

function tenLoaiTs(ma: string, cheDo: CheDo): string {
  return loaiTheoMa(ma, cheDo)?.ten ?? LOAI_MAU.find(l => l.ma === ma)?.ten ?? ma
}

function soThangHieuLuc(ts: TaiSan, bd: BienDong[], ngayCuoiSo: number): number {
  let kq = ts.soThang
  let moiNhat = 0
  for (const b of bd) {
    const ngay = ngayThanhSo(b.ngay)
    if (b.ma === ts.ma && b.kieu === 'dg' && ngay <= ngayCuoiSo && ngay >= moiNhat) {
      kq = b.soThangMoi
      moiNhat = ngay
    }
  }
  return kq
}

const cols721: Col[] = [
  { k: 'soTang', t: 'Số CT', cls: 'code', w: 95, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'ngayTang', t: 'Ngày CT', c: true, w: 90, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'ten', t: 'Tên, đặc điểm, ký hiệu TSCĐ', w: 200, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'nuocSx', t: 'Nước SX', c: true, w: 70, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'thangSd', t: 'Tháng năm SD', c: true, w: 85, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'soHieu', t: 'Số hiệu', cls: 'code', w: 75, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'nguyenGia', t: 'Nguyên giá', num: true, w: 115, nhom: 'Ghi tăng tài sản cố định' },
  { k: 'soThang', t: 'Số tháng', c: true, w: 70, nhom: 'Khấu hao tài sản cố định' },
  { k: 'mucKh', t: 'Mức tháng', num: true, w: 105, nhom: 'Khấu hao tài sản cố định' },
  { k: 'luyKe', t: 'Luỹ kế tới kỳ', num: true, w: 115, nhom: 'Khấu hao tài sản cố định' },
  { k: 'soGiam', t: 'Số CT', cls: 'code', w: 95, nhom: 'Ghi giảm tài sản cố định' },
  { k: 'ngayGiam', t: 'Ngày CT', c: true, w: 90, nhom: 'Ghi giảm tài sản cố định' },
  { k: 'lyDoGiam', t: 'Lý do giảm', w: 120, nhom: 'Ghi giảm tài sản cố định' },
  { k: 'conLai', t: 'Còn lại', num: true, w: 115 },
]

function rows721(
  thang: number,
  cn?: string,
  loc?: Record<string, string[]>,
  _tyLe?: boolean,
  _goi?: Goi,
  cheDo: CheDo = 'TT133',
): Row[] {
  const moiNhat = thangTinhMoiNhat()
  const kyXem: KyTs = { thang, nam: moiNhat.nam || 2026 }
  const chuaTinh = kySo(kyXem) > kySo(moiNhat)
  const kyHm = chuaTinh ? moiNhat : kyXem
  const ngayCuoiXem = ngayCuoiThang(kyXem.thang, kyXem.nam)
  const ngayDauXemSo = kyXem.nam * 10000 + kyXem.thang * 100 + 1
  const ngayCuoiXemSo = ngayThanhSo(ngayCuoiXem)
  const chId = chIdCua(cn)
  const phieuTs = dsPhieuTs()
  const taiSan = dsTaiSan()
  const bd = dsBienDong()
  const nhieuCh = chonCuaHang(loc ?? {}).length >= 2

  const rows: Row[] = []
  if (chuaTinh) rows.push({ ten: `Tháng ${fmtKy(kyXem)} chưa tính khấu hao.`, _b: 1 })

  let tongNg = 0
  let tongMuc = 0
  let tongLk = 0
  let tongCl = 0

  for (const loai of dsLoaiTheoThuTu(taiSan)) {
    const dongNhom: Row[] = []
    let nhomNg = 0
    let nhomMuc = 0
    let nhomLk = 0
    let nhomCl = 0

    for (const ts of taiSan) {
      if (ts.loai !== loai) continue
      if (ngayThanhSo(ts.ngayTang) > ngayCuoiXemSo) continue
      const tl = bd.find(b => b.ma === ts.ma && b.kieu === 'tl')
      if (tl && ngayThanhSo(tl.ngay) < ngayDauXemSo) continue

      const ttCuoi = tinhTrang(ts, bd, ngayCuoiXem)
      const mucKh = chuaTinh ? 0 : khTheoCh(ts, kyXem, chId)
      const oCuoi = !chId || ttCuoi.ch === chId
      if (!oCuoi && mucKh === 0) continue

      const nguyenGia = oCuoi ? ttCuoi.nguyenGia : 0
      const tlTrongKy = Boolean(tl && trongKy(tl.ngay, kyXem))
      const luyKeTinh = tlTrongKy
        ? (chuaTinh ? soDaTinh(ts, kyHm).haoMon : soDaTinh(ts, kyTruoc(kyXem)).haoMon + khDaTinh(ts, kyXem))
        : soDaTinh(ts, kyHm).haoMon
      const luyKe = oCuoi ? luyKeTinh : 0
      const conLai = nguyenGia - luyKe
      const phieuTang = phieuTs.find(r => r._ts?.ma === ts.ma)
      const tlKy = tl && trongKy(tl.ngay, kyXem) && oCuoi ? tl : undefined

      nhomNg += nguyenGia
      nhomMuc += mucKh
      nhomLk += luyKe
      nhomCl += conLai

      dongNhom.push({
        soTang: phieuTang?.so ?? '',
        ngayTang: phieuTang?.ngay ?? ts.ngayTang,
        ten: ts.ten,
        nuocSx: ts.nuocSx ?? '',
        thangSd: ts.ngayKh.slice(3),
        soHieu: ts.ma,
        nguyenGia,
        soThang: String(soThangHieuLuc(ts, bd, ngayCuoiXemSo)),
        mucKh,
        luyKe,
        soGiam: tlKy?.so ?? '',
        ngayGiam: tlKy?.ngay ?? '',
        lyDoGiam: tlKy ? 'Thanh lý TSCĐ' : '',
        conLai,
        _tk: `${loai}.${ts.ma}`,
      })
    }

    if (!nhieuCh && dongNhom.length === 0) continue

    const tenLoai = tenLoaiTs(loai, cheDo)
    rows.push({ ten: tenLoai, _b: 1, _nhom: 1 })
    rows.push(...dongNhom)
    rows.push({
      ten: `Cộng ${tenLoai}`,
      nguyenGia: nhomNg,
      mucKh: nhomMuc,
      luyKe: nhomLk,
      conLai: nhomCl,
      _b: 1,
      _nhom: 1,
      _tk: loai,
    })

    tongNg += nhomNg
    tongMuc += nhomMuc
    tongLk += nhomLk
    tongCl += nhomCl
  }

  rows.push({
    ten: 'Tổng cộng',
    nguyenGia: tongNg,
    mucKh: tongMuc,
    luyKe: tongLk,
    conLai: tongCl,
    _t: 1,
  })
  return rows
}

const cols722: Col[] = [
  { k: 'loai', t: 'Loại tài sản', w: 185 },
  { k: 'ngDau', t: 'Đầu kỳ', num: true, w: 115, nhom: 'Nguyên giá' },
  { k: 'ngTang', t: 'Tăng', num: true, w: 105, nhom: 'Nguyên giá' },
  { k: 'ngGiam', t: 'Giảm', num: true, w: 105, nhom: 'Nguyên giá' },
  { k: 'ngCuoi', t: 'Cuối kỳ', num: true, w: 115, nhom: 'Nguyên giá' },
  { k: 'hmDau', t: 'Đầu kỳ', num: true, w: 115, nhom: 'Hao mòn luỹ kế' },
  { k: 'hmTang', t: 'Tăng', num: true, w: 105, nhom: 'Hao mòn luỹ kế' },
  { k: 'hmGiam', t: 'Giảm', num: true, w: 105, nhom: 'Hao mòn luỹ kế' },
  { k: 'hmCuoi', t: 'Cuối kỳ', num: true, w: 115, nhom: 'Hao mòn luỹ kế' },
  { k: 'conLai', t: 'Còn lại cuối kỳ', num: true, w: 115 },
]

function rows722(
  thang: number,
  cn?: string,
  _loc?: Record<string, string[]>,
  _tyLe?: boolean,
  _goi?: Goi,
  cheDo: CheDo = 'TT133',
): Row[] {
  const moiNhat = thangTinhMoiNhat()
  const kyXem: KyTs = { thang, nam: moiNhat.nam || 2026 }
  const chuaTinh = kySo(kyXem) > kySo(moiNhat)
  const kyTruocXem = kyTruoc(kyXem)
  const ngayDauXemSo = kyXem.nam * 10000 + kyXem.thang * 100 + 1
  const ngayCuoiTruoc = ngayCuoiThang(kyTruocXem.thang, kyTruocXem.nam)
  const ngayCuoiXem = ngayCuoiThang(kyXem.thang, kyXem.nam)
  const ngayCuoiXemSo = ngayThanhSo(ngayCuoiXem)
  const kyHmTruoc = kySo(kyTruocXem) > kySo(moiNhat) ? moiNhat : kyTruocXem
  const ngayHmTruoc = kySo(kyTruocXem) > kySo(moiNhat) ? ngayCuoiThang(moiNhat.thang, moiNhat.nam) : ngayCuoiTruoc
  const kyHmCuoi = chuaTinh ? moiNhat : kyXem
  const chId = chIdCua(cn)
  const taiSan = dsTaiSan()
  const bd = dsBienDong()

  const rows: Row[] = []
  if (chuaTinh) rows.push({ loai: `Tháng ${fmtKy(kyXem)} chưa tính khấu hao.`, _b: 1 })

  const tong: Record<string, number> = {
    ngDau: 0, ngTang: 0, ngGiam: 0, ngCuoi: 0,
    hmDau: 0, hmTang: 0, hmGiam: 0, hmCuoi: 0,
    conLai: 0,
  }

  for (const loai of dsLoaiTheoThuTu(taiSan)) {
    const r: Record<string, number> = {
      ngDau: 0, ngTang: 0, ngGiam: 0, ngCuoi: 0,
      hmDau: 0, hmTang: 0, hmGiam: 0, hmCuoi: 0,
      conLai: 0,
    }
    let coTs = false

    for (const ts of taiSan) {
      if (ts.loai !== loai) continue
      if (ngayThanhSo(ts.ngayTang) > ngayCuoiXemSo) continue
      const tl = bd.find(b => b.ma === ts.ma && b.kieu === 'tl')
      if (tl && ngayThanhSo(tl.ngay) < ngayDauXemSo) continue
      coTs = true

      const coDauKy = ngayThanhSo(ts.ngayTang) < ngayDauXemSo
      const ttDau = coDauKy ? tinhTrang(ts, bd, ngayHmTruoc) : undefined
      const ttCuoi = tinhTrang(ts, bd, ngayCuoiXem)
      const tlKy = Boolean(tl && trongKy(tl.ngay, kyXem))
      const kh = chuaTinh ? 0 : khTheoCh(ts, kyXem, chId)

      let ngDau = 0
      let ngTang = 0
      let ngGiam = 0
      let ngCuoi = 0
      let hmDau = 0
      let hmTang = 0
      let hmGiam = 0
      let hmCuoi = 0

      if (!chId) {
        ngDau = coDauKy && ttDau ? ttDau.nguyenGia : 0
        ngCuoi = tlKy ? 0 : ttCuoi.nguyenGia
        const deltaNg = ngCuoi - ngDau
        if (tlKy) {
          ngGiam = ttCuoi.nguyenGia
          if (coDauKy && ttDau && ttCuoi.nguyenGia > ttDau.nguyenGia) {
            ngTang = ttCuoi.nguyenGia - ttDau.nguyenGia
          }
        } else {
          ngTang = deltaNg > 0 ? deltaNg : 0
          ngGiam = deltaNg < 0 ? -deltaNg : 0
        }
        hmDau = coDauKy ? soDaTinh(ts, kyHmTruoc).haoMon : 0
        hmTang = kh
        hmGiam = tlKy ? hmDau + hmTang : 0
        hmCuoi = tlKy ? 0 : soDaTinh(ts, kyHmCuoi).haoMon
      } else {
        const oDau = Boolean(coDauKy && ttDau && ttDau.ch === chId)
        const oCuoi = !tlKy && ttCuoi.ch === chId
        ngDau = oDau && ttDau ? ttDau.nguyenGia : 0
        ngCuoi = oCuoi ? ttCuoi.nguyenGia : 0
        const deltaNg = ngCuoi - ngDau
        ngTang = deltaNg > 0 ? deltaNg : 0
        ngGiam = deltaNg < 0 ? -deltaNg : 0

        hmDau = oDau ? soDaTinh(ts, kyHmTruoc).haoMon : 0
        hmCuoi = oCuoi ? soDaTinh(ts, kyHmCuoi).haoMon : 0
        // Chuyển tới, chuyển đi, thanh lý trong tháng: cột Giảm lấy phần còn lại để đầu + tăng - giảm = cuối
        hmTang = oCuoi ? Math.max(kh, hmCuoi - hmDau) : kh
        hmGiam = hmDau + hmTang - hmCuoi
      }

      const conLai = ngCuoi - hmCuoi
      r.ngDau += ngDau
      r.ngTang += ngTang
      r.ngGiam += ngGiam
      r.ngCuoi += ngCuoi
      r.hmDau += hmDau
      r.hmTang += hmTang
      r.hmGiam += hmGiam
      r.hmCuoi += hmCuoi
      r.conLai += conLai
    }

    if (!coTs) continue
    for (const k of Object.keys(tong)) tong[k] += r[k]
    rows.push({ loai: tenLoaiTs(loai, cheDo), ...r })
  }

  rows.push({ loai: 'Tổng cộng', ...tong, _t: 1 })
  return rows
}

const fmtSo = (k: string) => (row: Row) => {
  const v = row[k]
  if (typeof v !== 'number') return v
  return v === 0 && !row._z ? '' : money(v)
}

const cols725: Col[] = [
  { k: 'ma', t: 'Mã TS', cls: 'code', w: 75 },
  { k: 'ten', t: 'Chỉ tiêu / Tên tài sản', w: 230 },
  { k: 'ng', t: 'Nguyên giá', num: true, w: 115 },
  { k: 'kh', t: 'Số khấu hao', num: true, w: 115, r: fmtSo('kh') },
  ...TK_CHI_PHI.map(tk => ({ k: tk, t: `TK ${tk}`, num: true, w: 110, anTrong: true, r: fmtSo(tk) })),
]

function congTk(dich: Record<string, number>, tk: string, tien: number) {
  if (tien === 0) return
  dich[tk] = (dich[tk] ?? 0) + tien
}

function rows725(
  thang: number,
  cn?: string,
  _loc?: Record<string, string[]>,
  _tyLe?: boolean,
  _goi?: Goi,
  cheDo: CheDo = 'TT133',
): Row[] {
  const moiNhat = thangTinhMoiNhat()
  const kyXem: KyTs = { thang, nam: moiNhat.nam || 2026 }
  const chuaTinh = kySo(kyXem) > kySo(moiNhat)
  const kyTruocXem = kyTruoc(kyXem)
  const truocChuaTinh = kySo(kyTruocXem) > kySo(moiNhat)
  const ngayCuoiXem = ngayCuoiThang(kyXem.thang, kyXem.nam)
  const ngayDauXemSo = kyXem.nam * 10000 + kyXem.thang * 100 + 1
  const ngayCuoiXemSo = ngayThanhSo(ngayCuoiXem)
  const chId = chIdCua(cn)
  const taiSan = dsTaiSan()
  const bd = dsBienDong()

  let tongTruoc = 0
  let tongTang = 0
  let tongGiam = 0
  let tongNay = 0
  let tongNg = 0
  const tkTruoc: Record<string, number> = {}
  const tkTang: Record<string, number> = {}
  const tkGiam: Record<string, number> = {}
  const tkNay: Record<string, number> = {}
  const dongTs: Row[] = []

  for (const ts of taiSan) {
    if (ngayThanhSo(ts.ngayTang) > ngayCuoiXemSo) continue
    const tl = bd.find(b => b.ma === ts.ma && b.kieu === 'tl')
    if (tl && ngayThanhSo(tl.ngay) < ngayDauXemSo) continue

    const tk = tkCuaThe(ts, cheDo).cp || '6422'
    const khTruoc = truocChuaTinh ? 0 : khTheoCh(ts, kyTruocXem, chId)
    const khNay = chuaTinh ? 0 : khTheoCh(ts, kyXem, chId)

    tongTruoc += khTruoc
    congTk(tkTruoc, tk, khTruoc)

    if (!chuaTinh) {
      const chenh = khNay - khTruoc
      if (chenh > 0) {
        tongTang += chenh
        congTk(tkTang, tk, chenh)
      } else if (chenh < 0) {
        tongGiam += -chenh
        congTk(tkGiam, tk, -chenh)
      }
    }

    tongNay += khNay
    congTk(tkNay, tk, khNay)

    const ttCuoi = tinhTrang(ts, bd, ngayCuoiXem)
    const oCuoi = !chId || ttCuoi.ch === chId
    if (!oCuoi && khNay === 0 && khTruoc === 0) continue

    const ng = oCuoi ? ttCuoi.nguyenGia : 0
    tongNg += ng
    dongTs.push({
      ma: ts.ma,
      ten: ts.ten,
      ng,
      kh: khNay,
      [tk]: khNay,
    })
  }

  const tkHien = new Set([...Object.keys(tkTruoc), ...Object.keys(tkNay)])
  for (const tk of tkHien) {
    tkTruoc[tk] = tkTruoc[tk] ?? 0
    tkTang[tk] = tkTang[tk] ?? 0
    tkGiam[tk] = tkGiam[tk] ?? 0
    tkNay[tk] = tkNay[tk] ?? 0
  }

  const rows: Row[] = []
  if (chuaTinh) rows.push({ ten: `Tháng ${fmtKy(kyXem)} chưa tính khấu hao.`, _b: 1 })
  rows.push(
    { ma: '', ten: 'Khấu hao tháng trước', kh: tongTruoc, ...tkTruoc, _b: 1, _z: 1, _cong: 1 },
    { ma: '', ten: 'Tăng trong tháng', kh: tongTang, ...tkTang, _b: 1, _z: 1, _cong: 1 },
    { ma: '', ten: 'Giảm trong tháng', kh: tongGiam, ...tkGiam, _b: 1, _z: 1, _cong: 1 },
    { ma: '', ten: 'Khấu hao tháng này', kh: tongNay, ...tkNay, _b: 1, _z: 1, _cong: 1 },
    ...dongTs,
    { ma: '', ten: 'Tổng cộng', ng: tongNg, kh: tongNay, ...tkNay, _t: 1 },
  )
  return rows
}

export const BC_TS: Record<'7.2.1' | '7.2.2' | '7.2.5', ReportCfg> = {
  '7.2.1': { kieu: 'bangke', theoCn: true, cols: cols721, rows: (thang, cn, loc, tyLe, goi, cheDo) => rows721(thang, cn, loc, tyLe, goi, cheDo) },
  '7.2.2': { kieu: 'bangke', theoCn: true, cols: cols722, rows: (thang, cn, loc, tyLe, goi, cheDo) => rows722(thang, cn, loc, tyLe, goi, cheDo) },
  '7.2.5': { kieu: 'bangke', theoCn: true, cols: cols725, rows: (thang, cn, loc, tyLe, goi, cheDo) => rows725(thang, cn, loc, tyLe, goi, cheDo) },
}
