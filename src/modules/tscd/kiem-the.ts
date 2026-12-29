// Kiểm tra và lưu thẻ tài sản cố định dùng chung giữa TheTaiSan và nhập Excel (T1128, G11).
import type { CheDo } from '../../app/che-do'
import { CUA_HANG } from '../../data/mock'
import { daKhoaSoPh, khoaSoDenPh } from '../../app/khoa-so'
import type { KyTs, TaiSan } from '../../data/tai-san'
import type { Row } from '../types'
import { money } from '../../ui/format'
import { ghiNhatKy, suaPhieu, themPhieu } from '../../ui/generic/daXoa'
import { LY_DO_KH, MAN_TS, dsTaiSan, lanTinh, soPhieuKe, thangTinhMoiNhat, thieuThongTin } from './kho-ts'
import { loaiTheoMa } from './loai-ts'

export interface FormThe {
  ma: string; ten: string; loai: string; soHieu: string
  ngayMua: string; ngayKh: string; hoaDon: string; dienGiai: string
  tkNg: string; tkHm: string; lyDo: string; tkCp: string
  boPhan: string; nguoiDung: string; dvt: string; soLuong: string; nuocSx: string; namSx: string
  ch: string; nguyenGia: number; haoMonDau: number; soThang: number
}

export type TruongLoiThe = 'ma' | 'ten' | 'ngayKh' | 'ch' | 'nguyenGia' | 'haoMonDau'

export interface LoiKiemThe {
  truong: TruongLoiThe
  loi: string
}

const pad2 = (n: number) => String(n).padStart(2, '0')
export const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
export const kySo = (k: KyTs) => k.nam * 12 + k.thang
export const kyTiep = (k: KyTs): KyTs => (k.thang === 12 ? { thang: 1, nam: k.nam + 1 } : { thang: k.thang + 1, nam: k.nam })
export const tenChThe = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id
export const ngayCuoiThang = (k: KyTs) => `${pad2(new Date(k.nam, k.thang, 0).getDate())}/${pad2(k.thang)}/${k.nam}`

export function parseNgay(s: string): { d: number; m: number; y: number } | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim())
  if (!m) return null
  const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3])
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12) return null
  const maxD = new Date(y, mo, 0).getDate()
  return d >= 1 && d <= maxD ? { d, m: mo, y } : null
}

export const chuanNgay = (s: string) => {
  const p = parseNgay(s)
  return p ? `${pad2(p.d)}/${pad2(p.m)}/${p.y}` : s.trim()
}

/** Tháng sớm nhất được phép chọn Ngày tính KH của một cửa hàng (0.4) */
export function kySomNhatCuaCh(ch: string): KyTs {
  const maxKy = thangTinhMoiNhat()
  let kyTinhCuoi: KyTs | undefined
  if (maxKy.nam > 0) {
    let cur = maxKy
    while (kySo(cur) >= 2024 * 12 + 4) {
      if (lanTinh(cur, ch)) { kyTinhCuoi = cur; break }
      cur = cur.thang === 1 ? { thang: 12, nam: cur.nam - 1 } : { thang: cur.thang - 1, nam: cur.nam }
    }
  }
  const tuTinh = kyTinhCuoi ? (daKhoaSoPh(ngayCuoiThang(kyTinhCuoi), ch, ['ts']) ? kyTiep(kyTinhCuoi) : kyTinhCuoi) : undefined
  const khoa = khoaSoDenPh(ch, ['ts'])
  const tuKhoa = kyTiep(khoa)
  if (!tuTinh) return tuKhoa
  return kySo(tuTinh) >= kySo(tuKhoa) ? tuTinh : tuKhoa
}

