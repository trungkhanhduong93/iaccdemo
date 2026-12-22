// Lưới thành phần (lưới dưới) cho dòng chỉ tiêu kiểu Chi tiết (T1077).
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import { Popover } from '../../../ui/Dropdown'
import { heSoZoom } from '../../../ui/zoom'
import { Icon } from '../../../ui/Icon'
import { fold } from '../../../ui/format'
import type { TaiKhoanDef } from '../../danh-muc/he-thong-tk'
import { COT_LOC, NGUON_LUA_CHON, khoaNguon, type CotLoc, type MucLoc } from '../../tong-hop/cong-thuc/cot-loc'
import type { ChiTieu, CotBaoCao, KhoaLoc, LocThanhPhan, Nguon, ThanhPhan } from '../../tong-hop/cong-thuc/kieu'

export interface LuoiThanhPhanProps {
  dong: ChiTieu
  khoa: boolean
  dsTk: readonly TaiKhoanDef[]
  /** Cột của ô đang khai: lưới chỉ hiện và chỉ thêm thành phần của cột này (QD143) */
  cot: CotBaoCao
  /** Nhận cả danh sách thành phần của dòng, gồm thành phần của cột khác giữ nguyên */
  onDoi: (ds: ThanhPhan[]) => void
}

const W_STT = 34
const W_COT = 80
const W_PHEP = 76
const W_NGUON = 210
const W_TK = 140
const LEFT_COT = W_STT
const LEFT_PHEP = LEFT_COT + W_COT
const LEFT_NGUON = LEFT_PHEP + W_PHEP
const LEFT_TK = LEFT_NGUON + W_NGUON

const DO_RONG_LOC: Partial<Record<KhoaLoc, number>> = {
  dt: 140,
  ldt: 155,
  nmcp: 140,
  dv: 140,
  kmdt: 155,
  quy: 110,
  nt: 100,
  kho: 110,
  thue: 110,
  nv: 110,
}

const tachMa = (s: string): string[] =>
  s.split(/[,;]\s*/).map(x => x.trim()).filter(Boolean)

const tenSach = (ten: string) =>
  ten.replace(/^\d+\.\s*/, '').replace(/\s*\([^)]*\)\s*$/, '')

function taoIdMoi(dongId: string, ds: ThanhPhan[]): string {
  const tienTo = `${dongId}-`
  let max = 0
  for (const tp of ds) {
    if (!tp.id.startsWith(tienTo)) continue
    const n = Number(tp.id.slice(tienTo.length))
    if (Number.isInteger(n) && n > max) max = n
  }
  return `${tienTo}${max + 1}`
}

function saoThanhPhan(tp: ThanhPhan, idMoi: string): ThanhPhan {
  const locMoi: Partial<Record<KhoaLoc, LocThanhPhan>> | undefined = tp.loc
    ? Object.fromEntries(
        Object.entries(tp.loc).map(([k, v]) => [k, v ? { ma: [...v.ma], pd: v.pd } : undefined]),
      ) as Partial<Record<KhoaLoc, LocThanhPhan>>
    : undefined
  return {
    id: idMoi,
    cot: tp.cot,
    dau: tp.dau,
    nguon: { ...tp.nguon },
    tk: [...tp.tk],
    doiUng: tp.doiUng ? { kieu: tp.doiUng.kieu, tk: [...tp.doiUng.tk] } : undefined,
    loc: locMoi,
    giaTri: tp.giaTri,
  }
}

const khopTim = (x: MucLoc, tim: { ma: string; ten: string }) => {
  const qMa = fold(tim.ma.trim()), qTen = fold(tim.ten.trim())
  return (!qMa || fold(x.ma).includes(qMa)) && (!qTen || fold(x.ten).includes(qTen))
}

/** Khung chọn nhiều hai ngăn: mỗi mục một hàng mã + tên, khung rộng 820px (T1096).
 *  Cột Mã rộng theo mã dài nhất (tối đa 120px), dài hơn thì ba chấm; kéo vạch giữa Mã và Tên để giãn, bấm đúp trả về mặc định. */
