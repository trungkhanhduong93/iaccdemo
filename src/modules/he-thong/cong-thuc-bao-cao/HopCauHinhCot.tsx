// Hộp Cấu hình cột dùng chung cho mọi báo cáo (T1055 mục 8.7).
import { useMemo, useRef, useState, type DragEvent } from 'react'
import { createPortal } from 'react-dom'
import type { CotBaoCao } from '../../tong-hop/cong-thuc/kieu'
import {
  BANG_HAM,
  COT_MAC_DINH,
  HAM_COT,
  cotDangDung,
  docCongThuc,
  goiYMa,
  loiCot,
  maCotMoi,
} from '../../tong-hop/cong-thuc/cot'
import { tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'
import { fold, locSo, money } from '../../../ui/format'
import { Icon } from '../../../ui/Icon'

export interface HopCauHinhCotProps {
  /** Tên báo cáo ghi cạnh tiêu đề hộp */
  tenBaoCao: string
  /** Mẫu đã gộp phần công ty sửa; bộ cột đang dùng là mau.cot */
  mau?: import('../../tong-hop/cong-thuc/kieu').MauBaoCao
  /** Kỳ chạy thử, dùng cho dòng "Thử dòng …" */
  ky?: import('../../tong-hop/cong-thuc/kieu').KyTinh
  cheDo?: import('../../tong-hop/cong-thuc/kieu').CheDo
  /** Chế độ báo cáo thường: truyền bộ cột gốc + cột tính đang lưu và hàm tính thử một dòng */
  cotGoc?: CotBaoCao[]
  tinhThu?: (cot: CotBaoCao, ds: readonly CotBaoCao[]) => { nhan: string; giaTri: number | null } | null
  /** id cột chọn sẵn khi mở bằng bấm tiêu đề cột */
  cotChon?: string
  /** Bấm Áp dụng khi mọi cột đang hiện hết lỗi: trả bộ cột mới */
  onApDung: (cot: CotBaoCao[]) => void
  /** Bấm Huỷ: bỏ mọi thay đổi */
  onHuy: () => void
}

const PHEP_TINH: readonly [string, string][] = [
  ['+', '+'],
  ['-', '−'],
  ['*', '×'],
  ['/', '÷'],
  ['(', '('],
  [')', ')'],
  [';', ';'],
]

const SO_SANH: readonly string[] = ['=', '<>', '>', '<', '>=', '<=']

const veCotDong = (c: CotBaoCao): CotBaoCao => {
  const out: CotBaoCao = {
    id: c.id,
    ma: c.ma,
    ten: c.ten,
    kieu: 'dong',
    dinhDang: 'so',
    hien: c.hien,
  }
  if (c.kyHieu) out.kyHieu = c.kyHieu
  return out
}

const datBieuThuc = (c: CotBaoCao, moi: string, giuPhepTinh: boolean): CotBaoCao => {
  if (!giuPhepTinh && c.kieu !== 'ky') {
    if (!moi.trim()) return veCotDong(c)
    return {
      ...c,
      kieu: 'phepTinh',
      bieuThuc: moi,
      dinhDang: c.dinhDang ?? 'so',
      congDon: c.kieu === 'phepTinh' ? c.congDon : true,
    }
  }
  return { ...c, bieuThuc: moi }
}

const chepCot = (ds: readonly CotBaoCao[], dungMacDinh = true): CotBaoCao[] => {
  const banSao = JSON.parse(JSON.stringify(ds.length || !dungMacDinh ? ds : COT_MAC_DINH)) as CotBaoCao[]
  return dungMacDinh
    ? banSao.map(c => (c.kieu === 'phepTinh' && !(c.bieuThuc ?? '').trim() ? veCotDong(c) : c))
    : banSao
}

function loiCongDon(c: CotBaoCao): string {
  return c.kieu === 'phepTinh' && c.dinhDang === 'phanTram' && Boolean(c.congDon)
    ? 'Tỷ lệ % không cộng dồn được'
    : ''
}

function loiCongThuc(ds: readonly CotBaoCao[], c: CotBaoCao): string {
  const loi = loiCot(ds, c)
  return loi === 'Tỷ lệ % không cộng dồn được' ? '' : loi
}

function moTaNgan(ds: readonly CotBaoCao[], c: CotBaoCao, soTp: number): string {
  if (c.kieu === 'ky') return 'Cột gốc của báo cáo'
  if (c.kieu === 'dong') return soTp ? `Lấy số từ ${soTp} thành phần` : 'Chưa gắn thành phần hay công thức'
  const bt = (c.bieuThuc ?? '').trim()
  if (!bt) return 'Chưa có công thức'
  return loiCongThuc(ds, c) || loiCongDon(c) || '= ' + docCongThuc(ds, bt)
}

function fmtPhanTram(v: number): string {
  const r = Math.round(v * 10) / 10
  return `${r.toLocaleString(locSo(), { maximumFractionDigits: 1 })}%`
}

function dinhDangSo(c: CotBaoCao, v: number | null | undefined): string {
  if (typeof v !== 'number' || Number.isNaN(v)) return '0'
  return c.dinhDang === 'phanTram' ? fmtPhanTram(v) : money(v)
}

function useKeoTha(ds: readonly string[], doi: (moi: string[]) => void) {
  const [keo, setKeo] = useState<string | null>(null)
  const [dich, setDich] = useState<{ id: string; sau: boolean } | null>(null)
  const keoRef = useRef<string | null>(null)

  const xong = () => {
    keoRef.current = null
    setKeo(null)
    setDich(null)
  }

  const props = (k: string) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLDivElement>) => {
      keoRef.current = k
      setKeo(k)
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', k)
    },
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      const dangKeo = keoRef.current ?? keo
      if (!dangKeo || dangKeo === k) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      const sau = ds.indexOf(dangKeo) < ds.indexOf(k)
      setDich(prev => (prev?.id === k && prev.sau === sau ? prev : { id: k, sau }))
    },
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      const dangKeo = keoRef.current ?? keo ?? (e.dataTransfer.getData('text/plain') || null)
      if (dangKeo && dangKeo !== k && ds.includes(dangKeo)) {
        const moi = ds.filter(x => x !== dangKeo)
        const i = moi.indexOf(k)
        if (i !== -1) {
          // Kéo xuống đặt sau dòng đích, kéo lên đặt trước dòng đích
          moi.splice(ds.indexOf(dangKeo) < ds.indexOf(k) ? i + 1 : i, 0, dangKeo)
          doi(moi)
        }
      }
      xong()
    },
    onDragEnd: xong,
  })

  return { props, keo, dich }
}

