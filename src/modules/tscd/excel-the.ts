// Nhập, xuất Excel danh sách thẻ tài sản cố định (T1128, G11).
import type { CheDo } from '../../app/che-do'
import { GOI } from '../../app/plan'
import type { Session } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { heThongTk, locTkChiTiet } from '../danh-muc/he-thong-tk'
import type { Col, Row } from '../types'
import { fold, money } from '../../ui/format'
import { ngayFile, taiFileDm, type CotMau, type ODm, type SheetDs } from '../../ui/generic/mauNhapDm'
import type { BaoTienDo, DongKiem, KetQuaKiem, KetQuaNhap, NhomCot } from '../../ui/generic/nhapDmKieu'
import { taiFile } from '../../ui/xuatBangExcel'
import { LY_DO_KH, dsTaiSan } from './kho-ts'
import { chuanNgay, kiemTraFormThe, luuTheTaiSan, parseNgay, taoTaiSanTuForm, type FormThe } from './kiem-the'
import { dsLoaiTs, loaiTheoMa, tkCuaThe } from './loai-ts'

const COT_SO_XUAT = new Set(['nguyenGia', 'mucThang', 'hmlk', 'conLai', 'khNam', 'soThang', 'soThangCon'])
const pad2 = (n: number) => String(n).padStart(2, '0')

function layGiaTriO(val: unknown): unknown {
  if (val && typeof val === 'object') {
    if ('result' in val) return layGiaTriO((val as { result?: unknown }).result)
    if ('richText' in val && Array.isArray((val as { richText?: unknown[] }).richText)) {
      return (val as { richText: { text?: string }[] }).richText.map(t => t.text ?? '').join('')
    }
    if ('text' in val && typeof (val as { text?: unknown }).text === 'string') {
      return (val as { text: string }).text
    }
  }
  return val
}

function docNgayExcel(val: unknown): { trong: boolean; ngay: string; loi?: boolean; chu: string } {
  const v = layGiaTriO(val)
  if (v === null || v === undefined) return { trong: true, ngay: '', chu: '' }
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return { trong: false, ngay: '', loi: true, chu: '' }
    const d = v.getUTCDate()
    const m = v.getUTCMonth() + 1
    const y = v.getUTCFullYear()
    if (y < 1900 || y > 2100) return { trong: false, ngay: '', loi: true, chu: `${d}/${m}/${y}` }
    const ngay = `${pad2(d)}/${pad2(m)}/${y}`
    return { trong: false, ngay, chu: ngay }
  }
  const s = String(v).trim()
  if (!s) return { trong: true, ngay: '', chu: '' }
  if (typeof v === 'number' || !parseNgay(s)) return { trong: false, ngay: '', loi: true, chu: s }
  const ngay = chuanNgay(s)
  return { trong: false, ngay, chu: ngay }
}

function docSoExcel(val: unknown): { trong: boolean; so?: number; loi?: boolean; chu: string } {
  const v = layGiaTriO(val)
  if (v === null || v === undefined) return { trong: true, chu: '' }
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return { trong: false, loi: true, chu: String(v) }
    return { trong: false, so: v, chu: String(v) }
  }
  const s = String(v).trim()
  if (!s) return { trong: true, chu: '' }
  const sach = s.replace(/\s*[đ₫]$/i, '').replace(/\s+/g, '')
  let num = Number.NaN
  if (/^-?\d{1,3}(\.\d{3})+$/.test(sach)) num = Number(sach.replace(/\./g, ''))
  else if (/^-?\d{1,3}(,\d{3})+$/.test(sach)) num = Number(sach.replace(/,/g, ''))
  else if (/^-?\d+([.,]\d+)?$/.test(sach)) num = Number(sach.replace(',', '.'))
  if (!Number.isFinite(num)) return { trong: false, loi: true, chu: s }
  return { trong: false, so: num, chu: s }
}

