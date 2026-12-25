// Thẻ tài sản cố định toàn màn hình: thêm mới, xem, sửa, xoá, in mẫu S23-DN (T1128, G5).
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import type { CheDo } from '../../app/che-do'
import { donViHienTai, ngayLamViec, useSession } from '../../app/session'
import { CUA_HANG, daKhoaSo, khoaSoDenCua } from '../../data/mock'
import { doanSuDung, lichKhauHao, type KyTs, type TaiSan } from '../../data/tai-san'
import { heThongTk, locTkChiTiet } from '../danh-muc/he-thong-tk'
import { ONgay } from '../../ui/ChonNgay'
import { Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { ThKeo, useDoRongCot } from '../../ui/Table'
import { ThongBao } from '../../ui/ThongBao'
import { money } from '../../ui/format'
import { bayGio, ghiNhatKy, suaPhieu, themPhieu, xoaPhieu } from '../../ui/generic/daXoa'
import { HopBienDong, HopHuyBienDong } from './HopBienDong'
import { HopPhieuTs } from './HopPhieuTs'
import { LichKhauHao } from './LichKhauHao'
import { LY_DO_KH, MAN_TS, dsPhieuTs, dsTaiSan, lanTinh, soDaTinh, soPhieuKe, thangTinhCua, thangTinhMoiNhat, thieuThongTin, tinhTrangThe, useTaiSan } from './kho-ts'
import { dsLoaiTs, loaiTheoMa, tkCuaThe } from './loai-ts'
import '../../styles/tscd-the.css'

interface FormThe {
  ma: string; ten: string; loai: string; soHieu: string
  ngayMua: string; ngayKh: string; hoaDon: string; dienGiai: string
  tkNg: string; tkHm: string; lyDo: string; tkCp: string
  boPhan: string; nguoiDung: string; dvt: string; soLuong: string; nuocSx: string; namSx: string
  ch: string; nguyenGia: number; haoMonDau: number; soThang: number
}

const TEN_NV: Record<string, string> = {
  tang: 'Ghi tăng', dg: 'Đánh giá lại', dc: 'Điều chuyển', ngung: 'Ngừng khấu hao', lai: 'Khấu hao lại', tl: 'Thanh lý',
}
const pad2 = (n: number) => String(n).padStart(2, '0')
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
const kySo = (k: KyTs) => k.nam * 12 + k.thang
const kyTiep = (k: KyTs): KyTs => (k.thang === 12 ? { thang: 1, nam: k.nam + 1 } : { thang: k.thang + 1, nam: k.nam })
const tenCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id
const tenNganCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ngan ?? id
const parseSo = (s: string) => Number(s.replace(/\D/g, '')) || 0

function parseNgay(s: string): { d: number; m: number; y: number } | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim())
  if (!m) return null
  const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3])
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12) return null
  const maxD = new Date(y, mo, 0).getDate()
  return d >= 1 && d <= maxD ? { d, m: mo, y } : null
}

const ngaySo = (s: string) => { const p = parseNgay(s); return p ? p.y * 10000 + p.m * 100 + p.d : 0 }
const chuanNgay = (s: string) => { const p = parseNgay(s); return p ? `${pad2(p.d)}/${pad2(p.m)}/${p.y}` : s.trim() }
const ngayCuoiThang = (k: KyTs) => `${pad2(new Date(k.nam, k.thang, 0).getDate())}/${pad2(k.thang)}/${k.nam}`

/** Tháng sớm nhất được phép chọn Ngày tính KH của một cửa hàng (0.4) */
function kySomNhatCuaCh(ch: string): KyTs {
  const maxKy = thangTinhMoiNhat()
  let kyTinhCuoi: KyTs | undefined
  if (maxKy.nam > 0) {
    let cur = maxKy
    while (kySo(cur) >= 2024 * 12 + 4) {
      if (lanTinh(cur, ch)) { kyTinhCuoi = cur; break }
      cur = cur.thang === 1 ? { thang: 12, nam: cur.nam - 1 } : { thang: cur.thang - 1, nam: cur.nam }
    }
  }
  const tuTinh = kyTinhCuoi ? (daKhoaSo(ngayCuoiThang(kyTinhCuoi), ch) ? kyTiep(kyTinhCuoi) : kyTinhCuoi) : undefined
  const khoa = khoaSoDenCua(ch)
  const tuKhoa = kyTiep(khoa)
  if (!tuTinh) return tuKhoa
  return kySo(tuTinh) >= kySo(tuKhoa) ? tuTinh : tuKhoa
}

function maTiepTheo(ds: TaiSan[]): string {
  const max = ds.reduce((m, t) => {
    const kq = /^TS(\d+)$/i.exec(t.ma)
    return kq ? Math.max(m, Number(kq[1])) : m
  }, 5)
  return `TS${String(max + 1).padStart(3, '0')}`
}

function taoForm(ts: TaiSan | undefined, cheDo: CheDo, ngayMacDinh: string, chMacDinh: string, ds: TaiSan[]): FormThe {
  if (!ts) {
    return {
      ma: maTiepTheo(ds), ten: '', loai: '', soHieu: '',
      ngayMua: '', ngayKh: ngayMacDinh, hoaDon: '', dienGiai: '',
      tkNg: '', tkHm: '2141', lyDo: LY_DO_KH, tkCp: cheDo === 'TT99' ? '6424' : '6422',
      boPhan: '', nguoiDung: '', dvt: '', soLuong: '1', nuocSx: '', namSx: '',
      ch: chMacDinh, nguyenGia: 0, haoMonDau: 0, soThang: 0,
    }
  }
  const tk = tkCuaThe(ts, cheDo)
  return {
    ma: ts.ma, ten: ts.ten, loai: ts.loai, soHieu: ts.soHieu ?? '',
    ngayMua: ts.ngayMua ?? '', ngayKh: ts.ngayKh, hoaDon: ts.hoaDon ?? '', dienGiai: ts.dienGiai ?? '',
    tkNg: tk.ng, tkHm: tk.hm, lyDo: ts.lyDo ?? LY_DO_KH, tkCp: tk.cp,
    boPhan: ts.boPhan ?? '', nguoiDung: ts.nguoiDung ?? '', dvt: ts.dvt ?? '',
    soLuong: String(ts.soLuong ?? 1), nuocSx: ts.nuocSx ?? '', namSx: ts.namSx ?? '',
    ch: ts.ch, nguyenGia: ts.nguyenGia, haoMonDau: ts.haoMonDau ?? 0, soThang: ts.soThang,
  }
}