function OLoc({
  ma,
  ds,
  nhan,
  khoa,
  tenMa,
  onDoi,
}: {
  ma: string[]
  ds: MucLoc[]
  nhan: string
  khoa: boolean
  /** Tên tra thêm cho mã không có trong ds, vd tài khoản tổng hợp 111 gõ tay (T1096) */
  tenMa?: ReadonlyMap<string, string>
  onDoi: (maMoi: string[]) => void
}) {
  const [mo, setMo] = useState(false)
  const [nhap, setNhap] = useState<string | null>(null)
  // Ô tìm theo cột Mã, Tên dưới hàng tiêu đề của từng ngăn (T1096)
  const TIM_TRONG = { ma: '', ten: '' }
  const [timTrai, setTimTrai] = useState(TIM_TRONG)
  const [timPhai, setTimPhai] = useState(TIM_TRONG)
  const khungRef = useRef<HTMLDivElement>(null)
  const [rongMa, setRongMa] = useState<number | null>(null)
  const [dangKeo, setDangKeo] = useState(false)
  const rongMaMacDinh = useMemo(
    () => Math.min(120, Math.max(88, Math.round(Math.max(0, ...ds.map(x => x.ma.length)) * 8.5) + 8)),
    [ds],
  )
  const rongMaHt = rongMa ?? rongMaMacDinh

  const batDauKeo = (e: RPointerEvent<HTMLSpanElement>) => {
    e.preventDefault()
    const x0 = e.clientX, w0 = rongMaHt, z = heSoZoom()
    setDangKeo(true)
    const di = (ev: PointerEvent) => setRongMa(Math.min(260, Math.max(44, Math.round(w0 + (ev.clientX - x0) / z))))
    const tha = () => {
      setDangKeo(false)
      window.removeEventListener('pointermove', di)
      window.removeEventListener('pointerup', tha)
    }
    window.addEventListener('pointermove', di)
    window.addEventListener('pointerup', tha)
  }

  const banDoTen = useMemo(() => new Map(ds.map(x => [x.ma, x.ten])), [ds])
  const tapMa = useMemo(() => new Set(ma), [ma])

  const tatCaChuaChon = useMemo(() => ds.filter(x => !tapMa.has(x.ma)), [ds, tapMa])
  const chuaChon = useMemo(() => tatCaChuaChon.filter(x => khopTim(x, timTrai)), [tatCaChuaChon, timTrai])

  const tatCaDaChon = useMemo(
    () => ma.map(m => ({ ma: m, ten: banDoTen.get(m) ?? tenMa?.get(m) ?? '' })),
    [ma, banDoTen, tenMa],
  )
  const daChon = useMemo(() => tatCaDaChon.filter(x => khopTim(x, timPhai)), [tatCaDaChon, timPhai])

  useEffect(() => {
    if (mo) {
      setTimTrai(TIM_TRONG)
      setTimPhai(TIM_TRONG)
    }
  }, [mo])

  const ghiTuHop = (maMoi: string[]) => {
    setNhap(null)
    onDoi(maMoi)
  }

  const them = (m: string) => {
    if (!tapMa.has(m)) ghiTuHop([...ma, m])
  }

  const bo = (m: string) => {
    ghiTuHop(ma.filter(x => x !== m))
  }

  const chonTatCa = () => {
    ghiTuHop(Array.from(new Set([...ma, ...chuaChon.map(x => x.ma)])))
  }

  const boTatCaDangHien = () => {
    const boSet = new Set(daChon.map(x => x.ma))
    ghiTuHop(ma.filter(m => !boSet.has(m)))
  }

  const hangTim = (tim: { ma: string; ten: string }, datTim: (t: { ma: string; ten: string }) => void) => (
    <div className="ltp-hc-hang ltp-hc-loc">
      <div />
      <div className="ltp-hc-cotma">
        <Icon n="search" className="ic sm" />
        <input
          type="text"
          placeholder="Tìm mã"
          aria-label="Tìm theo mã"
          value={tim.ma}
          onChange={e => datTim({ ...tim, ma: e.target.value })}
        />
      </div>
      <div>
        <Icon n="search" className="ic sm" />
        <input
          type="text"
          placeholder="Tìm tên"
          aria-label="Tìm theo tên"
          value={tim.ten}
          onChange={e => datTim({ ...tim, ten: e.target.value })}
        />
      </div>
    </div>
  )

  const dauCot = (trai: boolean) => (
    <div className="ltp-hc-hang ltp-hc-dau">
      <div>
        <input
          type="checkbox"
          checked={trai ? false : daChon.length > 0}
          disabled={trai ? chuaChon.length === 0 : daChon.length === 0}
          title={trai ? 'Chọn tất cả đang hiện' : 'Bỏ chọn tất cả đang hiện'}
          aria-label={trai ? 'Chọn tất cả đang hiện' : 'Bỏ chọn tất cả đang hiện'}
          onChange={trai ? chonTatCa : boTatCaDangHien}
        />
      </div>
      <div className="ltp-hc-cotma">
        Mã
        <span
          className={dangKeo ? 'ltp-hc-keo on' : 'ltp-hc-keo'}
          title="Kéo để giãn, thu hẹp cột Mã. Bấm đúp để trả về mặc định"
          onPointerDown={batDauKeo}
          onDoubleClick={() => setRongMa(null)}
        />
      </div>
      <div>Tên</div>
    </div>
  )

  const chuHienThi = nhap ?? ma.join(', ')

  return (
    <>
      <div ref={khungRef} className={`ltp-o-loc${khoa ? ' ltp-khoa' : ''}`}>
        <input
          type="text"
          value={chuHienThi}
          disabled={khoa}
          aria-label={nhan}
          title={chuHienThi || undefined}
          onChange={e => {
            const v = e.target.value
            setNhap(v)
            onDoi(tachMa(v))
          }}
          onBlur={() => setNhap(null)}
        />
        {!khoa && (
          <button
            type="button"
            className="ltp-ba-cham"
            title={`Chọn từ danh mục ${nhan}`}
            aria-label={`Chọn từ danh mục ${nhan}`}
            aria-expanded={mo}
            onClick={() => setMo(o => !o)}
          >
            ⋯
          </button>
        )}
      </div>

      {mo && !khoa && (
        <Popover
          anchor={khungRef}
          open={mo}
          onClose={() => setMo(false)}
          width={820}
          role="dialog"
          className="pop-chc ltp-pop-hc"
        >
          <div className="chc-than-hai-cot" style={{ '--ltp-ma': `${rongMaHt}px` } as CSSProperties}>
            <div className="chc-cot chc-cot-trai">
              <div className="chc-cot-dau">
                <span className="chc-cot-tieu-de">Chưa chọn</span>
                <span className="so">{tatCaChuaChon.length}</span>
                <span className="grow" />
                <button
                  type="button"
                  className="chc-lam-moi"
                  title="Xoá chữ tìm"
                  aria-label="Xoá chữ tìm"
                  onClick={() => { setTimTrai(TIM_TRONG); setTimPhai(TIM_TRONG) }}
                >
                  <Icon n="refresh" className="ic sm" />
                </button>
              </div>
              {dauCot(true)}
              {hangTim(timTrai, setTimTrai)}
              <div className="chc-ds">
                {chuaChon.map(x => (
                  <div
                    key={x.ma}
                    className="ltp-hc-hang ltp-hc-dong"
                    role="button"
                    tabIndex={0}
                    onClick={() => them(x.ma)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); them(x.ma) } }}
                  >
                    <div><input type="checkbox" checked={false} readOnly tabIndex={-1} /></div>
                    <div className="ltp-hc-m" title={x.ma}>{x.ma}</div>
                    <div className="ltp-hc-t" title={x.ten}>{x.ten}</div>
                  </div>
                ))}
                {chuaChon.length === 0 && <div className="ltp-hc-trong">Không có dữ liệu</div>}
              </div>
              <div className="ltp-hc-chan">Hiện {chuaChon.length} / {tatCaChuaChon.length}</div>
            </div>

            <div className="chc-cot chc-cot-phai">
              <div className="chc-cot-dau">
                <span className="chc-cot-tieu-de">Đã chọn</span>
                <span className="so">{tatCaDaChon.length}</span>
                <span className="grow" />
                <button
                  type="button"
                  className="chc-bo-tat-ca"
                  disabled={ma.length === 0}
                  onClick={() => ghiTuHop([])}
                >
                  Bỏ chọn tất cả
                </button>
              </div>
              {dauCot(false)}
              {hangTim(timPhai, setTimPhai)}
              <div className="chc-ds">
                {daChon.map(x => (
                  <div
                    key={x.ma}
                    className="ltp-hc-hang ltp-hc-dong chon"
                    role="button"
                    tabIndex={0}
                    onClick={() => bo(x.ma)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bo(x.ma) } }}
                  >
                    <div><input type="checkbox" checked={true} readOnly tabIndex={-1} /></div>
                    <div className="ltp-hc-m" title={x.ma}>{x.ma}</div>
                    <div className="ltp-hc-t" title={x.ten}>{x.ten}</div>
                  </div>
                ))}
                {daChon.length === 0 && <div className="ltp-hc-trong">Chưa chọn mục nào</div>}
              </div>
              <div className="ltp-hc-chan">Hiện {daChon.length} / {tatCaDaChon.length}</div>
            </div>
          </div>
        </Popover>
      )}
    </>
  )
}