/** Xuất danh sách thẻ TSCĐ đang lọc ra file Danh-sach-TSCD.xlsx, đúng cột đang hiện, có dòng cộng */
export async function xuatDanhSachThe(cols: Col[], rows: Row[], sum: Row): Promise<void> {
  const ExcelJS = await import('exceljs')
  const Workbook = ExcelJS.Workbook ?? ExcelJS.default?.Workbook
  const wb = new Workbook()
  const ws = wb.addWorksheet('Danh sách TSCĐ')

  const dau = ws.addRow(cols.map(c => c.t))
  dau.font = { bold: true }
  dau.eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8EEF7' } }
  })
  ws.views = [{ state: 'frozen', xSplit: 0, ySplit: 1 }]

  rows.forEach((r, idx) => {
    ws.addRow(cols.map(c => {
      if (c.k === 'stt') return idx + 1
      const v = r[c.k]
      if (c.k === 'soThang' || c.k === 'soThangCon') {
        if (typeof v === 'number') return v
        return v === '' || v == null ? null : String(v)
      }
      if (c.num || COT_SO_XUAT.has(c.k)) {
        return typeof v === 'number' && Number.isFinite(v) ? v : null
      }
      return v != null ? String(v) : ''
    }))
  })

  const dongTong = ws.addRow(cols.map(c => {
    if (c.k === 'stt') return rows.length
    if (c.k === 'ten') return 'Tổng cộng'
    const v = sum[c.k]
    return typeof v === 'number' && Number.isFinite(v) ? v : null
  }))
  dongTong.font = { bold: true }
  dongTong.eachCell(cell => {
    cell.border = { top: { style: 'thin', color: { argb: 'FFCBD5E1' } } }
  })

  cols.forEach((c, i) => {
    const col = ws.getColumn(i + 1)
    col.width = c.k === 'stt' ? 7 : Math.max(12, Math.round((c.w ?? 120) / 7))
    if (c.num || COT_SO_XUAT.has(c.k)) col.numFmt = '#,##0'
  })

  const buf = await wb.xlsx.writeBuffer()
  taiFile(
    new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    'Danh-sach-TSCD.xlsx',
  )
}

/** Danh sách 16 cột của file mẫu nhập thẻ TSCĐ */
export function cotMauThe(): CotMau[] {
  return [
    { k: 'ma', nhan: 'Mã tài sản *', nhanGoc: 'Mã tài sản', batBuoc: true, kieu: 'chu', rong: 16 },
    { k: 'ten', nhan: 'Tên tài sản *', nhanGoc: 'Tên tài sản', batBuoc: true, kieu: 'chu', rong: 30 },
    { k: 'loai', nhan: 'Mã loại', nhanGoc: 'Mã loại', batBuoc: false, kieu: 'chon', rong: 14, chuThich: 'Xem sheet DS loại TSCĐ; điền sẽ gợi ý số tháng và TK' },
    { k: 'ch', nhan: 'Cửa hàng *', nhanGoc: 'Cửa hàng', batBuoc: true, kieu: 'chon', rong: 20, chuThich: 'Nhập mã (q1, q5, td) hoặc tên cửa hàng' },
    { k: 'soHieu', nhan: 'Số hiệu', nhanGoc: 'Số hiệu', batBuoc: false, kieu: 'chu', rong: 14 },
    { k: 'ngayMua', nhan: 'Ngày mua', nhanGoc: 'Ngày mua', batBuoc: false, kieu: 'chu', rong: 15, chuThich: 'dd/mm/yyyy hoặc ngày Excel' },
    { k: 'ngayKh', nhan: 'Ngày tính KH *', nhanGoc: 'Ngày tính KH', batBuoc: true, kieu: 'chu', rong: 16, chuThich: 'dd/mm/yyyy hoặc ngày Excel' },
    { k: 'nguyenGia', nhan: 'Nguyên giá *', nhanGoc: 'Nguyên giá', batBuoc: true, kieu: 'tien', rong: 18, so: true },
    { k: 'haoMonDau', nhan: 'Hao mòn đầu', nhanGoc: 'Hao mòn đầu', batBuoc: false, kieu: 'tien', rong: 16, so: true, chuThich: 'Nhỏ hơn nguyên giá; mặc định 0' },
    { k: 'soThang', nhan: 'Số tháng KH', nhanGoc: 'Số tháng KH', batBuoc: false, kieu: 'so', rong: 14, so: true, chuThich: 'Để trống sẽ điền theo Mã loại' },
    { k: 'tkNg', nhan: 'TK nguyên giá', nhanGoc: 'TK nguyên giá', batBuoc: false, kieu: 'chon', rong: 15, chuThich: 'TK chi tiết; để trống sẽ điền theo Mã loại' },
    { k: 'tkHm', nhan: 'TK hao mòn', nhanGoc: 'TK hao mòn', batBuoc: false, kieu: 'chon', rong: 15, chuThich: 'TK chi tiết; để trống sẽ điền theo Mã loại' },
    { k: 'tkCp', nhan: 'TK chi phí', nhanGoc: 'TK chi phí', batBuoc: false, kieu: 'chon', rong: 15, chuThich: 'TK chi tiết; để trống sẽ điền theo Mã loại' },
    { k: 'nguoiDung', nhan: 'Người dùng', nhanGoc: 'Người dùng', batBuoc: false, kieu: 'chu', rong: 18 },
    { k: 'dvt', nhan: 'Đơn vị tính', nhanGoc: 'Đơn vị tính', batBuoc: false, kieu: 'chu', rong: 13 },
    { k: 'soLuong', nhan: 'Số lượng', nhanGoc: 'Số lượng', batBuoc: false, kieu: 'so', rong: 12, so: true, chuThich: 'Mặc định 1' },
  ]
}

