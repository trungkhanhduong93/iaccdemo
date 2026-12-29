// Kho trạng thái tài sản cố định theo cửa hàng và từng thẻ (T1126, T1128).
import { useMemo, useSyncExternalStore } from 'react'
import type { Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { daKhoaSoPh } from '../../app/khoa-so'
import {
  TAI_SAN_MAU,
  khauHaoThang,
  lichKhauHao,
  tinhTrang,
  type BienDong,
  type KyTs,
  type TaiSan,
} from '../../data/tai-san'
import { apKhoPhieu, banPhieuHienTai, useBanPhieu } from '../../ui/generic/daXoa'
import { lanDoiDanhMuc } from '../../ui/generic/danhMucStore'
import { tkCuaThe } from './loai-ts'
import { phieuTangMau } from './phieu-mau'

export const MAN_TS = 'tscd/7-1-2'
export const LY_DO_KH = 'Chi phí khấu hao tài sản cố định'

export interface LanTinh {
  ai: string
  luc: string
  the: string[]
}

export const KY_BAT_DAU: KyTs = { thang: 4, nam: 2024 }
export const KY_MAU_CUOI: KyTs = { thang: 9, nam: 2026 }

const mapLanTinh = new Map<string, LanTinh>()
const ngheTinh = new Set<() => void>()
let banTinh = 0

let cacheKhoa = ''
let cacheDaTinh: KyTs = { thang: 9, nam: 2026 }

const pad2 = (n: number) => String(n).padStart(2, '0')
const kySo = (k: KyTs) => k.nam * 12 + k.thang
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
const khoaKyCh = (k: KyTs, ch: string) => `${k.nam}-${pad2(k.thang)}|${ch}`
const kyTruoc = (k: KyTs): KyTs => (k.thang === 1 ? { thang: 12, nam: k.nam - 1 } : { thang: k.thang - 1, nam: k.nam })
const kyTiep = (k: KyTs): KyTs => (k.thang === 12 ? { thang: 1, nam: k.nam + 1 } : { thang: k.thang + 1, nam: k.nam })
const tenCuaHang = (ch: string) => CUA_HANG.find(c => c.id === ch)?.ten ?? ch

function parseNgay(s: string): { d: number; m: number; y: number } {
  const [d, m, y] = s.split('/').map(Number)
  return { d, m, y }
}

function ngaySo(s: string): number {
  const { d, m, y } = parseNgay(s)
  return y * 10000 + m * 100 + d
}

function ngayCuoiThang(k: KyTs): string {
  const d = new Date(k.nam, k.thang, 0).getDate()
  return `${pad2(d)}/${pad2(k.thang)}/${k.nam}`
}

function napLanTinhMau(): void {
  let k: KyTs = { ...KY_BAT_DAU }
  while (kySo(k) <= kySo(KY_MAU_CUOI)) {
    const sau = kyTiep(k)
    const luc = `02/${fmtKy(sau)} 09:20:15`
    const theoCh = new Map<string, string[]>()
    for (const ts of TAI_SAN_MAU) {
      const kh = khauHaoThang(ts, [], k)
      for (const c of kh.theoCh) {
        if (c.tien <= 0) continue
        const ds = theoCh.get(c.ch) ?? []
        ds.push(ts.ma)
        theoCh.set(c.ch, ds)
      }
    }
    for (const [ch, the] of theoCh) {
      mapLanTinh.set(khoaKyCh(k, ch), { ai: 'Trần Thu Hà', luc, the })
    }
    k = sau
  }
}

napLanTinhMau()

/** Danh sách phiếu TSCĐ hiện hành (đã gộp thêm, sửa, xoá trong phiên) */
export function dsPhieuTs(): Row[] {
  return apKhoPhieu(MAN_TS, phieuTangMau())
}

/** Danh sách tài sản cố định trích từ các phiếu có trường _ts */
export function dsTaiSan(): TaiSan[] {
  const ds: TaiSan[] = []
  for (const r of dsPhieuTs()) {
    if (r._ts) ds.push(r._ts)
  }
  return ds
}

/** Danh sách biến động tài sản trích từ các phiếu có trường _bd */
export function dsBienDong(): BienDong[] {
  const ds: BienDong[] = []
  for (const r of dsPhieuTs()) {
    if (r._bd) ds.push(r._bd)
  }
  return ds
}

/** Đọc thông tin lần tính khấu hao của một tháng và cửa hàng */
export function lanTinh(k: KyTs, ch: string): LanTinh | undefined {
  return mapLanTinh.get(khoaKyCh(k, ch))
}

/** Ghi hoặc xoá lần tính khấu hao của một tháng và cửa hàng */
export function datLanTinh(k: KyTs, ch: string, l: LanTinh | null): void {
  const khoa = khoaKyCh(k, ch)
  if (l === null) mapLanTinh.delete(khoa)
  else mapLanTinh.set(khoa, l)
  banTinh++
  for (const f of ngheTinh) f()
}

/** Liệt kê tên các ô bắt buộc bị thiếu của thẻ theo đúng thứ tự quy định */
export function thieuThongTin(ts: TaiSan): string[] {
  const thieu: string[] = []
  if (!ts.loai || !ts.loai.trim()) thieu.push('Loại TSCĐ')
  if (!ts.soThang || ts.soThang <= 0) thieu.push('Số tháng KH')
  const tk = tkCuaThe(ts, 'TT133')
  if (!tk.ng.trim()) thieu.push('TK nguyên giá')
  if (!tk.hm.trim()) thieu.push('TK hao mòn')
  if (!tk.cp.trim()) thieu.push('TK chi phí')
  if (ts.lyDo !== undefined && !ts.lyDo.trim()) thieu.push('Lý do nghiệp vụ')
  return thieu
}

function chHienHanhDen(ts: TaiSan, bd: BienDong[], denNgaySo: number): { ch: string; daTlTruoc: boolean } {
  let ch = ts.ch
  let daTlTruoc = false
  const lienQuan = bd
    .filter(b => b.ma === ts.ma)
    .sort((a, b) => ngaySo(a.ngay) - ngaySo(b.ngay))
  for (const b of lienQuan) {
    const n = ngaySo(b.ngay)
    if (b.kieu === 'tl' && n < denNgaySo) daTlTruoc = true
    if (b.kieu === 'dc' && n <= denNgaySo) ch = b.chMoi
  }
  return { ch, daTlTruoc }
}

/** Phân loại các thẻ ở một cửa hàng trong tháng k: đủ thông tin có tiền, thiếu thông tin, và thẻ sót chưa tính */
export function theCuaCh(
  k: KyTs,
  ch: string,
): { du: { ts: TaiSan; tien: number }[]; thieu: TaiSan[]; sot: string[] } {
  const du: { ts: TaiSan; tien: number }[] = []
  const thieu: TaiSan[] = []
  const bd = dsBienDong()
  const dauThangSo = k.nam * 10000 + k.thang * 100 + 1
  const cuoiThangSo = ngaySo(ngayCuoiThang(k))

  for (const ts of dsTaiSan()) {
    if (thieuThongTin(ts).length > 0) {
      const nKh = parseNgay(ts.ngayKh)
      if (kySo({ thang: nKh.m, nam: nKh.y }) > kySo(k)) continue
      const { ch: chThe, daTlTruoc } = chHienHanhDen(ts, bd, cuoiThangSo)
      if (daTlTruoc || chThe !== ch) continue
      if (ts.haoMonDau !== undefined && ts.nguyenGia <= ts.haoMonDau) continue
      if (!bd.some(b => b.ma === ts.ma && b.kieu === 'tl' && ngaySo(b.ngay) < dauThangSo)) {
        thieu.push(ts)
      }
      continue
    }
    const kh = khauHaoThang(ts, bd, k)
    const cuaCh = kh.theoCh.find(c => c.ch === ch)
    if (cuaCh && cuaCh.tien > 0) du.push({ ts, tien: cuaCh.tien })
  }

  const lt = lanTinh(k, ch)
  const sot = lt ? du.filter(x => !lt.the.includes(x.ts.ma)).map(x => x.ts.ma) : []
  return { du, thieu, sot }
}

/** Danh sách mã cửa hàng cần tính khấu hao trong tháng k */
export function chCanTinh(k: KyTs): string[] {
  const ids = CUA_HANG.map(c => c.id)
  return ids.filter(ch => theCuaCh(k, ch).du.length > 0)
}

/** Kiểm tra tháng k đã tính đủ mọi cửa hàng cần tính và không còn thẻ sót chưa */
export function thangDu(k: KyTs): boolean {
  const can = chCanTinh(k)
  for (const ch of can) {
    if (!lanTinh(k, ch)) return false
    if (theCuaCh(k, ch).sot.length > 0) return false
  }
  return true
}

/** Tháng mới nhất có ít nhất 1 cửa hàng đã tính khấu hao */
export function thangTinhMoiNhat(): KyTs {
  let maxSo = 0
  let maxKy: KyTs = { thang: 0, nam: 0 }
  for (const k of mapLanTinh.keys()) {
    const [ym] = k.split('|')
    const [nam, thang] = ym.split('-').map(Number)
    const s = nam * 12 + thang
    if (s > maxSo) {
      maxSo = s
      maxKy = { thang, nam }
    }
  }
  return maxKy
}

/** Tháng mới nhất mà nó và mọi tháng trước đều đã tính đủ */
export function thangDaTinh(): KyTs {
  const khoa = `${banPhieuHienTai()}|${banTinh}|${lanDoiDanhMuc()}`
  if (khoa === cacheKhoa) return cacheDaTinh

  const moiNhat = thangTinhMoiNhat()
  let kq = kyTruoc(KY_BAT_DAU)
  let cur: KyTs = { ...KY_BAT_DAU }
  while (kySo(cur) <= kySo(moiNhat)) {
    if (!thangDu(cur)) break
    kq = cur
    cur = kyTiep(cur)
  }

  cacheKhoa = khoa
  cacheDaTinh = kq
  return kq
}

/** Các tháng thẻ đã nằm trong chứng từ tính khấu hao, sắp tăng dần */
export function thangTinhCua(ma: string): KyTs[] {
  const map = new Map<number, KyTs>()
  for (const [k, lt] of mapLanTinh.entries()) {
    if (!lt.the.includes(ma)) continue
    const [ym] = k.split('|')
    const [nam, thang] = ym.split('-').map(Number)
    const ky = { thang, nam }
    map.set(kySo(ky), ky)
  }
  return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([, ky]) => ky)
}