/** Ô Cột số: tự gõ mã cột (C01, C02…), không chọn từ danh sách (T1091). Mã không có hoặc thuộc cột tính thì viền đỏ. */
function OCotSo({
  giaTri,
  dsCot,
  khoa,
  onDoi,
}: {
  giaTri: string
  dsCot: readonly CotBaoCao[]
  khoa: boolean
  onDoi: (ma: string) => void
}) {
  const [nhap, setNhap] = useState(giaTri)
  useEffect(() => setNhap(giaTri), [giaTri])
  const cot = dsCot.find(c => c.ma === giaTri)
  const hopLe = cot?.kieu === 'dong'
  const loi = hopLe
    ? undefined
    : cot?.kieu === 'phepTinh'
      ? `${giaTri} đã khai báo công thức cột`
      : `Chưa có cột ${giaTri}`
  const chot = () => {
    const ma = nhap.trim().toUpperCase()
    if (ma && ma !== giaTri) onDoi(ma)
    else setNhap(giaTri)
  }

  return (
    <input
      type="text"
      className="ltp-so"
      style={{ textAlign: 'left', ...(hopLe ? {} : { borderColor: 'var(--red)' }) }}
      disabled={khoa}
      value={nhap}
      placeholder="C01"
      title={loi}
      aria-label="Cột số"
      onChange={e => setNhap(e.target.value)}
      onBlur={chot}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
    />
  )
}