function taoDsRiengThe(cheDo: CheDo): Map<string, SheetDs> {
  const ds = new Map<string, SheetDs>()
  const loais = dsLoaiTs(cheDo)
  ds.set('loai', {
    ten: 'DS loại TSCĐ',
    tieuDe: ['Mã loại', 'Tên loại', 'Số tháng KH', 'TK nguyên giá', 'TK hao mòn', 'TK chi phí'],
    cot: 'A',
    dong: loais.map(l => [l.ma, l.ten, String(l.soThang), l.tkNg, l.tkHm, l.tkCp]),
  })
  ds.set('ch', {
    ten: 'DS cửa hàng',
    tieuDe: ['Mã CH', 'Tên ngắn', 'Tên đầy đủ'],
    cot: 'A',
    dong: CUA_HANG.map(c => [c.id, c.ngan, c.ten]),
  })
  const shTk: SheetDs = {
    ten: 'DS tài khoản',
    tieuDe: ['Số TK', 'Tên tài khoản'],
    cot: 'A',
    dong: locTkChiTiet(heThongTk(cheDo), 'PR').map(t => [t.so, t.ten]),
  }
  ds.set('tkNg', shTk)
  ds.set('tkHm', shTk)
  ds.set('tkCp', shTk)
  return ds
}

/** Tải file mẫu nhập thẻ TSCĐ */
export async function taiMauThe(s: Session): Promise<void> {
  const cotMau = cotMauThe()
  const loais = dsLoaiTs(s.cheDo)
  const l1 = loais[0]
  const l2 = loais[1] ?? l1
  const viDu: ODm[][] = [
    ['TS006', 'Máy pha cà phê 2 group', l1?.ma ?? 'MMTB', 'td', 'MPC-01', '15/10/2026', '16/10/2026', 120000000, 0, l1?.soThang ?? 36, l1?.tkNg ?? '2112', l1?.tkHm ?? '2141', l1?.tkCp ?? '6422', 'Quầy pha chế', 'Chiếc', 1],
    ['TS007', 'Tủ mát trưng bày bánh', l2?.ma ?? 'MMTB', 'q5', 'TM-02', '01/10/2026', '05/10/2026', 48000000, 0, null, null, null, null, 'Bếp bánh', 'Chiếc', 1],
  ]
  await taiFileDm(s, 'Thẻ TSCĐ', cotMau, [], `Mau_nhap_the_TSCD_${GOI[s.goi].ten}.xlsx`, {
    viDu,
    dsRieng: taoDsRiengThe(s.cheDo),
    tieuDeHd: `Mẫu nhập danh sách thẻ TSCĐ. Dùng cho màn Tài sản cố định > Danh sách TSCĐ, gói ${GOI[s.goi].ten}.`,
  })
}