/** Số tiền khấu hao đã tính vào chứng từ của một thẻ trong tháng k (hoặc tại một cửa hàng ch) */
export function khDaTinh(ts: TaiSan, k: KyTs, ch?: string): number {
  if (thieuThongTin(ts).length > 0) return 0
  const kh = khauHaoThang(ts, dsBienDong(), k)
  if (kh.tien === 0) return 0
  let tong = 0
  for (const c of kh.theoCh) {
    if (ch !== undefined && c.ch !== ch) continue
    if (lanTinh(k, c.ch)?.the.includes(ts.ma)) tong += c.tien
  }
  return tong
}

function tongKhDen(ts: TaiSan, bd: BienDong[], kyBatDau: KyTs, kyDen: KyTs): number {
  if (kySo(kyBatDau) > kySo(kyDen)) return 0
  let tong = 0
  for (const d of lichKhauHao(ts, bd)) {   // chạy một lượt, tính lại từng tháng thì chậm khi nhiều thẻ
    if (kySo(d.k) > kySo(kyDen)) break
    if (lanTinh(d.k, d.ch)?.the.includes(ts.ma)) tong += d.tien
  }
  return tong
}

/** Số liệu đã tính khấu hao của thẻ đến tháng den (không truyền den lấy tới lần tính mới nhất và tính cả biến động đã lập) */
export function soDaTinh(
  ts: TaiSan,
  den?: KyTs,
): { nguyenGia: number; haoMon: number; conLai: number; khNam: number; soThangCon: number } {
  const kyDen = den ?? thangTinhMoiNhat()
  const namXem = den?.nam ?? 2026
  const bdAll = dsBienDong()
    .filter(b => b.ma === ts.ma)
    .sort((a, b) => ngaySo(a.ngay) - ngaySo(b.ngay))
  const denSo = den ? ngaySo(ngayCuoiThang(den)) : Number.MAX_SAFE_INTEGER
  const bdXet = bdAll.filter(b => ngaySo(b.ngay) <= denSo)

  if (thieuThongTin(ts).length > 0) {
    const hm = ts.haoMonDau ?? 0
    return { nguyenGia: ts.nguyenGia, haoMon: hm, conLai: Math.max(0, ts.nguyenGia - hm), khNam: 0, soThangCon: 0 }
  }

  let khNam = 0
  for (let m = 1; m <= 12; m++) {
    const kyM = { thang: m, nam: namXem }
    if (kySo(kyM) > kySo(kyDen)) break
    khNam += khDaTinh(ts, kyM)
  }

  if (bdXet.some(b => b.kieu === 'tl')) {
    return { nguyenGia: 0, haoMon: 0, conLai: 0, khNam, soThangCon: 0 }
  }

  const nKh = parseNgay(ts.ngayKh)
  const kyKh: KyTs = { thang: nKh.m, nam: nKh.y }
  const haoMon = (ts.haoMonDau ?? 0) + tongKhDen(ts, bdAll, kyKh, kyDen)

  let nguyenGia = ts.nguyenGia
  let giaTinh = ts.nguyenGia - (ts.haoMonDau ?? 0)
  let soThangHien = ts.soThang

  for (let i = 0; i < bdXet.length; i++) {
    const b = bdXet[i]
    if (b.kieu !== 'dg') continue
    const dDg = parseNgay(b.ngay)
    const kyDg: KyTs = { thang: dDg.m, nam: dDg.y }
    const bdTruoc = bdXet.slice(0, i)
    const chDg = tinhTrang(ts, bdTruoc, b.ngay).ch
    if (kySo(kyDg) <= kySo(kyDen) && lanTinh(kyDg, chDg)) {
      nguyenGia = tinhTrang(ts, bdXet.slice(0, i + 1), b.ngay).nguyenGia
    } else {
      const hmTruoc = (ts.haoMonDau ?? 0) + tongKhDen(ts, bdAll, kyKh, kyTruoc(kyDg))
      nguyenGia = hmTruoc + b.conLaiMoi
    }
    giaTinh = b.conLaiMoi
    soThangHien = b.soThangMoi
  }

  const conLai = Math.max(0, nguyenGia - haoMon)
  const muc = soThangHien > 0 ? giaTinh / soThangHien : 0
  const soThangCon = conLai <= 0 || muc <= 0 ? 0 : Math.ceil(Math.round((conLai / muc) * 100) / 100)
  return { nguyenGia, haoMon, conLai, khNam, soThangCon }
}