function OPhepTinh({
  dau,
  khoa,
  onDoi,
}: {
  dau: 1 | -1
  khoa: boolean
  onDoi: (d: 1 | -1) => void
}) {
  const [mo, setMo] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const tru = dau === -1

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={khoa}
        className={`ltp-o-chon ltp-phep ${tru ? 'tru' : 'cong'}`}
        aria-haspopup="listbox"
        aria-expanded={mo}
        aria-label="Phép tính"
        onClick={() => setMo(o => !o)}
      >
        <span>{tru ? '−' : '+'}</span>
        {!khoa && <Icon n="chevd" className="ic sm" />}
      </button>
      {mo && !khoa && (
        <Popover
          anchor={btnRef}
          open={mo}
          onClose={() => setMo(false)}
          width={124}
          role="listbox"
          className="ltp-pop-phep"
        >
          {([
            [1, '+ Cộng'],
            [-1, '− Trừ'],
          ] as const).map(([v, nhan]) => (
            <button
              key={v}
              data-mi
              type="button"
              role="option"
              aria-selected={dau === v}
              className={`mi${dau === v ? ' on' : ''}`}
              onClick={() => { onDoi(v); setMo(false) }}
            >
              <span className="mi-t"><b>{nhan}</b></span>
              {dau === v && <Icon n="check" className="ic sm mi-ok" />}
            </button>
          ))}
        </Popover>
      )}
    </>
  )
}

function ONguon({
  giaTri,
  goiY,
  khoa,
  onDoi,
}: {
  giaTri?: Nguon
  goiY?: string
  khoa: boolean
  onDoi: (nguon: Nguon) => void
}) {
  const [mo, setMo] = useState(false)
  const [tim, setTim] = useState('')
  const btnRef = useRef<HTMLButtonElement>(null)

  const keyHienTai = giaTri ? khoaNguon(giaTri) : ''
  const nhanHienTai = NGUON_LUA_CHON.find(x => x.key === keyHienTai)?.nhan

  const nhomHien = useMemo(() => {
    const q = fold(tim.trim())
    const nhomMap = new Map<string, typeof NGUON_LUA_CHON>()
    for (const m of NGUON_LUA_CHON) {
      if (q && !fold(m.nhan).includes(q)) continue
      const arr = nhomMap.get(m.nhom) ?? []
      arr.push(m)
      nhomMap.set(m.nhom, arr)
    }
    return [...nhomMap.entries()]
  }, [tim])

  useEffect(() => {
    if (mo) setTim('')
  }, [mo])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={khoa}
        className={`ltp-o-chon${!nhanHienTai ? ' ltp-them-nut' : ''}`}
        title={nhanHienTai || goiY}
        aria-haspopup="listbox"
        aria-expanded={mo}
        aria-label="Nguồn số liệu"
        onClick={() => setMo(o => !o)}
      >
        <span className="ltp-o-chon-txt">{nhanHienTai || goiY}</span>
        {!khoa && <Icon n="chevd" className="ic sm" />}
      </button>
      {mo && !khoa && (
        <Popover
          anchor={btnRef}
          open={mo}
          onClose={() => setMo(false)}
          width={260}
          role="listbox"
          className="ltp-pop-nguon"
        >
          <div className="pop-sel-tim">
            <Icon n="search" className="ic sm" />
            <input
              autoFocus
              value={tim}
              placeholder="Tìm nguồn số liệu"
              aria-label="Tìm nguồn số liệu"
              onChange={e => setTim(e.target.value)}
            />
          </div>
          {nhomHien.map(([nhom, ds]) => (
            <div key={nhom}>
              <div className="ltp-nhom-t">{nhom}</div>
              {ds.map(m => (
                <button
                  key={m.key}
                  data-mi
                  type="button"
                  role="option"
                  aria-selected={m.key === keyHienTai}
                  className={`mi${m.key === keyHienTai ? ' on' : ''}`}
                  onClick={() => { onDoi({ ...m.nguon }); setMo(false) }}
                >
                  <span className="mi-t"><b>{m.nhan}</b></span>
                  {m.key === keyHienTai && <Icon n="check" className="ic sm mi-ok" />}
                </button>
              ))}
            </div>
          ))}
          {nhomHien.length === 0 && (
            <div className="pop-sel-trong">Không có nguồn phù hợp</div>
          )}
        </Popover>
      )}
    </>
  )
}

