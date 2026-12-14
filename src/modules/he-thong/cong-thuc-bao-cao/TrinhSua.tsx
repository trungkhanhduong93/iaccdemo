import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type {
  BanGhiDe,
  CheDo,
  ChiTieu,
  CotBaoCao,
  KyTinh,
  MaMau,
  MauBaoCao,
  Nguon,
  ThanhPhan,
  TruongDe,
} from '../../tong-hop/cong-thuc/kieu'
import { cotHien } from '../../tong-hop/cong-thuc/cot'
import { kiemMau } from '../../tong-hop/cong-thuc/kiem'
import { docBanGhiDe, gopMau, luuBanGhiDe } from '../../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../../tong-hop/cong-thuc/mau-goc'
import { phanTichBieuThuc, tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'
import { docBaoCaoTuTao, luuBaoCaoTuTao } from '../../tong-hop/cong-thuc/tu-tao'
import { soCai, tkTheoCheDo } from '../../tong-hop/so-cai'
import { heThongTk, type TaiKhoanDef } from '../../danh-muc/he-thong-tk'
import { dsTheoDoiChiTiet } from '../../danh-muc/HeThongTaiKhoan'
import { DS_CONG_VIEC_17, DS_HANG_HOA_12, DS_QUY_TIEN_112 } from '../../danh-muc/data'
import { DS_TIEN_TE } from '../../danh-muc/tien-te'
import { KHACH, NCC, NHAN_VIEN } from '../../../data/mock'
import { useSession } from '../../../app/session'
import { Select } from '../../../ui/Dropdown'
import { Icon } from '../../../ui/Icon'
import { fold, money, pct } from '../../../ui/format'
import { HopCauHinhCot } from './HopCauHinhCot'
import { HopKiemTra } from './HopKiemTra'
import { LichSu } from './LichSu'

export interface TrinhSuaProps {
  ma: MaMau
  onQuayLai: () => void
}

const KY_CHAY_THU: { ky: KyTinh; nhan: string }[] = [
  { ky: { thang: 10, nam: 2026 }, nhan: 'Tháng 10/2026 (01/10 – 31/10/2026)' },
  { ky: { thang: 9, nam: 2026 }, nhan: 'Tháng 9/2026 (01/09 – 30/09/2026)' },
  { ky: { thang: 8, nam: 2026 }, nhan: 'Tháng 8/2026 (01/08 – 31/08/2026)' },
]

const NHAN_MOC: Record<'dauNam' | 'dauKy' | 'cuoiKy', string> = {
  dauNam: 'đầu năm',
  dauKy: 'đầu kỳ',
  cuoiKy: 'cuối kỳ',
}

const NHAN_KHOANG: Record<'trongKy' | 'luyKe' | 'kyTruoc' | 'cungKyNamTruoc', string> = {
  trongKy: 'trong kỳ',
  luyKe: 'luỹ kế',
  kyTruoc: 'kỳ trước',
  cungKyNamTruoc: 'cùng kỳ năm trước',
}

interface NguonLuaChon {
  key: string
  nhan: string
  nguon: Nguon
}

const NGUON_OPTIONS: NguonLuaChon[] = [
  { key: 'soDu:no:cuoiKy', nhan: 'Số dư Nợ cuối kỳ', nguon: { loai: 'soDu', ben: 'no', moc: 'cuoiKy' } },
  { key: 'soDu:co:cuoiKy', nhan: 'Số dư Có cuối kỳ', nguon: { loai: 'soDu', ben: 'co', moc: 'cuoiKy' } },
  { key: 'soDu:no:dauKy', nhan: 'Số dư Nợ đầu kỳ', nguon: { loai: 'soDu', ben: 'no', moc: 'dauKy' } },
  { key: 'soDu:co:dauKy', nhan: 'Số dư Có đầu kỳ', nguon: { loai: 'soDu', ben: 'co', moc: 'dauKy' } },
  { key: 'soDu:no:dauNam', nhan: 'Số dư Nợ đầu năm', nguon: { loai: 'soDu', ben: 'no', moc: 'dauNam' } },
  { key: 'soDu:co:dauNam', nhan: 'Số dư Có đầu năm', nguon: { loai: 'soDu', ben: 'co', moc: 'dauNam' } },
  { key: 'soDuDoiTuong:no:cuoiKy', nhan: 'Số dư Nợ đối tượng cuối kỳ', nguon: { loai: 'soDuDoiTuong', ben: 'no', moc: 'cuoiKy' } },
  { key: 'soDuDoiTuong:co:cuoiKy', nhan: 'Số dư Có đối tượng cuối kỳ', nguon: { loai: 'soDuDoiTuong', ben: 'co', moc: 'cuoiKy' } },
  { key: 'soDuDoiTuong:no:dauNam', nhan: 'Số dư Nợ đối tượng đầu năm', nguon: { loai: 'soDuDoiTuong', ben: 'no', moc: 'dauNam' } },
  { key: 'soDuDoiTuong:co:dauNam', nhan: 'Số dư Có đối tượng đầu năm', nguon: { loai: 'soDuDoiTuong', ben: 'co', moc: 'dauNam' } },
  { key: 'phatSinh:no:trongKy', nhan: 'Phát sinh Nợ trong kỳ', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' } },
  { key: 'phatSinh:co:trongKy', nhan: 'Phát sinh Có trong kỳ', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' } },
  { key: 'phatSinh:no:luyKe', nhan: 'Phát sinh Nợ luỹ kế', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'luyKe' } },
  { key: 'phatSinh:co:luyKe', nhan: 'Phát sinh Có luỹ kế', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'luyKe' } },
  { key: 'phatSinh:no:kyTruoc', nhan: 'Phát sinh Nợ kỳ trước', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'kyTruoc' } },
  { key: 'phatSinh:co:kyTruoc', nhan: 'Phát sinh Có kỳ trước', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'kyTruoc' } },
  { key: 'phatSinh:no:cungKyNamTruoc', nhan: 'Phát sinh Nợ cùng kỳ năm trước', nguon: { loai: 'phatSinh', ben: 'no', khoang: 'cungKyNamTruoc' } },
  { key: 'phatSinh:co:cungKyNamTruoc', nhan: 'Phát sinh Có cùng kỳ năm trước', nguon: { loai: 'phatSinh', ben: 'co', khoang: 'cungKyNamTruoc' } },
]

function khoaNguon(n: Nguon): string {
  return n.loai === 'phatSinh' ? `${n.loai}:${n.ben}:${n.khoang}` : `${n.loai}:${n.ben}:${n.moc}`
}

function nhanNguonThuong(n: Nguon): string {
  const ben = n.ben === 'no' ? 'Nợ' : 'Có'
  if (n.loai === 'soDu') return `số dư ${ben} ${NHAN_MOC[n.moc]}`
  if (n.loai === 'soDuDoiTuong') return `số dư ${ben} ${NHAN_MOC[n.moc]}`
  return `phát sinh ${ben} ${NHAN_KHOANG[n.khoang]}`
}

const CHIA_KEY = 'iacc-ct-chia'

function docTyLeChia(): number {
  try {
    const v = Number(localStorage.getItem(CHIA_KEY))
    return Number.isFinite(v) && v >= 30 && v <= 70 ? v : 50
  } catch {
    return 50
  }
}

function noiDanhSach(ds: string[]): string {
  return ds.join(', ')
}

function cauDocCongThuc(d: ChiTieu, dongTheoMa: Map<string, ChiTieu>): string {
  if (d.kieu === 'tieuDe') return 'Dòng tiêu đề, không lấy số liệu.'
  if (d.kieu === 'nhapTay') return 'Dòng này nhập số trực tiếp theo từng kỳ.'
  if (d.kieu === 'tong') {
    const raw = d.bieuThuc?.trim() ?? ''
    if (!raw) return 'Chưa nhập công thức cộng trừ cho dòng này.'
    const donGian = raw.match(/^\s*([+-]?\s*\[\s*[^[\]]+\s*\](?:\s*[+-]\s*\[\s*[^[\]]+\s*\])*)\s*$/)
    if (donGian) {
      const cong: string[] = []
      const tru: string[] = []
      const re = /([+-]?)\s*\[\s*([^[\]]+)\s*\]/g
      let m: RegExpExecArray | null
      while ((m = re.exec(raw)) !== null) {
        const ma = m[2].trim()
        if (m[1] === '-') tru.push(ma)
        else cong.push(ma)
      }
      if (cong.length > 0 || tru.length > 0) {
        let s = 'Dòng này = '
        if (cong.length > 0) {
          const dsCong =
            cong.length > 1 && tru.length === 0
              ? `${cong.slice(0, -1).join(', ')} và ${cong[cong.length - 1]}`
              : noiDanhSach(cong)
          s += `cộng dòng ${dsCong}`
        }
        if (tru.length > 0) s += `${cong.length > 0 ? ', trừ dòng ' : 'trừ dòng '}${noiDanhSach(tru)}`
        return s
      }
    }
    const doc = raw.replace(/\[([^[\]]+)\]/g, (_, maRaw: string) => {
      const ma = maRaw.trim()
      const dong = dongTheoMa.get(ma)
      return dong ? `dòng ${ma} (${dong.ten})` : `dòng ${ma}`
    })
    return `Dòng này = ${doc}`
  }

  const ds = d.thanhPhan ?? []
  const gomVe = (dau: 1 | -1) => {
    const nhoms: { nhan: string; duoi: string; tks: string[] }[] = []
    const idxTheoKey = new Map<string, number>()
    for (const tp of ds) {
      if (tp.dau !== dau) continue
      const tks = tp.tk.length > 0 ? tp.tk : ['(chưa chọn)']
      const nhan = nhanNguonThuong(tp.nguon)
      const nhanHoa = nhan.charAt(0).toUpperCase() + nhan.slice(1)
      const dmParts = tp.locDm
        ? Object.entries(tp.locDm)
            .filter(([, ds]) => ds.length > 0)
            .map(([nhan, ds]) => `${nhan}: ${ds.join(', ')}`)
        : []
      const duoiParts: string[] = []
      if (tp.doiUng && tp.doiUng.tk.length > 0) {
        duoiParts.push(`${tp.doiUng.kieu === 'chi' ? 'chỉ đối ứng TK ' : 'trừ đối ứng TK '}${tp.doiUng.tk.join(', ')}`)
      }
      if (dmParts.length > 0) duoiParts.push(dmParts.join('; '))
      const duoi = duoiParts.length > 0 ? ` (${duoiParts.join('; ')})` : ''
      const key = `${nhanHoa}||${duoi}`
      const coSan = idxTheoKey.get(key)
      if (coSan !== undefined) {
        nhoms[coSan].tks.push(...tks)
      } else {
        idxTheoKey.set(key, nhoms.length)
        nhoms.push({ nhan: nhanHoa, duoi, tks: [...tks] })
      }
    }
    if (nhoms.length === 0) return ''
    const sep = dau === 1 ? ' + ' : ' − '
    return nhoms.map(g => `${g.nhan} TK ${g.tks.join(sep)}${g.duoi}`).join(sep)
  }

  const cong = gomVe(1)
  const tru = gomVe(-1)
  if (!cong && !tru) return 'Chưa chọn tài khoản cho dòng này.'
  let s = cong ? `Dòng này = ${cong}` : 'Dòng này = '
  if (tru) s += cong ? ` − ${tru}` : `− ${tru}`
  return s
}