/** Tình trạng hiển thị của thẻ tài sản trên danh sách */
export function tinhTrangThe(
  ts: TaiSan,
): 'Thiếu thông tin' | 'Đang dùng' | 'Ngừng khấu hao' | 'Khấu hao hết' | 'Đã thanh lý' {
  if (thieuThongTin(ts).length > 0) return 'Thiếu thông tin'
  const bd = dsBienDong().filter(b => b.ma === ts.ma)
  if (bd.some(b => b.kieu === 'tl')) return 'Đã thanh lý'
  const so = soDaTinh(ts)
  if (so.conLai <= 0) return 'Khấu hao hết'

  const moiNhat = thangTinhMoiNhat()
  const mocSo = kySo(moiNhat) > 0 ? ngaySo(ngayCuoiThang(moiNhat)) : 0
  const ngungList = bd
    .filter((b): b is Extract<BienDong, { kieu: 'ngung' }> => b.kieu === 'ngung')
    .sort((a, b) => ngaySo(a.ngay) - ngaySo(b.ngay))
  const ngungCuoi = ngungList[ngungList.length - 1]
  if (ngungCuoi && (!ngungCuoi.ngayLai || ngaySo(ngungCuoi.ngayLai) > mocSo)) {
    return 'Ngừng khấu hao'
  }
  return 'Đang dùng'
}