/** Tải danh sách thẻ hiện có ra Excel theo khuôn mẫu nhập */
export async function taiDuLieuThe(s: Session): Promise<void> {
  const cotMau = cotMauThe()
  const dong: ODm[][] = dsTaiSan().map(ts => {
    const tk = tkCuaThe(ts, s.cheDo)
    return [
      ts.ma, ts.ten, ts.loai || null, ts.ch, ts.soHieu ?? null,
      ts.ngayMua ?? null, ts.ngayKh, ts.nguyenGia, ts.haoMonDau ?? 0,
      ts.soThang || null, tk.ng || null, tk.hm || null, tk.cp || null,
      ts.nguoiDung ?? null, ts.dvt || null, ts.soLuong ?? 1,
    ]
  })
  await taiFileDm(s, 'Thẻ TSCĐ', cotMau, dong, `Du_lieu_the_TSCD_${ngayFile()}.xlsx`, {
    dsRieng: taoDsRiengThe(s.cheDo),
    tieuDeHd: `Dữ liệu thẻ TSCĐ hiện có, gói ${GOI[s.goi].ten}.`,
  })
}

/** Tải file chứa các dòng lỗi từ kết quả kiểm tra */
export async function taiFileLoiThe(s: Session, kq: KetQuaKiem): Promise<void> {
  const dongLoi = kq.dong.filter(d => d.xuLy === 'loi')
  if (!dongLoi.length) return
  const cotMau = cotMauThe()
  const dong: ODm[][] = dongLoi.map(d => [
    ...cotMau.map(c => d.chu[c.k] ?? ''),
    d.lyDo.join('. '),
  ])
  await taiFileDm(s, 'Thẻ TSCĐ', cotMau, dong, `Loi_nhap_the_TSCD_${ngayFile()}.xlsx`, {
    cotLoi: true,
    dsRieng: taoDsRiengThe(s.cheDo),
    tieuDeHd: `Các dòng lỗi khi nhập thẻ TSCĐ, gói ${GOI[s.goi].ten}.`,
  })
}

function timCuaHang(raw: string): string | undefined {
  const f = fold(raw.trim()).toLowerCase()
  if (!f) return undefined
  const found = CUA_HANG.find(c =>
    fold(c.id).toLowerCase() === f
    || fold(c.ngan).toLowerCase() === f
    || fold(c.ten).toLowerCase() === f,
  )
  return found?.id
}

function chuanHoaTieuDe(val: string): string {
  return val.trim().replace(/\s*\*+$/, '').trim().toLowerCase()
}