/** Kiểm tra các điều kiện lưu thẻ theo thứ tự ô trên thẻ, dùng chung cho TheTaiSan và nhập Excel */
export function kiemTraFormThe(
  form: FormThe,
  opts?: { tsGoc?: TaiSan; daKhauHao?: boolean; dsHienCo?: TaiSan[] },
): LoiKiemThe[] {
  const errs: LoiKiemThe[] = []
  const maTrim = form.ma.trim()
  const ds = opts?.dsHienCo ?? dsTaiSan()

  if (!maTrim) errs.push({ truong: 'ma', loi: 'Nhập Mã tài sản.' })
  if (!form.ten.trim()) errs.push({ truong: 'ten', loi: 'Nhập Tên tài sản.' })

  const ngayKhObj = parseNgay(form.ngayKh)
  if (!ngayKhObj) errs.push({ truong: 'ngayKh', loi: 'Nhập Ngày tính KH.' })
  if (!form.ch) errs.push({ truong: 'ch', loi: 'Nhập Cửa hàng.' })
  if (!(form.nguyenGia > 0)) errs.push({ truong: 'nguyenGia', loi: 'Nhập Nguyên giá.' })

  if (maTrim) {
    const trung = ds.some(x => x.ma.toUpperCase() === maTrim.toUpperCase() && (!opts?.tsGoc || x.ma !== opts.tsGoc.ma))
    if (trung) errs.push({ truong: 'ma', loi: `Mã tài sản ${maTrim} đã có.` })
  }

  if (form.haoMonDau < 0 || (form.nguyenGia > 0 && form.haoMonDau >= form.nguyenGia)) {
    errs.push({ truong: 'haoMonDau', loi: 'Hao mòn đầu phải nhỏ hơn nguyên giá.' })
  }

  if (ngayKhObj && form.ch) {
    const ngayKhChuan = chuanNgay(form.ngayKh)
    if (!opts?.daKhauHao && (!opts?.tsGoc || form.ch !== opts.tsGoc.ch || ngayKhChuan !== opts.tsGoc.ngayKh)) {
      const minKy = kySomNhatCuaCh(form.ch)
      if (kySo({ thang: ngayKhObj.m, nam: ngayKhObj.y }) < kySo(minKy)) {
        errs.push({
          truong: 'ngayKh',
          loi: `Ngày tính KH phải từ 01/${fmtKy(minKy)}. Thẻ dùng từ trước thì nhập Hao mòn đầu và số tháng còn lại.`,
        })
      }
    }
  }

  return errs
}

/** Tạo bản ghi TaiSan từ dữ liệu form thẻ */
export function taoTaiSanTuForm(form: FormThe, cheDo: CheDo, tsGoc?: TaiSan): TaiSan {
  const maTrim = form.ma.trim()
  const ngayKhChuan = chuanNgay(form.ngayKh)
  const loaiDef = form.loai ? loaiTheoMa(form.loai, cheDo) : undefined
  const giuTkMacDinh = (val: string, mac?: string, goc?: string) => (goc === undefined && mac !== undefined && val === mac ? undefined : val)
  return {
    ma: maTrim,
    ten: form.ten.trim(),
    loai: form.loai,
    dvt: form.dvt.trim(),
    soLuong: Number(form.soLuong) || 1,
    ngayTang: ngayKhChuan,
    ngayKh: ngayKhChuan,
    nguyenGia: form.nguyenGia,
    soThang: form.soThang,
    ch: form.ch,
    tkNg: giuTkMacDinh(form.tkNg, loaiDef?.tkNg, tsGoc?.tkNg),
    tkHm: giuTkMacDinh(form.tkHm, loaiDef?.tkHm, tsGoc?.tkHm),
    tkCp: giuTkMacDinh(form.tkCp, loaiDef?.tkCp, tsGoc?.tkCp),
    ...(form.haoMonDau > 0 || tsGoc?.haoMonDau !== undefined ? { haoMonDau: form.haoMonDau } : {}),
    lyDo: form.lyDo || LY_DO_KH,
    soHieu: form.soHieu.trim() || undefined,
    nguoiDung: form.nguoiDung.trim() || undefined,
    boPhan: form.boPhan.trim() || undefined,
    ngayMua: form.ngayMua.trim() ? chuanNgay(form.ngayMua) : undefined,
    hoaDon: form.hoaDon.trim() || undefined,
    dienGiai: form.dienGiai.trim() || undefined,
    nuocSx: form.nuocSx.trim() || undefined,
    namSx: form.namSx.trim() || undefined,
  }
}