/** Lập, huỷ biến động ở tháng k bị chặn khi tháng sau đã tính (tháng k có thể không có chứng từ vì cả cửa hàng ngừng) hoặc đã khoá sổ */
function chanThang(k: KyTs, chs: string[]): string | undefined {
  const moiNhat = thangTinhMoiNhat()
  if (kySo(moiNhat) > kySo(k)) return `Xoá khấu hao tháng ${fmtKy(moiNhat)} trước.`
  const chKhoa = chs.find(ch => daKhoaSoPh(ngayCuoiThang(k), ch, ['ts']))
  return chKhoa ? `${tenCuaHang(chKhoa)} đã khoá sổ tháng ${fmtKy(k)}.` : undefined
}

/** Kiểm tra điều kiện chặn khi lập biến động cho thẻ ở ngày DD/MM/YYYY */
export function kiemBienDong(ma: string, ngay: string, chMoi?: string): string | undefined {
  const ts = dsTaiSan().find(x => x.ma === ma)
  if (!ts) return `Không tìm thấy tài sản ${ma}.`

  const thieu = thieuThongTin(ts)
  if (thieu.length > 0) {
    return `Thẻ ${ma} còn thiếu: ${thieu.join(', ')}. Bổ sung xong mới lập được phiếu.`
  }

  const bdTs = dsBienDong().filter(b => b.ma === ma)
  const daTl = bdTs.find(b => b.kieu === 'tl')
  if (daTl) return `Tài sản ${ma} đã thanh lý ngày ${daTl.ngay}.`

  const chHien = tinhTrang(ts, bdTs, ngay).ch
  if (chMoi !== undefined && chMoi === chHien) {
    return 'Cửa hàng nhận phải khác cửa hàng đang dùng.'
  }

  const nSo = ngaySo(ngay)
  const phieuSau = bdTs
    .filter(b => ngaySo(b.ngay) > nSo)
    .sort((a, b) => ngaySo(a.ngay) - ngaySo(b.ngay))
  if (phieuSau.length > 0) {
    const p = phieuSau[0]
    return `Tài sản ${ma} có phiếu ${p.so} ngày ${p.ngay}, sau ngày đang nhập.`
  }

  const { m, y } = parseNgay(ngay)
  const kyT: KyTs = { thang: m, nam: y }
  if (lanTinh(kyT, chHien) || (chMoi !== undefined && lanTinh(kyT, chMoi))) {
    return `Tháng ${fmtKy(kyT)} đã tính khấu hao, xoá khấu hao tháng đó trước.`
  }
  const loiThang = chanThang(kyT, chMoi !== undefined ? [chHien, chMoi] : [chHien])
  if (loiThang) return loiThang

  const truoc = kyTruoc(kyT)
  if (kySo(truoc) >= kySo(KY_BAT_DAU) && !thangDu(truoc)) {
    return `Chưa tính khấu hao tháng ${fmtKy(truoc)}, tính xong mới lập được phiếu.`
  }

  return undefined
}

