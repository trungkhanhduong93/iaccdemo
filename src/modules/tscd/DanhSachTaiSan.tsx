import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Col, Row, ScreenProps } from '../types'
import { useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { mucThang, ngayHetKh, tinhTrang, type KyTs } from '../../data/tai-san'
import { LY_DO_KH, soDaTinh, thangTinhMoiNhat, thieuThongTin, tinhTrangThe, useTaiSan } from './kho-ts'
import { dsLoaiTs, loaiTheoMa, tkCuaThe } from './loai-ts'
import { HopNhapExcel, type BoHamNhap } from '../../ui/generic/HopNhapExcel'
import { useLaMobile } from '../../ui/mobile/useLaMobile'
import { ghiNhapThe, kiemFileThe, taiDuLieuThe, taiFileLoiThe, taiMauThe, xuatDanhSachThe } from './excel-the'
import { TheTaiSan } from './TheTaiSan'
import { Table, useDoRongCot } from '../../ui/Table'
import { dangLoc, dsGiaTri, khopLoc, type GiaTriLoc, type KieuLoc, type LocCot } from '../../ui/LocCot'
import { ChipTrangThai, NutTuyChinhCot, ONhanVien, useCotDs, type Chip } from '../../ui/LocNangCao'
import { NutExcel } from '../../ui/CongCuDs'
import { Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { IconFigmaFunnel, IconFigmaPrinter, IconFigmaSearch } from '../../ui/IconFigma'
import { CO_TRANG_DM, PhanTrang } from '../../ui/PhanTrang'
import { docNgay } from '../../ui/ChonNgay'
import { fold } from '../../ui/format'
import '../../styles/tscd.css'

type Viec = 'dg' | 'dc' | 'ngung' | 'tl'

const NHAN_VIEC: Record<Viec, string> = {
  dg: 'đánh giá lại',
  dc: 'điều chuyển',
  ngung: 'ngừng khấu hao',
  tl: 'thanh lý',
}

const TRANG_THAI_DS = ['Đang dùng', 'Ngừng khấu hao', 'Khấu hao hết', 'Đã thanh lý', 'Thiếu thông tin'] as const
const COT_CO_DINH = new Set(['stt', 'ma', 'ten'])
const COT_SO = new Set(['nguyenGia', 'mucThang', 'hmlk', 'conLai', 'khNam', 'soThang', 'soThangCon'])
const COT_NGAY = new Set(['ngayKh', 'ngayKt'])
const COT_CHON = new Set(['cuaHang', 'loaiTen', 'tinhTrang', 'phuongPhap', 'tkNg', 'tkHm', 'tkCp'])
const KHOA_DO_RONG = 'tscd-ds'

interface BoLocDs {
  q: string
  ch: string
  loai: string
  tt: string
}

const BO_LOC_MAC_DINH: BoLocDs = { q: '', ch: '', loai: '', tt: '' }

// Giữ trạng thái lọc và vị trí cuộn khi mở thẻ tài sản rồi đóng quay lại danh sách
const boNhoDs = {
  nhap: { ...BO_LOC_MAC_DINH } as BoLocDs,
  ap: { ...BO_LOC_MAC_DINH } as BoLocDs,
  locCot: {} as Record<string, GiaTriLoc>,
  hienLocCot: true,
  trang: 1,
  coTrang: 50,
  scrollTop: 0,
  scrollLeft: 0,
}

function cuoiThangStr(k: KyTs): string {
  if (!k.nam || !k.thang) return ''
  const d = new Date(k.nam, k.thang, 0).getDate()
  return `${String(d).padStart(2, '0')}/${String(k.thang).padStart(2, '0')}/${k.nam}`
}

function ngaySoDmy(s: string): number {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim())
  return m ? Number(m[3]) * 10000 + Number(m[2]) * 100 + Number(m[1]) : 0
}

function chonViec(v: string | null): Viec | undefined {
  return v === 'dg' || v === 'dc' || v === 'ngung' || v === 'tl' ? v : undefined
}

function kieuCot(k: string): KieuLoc {
  if (COT_SO.has(k)) return 'so'
  if (COT_NGAY.has(k)) return 'ngay'
  if (COT_CHON.has(k)) return 'chon'
  return 'chu'
}

function lopChip(tt: string): string {
  if (tt === 'Đang dùng') return 'ok'
  if (tt === 'Thiếu thông tin' || tt === 'Ngừng khấu hao') return 'warn'
  if (tt === 'Đã thanh lý') return 'err'
  return ''
}

function oThieu() {
  return <span className="tscd-thieu">Thiếu</span>
}

export function DanhSachTaiSan({ sc: _sc, mod: _mod }: ScreenProps) {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { s, toast } = useSession()
  const laMobile = useLaMobile()
  const { taiSan, bienDong } = useTaiSan()
  const [moNhapExcel, setMoNhapExcel] = useState(false)

  const hop = chonViec(sp.get('hop'))
  const viec = chonViec(sp.get('viec'))
  const laMoi = id === 'moi'
  const coThe = Boolean(id && !laMoi && taiSan.some(t => t.ma === id))
  const maLa = Boolean(id && !laMoi && !coThe)

  const daBaoMaLa = useRef('')   // toast đổi sau mỗi lần vẽ, chỉ báo một lần cho mỗi mã
  useEffect(() => {
    if (!maLa || !id) { daBaoMaLa.current = ''; return }
    if (daBaoMaLa.current === id) return
    daBaoMaLa.current = id
    toast(`Không tìm thấy tài sản ${id}.`)
    nav('/app/tscd/7-1-1', { replace: true })
  }, [maLa, id, toast, nav])

  const [nhap, setNhap] = useState<BoLocDs>(() => boNhoDs.nhap)
  const [ap, setAp] = useState<BoLocDs>(() => boNhoDs.ap)
  const [locCot, setLocCot] = useState<Record<string, GiaTriLoc>>(() => boNhoDs.locCot)
  const [hienLocCot, setHienLocCot] = useState(() => boNhoDs.hienLocCot)
  const [trang, setTrang] = useState(() => boNhoDs.trang)
  const [coTrang, setCoTrang] = useState(() => boNhoDs.coTrang)
  const bangBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => { boNhoDs.nhap = nhap }, [nhap])
  useEffect(() => { boNhoDs.ap = ap }, [ap])
  useEffect(() => { boNhoDs.locCot = locCot }, [locCot])
  useEffect(() => { boNhoDs.hienLocCot = hienLocCot }, [hienLocCot])
  useEffect(() => { boNhoDs.trang = trang }, [trang])
  useEffect(() => { boNhoDs.coTrang = coTrang }, [coTrang])

  const luuCuon = useCallback(() => {
    const wrap = bangBoxRef.current?.querySelector<HTMLElement>('.tbl-wrap')
    if (!wrap) return
    boNhoDs.scrollTop = wrap.scrollTop
    boNhoDs.scrollLeft = wrap.scrollLeft
  }, [])

  const moThe = useCallback((ma: string) => {
    luuCuon()
    nav(viec ? `/app/tscd/7-1-1/${ma}?hop=${viec}` : `/app/tscd/7-1-1/${ma}`)
  }, [luuCuon, nav, viec])

  const dsLoai = useMemo(() => dsLoaiTs(s.cheDo), [s.cheDo])
  const kyMoiNhat = thangTinhMoiNhat()
  const mocKy = cuoiThangStr(kyMoiNhat)

  const tatCaDong = useMemo(() => {
    return taiSan.map((ts): Row => {
      const thieu = thieuThongTin(ts)
      const thieuSet = new Set(thieu)
      const tt = tinhTrangThe(ts)
      const bdTs = bienDong.filter(b => b.ma === ts.ma)
      const chHienTai = tinhTrang(ts, bdTs, '31/12/2099').ch
      const tenCh = CUA_HANG.find(c => c.id === chHienTai)?.ngan ?? chHienTai
      const tenLoai = thieuSet.has('Loại TSCĐ') ? 'Thiếu' : (loaiTheoMa(ts.loai, s.cheDo)?.ten ?? ts.loai)
      const tk = tkCuaThe(ts, s.cheDo)
      const so = soDaTinh(ts)

      let mocNgay = mocKy || ts.ngayKh
      for (const b of bdTs) {
        if (ngaySoDmy(b.ngay) > ngaySoDmy(mocNgay)) mocNgay = b.ngay
      }
      if (ngaySoDmy(ts.ngayKh) > ngaySoDmy(mocNgay)) mocNgay = ts.ngayKh

      const muc = ts.soThang > 0 ? mucThang(ts, bdTs, mocNgay).muc : null
      const ngayKt = thieu.length > 0 ? '' : ngayHetKh(ts, bdTs)
      const lyDo = thieuSet.has('Lý do nghiệp vụ') ? 'Thiếu' : (ts.lyDo !== undefined ? ts.lyDo : LY_DO_KH)

      return {
        id: ts.ma,
        ma: ts.ma,
        ten: ts.ten,
        chId: chHienTai,
        cuaHang: tenCh,
        soHieu: ts.soHieu ?? '',
        loaiMa: ts.loai,
        loaiTen: tenLoai,
        ngayKh: ts.ngayKh,
        nguyenGia: so.nguyenGia,
        mucThang: muc,
        hmlk: so.haoMon,
        conLai: so.conLai,
        khNam: so.khNam,
        soThang: thieuSet.has('Số tháng KH') ? 'Thiếu' : ts.soThang,
        soThangCon: thieu.length > 0 ? '' : so.soThangCon,
        tinhTrang: tt,
        nguoiDung: ts.nguoiDung ?? '',
        phuongPhap: 'Đường thẳng',
        tkNg: thieuSet.has('TK nguyên giá') ? 'Thiếu' : tk.ng,
        tkHm: thieuSet.has('TK hao mòn') ? 'Thiếu' : tk.hm,
        tkCp: thieuSet.has('TK chi phí') ? 'Thiếu' : tk.cp,
        lyDo,
        ngayKt,
        _thieu: thieu,
      }
    })
  }, [taiSan, bienDong, s.cheDo, mocKy])

  // Khi đang chọn thẻ cho nghiệp vụ (?viec=...), ẩn thẻ đã thanh lý và thẻ thiếu thông tin
  const baseRows = useMemo(() => {
    if (!viec) return tatCaDong
    return tatCaDong.filter(r => r.tinhTrang !== 'Đã thanh lý' && r.tinhTrang !== 'Thiếu thông tin')
  }, [tatCaDong, viec])

  const chips: Chip[] = useMemo(() => {
    const dem = new Map<string, number>()
    for (const r of baseRows) {
      const tt = String(r.tinhTrang ?? '')
      dem.set(tt, (dem.get(tt) ?? 0) + 1)
    }
    const mau: Record<string, string> = {
      'Đang dùng': 'var(--green)',
      'Ngừng khấu hao': 'var(--amber)',
      'Khấu hao hết': 'var(--muted)',
      'Đã thanh lý': 'var(--red)',
      'Thiếu thông tin': 'var(--orange)',
    }
    return [
      { k: 'tat-ca', ten: 'Tất cả', mau: 'transparent', so: baseRows.length },
      ...TRANG_THAI_DS
        .map(t => ({ k: t, ten: t, mau: mau[t], so: dem.get(t) ?? 0 }))
        .filter(c => c.so > 0),
    ]
  }, [baseRows])

  const rowsLoc = useMemo(() => {
    const qFold = fold(ap.q.trim())
    return baseRows.filter(r => {
      if (qFold && !fold(`${r.ma} ${r.ten} ${r.soHieu}`).includes(qFold)) return false
      if (ap.ch && r.chId !== ap.ch) return false
      if (ap.loai && r.loaiMa !== ap.loai) return false
      if (ap.tt && r.tinhTrang !== ap.tt) return false
      for (const [k, g] of Object.entries(locCot)) {
        if (!dangLoc(g)) continue
        const kieu = kieuCot(k)
        const vRaw = r[k]
        const chu = String(vRaw ?? '')
        const num = typeof vRaw === 'number' ? vRaw : undefined
        const ngay = kieu === 'ngay' ? docNgay(chu) : undefined
        if (!khopLoc(kieu, g, chu, num, ngay)) return false
      }
      return true
    })
  }, [baseRows, ap, locCot])

  const colsGoc: Col[] = useMemo(() => [
    { k: 'stt', t: '#', w: 44, wCung: true, c: true, dinh: 'trai' },
    {
      k: 'ma', t: 'Mã thẻ', w: 90, dinh: 'trai', cls: 'code',
      r: r => (
        <button
          type="button"
          className="ds-link-so"
          title={String(r.ma ?? '')}
          onClick={e => { e.stopPropagation(); moThe(String(r.ma)) }}
        >
          {String(r.ma ?? '')}
        </button>
      ),
    },
    { k: 'ten', t: 'Tên tài sản', w: 230, dinh: 'trai' },
    { k: 'cuaHang', t: 'Cửa hàng', w: 110 },
    { k: 'soHieu', t: 'Số hiệu', w: 100 },
    {
      k: 'loaiTen', t: 'Loại TSCĐ', w: 150,
      r: r => (r._thieu as string[]).includes('Loại TSCĐ') ? oThieu() : String(r.loaiTen ?? ''),
    },
    { k: 'ngayKh', t: 'Ngày tính KH', w: 120 },
    { k: 'nguyenGia', t: 'Nguyên giá', w: 125, num: true },
    { k: 'mucThang', t: 'Mức KH tháng', w: 120, num: true },
    { k: 'hmlk', t: 'Hao mòn luỹ kế', w: 130, num: true },
    { k: 'conLai', t: 'Giá trị còn lại', w: 130, num: true },
    { k: 'khNam', t: 'KH năm nay', w: 120, num: true },
    {
      k: 'soThang', t: 'Số tháng KH', w: 95, num: true,
      r: r => (r._thieu as string[]).includes('Số tháng KH') ? oThieu() : String(r.soThang ?? ''),
    },
    {
      k: 'soThangCon', t: 'Số tháng còn lại', w: 115, num: true,
      r: r => r.soThangCon === '' || r.soThangCon === undefined ? '' : String(r.soThangCon),
    },
    {
      k: 'tinhTrang', t: 'Tình trạng', w: 135,
      r: r => {
        const tt = String(r.tinhTrang ?? '')
        return <span className={`chip ${lopChip(tt)}`.trim()}>{tt}</span>
      },
    },
    { k: 'nguoiDung', t: 'Người dùng', w: 150 },
    { k: 'phuongPhap', t: 'Phương pháp KH', w: 120 },
    {
      k: 'tkNg', t: 'TK nguyên giá', w: 105, c: true,
      r: r => (r._thieu as string[]).includes('TK nguyên giá') ? oThieu() : String(r.tkNg ?? ''),
    },
    {
      k: 'tkHm', t: 'TK hao mòn', w: 95, c: true,
      r: r => (r._thieu as string[]).includes('TK hao mòn') ? oThieu() : String(r.tkHm ?? ''),
    },
    {
      k: 'tkCp', t: 'TK chi phí', w: 95, c: true,
      r: r => (r._thieu as string[]).includes('TK chi phí') ? oThieu() : String(r.tkCp ?? ''),
    },
    {
      k: 'lyDo', t: 'Lý do nghiệp vụ', w: 210,
      r: r => (r._thieu as string[]).includes('Lý do nghiệp vụ') ? oThieu() : String(r.lyDo ?? ''),
    },
    { k: 'ngayKt', t: 'Ngày kết thúc KH', w: 125 },
  ], [moThe])

  const cot = useCotDs('/tscd/7-1-1', colsGoc, COT_CO_DINH)
  const doRong = useDoRongCot(KHOA_DO_RONG)
  const [doRongReset, setDoRongReset] = useState(0)

  const datDoRongTuDong = useCallback(() => {
    try { localStorage.removeItem(`iacc-cot-rong-ct:${KHOA_DO_RONG}`) } catch { /* bỏ qua nếu khoá localStorage */ }
    for (const k of Object.keys(doRong.gt)) doRong.dat(k, 0)
    cot.datDoRongTuDong()
    setDoRongReset(n => n + 1)
  }, [doRong, cot])

  const trangHt = Math.min(trang, Math.max(1, Math.ceil(rowsLoc.length / coTrang)))
  const rowsTrang = useMemo(
    () => rowsLoc.slice((trangHt - 1) * coTrang, trangHt * coTrang).map((r, i) => ({ ...r, stt: (trangHt - 1) * coTrang + i + 1 })),
    [rowsLoc, trangHt, coTrang],
  )

  const dongCong: Row = useMemo(() => ({
    stt: String(rowsLoc.length),
    nguyenGia: rowsLoc.reduce((a, r) => a + (Number(r.nguyenGia) || 0), 0),
    mucThang: rowsLoc.reduce((a, r) => a + (Number(r.mucThang) || 0), 0),
    hmlk: rowsLoc.reduce((a, r) => a + (Number(r.hmlk) || 0), 0),
    conLai: rowsLoc.reduce((a, r) => a + (Number(r.conLai) || 0), 0),
    khNam: rowsLoc.reduce((a, r) => a + (Number(r.khNam) || 0), 0),
  }), [rowsLoc])

  const locConfig: LocCot = useMemo(() => ({
    gt: locCot,
    dat: (k, g) => { setLocCot(x => ({ ...x, [k]: g })); setTrang(1) },
    bo: new Set(['stt']),
    kieu: c => kieuCot(c.k),
    layLuaChon: k => dsGiaTri(baseRows, r => String(r[k] ?? '')),
  }), [locCot, baseRows])

  useLayoutEffect(() => {
    if (laMoi || coThe) return
    const wrap = bangBoxRef.current?.querySelector<HTMLElement>('.tbl-wrap')
    if (!wrap) return
    wrap.scrollTop = boNhoDs.scrollTop
    wrap.scrollLeft = boNhoDs.scrollLeft
    const onScroll = () => {
      boNhoDs.scrollTop = wrap.scrollTop
      boNhoDs.scrollLeft = wrap.scrollLeft
    }
    wrap.addEventListener('scroll', onScroll, { passive: true })
    return () => wrap.removeEventListener('scroll', onScroll)
  }, [laMoi, coThe, rowsTrang.length, doRongReset])

  const apDungLoc = () => {
    setAp(nhap)
    setTrang(1)
  }

  const doiVaAp = (truong: keyof BoLocDs, gt: string) => {
    setNhap(x => ({ ...x, [truong]: gt }))
    setAp(x => ({ ...x, [truong]: gt }))
    setTrang(1)
  }

  const xoaBoLoc = () => {
    setNhap({ ...BO_LOC_MAC_DINH })
    setAp({ ...BO_LOC_MAC_DINH })
    setLocCot({})
    setTrang(1)
  }

  const boHamNhap: BoHamNhap = useMemo(() => ({
    tieuDe: 'Nhập thẻ TSCĐ từ Excel',
    tenNgan: 'Thẻ TSCĐ',
    tenThuong: 'thẻ TSCĐ',
    taiMau: () => taiMauThe(s),
    taiDuLieu: () => taiDuLieuThe(s),
    kiemFile: f => kiemFileThe(f, s),
    ghi: (kq, bao) => ghiNhapThe(kq, s, bao),
    taiLoi: kq => taiFileLoiThe(s, kq),
    thongBaoXong: k => `Đã nhập ${k.moi.length} thẻ TSCĐ.`,
  }), [s])

  if (laMoi) return <TheTaiSan hop={hop} onDong={() => nav('/app/tscd/7-1-1')} />
  if (coThe && id) return <TheTaiSan ma={id} hop={hop} onDong={() => nav('/app/tscd/7-1-1')} />

  return (
    <div className="page page-voucher page-dm">
      <h1 className="sr-only">Quản lý TSCĐ</h1>
      <div className="dm-khung">
        <section className="card dm-bang">
          <div className="voucher-top tscd-ds-top">
            <div className="ds-toolbar-figma">
              <button
                type="button"
                className={`ds-btn-pheu-figma${hienLocCot ? ' on' : ''}`}
                title="Bộ lọc cột"
                aria-label="Bộ lọc cột"
                aria-pressed={hienLocCot}
                onClick={() => setHienLocCot(v => !v)}
              >
                <IconFigmaFunnel />
              </button>
              <div className="ds-tim-figma">
                <IconFigmaSearch size={16} />
                <input
                  value={nhap.q}
                  placeholder="Tìm theo mã, tên, số hiệu"
                  title="Tìm theo mã, tên, số hiệu"
                  aria-label="Tìm kiếm"
                  onChange={e => doiVaAp('q', e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') apDungLoc() }}
                />
              </div>
              <ONhanVien nhan="Cửa hàng">
                <Select
                  className="ds-o-sel"
                  value={nhap.ch}
                  aria-label="Cửa hàng"
                  onChange={e => doiVaAp('ch', e.target.value)}
                  ds={[{ v: '', t: 'Tất cả' }, ...CUA_HANG.map(c => ({ v: c.id, t: c.ten }))]}
                />
              </ONhanVien>
              <ONhanVien nhan="Loại">
                <Select
                  className="ds-o-sel"
                  value={nhap.loai}
                  aria-label="Loại"
                  onChange={e => doiVaAp('loai', e.target.value)}
                  ds={[{ v: '', t: 'Tất cả' }, ...dsLoai.map(l => ({ v: l.ma, t: l.ten }))]}
                />
              </ONhanVien>
              <ONhanVien nhan="Tình trạng">
                <Select
                  className="ds-o-sel"
                  value={nhap.tt}
                  aria-label="Tình trạng"
                  onChange={e => doiVaAp('tt', e.target.value)}
                  ds={[{ v: '', t: 'Tất cả' }, ...TRANG_THAI_DS.map(t => ({ v: t, t }))]}
                />
              </ONhanVien>
              <button type="button" className="btn pri ds-nut-loc" onClick={apDungLoc}>Lọc</button>
              <div className="ds-toolbar-phai">
                <button type="button" className="btn ds-nut-tinh-kh" onClick={() => nav('/app/tscd/7-1-3')}>
                  <svg className="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <path d="M8 6h8M8 10h2M12 10h2M16 10h0M8 14h2M12 14h2M16 14h0M8 18h2M12 18h2M16 18h0" />
                  </svg>
                  <span>Tính khấu hao</span>
                </button>
                <Link className="btn pri" to="/app/tscd/7-1-1/moi">
                  <Icon n="plus" className="ic sm" />
                  <span>Thêm mới</span>
                </Link>
              </div>
            </div>

            <div className="ds-hang-trang-thai">
              <div className="ds-thanh-h2-trai">
                <ChipTrangThai
                  ds={chips}
                  chon={ap.tt || 'tat-ca'}
                  onChon={k => doiVaAp('tt', k === 'tat-ca' ? '' : k)}
                />
              </div>
              <div className="ds-toolbar-phai ds-cong-cu-h2">
                <span className="muted tscd-so-dong">{rowsLoc.length}/{baseRows.length} dòng</span>
                <NutExcel
                  onNhap={laMobile ? undefined : () => setMoNhapExcel(true)}
                  onXuat={() => void xuatDanhSachThe(cot.colsHien, rowsLoc, dongCong)}
                />
                <button
                  type="button"
                  className="nut-vuong"
                  title="In"
                  aria-label="In"
                  onClick={() => window.print()}
                >
                  <IconFigmaPrinter />
                </button>
                <NutTuyChinhCot
                  cols={cot.colsDu}
                  an={cot.an}
                  coDinh={COT_CO_DINH}
                  macDinh={cot.macDinh}
                  dongBang={cot.dongBang}
                  onLuu={(thuTuMoi, anMoi, dongBangMoi, veMacDinh) => {
                    cot.luu(thuTuMoi, anMoi, dongBangMoi, veMacDinh)
                    if (veMacDinh) datDoRongTuDong()
                  }}
                  onDoRongTuDong={datDoRongTuDong}
                />
              </div>
            </div>
          </div>

          {viec && (
            <div className="tscd-viec-bar">
              <span>{`Chọn thẻ cần ${NHAN_VIEC[viec]}.`}</span>
              <button type="button" className="btn sm" onClick={() => nav('/app/tscd/7-1-1', { replace: true })}>
                Bỏ chọn
              </button>
            </div>
          )}

          {rowsLoc.length > 0 ? (
            <>
              <div className="tscd-ds-bang" ref={bangBoxRef}>
                <Table
                  key={doRongReset}
                  cols={cot.colsHien}
                  rows={rowsTrang}
                  sum={dongCong}
                  onRow={r => moThe(String(r.ma))}
                  loc={hienLocCot ? locConfig : undefined}
                  doRong={doRong}
                  motDong
                  keDoc
                />
              </div>
              <PhanTrang
                tong={rowsLoc.length}
                trang={trangHt}
                coTrang={coTrang}
                dsCoTrang={CO_TRANG_DM}
                onTrang={setTrang}
                onCoTrang={ct => { setCoTrang(ct); setTrang(1) }}
              />
            </>
          ) : baseRows.length === 0 ? (
            <div className="tscd-rong-box">
              <div>Chưa có thẻ tài sản nào.</div>
              <Link className="btn pri" to="/app/tscd/7-1-1/moi">
                <Icon n="plus" className="ic sm" />
                <span>Thêm mới</span>
              </Link>
            </div>
          ) : (
            <div className="tscd-rong-box">
              <div>Không có thẻ khớp bộ lọc.</div>
              <button type="button" className="btn" onClick={xoaBoLoc}>Xoá bộ lọc</button>
            </div>
          )}
        </section>
      </div>
      {moNhapExcel && !laMobile && (
        <HopNhapExcel boHam={boHamNhap} onDong={() => setMoNhapExcel(false)} />
      )}
    </div>
  )
}