function TayKeoCot() {
  return (
    <svg className="t1059-keo" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="5.5" cy="3.5" r="1.25" />
      <circle cx="10.5" cy="3.5" r="1.25" />
      <circle cx="5.5" cy="8" r="1.25" />
      <circle cx="10.5" cy="8" r="1.25" />
      <circle cx="5.5" cy="12.5" r="1.25" />
      <circle cx="10.5" cy="12.5" r="1.25" />
    </svg>
  )
}

export function HopCauHinhCot({ tenBaoCao, mau, ky, cheDo, cotGoc, tinhThu, cotChon, onApDung, onHuy }: HopCauHinhCotProps) {
  const laBaoCaoThuong = Boolean(cotGoc)
  const nguonCot = cotGoc ?? (mau?.cot.length ? mau.cot : COT_MAC_DINH)
  const [ds, setDs] = useState<CotBaoCao[]>(() => chepCot(nguonCot, !cotGoc))
  const [chonId, setChonId] = useState<string>(() => {
    if (cotChon) {
      const khop = nguonCot.find(c => c.id === cotChon || c.ma === cotChon)
      if (khop) return khop.id
    }
    return nguonCot.find(c => c.kieu === 'phepTinh')?.id ?? nguonCot[0]?.id ?? ''
  })
  const [anCotTat, setAnCotTat] = useState(false)
  const [bangHam, setBangHam] = useState(false)
  const [colErr, setColErr] = useState('')
  const [goiY, setGoiY] = useState<{ ds: CotBaoCao[]; len: number; idx: number }>({ ds: [], len: 0, idx: 0 })

  const ctRef = useRef<HTMLInputElement>(null)
  const tenRef = useRef<HTMLInputElement>(null)
  const errRef = useRef<HTMLDivElement>(null)
  const sumErrRef = useRef<HTMLDivElement>(null)
  const bangHamRef = useRef<HTMLDivElement>(null)
  const dangItemRef = useRef<HTMLDivElement>(null)

  const col = ds.find(c => c.id === chonId) ?? ds.find(c => c.kieu === 'phepTinh') ?? ds[0]
  const dsKy = ds.filter(c => c.kieu === 'ky' || c.kieu === 'dong')
  const dsTinh = ds.filter(c => c.kieu === 'phepTinh')
  const maMoi = maCotMoi(ds)

  const kqThu = useMemo(() => {
    if (cotGoc || !mau?.dong.length || !ky || !cheDo) return null
    try {
      return tinhBaoCao({ ...mau, cot: ds }, ky, cheDo)
    } catch {
      return null
    }
  }, [cotGoc, mau, ds, ky, cheDo])

  const capNhatCot = (id: string, fn: (c: CotBaoCao) => CotBaoCao) => {
    setDs(prev => prev.map(c => (c.id === id ? fn(c) : c)))
    setColErr('')
  }

  const chonCot = (id: string) => {
    setChonId(id)
    setColErr('')
    setGoiY({ ds: [], len: 0, idx: 0 })
  }

  const capNhatGoiY = (id: string, val: string, pos: number, dsMoi: CotBaoCao[]) => {
    const m = val.slice(0, pos).match(/([A-Za-zÀ-ỹđĐ_][A-Za-z0-9À-ỹđĐ_ ]*)$/)
    const q = m ? m[1].trim() : ''
    const tim = q ? goiYMa(dsMoi, q).filter(c => c.id !== id) : []
    if (!tim.length || (tim.length === 1 && tim[0].ma.toLowerCase() === fold(q))) {
      setGoiY({ ds: [], len: 0, idx: 0 })
      return
    }
    setGoiY({ ds: tim.slice(0, 6), len: m ? m[1].length : 0, idx: 0 })
  }

  const onGoCt = (id: string, el: HTMLInputElement) => {
    const val = el.value
    const pos = el.selectionStart ?? val.length
    const dsMoi = ds.map(c => (c.id === id ? datBieuThuc(c, val, laBaoCaoThuong) : c))
    setDs(dsMoi)
    setColErr('')
    capNhatGoiY(id, val, pos, dsMoi)
  }

  const chonGoiY = (id: string, ma: string) => {
    const el = ctRef.current
    if (!el) return
    const pos = el.selectionStart ?? el.value.length
    const moi = el.value.slice(0, pos - goiY.len) + ma + ' ' + el.value.slice(pos)
    const p = pos - goiY.len + ma.length + 1
    setGoiY({ ds: [], len: 0, idx: 0 })
    capNhatCot(id, c => datBieuThuc(c, moi, laBaoCaoThuong))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(p, p)
    })
  }

  const onPhimCt = (ev: React.KeyboardEvent<HTMLInputElement>, id: string) => {
    if (!goiY.ds.length) return
    if (ev.key === 'ArrowDown') {
      ev.preventDefault()
      setGoiY(g => ({ ...g, idx: (g.idx + 1) % g.ds.length }))
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault()
      setGoiY(g => ({ ...g, idx: (g.idx - 1 + g.ds.length) % g.ds.length }))
    } else if (ev.key === 'Enter') {
      ev.preventDefault()
      const c = goiY.ds[goiY.idx] ?? goiY.ds[0]
      if (c) chonGoiY(id, c.ma)
    } else if (ev.key === 'Escape') {
      ev.preventDefault()
      ev.stopPropagation()
      setGoiY({ ds: [], len: 0, idx: 0 })
    }
  }

  const chenChip = (id: string, txt: string) => {
    const el = ctRef.current
    const val = col?.bieuThuc ?? ''
    const dangGo = el && document.activeElement === el
    const a = dangGo ? (el.selectionStart ?? val.length) : val.length
    const b = dangGo ? (el.selectionEnd ?? a) : a
    const truoc = val.slice(0, a)
    const sau = val.slice(b)
    const ham = /\($/.test(txt) && txt.length > 1
    let them = txt
    if (truoc && !/[\s(]$/.test(truoc) && txt !== ')' && txt !== ';') them = ' ' + them
    if (!ham && txt !== '(') them += ' '
    const moi = truoc + them + (ham ? ')' : '') + sau
    const p = a + them.length
    const dsMoi = ds.map(c => (c.id === id ? datBieuThuc(c, moi, laBaoCaoThuong) : c))
    setDs(dsMoi)
    setColErr('')
    setGoiY({ ds: [], len: 0, idx: 0 })
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      el.setSelectionRange(p, p)
    })
  }

  const demThanhPhanCot = (maCot: string): number =>
    (mau?.dong ?? []).reduce(
      (tong, d) => tong + (d.thanhPhan?.filter(tp => tp.cot === maCot).length ?? 0) + (d.nhapTay?.[maCot] ? 1 : 0),
      0,
    )

  const themCot = () => {
    if (!maMoi) {
      setColErr(
        laBaoCaoThuong
          ? 'Báo cáo đã đủ 99 cột tính. Xoá bớt cột không dùng rồi thêm lại.'
          : 'Báo cáo đã đủ 99 cột. Xoá bớt cột không dùng rồi thêm lại.',
      )
      return
    }
    const so = Number(maMoi.slice(1))
    const cotMoi: CotBaoCao = laBaoCaoThuong
      ? {
          id: maMoi,
          ma: maMoi,
          ten: `Cột tính ${so}`,
          kieu: 'phepTinh',
          bieuThuc: '',
          dinhDang: 'so',
          hien: true,
          congDon: true,
        }
      : {
          id: maMoi,
          ma: maMoi,
          ten: `Cột ${maMoi}`,
          kieu: 'dong',
          dinhDang: 'so',
          hien: true,
        }
    setDs(prev => [...prev, cotMoi])
    setChonId(cotMoi.id)
    setColErr('')
    setGoiY({ ds: [], len: 0, idx: 0 })
    requestAnimationFrame(() => tenRef.current?.select())
  }

  const xoaCot = (target: CotBaoCao) => {
    if (target.kieu === 'dong' && demThanhPhanCot(target.ma) > 0) return
    const dung = [
      ...cotDangDung(ds, target.ma),
      ...(target.kyHieu ? cotDangDung(ds, target.kyHieu) : []),
    ].filter((x, i, arr) => x.id !== target.id && arr.findIndex(y => y.id === x.id) === i)
    if (dung.length) {
      setColErr(`Cột ${dung.map(x => x.ma).join(', ')} đang dùng ${target.ma} trong công thức. Sửa công thức đó trước rồi mới xoá ${target.ma}.`)
      return
    }
    const conLai = ds.filter(x => x.id !== target.id)
    setDs(conLai)
    setChonId(conLai.find(c => c.kieu === 'phepTinh')?.id ?? conLai[0]?.id ?? '')
    setColErr('')
    setGoiY({ ds: [], len: 0, idx: 0 })
  }

  const apDung = () => {
    const loi = ds.find(c => c.kieu === 'phepTinh' && Boolean(loiCot(ds, c)))
    if (loi) {
      const msg = loiCot(ds, loi)
      setChonId(loi.id)
      if (msg === 'Tỷ lệ % không cộng dồn được') {
        setColErr('')
        requestAnimationFrame(() => {
          dangItemRef.current?.scrollIntoView({ block: 'nearest' })
          sumErrRef.current?.scrollIntoView({ block: 'nearest' })
        })
      } else {
        setColErr(`Cột ${loi.ma} chưa có công thức đúng (${msg}). Sửa công thức hoặc xoá cột này.`)
        requestAnimationFrame(() => {
          dangItemRef.current?.scrollIntoView({ block: 'nearest' })
          errRef.current?.scrollIntoView({ block: 'nearest' })
        })
      }
      return
    }
    onApDung(ds)
  }

  const doiThuTu = (thuTuMoi: string[]) => {
    setDs(prev => {
      const byId = new Map(prev.map(c => [c.id, c]))
      const moi = thuTuMoi.map(id => byId.get(id)).filter((c): c is CotBaoCao => Boolean(c))
      for (const c of prev) {
        if (!thuTuMoi.includes(c.id)) moi.push(c)
      }
      return moi
    })
  }

  const keo = useKeoTha(ds.map(c => c.id), doiThuTu)

  const dongThu = useMemo(() => {
    if (!col) return null
    if (tinhThu) {
      const kq = tinhThu(col, ds)
      return kq ? { nhan: kq.nhan, val: kq.giaTri } : null
    }
    if (!kqThu || !mau) return null
    const dsDong = mau.dong.filter(d => d.kieu !== 'tieuDe' && !d.an)
    const r =
      dsDong.find(d => {
        const v = kqThu.giaTri[d.id]?.[col.id]
        return typeof v === 'number' && v !== 0
      }) ??
      dsDong.find(d => typeof kqThu.giaTri[d.id]?.[col.id] === 'number') ??
      dsDong[0]
    if (!r) return null
    return { nhan: `${r.ma ? `${r.ma} ` : ''}${r.ten}`, val: kqThu.giaTri[r.id]?.[col.id] ?? null }
  }, [col, ds, tinhThu, kqThu, mau])

  const tat = ds.filter(c => !(laBaoCaoThuong && c.kieu === 'ky') && !c.hien).length
  const hienThi = ds.filter(
    c => !anCotTat || (laBaoCaoThuong && c.kieu === 'ky') || c.hien || c.id === col?.id || (c.kieu === 'phepTinh' && Boolean(loiCot(ds, c))),
  )

  const bt = col?.bieuThuc ?? ''
  const loiCt = col && col.kieu === 'phepTinh' && bt.trim() ? loiCongThuc(ds, col) : ''
  const loiSum = col ? loiCongDon(col) : ''

  return createPortal(
    <div className="overlay t1059-overlay">
      <div className="t1059-modal" role="dialog" aria-modal="true" aria-labelledby="t1059-cot-title">
        <div className="pn-dau t1059-modal-h">
          <div>
            <h3 id="t1059-cot-title">Cấu hình cột</h3>
            <small className="muted">{tenBaoCao}</small>
          </div>
          <button type="button" className="icon-btn" onClick={onHuy} aria-label="Đóng">
            <Icon n="x" />
          </button>
        </div>

        <div className="t1059-body">
          <div className="t1059-list">
            <div className="t1059-cl-h">
              <span>
                Cột báo cáo
                <small>{ds.length}/99 cột</small>
              </span>
              {tat > 0 && (
                <button
                  type="button"
                  className="t1059-gon"
                  aria-expanded={!anCotTat}
                  onClick={() => setAnCotTat(v => !v)}
                >
                  {anCotTat ? `Hiện ${tat} cột tắt` : 'Ẩn cột tắt'}
                  <Icon n={anCotTat ? 'chevd' : 'chevu'} className="ic sm" />
                </button>
              )}
            </div>
            {hienThi.map(c => {
              const boQuaCongTac = laBaoCaoThuong && c.kieu === 'ky'
              const coLoi = c.kieu === 'phepTinh' && Boolean(loiCot(ds, c))
              const dangChon = c.id === col?.id
              const dangKeo = keo.keo === c.id
              const dichCls = keo.dich?.id === c.id ? (keo.dich.sau ? ' dich-duoi' : ' dich-tren') : ''
              return (
                <div
                  key={c.id}
                  ref={dangChon ? dangItemRef : undefined}
                  className={`t1059-item${dangChon ? ' dang' : ''}${c.hien || boQuaCongTac ? '' : ' off'}${coLoi ? ' loi' : ''}${dangKeo ? ' dang-keo' : ''}${dichCls}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => chonCot(c.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      chonCot(c.id)
                    }
                  }}
                  {...keo.props(c.id)}
                >
                  <TayKeoCot />
                  <span className={`t1059-ma${c.kieu === 'phepTinh' ? ' calc' : ''}`}>{c.ma}</span>
                  <span className="t1059-txt">
                    <b>{c.ten}</b>
                    <small className={coLoi ? 'loi' : ''}>{moTaNgan(ds, c, demThanhPhanCot(c.ma))}</small>
                  </span>
                  {!boQuaCongTac && (
                    <button
                      type="button"
                      className={`t1059-sw${c.hien ? ' on' : ''}`}
                      role="switch"
                      aria-checked={c.hien}
                      aria-label={`Hiện cột ${c.ma} trên báo cáo`}
                      onClick={e => {
                        e.stopPropagation()
                        capNhatCot(c.id, x => ({ ...x, hien: !x.hien }))
                      }}
                    >
                      <span />
                    </button>
                  )}
                </div>
              )
            })}
            <button type="button" className="t1059-add" disabled={!maMoi} onClick={themCot}>
              + Thêm cột
            </button>
          </div>

          <div className="t1059-ed">
            {col && (laBaoCaoThuong && col.kieu !== 'phepTinh' ? (
              <>
                <div className="t1059-ce-h">
                  <span className="t1059-ma lg">{col.ma}</span>
                  <div className="t1059-ce-name">{col.ten}</div>
                </div>
                <p className="t1059-ce-p">
                  Cột số mặc định của báo cáo. Ẩn hiện và đổi tên cột ở nút Tuỳ chỉnh › Cột hiển thị.
                </p>
                <p className="t1059-ce-p muted">
                  Cột tính dùng số của cột này bằng mã <code>{col.ma}</code>.
                </p>
              </>
            ) : (
              (() => {
                const soTp = demThanhPhanCot(col.ma)
                const khoaCt = col.kieu === 'dong' && soTp > 0
                const laPhepTinh = col.kieu === 'phepTinh'
                return (
                  <>
                    <div className="t1059-ce-h">
                      <span className={`t1059-ma lg${laPhepTinh ? ' calc' : ''}`}>{col.ma}</span>
                      <input
                        ref={tenRef}
                        id="ce-ten"
                        className="inp t1059-ce-ten"
                        aria-label="Tên cột"
                        value={col.ten}
                        onChange={e => capNhatCot(col.id, x => ({ ...x, ten: e.target.value }))}
                        onBlur={e => {
                          if (!e.target.value.trim()) capNhatCot(col.id, x => ({ ...x, ten: x.ma }))
                        }}
                      />
                      <button
                        type="button"
                        className="t1059-ce-xoa"
                        aria-label={`Xoá cột ${col.ma}`}
                        disabled={khoaCt}
                        title={khoaCt ? `Còn ${soTp} thành phần hoặc dòng nhập tay ghi vào cột này` : 'Xoá cột'}
                        onClick={() => xoaCot(col)}
                      >
                        <Icon n="trash" className="ic" />
                      </button>
                    </div>

                    {colErr && (
                      <div ref={errRef} className="t1059-err">
                        {colErr}
                      </div>
                    )}

                    {khoaCt || col.kieu === 'ky' ? (
                      <>
                        <div className="t1059-ce-lbl">Số hiệu cột trên mẫu in</div>
                        <input
                          id="ce-kyhieu"
                          className="inp t1059-ce-kh"
                          aria-label="Số hiệu cột trên mẫu in"
                          placeholder="Vd: 4, 5…"
                          value={col.kyHieu ?? ''}
                          onChange={e => {
                            const v = e.target.value
                            capNhatCot(col.id, x => ({ ...x, kyHieu: v || undefined }))
                          }}
                          onBlur={e => {
                            const v = e.target.value.trim()
                            capNhatCot(col.id, x => ({ ...x, kyHieu: v || undefined }))
                          }}
                        />
                        <p className="t1059-ce-p muted">
                          Số in ở hàng ngay dưới tiêu đề cột trên mẫu Thông tư, vd 1, 2, 3. Không ảnh hưởng số liệu.
                        </p>
                        <div className="t1059-ce-on">
                          <button
                            type="button"
                            className={`t1059-sw${col.hien ? ' on' : ''}`}
                            role="switch"
                            aria-checked={col.hien}
                            aria-label={`Hiện cột ${col.ma} trên báo cáo`}
                            onClick={() => capNhatCot(col.id, x => ({ ...x, hien: !x.hien }))}
                          >
                            <span />
                          </button>
                          <span>{col.hien ? 'Đang hiện trên báo cáo' : 'Đang ẩn khỏi báo cáo'}</span>
                        </div>
                        <p className="t1059-ce-p muted">
                          Đang lấy số từ {soTp} thành phần ở lưới Chi tiết. Muốn gõ công thức cột thì xoá hết thành phần ghi {col.ma}.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="t1059-ce-lbl">Công thức</div>
                        <div className={`t1059-ct-wrap${loiCt ? ' is-err' : ''}`}>
                          <span className="t1059-ct-ma">{col.ma} =</span>
                          <input
                            ref={ctRef}
                            id="ce-ct"
                            className="inp t1059-ct-inp"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder="Bấm chọn cột và phép tính bên dưới"
                            value={bt}
                            onChange={e => onGoCt(col.id, e.currentTarget)}
                            onKeyDown={e => onPhimCt(e, col.id)}
                            onBlur={() => setTimeout(() => setGoiY({ ds: [], len: 0, idx: 0 }), 150)}
                          />
                          {goiY.ds.length > 0 && (
                            <div className="t1059-goiy">
                              {goiY.ds.map((c, i) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  className={i === goiY.idx ? 'on' : ''}
                                  onMouseDown={e => {
                                    e.preventDefault()
                                    chonGoiY(col.id, c.ma)
                                  }}
                                >
                                  <b>{c.ma}</b>
                                  <span>{c.ten}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className={`t1059-doc${loiCt ? ' loi' : ''}`}>
                          {!bt.trim() ? (
                            'Bấm chọn cột và phép tính bên dưới, hoặc gõ mã cột. Gõ chữ sẽ hiện gợi ý.'
                          ) : loiCt ? (
                            loiCt
                          ) : (
                            <>
                              <span className="t1059-doc-l">Đọc là</span>
                              <span>
                                {col.ten} = {docCongThuc(ds, bt)}
                              </span>
                              {dongThu && (
                                <span className="t1059-thu">
                                  Thử dòng {dongThu.nhan}: <b>{dinhDangSo(col, dongThu.val)}</b>
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        <div className="t1059-pal">
                          {dsKy.some(c => c.id !== col.id) && (
                            <div className="t1059-pal-r">
                              <span className="t1059-pal-l">Cột mặc định</span>
                              <div>
                                {dsKy
                                  .filter(c => c.id !== col.id)
                                  .map(c => (
                                    <button
                                      key={c.id}
                                      type="button"
                                      className="t1059-pal-b cot"
                                      onMouseDown={e => e.preventDefault()}
                                      onClick={() => chenChip(col.id, c.ma)}
                                    >
                                      <b>{c.ma}</b>
                                      <span>{c.ten}</span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          )}

                          {dsTinh.some(c => c.id !== col.id) && (
                            <div className="t1059-pal-r">
                              <span className="t1059-pal-l">Cột tính</span>
                              <div>
                                {dsTinh
                                  .filter(c => c.id !== col.id)
                                  .map(c => (
                                    <button
                                      key={c.id}
                                      type="button"
                                      className="t1059-pal-b cot calc"
                                      onMouseDown={e => e.preventDefault()}
                                      onClick={() => chenChip(col.id, c.ma)}
                                    >
                                      <b>{c.ma}</b>
                                      <span>{c.ten}</span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          )}

                          <div className="t1059-pal-r">
                            <span className="t1059-pal-l">Phép tính</span>
                            <div>
                              {PHEP_TINH.map(([t, n]) => (
                                <button
                                  key={t}
                                  type="button"
                                  className="t1059-pal-b op"
                                  onMouseDown={e => e.preventDefault()}
                                  onClick={() => chenChip(col.id, t)}
                                >
                                  {n}
                                </button>
                              ))}
                              <span className="t1059-pal-gap" />
                              {SO_SANH.map(t => (
                                <button
                                  key={t}
                                  type="button"
                                  className="t1059-pal-b op"
                                  onMouseDown={e => e.preventDefault()}
                                  onClick={() => chenChip(col.id, t)}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="t1059-pal-r">
                            <span className="t1059-pal-l">Hàm</span>
                            <div>
                              {HAM_COT.map(k => (
                                <button
                                  key={k}
                                  type="button"
                                  className="t1059-pal-b fn"
                                  title={BANG_HAM.find(r => r.cachViet.startsWith(k + '('))?.yNghia}
                                  onMouseDown={e => e.preventDefault()}
                                  onClick={() => chenChip(col.id, k + '(')}
                                >
                                  {k}
                                </button>
                              ))}
                              <button
                                type="button"
                                className="t1059-pal-xem"
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => {
                                  setBangHam(b => {
                                    const mo = !b
                                    if (mo) requestAnimationFrame(() => bangHamRef.current?.scrollIntoView({ block: 'nearest' }))
                                    return mo
                                  })
                                }}
                              >
                                {bangHam ? 'Ẩn bảng hàm' : 'Xem bảng hàm'}
                              </button>
                            </div>
                          </div>

                          {bangHam && (
                            <div ref={bangHamRef} className="t1059-bang">
                              <table>
                                <thead>
                                  <tr>
                                    <th>Cách viết</th>
                                    <th>Ý nghĩa</th>
                                    <th>Ví dụ</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {BANG_HAM.length > 0 ? (
                                    BANG_HAM.map(r => (
                                      <tr key={r.cachViet}>
                                        <td>
                                          <code>{r.cachViet}</code>
                                        </td>
                                        <td>{r.yNghia}</td>
                                        <td>
                                          <code>{r.viDu}</code>
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan={3}>Chưa có hướng dẫn bảng hàm.</td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        <div className="t1059-ce-2c">
                          <div>
                            <div className="t1059-ce-lbl">Hiện số dạng</div>
                            <div className="t1059-seg">
                              <button
                                type="button"
                                className={col.dinhDang !== 'phanTram' ? 'on' : ''}
                                onClick={() => capNhatCot(col.id, x => ({ ...x, dinhDang: 'so' }))}
                              >
                                Số tiền
                              </button>
                              <button
                                type="button"
                                className={col.dinhDang === 'phanTram' ? 'on' : ''}
                                onClick={() => capNhatCot(col.id, x => ({ ...x, dinhDang: 'phanTram' }))}
                              >
                                Tỷ lệ %
                              </button>
                            </div>
                          </div>

                          <div>
                            <div className="t1059-ce-lbl">Dòng tổng</div>
                            <div className="t1059-ce-on">
                              <button
                                type="button"
                                className={`t1059-sw${col.congDon ? ' on' : ''}`}
                                role="switch"
                                aria-checked={Boolean(col.congDon)}
                                aria-label={`Cộng dồn cột ${col.ma} ở dòng tổng`}
                                onClick={() => capNhatCot(col.id, x => ({ ...x, congDon: !x.congDon }))}
                              >
                                <span />
                              </button>
                              <span>Cộng dồn (Sum) các dòng con</span>
                            </div>
                            <p className="t1059-ce-p muted">
                              {col.congDon
                                ? 'Dòng tổng bằng tổng số của cột này ở các dòng con.'
                                : 'Dòng tổng tính lại theo công thức, trên số tổng của các cột được dùng.'}
                            </p>
                          </div>
                        </div>

                        {loiSum && (
                          <div ref={sumErrRef} id="ce-loi-sum" className="t1059-err">
                            Cột tỷ lệ % không cộng dồn được ở dòng tổng. Tắt Cộng dồn để dòng tổng tính lại theo công thức, hoặc đổi sang Số tiền.
                          </div>
                        )}
                      </>
                    )}
                  </>
                )
              })()
            ))}
          </div>
        </div>

        <div className="pn-chan t1059-modal-f">
          <span className="t1059-f-l">
            {laBaoCaoThuong ? 'Kéo tay nắm để đổi thứ tự cột. Cột tính chỉ hiện trên màn hình.' : 'Kéo tay nắm để đổi thứ tự cột. Báo cáo hiện cột theo thứ tự bên trái.'}
          </span>
          <button type="button" className="btn sm" onClick={onHuy}>
            Huỷ
          </button>
          <button type="button" className="btn pri sm" onClick={apDung}>
            Áp dụng
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