/** Kiểm tra điều kiện chặn khi huỷ phiếu biến động mới nhất của thẻ */
export function kiemHuyBienDong(ma: string): string | undefined {
  const ts = dsTaiSan().find(x => x.ma === ma)
  if (!ts) return `Không tìm thấy tài sản ${ma}.`

  const bdTs = dsBienDong().filter(b => b.ma === ma)
  if (bdTs.length === 0) return undefined

  let moiNhat = bdTs[0]
  let maxSo = ngaySo(moiNhat.ngay)
  for (const b of bdTs) {
    const s = ngaySo(b.ngay)
    if (s > maxSo) {
      maxSo = s
      moiNhat = b
    }
  }

  const { m, y } = parseNgay(moiNhat.ngay)
  const kyB: KyTs = { thang: m, nam: y }
  const bdTruoc = bdTs.filter(b => b !== moiNhat && ngaySo(b.ngay) <= maxSo)
  const chTruoc = thieuThongTin(ts).length === 0 ? tinhTrang(ts, bdTruoc, moiNhat.ngay).ch : ts.ch

  if (lanTinh(kyB, chTruoc) || (moiNhat.kieu === 'dc' && lanTinh(kyB, moiNhat.chMoi))) {
    return `Tháng ${fmtKy(kyB)} đã tính khấu hao, xoá khấu hao tháng đó trước.`
  }
  return chanThang(kyB, moiNhat.kieu === 'dc' ? [chTruoc, moiNhat.chMoi] : [chTruoc])
}