function dongQuyTacGoc(d: ChiTieu): string[] {
  if (d.kieu !== 'chiTiet') return []
  const ds = d.thanhPhan ?? []
  const tks = new Set(ds.flatMap(tp => tp.tk))
  const out: string[] = []
  if (ds.some(tp => tp.nguon.loai === 'soDuDoiTuong') && tks.has('131')) {
    out.push('TK 131 tính riêng từng khách hàng.')
  }
  if (ds.some(tp => tp.nguon.loai === 'soDuDoiTuong') && tks.has('331')) {
    out.push('TK 331 tính riêng từng nhà cung cấp.')
  }
  if (ds.some(tp => tp.tungTkCon) && tks.has('333')) {
    out.push('TK 333 xét riêng từng tài khoản con.')
  }
  if (ds.some(tp => tp.doiUng?.kieu === 'tru' && tp.doiUng.tk.includes('911'))) {
    out.push('Bỏ bút toán kết chuyển sang TK 911.')
  }
  return out
}

function tenTaiKhoan(soTk: string, dsTk: readonly TaiKhoanDef[], cheDo: CheDo): string {
  const tim = dsTk.find(t => t.so === soTk)
  if (tim) return tim.ten
  const mapTen = tkTheoCheDo(soTk, cheDo).ten
  if (mapTen && mapTen !== soTk) return mapTen
  return `Nhóm TK ${soTk}`
}

interface MucDanhMuc {
  ma: string
  ten: string
}

const NGUON_DANH_MUC: Record<string, MucDanhMuc[]> = {
  'Quỹ': DS_QUY_TIEN_112.filter(x => x.loai === 'Tiền mặt').map(x => ({ ma: x.ma, ten: x.ten })),
  'Tài khoản ngân hàng': DS_QUY_TIEN_112.filter(x => x.loai === 'Ngân hàng').map(x => ({ ma: x.ma, ten: x.ten })),
  'Đối tượng': [...KHACH, ...NCC, ...NHAN_VIEN].map(x => ({ ma: x.ma, ten: x.ten })),
  'Vật tư, hàng hoá': DS_HANG_HOA_12.map(x => ({ ma: x.ma, ten: x.ten })),
  'Công việc': DS_CONG_VIEC_17.map(x => ({ ma: x.ma, ten: x.ten })),
  'Ngoại tệ': DS_TIEN_TE.map(x => ({ ma: x.ma, ten: x.ten })),
}