const sach = (v: string) => (v.trim() || 'trống').replaceAll('; ', ', ').replaceAll(' → ', ' - ')

const TRUONG_THE: [keyof FormThe, string][] = [
  ['ma', 'Mã tài sản'], ['ten', 'Tên tài sản'], ['loai', 'Loại TSCĐ'], ['soHieu', 'Số hiệu'],
  ['ngayMua', 'Ngày mua'], ['ngayKh', 'Ngày tính KH'], ['hoaDon', 'Hoá đơn mua'], ['dienGiai', 'Diễn giải'],
  ['tkNg', 'TK nguyên giá'], ['tkHm', 'TK hao mòn'], ['lyDo', 'Lý do nghiệp vụ'], ['tkCp', 'TK chi phí'],
  ['boPhan', 'Bộ phận'], ['nguoiDung', 'Người dùng'], ['dvt', 'Đơn vị tính'], ['soLuong', 'Số lượng'],
  ['nuocSx', 'Nước SX'], ['namSx', 'Năm SX'], ['ch', 'Cửa hàng'],
  ['nguyenGia', 'Nguyên giá'], ['haoMonDau', 'Hao mòn đầu'], ['soThang', 'Số tháng'],
]

/** Các ô đổi khi sửa thẻ, mỗi mục `Nhãn: cũ → mới` (T1193) */
export function doiThe(cu: FormThe, moi: FormThe): string[] {
  const kq: string[] = []
  for (const [k, nhan] of TRUONG_THE) {
    const lay = (f: FormThe) => {
      if (k === 'ch') return sach(f.ch.trim() ? tenChThe(f.ch.trim()) : '')
      if (k === 'nguyenGia' || k === 'haoMonDau') return money(f[k])
      if (k === 'soThang') return String(f.soThang)
      return sach(String(f[k]))
    }
    const a = lay(cu), b = lay(moi)
    if (a !== b) kq.push(`${nhan}: ${a} → ${b}`)
  }
  return kq
}

/** Lưu phiếu ghi tăng (thêm mới hoặc sửa thẻ) vào kho phiếu TSCD */
export function luuTheTaiSan(tsLuu: TaiSan, tenNguoi: string, phieuGoc?: Row, doi: string[] = []): { id: string; so: string; thieu: string[] } {
  const thang = Number(tsLuu.ngayKh.split('/')[1]) || 10
  const dgPhieu = tsLuu.dienGiai || `Ghi tăng ${tsLuu.ten}`
  let id: string
  let so: string
  if (phieuGoc) {
    id = String(phieuGoc.id)
    so = String(phieuGoc.so)
    suaPhieu(MAN_TS, id, {
      ngay: tsLuu.ngayKh, thang, cn: tenChThe(tsLuu.ch), dienGiai: dgPhieu,
      tien: tsLuu.nguyenGia, tong: tsLuu.nguyenGia, _ts: tsLuu,
    })
    if (doi.length) ghiNhatKy(MAN_TS, id, so, tenNguoi, `Sửa thẻ: ${doi.join('; ')}`)
  } else {
    id = `ts-${tsLuu.ma}-${Date.now()}`
    so = soPhieuKe('TS', tsLuu.ngayKh)
    themPhieu(MAN_TS, {
      id, so, ngay: tsLuu.ngayKh, gio: '23:59', thang, doiTuong: '', maDt: '',
      cn: tenChThe(tsLuu.ch), dienGiai: dgPhieu, loai: 'tang',
      tien: tsLuu.nguyenGia, thue: 0, tong: tsLuu.nguyenGia, nguon: 'tay', tt: 'ghi', _ts: tsLuu,
    }, tenNguoi)
    ghiNhatKy(MAN_TS, id, so, tenNguoi, `Thêm mới thẻ ${tsLuu.ma}`)
  }
  return { id, so, thieu: thieuThongTin(tsLuu) }
}
