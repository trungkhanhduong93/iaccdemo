import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Col, Row, ScreenProps } from '../types'
import { useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import type { BienDong, TaiSan } from '../../data/tai-san'
import { dsPhieuTs, useTaiSan } from './kho-ts'
import { HopPhieuTs } from './HopPhieuTs'
import { Table, useDoRongCot } from '../../ui/Table'
import { dangLoc, dsGiaTri, khopLoc, type GiaTriLoc, type KieuLoc, type LocCot } from '../../ui/LocCot'
import { ChipTrangThai, NutTuyChinhCot, ONhanVien, useCotDs, type Chip } from '../../ui/LocNangCao'
import { ONgay, docNgay } from '../../ui/ChonNgay'
import { IconFigmaFunnel, IconFigmaPrinter, IconFigmaSearch } from '../../ui/IconFigma'
import { Select } from '../../ui/Dropdown'
import { CO_TRANG_DM, PhanTrang } from '../../ui/PhanTrang'
import { fold } from '../../ui/format'
import '../../styles/tscd.css'

type LoaiPhieuTs = 'tang' | 'dg' | 'dc' | 'ngung' | 'tl'

interface InPhieu {
  chCu?: string
  chMoi?: string
  lyDo?: string
}

interface BoLocTg {
  q: string
  ch: string
  loai: string
  tu: string
  den: string
}

const LOAI_PHIEU: { k: LoaiPhieuTs; ten: string; mau: string; cls: string }[] = [
  { k: 'tang', ten: 'Ghi tăng', mau: 'var(--green)', cls: 'ok' },
  { k: 'dg', ten: 'Đánh giá lại', mau: 'var(--blue)', cls: 'info' },
  { k: 'dc', ten: 'Điều chuyển', mau: 'var(--teal, #0f766e)', cls: 'dc' },
  { k: 'ngung', ten: 'Ngừng khấu hao', mau: 'var(--amber)', cls: 'warn' },
  { k: 'tl', ten: 'Thanh lý', mau: 'var(--red)', cls: 'err' },
]

const NHAN_LOAI = new Map(LOAI_PHIEU.map(l => [l.k, l]))
const COT_CO_DINH = new Set(['stt', 'ngay', 'so'])
const KHOA_DO_RONG = 'tscd-tg'
const BO_LOC_MAC_DINH: BoLocTg = { q: '', ch: '', loai: '', tu: '', den: '' }

// Giữ bộ lọc và vị trí cuộn khi chuyển qua lại giữa phiếu và thẻ tài sản
const boNhoTg = {
  nhap: { ...BO_LOC_MAC_DINH } as BoLocTg,
  ap: { ...BO_LOC_MAC_DINH } as BoLocTg,
  locCot: {} as Record<string, GiaTriLoc>,
  hienLocCot: true,
  trang: 1,
  coTrang: 50,
  scrollTop: 0,
  scrollLeft: 0,
}

function ngaySoDmy(s: string): number {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim())
  return m ? Number(m[3]) * 10000 + Number(m[2]) * 100 + Number(m[1]) : 0
}

function timCh(val?: string) {
  if (!val) return undefined
  return CUA_HANG.find(c => c.id === val || c.ten === val || c.ngan === val)
}

function kieuCot(k: string): KieuLoc {
  if (k === 'giaTri') return 'so'
  if (k === 'ngay') return 'ngay'
  if (k === 'nghiepVu' || k === 'cuaHang') return 'chon'
  return 'chu'
}