/** Đọc và kiểm tra file Excel nhập thẻ TSCĐ */
export async function kiemFileThe(file: File, s: Session): Promise<KetQuaKiem> {
  const cotMau = cotMauThe()
  const nhomCot: NhomCot[] = []
  const loiRong = (loiChung: string): KetQuaKiem => ({
    loiChung, tenFile: file.name, cot: cotMau, nhomCot, dong: [], dem: { tat: 0, moi: 0, sua: 0, loi: 0 },
  })

  if (file.name.toLowerCase().endsWith('.xls')) {
    return loiRong('File .xls chưa đọc được. Mở bằng Excel, lưu lại dạng .xlsx rồi chọn lại.')
  }

  const ExcelJS = await import('exceljs')
  const Workbook = ExcelJS.Workbook ?? ExcelJS.default?.Workbook
  const wb = new Workbook()
  try {
    const arrayBuf = await file.arrayBuffer()
    await wb.xlsx.load(arrayBuf)
  } catch {
    return loiRong('Không đọc được file. Chọn file .xlsx tải từ nút Tải file mẫu.')
  }

  const ws = wb.getWorksheet('Dữ liệu nhập') ?? wb.getWorksheet('Du lieu')
    ?? wb.worksheets.find(w => !/^(DS |Hướng dẫn$|Huong dan$|Dữ liệu mẫu$|Du lieu mau$|Danh sach$)/i.test(w.name))
  if (!ws || ws.rowCount < 1) {
    return loiRong('Không đọc được file. Chọn file .xlsx tải từ nút Tải file mẫu.')
  }

  const hang1 = ws.getRow(1)
  const mapCot = new Map<number, CotMau>()
  const cotDaCo = new Set<string>()
  hang1.eachCell({ includeEmpty: false }, (cell, colNumber) => {
    const rawVal = layGiaTriO(cell.value)
    const val = chuanHoaTieuDe(String(rawVal ?? ''))
    const valFold = fold(val)
    const match = cotMau.find(c => {
      const goc = chuanHoaTieuDe(c.nhanGoc)
      return goc === val || fold(goc) === valFold || (c.k === 'ma' && (val === 'mã thẻ' || valFold === 'ma the'))
    })
    if (match) {
      mapCot.set(colNumber, match)
      cotDaCo.add(match.k)
    }
  })

  for (const c of cotMau) {
    if (c.batBuoc && !cotDaCo.has(c.k)) {
      return loiRong(`Thiếu cột ${c.nhanGoc}`)
    }
  }

  const hangCoDuLieu: { rNum: number; hang: ReturnType<typeof ws.getRow> }[] = []
  for (let rNum = 2; rNum <= ws.rowCount; rNum++) {
    const hang = ws.getRow(rNum)
    let coDuLieu = false
    mapCot.forEach((_, colNumber) => {
      const v = layGiaTriO(hang.getCell(colNumber).value)
      if (v !== null && v !== undefined && String(v).trim() !== '') coDuLieu = true
    })
    if (coDuLieu) hangCoDuLieu.push({ rNum, hang })
  }

  if (hangCoDuLieu.length === 0) return loiRong('File không có dòng dữ liệu nào.')
  if (hangCoDuLieu.length > 3000) return loiRong(`File có ${hangCoDuLieu.length} dòng, mỗi lần nhập tối đa 3.000 dòng.`)

  const dsLoai = dsLoaiTs(s.cheDo)
  const tkChiTiet = new Set(locTkChiTiet(heThongTk(s.cheDo), 'PR').map(t => t.so))
  const dsHienCo = dsTaiSan()
  const daThayMa = new Map<string, number>()

  const dong: DongKiem[] = []
  let demMoi = 0
  let demLoi = 0

  for (const { rNum, hang } of hangCoDuLieu) {
    const raw: Record<string, unknown> = {}
    mapCot.forEach((c, colNumber) => {
      raw[c.k] = layGiaTriO(hang.getCell(colNumber).value)
    })

    const str = (k: string) => (raw[k] == null ? '' : String(raw[k]).trim())
    const oLoi: string[] = []
    const lyDo: string[] = []
    const themLoi = (truong: string, msg: string) => {
      lyDo.push(msg.replace(/\.$/, ''))
      if (!oLoi.includes(truong)) oLoi.push(truong)
    }

    const ma = str('ma')
    const ten = str('ten')
    const rawLoai = str('loai')
    let loaiMa = ''
    if (rawLoai) {
      const fLoai = fold(rawLoai).toLowerCase()
      const timLoai = dsLoai.find(l => fold(l.ma).toLowerCase() === fLoai || fold(l.ten).toLowerCase() === fLoai)
      if (timLoai) loaiMa = timLoai.ma
      else themLoi('loai', `Không tìm thấy loại TSCĐ "${rawLoai}".`)
    }
    const loaiDef = loaiMa ? loaiTheoMa(loaiMa, s.cheDo) : undefined

    const rawCh = str('ch')
    const chId = rawCh ? timCuaHang(rawCh) : undefined
    if (rawCh && !chId) themLoi('ch', `Không tìm thấy cửa hàng "${rawCh}".`)

    const ngayMuaRes = docNgayExcel(raw['ngayMua'])
    if (ngayMuaRes.loi) themLoi('ngayMua', 'Ngày mua không hợp lệ.')

    const ngayKhRes = docNgayExcel(raw['ngayKh'])
    if (ngayKhRes.loi) themLoi('ngayKh', 'Ngày tính KH không hợp lệ.')

    const ngRes = docSoExcel(raw['nguyenGia'])
    if (ngRes.loi) themLoi('nguyenGia', 'Nguyên giá không hợp lệ.')
    const nguyenGia = !ngRes.trong && !ngRes.loi ? (ngRes.so ?? 0) : 0

    const hmdRes = docSoExcel(raw['haoMonDau'])
    if (hmdRes.loi) themLoi('haoMonDau', 'Hao mòn đầu không hợp lệ.')
    const haoMonDau = !hmdRes.trong && !hmdRes.loi ? (hmdRes.so ?? 0) : 0

    const thangRes = docSoExcel(raw['soThang'])
    let soThang = loaiDef?.soThang ?? 0
    if (!thangRes.trong) {
      if (thangRes.loi || !Number.isInteger(thangRes.so) || (thangRes.so ?? 0) <= 0) {
        themLoi('soThang', 'Số tháng KH không hợp lệ.')
      } else {
        soThang = thangRes.so!
      }
    }

    const rawTkNg = str('tkNg')
    const rawTkHm = str('tkHm')
    const rawTkCp = str('tkCp')
    const tkNg = rawTkNg || loaiDef?.tkNg || ''
    const tkHm = rawTkHm || loaiDef?.tkHm || '2141'
    const tkCp = rawTkCp || loaiDef?.tkCp || (s.cheDo === 'TT99' ? '6424' : '6422')

    if (tkNg && !tkChiTiet.has(tkNg)) themLoi('tkNg', `TK nguyên giá ${tkNg} phải là tài khoản chi tiết.`)
    if (tkHm && !tkChiTiet.has(tkHm)) themLoi('tkHm', `TK hao mòn ${tkHm} phải là tài khoản chi tiết.`)
    if (tkCp && !tkChiTiet.has(tkCp)) themLoi('tkCp', `TK chi phí ${tkCp} phải là tài khoản chi tiết.`)

    const slRes = docSoExcel(raw['soLuong'])
    let soLuong = '1'
    if (!slRes.trong) {
      if (slRes.loi || (slRes.so ?? 0) <= 0) themLoi('soLuong', 'Số lượng không hợp lệ.')
      else soLuong = String(slRes.so)
    }

    const form: FormThe = {
      ma,
      ten,
      loai: loaiMa,
      soHieu: str('soHieu'),
      ngayMua: ngayMuaRes.ngay,
      ngayKh: ngayKhRes.ngay,
      hoaDon: '',
      dienGiai: '',
      tkNg,
      tkHm,
      lyDo: LY_DO_KH,
      tkCp,
      boPhan: '',
      nguoiDung: str('nguoiDung'),
      dvt: str('dvt'),
      soLuong,
      nuocSx: '',
      namSx: '',
      ch: chId ?? '',
      nguyenGia,
      haoMonDau,
      soThang,
    }

    for (const err of kiemTraFormThe(form, { dsHienCo })) {
      if (err.truong === 'ngayKh' && ngayKhRes.loi) continue
      if (err.truong === 'ch' && rawCh && !chId) continue
      if (err.truong === 'nguyenGia' && ngRes.loi) continue
      if (err.truong === 'haoMonDau' && hmdRes.loi) continue
      themLoi(err.truong, err.loi)
    }

    const maUpper = ma.toUpperCase()
    if (maUpper) {
      const dongTruoc = daThayMa.get(maUpper)
      if (dongTruoc !== undefined) themLoi('ma', `Mã tài sản ${ma} trùng với dòng ${dongTruoc} trong file.`)
      else daThayMa.set(maUpper, rNum)
    }

    const chu: Record<string, string> = {
      ma,
      ten,
      loai: loaiMa || rawLoai,
      ch: chId ? (CUA_HANG.find(c => c.id === chId)?.ngan ?? rawCh) : rawCh,
      soHieu: form.soHieu,
      ngayMua: ngayMuaRes.loi ? ngayMuaRes.chu : ngayMuaRes.ngay,
      ngayKh: ngayKhRes.loi ? ngayKhRes.chu : ngayKhRes.ngay,
      nguyenGia: ngRes.loi ? ngRes.chu : (nguyenGia > 0 ? money(nguyenGia) : ''),
      haoMonDau: hmdRes.loi ? hmdRes.chu : (haoMonDau > 0 ? money(haoMonDau) : (hmdRes.trong ? '' : '0')),
      soThang: thangRes.loi ? thangRes.chu : (soThang > 0 ? String(soThang) : ''),
      tkNg,
      tkHm,
      tkCp,
      nguoiDung: form.nguoiDung,
      dvt: form.dvt,
      soLuong: slRes.loi ? slRes.chu : (slRes.trong ? '1' : soLuong),
    }

    const xuLy = lyDo.length > 0 ? 'loi' : 'moi'
    if (xuLy === 'loi') demLoi++
    else demMoi++

    dong.push({
      dong: rNum,
      xuLy,
      gt: { ...form },
      chu,
      oLoi,
      oDoi: [],
      lyDo,
    })
  }

  return {
    tenFile: file.name,
    cot: cotMau,
    nhomCot,
    dong,
    dem: { tat: dong.length, moi: demMoi, sua: 0, loi: demLoi },
  }
}