export function LuoiThanhPhan({ dong, cot, khoa, dsTk, onDoi }: LuoiThanhPhanProps) {
  const dsCot = useMemo(() => [cot], [cot])
  const ds = dong.thanhPhan ?? []
  const [chonId, setChonId] = useState<string | null>(() => ds[0]?.id ?? null)
  const dsCotDong = useMemo(() => dsCot.filter(c => c.kieu === 'dong'), [dsCot])
  const cotMacDinh = dsCotDong[0]?.ma ?? 'C01'

  useEffect(() => {
    setChonId(prev => (prev && ds.some(x => x.id === prev) ? prev : ds[0]?.id ?? null))
  }, [dong.id, ds])

  const dsTkChiTiet = useMemo(
    () => dsTk.filter(t => !t.laCha).map(t => ({ ma: t.so, ten: t.ten })),
    [dsTk],
  )
  const tenTk = useMemo(() => new Map(dsTk.map(t => [t.so, t.ten])), [dsTk])

  const cotCtu = useMemo(() => COT_LOC.find(c => c.k === 'ctu'), [])
  const cotLocSau = useMemo(() => COT_LOC.filter(c => c.k !== 'ctu'), [])

  const dsTheoCot = useMemo(() => {
    const m = new Map<KhoaLoc, MucLoc[]>()
    for (const c of COT_LOC) m.set(c.k, c.ds())
    return m
  }, [])

  const tenCotChuaTinh = useMemo(() => {
    const m = new Map<KhoaLoc, string>()
    for (const c of COT_LOC) if (!c.tinh) m.set(c.k, c.ten)
    return m
  }, [])

  const nhomHeader = useMemo(() => {
    const out: { nhom: string; span: number }[] = [
      // Nhóm Tài khoản: TK đối ứng (2) + Loại chứng từ nếu có (2) + Giá trị gõ vào (1)
      { nhom: 'Tài khoản', span: 2 + (cotCtu ? 2 : 0) + 1 },
    ]
    for (const c of cotLocSau) {
      const cuoi = out[out.length - 1]
      if (cuoi && cuoi.nhom === c.nhom) cuoi.span += 2
      else out.push({ nhom: c.nhom, span: 2 })
    }
    return out
  }, [cotCtu, cotLocSau])

  if (dong.kieu !== 'chiTiet') return null

  const idxChon = chonId ? ds.findIndex(x => x.id === chonId) : -1

  const capNhat = (idx: number, doi: (tp: ThanhPhan) => ThanhPhan) => {
    if (khoa) return
    onDoi(ds.map((x, i) => (i === idx ? doi(x) : x)))
  }

  const doiLoc = (idx: number, k: KhoaLoc, capNhatLoc: (cu?: LocThanhPhan) => LocThanhPhan | undefined) => {
    capNhat(idx, tp => {
      const locMoi = { ...(tp.loc ?? {}) }
      const giaTriMoi = capNhatLoc(locMoi[k])
      if (giaTriMoi && (giaTriMoi.ma.length > 0 || giaTriMoi.pd)) {
        locMoi[k] = giaTriMoi
      } else {
        delete locMoi[k]
      }
      return {
        ...tp,
        loc: Object.keys(locMoi).length > 0 ? locMoi : undefined,
      }
    })
  }

  const doiNguon = (idx: number, nguonMoi: Nguon) => {
    capNhat(idx, tp => ({
      ...tp,
      nguon: nguonMoi,
      tk: nguonMoi.loai === 'giaTri' ? [] : tp.tk,
      giaTri: nguonMoi.loai === 'giaTri' ? tp.giaTri : undefined,
    }))
  }

  const themCuoi = (nguon = NGUON_LUA_CHON[0].nguon) => {
    if (khoa || !dsCotDong.length) return
    const idMoi = taoIdMoi(dong.id, ds)
    const tpMoi: ThanhPhan = { id: idMoi, cot: cotMacDinh, dau: 1, nguon: { ...nguon }, tk: [] }
    onDoi([...ds, tpMoi])
    setChonId(idMoi)
  }

  const chenSau = () => {
    if (khoa || !dsCotDong.length) return
    const idMoi = taoIdMoi(dong.id, ds)
    const tpMoi: ThanhPhan = { id: idMoi, cot: cotMacDinh, dau: 1, nguon: { ...NGUON_LUA_CHON[0].nguon }, tk: [] }
    const viTri = idxChon >= 0 ? idxChon + 1 : ds.length
    const dsMoi = [...ds]
    dsMoi.splice(viTri, 0, tpMoi)
    onDoi(dsMoi)
    setChonId(idMoi)
  }

  const saoDong = () => {
    if (khoa || idxChon < 0) return
    const idMoi = taoIdMoi(dong.id, ds)
    const tpMoi = saoThanhPhan(ds[idxChon], idMoi)
    const dsMoi = [...ds]
    dsMoi.splice(idxChon + 1, 0, tpMoi)
    onDoi(dsMoi)
    setChonId(idMoi)
  }

  const xoaDong = () => {
    if (khoa || idxChon < 0) return
    const dsMoi = ds.filter((_, i) => i !== idxChon)
    onDoi(dsMoi)
    const keTiep = dsMoi[Math.min(idxChon, dsMoi.length - 1)]
    setChonId(keTiep?.id ?? null)
  }

  const dongChuaTinh = ds
    .map((tp, i) => ({ idx: i + 1, cot: Object.entries(tp.loc ?? {}).filter(([k, v]) => v && v.ma.length > 0 && tenCotChuaTinh.has(k as KhoaLoc)).map(([k]) => tenCotChuaTinh.get(k as KhoaLoc)!) }))
    .filter(x => x.cot.length > 0)

  const renderOThanhPhanLoc = (tp: ThanhPhan, idx: number, c: CotLoc) => {
    const loc = tp.loc?.[c.k]
    return (
      <FragmentCotLoc
        key={c.k}
        cot={c}
        loc={loc}
        ds={dsTheoCot.get(c.k) ?? []}
        khoa={khoa}
        onDoiMa={maMoi => doiLoc(idx, c.k, cu => ({ ma: maMoi, pd: cu?.pd }))}
        onDoiPd={pd => doiLoc(idx, c.k, cu => ({ ma: cu?.ma ?? [], pd: pd || undefined }))}
      />
    )
  }

  return (
    <div className="ltp-khoi">
      <div className="ltp-dau">
        <h3>Chi tiết dòng {dong.ma || dong.id}</h3>
        <span className="ltp-goi">{tenSach(dong.ten)} · Chi tiết</span>
        <span className="ltp-sp" />
        {!khoa && (
          <>
            <button type="button" className="btn sm" onClick={() => themCuoi()}>
              <Icon n="plus" className="ic sm" />
              Thêm dòng
            </button>
            <button type="button" className="btn sm" onClick={chenSau}>
              <svg className="ic sm" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6h16M4 18h16M12 9v6M9 12h6" />
              </svg>
              Chèn dòng
            </button>
            <button type="button" className="btn sm" disabled={idxChon < 0} onClick={saoDong}>
              <Icon n="copy" className="ic sm" />
              Sao dòng
            </button>
            <button type="button" className="btn sm ltp-btn-do" disabled={idxChon < 0} onClick={xoaDong}>
              <Icon n="trash" className="ic sm" />
              Xoá dòng
            </button>
          </>
        )}
      </div>

      <div className="ltp-cuon">
        <table className="ltp-bang">
          <thead>
            <tr className="ltp-nhom">
              <th className="ltp-dinh" style={{ left: 0 }} />
              <th className="ltp-dinh" style={{ left: LEFT_COT }} />
              <th className="ltp-dinh" style={{ left: LEFT_PHEP }} />
              <th className="ltp-dinh" style={{ left: LEFT_NGUON }} />
              <th className="ltp-dinh ltp-dinh-cuoi" style={{ left: LEFT_TK }} />
              {nhomHeader.map(g => (
                <th key={g.nhom} colSpan={g.span}>{g.nhom}</th>
              ))}
            </tr>
            <tr className="ltp-cot">
              <th rowSpan={2} className="ltp-dinh ltp-c" style={{ left: 0, width: W_STT, minWidth: W_STT }}>#</th>
              <th rowSpan={2} className="ltp-dinh" style={{ left: LEFT_COT, width: W_COT, minWidth: W_COT }}>Cột số</th>
              <th rowSpan={2} className="ltp-dinh ltp-c" style={{ left: LEFT_PHEP, width: W_PHEP, minWidth: W_PHEP }}>Phép tính</th>
              <th rowSpan={2} className="ltp-dinh" style={{ left: LEFT_NGUON, width: W_NGUON, minWidth: W_NGUON }}>Nguồn số liệu</th>
              <th rowSpan={2} className="ltp-dinh ltp-dinh-cuoi" style={{ left: LEFT_TK, width: W_TK, minWidth: W_TK }}>Tài khoản</th>

              <th colSpan={2} className="ltp-cap">TK đối ứng</th>

              {cotCtu && (
                <>
                  <th
                    colSpan={2}
                    className={cotCtu.tinh ? 'ltp-cap' : 'ltp-cap ltp-chua'}
                    title={cotCtu.tinh ? undefined : 'Bản mẫu chưa có dữ liệu để tính cột này'}
                  >
                    <span>{cotCtu.ten}</span>
                  </th>
                </>
              )}

              <th rowSpan={2} style={{ minWidth: 120 }}>Giá trị gõ vào</th>

              {cotLocSau.map(c => (
                <HeaderCotLoc key={c.k} cot={c} />
              ))}
            </tr>
            {/* Tầng dưới tên cột lọc: ô chọn mã và ô Phủ định của chính cột đó (T1091) */}
            <tr className="ltp-con">
              <HeaderCon rong={135} />
              {cotCtu && <HeaderCon rong={130} />}
              {cotLocSau.map(c => (
                <HeaderCon key={c.k} rong={DO_RONG_LOC[c.k] ?? 125} />
              ))}
            </tr>
          </thead>
          <tbody>
            {ds.map((tp, idx) => {
              const laGiaTri = tp.nguon.loai === 'giaTri'
              return (
                <tr
                  key={tp.id}
                  className={tp.id === chonId ? 'ltp-chon' : undefined}
                  onClick={() => setChonId(tp.id)}
                >
                  <td className="ltp-dinh ltp-stt" style={{ left: 0 }}>{idx + 1}</td>
                  <td className="ltp-dinh" style={{ left: LEFT_COT }}>
                    <OCotSo
                      giaTri={tp.cot}
                      dsCot={dsCot}
                      khoa={khoa}
                      onDoi={cot => capNhat(idx, x => ({ ...x, cot }))}
                    />
                  </td>
                  <td className="ltp-dinh" style={{ left: LEFT_PHEP }}>
                    <OPhepTinh
                      dau={tp.dau}
                      khoa={khoa}
                      onDoi={d => capNhat(idx, x => ({ ...x, dau: d }))}
                    />
                  </td>
                  <td className="ltp-dinh" style={{ left: LEFT_NGUON }}>
                    <ONguon
                      giaTri={tp.nguon}
                      khoa={khoa}
                      onDoi={n => doiNguon(idx, n)}
                    />
                  </td>
                  <td className="ltp-dinh ltp-dinh-cuoi" style={{ left: LEFT_TK }}>
                    <OLoc
                      ma={tp.tk}
                      ds={dsTkChiTiet}
                      tenMa={tenTk}
                      nhan="Tài khoản"
                      khoa={khoa || laGiaTri}
                      onDoi={tk => capNhat(idx, x => ({ ...x, tk }))}
                    />
                  </td>

                  <td>
                    <OLoc
                      ma={tp.doiUng?.tk ?? []}
                      ds={dsTkChiTiet}
                      tenMa={tenTk}
                      nhan="TK đối ứng"
                      khoa={khoa}
                      onDoi={tkMoi => capNhat(idx, x => ({
                        ...x,
                        doiUng: tkMoi.length > 0 || x.doiUng?.kieu === 'tru'
                          ? { kieu: x.doiUng?.kieu ?? 'chi', tk: tkMoi }
                          : undefined,
                      }))}
                    />
                  </td>
                  <td className="ltp-pd">
                    <input
                      type="checkbox"
                      disabled={khoa}
                      checked={tp.doiUng?.kieu === 'tru'}
                      aria-label="Phủ định TK đối ứng"
                      onChange={e => {
                        const kieu = e.target.checked ? 'tru' : 'chi'
                        capNhat(idx, x => {
                          const tkDu = x.doiUng?.tk ?? []
                          return {
                            ...x,
                            doiUng: tkDu.length > 0 || kieu === 'tru' ? { kieu, tk: tkDu } : undefined,
                          }
                        })
                      }}
                    />
                  </td>

                  {cotCtu && renderOThanhPhanLoc(tp, idx, cotCtu)}

                  <td>
                    <input
                      type="number"
                      className="ltp-so"
                      disabled={khoa || !laGiaTri}
                      value={laGiaTri && tp.giaTri !== undefined ? String(tp.giaTri) : ''}
                      placeholder={laGiaTri && !khoa ? '0' : undefined}
                      aria-label="Giá trị gõ vào"
                      onChange={e => {
                        const raw = e.target.value.trim()
                        const n = raw === '' ? undefined : Number(raw)
                        capNhat(idx, x => ({
                          ...x,
                          giaTri: n !== undefined && !Number.isNaN(n) ? n : undefined,
                        }))
                      }}
                    />
                  </td>

                  {cotLocSau.map(c => renderOThanhPhanLoc(tp, idx, c))}
                </tr>
              )
            })}

            {!khoa && (
              <tr className="ltp-them-hang">
                <td className="ltp-dinh ltp-stt" style={{ left: 0 }}>+</td>
                <td className="ltp-dinh" style={{ left: LEFT_COT }} />
                <td className="ltp-dinh" style={{ left: LEFT_PHEP }} />
                <td className="ltp-dinh" style={{ left: LEFT_NGUON }}>
                  <ONguon
                    goiY="Chọn nguồn để thêm…"
                    khoa={false}
                    onDoi={nguon => themCuoi(nguon)}
                  />
                </td>
                <td className="ltp-dinh ltp-dinh-cuoi" style={{ left: LEFT_TK }} />
                <td /><td className="ltp-pd" />
                {cotCtu && <><td /><td className="ltp-pd" /></>}
                <td />
                {cotLocSau.map(c => (
                  <FragmentTrong key={c.k} />
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="ltp-chan">
        <span className="ltp-chu-giai">
          <span><i>Tên cột gạch chấm</i>: chỉ khai, chưa tính</span>
          <span>⋯ chọn từ danh mục</span>
          <span>Pđ: phủ định</span>
        </span>
        <span className="ltp-sp" />
        {dongChuaTinh.length > 0 && (
          <span className="ltp-canh-bao">
            {dongChuaTinh.map(d => `Thành phần ${d.idx} lọc cột chưa tính (${d.cot.join(', ')})`).join(' · ')}
          </span>
        )}
      </div>
    </div>
  )
}

function HeaderCotLoc({ cot }: { cot: CotLoc }) {
  return (
    <th
      colSpan={2}
      className={cot.tinh ? 'ltp-cap' : 'ltp-cap ltp-chua'}
      title={cot.tinh ? undefined : 'Bản mẫu chưa có dữ liệu để tính cột này'}
    >
      {cot.tinh ? cot.ten : <span>{cot.ten}</span>}
    </th>
  )
}

function HeaderCon({ rong }: { rong: number }) {
  return (
    <>
      <th style={{ minWidth: rong }}>Chọn</th>
      <th className="ltp-pd" title="Phủ định: lấy tất cả trừ các mã ở ô Chọn bên trái">Pđ</th>
    </>
  )
}

function FragmentCotLoc({
  cot,
  loc,
  ds,
  khoa,
  onDoiMa,
  onDoiPd,
}: {
  cot: CotLoc
  loc?: LocThanhPhan
  ds: MucLoc[]
  khoa: boolean
  onDoiMa: (ma: string[]) => void
  onDoiPd: (pd: boolean) => void
}) {
  return (
    <>
      <td>
        <OLoc
          ma={loc?.ma ?? []}
          ds={ds}
          nhan={cot.ten}
          khoa={khoa}
          onDoi={onDoiMa}
        />
      </td>
      <td className="ltp-pd">
        <input
          type="checkbox"
          disabled={khoa}
          checked={Boolean(loc?.pd)}
          aria-label={`Phủ định ${cot.ten}`}
          onChange={e => onDoiPd(e.target.checked)}
        />
      </td>
    </>
  )
}

function FragmentTrong() {
  return (
    <>
      <td />
      <td className="ltp-pd" />
    </>
  )
}