function chuanHoaLocDm(locDm: Record<string, string[]> | undefined): Record<string, string[]> | undefined {
  if (!locDm) return undefined
  const out: Record<string, string[]> = {}
  for (const k of Object.keys(locDm).sort()) {
    const ds = locDm[k].map(s => s.trim()).filter(Boolean)
    if (ds.length > 0) out[k] = ds
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function chep<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T
}

function tachTk(raw: string): string[] {
  return raw.split(/[,;\s]+/).map(s => s.trim()).filter(Boolean)
}

export function moTaThanhPhan(tp: ThanhPhan): string {
  const dau = tp.dau === -1 ? '−' : '+'
  const n = tp.nguon
  const ben = n.ben === 'no' ? 'Nợ' : 'Có'
  let nguonStr = ''
  if (n.loai === 'soDu') nguonStr = `Dư ${ben} ${NHAN_MOC[n.moc]}`
  else if (n.loai === 'soDuDoiTuong') nguonStr = `Dư ${ben} đối tượng ${NHAN_MOC[n.moc]}`
  else nguonStr = `Phát sinh ${ben} ${NHAN_KHOANG[n.khoang]}`

  const tk = tp.tk.length > 0 ? tp.tk.join(', ') : '(chưa chọn TK)'
  const du = tp.doiUng && tp.doiUng.tk.length > 0
    ? ` · ${tp.doiUng.kieu === 'chi' ? 'chỉ đối ứng' : 'trừ đối ứng'} ${tp.doiUng.tk.join(', ')}`
    : ''
  const dm = tp.locDm
    ? Object.entries(tp.locDm)
        .filter(([, ds]) => ds.length > 0)
        .map(([nhan, ds]) => ` · ${nhan}: ${ds.join(', ')}`)
        .join('')
    : ''
  const con = tp.tungTkCon ? ' · từng TK con' : ''
  return `${dau} ${nguonStr} · ${tk}${du}${dm}${con}`
}

export function moTaChiTieu(d: ChiTieu): string {
  if (d.kieu === 'tieuDe') return 'Dòng tiêu đề'
  if (d.kieu === 'tong') return d.bieuThuc?.trim() || '(chưa nhập biểu thức)'
  if (d.kieu === 'nhapTay') return 'Nhập tay theo kỳ'
  const ds = d.thanhPhan ?? []
  if (ds.length === 0) return '(chưa có thành phần)'
  return ds.map(moTaThanhPhan).join(' ; ')
}

function chuanHoaThanhPhan(tp: ThanhPhan): ThanhPhan {
  const out: ThanhPhan = {
    id: tp.id,
    dau: tp.dau,
    nguon: tp.nguon,
    tk: tp.tk.map(s => s.trim()).filter(Boolean),
  }
  if (tp.doiUng) {
    out.doiUng = {
      kieu: tp.doiUng.kieu,
      tk: tp.doiUng.tk.map(s => s.trim()).filter(Boolean),
    }
  }
  const locDm = chuanHoaLocDm(tp.locDm)
  if (locDm) out.locDm = locDm
  if (tp.tungTkCon) out.tungTkCon = true
  return out
}

function chuanHoaDsThanhPhan(ds: readonly ThanhPhan[] | undefined): ThanhPhan[] {
  return (ds ?? []).map(chuanHoaThanhPhan)
}

function chuanHoaNhapTay(nt: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = {}
  if (!nt) return out
  for (const k of Object.keys(nt).sort()) {
    const v = nt[k]
    if (typeof v === 'number' && !Number.isNaN(v)) out[k] = v
  }
  return out
}

function taoPatchDong(d: ChiTieu, g: ChiTieu): Partial<TruongDe> {
  const patch: Partial<TruongDe> = {}
  if (d.kieu !== g.kieu) patch.kieu = d.kieu
  if (Boolean(d.amVe0) !== Boolean(g.amVe0)) patch.amVe0 = Boolean(d.amVe0)
  if ((d.bieuThuc ?? '') !== (g.bieuThuc ?? '')) patch.bieuThuc = d.bieuThuc ?? ''
  const tpD = chuanHoaDsThanhPhan(d.thanhPhan)
  const tpG = chuanHoaDsThanhPhan(g.thanhPhan)
  if (JSON.stringify(tpD) !== JSON.stringify(tpG)) patch.thanhPhan = chep(tpD)
  const ntD = chuanHoaNhapTay(d.nhapTay)
  const ntG = chuanHoaNhapTay(g.nhapTay)
  if (JSON.stringify(ntD) !== JSON.stringify(ntG)) patch.nhapTay = ntD
  return patch
}

function dongKhacGoc(d: ChiTieu, goc: MauBaoCao | null): boolean {
  if (!goc) return false
  const g = goc.dong.find(x => x.id === d.id)
  if (!g) return true
  return Object.keys(taoPatchDong(d, g)).length > 0
}

function taoBanGhiDe(mau: MauBaoCao, goc: MauBaoCao, donVi: string, nguoi: string): BanGhiDe {
  const sua: Record<string, Partial<TruongDe>> = {}
  const them: ChiTieu[] = []

  for (const d of mau.dong) {
    const g = goc.dong.find(x => x.id === d.id)
    if (!g) {
      them.push(chep(d))
      continue
    }
    const patch = taoPatchDong(d, g)
    if (Object.keys(patch).length > 0) sua[d.id] = patch
  }

  const doiCot = JSON.stringify(mau.cot) !== JSON.stringify(goc.cot)
  return {
    maMau: goc.ma,
    donVi,
    phienBanGoc: goc.phienBanGoc,
    sua,
    them,
    ...(doiCot ? { cot: chep(mau.cot) } : {}),
    suaLuc: new Date().toISOString(),
    suaBoi: nguoi,
  }
}

function layTapConChau(ds: readonly ChiTieu[], gocId: string): Set<string> {
  const tap = new Set<string>([gocId])
  let themMoi = true
  while (themMoi) {
    themMoi = false
    for (const d of ds) {
      if (d.chaId && tap.has(d.chaId) && !tap.has(d.id)) {
        tap.add(d.id)
        themMoi = true
      }
    }
  }
  return tap
}

function sinhMaConMoi(ds: readonly ChiTieu[], maCha?: string): string {
  const goc = maCha?.trim()
  if (!goc) return ''
  const daCo = new Set(ds.map(d => d.ma?.trim()).filter(Boolean))
  let so = 1
  while (daCo.has(`${goc}.${so}`)) so++
  return `${goc}.${so}`
}

function doanNguonTheoDauSo(soTk: string, dau: 1 | -1): Omit<ThanhPhan, 'id'> {
  const dauSo = soTk.trim()[0]
  if (dauSo === '1' || dauSo === '2') {
    return { dau, nguon: { loai: 'soDu', ben: 'no', moc: 'cuoiKy' }, tk: [soTk] }
  }
  if (dauSo === '3' || dauSo === '4') {
    return { dau, nguon: { loai: 'soDu', ben: 'co', moc: 'cuoiKy' }, tk: [soTk] }
  }
  if (dauSo === '5' || dauSo === '7') {
    return {
      dau,
      nguon: { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' },
      tk: [soTk],
      doiUng: { kieu: 'tru', tk: ['911'] },
    }
  }
  if (dauSo === '6' || dauSo === '8') {
    return {
      dau,
      nguon: { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' },
      tk: [soTk],
      doiUng: { kieu: 'tru', tk: ['911'] },
    }
  }
  return { dau, nguon: { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' }, tk: [soTk] }
}

interface OChonTaiKhoanProps {
  value: string
  ariaLabel: string
  placeholder: string
  dsTk: TaiKhoanDef[]
  soDuTk: Map<string, number>
  onChangeRaw: (raw: string) => void
}

function OChonTaiKhoan({ value, ariaLabel, placeholder, dsTk, soDuTk, onChangeRaw }: OChonTaiKhoanProps) {
  const [mo, setMo] = useState(false)
  const cuoiDauPhay = Math.max(value.lastIndexOf(','), value.lastIndexOf(';'))
  const phanTruoc = cuoiDauPhay >= 0 ? value.slice(0, cuoiDauPhay + 1) : ''
  const tuKhoa = (cuoiDauPhay >= 0 ? value.slice(cuoiDauPhay + 1) : value).trim().toLowerCase()

  const goiY = useMemo(() => {
    const loc = tuKhoa
      ? dsTk.filter(t => t.so.toLowerCase().includes(tuKhoa) || t.ten.toLowerCase().includes(tuKhoa))
      : dsTk
    return loc.slice(0, 12)
  }, [dsTk, tuKhoa])

  const chonTk = (so: string) => {
    const tienTo = phanTruoc ? `${phanTruoc.trimEnd()} ` : ''
    onChangeRaw(`${tienTo}${so}`)
    setMo(false)
  }

  return (
    <div className="ct-tk-wrap">
      <input
        className="inp ct-tk-inp"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onFocus={() => setMo(true)}
        onBlur={() => setMo(false)}
        onKeyDown={e => {
          if (e.key === 'Escape') setMo(false)
        }}
        onChange={e => {
          onChangeRaw(e.target.value)
          setMo(true)
        }}
      />
      {mo && (
        <div className="ct-tk-goiy" role="listbox" aria-label={`Gợi ý ${ariaLabel}`}>
          {goiY.length === 0 ? (
            <div className="ct-tk-goiy-rong">Không có tài khoản khớp</div>
          ) : (
            goiY.map(t => {
              const sd = soDuTk.get(t.so) ?? 0
              return (
                <button
                  key={t.so}
                  type="button"
                  className="ct-tk-goiy-item"
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => chonTk(t.so)}
                >
                  <span className="ct-tk-goiy-l">
                    <b>{t.so}</b>
                    <span>{t.ten}</span>
                  </span>
                  <span className="ct-tk-goiy-so">{sd !== 0 ? money(sd) : '0'}</span>
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}

function dinhDangO(val: number | null | undefined, cot: CotBaoCao): string {
  if (val === null || val === undefined) return '—'
  if (cot.dinhDang === 'phanTram') return pct(val, 2)
  return money(val)
}

function taiMauBanDau(ma: MaMau, donVi: string): MauBaoCao {
  const goc = MAU_GOC[ma]
  if (goc) {
    const de = docBanGhiDe(donVi, ma)
    const gop = gopMau(goc, de)
    if (de?.cot) gop.cot = chep(de.cot)
    return gop
  }
  const tuTao = docBaoCaoTuTao(donVi).find(m => m.ma === ma)
  return tuTao ? chep(tuTao) : { ma, ten: 'Báo cáo tự tạo', loai: 'tuTao', phienBanGoc: 1, cot: [], dong: [] }
}

/** Trình sửa công thức báo cáo kiểu Notion (màn b). */
interface HopChonDanhMucProps {
  tenDm: string
  soTk: string
  ds: readonly MucDanhMuc[]
  daChon: readonly string[]
  onDongY: (dsMa: string[]) => void
  onHuy: () => void
}

function HopChonDanhMuc({ tenDm, soTk, ds, daChon, onDongY, onHuy }: HopChonDanhMucProps) {
  const [tim, setTim] = useState('')
  const [chonSet, setChonSet] = useState<Set<string>>(() => new Set(daChon))
  const allRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onHuy()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onHuy])

  const q = fold(tim.trim())
  const locDs = useMemo(
    () => (q ? ds.filter(x => fold(x.ma).includes(q) || fold(x.ten).includes(q)) : ds),
    [ds, q],
  )
  const tatCaTrongLoc = locDs.length > 0 && locDs.every(x => chonSet.has(x.ma))
  const motPhanTrongLoc = !tatCaTrongLoc && locDs.some(x => chonSet.has(x.ma))

  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = motPhanTrongLoc
  }, [motPhanTrongLoc])

  const doiTatCa = (bat: boolean) => {
    setChonSet(prev => {
      const next = new Set(prev)
      for (const x of locDs) {
        if (bat) next.add(x.ma)
        else next.delete(x.ma)
      }
      return next
    })
  }

  const doiMuc = (maMuc: string) => {
    setChonSet(prev => {
      const next = new Set(prev)
      if (next.has(maMuc)) next.delete(maMuc)
      else next.add(maMuc)
      return next
    })
  }

  return createPortal(
    <div
      className="overlay t1059-overlay"
      onClick={e => {
        if (e.target === e.currentTarget) onHuy()
      }}
    >
      <div className="t1059-modal t1067-modal" role="dialog" aria-modal="true" aria-labelledby="t1067-dm-title">
        <div className="pn-dau t1059-modal-h">
          <div>
            <h3 id="t1067-dm-title">Chọn {tenDm} · TK {soTk || '—'}</h3>
          </div>
          <button type="button" className="btn-ic" aria-label="Đóng" onClick={onHuy}>
            ×
          </button>
        </div>

        <div className="t1067-modal-b">
          <input
            type="search"
            className="inp"
            aria-label={`Tìm ${tenDm}`}
            placeholder="Tìm theo mã hoặc tên"
            value={tim}
            onChange={e => setTim(e.target.value)}
            autoFocus
          />

          <div className="t1067-tbl-wrap">
            <table className="t1059-bang t1067-tbl">
              <thead>
                <tr>
                  <th className="t1067-chk-col">
                    <input
                      ref={allRef}
                      type="checkbox"
                      aria-label="Chọn tất cả"
                      checked={tatCaTrongLoc}
                      onChange={e => doiTatCa(e.target.checked)}
                    />
                  </th>
                  <th className="t1067-ma-col">Mã</th>
                  <th>Tên</th>
                </tr>
              </thead>
              <tbody>
                {locDs.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="t1067-empty">
                      Không có mục phù hợp.
                    </td>
                  </tr>
                ) : (
                  locDs.map(x => {
                    const daTich = chonSet.has(x.ma)
                    return (
                      <tr key={x.ma} className={daTich ? 'is-on' : undefined} onClick={() => doiMuc(x.ma)}>
                        <td className="t1067-chk-col">
                          <input
                            type="checkbox"
                            aria-label={`Chọn ${x.ma} ${x.ten}`}
                            checked={daTich}
                            onChange={() => doiMuc(x.ma)}
                            onClick={e => e.stopPropagation()}
                          />
                        </td>
                        <td className="t1067-ma-col">{x.ma}</td>
                        <td>{x.ten}</td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pn-chan t1059-modal-f">
          <span className="t1059-f-l">
            {chonSet.size > 0 ? `Đã chọn ${chonSet.size} mục` : 'Chưa chọn mục nào'}
          </span>
          <div className="t1067-f-r">
            <button type="button" className="btn" onClick={onHuy}>
              Huỷ
            </button>
            <button
              type="button"
              className="btn pri"
              onClick={() => onDongY(ds.filter(x => chonSet.has(x.ma)).map(x => x.ma))}
            >
              Đồng ý
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function TrinhSua({ ma, onQuayLai }: TrinhSuaProps) {
  const { s, toast } = useSession()
  const cheDoBc: CheDo = s.cheDo === 'TT133' ? 'TT133' : 'TT99'
  const mauGoc = MAU_GOC[ma] ?? null

  const [mau, setMau] = useState<MauBaoCao>(() => taiMauBanDau(ma, s.donVi))
  const [ky, setKy] = useState<KyTinh>({ thang: 10, nam: 2026 })
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const banDau = taiMauBanDau(ma, s.donVi)
    return banDau.dong.find(d => d.kieu !== 'tieuDe')?.id ?? banDau.dong[0]?.id ?? null
  })
  const [duText, setDuText] = useState<Record<string, string>>({})
  const [picker, setPicker] = useState<{ dau: 1 | -1; query: string } | null>(null)
  const [locOpenKey, setLocOpenKey] = useState<string | null>(null)
  const [hopDm, setHopDm] = useState<{
    dongId: string
    tpId: string
    tkIdx: number
    soTk: string
    tenDm: string
    daChon: string[]
  } | null>(null)
  const [moRongDongPal, setMoRongDongPal] = useState(false)
  const [soChipAn, setSoChipAn] = useState(0)
  const [tongGoiYMo, setTongGoiYMo] = useState(false)
  const [hopCot, setHopCot] = useState<{ mo: boolean; cotChon?: string }>({ mo: false })
  const [hopKiem, setHopKiem] = useState<{ mo: boolean; tuLuu: boolean }>({ mo: false, tuLuu: false })
  const [moLichSu, setMoLichSu] = useState(false)
  const [tyLeChia, setTyLeChia] = useState<number>(docTyLeChia)
  const [dangKeoChia, setDangKeoChia] = useState(false)
  const chiaRef = useRef<HTMLDivElement | null>(null)
  const tongInpRef = useRef<HTMLInputElement | null>(null)
  const palChipRef = useRef<HTMLDivElement | null>(null)

  const ketQua = useMemo(() => tinhBaoCao(mau, ky, cheDoBc), [mau, ky, cheDoBc])
  const cotHienDs = useMemo(() => cotHien(mau.cot), [mau.cot])
  const dsTk = useMemo(() => heThongTk(cheDoBc), [cheDoBc])

  const { soDuTk, dsTkChuaDung } = useMemo(() => {
    const cuoi = soCai(ky.thang).cuoi
    const tatCaDauSo = mau.dong
      .filter(d => d.kieu === 'chiTiet' && !d.an)
      .flatMap(d => (d.thanhPhan ?? []).flatMap(tp => tp.tk.map(x => x.trim()).filter(Boolean)))

    const buocSoCai: { so: string; ten: string; bal: number; chua: boolean }[] = []
    for (const [khoa, bal] of Object.entries(cuoi)) {
      const info = tkTheoCheDo(khoa, cheDoBc)
      const chua = bal !== 0 && !tatCaDauSo.some(p => info.so.startsWith(p))
      buocSoCai.push({ so: info.so, ten: info.ten, bal, chua })
    }

    const mapSoDu = new Map<string, number>()
    for (const t of dsTk) {
      let tong = 0
      for (const sc of buocSoCai) {
        if (!sc.so.startsWith(t.so)) continue
        tong += sc.bal
      }
      const dau = t.so[0]
      const hienThi = dau === '3' || dau === '4' || dau === '5' || dau === '7' ? -tong : tong
      mapSoDu.set(t.so, hienThi)
    }

    const chuaDs = buocSoCai.filter(sc => sc.chua)
    return { soDuTk: mapSoDu, dsTkChuaDung: chuaDs }
  }, [ky.thang, mau.dong, cheDoBc, dsTk])

  const khoaDong = (d: ChiTieu) => Boolean(d.phapDinh) && mau.loai === 'bctc'
  const khoaKyHienTai = `${ky.nam}-${String(ky.thang).padStart(2, '0')}`

  const chonDong = (id: string) => {
    setSelectedId(id)
    setPicker(null)
    setLocOpenKey(null)
    setHopDm(null)
    setTongGoiYMo(false)
    setMoRongDongPal(false)
  }

  const capNhatDong = (dongId: string, fn: (d: ChiTieu) => ChiTieu) => {
    setMau(prev => ({
      ...prev,
      dong: prev.dong.map(d => (d.id === dongId ? fn(d) : d)),
    }))
  }

  const taoTpId = () => `tp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`

  const themTkVaoDong = (dong: ChiTieu, soTk: string, dau: 1 | -1) => {
    const maTk = soTk.trim()
    if (!maTk || dong.kieu !== 'chiTiet') return
    const tpMoi: ThanhPhan = {
      id: taoTpId(),
      ...doanNguonTheoDauSo(maTk, dau),
    }
    capNhatDong(dong.id, d => ({
      ...d,
      thanhPhan: [...(d.thanhPhan ?? []), tpMoi],
    }))
    setPicker(null)
  }

  const boTkKhoiDong = (dongId: string, tp: ThanhPhan, tkIdx: number) => {
    capNhatDong(dongId, d => ({
      ...d,
      thanhPhan: (d.thanhPhan ?? []).flatMap(item => {
        if (item.id !== tp.id) return [item]
        if (item.tk.length <= 1) return []
        return [{ ...item, tk: item.tk.filter((_, i) => i !== tkIdx) }]
      }),
    }))
    setLocOpenKey(null)
    setDuText(prev => {
      if (!(tp.id in prev)) return prev
      const next = { ...prev }
      delete next[tp.id]
      return next
    })
  }

  const hopNhatThanhPhan = (
    ds: readonly ThanhPhan[],
    gocTpIds: Set<string>,
  ): { ds: ThanhPhan[]; anhXaId: Map<string, { id: string; lech: number }> } => {
    const out: ThanhPhan[] = []
    const anhXaId = new Map<string, { id: string; lech: number }>()
    const cungCauHinh = (a: ThanhPhan, b: ThanhPhan) =>
      a.dau === b.dau &&
      khoaNguon(a.nguon) === khoaNguon(b.nguon) &&
      Boolean(a.tungTkCon) === Boolean(b.tungTkCon) &&
      JSON.stringify(a.doiUng ?? null) === JSON.stringify(b.doiUng ?? null) &&
      JSON.stringify(chuanHoaLocDm(a.locDm) ?? null) === JSON.stringify(chuanHoaLocDm(b.locDm) ?? null)
    const trungDauSo = (a: readonly string[], b: readonly string[]) =>
      a.some(x => b.some(y => x.startsWith(y) || y.startsWith(x)))

    for (const tp of ds) {
      const prev = out[out.length - 1]
      if (prev && prev.tk.length > 0 && tp.tk.length > 0 && cungCauHinh(prev, tp) && !trungDauSo(prev.tk, tp.tk)) {
        const lech = prev.tk.length
        const giuId = gocTpIds.has(tp.id) && !gocTpIds.has(prev.id) ? tp.id : prev.id
        if (giuId !== prev.id) {
          for (const [k, v] of anhXaId.entries()) {
            if (v.id === prev.id) anhXaId.set(k, { id: giuId, lech: v.lech })
          }
        }
        out[out.length - 1] = { ...prev, id: giuId, tk: [...prev.tk, ...tp.tk] }
        anhXaId.set(tp.id, { id: giuId, lech })
      } else {
        out.push(tp)
        anhXaId.set(tp.id, { id: tp.id, lech: 0 })
      }
    }
    return { ds: out, anhXaId }
  }

  const capNhatRiengTk = (
    dongId: string,
    tp: ThanhPhan,
    tkIdx: number,
    fn: (item: ThanhPhan) => ThanhPhan,
  ) => {
    const gocTpIds = new Set((mauGoc?.dong.find(d => d.id === dongId)?.thanhPhan ?? []).map(x => x.id))
    const dangMoNay = locOpenKey === `${tp.id}::${tkIdx}`
    let targetId = tp.id
    let targetTkIdx = tkIdx

    const nextDs = (mau.dong.find(d => d.id === dongId)?.thanhPhan ?? []).flatMap(item => {
      if (item.id !== tp.id) return [item]
      if (item.tk.length <= 1) return [fn(item)]
      const truoc = item.tk.slice(0, tkIdx)
      const sau = item.tk.slice(tkIdx + 1)
      const tachId = taoTpId()
      targetId = tachId
      targetTkIdx = 0
      const tachMoi = fn({ ...chep(item), id: tachId, tk: [item.tk[tkIdx]] })
      const ketQuaTach: ThanhPhan[] = []
      if (truoc.length > 0) ketQuaTach.push({ ...item, tk: truoc })
      ketQuaTach.push(tachMoi)
      if (sau.length > 0) ketQuaTach.push({ ...item, id: truoc.length > 0 ? taoTpId() : item.id, tk: sau })
      return ketQuaTach
    })

    const { ds: daHop, anhXaId } = hopNhatThanhPhan(nextDs, gocTpIds)
    capNhatDong(dongId, d => ({ ...d, thanhPhan: daHop }))
    if (dangMoNay) {
      const mapped = anhXaId.get(targetId)
      if (mapped) setLocOpenKey(`${mapped.id}::${mapped.lech + targetTkIdx}`)
    }
  }

  const themDongCon = (cha: ChiTieu) => {
    const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
    const cap = Math.min(3, cha.cap + 1) as 0 | 1 | 2 | 3
    setMau(prev => {
      const ds = [...prev.dong]
      const conMoi: ChiTieu = {
        id,
        ma: sinhMaConMoi(ds, cha.ma),
        ten: 'Chỉ tiêu con mới',
        cap,
        kieu: 'chiTiet',
        thanhPhan: [],
        chaId: cha.id,
        anKhiNop: mau.loai === 'bctc',
        phapDinh: false,
      }
      const idxCha = ds.findIndex(x => x.id === cha.id)
      if (idxCha < 0) return { ...prev, dong: [...ds, conMoi] }
      const tapConChau = layTapConChau(ds, cha.id)
      let pos = idxCha + 1
      while (pos < ds.length && tapConChau.has(ds[pos].id)) pos++
      ds.splice(pos, 0, conMoi)
      return { ...prev, dong: ds }
    })
    chonDong(id)
  }

  const themDongCuoi = () => {
    const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
    const daCoMa = new Set(mau.dong.map(d => d.ma?.trim()).filter(Boolean))
    let stt = mau.dong.length + 1
    while (daCoMa.has(String(stt * 10))) stt++
    const dongMoi: ChiTieu = {
      id,
      ma: String(stt * 10),
      ten: 'Chỉ tiêu mới',
      cap: 0,
      kieu: 'chiTiet',
      thanhPhan: [],
      phapDinh: false,
    }
    setMau(prev => ({ ...prev, dong: [...prev.dong, dongMoi] }))
    chonDong(id)
  }

  const xoaDong = (dongId: string) => {
    setMau(prev => {
      const tapCanXoa = layTapConChau(prev.dong, dongId)
      const conLai = prev.dong.filter(d => !tapCanXoa.has(d.id))
      if (selectedId && tapCanXoa.has(selectedId)) {
        const tiep = conLai.find(d => d.kieu !== 'tieuDe')?.id ?? conLai[0]?.id ?? null
        setSelectedId(tiep)
      }
      return { ...prev, dong: conLai }
    })
    setPicker(null)
    setLocOpenKey(null)
    setTongGoiYMo(false)
  }

  const khoiPhucDong = (dongId: string) => {
    if (!mauGoc) return
    const gocDong = mauGoc.dong.find(d => d.id === dongId)
    if (!gocDong) return
    capNhatDong(dongId, () => chep(gocDong))
    setDuText({})
    setPicker(null)
    setLocOpenKey(null)
  }

  const luu = () => {
    const dsLoi = kiemMau(mau, ky, cheDoBc)
    const coNang = dsLoi.some(l => l.muc === 'nang')
    if (coNang) {
      setHopKiem({ mo: true, tuLuu: true })
      return
    }
    ghiLuu()
  }

  // Ghi bản đang sửa, dùng chung cho Lưu và nút "Vẫn lưu" của hộp kiểm tra
  const ghiLuu = () => {
    if (mau.loai === 'bctc' && mauGoc) {
      const de = taoBanGhiDe(mau, mauGoc, s.donVi, s.ten || 'Kế toán trưởng')
      luuBanGhiDe(de)
    } else {
      luuBaoCaoTuTao(s.donVi, mau)
    }
    toast('Đã lưu công thức báo cáo')
  }

  const nhayDenDong = (dongId: string) => {
    setHopKiem({ mo: false, tuLuu: false })
    chonDong(dongId)
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-dong-id="${dongId}"]`)
      el?.scrollIntoView({ block: 'center' })
    })
  }

  const khoiPhucPhienBan = (noiDung: BanGhiDe | MauBaoCao) => {
    let mauMoi: MauBaoCao
    if ('sua' in noiDung && mauGoc) {
      mauMoi = gopMau(mauGoc, noiDung)
      if (noiDung.cot) mauMoi.cot = chep(noiDung.cot)
      const de = taoBanGhiDe(mauMoi, mauGoc, s.donVi, s.ten || 'Kế toán trưởng')
      luuBanGhiDe(de)
    } else if (!('sua' in noiDung)) {
      mauMoi = chep(noiDung)
      luuBaoCaoTuTao(s.donVi, mauMoi)
    } else {
      return
    }
    setMau(mauMoi)
    setDuText({})
    setPicker(null)
    setLocOpenKey(null)
    setMoLichSu(false)
    toast('Đã khôi phục phiên bản đã chọn')
  }

  const tenHienThi = mau.kyHieu ? `${mau.kyHieu} · ${mau.ten}` : mau.ten
  const kyIdx = KY_CHAY_THU.findIndex(k => k.ky.thang === ky.thang && k.ky.nam === ky.nam)
  const dongChon = mau.dong.find(d => d.id === selectedId) ?? mau.dong.find(d => d.kieu !== 'tieuDe') ?? null
  const khoaChon = dongChon ? khoaDong(dongChon) : false
  const daSuaChon = dongChon ? dongKhacGoc(dongChon, mauGoc) : false
  const cotChinh = cotHienDs.find(c => c.kieu === 'ky') ?? cotHienDs[0] ?? mau.cot[0]
  const cotKyTruoc = useMemo(
    () => mau.cot.find(c => c.kieu === 'ky' && c.ky === 'kyTruoc') ?? null,
    [mau.cot],
  )
  const dongTheoMa = useMemo(() => {
    const m = new Map<string, ChiTieu>()
    for (const d of mau.dong) {
      if (d.ma && !m.has(d.ma)) m.set(d.ma, d)
    }
    return m
  }, [mau.dong])

  const tongGiaTriChinh = dongChon && cotChinh ? ketQua.giaTri[dongChon.id]?.[cotChinh.id] ?? null : null
  const giaTriKyTruoc = dongChon && cotKyTruoc ? ketQua.giaTri[dongChon.id]?.[cotKyTruoc.id] ?? null : null
  const tyLeKyTruoc =
    typeof tongGiaTriChinh === 'number' && typeof giaTriKyTruoc === 'number' && giaTriKyTruoc !== 0
      ? (tongGiaTriChinh - giaTriKyTruoc) / Math.abs(giaTriKyTruoc)
      : null

  useEffect(() => {
    setMoRongDongPal(false)
  }, [dongChon?.id])

  useLayoutEffect(() => {
    const el = palChipRef.current
    if (!el || dongChon?.kieu !== 'tong') {
      setSoChipAn(0)
      return
    }
    const doHang = () => {
      const chips = Array.from(el.querySelectorAll<HTMLButtonElement>('.t1059-pal-b.cot'))
      const hangTops: number[] = []
      let an = 0
      for (const ch of chips) {
        const top = ch.offsetTop
        if (hangTops.length === 0 || top - hangTops[hangTops.length - 1] > 4) {
          hangTops.push(top)
        }
        if (hangTops.length > 2) an++
      }
      setSoChipAn(prev => (prev === an ? prev : an))
    }
    doHang()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(doHang)
    ro.observe(el)
    return () => ro.disconnect()
  }, [dongChon?.id, dongChon?.kieu, mau.dong])

  const renderKhoiTk = (dau: 1 | -1, tieuDe: string, chuRong: string) => {
    if (!dongChon) return null
    const items: { tp: ThanhPhan; soTk: string; tkIdx: number }[] = []
    for (const tp of dongChon.thanhPhan ?? []) {
      if (tp.dau !== dau) continue
      const tks = tp.tk.length > 0 ? tp.tk : ['']
      tks.forEach((soTk, tkIdx) => {
        items.push({ tp, soTk, tkIdx })
      })
    }

    const q = picker?.dau === dau ? picker.query.trim().toLowerCase() : ''
    const dsGoiYTk =
      picker?.dau === dau
        ? dsTk
            .filter(t => !q || t.so.toLowerCase().includes(q) || t.ten.toLowerCase().includes(q))
            .sort((a, b) => {
              const aBatDau = q && a.so.toLowerCase().startsWith(q) ? 0 : 1
              const bBatDau = q && b.so.toLowerCase().startsWith(q) ? 0 : 1
              return aBatDau - bBatDau
            })
            .slice(0, 8)
        : []

    const cotGridHead = { gridTemplateColumns: 'minmax(0, 1fr) 28px' }
    const cotGridLine = { gridTemplateColumns: '70px minmax(0, 1fr) 28px' }

    return (
      <div className="ct-acc-card">
        <div className="ct-acc-card-h" style={cotGridHead}>
          <span>{tieuDe}</span>
          <span />
        </div>

        {items.length === 0 && <div className="ct-acc-empty">{chuRong}</div>}

        {items.map(({ tp, soTk, tkIdx }) => {
          const itemKey = `${tp.id}::${tkIdx}`
          const moLoc = locOpenKey === itemKey
          const duVal = duText[tp.id] ?? (tp.doiUng?.tk.join(', ') ?? '')
          const maNhan = soTk ? `TK ${soTk}` : 'TK (trống)'
          const tkKiemDm = soTk || tp.tk[0] || ''
          const dmTheoDoi = tkKiemDm
            ? dsTheoDoiChiTiet(tkKiemDm).filter(ten => Boolean(NGUON_DANH_MUC[ten]))
            : []
          const locDmEntries = Object.entries(tp.locDm ?? {}).filter(([, dsMa]) => dsMa.length > 0)
          return (
            <Fragment key={itemKey}>
              <div className="ct-acc-line" style={cotGridLine}>
                <span className="ct-acc-tk">{maNhan}</span>
                <span className="ct-acc-nm">{soTk ? tenTaiKhoan(soTk, dsTk, cheDoBc) : 'Chưa chọn tài khoản'}</span>
                <button
                  type="button"
                  className="btn-ic ct-acc-rm"
                  aria-label={`Bỏ ${maNhan}`}
                  onClick={() => boTkKhoiDong(dongChon.id, tp, tkIdx)}
                >
                  ×
                </button>
              </div>

              <div className="ct-acc-loc">
                <Select
                  className="inp sm ct-acc-kind"
                  aria-label={`Loại số của ${maNhan}`}
                  value={khoaNguon(tp.nguon)}
                  onChange={e => {
                    const chon = NGUON_OPTIONS.find(o => o.key === e.target.value)
                    if (!chon) return
                    capNhatRiengTk(dongChon.id, tp, tkIdx, item => ({ ...item, nguon: chon.nguon }))
                  }}
                >
                  {NGUON_OPTIONS.map(o => (
                    <option key={o.key} value={o.key}>{o.nhan}</option>
                  ))}
                </Select>

                {tp.doiUng && (
                  <span className="ct-loc-chip">
                    <button type="button" onClick={() => setLocOpenKey(moLoc ? null : itemKey)}>
                      {tp.doiUng.kieu === 'chi' ? 'Chỉ đối ứng' : 'Trừ đối ứng'}:{' '}
                      <b>{tp.doiUng.tk.length > 0 ? tp.doiUng.tk.join(', ') : 'chưa chọn'}</b>
                    </button>
                    <button
                      type="button"
                      className="ct-loc-x"
                      aria-label={`Bỏ lọc đối ứng ${maNhan}`}
                      onClick={() =>
                        capNhatRiengTk(dongChon.id, tp, tkIdx, item => {
                          const { doiUng: _bo, ...rest } = item
                          return rest
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                )}

                {locDmEntries.map(([tenDm, dsMa]) => (
                  <span key={tenDm} className="ct-loc-chip">
                    <button
                      type="button"
                      onClick={() =>
                        setHopDm({
                          dongId: dongChon.id,
                          tpId: tp.id,
                          tkIdx,
                          soTk: tkKiemDm,
                          tenDm,
                          daChon: dsMa,
                        })
                      }
                    >
                      {tenDm}: <b>{dsMa.join(', ')}</b>
                    </button>
                    <button
                      type="button"
                      className="ct-loc-x"
                      aria-label={`Bỏ lọc ${tenDm} ${maNhan}`}
                      onClick={() =>
                        capNhatRiengTk(dongChon.id, tp, tkIdx, item => {
                          if (!item.locDm) return item
                          const next = { ...item.locDm }
                          delete next[tenDm]
                          if (Object.keys(next).length === 0) {
                            const { locDm: _bo, ...rest } = item
                            return rest
                          }
                          return { ...item, locDm: next }
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}

                {tp.tungTkCon && (
                  <span className="ct-loc-chip">
                    <button type="button" onClick={() => setLocOpenKey(moLoc ? null : itemKey)}>
                      <b>Từng TK con</b>
                    </button>
                    <button
                      type="button"
                      className="ct-loc-x"
                      aria-label={`Bỏ lọc từng TK con ${maNhan}`}
                      onClick={() =>
                        capNhatRiengTk(dongChon.id, tp, tkIdx, item => {
                          const { tungTkCon: _bo, ...rest } = item
                          return rest
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                )}

                <button
                  type="button"
                  className="ct-loc-add"
                  onClick={() => setLocOpenKey(moLoc ? null : itemKey)}
                >
                  + Lọc
                </button>

                {moLoc && (
                  <div className="ct-loc-pop">
                    <div className="ct-loc-pop-h">Lọc khoản {maNhan}</div>
                    <div className="ct-loc-pop-b">
                      {dmTheoDoi.length > 0 && (
                        <>
                          <label className="ct-prop-lbl">Theo danh mục</label>
                          {dmTheoDoi.map(tenDm => {
                            const daChon = tp.locDm?.[tenDm] ?? []
                            return (
                              <div key={tenDm} className="t1067-dm-row">
                                <span>{tenDm}</span>
                                <button
                                  type="button"
                                  className="btn sm t1067-dm-btn"
                                  onClick={() =>
                                    setHopDm({
                                      dongId: dongChon.id,
                                      tpId: tp.id,
                                      tkIdx,
                                      soTk: tkKiemDm,
                                      tenDm,
                                      daChon,
                                    })
                                  }
                                >
                                  {daChon.length > 0 ? `${daChon.length} ${tenDm.toLowerCase()} đã chọn` : 'Chọn…'}
                                </button>
                              </div>
                            )
                          })}
                          <div className="t1067-dm-note">Bản mẫu chưa tính số theo danh mục.</div>
                        </>
                      )}

                      <label className="ct-prop-lbl">Đối ứng</label>
                      <Select
                        className="inp sm"
                        aria-label={`Lọc đối ứng ${maNhan}`}
                        value={tp.doiUng?.kieu ?? ''}
                        onChange={e => {
                          const k = e.target.value as '' | 'chi' | 'tru'
                          capNhatRiengTk(dongChon.id, tp, tkIdx, item => {
                            if (!k) {
                              const { doiUng: _bo, ...rest } = item
                              return rest
                            }
                            return { ...item, doiUng: { kieu: k, tk: item.doiUng?.tk ?? [] } }
                          })
                        }}
                      >
                        <option value="">Không lọc đối ứng</option>
                        <option value="chi">Chỉ đối ứng</option>
                        <option value="tru">Trừ đối ứng</option>
                      </Select>

                      {tp.doiUng && (
                        <OChonTaiKhoan
                          value={duVal}
                          ariaLabel="Tài khoản đối ứng"
                          placeholder="vd: 911, 521"
                          dsTk={dsTk}
                          soDuTk={soDuTk}
                          onChangeRaw={raw => {
                            setDuText(prev => ({ ...prev, [tp.id]: raw }))
                            capNhatRiengTk(dongChon.id, tp, tkIdx, item => ({
                              ...item,
                              doiUng: item.doiUng ? { ...item.doiUng, tk: tachTk(raw) } : undefined,
                            }))
                          }}
                        />
                      )}

                      <label className="ct-chk-line">
                        <input
                          type="checkbox"
                          checked={Boolean(tp.tungTkCon)}
                          onChange={e =>
                            capNhatRiengTk(dongChon.id, tp, tkIdx, item => {
                              if (e.target.checked) return { ...item, tungTkCon: true }
                              const { tungTkCon: _bo, ...rest } = item
                              return rest
                            })
                          }
                        />
                        Từng TK con (chỉ cộng phần dương)
                      </label>
                    </div>
                    <div className="ct-loc-pop-f">
                      <span>Áp riêng cho khoản này.</span>
                      <button type="button" className="btn pri sm" onClick={() => setLocOpenKey(null)}>
                        Xong
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Fragment>
          )
        })}

        <div className="ct-acc-add">
          <input
            className="inp"
            type="search"
            aria-label={dau === 1 ? 'Thêm tài khoản vào mục Cộng' : 'Thêm tài khoản vào mục Trừ'}
            placeholder="+ Gõ số tài khoản hoặc mã dòng để thêm"
            value={picker?.dau === dau ? picker.query : ''}
            onFocus={() => setPicker({ dau, query: picker?.dau === dau ? picker.query : '' })}
            onBlur={() => setPicker(cur => (cur?.dau === dau ? null : cur))}
            onKeyDown={e => {
              if (e.key === 'Escape') setPicker(null)
            }}
            onChange={e => setPicker({ dau, query: e.target.value })}
          />
          {picker?.dau === dau && (
            <div className="ct-acc-drop" role="listbox" aria-label={dau === 1 ? 'Gợi ý tài khoản Cộng' : 'Gợi ý tài khoản Trừ'}>
              {dsGoiYTk.length === 0 ? (
                <div className="ct-acc-empty">Không tìm thấy tài khoản khớp</div>
              ) : (
                <>
                  <div className="ct-acc-drop-h">Tài khoản</div>
                  {dsGoiYTk.map(t => {
                    const sd = soDuTk.get(t.so) ?? 0
                    return (
                      <button
                        key={t.so}
                        type="button"
                        className="ct-tk-goiy-item"
                        onMouseDown={e => e.preventDefault()}
                        onClick={() => themTkVaoDong(dongChon, t.so, dau)}
                      >
                        <span className="ct-tk-goiy-l">
                          <b>TK {t.so}</b>
                          <span>{t.ten}</span>
                        </span>
                        <span className="ct-tk-goiy-so">{sd !== 0 ? money(sd) : '0'}</span>
                      </button>
                    )
                  })}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  const bieuThucTong = dongChon?.bieuThuc ?? ''
  const viTriConTro = tongInpRef.current?.selectionStart ?? bieuThucTong.length
  const truocConTro = bieuThucTong.slice(0, viTriConTro)
  const viTriMoNgoac = truocConTro.lastIndexOf('[')
  const dangGoiNgoac = viTriMoNgoac >= 0 && truocConTro.indexOf(']', viTriMoNgoac) === -1
  const tuKhoaMa = dangGoiNgoac ? truocConTro.slice(viTriMoNgoac + 1).trim().toLowerCase() : ''
  const dsGoiYMa =
    dongChon && dongChon.kieu === 'tong' && tongGoiYMo && dangGoiNgoac
      ? mau.dong
          .filter(x => x.ma && x.id !== dongChon.id)
          .filter(x => !tuKhoaMa || x.ma!.toLowerCase().includes(tuKhoaMa) || x.ten.toLowerCase().includes(tuKhoaMa))
          .slice(0, 8)
      : []

  const chenMaVaoCongThuc = (maMoi: string) => {
    if (!dongChon) return
    const cur = dongChon.bieuThuc ?? ''
    const pos = tongInpRef.current?.selectionStart ?? cur.length
    const truoc = cur.slice(0, pos)
    const mo = truoc.lastIndexOf('[')
    const tiep = cur.slice(pos)
    const thayTuMo = mo >= 0 && truoc.indexOf(']', mo) === -1
    const daChen = thayTuMo ? `${cur.slice(0, mo)}[${maMoi}]${tiep}` : `${cur}[${maMoi}]`
    const conTroMoi = (thayTuMo ? mo : cur.length) + maMoi.length + 2
    capNhatDong(dongChon.id, x => ({ ...x, bieuThuc: daChen }))
    setTongGoiYMo(false)
    requestAnimationFrame(() => {
      const el = tongInpRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(conTroMoi, conTroMoi)
    })
  }

  const chenChipTong = (txt: string) => {
    if (!dongChon) return
    const el = tongInpRef.current
    const cur = dongChon.bieuThuc ?? ''
    const dangGo = el && document.activeElement === el && el.selectionStart !== null
    const a = dangGo ? (el.selectionStart ?? cur.length) : cur.length
    const b = dangGo ? (el.selectionEnd ?? a) : a
    const truoc = cur.slice(0, a)
    const sau = cur.slice(b)
    let them = txt
    if (txt.startsWith('[') && truoc.trim() && !/[+\-*/(]\s*$/.test(truoc)) {
      them = `+${txt}`
    }
    const daChen = `${truoc}${them}${sau}`
    const conTroMoi = a + them.length
    capNhatDong(dongChon.id, x => ({ ...x, bieuThuc: daChen }))
    setTongGoiYMo(false)
    requestAnimationFrame(() => {
      const inp = tongInpRef.current
      if (!inp) return
      inp.focus()
      inp.setSelectionRange(conTroMoi, conTroMoi)
    })
  }

  const loiTong = useMemo(() => {
    if (!dongChon || dongChon.kieu !== 'tong') return ''
    const raw = (dongChon.bieuThuc ?? '').trim()
    if (!raw) return ''
    const kq = phanTichBieuThuc(raw)
    if (!kq.ok) return kq.loi
    for (const tc of kq.thamChieu) {
      if (tc.cot) return `Không hỗ trợ tham chiếu cột [${tc.cot}:${tc.ma}] trong công thức dòng.`
      const target = dongTheoMa.get(tc.ma)
      if (!target) return `Không có dòng mã [${tc.ma}] trong báo cáo.`
      if (target.id === dongChon.id) return `Dòng ${dongChon.ma || ''} không tự lấy số của chính mình.`
      if (target.kieu === 'tieuDe') return `Dòng [${tc.ma}] là dòng tiêu đề, không có số liệu.`
    }
    return ''
  }, [dongChon, dongTheoMa])

  const docBieuThucTenDong = (raw: string) => {
    const s = raw.trim()
    if (!s) return 'Chưa có công thức cộng trừ các dòng.'
    return s
      .replace(/\[([^[\]]+)\]/g, (_, maRaw: string) => {
        const ma = maRaw.trim()
        const d = dongTheoMa.get(ma)
        return d ? d.ten : `[${ma}] chưa có`
      })
      .replace(/\s*([+\-*/])\s*/g, (_, op: string) => {
        if (op === '-') return ' − '
        if (op === '*') return ' × '
        if (op === '/') return ' ÷ '
        return ' + '
      })
  }

  return (
    <div className="ct-sua">
      <div className="ct-tb">
        <div className="ct-tb-l">
          <button type="button" className="btn sm" onClick={onQuayLai}>
            <Icon n="back" kieu="net" className="ic sm" />
            Quay lại
          </button>
          <div className="ct-tb-ten" title={tenHienThi}>{tenHienThi}</div>
          <label className="ct-tb-ky">
            <span>Kỳ xem thử:</span>
            <Select
              className="inp"
              aria-label="Kỳ xem thử"
              value={String(kyIdx >= 0 ? kyIdx : 0)}
              onChange={e => setKy(KY_CHAY_THU[Number(e.target.value)].ky)}
            >
              {KY_CHAY_THU.map((k, idx) => (
                <option key={k.nhan} value={String(idx)}>{k.nhan}</option>
              ))}
            </Select>
          </label>
        </div>

        <div className="ct-tb-r">
          <button type="button" className="btn sm" onClick={() => setHopCot({ mo: true })}>Cấu hình cột</button>
          <button type="button" className="btn sm" onClick={() => setHopKiem({ mo: true, tuLuu: false })}>Kiểm tra</button>
          <button type="button" className="btn sm" onClick={() => setMoLichSu(true)}>Lịch sử sửa công thức</button>
          <button type="button" className="btn pri sm" onClick={luu}>Lưu</button>
        </div>
      </div>

      <div
        ref={chiaRef}
        className={`ct-chia${dangKeoChia ? ' dang-keo' : ''}`}
        style={{ gridTemplateColumns: `${tyLeChia}% 6px minmax(0, 1fr)` }}
      >
        <aside className="ct-phai" aria-label="Chi tiết công thức dòng">
          <div className="ct-panel-ct">
            {dongChon ? (
              <Fragment>
                <div className="ct-pp-head">
                  <div className="ct-pp-kicker">
                    <span>Dòng {dongChon.ma || '—'}</span>
                    {daSuaChon && (
                      <span className="ct-nhan-sua">
                        <span className="ct-cham sua" />
                        Đã sửa
                      </span>
                    )}
                  </div>
                  <div className="ct-pp-ten">{dongChon.ten}</div>
                  {cotChinh && dongChon.kieu !== 'tieuDe' && (
                    <div className="ct-pp-so">{dinhDangO(tongGiaTriChinh, cotChinh)}</div>
                  )}
                  {dongChon.kieu !== 'tieuDe' && typeof giaTriKyTruoc === 'number' && giaTriKyTruoc !== 0 && tyLeKyTruoc !== null && (
                    <div className="ct-pp-cmp">
                      Kỳ trước {money(giaTriKyTruoc)} ·{' '}
                      <span className={tyLeKyTruoc > 0 ? 'up' : tyLeKyTruoc < 0 ? 'down' : ''}>
                        {Math.abs(tyLeKyTruoc * 100) < 0.05
                          ? 'không đổi'
                          : `${tyLeKyTruoc > 0 ? 'tăng ' : 'giảm '}${pct(Math.abs(tyLeKyTruoc), 1)}`}
                      </span>
                    </div>
                  )}
                  <div className="ct-pp-how">
                    <div>{cauDocCongThuc(dongChon, dongTheoMa)}</div>
                    {dongQuyTacGoc(dongChon).map(t => (
                      <div key={t} className="ct-pp-rule">{t}</div>
                    ))}
                  </div>
                </div>

                <div className="ct-pp-body">
                  {!khoaChon && (
                    <div className="ct-prop-sec">
                      <label className="ct-prop-lbl" htmlFor="ct-ten-dong">Tên dòng</label>
                      <input
                        id="ct-ten-dong"
                        className="inp"
                        value={dongChon.ten}
                        placeholder="Tên chỉ tiêu"
                        aria-label="Tên chỉ tiêu"
                        onChange={e => capNhatDong(dongChon.id, x => ({ ...x, ten: e.target.value }))}
                      />
                      {mau.loai === 'bctc' && (
                        <>
                          <label className="ct-chk-line">
                            <input
                              type="checkbox"
                              checked={Boolean(dongChon.anKhiNop)}
                              onChange={e => capNhatDong(dongChon.id, x => ({ ...x, anKhiNop: e.target.checked }))}
                            />
                            Chỉ xem nội bộ, không in khi nộp báo cáo
                          </label>
                          <div className="ct-prop-help">
                            Dòng con chỉ để xem chi tiết, không cộng thêm vào dòng {(dongChon.ma ?? '').split('.')[0]}. Bản in nộp cơ quan thuế vẫn đúng mẫu.
                          </div>
                        </>
                      )}
                      {mau.loai === 'tuTao' && (
                        <div className="ct-pp-meta">
                          <input
                            className="inp"
                            style={{ width: 80 }}
                            value={dongChon.ma ?? ''}
                            placeholder="Mã"
                            aria-label="Mã chỉ tiêu"
                            onChange={e => capNhatDong(dongChon.id, x => ({ ...x, ma: e.target.value }))}
                          />
                          <Select
                            className="inp"
                            aria-label="Kiểu chỉ tiêu"
                            value={dongChon.kieu}
                            onChange={e => {
                              const kieuMoi = e.target.value as ChiTieu['kieu']
                              capNhatDong(dongChon.id, x => ({
                                ...x,
                                kieu: kieuMoi,
                                ...(kieuMoi === 'chiTiet' && !x.thanhPhan ? { thanhPhan: [] } : {}),
                                ...(kieuMoi === 'tong' && x.bieuThuc === undefined ? { bieuThuc: '' } : {}),
                                ...(kieuMoi === 'nhapTay' && !x.nhapTay ? { nhapTay: {} } : {}),
                              }))
                            }}
                          >
                            <option value="tieuDe">Tiêu đề</option>
                            <option value="chiTiet">Chi tiết từ tài khoản</option>
                            <option value="tong">Tổng hợp biểu thức</option>
                            <option value="nhapTay">Nhập tay theo kỳ</option>
                          </Select>
                          {dongChon.kieu !== 'tieuDe' && (
                            <label className="ct-chk-line">
                              <input
                                type="checkbox"
                                checked={Boolean(dongChon.amVe0)}
                                onChange={e => capNhatDong(dongChon.id, x => ({ ...x, amVe0: e.target.checked }))}
                              />
                              Âm thì hiện 0
                            </label>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {dongChon.kieu === 'chiTiet' && (
                    <>
                      <div className="ct-prop-help ct-pp-mix-help">
                        Số dòng = tổng mục Cộng − tổng mục Trừ.
                      </div>
                      {renderKhoiTk(1, 'Cộng', 'Chưa cộng gì')}
                      {renderKhoiTk(-1, 'Trừ', 'Không trừ gì')}
                    </>
                  )}

                  {dongChon.kieu === 'tong' && (
                    <div className="ct-tong-ed">
                      <label className="t1059-ce-lbl" htmlFor="ct-bieu-thuc-tong">
                        Công thức cộng trừ các dòng
                      </label>
                      <div className={`t1059-ct-wrap${loiTong ? ' is-err' : ''}`}>
                        <span className="t1059-ct-ma">[{dongChon.ma || '—'}] =</span>
                        <input
                          id="ct-bieu-thuc-tong"
                          ref={tongInpRef}
                          className="inp t1059-ct-inp"
                          autoComplete="off"
                          spellCheck={false}
                          aria-label="Biểu thức tổng"
                          placeholder="vd: [110]+[120]-[130] (gõ [ để chọn mã dòng)"
                          value={dongChon.bieuThuc ?? ''}
                          onBlur={() => setTongGoiYMo(false)}
                          onKeyDown={e => {
                            if (e.key === 'Escape') setTongGoiYMo(false)
                          }}
                          onChange={e => {
                            const val = e.target.value
                            capNhatDong(dongChon.id, x => ({ ...x, bieuThuc: val }))
                            const pos = e.target.selectionStart ?? val.length
                            const truoc = val.slice(0, pos)
                            const mo = truoc.lastIndexOf('[')
                            setTongGoiYMo(mo >= 0 && truoc.indexOf(']', mo) === -1)
                          }}
                        />
                        {dsGoiYMa.length > 0 && (
                          <div className="ct-acc-drop" role="listbox" aria-label="Gợi ý mã dòng">
                            <div className="ct-acc-drop-h">Dòng trong báo cáo</div>
                            {dsGoiYMa.map(x => {
                              const giaTri = cotChinh ? ketQua.giaTri[x.id]?.[cotChinh.id] : null
                              return (
                                <button
                                  key={x.id}
                                  type="button"
                                  className="ct-tk-goiy-item"
                                  onMouseDown={e => e.preventDefault()}
                                  onClick={() => chenMaVaoCongThuc(x.ma!)}
                                >
                                  <span className="ct-tk-goiy-l">
                                    <b>[{x.ma}]</b>
                                    <span>{x.ten}</span>
                                  </span>
                                  <span className="ct-tk-goiy-so">{typeof giaTri === 'number' ? money(giaTri) : '—'}</span>
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                      <div className={`t1059-doc${loiTong ? ' loi' : ''}`}>
                        {!bieuThucTong.trim() ? (
                          'Bấm chọn dòng và phép tính bên dưới, hoặc gõ [ để chọn mã dòng.'
                        ) : loiTong ? (
                          loiTong
                        ) : (
                          <>
                            <div className="t1059-doc-top">
                              <span className="t1059-doc-l">Đọc là</span>
                              <span>{docBieuThucTenDong(bieuThucTong)}</span>
                            </div>
                            {cotChinh && (
                              <span className="t1059-thu">
                                Thử dòng {dongChon.ma || '—'} ({cotChinh.ten}): <b>{dinhDangO(tongGiaTriChinh, cotChinh)}</b>
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      <div className="t1059-pal">
                        <div className="t1059-pal-r">
                          <span className="t1059-pal-l">Dòng trong báo cáo</span>
                          <div className="t1065-pal-wrap">
                            <div ref={palChipRef} className={`t1065-pal-ds${moRongDongPal ? ' is-open' : ''}`}>
                              {mau.dong
                                .filter(x => x.ma && x.id !== dongChon.id && x.kieu !== 'tieuDe')
                                .map(x => (
                                  <button
                                    key={x.id}
                                    type="button"
                                    className="t1059-pal-b cot"
                                    onMouseDown={e => e.preventDefault()}
                                    onClick={() => chenChipTong(`[${x.ma}]`)}
                                  >
                                    <b>[{x.ma}]</b>
                                    <span>{x.ten}</span>
                                  </button>
                                ))}
                            </div>
                            {soChipAn > 0 && (
                              <button
                                type="button"
                                className="t1065-pal-more"
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => setMoRongDongPal(v => !v)}
                              >
                                {moRongDongPal ? 'Thu gọn' : `Xem thêm (${soChipAn})`}
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="t1059-pal-r">
                          <span className="t1059-pal-l">Phép tính</span>
                          <div>
                            {[
                              ['+', '+'],
                              ['-', '−'],
                              ['(', '('],
                              [')', ')'],
                            ].map(([val, nhan]) => (
                              <button
                                key={val}
                                type="button"
                                className="t1059-pal-b op"
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => chenChipTong(val)}
                              >
                                {nhan}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {dongChon.kieu === 'nhapTay' && (
                    <div className="row">
                      <span>Giá trị kỳ {khoaKyHienTai}:</span>
                      <input
                        type="number"
                        className="inp"
                        style={{ width: 160 }}
                        aria-label={`Giá trị nhập tay kỳ ${khoaKyHienTai}`}
                        value={dongChon.nhapTay?.[khoaKyHienTai] ?? ''}
                        onChange={e => {
                          const raw = e.target.value
                          capNhatDong(dongChon.id, x => {
                            const next = { ...(x.nhapTay ?? {}) }
                            if (raw === '') delete next[khoaKyHienTai]
                            else next[khoaKyHienTai] = Number(raw)
                            return { ...x, nhapTay: next }
                          })
                        }}
                      />
                    </div>
                  )}

                  {dsTkChuaDung.length > 0 && dongChon.kieu === 'chiTiet' && (
                    <div className="ct-pp-tip">
                      <div>
                        <b>Gợi ý:</b> TK {dsTkChuaDung[0].so} {dsTkChuaDung[0].ten} còn{' '}
                        {money(Math.abs(dsTkChuaDung[0].bal))} nhưng chưa dòng nào lấy số này.
                      </div>
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => themTkVaoDong(dongChon, dsTkChuaDung[0].so, 1)}
                      >
                        Thêm vào dòng này
                      </button>
                    </div>
                  )}
                </div>
              </Fragment>
            ) : (
              <div className="ct-pp-body">
                <div className="ct-the-rong">Chọn một dòng chỉ tiêu bên phải để xem và sửa công thức.</div>
              </div>
            )}
          </div>

          {dongChon && (
            <div className="ct-prop-f">
              {mau.loai === 'bctc' && khoaChon && daSuaChon ? (
                <button type="button" className="btn sm" onClick={() => khoiPhucDong(dongChon.id)}>
                  Khôi phục theo mẫu
                </button>
              ) : (
                <span />
              )}
              <div className="ct-prop-f-r">
                {!khoaChon && (
                  <button type="button" className="btn sm" onClick={() => xoaDong(dongChon.id)}>
                    Xoá dòng
                  </button>
                )}
                <button type="button" className="btn sm" onClick={() => themDongCon(dongChon)}>
                  + Thêm dòng con
                </button>
              </div>
            </div>
          )}
        </aside>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Kéo để đổi tỷ lệ hai khung"
          aria-valuemin={30}
          aria-valuemax={70}
          aria-valuenow={Math.round(tyLeChia)}
          tabIndex={0}
          className={`ct-chia-vach${dangKeoChia ? ' is-drag' : ''}`}
          onPointerDown={e => {
            e.preventDefault()
            e.currentTarget.setPointerCapture(e.pointerId)
            setDangKeoChia(true)
          }}
          onPointerMove={e => {
            if (!dangKeoChia) return
            const rect = chiaRef.current?.getBoundingClientRect()
            if (!rect || rect.width <= 0) return
            const raw = ((e.clientX - rect.left) / rect.width) * 100
            const clamped = Math.min(70, Math.max(30, Math.round(raw * 10) / 10))
            setTyLeChia(clamped)
            try { localStorage.setItem(CHIA_KEY, String(clamped)) } catch { /* bỏ qua khi trình duyệt chặn */ }
          }}
          onPointerUp={e => {
            if (!dangKeoChia) return
            setDangKeoChia(false)
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId)
            }
          }}
          onPointerCancel={() => setDangKeoChia(false)}
          onDoubleClick={() => {
            setTyLeChia(50)
            try { localStorage.setItem(CHIA_KEY, '50') } catch { /* bỏ qua khi trình duyệt chặn */ }
          }}
          onKeyDown={e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            const next = Math.min(70, Math.max(30, tyLeChia + (e.key === 'ArrowRight' ? 2 : -2)))
            setTyLeChia(next)
            try { localStorage.setItem(CHIA_KEY, String(next)) } catch { /* bỏ qua khi trình duyệt chặn */ }
          }}
        />

        <div className="ct-trai">
          <div className="ct-khung-bang">
            <table className="ct-bang">
              <thead>
                <tr>
                  <th>Chỉ tiêu</th>
                  <th className="c">Mã</th>
                  {cotHienDs.map(c => (
                    <th
                      key={c.id}
                      className="num ct-col-btn"
                      title="Bấm để cấu hình cột"
                      onClick={() => setHopCot({ mo: true, cotChon: c.id })}
                    >
                      {c.ten}
                      <small className="ct-th-ma">{c.ma}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mau.dong.length === 0 && (
                  <tr>
                    <td colSpan={2 + cotHienDs.length} className="ct-the-rong">
                      Báo cáo chưa có chỉ tiêu nào. Bấm "+ Thêm dòng chỉ tiêu" bên dưới để tạo chỉ tiêu đầu tiên.
                    </td>
                  </tr>
                )}
                {mau.dong.map(d => {
                  const khoa = khoaDong(d)
                  const daSua = dongKhacGoc(d, mauGoc)
                  const chon = dongChon?.id === d.id
                  const cls = [
                    'ct-dong',
                    chon ? 'chon' : '',
                    d.kieu === 'tieuDe' ? 'tieu-de' : '',
                    d.dam ? 'dam' : '',
                    d.kieu === 'tieuDe' && khoa ? 'khong-bam' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')

                  return (
                    <tr
                      key={d.id}
                      className={cls}
                      data-dong-id={d.id}
                      onClick={() => {
                        if (d.kieu === 'tieuDe' && khoa) return
                        chonDong(d.id)
                      }}
                    >
                      <td>
                        <div className="ct-ten-o">
                          <span className={`ct-ten-txt${d.cap > 0 ? ` cap${Math.min(3, d.cap)}` : ''}`}>
                            {d.ten}
                          </span>
                          {daSua && (
                            <span className="ct-nhan-sua">
                              <span className="ct-cham sua" />
                              Đã sửa
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="c ct-ma">{d.ma || ''}</td>
                      {cotHienDs.map(c => (
                        <td key={c.id} className="num">
                          {d.kieu === 'tieuDe' ? '' : dinhDangO(ketQua.giaTri[d.id]?.[c.id], c)}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {mau.loai === 'tuTao' && (
              <div className="ct-tbl-foot">
                <button type="button" className="btn sm" onClick={themDongCuoi}>
                  + Thêm dòng chỉ tiêu
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {hopCot.mo && (
        <HopCauHinhCot
          tenBaoCao={mau.ten}
          mau={mau}
          ky={ky}
          cheDo={cheDoBc}
          cotChon={hopCot.cotChon}
          onApDung={cot => {
            setMau(prev => ({ ...prev, cot }))
            setHopCot({ mo: false })
          }}
          onHuy={() => setHopCot({ mo: false })}
        />
      )}

      {hopKiem.mo && (
        <HopKiemTra
          mau={mau}
          ky={ky}
          cheDo={cheDoBc}
          tuLuu={hopKiem.tuLuu}
          onVanLuu={ghiLuu}
          onNhayDong={nhayDenDong}
          onDong={() => setHopKiem({ mo: false, tuLuu: false })}
        />
      )}

      {moLichSu && (
        <LichSu
          ma={mau.ma}
          donVi={s.donVi}
          tenBaoCao={mau.ten}
          mauGoc={mauGoc}
          ky={ky}
          cheDo={cheDoBc}
          mauHienTai={mau}
          moTaDong={moTaChiTieu}
          onKhoiPhuc={khoiPhucPhienBan}
          onDong={() => setMoLichSu(false)}
        />
      )}

      {hopDm && (
        <HopChonDanhMuc
          tenDm={hopDm.tenDm}
          soTk={hopDm.soTk}
          ds={NGUON_DANH_MUC[hopDm.tenDm] ?? []}
          daChon={hopDm.daChon}
          onHuy={() => setHopDm(null)}
          onDongY={dsMa => {
            const dongTarget = mau.dong.find(d => d.id === hopDm.dongId)
            const tpTarget = dongTarget?.thanhPhan?.find(x => x.id === hopDm.tpId)
            if (dongTarget && tpTarget) {
              capNhatRiengTk(dongTarget.id, tpTarget, hopDm.tkIdx, item => {
                const next = { ...(item.locDm ?? {}) }
                if (dsMa.length > 0) next[hopDm.tenDm] = dsMa
                else delete next[hopDm.tenDm]
                if (Object.keys(next).length === 0) {
                  const { locDm: _bo, ...rest } = item
                  return rest
                }
                return { ...item, locDm: next }
              })
            }
            setHopDm(null)
          }}
        />
      )}
    </div>
  )
}