/** Ghi các dòng thẻ hợp lệ vào kho thẻ TSCĐ như lưu tay */
export async function ghiNhapThe(kq: KetQuaKiem, s: Session, baoTienDo: BaoTienDo): Promise<KetQuaNhap> {
  const hopLe = kq.dong.filter(d => d.xuLy === 'moi')
  const tong = hopLe.length
  for (let i = 0; i < tong; i++) {
    const d = hopLe[i]
    const form: FormThe = {
      ma: String(d.gt.ma ?? ''),
      ten: String(d.gt.ten ?? ''),
      loai: String(d.gt.loai ?? ''),
      soHieu: String(d.gt.soHieu ?? ''),
      ngayMua: String(d.gt.ngayMua ?? ''),
      ngayKh: String(d.gt.ngayKh ?? ''),
      hoaDon: '',
      dienGiai: '',
      tkNg: String(d.gt.tkNg ?? ''),
      tkHm: String(d.gt.tkHm ?? ''),
      lyDo: String(d.gt.lyDo ?? LY_DO_KH),
      tkCp: String(d.gt.tkCp ?? ''),
      boPhan: '',
      nguoiDung: String(d.gt.nguoiDung ?? ''),
      dvt: String(d.gt.dvt ?? ''),
      soLuong: String(d.gt.soLuong ?? '1'),
      nuocSx: '',
      namSx: '',
      ch: String(d.gt.ch ?? ''),
      nguyenGia: Number(d.gt.nguyenGia) || 0,
      haoMonDau: Number(d.gt.haoMonDau) || 0,
      soThang: Number(d.gt.soThang) || 0,
    }
    const tsLuu = taoTaiSanTuForm(form, s.cheDo)
    luuTheTaiSan(tsLuu, s.ten)
    baoTienDo(i + 1, tong, d)
  }
  return {
    luc: new Date(),
    moi: hopLe,
    sua: [],
    boQua: kq.dong.filter(d => d.xuLy === 'loi'),
  }
}