function chipTrangThai(tt: ReturnType<typeof tinhTrangThe>): string {
  if (tt === 'Đang dùng') return 'ok'
  if (tt === 'Đã thanh lý' || tt === 'Khấu hao hết') return 'datl'
  if (tt === 'Thiếu thông tin') return 'err'
  return 'sua'
}

function HinhNut({ d }: { d: ReactNode }) {
  return <svg className="ic sm" viewBox="0 0 24 24">{d}</svg>
}

export function TheTaiSan({ ma, hop, onDong }: { ma?: string; hop?: 'dg' | 'dc' | 'ngung' | 'tl'; onDong: () => void }) {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const { taiSan, bienDong, ban } = useTaiSan()
  const doRongQt = useDoRongCot('tscd-the-qt')

  const tsGoc = useMemo(() => (ma ? taiSan.find(t => t.ma === ma) : undefined), [ma, taiSan])
  const phieuGoc = useMemo(() => (ma ? dsPhieuTs().find(r => r._ts?.ma === ma) : undefined), [ma, ban])
  const chMacDinh = CUA_HANG.some(c => c.id === s.cuaHang) ? s.cuaHang : CUA_HANG[0].id
  const ngayMacDinh = useMemo(() => {
    const n = ngayLamViec(s)
    const p = parseNgay(n)
    const minK = kySomNhatCuaCh(chMacDinh)
    return p && kySo({ thang: p.m, nam: p.y }) >= kySo(minK) ? n : bayGio().slice(0, 10)
  }, [s, chMacDinh])

  const [form, setForm] = useState<FormThe>(() => taoForm(tsGoc, s.cheDo, ngayMacDinh, chMacDinh, taiSan))
  const [gocJson, setGocJson] = useState(() => JSON.stringify(taoForm(tsGoc, s.cheDo, ngayMacDinh, chMacDinh, taiSan)))
  const [ngText, setNgText] = useState(() => (tsGoc ? money(tsGoc.nguyenGia) : ''))
  const [hmdText, setHmdText] = useState(() => (tsGoc?.haoMonDau ? money(tsGoc.haoMonDau) : '0'))
  const [thangText, setThangText] = useState(() => (tsGoc && tsGoc.soThang > 0 ? String(tsGoc.soThang) : ''))

  const [hopBd, setHopBd] = useState<'dg' | 'dc' | 'ngung' | 'tl' | null>(null)
  const [hopHuy, setHopHuy] = useState(false)
  const [hopPhieuSo, setHopPhieuSo] = useState<string | null>(null)
  const [hopXoaChan, setHopXoaChan] = useState(false)
  const [hopXoaDuoc, setHopXoaDuoc] = useState(false)
  const [hopIn, setHopIn] = useState(false)
  const [hoiDong, setHoiDong] = useState(false)
  const [menuTiMo, setMenuTiMo] = useState(false)

  const maRef = useRef<HTMLInputElement>(null)
  const tenRef = useRef<HTMLInputElement>(null)
  const ngayKhWrapRef = useRef<HTMLDivElement>(null)
  const chWrapRef = useRef<HTMLDivElement>(null)
  const ngRef = useRef<HTMLInputElement>(null)
  const hmdRef = useRef<HTMLInputElement>(null)
  const tiBtnRef = useRef<HTMLButtonElement>(null)
  const hopDaMoRef = useRef<string>('')
  const xoaKhiThoatRef = useRef<{ item: { id: string; so: string }; ma: string; ai: string } | null>(null)
  const toastRef = useRef(toast)
  toastRef.current = toast

  useEffect(() => () => {
    const p = xoaKhiThoatRef.current
    if (!p) return
    xoaKhiThoatRef.current = null
    xoaPhieu(MAN_TS, [p.item], p.ai)
    toastRef.current(`Đã xoá thẻ ${p.ma}.`)
  }, [])

  const dongBoForm = useCallback((ts: TaiSan | undefined) => {
    const f = taoForm(ts, s.cheDo, ngayMacDinh, chMacDinh, dsTaiSan())
    setForm(f)
    setGocJson(JSON.stringify(f))
    setNgText(ts ? money(ts.nguyenGia) : '')
    setHmdText(ts?.haoMonDau ? money(ts.haoMonDau) : '0')
    setThangText(ts && ts.soThang > 0 ? String(ts.soThang) : '')
  }, [s.cheDo, ngayMacDinh, chMacDinh])

  useEffect(() => {
    dongBoForm(tsGoc)
  }, [ma, tsGoc, dongBoForm])

  useEffect(() => {
    const khoa = `${ma ?? ''}|${hop ?? ''}`
    if (ma && hop && tsGoc && hopDaMoRef.current !== khoa) {
      hopDaMoRef.current = khoa
      setHopBd(hop)
    }
  }, [ma, hop, tsGoc])

  const laMoi = !ma || !tsGoc
  const daSua = JSON.stringify(form) !== gocJson
  const thangDaTinhThe = useMemo(() => (tsGoc ? thangTinhCua(tsGoc.ma) : []), [tsGoc, ban])
  const daKhauHao = thangDaTinhThe.length > 0
  const bdTs = useMemo(() => (tsGoc ? bienDong.filter(b => b.ma === tsGoc.ma) : []), [tsGoc, bienDong])
  const khoaChinh = daKhauHao || bdTs.length > 0
  const khoaMsg = daKhauHao
    ? 'Thẻ đã khấu hao, xoá khấu hao trước mới sửa được'
    : bdTs.length > 0 ? 'Thẻ đã có biến động, huỷ biến động trước mới sửa được' : undefined

  const dsLoai = useMemo(() => dsLoaiTs(s.cheDo), [s.cheDo, ban])
  const loaiOpts = useMemo(() => [
    { v: '', t: 'Chọn loại TSCĐ' },
    ...dsLoai.map(l => ({ v: l.ma, t: `${l.ma} - ${l.ten}` })),
  ], [dsLoai])

  const tkOpts = useMemo(() => [
    { v: '', t: 'Chọn tài khoản' },
    ...locTkChiTiet(heThongTk(s.cheDo), s.goi).map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` })),
  ], [s.cheDo, s.goi])

  const chOpts = useMemo(() => CUA_HANG.map(c => ({ v: c.id, t: c.ngan })), [])

  const chonLoai = (maLoai: string) => {
    const l = loaiTheoMa(maLoai, s.cheDo)
    setForm(f => {
      if (!l) return { ...f, loai: maLoai }
      return {
        ...f,
        loai: maLoai,
        soThang: l.soThang,
        tkNg: l.tkNg,
        tkHm: f.lyDo === 'Nghiệp vụ khác' ? f.tkHm : l.tkHm,
        tkCp: f.lyDo === 'Nghiệp vụ khác' ? f.tkCp : l.tkCp,
      }
    })
    if (l) setThangText(String(l.soThang))
  }

  const chonLyDo = (ly: string) => {
    setForm(f => {
      if (ly !== LY_DO_KH) return { ...f, lyDo: ly }
      const l = f.loai ? loaiTheoMa(f.loai, s.cheDo) : undefined
      return {
        ...f,
        lyDo: ly,
        tkHm: l?.tkHm ?? '2141',
        tkCp: l?.tkCp ?? (s.cheDo === 'TT99' ? '6424' : '6422'),
      }
    })
  }

  const tsTam: TaiSan = useMemo(() => ({
    ma: form.ma.trim() || 'TS000',
    ten: form.ten.trim(),
    loai: form.loai,
    dvt: form.dvt.trim(),
    soLuong: Number(form.soLuong) || 1,
    ngayTang: chuanNgay(form.ngayKh) || ngayMacDinh,
    ngayKh: chuanNgay(form.ngayKh) || ngayMacDinh,
    nguyenGia: form.nguyenGia,
    soThang: form.soThang,
    ch: form.ch,
    tkNg: form.tkNg,
    tkHm: form.tkHm,
    tkCp: form.tkCp,
    haoMonDau: form.haoMonDau,
    lyDo: form.lyDo,
    soHieu: form.soHieu.trim() || undefined,
    nguoiDung: form.nguoiDung.trim() || undefined,
    boPhan: form.boPhan.trim() || undefined,
    ngayMua: form.ngayMua.trim() || undefined,
    hoaDon: form.hoaDon.trim() || undefined,
    dienGiai: form.dienGiai.trim() || undefined,
    nuocSx: form.nuocSx.trim() || undefined,
    namSx: form.namSx.trim() || undefined,
  }), [form, ngayMacDinh])

  const ngayHopLe = Boolean(parseNgay(form.ngayKh))
  const soTangHien = phieuGoc ? String(phieuGoc.so ?? '') : soPhieuKe('TS', ngayHopLe ? chuanNgay(form.ngayKh) : ngayMacDinh)
  const bdDung = useMemo(() => (tsGoc ? bdTs : []), [tsGoc, bdTs])
  const doan = useMemo(() => doanSuDung(tsTam, bdDung, soTangHien), [tsTam, bdDung, soTangHien])
  const dongLich = useMemo(() => (ngayHopLe && form.nguyenGia > 0 && form.soThang > 0 ? lichKhauHao(tsTam, bdDung) : []), [tsTam, bdDung, ngayHopLe, form.nguyenGia, form.soThang])

  const daySo = useMemo(() => {
    if (!laMoi && tsGoc && (daKhauHao || bdTs.length > 0)) return soDaTinh(tsGoc)
    return {
      nguyenGia: form.nguyenGia,
      haoMon: Math.min(form.haoMonDau, form.nguyenGia),
      khNam: 0,
      conLai: Math.max(0, form.nguyenGia - form.haoMonDau),
      soThangCon: form.soThang,
    }
  }, [laMoi, tsGoc, daKhauHao, bdTs.length, form.nguyenGia, form.haoMonDau, form.soThang, ban])

  const khNamTheoDoan = useMemo(() => {
    const kq = doan.map(() => 0)
    if (!tsGoc || dongLich.length === 0) return kq
    for (const d of dongLich) {
      if (d.k.nam !== 2026 || !lanTinh(d.k, d.ch)?.the.includes(tsGoc.ma)) continue
      const dau = d.k.nam * 10000 + d.k.thang * 100 + 1
      const cuoi = ngaySo(ngayCuoiThang(d.k))
      let idx = -1
      for (let i = 0; i < doan.length; i++) {
        const s0 = doan[i]
        if (s0.kieu === 'ngung' || s0.kieu === 'tl' || s0.ch !== d.ch) continue
        const tu = ngaySo(s0.tuNgay)
        const den = s0.denNgay ? ngaySo(s0.denNgay) : Number.MAX_SAFE_INTEGER
        if (tu <= cuoi && den >= dau) idx = i
      }
      if (idx >= 0) kq[idx] += d.tien
    }
    return kq
  }, [doan, dongLich, tsGoc, ban])

  const luu = useCallback((vaThem: boolean, dongSau = false): boolean => {
    const maTrim = form.ma.trim()
    if (!maTrim) { toast('Nhập Mã tài sản.', { loai: 'loi' }); maRef.current?.focus(); return false }
    if (!form.ten.trim()) { toast('Nhập Tên tài sản.', { loai: 'loi' }); tenRef.current?.focus(); return false }
    if (!parseNgay(form.ngayKh)) {
      toast('Nhập Ngày tính KH.', { loai: 'loi' })
      ngayKhWrapRef.current?.querySelector('input')?.focus()
      return false
    }
    if (!form.ch) {
      toast('Nhập Cửa hàng.', { loai: 'loi' })
      chWrapRef.current?.querySelector('button')?.focus()
      return false
    }
    if (!(form.nguyenGia > 0)) { toast('Nhập Nguyên giá.', { loai: 'loi' }); ngRef.current?.focus(); return false }

    const trung = dsTaiSan().some(x => x.ma.toUpperCase() === maTrim.toUpperCase() && (!tsGoc || x.ma !== tsGoc.ma))
    if (trung) { toast(`Mã tài sản ${maTrim} đã có.`, { loai: 'loi' }); maRef.current?.focus(); return false }

    if (form.haoMonDau >= form.nguyenGia) {
      toast('Hao mòn đầu phải nhỏ hơn nguyên giá.', { loai: 'loi' })
      hmdRef.current?.focus()
      return false
    }

    const ngayKhChuan = chuanNgay(form.ngayKh)
    if (!daKhauHao && (!tsGoc || form.ch !== tsGoc.ch || ngayKhChuan !== tsGoc.ngayKh)) {
      const p = parseNgay(ngayKhChuan)!
      const minKy = kySomNhatCuaCh(form.ch)
      if (kySo({ thang: p.m, nam: p.y }) < kySo(minKy)) {
        toast(`Ngày tính KH phải từ 01/${fmtKy(minKy)}. Thẻ dùng từ trước thì nhập Hao mòn đầu và số tháng còn lại.`, { loai: 'loi' })
        ngayKhWrapRef.current?.querySelector('input')?.focus()
        return false
      }
    }

    const loaiDef = form.loai ? loaiTheoMa(form.loai, s.cheDo) : undefined
    const giuTkMacDinh = (val: string, mac?: string, goc?: string) => (goc === undefined && mac !== undefined && val === mac ? undefined : val)
    const tsLuu: TaiSan = {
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
      lyDo: form.lyDo,
      soHieu: form.soHieu.trim() || undefined,
      nguoiDung: form.nguoiDung.trim() || undefined,
      boPhan: form.boPhan.trim() || undefined,
      ngayMua: form.ngayMua.trim() ? chuanNgay(form.ngayMua) : undefined,
      hoaDon: form.hoaDon.trim() || undefined,
      dienGiai: form.dienGiai.trim() || undefined,
      nuocSx: form.nuocSx.trim() || undefined,
      namSx: form.namSx.trim() || undefined,
    }

    const thang = Number(ngayKhChuan.split('/')[1]) || 10
    const dgPhieu = tsLuu.dienGiai || `Ghi tăng ${tsLuu.ten}`
    if (phieuGoc) {
      suaPhieu(MAN_TS, String(phieuGoc.id), {
        ngay: ngayKhChuan, thang, cn: tenCh(tsLuu.ch), dienGiai: dgPhieu,
        tien: tsLuu.nguyenGia, tong: tsLuu.nguyenGia, _ts: tsLuu,
      })
      ghiNhatKy(MAN_TS, String(phieuGoc.id), String(phieuGoc.so), s.ten, `Sửa thẻ tài sản ${maTrim}`)
    } else {
      const id = `ts-${maTrim}-${Date.now()}`
      const so = soPhieuKe('TS', ngayKhChuan)
      themPhieu(MAN_TS, {
        id, so, ngay: ngayKhChuan, gio: '23:59', thang, doiTuong: '', maDt: '',
        cn: tenCh(tsLuu.ch), dienGiai: dgPhieu, loai: 'tang',
        tien: tsLuu.nguyenGia, thue: 0, tong: tsLuu.nguyenGia, nguon: 'tay', tt: 'ghi', _ts: tsLuu,
      }, s.ten)
      ghiNhatKy(MAN_TS, id, so, s.ten, `Ghi tăng tài sản ${maTrim}`)
    }

    const thieu = thieuThongTin(tsLuu)
    toast(thieu.length > 0 ? `Đã lưu thẻ ${maTrim}, còn thiếu: ${thieu.join(', ')}.` : `Đã lưu thẻ ${maTrim}.`, {
      loai: thieu.length > 0 ? 'canhBao' : 'xong',
    })

    if (dongSau) { onDong(); return true }
    if (vaThem) {
      if (ma) nav('/app/tscd/7-1-1/moi')
      dongBoForm(undefined)
      return true
    }
    const fMoi = taoForm(tsLuu, s.cheDo, ngayMacDinh, chMacDinh, dsTaiSan())
    setForm(fMoi)
    setGocJson(JSON.stringify(fMoi))
    if (ma !== maTrim) nav(`/app/tscd/7-1-1/${encodeURIComponent(maTrim)}`, { replace: true })
    return true
  }, [form, tsGoc, phieuGoc, daKhauHao, s.cheDo, s.ten, ma, ngayMacDinh, chMacDinh, toast, nav, onDong, dongBoForm])

  const yeuCauDong = useCallback(() => {
    if (daSua) { setHoiDong(true); return }
    onDong()
  }, [daSua, onDong])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        luu(e.shiftKey)
      } else if (e.key === 'Escape') {
        if (hopIn) { setHopIn(false); return }
        if (hopXoaChan) { setHopXoaChan(false); return }
        if (hopXoaDuoc || hoiDong || hopBd || hopHuy || hopPhieuSo) return
        if (document.querySelector('.pop')) return
        e.preventDefault()
        yeuCauDong()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [luu, yeuCauDong, hopIn, hopXoaChan, hopXoaDuoc, hoiDong, hopBd, hopHuy, hopPhieuSo])

  const moXoa = () => {
    if (!tsGoc) return
    if (thangDaTinhThe.length > 0 || bdTs.length > 0) setHopXoaChan(true)
    else setHopXoaDuoc(true)
  }

  const xacNhanXoa = () => {
    if (!tsGoc || !phieuGoc) return
    xoaKhiThoatRef.current = {
      item: { id: String(phieuGoc.id), so: String(phieuGoc.so) },
      ma: tsGoc.ma,
      ai: s.ten,
    }
    setHopXoaDuoc(false)
    onDong()
  }

  const tinhTrang = tsGoc ? tinhTrangThe(tsGoc) : null
  const ttNhan = tinhTrang ?? 'Thêm mới'
  const ttCls = tinhTrang ? chipTrangThai(tinhTrang) : 'moi'
  const daTl = tinhTrang === 'Đã thanh lý'
  const idxThe = tsGoc ? taiSan.findIndex(t => t.ma === tsGoc.ma) : -1
  const coKeoQt = Object.keys(doRongQt.gt).length > 0

  const inTheoNam = useMemo(() => {
    if (!tsGoc) return []
    const map = new Map<number, { nam: number; kh: number; hmlk: number; conLai: number }>()
    for (const d of dongLich) {
      if (!lanTinh(d.k, d.ch)?.the.includes(tsGoc.ma)) continue
      const cu = map.get(d.k.nam)
      if (cu) { cu.kh += d.tien; cu.hmlk = d.luyKe; cu.conLai = d.cuoiKy }
      else map.set(d.k.nam, { nam: d.k.nam, kh: d.tien, hmlk: d.luyKe, conLai: d.cuoiKy })
    }
    return [...map.values()]
  }, [tsGoc, dongLich, ban])

  const nutTienIch = (act: 'dg' | 'dc' | 'ngung' | 'tl' | 'huybd' | 'xoa') => {
    if (laMoi) return { disabled: true, title: 'Lưu thẻ trước' }
    if (act === 'huybd' && bdTs.length === 0) return { disabled: true, title: 'Chưa có biến động để huỷ' }
    if (act !== 'xoa' && act !== 'huybd' && daTl) return { disabled: true, title: 'Tài sản đã thanh lý' }
    return { disabled: false, title: undefined }
  }

  const chayAct = (act: 'dg' | 'dc' | 'ngung' | 'tl' | 'huybd' | 'xoa') => {
    setMenuTiMo(false)
    if (act === 'xoa') moXoa()
    else if (act === 'huybd') setHopHuy(true)
    else setHopBd(act)
  }

  const donVi = donViHienTai(s)
  const tenLoaiIn = loaiTheoMa(form.loai, s.cheDo)?.ten

  return createPortal(
    <div className="fsf fsf-tinh tscd-the-fsf" role="dialog" aria-modal="true" aria-label="Thẻ tài sản cố định">
      <header className="fsf-h">
        <span className="fsf-ic" aria-hidden="true"><Icon n="asset" /></span>
        <div style={{ minWidth: 0 }}>
          <h1>Thẻ tài sản cố định</h1>
          <div className="ph-meta">
            <span className="chip info">{tenCh(form.ch)}</span>
            {!laMoi && <span className="chip">{form.ma}</span>}
          </div>
        </div>
        <div className="fsf-giua">
          <span className={`fsf-tt ${ttCls}`}>{ttNhan}</span>
        </div>
        <span className="grow" />
        {!laMoi && (
          <>
            <button type="button" className="nut-vuong" title="Thẻ trước" aria-label="Thẻ trước" disabled={idxThe <= 0}
              onClick={() => idxThe > 0 && nav(`/app/tscd/7-1-1/${encodeURIComponent(taiSan[idxThe - 1].ma)}`)}>
              <HinhNut d={<path d="M15 18l-6-6 6-6" />} />
            </button>
            <button type="button" className="nut-vuong" title="Thẻ sau" aria-label="Thẻ sau" disabled={idxThe < 0 || idxThe >= taiSan.length - 1}
              onClick={() => idxThe >= 0 && idxThe < taiSan.length - 1 && nav(`/app/tscd/7-1-1/${encodeURIComponent(taiSan[idxThe + 1].ma)}`)}>
              <HinhNut d={<path d="M9 18l6-6-6-6" />} />
            </button>
          </>
        )}
        <button type="button" className="icon-btn" title="Đóng (Esc)" aria-label="Đóng" onClick={yeuCauDong}>
          <Icon n="x" />
        </button>
      </header>

      <div className="fsf-b">
        <div className="stack ct-co-dinh" style={{ gap: 8 }}>
          <section className="card ct-ttc" style={{ padding: '10px 16px' }}>
            <div className="tscd-top-grid">
              <div className="stack">
                <div className="f" title={khoaMsg}>
                  <label htmlFor="tscd-ma">Mã tài sản <em>*</em></label>
                  <input id="tscd-ma" ref={maRef} className="inp" value={form.ma} readOnly={khoaChinh} title={khoaMsg}
                    placeholder="vd: TS006" onChange={e => setForm(f => ({ ...f, ma: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-ten">Tên tài sản <em>*</em></label>
                  <input id="tscd-ten" ref={tenRef} className="inp" value={form.ten} placeholder="vd: Máy rửa chén công nghiệp"
                    onChange={e => setForm(f => ({ ...f, ten: e.target.value }))} />
                </div>
                <div className="f" title={khoaMsg}>
                  <label>Loại TSCĐ <em>*</em></label>
                  <Select className="inp" aria-label="Loại TSCĐ" value={form.loai} ds={loaiOpts} disabled={khoaChinh}
                    onChange={e => chonLoai(e.target.value)} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-so-hieu">Số hiệu</label>
                  <input id="tscd-so-hieu" className="inp" value={form.soHieu} placeholder="vd: MRC-2601"
                    onChange={e => setForm(f => ({ ...f, soHieu: e.target.value }))} />
                </div>
              </div>

              <div className="stack">
                <div className="f">
                  <label>Ngày mua</label>
                  <ONgay value={form.ngayMua} ariaLabel="Ngày mua" onChange={v => setForm(f => ({ ...f, ngayMua: v }))} />
                </div>
                <div className="f" ref={ngayKhWrapRef} title={khoaMsg}>
                  <label>Ngày tính KH <em>*</em></label>
                  <ONgay value={form.ngayKh} ariaLabel="Ngày tính KH" disabled={khoaChinh} title={khoaMsg}
                    onChange={v => setForm(f => ({ ...f, ngayKh: v }))} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-hoa-don">Hoá đơn mua</label>
                  <input id="tscd-hoa-don" className="inp" value={form.hoaDon} placeholder="vd: HĐ000482"
                    onChange={e => setForm(f => ({ ...f, hoaDon: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-dien-giai">Diễn giải</label>
                  <input id="tscd-dien-giai" className="inp" value={form.dienGiai} placeholder="Ghi chú thêm cho thẻ"
                    onChange={e => setForm(f => ({ ...f, dienGiai: e.target.value }))} />
                </div>
              </div>

              <div className="stack">
                <div className="f" title={khoaMsg}>
                  <label>TK nguyên giá <em>*</em></label>
                  <Select className="inp" aria-label="TK nguyên giá" value={form.tkNg} ds={tkOpts} tim disabled={daKhauHao}
                    onChange={e => setForm(f => ({ ...f, tkNg: e.target.value }))} />
                </div>
                <div className="f" title={khoaMsg}>
                  <label>TK hao mòn <em>*</em></label>
                  <Select className="inp" aria-label="TK hao mòn" value={form.tkHm} ds={tkOpts} tim disabled={daKhauHao}
                    onChange={e => setForm(f => ({ ...f, tkHm: e.target.value }))} />
                </div>
                <div className="f" title={khoaMsg}>
                  <label>Lý do nghiệp vụ <em>*</em></label>
                  <Select className="inp" aria-label="Lý do nghiệp vụ" value={form.lyDo} disabled={daKhauHao}
                    onChange={e => chonLyDo(e.target.value)}>
                    <option value={LY_DO_KH}>{LY_DO_KH}</option>
                    <option value="Nghiệp vụ khác">Nghiệp vụ khác</option>
                  </Select>
                </div>
                <div className="f" title={khoaMsg}>
                  <label>TK chi phí <em>*</em></label>
                  <Select className="inp" aria-label="TK chi phí" value={form.tkCp} ds={tkOpts} tim disabled={daKhauHao}
                    onChange={e => setForm(f => ({ ...f, tkCp: e.target.value }))} />
                </div>
              </div>

              <div className="stack">
                <div className="f">
                  <label htmlFor="tscd-bo-phan">Bộ phận</label>
                  <input id="tscd-bo-phan" className="inp" value={form.boPhan} placeholder="vd: Bếp trung tâm"
                    onChange={e => setForm(f => ({ ...f, boPhan: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-nguoi-dung">Người dùng</label>
                  <input id="tscd-nguoi-dung" className="inp" value={form.nguoiDung} placeholder="vd: Trần Văn Hùng"
                    onChange={e => setForm(f => ({ ...f, nguoiDung: e.target.value }))} />
                </div>
                <div className="f">
                  <label htmlFor="tscd-dvt">Đơn vị tính</label>
                  <div className="f-inline-pair">
                    <input id="tscd-dvt" className="inp" value={form.dvt} placeholder="vd: Chiếc"
                      onChange={e => setForm(f => ({ ...f, dvt: e.target.value }))} />
                    <label className="f-inline-lbl" htmlFor="tscd-sl">Số lượng</label>
                    <input id="tscd-sl" className="inp num" value={form.soLuong}
                      onChange={e => setForm(f => ({ ...f, soLuong: e.target.value.replace(/\D/g, '') }))} />
                  </div>
                </div>
                <div className="f">
                  <label htmlFor="tscd-nuoc">Nước SX</label>
                  <div className="f-inline-pair">
                    <input id="tscd-nuoc" className="inp" value={form.nuocSx} placeholder="vd: Đức"
                      onChange={e => setForm(f => ({ ...f, nuocSx: e.target.value }))} />
                    <label className="f-inline-lbl" htmlFor="tscd-nam">Năm SX</label>
                    <input id="tscd-nam" className="inp num" value={form.namSx}
                      onChange={e => setForm(f => ({ ...f, namSx: e.target.value.replace(/\D/g, '') }))} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="card ct-than-card">
            <div className="ct-than-card-h">
              <h2>Quá trình sử dụng và khấu hao</h2>
            </div>
            <div className="ct-than">
              <div className="tbl-wrap tscd-cuon">
                <table className="tbl bang-sua tscd-tbl" style={coKeoQt ? { width: 'max-content', minWidth: '100%' } : undefined}>
                  <thead>
                    <tr>
                      <ThKeo k="stt" w="3%" doRong={doRongQt} className="c">#</ThKeo>
                      <ThKeo k="so" w="9%" doRong={doRongQt}>Số phiếu</ThKeo>
                      <ThKeo k="nv" w="8%" doRong={doRongQt}>Nghiệp vụ</ThKeo>
                      <ThKeo k="tu" w="6.5%" doRong={doRongQt}>Từ ngày</ThKeo>
                      <ThKeo k="den" w="6.5%" doRong={doRongQt}>Đến ngày</ThKeo>
                      <ThKeo k="ch" w="8%" doRong={doRongQt}>Cửa hàng</ThKeo>
                      <ThKeo k="ng" w="7.7%" doRong={doRongQt} className="num">Nguyên giá</ThKeo>
                      <ThKeo k="hmd" w="7.7%" doRong={doRongQt} className="num">Hao mòn đầu</ThKeo>
                      <ThKeo k="cld" w="7.7%" doRong={doRongQt} className="num">Còn lại đầu</ThKeo>
                      <ThKeo k="thang" w="5%" doRong={doRongQt} className="num">Số tháng</ThKeo>
                      <ThKeo k="muc" w="7.7%" doRong={doRongQt} className="num">Mức tháng</ThKeo>
                      <ThKeo k="khnam" w="7.7%" doRong={doRongQt} className="num">Khấu hao<br />năm nay</ThKeo>
                      <ThKeo k="hmlk" w="7.7%" doRong={doRongQt} className="num">Hao mòn luỹ kế</ThKeo>
                      <ThKeo k="cl" w="7.8%" doRong={doRongQt} className="num">Còn lại</ThKeo>
                    </tr>
                  </thead>
                  <tbody>
                    {doan.map((seg, idx) => {
                      const nhapTaiDong = idx === 0 && !khoaChinh
                      const laTl = seg.kieu === 'tl'
                      const laCuoi = idx === doan.length - 1
                      const hmlk = laTl ? '' : !laCuoi ? money(doan[idx + 1].haoMonDau) : money(daySo.haoMon)
                      const conLai = laTl ? '0' : !laCuoi ? money(seg.nguyenGia - doan[idx + 1].haoMonDau) : money(daySo.conLai)
                      return (
                        <tr key={`${seg.so}-${idx}`}>
                          <td className="c dim">{idx + 1}</td>
                          <td className="code">
                            {laMoi ? seg.so : (
                              <button type="button" className="so-phieu" title="Xem phiếu, in biên bản" onClick={() => setHopPhieuSo(seg.so)}>
                                {seg.so}
                              </button>
                            )}
                          </td>
                          <td>{TEN_NV[seg.kieu] ?? seg.kieu}</td>
                          <td>{seg.tuNgay}</td>
                          <td>{seg.denNgay}</td>
                          <td>
                            {nhapTaiDong ? (
                              <div ref={chWrapRef}>
                                <Select className="inp sm" aria-label="Cửa hàng" value={form.ch} ds={chOpts}
                                  onChange={e => setForm(f => ({ ...f, ch: e.target.value }))} />
                              </div>
                            ) : (laTl ? '' : tenNganCh(seg.ch))}
                          </td>
                          <td className="num" title={nhapTaiDong ? undefined : khoaMsg}>
                            {nhapTaiDong ? (
                              <input ref={ngRef} className="inp sm num" aria-label="Nguyên giá" value={ngText}
                                onChange={e => { const n = parseSo(e.target.value); setNgText(e.target.value); setForm(f => ({ ...f, nguyenGia: n })) }}
                                onBlur={() => setNgText(form.nguyenGia > 0 ? money(form.nguyenGia) : '')} />
                            ) : money(seg.nguyenGia)}
                          </td>
                          <td className="num" title={nhapTaiDong ? undefined : khoaMsg}>
                            {nhapTaiDong ? (
                              <input ref={hmdRef} className="inp sm num" aria-label="Hao mòn đầu" value={hmdText}
                                onChange={e => { const n = parseSo(e.target.value); setHmdText(e.target.value); setForm(f => ({ ...f, haoMonDau: n })) }}
                                onBlur={() => setHmdText(money(form.haoMonDau))} />
                            ) : money(seg.haoMonDau)}
                          </td>
                          <td className="num">{money(seg.conLaiDau)}</td>
                          <td className="num" title={nhapTaiDong ? undefined : khoaMsg}>
                            {nhapTaiDong ? (
                              <input className="inp sm num" aria-label="Số tháng" value={thangText}
                                onChange={e => { const n = parseSo(e.target.value); setThangText(e.target.value.replace(/\D/g, '')); setForm(f => ({ ...f, soThang: n })) }} />
                            ) : (laTl ? '' : seg.soThang)}
                          </td>
                          <td className="num">{laTl ? '' : money(seg.muc)}</td>
                          <td className="num">{laTl ? '' : money(khNamTheoDoan[idx] ?? 0)}</td>
                          <td className="num">{hmlk}</td>
                          <td className="num">{conLai}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              {!khoaChinh && (
                <div className="tscd-hint">
                  Tài sản đã dùng từ trước thì nhập Hao mòn đầu và số tháng còn lại.
                </div>
              )}
            </div>

            <LichKhauHao ma={tsGoc?.ma ?? ''} dongLich={dongLich} tkNo={form.tkCp} tkCo={form.tkHm} ban={ban} />
          </section>
        </div>
      </div>

      <div className="fsf-day">
        <div className="pos-day">
          <span className="pos-day-o"><small>Nguyên giá</small><b>{money(daySo.nguyenGia)}</b></span>
          <span className="pos-day-o"><small>Hao mòn luỹ kế</small><b>{money(daySo.haoMon)}</b></span>
          <span className="pos-day-o"><small>Khấu hao năm nay</small><b>{money(daySo.khNam)}</b></span>
          <span className="pos-day-tong"><small>Giá trị còn lại</small><b>{money(daySo.conLai)}</b></span>
        </div>
      </div>

      <footer className="fsf-f fsf-f-xem">
        <div className="xp-footer-trai">
          <button type="button" className="xp-btn-outline" onClick={yeuCauDong}>{laMoi ? 'Huỷ' : 'Đóng'}</button>
          <span className="f-sep" aria-hidden="true" />
          <div className="f-tien-ich">
            <button type="button" className="xp-btn-outline f-ti-btn" {...nutTienIch('dg')} onClick={() => chayAct('dg')}>
              <HinhNut d={<path d="M4 20h16M7 16V9M12 16V5M17 16v-4" />} />Đánh giá lại
            </button>
            <button type="button" className="xp-btn-outline f-ti-btn" {...nutTienIch('dc')} onClick={() => chayAct('dc')}>
              <HinhNut d={<path d="M7 16l-4-4 4-4M3 12h18M17 8l4 4-4 4" />} />Điều chuyển
            </button>
            <button type="button" className="xp-btn-outline f-ti-btn" {...nutTienIch('ngung')} onClick={() => chayAct('ngung')}>
              <HinhNut d={<><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></>} />Ngừng khấu hao
            </button>
            <button type="button" className="xp-btn-outline f-ti-btn" {...nutTienIch('tl')} onClick={() => chayAct('tl')}>
              <HinhNut d={<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />} />Thanh lý
            </button>
            <button type="button" className="xp-btn-outline f-ti-btn" {...nutTienIch('huybd')} onClick={() => chayAct('huybd')}>
              <HinhNut d={<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />} />Huỷ biến động gần nhất
            </button>
            <span className="f-sep" aria-hidden="true" />
            <button type="button" className="xp-btn-outline xp-btn-xoa f-ti-btn" {...nutTienIch('xoa')} onClick={() => chayAct('xoa')}>
              <HinhNut d={<path d="M3 7h18M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />} />Xoá thẻ
            </button>
          </div>
          <div className="f-tien-ich-menu">
            <button ref={tiBtnRef} type="button" className="xp-btn-outline" onClick={() => setMenuTiMo(x => !x)}>Tiện ích</button>
            {menuTiMo && (
              <div className="pop" style={{ left: 100, bottom: 54, top: 'auto' }} role="menu">
                {(['dg', 'dc', 'ngung', 'tl', 'huybd', 'xoa'] as const).map(a => {
                  const nhan = a === 'dg' ? 'Đánh giá lại' : a === 'dc' ? 'Điều chuyển' : a === 'ngung' ? 'Ngừng khấu hao'
                    : a === 'tl' ? 'Thanh lý' : a === 'huybd' ? 'Huỷ biến động gần nhất' : 'Xoá thẻ'
                  return <button key={a} type="button" className="mi" {...nutTienIch(a)} onClick={() => chayAct(a)}><span className="mi-t"><b>{nhan}</b></span></button>
                })}
              </div>
            )}
          </div>
          {laMoi && <span className="f-moi-note">Lưu thẻ xong mới dùng được</span>}
        </div>

        <div className="xp-footer-phai">
          {!laMoi && (
            <button type="button" className="xp-btn-outline" onClick={() => setHopIn(true)}>
              <Icon n="printer" className="ic sm" />In
            </button>
          )}
          <button type="button" className="xp-btn-outline" onClick={() => luu(true)}>Lưu và thêm (Ctrl+Shift+S)</button>
          <button type="button" className="xp-btn-sua" onClick={() => luu(false)}>Lưu (Ctrl+S)</button>
        </div>
      </footer>

      {hopXoaChan && tsGoc && (
        <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label={`Chưa xoá được thẻ ${tsGoc.ma}`}
          onMouseDown={e => { if (e.target === e.currentTarget) setHopXoaChan(false) }}>
          <div className="ct-modal" style={{ width: 600 }}>
            <div className="ct-modal-h">
              <h3>Chưa xoá được thẻ {tsGoc.ma}</h3>
              <button type="button" className="icon-btn sm" aria-label="Đóng" onClick={() => setHopXoaChan(false)}><Icon n="x" className="ic sm" /></button>
            </div>
            <div className="ct-modal-b">
              <div className="tbl-wrap" style={{ borderRadius: 10 }}>
                <table className="tbl">
                  <thead>
                    <tr><th style={{ width: 150 }}>Việc cần làm trước</th><th>Hiện có</th><th className="c" style={{ width: 96 }}>Tình trạng</th></tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Xoá khấu hao</td>
                      <td>{thangDaTinhThe.length > 0 ? `${thangDaTinhThe.length} tháng, từ ${fmtKy(thangDaTinhThe[0])} đến ${fmtKy(thangDaTinhThe[thangDaTinhThe.length - 1])}` : '0 tháng'}</td>
                      <td className="c">{thangDaTinhThe.length > 0 ? <span className="chip warn">Còn</span> : <span className="chip ok">Xong</span>}</td>
                    </tr>
                    <tr>
                      <td>Huỷ biến động</td>
                      <td>{bdTs.length > 0 ? `${bdTs.length} phiếu: ${bdTs.map(b => b.so).join(', ')}` : '0 phiếu'}</td>
                      <td className="c">{bdTs.length > 0 ? <span className="chip warn">Còn</span> : <span className="chip ok">Xong</span>}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="note">
                <span>
                  {thangDaTinhThe.length > 0
                    ? 'Mở hộp Tính khấu hao, chọn cửa hàng rồi xoá từ tháng mới nhất về trước. Mỗi lần xoá là xoá chứng từ tháng đó của cửa hàng, gồm mọi tài sản ở cửa hàng.'
                    : 'Bấm Huỷ biến động gần nhất ở đáy thẻ tới khi hết phiếu, rồi xoá thẻ.'}
                </span>
              </div>
            </div>
            <div className="ct-modal-f">
              <button type="button" className="xp-btn-outline" onClick={() => setHopXoaChan(false)}>Đóng</button>
              {thangDaTinhThe.length > 0 && (
                <button type="button" className="xp-btn-sua" onClick={() => { setHopXoaChan(false); nav('/app/tscd/7-1-3') }}>Mở Tính khấu hao</button>
              )}
            </div>
          </div>
        </div>
      )}

      {hopXoaDuoc && tsGoc && (
        <ThongBao loai="xoa" nhan="Xoá thẻ tài sản" tieuDe={`Xoá thẻ ${tsGoc.ma}?`}
          moTa={tsGoc.hoaDon
            ? `Xoá thẻ thì phiếu ghi tăng mất theo. Hoá đơn mua ${tsGoc.hoaDon.split('·')[0].trim()} giữ nguyên.`
            : 'Xoá thẻ thì phiếu ghi tăng mất theo.'}
          duKien={[
            { nhan: 'Tên tài sản', gt: tsGoc.ten },
            { nhan: 'Số phiếu', gt: soTangHien },
            { nhan: 'Nguyên giá', gt: money(tsGoc.nguyenGia) },
          ]}
          nut={{ ten: 'Xoá thẻ', onClick: xacNhanXoa }}
          onDong={() => setHopXoaDuoc(false)} />
      )}

      {hoiDong && (
        <ThongBao loai="canhBao" hinh="luu" nhan="Chưa lưu" tieuDe="Bỏ thay đổi?" moTa="Đóng bây giờ thì mất các thay đổi trên thẻ."
          nutThem={{ ten: 'Bỏ thay đổi', do: true, onClick: () => { setHoiDong(false); onDong() } }}
          nutPhu="Ở lại sửa"
          nut={{ ten: 'Lưu rồi đóng', onClick: () => { setHoiDong(false); luu(false, true) } }}
          onDong={() => setHoiDong(false)} />
      )}

      {hopIn && tsGoc && (
        <div className="overlay ct-modal-bg tscd-in-overlay" role="dialog" aria-modal="true" aria-label="Xem trước in Thẻ tài sản cố định"
          style={{ paddingTop: '4vh' }} onMouseDown={e => { if (e.target === e.currentTarget) setHopIn(false) }}>
          <div className="ct-modal ct-modal-rong" style={{ width: 'min(820px, calc(100vw - 32px))', maxHeight: '92vh' }}>
            <div className="ct-modal-h">
              <h3>Xem trước in Thẻ tài sản cố định</h3>
              <button type="button" className="icon-btn sm" aria-label="Đóng" onClick={() => setHopIn(false)}><Icon n="x" className="ic sm" /></button>
            </div>
            <div className="ct-modal-b tscd-a4-wrap">
              <div className="tscd-a4-sheet">
                <div className="tscd-a4-head">
                  <div className="tscd-a4-unit">
                    <b>{donVi.ten}</b>
                    <small>Chi nhánh: {tenCh(form.ch)}</small>
                  </div>
                  <div className="tscd-a4-form-no">
                    <b>Mẫu số S23-DN</b>
                    <span>{s.cheDo === 'TT99' ? 'Thông tư 99/2025/TT-BTC' : 'Thông tư 133/2016/TT-BTC'}</span>
                  </div>
                </div>
                <div className="tscd-a4-title">
                  <h2>THẺ TÀI SẢN CỐ ĐỊNH</h2>
                  <small>Số thẻ: {form.ma}</small>
                </div>
                <div className="tscd-a4-meta-grid">
                  <div className="tscd-a4-meta-item"><span>Mã tài sản:</span><b>{form.ma}</b></div>
                  <div className="tscd-a4-meta-item"><span>Tên tài sản:</span><b>{form.ten}</b></div>
                  <div className="tscd-a4-meta-item"><span>Loại TSCĐ:</span><b>{tenLoaiIn ? `${form.loai} - ${tenLoaiIn}` : (form.loai || '—')}</b></div>
                  <div className="tscd-a4-meta-item"><span>Số hiệu:</span><b>{form.soHieu || '—'}</b></div>
                  <div className="tscd-a4-meta-item"><span>Nước SX:</span><b>{form.nuocSx || '—'}</b></div>
                  <div className="tscd-a4-meta-item"><span>Năm SX:</span><b>{form.namSx || '—'}</b></div>
                  <div className="tscd-a4-meta-item"><span>Ngày dùng:</span><b>{form.ngayKh}</b></div>
                  <div className="tscd-a4-meta-item"><span>Nguyên giá:</span><b className="num">{money(daySo.nguyenGia)} đ</b></div>
                </div>
                <div className="tscd-a4-sub">Giá trị hao mòn và khấu hao theo năm</div>
                <table className="tscd-a4-tbl">
                  <thead>
                    <tr><th className="c" style={{ width: 90 }}>Năm</th><th className="num">Khấu hao trong năm</th><th className="num">Hao mòn luỹ kế</th><th className="num">Còn lại</th></tr>
                  </thead>
                  <tbody>
                    {inTheoNam.length === 0 ? (
                      <tr><td colSpan={4} className="c dim">Chưa có dữ liệu khấu hao đã tính.</td></tr>
                    ) : inTheoNam.map(r => (
                      <tr key={r.nam}><td className="c">{r.nam}</td><td className="num">{money(r.kh)}</td><td className="num">{money(r.hmlk)}</td><td className="num">{money(r.conLai)}</td></tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td className="c">Cộng</td>
                      <td className="num">{money(inTheoNam.reduce((a, r) => a + r.kh, 0))}</td>
                      <td className="num">{money(daySo.haoMon)}</td>
                      <td className="num">{money(daySo.conLai)}</td>
                    </tr>
                  </tfoot>
                </table>
                <div className="tscd-a4-sign">
                  <div><b>Người lập</b><small>(Ký, họ tên)</small></div>
                  <div><b>Kế toán trưởng</b><small>(Ký, họ tên)</small></div>
                  <div><b>Giám đốc</b><small>(Ký, họ tên)</small></div>
                </div>
              </div>
            </div>
            <div className="ct-modal-f">
              <button type="button" className="xp-btn-outline" onClick={() => setHopIn(false)}>Đóng</button>
              <button type="button" className="xp-btn-outline" onClick={() => { window.print(); toast('Chọn máy in "Lưu dưới dạng PDF" để lưu file') }}>
                <Icon n="download" className="ic sm" />Xuất PDF
              </button>
              <button type="button" className="xp-btn-in" onClick={() => window.print()}>
                <Icon n="printer" className="ic sm" />In
              </button>
            </div>
          </div>
        </div>
      )}

      {hopBd && tsGoc && <HopBienDong kieu={hopBd} ts={tsGoc} onDong={() => setHopBd(null)} />}
      {hopHuy && tsGoc && <HopHuyBienDong ts={tsGoc} onDong={() => setHopHuy(false)} />}
      {hopPhieuSo && <HopPhieuTs so={hopPhieuSo} onDong={() => setHopPhieuSo(null)} />}
    </div>,
    document.body,
  )
}