/** Kiểm tra điều kiện chặn khi tính khấu hao tháng k cho cửa hàng ch */
export function loiTinh(k: KyTs, ch: string): string | undefined {
  const truoc = kyTruoc(k)
  if (kySo(truoc) >= kySo(KY_BAT_DAU) && !thangDu(truoc)) {
    return `Tính khấu hao tháng ${fmtKy(truoc)} trước.`
  }
  const moiNhat = thangTinhMoiNhat()
  if (kySo(moiNhat) > kySo(k)) {
    return `Xoá khấu hao tháng ${fmtKy(moiNhat)} trước.`
  }
  if (daKhoaSoPh(ngayCuoiThang(k), ch, ['ts'])) {
    return `${tenCuaHang(ch)} đã khoá sổ tháng ${fmtKy(k)}.`
  }
  return undefined
}

/** Kiểm tra điều kiện chặn khi xoá khấu hao tháng k cho cửa hàng ch */
export function loiXoa(k: KyTs, ch: string): string | undefined {
  const moiNhat = thangTinhMoiNhat()
  if (kySo(moiNhat) > kySo(k)) {
    return `Xoá khấu hao tháng ${fmtKy(moiNhat)} trước.`
  }
  if (daKhoaSoPh(ngayCuoiThang(k), ch, ['ts'])) {
    return `${tenCuaHang(ch)} đã khoá sổ tháng ${fmtKy(k)}.`
  }
  // Phiếu lập ở tháng sau lấy số hao mòn của tháng này, xoá tháng này thì số trên phiếu sai
  const the = lanTinh(k, ch)?.the ?? []
  const sau = dsBienDong().find(b => the.includes(b.ma) && ngaySo(b.ngay) > ngaySo(ngayCuoiThang(k)))
  if (sau) return `Huỷ phiếu ${sau.so} ngày ${sau.ngay} của thẻ ${sau.ma} trước.`
  return undefined
}

/** Sinh số phiếu kế tiếp theo đầu số và tháng của ngày DD/MM/YYYY */
export function soPhieuKe(tienTo: string, ngay: string): string {
  const [, mm, yyyy] = ngay.split('/')
  const dau = `${tienTo}${yyyy.slice(-2)}${mm}-`
  let max = 0
  for (const r of dsPhieuTs()) {
    const so = String(r.so ?? '')
    if (!so.startsWith(dau)) continue
    const duoi = Number(so.slice(dau.length))
    if (Number.isFinite(duoi) && duoi > max) max = duoi
  }
  return `${dau}${String(max + 1).padStart(4, '0')}`
}

/** Hook đọc danh sách tài sản, biến động và số phiên bản, tự vẽ lại khi phiếu hoặc lần tính đổi */
export function useTaiSan(): { taiSan: TaiSan[]; bienDong: BienDong[]; ban: number } {
  const banPhieu = useBanPhieu()
  const tinh = useSyncExternalStore(
    f => { ngheTinh.add(f); return () => { ngheTinh.delete(f) } },
    () => banTinh,
  )
  const ban = banPhieu + tinh
  return useMemo(() => ({
    taiSan: dsTaiSan(),
    bienDong: dsBienDong(),
    ban,
  }), [ban])
}