export function TangGiam({ sc: _sc, mod: _mod }: ScreenProps) {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { toast } = useSession()
  const { taiSan, ban } = useTaiSan()

  const laMoi = id === 'moi'

  const toastRef = useRef(toast)
  toastRef.current = toast
  const navRef = useRef(nav)
  navRef.current = nav
  const daBaoId = useRef('')

  useEffect(() => {
    if (!laMoi) return
    const loai = sp.get('loai')
    if (loai === 'tang') {
      navRef.current('/app/tscd/7-1-1/moi', { replace: true })
    } else if (loai === 'dg' || loai === 'dc' || loai === 'ngung' || loai === 'tl') {
      navRef.current(`/app/tscd/7-1-1?viec=${loai}`, { replace: true })
    } else {
      navRef.current('/app/tscd/7-1-1', { replace: true })
    }
  }, [laMoi, sp])

  const phieus = useMemo(() => dsPhieuTs(), [ban])
  const phieuChon = useMemo(
    () => (id && !laMoi ? phieus.find(r => r.id === id || r.so === id) : undefined),
    [id, laMoi, phieus],
  )
  const phieuLa = Boolean(id && !laMoi && !phieuChon)

  useEffect(() => {
    if (!phieuLa || !id) { daBaoId.current = ''; return }
    if (daBaoId.current === id) return
    daBaoId.current = id
    toastRef.current(`Không tìm thấy phiếu ${id}.`)
    navRef.current('/app/tscd/7-1-2', { replace: true })
  }, [phieuLa, id])

  const [nhap, setNhap] = useState<BoLocTg>(() => boNhoTg.nhap)
  const [ap, setAp] = useState<BoLocTg>(() => boNhoTg.ap)
  const [locCot, setLocCot] = useState<Record<string, GiaTriLoc>>(() => boNhoTg.locCot)
  const [hienLocCot, setHienLocCot] = useState(() => boNhoTg.hienLocCot)
  const [trang, setTrang] = useState(() => boNhoTg.trang)
  const [coTrang, setCoTrang] = useState(() => boNhoTg.coTrang)
  const bangBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => { boNhoTg.nhap = nhap }, [nhap])
  useEffect(() => { boNhoTg.ap = ap }, [ap])
  useEffect(() => { boNhoTg.locCot = locCot }, [locCot])
  useEffect(() => { boNhoTg.hienLocCot = hienLocCot }, [hienLocCot])
  useEffect(() => { boNhoTg.trang = trang }, [trang])
  useEffect(() => { boNhoTg.coTrang = coTrang }, [coTrang])

  const luuCuon = useCallback(() => {
    const wrap = bangBoxRef.current?.querySelector<HTMLElement>('.tbl-wrap')
    if (!wrap) return
    boNhoTg.scrollTop = wrap.scrollTop
    boNhoTg.scrollLeft = wrap.scrollLeft
  }, [])

  const moPhieu = useCallback((pid: string) => {
    luuCuon()
    nav(`/app/tscd/7-1-2/${encodeURIComponent(pid)}`)
  }, [luuCuon, nav])

  const moThe = useCallback((ma: string) => {
    luuCuon()
    nav(`/app/tscd/7-1-1/${encodeURIComponent(ma)}`)
  }, [luuCuon, nav])

  const baseRows = useMemo(() => {
    const tsMap = new Map(taiSan.map(t => [t.ma, t]))
    const ds = phieus.map((r): Row => {
      const bd = r._bd as BienDong | undefined
      const loai = String(r.loai ?? (r._ts ? 'tang' : bd?.kieu ?? 'tang')) as LoaiPhieuTs
      const maTs = (r._ts as TaiSan | undefined)?.ma ?? bd?.ma ?? ''
      const ts = (maTs ? tsMap.get(maTs) : undefined) ?? (r._ts as TaiSan | undefined)
      const inData = r._in as InPhieu | undefined

      const chCu = timCh(inData?.chCu) ?? timCh(String(r.cn ?? '')) ?? (loai === 'tang' && ts ? timCh(ts.ch) : undefined)
      const chMoi = loai === 'dc'
        ? (timCh(bd?.kieu === 'dc' ? bd.chMoi : undefined) ?? timCh(inData?.chMoi))
        : undefined
      const tenCu = chCu?.ngan ?? String(r.cn ?? '')
      const cuaHang = loai === 'dc' ? `${tenCu} → ${chMoi?.ngan ?? ''}` : tenCu
      const chIds = [chCu?.id, chMoi?.id].filter((x): x is string => Boolean(x))

      const meta = NHAN_LOAI.get(loai)
      return {
        id: String(r.id ?? r.so ?? ''),
        ngay: String(r.ngay ?? ''),
        so: String(r.so ?? ''),
        loai,
        nghiepVu: meta?.ten ?? loai,
        maTs,
        tenTs: ts?.ten ?? '',
        cuaHang,
        chIds,
        giaTri: Number(r.tong ?? r.tien ?? 0),
        dienGiai: String(r.dienGiai ?? inData?.lyDo ?? ''),
      }
    })

    ds.sort((a, b) => {
      const d = ngaySoDmy(String(b.ngay ?? '')) - ngaySoDmy(String(a.ngay ?? ''))
      if (d !== 0) return d
      return String(b.so ?? '').localeCompare(String(a.so ?? ''))
    })
    return ds
  }, [phieus, taiSan])

  const chips: Chip[] = useMemo(() => {
    const dem = new Map<string, number>()
    for (const r of baseRows) {
      const k = String(r.loai ?? '')
      dem.set(k, (dem.get(k) ?? 0) + 1)
    }
    return [
      { k: 'tat-ca', ten: 'Tất cả', mau: 'transparent', so: baseRows.length },
      ...LOAI_PHIEU
        .map(l => ({ k: l.k, ten: l.ten, mau: l.mau, so: dem.get(l.k) ?? 0 }))
        .filter(c => c.so > 0),
    ]
  }, [baseRows])

  const rowsLoc = useMemo(() => {
    const qFold = fold(ap.q.trim())
    const tuSo = ngaySoDmy(ap.tu)
    const denSo = ngaySoDmy(ap.den)

    return baseRows.filter(r => {
      if (qFold && !fold(`${r.so} ${r.maTs} ${r.tenTs}`).includes(qFold)) return false
      if (ap.ch && !(r.chIds as string[]).includes(ap.ch)) return false
      if (ap.loai && r.loai !== ap.loai) return false
      if (tuSo || denSo) {
        const ngaySo = ngaySoDmy(String(r.ngay ?? ''))
        if (tuSo && (!ngaySo || ngaySo < tuSo)) return false
        if (denSo && (!ngaySo || ngaySo > denSo)) return false
      }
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
    { k: 'ngay', t: 'Ngày', w: 112 },
    {
      k: 'so', t: 'Số phiếu', w: 125, dinh: 'trai', cls: 'code',
      r: r => (
        <button
          type="button"
          className="ds-link-so"
          title={String(r.so ?? '')}
          onClick={e => { e.stopPropagation(); moPhieu(String(r.id)) }}
        >
          {String(r.so ?? '')}
        </button>
      ),
    },
    {
      k: 'nghiepVu', t: 'Nghiệp vụ', w: 130,
      r: r => {
        const meta = NHAN_LOAI.get(String(r.loai) as LoaiPhieuTs)
        return <span className={`chip ${meta?.cls ?? ''}`.trim()}>{String(r.nghiepVu ?? '')}</span>
      },
    },
    {
      k: 'maTs', t: 'Mã tài sản', w: 100, cls: 'code',
      r: r => r.maTs ? (
        <button
          type="button"
          className="ds-link-so"
          title={String(r.maTs)}
          onClick={e => { e.stopPropagation(); moThe(String(r.maTs)) }}
        >
          {String(r.maTs)}
        </button>
      ) : '',
    },
    { k: 'tenTs', t: 'Tên tài sản', w: 215 },
    { k: 'cuaHang', t: 'Cửa hàng', w: 185 },
    { k: 'giaTri', t: 'Giá trị', w: 130, num: true },
    { k: 'dienGiai', t: 'Diễn giải', w: 280 },
  ], [moPhieu, moThe])

  const cot = useCotDs('/tscd/7-1-2', colsGoc, COT_CO_DINH)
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
    giaTri: rowsLoc.reduce((a, r) => a + (Number(r.giaTri) || 0), 0),
  }), [rowsLoc])

  const locConfig: LocCot = useMemo(() => ({
    gt: locCot,
    dat: (k, g) => { setLocCot(x => ({ ...x, [k]: g })); setTrang(1) },
    bo: new Set(['stt']),
    kieu: c => kieuCot(c.k),
    layLuaChon: k => dsGiaTri(baseRows, r => String(r[k] ?? '')),
  }), [locCot, baseRows])

  useLayoutEffect(() => {
    if (laMoi) return
    const wrap = bangBoxRef.current?.querySelector<HTMLElement>('.tbl-wrap')
    if (!wrap) return
    wrap.scrollTop = boNhoTg.scrollTop
    wrap.scrollLeft = boNhoTg.scrollLeft
    const onScroll = () => {
      boNhoTg.scrollTop = wrap.scrollTop
      boNhoTg.scrollLeft = wrap.scrollLeft
    }
    wrap.addEventListener('scroll', onScroll, { passive: true })
    return () => wrap.removeEventListener('scroll', onScroll)
  }, [laMoi, rowsTrang.length, doRongReset])

  const apDungLoc = () => {
    setAp(nhap)
    setTrang(1)
  }

  const doiVaAp = (truong: keyof BoLocTg, gt: string) => {
    setNhap(x => ({ ...x, [truong]: gt }))
    setAp(x => ({ ...x, [truong]: gt }))
    setTrang(1)
  }

  const doiNgay = (truong: 'tu' | 'den', gt: string) => {
    setNhap(x => ({ ...x, [truong]: gt }))
    if (gt === '' || ngaySoDmy(gt) > 0) {
      setAp(x => ({ ...x, [truong]: gt }))
      setTrang(1)
    }
  }

  const xoaBoLoc = () => {
    setNhap({ ...BO_LOC_MAC_DINH })
    setAp({ ...BO_LOC_MAC_DINH })
    setLocCot({})
    setTrang(1)
  }

  if (laMoi) return null

  return (
    <div className="page page-voucher page-dm">
      <h1 className="sr-only">Tăng, giảm TSCĐ</h1>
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
              <div className="ds-tim-figma tscd-tg-tim">
                <IconFigmaSearch size={16} />
                <input
                  value={nhap.q}
                  placeholder="Tìm số phiếu, mã, tên"
                  title="Tìm theo số phiếu, mã tài sản, tên tài sản"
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
              <ONhanVien nhan="Từ ngày" className="tscd-o-ngay">
                <ONgay
                  value={nhap.tu}
                  placeholder="Tất cả"
                  ariaLabel="Từ ngày"
                  onChange={v => doiNgay('tu', v)}
                />
              </ONhanVien>
              <ONhanVien nhan="Đến ngày" className="tscd-o-ngay">
                <ONgay
                  value={nhap.den}
                  placeholder="Tất cả"
                  ariaLabel="Đến ngày"
                  onChange={v => doiNgay('den', v)}
                />
              </ONhanVien>
              <button type="button" className="btn pri ds-nut-loc" onClick={apDungLoc}>Lọc</button>
            </div>

            <div className="ds-hang-trang-thai">
              <div className="ds-thanh-h2-trai">
                <ChipTrangThai
                  ds={chips}
                  chon={ap.loai || 'tat-ca'}
                  onChon={k => doiVaAp('loai', k === 'tat-ca' ? '' : k)}
                />
              </div>
              <div className="ds-toolbar-phai ds-cong-cu-h2">
                <span className="muted tscd-so-dong">{rowsLoc.length}/{baseRows.length} dòng</span>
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

          <div className="tscd-tg-note">
            Lập phiếu trong thẻ tài sản, ở tab Danh sách TSCĐ.
          </div>

          {rowsLoc.length > 0 ? (
            <>
              <div className="tscd-ds-bang" ref={bangBoxRef}>
                <Table
                  key={doRongReset}
                  cols={cot.colsHien}
                  rows={rowsTrang}
                  sum={dongCong}
                  onRow={r => moPhieu(String(r.id))}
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
              <div>Chưa có phiếu tăng, giảm TSCĐ nào.</div>
            </div>
          ) : (
            <div className="tscd-rong-box">
              <div>Không có phiếu khớp bộ lọc.</div>
              <button type="button" className="btn" onClick={xoaBoLoc}>Xoá bộ lọc</button>
            </div>
          )}
        </section>
      </div>

      {phieuChon && (
        <HopPhieuTs
          so={String(phieuChon.so ?? phieuChon.id ?? '')}
          onDong={() => nav('/app/tscd/7-1-2')}
        />
      )}
    </div>
  )
}
