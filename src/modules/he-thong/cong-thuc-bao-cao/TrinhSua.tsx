import { Fragment, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type {
  BanGhiDe,
  CheDo,
  ChiTieu,
  KhoaLoc,
  KyTinh,
  LocThanhPhan,
  MaMau,
  MauBaoCao,
  ThanhPhan,
  TruongDe,
} from '../../tong-hop/cong-thuc/kieu'
import { COT_LOC, NGUON_LUA_CHON, khoaNguon } from '../../tong-hop/cong-thuc/cot-loc'
import { kiemMau } from '../../tong-hop/cong-thuc/kiem'
import { docBanGhiDe, gopMau, luuBanGhiDe } from '../../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../../tong-hop/cong-thuc/mau-goc'
import { duocSuaCongThuc } from '../../tong-hop/cong-thuc/quyen'
import { phanTichBieuThuc } from '../../tong-hop/cong-thuc/tinh'
import { docBaoCaoTuTao, luuBaoCaoTuTao } from '../../tong-hop/cong-thuc/tu-tao'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { useSession } from '../../../app/session'
import { Icon } from '../../../ui/Icon'
import { khoangThang } from '../../../ui/ChonNgay'
import { heSoZoom } from '../../../ui/zoom'
import { HopCauHinhCot } from './HopCauHinhCot'
import { HopKiemTra } from './HopKiemTra'
import { LichSu } from './LichSu'
import { LuoiThanhPhan } from './LuoiThanhPhan'
import { OKhaiCot, ONhom } from './OChiTieu'
import { XemTruocBaoCao } from './XemTruocBaoCao'

export interface TrinhSuaProps {
  ma: MaMau
  onQuayLai: () => void
}

const KY_MAC_DINH: KyTinh = khoangThang(10, 2026)

const KY_NHAP_TAY: readonly { ma: string; ten: string }[] = [
  { ma: '2026-10', ten: 'Tháng 10/2026' },
  { ma: '2026-09', ten: 'Tháng 9/2026' },
  { ma: '2026-08', ten: 'Tháng 8/2026' },
]

const KIEU_NHAN: Record<ChiTieu['kieu'], string> = {
  chiTiet: 'Nguồn số liệu',
  tong: 'Công thức dòng',
  nhapTay: 'Nhập tay',
  tieuDe: 'Tiêu đề',
}

const KIEU_LUA_CHON: { kieu: Exclude<ChiTieu['kieu'], 'tieuDe'>; nhan: string }[] = [
  { kieu: 'chiTiet', nhan: 'Nguồn số liệu' },
  { kieu: 'tong', nhan: 'Công thức dòng' },
  { kieu: 'nhapTay', nhan: 'Nhập tay' },
]

function chep<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T
}

function chuanHoaLoc(
  loc: Partial<Record<KhoaLoc, LocThanhPhan>> | undefined,
): Partial<Record<KhoaLoc, LocThanhPhan>> | undefined {
  if (!loc) return undefined
  const out: Partial<Record<KhoaLoc, LocThanhPhan>> = {}
  for (const k of Object.keys(loc).sort() as KhoaLoc[]) {
    const v = loc[k]
    if (!v) continue
    const ma = v.ma.map(s => s.trim()).filter(Boolean)
    if (ma.length > 0) out[k] = v.pd ? { ma, pd: true } : { ma }
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function moTaThanhPhan(tp: ThanhPhan): string {
  const dau = tp.dau === -1 ? '−' : '+'
  const khoa = khoaNguon(tp.nguon)
  const nguonStr = NGUON_LUA_CHON.find(o => o.key === khoa)?.nhan ?? khoa
  const tienTo = tp.cot ? `${tp.cot}: ` : ''
  if (tp.nguon.loai === 'giaTri') {
    const gt = typeof tp.giaTri === 'number' && !Number.isNaN(tp.giaTri) ? tp.giaTri : 0
    return `${tienTo}${dau} ${nguonStr}: ${gt}`
  }

  const tk = tp.tk.length > 0 ? tp.tk.join(', ') : '(chưa chọn TK)'
  const du =
    tp.doiUng && tp.doiUng.tk.length > 0
      ? ` · ${tp.doiUng.kieu === 'chi' ? 'chỉ đối ứng' : 'trừ đối ứng'} ${tp.doiUng.tk.join(', ')}`
      : ''
  const locParts: string[] = []
  if (tp.loc) {
    for (const c of COT_LOC) {
      const muc = tp.loc[c.k]
      if (muc && muc.ma.length > 0) {
        locParts.push(` · ${c.ten}: ${muc.pd ? 'trừ ' : ''}${muc.ma.join(', ')}`)
      }
    }
  }
  return `${tienTo}${dau} ${nguonStr} · ${tk}${du}${locParts.join('')}`
}

export function moTaChiTieu(d: ChiTieu): string {
  if (d.kieu === 'tieuDe') return 'Dòng tiêu đề'
  if (d.kieu === 'tong') return d.bieuThuc?.trim() || '(chưa nhập biểu thức)'
  if (d.kieu === 'nhapTay') return 'Nhập tay theo kỳ'
  const ds = d.thanhPhan ?? []
  const goc = ds.length === 0 ? '(chưa có thành phần)' : ds.map(moTaThanhPhan).join(' · ')
  if (!d.nhom) return goc
  const cotNhom = COT_LOC.find(c => c.k === d.nhom)
  return cotNhom ? `${goc} · Nhóm theo ${cotNhom.ten.toLowerCase()}` : goc
}

function chuanHoaThanhPhan(tp: ThanhPhan): ThanhPhan {
  const out: ThanhPhan = {
    id: tp.id,
    cot: tp.cot,
    dau: tp.dau,
    nguon: tp.nguon,
    tk: tp.tk.map(s => s.trim()).filter(Boolean),
  }
  if (tp.doiUng) {
    const tkDu = tp.doiUng.tk.map(s => s.trim()).filter(Boolean)
    if (tkDu.length > 0) {
      out.doiUng = { kieu: tp.doiUng.kieu, tk: tkDu }
    }
  }
  const loc = chuanHoaLoc(tp.loc)
  if (loc) out.loc = loc
  if (tp.nguon.loai === 'giaTri' && typeof tp.giaTri === 'number' && !Number.isNaN(tp.giaTri)) {
    out.giaTri = tp.giaTri
  }
  return out
}

function chuanHoaDsThanhPhan(ds: readonly ThanhPhan[] | undefined): ThanhPhan[] {
  return (ds ?? []).map(chuanHoaThanhPhan)
}

function chuanHoaNhapTay(
  nt: Record<string, Record<string, number>> | undefined,
): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {}
  if (!nt) return out
  for (const maCot of Object.keys(nt).sort()) {
    const theoKy = nt[maCot]
    if (!theoKy || typeof theoKy !== 'object') continue
    const sach: Record<string, number> = {}
    for (const k of Object.keys(theoKy).sort()) {
      const v = theoKy[k]
      if (typeof v === 'number' && !Number.isNaN(v)) sach[k] = v
    }
    if (Object.keys(sach).length > 0) out[maCot] = sach
  }
  return out
}

function taoPatchDong(d: ChiTieu, g: ChiTieu): Partial<TruongDe> {
  const patch: Partial<TruongDe> = {}
  if ((d.ma ?? '') !== (g.ma ?? '')) patch.ma = d.ma ?? ''
  if (d.ten !== g.ten) patch.ten = d.ten
  if (d.kieu !== g.kieu) patch.kieu = d.kieu
  if (Boolean(d.amVe0) !== Boolean(g.amVe0)) patch.amVe0 = Boolean(d.amVe0)
  if (Boolean(d.dam) !== Boolean(g.dam)) patch.dam = Boolean(d.dam)
  if (Boolean(d.an) !== Boolean(g.an)) patch.an = Boolean(d.an)
  if (d.nhom !== g.nhom) patch.nhom = d.nhom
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

  const xoa = goc.dong.filter(g => !mau.dong.some(d => d.id === g.id)).map(g => g.id)
  const doiCot = JSON.stringify(mau.cot) !== JSON.stringify(goc.cot)
  return {
    maMau: goc.ma,
    donVi,
    phienBanGoc: goc.phienBanGoc,
    sua,
    them,
    ...(xoa.length ? { xoa } : {}),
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

/** Trình sửa công thức báo cáo kiểu lưới (T1077). */
export function TrinhSua({ ma, onQuayLai }: TrinhSuaProps) {
  const { s, toast } = useSession()
  const chiXem = !duocSuaCongThuc(s)
  const cheDoBc: CheDo = s.cheDo === 'TT133' ? 'TT133' : 'TT99'
  const mauGoc = MAU_GOC[ma] ?? null

  const [mau, setMau] = useState<MauBaoCao>(() => taiMauBanDau(ma, s.donVi))
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const banDau = taiMauBanDau(ma, s.donVi)
    return banDau.dong.find(d => d.kieu !== 'tieuDe')?.id ?? banDau.dong[0]?.id ?? null
  })
  const [popKieu, setPopKieu] = useState<{
    dongId: string
    left: number
    top: number
  } | null>(null)
  const [tongGoiYMo, setTongGoiYMo] = useState(false)
  const [moXemTruoc, setMoXemTruoc] = useState(false)
  const [hopCot, setHopCot] = useState<{ mo: boolean; cotChon?: string }>({ mo: false })
  const [hopKiem, setHopKiem] = useState(false)
  const [moLichSu, setMoLichSu] = useState(false)
  const tongInpRef = useRef<HTMLInputElement | null>(null)

  const dsTk = useMemo(() => heThongTk(cheDoBc), [cheDoBc])
  const dsCotDong = useMemo(() => mau.cot.filter(c => c.kieu === 'dong'), [mau.cot])
  const [maCotChon, setMaCotChon] = useState('')
  /** Cột đang khai ở khung dưới; cột đã chọn bị xoá thì về cột số đầu tiên */
  const cotChon = dsCotDong.find(c => c.ma === maCotChon) ?? dsCotDong[0] ?? null

  const dongTheoMa = useMemo(() => {
    const m = new Map<string, ChiTieu>()
    for (const d of mau.dong) {
      if (d.ma && !m.has(d.ma)) m.set(d.ma, d)
    }
    return m
  }, [mau.dong])

  const dongChon = mau.dong.find(d => d.id === selectedId) ?? mau.dong.find(d => d.kieu !== 'tieuDe') ?? null
  const chonTuMau = Boolean(dongChon && mauGoc?.dong.some(g => g.id === dongChon.id))
  const daSuaChon = dongChon ? dongKhacGoc(dongChon, mauGoc) : false
  const soDongXoa = mauGoc ? mauGoc.dong.filter(g => !mau.dong.some(d => d.id === g.id)).length : 0
  const soDongSua = useMemo(
    () => (mauGoc ? mau.dong.filter(d => dongKhacGoc(d, mauGoc)).length : 0),
    [mau.dong, mauGoc],
  )

  useEffect(() => {
    if (!popKieu) return
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.ts1077-pop') && !target.closest('[data-ts-kieu]')) {
        setPopKieu(null)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopKieu(null)
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [popKieu])

  const chonDong = (id: string) => {
    setSelectedId(id)
    setPopKieu(null)
    setTongGoiYMo(false)
  }

  const capNhatDong = (dongId: string, fn: (d: ChiTieu) => ChiTieu) => {
    if (chiXem) return
    setMau(prev => ({
      ...prev,
      dong: prev.dong.map(d => (d.id === dongId ? fn(d) : d)),
    }))
  }

  const capNhatNhapTay = (dongId: string, maCot: string, maKy: string, raw: string) => {
    const daTrim = raw.trim()
    const so = daTrim === '' ? undefined : Number(daTrim)
    if (so !== undefined && Number.isNaN(so)) return
    capNhatDong(dongId, d => {
      const nt: Record<string, Record<string, number>> = { ...(d.nhapTay ?? {}) }
      const theoKy = { ...(nt[maCot] ?? {}) }
      if (so === undefined) delete theoKy[maKy]
      else theoKy[maKy] = so
      if (Object.keys(theoKy).length > 0) nt[maCot] = theoKy
      else delete nt[maCot]
      return {
        ...d,
        nhapTay: Object.keys(nt).length > 0 ? nt : undefined,
      }
    })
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
    setPopKieu(null)
    setTongGoiYMo(false)
  }

  const khoiPhucDong = (dongId: string) => {
    if (!mauGoc) return
    const gocDong = mauGoc.dong.find(d => d.id === dongId)
    if (!gocDong) return
    capNhatDong(dongId, () => chep(gocDong))
    setPopKieu(null)
  }

  const khoiPhucMau = () => {
    if (!mauGoc || mau.loai !== 'bctc') return
    const goc = gopMau(mauGoc, null)
    setMau(goc)
    if (!goc.dong.some(d => d.id === selectedId)) {
      setSelectedId(goc.dong.find(d => d.kieu !== 'tieuDe')?.id ?? goc.dong[0]?.id ?? null)
    }
    setPopKieu(null)
    setTongGoiYMo(false)
    toast('Đã khôi phục theo mẫu gốc. Bấm Lưu để ghi lại.')
  }

  const luu = () => {
    const dsLoi = kiemMau(mau, KY_MAC_DINH, cheDoBc)
    const coNang = dsLoi.some(l => l.muc === 'nang')
    if (coNang) {
      setHopKiem(true)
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
    setHopKiem(false)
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
    setPopKieu(null)
    setMoLichSu(false)
    toast('Đã khôi phục phiên bản đã chọn')
  }

  const [tiLeTren, setTiLeTren] = useState(55)
  const [dangKeo, setDangKeo] = useState(false)
  const khungRef = useRef<HTMLDivElement | null>(null)
  const keoRef = useRef<{ startY: number; startTopH: number; khungH: number; zoom: number } | null>(null)

  useEffect(() => {
    if (!dangKeo) return
    const onMove = (e: PointerEvent) => {
      const k = keoRef.current
      if (!k || k.khungH <= 0) return
      const minPx = 160
      const maxTopH = Math.max(minPx, k.khungH - 6 - minPx)
      const dy = e.clientY / k.zoom - k.startY
      const nextTopH = Math.max(minPx, Math.min(maxTopH, k.startTopH + dy))
      setTiLeTren(((nextTopH + 3) / k.khungH) * 100)
    }
    const onUp = () => {
      keoRef.current = null
      setDangKeo(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [dangKeo])

  const batDauKeo = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const khung = khungRef.current
    if (!khung) return
    e.preventDefault()
    const z = heSoZoom()
    const khungH = khung.getBoundingClientRect().height / z
    const topEl = khung.firstElementChild as HTMLElement | null
    const startTopH = topEl ? topEl.getBoundingClientRect().height / z : (tiLeTren / 100) * khungH - 3
    keoRef.current = {
      startY: e.clientY / z,
      startTopH,
      khungH,
      zoom: z,
    }
    setDangKeo(true)
  }

  const moPopoverKieu = (btn: HTMLButtonElement, dongId: string) => {
    if (popKieu?.dongId === dongId) {
      setPopKieu(null)
      return
    }
    const z = heSoZoom()
    const r = btn.getBoundingClientRect()
    const vw = window.innerWidth / z
    const vh = window.innerHeight / z
    const rLeft = r.left / z
    const rTop = r.top / z
    const rBottom = r.bottom / z
    const popH = 112
    const popW = 168
    const left = Math.max(8, Math.min(rLeft, vw - popW - 8))
    const top = rBottom + 4 + popH > vh - 8 ? Math.max(8, rTop - popH - 4) : rBottom + 4
    setPopKieu({ dongId, left, top })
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
          .filter(x => x.ma && x.id !== dongChon.id && x.kieu !== 'tieuDe')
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

  const renderDocBieuThuc = (raw: string) => {
    const s = raw.trim()
    if (!s) return '—'
    const parts = s.split(/(\[[^[\]]+\])/g)
    return parts.map((p, idx) => {
      const m = p.match(/^\[([^[\]]+)\]$/)
      if (!m) {
        return <Fragment key={idx}>{p.replace(/\*/g, '×').replace(/\//g, '÷')}</Fragment>
      }
      const maRef = m[1].trim()
      const dong = dongTheoMa.get(maRef)
      return (
        <span key={idx} className="ts1077-chip">
          {maRef}
          {dong ? ` ${dong.ten}` : ''}
        </span>
      )
    })
  }

  const tenHienThi = mau.kyHieu ? `${mau.kyHieu} · ${mau.ten}` : mau.ten
  const popDong = popKieu ? mau.dong.find(d => d.id === popKieu.dongId) : null

  return (
    <div className="ts1077-sua">
      <div className="ts1077-tb">
        <div className="ts1077-tb-l">
          <button type="button" className="btn sm" onClick={onQuayLai}>
            <Icon n="back" kieu="net" className="ic sm" />
            Quay lại
          </button>
          <span className="ts1077-ten" title={tenHienThi}>{tenHienThi}</span>
          <span className="ts1077-che">{cheDoBc}</span>
          {chiXem && <span className="ts1077-che">Chỉ xem</span>}
        </div>

        <div className="ts1077-tb-r">
          <button type="button" className="btn sm" onClick={() => setMoXemTruoc(true)}>
            <Icon n="eye" kieu="net" className="ic sm" />
            Xem trước báo cáo
          </button>
          {!chiXem && (
            <button type="button" className="btn sm" onClick={() => setHopCot({ mo: true })}>
              Cấu hình cột
            </button>
          )}
          <button type="button" className="btn sm" onClick={() => setMoLichSu(true)}>
            Lịch sử
          </button>
          {!chiXem && mau.loai === 'bctc' && mauGoc && (
            <button type="button" className="btn sm" onClick={khoiPhucMau}>
              Khôi phục mẫu
            </button>
          )}
          {!chiXem && (
            <button type="button" className="btn pri sm" onClick={luu}>
              Lưu
            </button>
          )}
        </div>
      </div>

      <div ref={khungRef} className={`ts1078-khung${dangKeo ? ' dang-keo' : ''}`}>
        <div className="ts1078-tren" style={{ height: `calc(${tiLeTren}% - 3px)` }}>
          <section className="ts1077-khoi" aria-label="Danh sách chỉ tiêu">
        <div className="ts1077-khoi-dau">
          <h3>Chỉ tiêu</h3>
          <span className="ts1077-goi">
            {mau.dong.length} dòng
            {mau.loai === 'bctc' && soDongSua > 0 ? ` · ${soDongSua} dòng đã sửa` : ''}
            {mau.loai === 'bctc' && soDongXoa > 0 ? ` · ${soDongXoa} dòng đã xoá` : ''}
          </span>
          <span className="ts1077-sp" />
          {!chiXem && (
            <button
              type="button"
              className="btn sm"
              disabled={mau.loai === 'bctc' && !dongChon}
              onClick={() => (mau.loai === 'bctc' ? dongChon && themDongCon(dongChon) : themDongCuoi())}
            >
              Thêm dòng chỉ tiêu
            </button>
          )}
          {!chiXem && dongChon && (
            <button
              type="button"
              className="btn sm ts1077-btn-do"
              onClick={() => xoaDong(dongChon.id)}
            >
              Xoá dòng
            </button>
          )}
          {!chiXem && mau.loai === 'bctc' && (
            <button
              type="button"
              className="btn sm"
              disabled={!chonTuMau || !daSuaChon}
              onClick={() => dongChon && khoiPhucDong(dongChon.id)}
            >
              Khôi phục dòng theo mẫu
            </button>
          )}
        </div>

        <div className="ts1077-cuon">
          <table className="ts1077-bang">
            <thead>
              <tr>
                <th className="c ts1114-d1">STT</th>
                <th className="ts1114-d2">Mã</th>
                <th className="ts1114-d3">Tên chỉ tiêu</th>
                <th>Kiểu dòng</th>
                <th className="ts1114-th-ct">Công thức dòng</th>
                {mau.cot.map(c => (
                  <th
                    key={c.id}
                    className={`ts1114-th-c${c.hien === false ? ' tat' : ''}`}
                    title={c.hien === false ? 'Cột đang tắt trên báo cáo' : undefined}
                  >
                    <span>{c.ma}</span>
                    <small>{c.ten}</small>
                  </th>
                ))}
                <th>Field nhóm</th>
                <th>Bảng nhóm</th>
                <th className="c">In đậm</th>
                <th className="c">Lấy số &gt;= 0</th>
                <th className="c">Ẩn</th>
              </tr>
            </thead>
            <tbody>
              {mau.dong.length === 0 && (
                <tr>
                  <td colSpan={10 + mau.cot.length} className="ts1077-rong">
                    Báo cáo chưa có chỉ tiêu nào.{!chiXem && ' Bấm "Thêm dòng chỉ tiêu" để tạo dòng đầu tiên.'}
                  </td>
                </tr>
              )}
              {mau.dong.map((d, idx) => {
                const daSua = dongKhacGoc(d, mauGoc)
                const chon = dongChon?.id === d.id
                const laTieuDe = d.kieu === 'tieuDe'
                const cls = [
                  chon ? 'chon' : '',
                  d.dam ? 'dam' : '',
                  laTieuDe ? 'tieu-de' : '',
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <tr
                    key={d.id}
                    className={cls || undefined}
                    data-dong-id={d.id}
                    onClick={e => {
                      if (!e.currentTarget.contains(e.target as Node)) return
                      if ((e.target as HTMLElement).tagName === 'INPUT') return
                      chonDong(d.id)
                    }}
                  >
                    <td className="c ts1114-d1">
                      {idx + 1}
                      {daSua && (
                        <span className="ts1077-da-sua" title="Đã sửa" aria-label="Đã sửa">
                          <span className="ts1077-cham" />
                        </span>
                      )}
                    </td>
                    <td className="ts1114-d2">
                      <input
                        className="ts1077-inp-inline ts1077-inp-ma"
                        aria-label={`Mã chỉ tiêu dòng ${idx + 1}`}
                        readOnly={chiXem}
                        value={d.ma ?? ''}
                        onFocus={() => chonDong(d.id)}
                        onChange={e => capNhatDong(d.id, x => ({ ...x, ma: e.target.value }))}
                      />
                    </td>
                    <td className="ts1077-td-ten ts1114-d3">
                      <div className={`ts1077-ten-wrap${d.cap > 0 ? ` cap${Math.min(3, d.cap)}` : ''}`}>
                        <input
                          className="ts1077-inp-inline"
                          aria-label={`Tên chỉ tiêu dòng ${idx + 1}`}
                          title={d.ten}
                          readOnly={chiXem}
                          value={d.ten}
                          onFocus={() => chonDong(d.id)}
                          onChange={e => capNhatDong(d.id, x => ({ ...x, ten: e.target.value }))}
                        />
                      </div>
                    </td>
                    <td>
                      {!laTieuDe && (
                        <button
                          type="button"
                          data-ts-kieu={d.id}
                          disabled={chiXem}
                          className={`ts1077-kieu ${d.kieu}`}
                          aria-haspopup="listbox"
                          aria-expanded={popKieu?.dongId === d.id}
                          onClick={e => {
                            e.stopPropagation()
                            chonDong(d.id)
                            moPopoverKieu(e.currentTarget, d.id)
                          }}
                        >
                          {KIEU_NHAN[d.kieu]}
                          <svg
                            className="ts1077-kieu-ic"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                      )}
                    </td>
                    <td>
                      {d.kieu === 'tong' && (
                        <input
                          className="ts1077-inp-inline ts1114-inp-bt"
                          aria-label={`Công thức dòng ${d.ma || idx + 1}`}
                          placeholder="vd: [01]-[02]"
                          readOnly={chiXem}
                          value={d.bieuThuc ?? ''}
                          onFocus={() => chonDong(d.id)}
                          onChange={e => capNhatDong(d.id, x => ({ ...x, bieuThuc: e.target.value }))}
                        />
                      )}
                    </td>
                    {mau.cot.map(c => (
                      <OKhaiCot
                        key={c.id}
                        dong={d}
                        cot={c}
                        dangChon={chon && cotChon?.ma === c.ma}
                        onChon={() => {
                          chonDong(d.id)
                          setMaCotChon(c.ma)
                        }}
                      />
                    ))}
                    <ONhom
                      dong={d}
                      khoa={chiXem}
                      onDoi={nhom => capNhatDong(d.id, x => ({ ...x, nhom }))}
                    />
                    <td className="c">
                      <input
                        type="checkbox"
                        className="ts1077-chk"
                        aria-label={`In đậm dòng ${d.ma || idx + 1}`}
                        checked={Boolean(d.dam)}
                        disabled={laTieuDe || chiXem}
                        onChange={e => capNhatDong(d.id, x => ({ ...x, dam: e.target.checked }))}
                      />
                    </td>
                    <td className="c">
                      <input
                        type="checkbox"
                        className="ts1077-chk"
                        aria-label={`Lấy số >= 0 dòng ${d.ma || idx + 1}`}
                        checked={Boolean(d.amVe0)}
                        disabled={laTieuDe || chiXem}
                        onChange={e => capNhatDong(d.id, x => ({ ...x, amVe0: e.target.checked }))}
                      />
                    </td>
                    <td className="c">
                      <input
                        type="checkbox"
                        className="ts1077-chk"
                        aria-label={`Ẩn dòng ${d.ma || idx + 1}`}
                        checked={Boolean(d.an)}
                        disabled={laTieuDe || chiXem}
                        onChange={e => capNhatDong(d.id, x => ({ ...x, an: e.target.checked }))}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
          </section>
        </div>

        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Kéo để chỉnh tỉ lệ giữa bảng Chỉ tiêu và chi tiết dòng"
          className={`ts1078-vach${dangKeo ? ' is-drag' : ''}`}
          onPointerDown={batDauKeo}
        />

        <div className="ts1078-duoi">
          {dongChon ? (
        dongChon.kieu === 'chiTiet' ? (
          cotChon ? (
            <LuoiThanhPhan
              dong={dongChon}
              cot={cotChon}
              khoa={chiXem}
              dsTk={dsTk}
              onDoi={ds => capNhatDong(dongChon.id, d => ({ ...d, thanhPhan: ds }))}
            />
          ) : (
            <section className="ts1077-khoi" aria-label="Công thức dòng đang chọn">
              <div className="ts1077-khoi-dau">
                <h3>{dongChon.ma ? `${dongChon.ma} · ${dongChon.ten}` : dongChon.ten}</h3>
                <span className="ts1077-goi">{KIEU_NHAN[dongChon.kieu]}</span>
              </div>
              <div className="ts1077-rong">Chưa có cột số nào.{!chiXem && ' Bấm Cấu hình cột để thêm C01, C02.'}</div>
            </section>
          )
        ) : dongChon.kieu === 'nhapTay' ? (
          <section className="ts1077-khoi" aria-label="Công thức dòng đang chọn">
            {cotChon ? (
              <>
                <div className="ts1077-khoi-dau">
                  <span className="ts1114-chip">{cotChon.ma}</span>
                  <h3>{dongChon.ma ? `${dongChon.ma} · ${dongChon.ten}` : dongChon.ten}</h3>
                  <span className="ts1077-goi">Cột {cotChon.ten}</span>
                </div>
                <div className="ts1077-tong-wrap">
                  <div className="ts1077-doc">
                    Dòng này không lấy số từ tài khoản. Nhập số từng kỳ cho cột {cotChon.ma}.
                  </div>
                  <div className="ts1084-nt-wrap">
                    <table className="ts1084-nt-bang">
                      <thead>
                        <tr>
                          <th>Kỳ</th>
                          <th>{cotChon.ma} – {cotChon.ten}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {KY_NHAP_TAY.map(k => {
                          const v = dongChon.nhapTay?.[cotChon.ma]?.[k.ma]
                          return (
                            <tr key={k.ma}>
                              <th>{k.ten}</th>
                              <td>
                                <input
                                  type="number"
                                  readOnly={chiXem}
                                  className="inp ts1084-nt-inp"
                                  aria-label={`${k.ten} · ${cotChon.ma} – ${cotChon.ten}`}
                                  placeholder="0"
                                  value={v !== undefined ? String(v) : ''}
                                  onChange={e => capNhatNhapTay(dongChon.id, cotChon.ma, k.ma, e.target.value)}
                                />
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="ts1077-khoi-dau">
                  <h3>{dongChon.ma ? `${dongChon.ma} · ${dongChon.ten}` : dongChon.ten}</h3>
                  <span className="ts1077-goi">{KIEU_NHAN[dongChon.kieu]}</span>
                </div>
                <div className="ts1077-rong">Chưa có cột số nào.{!chiXem && ' Bấm Cấu hình cột để thêm C01, C02.'}</div>
              </>
            )}
          </section>
        ) : (
          <section className="ts1077-khoi" aria-label="Công thức dòng đang chọn">
            <div className="ts1077-khoi-dau">
              <h3>Công thức dòng {dongChon.ma || '—'}</h3>
              <span className="ts1077-goi">
                {dongChon.ten} · {KIEU_NHAN[dongChon.kieu]}
              </span>
            </div>

            {dongChon.kieu === 'tong' && (
              <div className="ts1077-tong-wrap">
                <div className="ts1077-tong-row">
                  <div className={`ts1077-tong-inp-box${loiTong ? ' is-err' : ''}`}>
                    <span className="ts1077-tong-ma">[{dongChon.ma || '—'}] =</span>
                    <input
                      ref={tongInpRef}
                      className="ts1077-tong-inp"
                      autoComplete="off"
                      spellCheck={false}
                      aria-label="Biểu thức công thức dòng"
                      placeholder="vd: [01]-[02]"
                      readOnly={chiXem}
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
                      <div className="ts1077-goiy" role="listbox" aria-label="Gợi ý mã dòng">
                        <div className="ts1077-goiy-h">Dòng trong báo cáo</div>
                        {dsGoiYMa.map(x => (
                          <button
                            key={x.id}
                            type="button"
                            className="ts1077-goiy-item"
                            onMouseDown={e => e.preventDefault()}
                            onClick={() => chenMaVaoCongThuc(x.ma!)}
                          >
                            <b>[{x.ma}]</b>
                            <span>{x.ten}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {!chiXem && <span className="ts1077-doc">Gõ <b>[</b> để chọn mã chỉ tiêu</span>}
                </div>
                {loiTong ? (
                  <div className="ts1077-doc loi">{loiTong}</div>
                ) : (
                  <div className="ts1077-doc">Đọc là: {renderDocBieuThuc(bieuThucTong)}</div>
                )}
              </div>
            )}
          </section>
        )
      ) : (
        <section className="ts1077-khoi" aria-label="Công thức dòng đang chọn">
          <div className="ts1077-rong">Chọn một chỉ tiêu ở bảng trên để xem hoặc sửa công thức.</div>
        </section>
      )}
        </div>
      </div>

      {popKieu && popDong &&
        createPortal(
          <div
            className="ts1077-pop"
            role="listbox"
            aria-label="Chọn kiểu dòng"
            style={{ left: popKieu.left, top: popKieu.top }}
          >
            {KIEU_LUA_CHON.map(opt => {
              const dangChon = popDong.kieu === opt.kieu
              return (
                <button
                  key={opt.kieu}
                  type="button"
                  role="option"
                  aria-selected={dangChon}
                  className={`ts1077-pop-muc${dangChon ? ' chon' : ''}`}
                  onClick={() => {
                    capNhatDong(popDong.id, x => ({ ...x, kieu: opt.kieu }))
                    setPopKieu(null)
                  }}
                >
                  <span>{opt.nhan}</span>
                  {dangChon && <span aria-hidden="true">✓</span>}
                </button>
              )
            })}
          </div>,
          document.body,
        )}

      {moXemTruoc && (
        <XemTruocBaoCao mau={mau} cheDo={cheDoBc} onDong={() => setMoXemTruoc(false)} />
      )}

      {hopCot.mo && (
        <HopCauHinhCot
          tenBaoCao={mau.ten}
          mau={mau}
          ky={KY_MAC_DINH}
          cheDo={cheDoBc}
          cotChon={hopCot.cotChon}
          onApDung={cot => {
            setMau(prev => ({ ...prev, cot }))
            setHopCot({ mo: false })
          }}
          onHuy={() => setHopCot({ mo: false })}
        />
      )}

      {hopKiem && (
        <HopKiemTra
          mau={mau}
          ky={KY_MAC_DINH}
          cheDo={cheDoBc}
          onVanLuu={ghiLuu}
          onNhayDong={nhayDenDong}
          onDong={() => setHopKiem(false)}
        />
      )}

      {moLichSu && (
        <LichSu
          ma={mau.ma}
          donVi={s.donVi}
          tenBaoCao={mau.ten}
          mauGoc={mauGoc}
          ky={KY_MAC_DINH}
          cheDo={cheDoBc}
          mauHienTai={mau}
          moTaDong={moTaChiTieu}
          onKhoiPhuc={chiXem ? undefined : khoiPhucPhienBan}
          onDong={() => setMoLichSu(false)}
        />
      )}
    </div>
  )
}
