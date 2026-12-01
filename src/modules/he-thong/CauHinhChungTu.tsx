// Cấu hình kế toán, tab Chứng từ: cột trái chọn loại chứng từ (tìm, nhóm thu gọn), cột phải xem Tuỳ chọn, Cách đánh số chung, Số chứng từ theo cửa hàng; sửa trong hộp nổi. Chỉ có trên bản web.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { dsCuaHang, useSession } from '../../app/session'
import { Popover, Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { HOM_NAY } from '../../data/mock'
import { demPhieu, useDaXoa } from '../../ui/generic/daXoa'
import {
  CAU_HINH_CT_MAC_DINH, DS_NGAN, DS_RESET, TEN_THANH_PHAN, THU_TU_GOC,
  chuanHoaDanhSo, cungDaySo, cungKyDanhSo, daCapMau, danhSoMacDinh, dsThanhPhan, ghepDanhSo, khoaDanhSo, khoaRieng, soDanhSo,
  type CauHinhCt, type DanhSoCt, type ThanhPhan,
} from '../../app/cau-hinh-ct'
import { dsLoaiCt, type LoaiCt } from '../../app/ds-loai-ct'

const boDau = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
const tenNgan = (v: string) => DS_NGAN.find(n => n.v === v)?.t ?? 'Không'
const pad2 = (n: number) => String(n).padStart(2, '0')
const dinhDangNgay = (d: Date) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`

function moTaGiaTri(c: DanhSoCt, m: ThanhPhan) {
  switch (m) {
    case 'tt': return c.tienTo || '—'
    case 'ch': return 'Mã cửa hàng'
    case 'nam': return c.namDang === 'YYYY' ? `4 chữ số (${HOM_NAY.getFullYear()})` : `2 chữ số (${String(HOM_NAY.getFullYear()).slice(2)})`
    case 'thang': return `2 chữ số (${pad2(HOM_NAY.getMonth() + 1)})`
    case 'ngay': return `2 chữ số (${pad2(HOM_NAY.getDate())})`
    case 'stt': return `Tối thiểu ${c.doDai} chữ số`
    case 'ht': return c.hauTo || '—'
  }
}

function kyHienTai(reset: DanhSoCt['reset']) {
  if (reset === 'ngay') return `Ngày ${dinhDangNgay(HOM_NAY)}`
  if (reset === 'thang') return `Tháng ${pad2(HOM_NAY.getMonth() + 1)}/${HOM_NAY.getFullYear()}`
  if (reset === 'nam') return `Năm ${HOM_NAY.getFullYear()}`
  return 'Tăng liên tục'
}

function dongChanKySau(ds: DanhSoCt, maCh: string) {
  if (ds.reset === 'khong') return null
  const y = HOM_NAY.getFullYear()
  const m = HOM_NAY.getMonth()
  const d = HOM_NAY.getDate()
  const ngaySau = ds.reset === 'ngay' ? new Date(y, m, d + 1) : ds.reset === 'thang' ? new Date(y, m + 1, 1) : new Date(y + 1, 0, 1)
  const nhan = ds.reset === 'ngay'
    ? `ngày ${dinhDangNgay(ngaySau)}`
    : ds.reset === 'thang'
      ? `tháng ${pad2(ngaySau.getMonth() + 1)}/${ngaySau.getFullYear()}`
      : `năm ${ngaySau.getFullYear()}`
  return `Sang ${nhan} số thứ tự về 1: ${soDanhSo(ds, ngaySau, maCh, 1)}`
}

function Vi({ c, ngay, maCh, stt }: { c: DanhSoCt; ngay: Date; maCh: string; stt: number }) {
  return <>{ghepDanhSo(c, ngay, maCh, stt).map((p, i) => <span key={i} className={`cct-m-${p.m}`}>{p.t}</span>)}</>
}

function ChonApDung({ value, ds, onChange }: {
  value: string
  ds: { v: string; t: string; tag?: 'Chung' | 'Riêng' }[]
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const dong = useCallback(() => setOpen(false), [])
  const cur = ds.find(o => o.v === value) ?? ds[0]

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`sel inp cct-ap-sel${open ? ' open' : ''}`}
        aria-label="Áp dụng cho"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true) } }}
      >
        <span className="sel-v cct-ap-v">
          {cur?.t}
          {cur?.tag && <span className={`cct-ap-tag${cur.tag === 'Riêng' ? ' rieng' : ''}`}>{cur.tag}</span>}
        </span>
        <Icon n="chevd" className="ic sm sel-c" />
      </button>
      <Popover anchor={btn} open={open} onClose={dong} role="listbox" className="pop-sel cct-ap-pop">
        {ds.map(o => (
          <button
            key={o.v}
            data-mi
            type="button"
            role="option"
            aria-selected={o.v === value}
            className={`mi cct-ap-mi${o.v === value ? ' on' : ''}${o.tag ? '' : ' tat'}`}
            onClick={() => { onChange(o.v); setOpen(false); btn.current?.focus() }}
          >
            <span className="cct-ap-ten">{o.t}</span>
            {o.tag && <span className={`cct-ap-tag${o.tag === 'Riêng' ? ' rieng' : ''}`}>{o.tag}</span>}
            <span className="cct-ap-ok">{o.v === value && <Icon n="check" className="ic sm mi-ok" />}</span>
          </button>
        ))}
      </Popover>
    </>
  )
}

function HopSuaDanhSo({ l, cuaHangs, dsChungDaLuu, layDsRieng, onLuu, onDong }: {
  l: LoaiCt
  cuaHangs: { id: string; ten: string }[]
  dsChungDaLuu: DanhSoCt | undefined
  layDsRieng: (cnId: string) => DanhSoCt | undefined
  onLuu: (cnId: string, ds: DanhSoCt | null) => void
  onDong: () => void
}) {
  const dsChung = dsChungDaLuu ?? danhSoMacDinh(l.tt)
  const [cnChon, setCnChon] = useState('')
  const [ds, setDs] = useState<DanhSoCt>(dsChung)
  const [rieng, setRieng] = useState(false)   // cửa hàng đang chọn đặt cách riêng; tắt thì dùng cách chung, bảng chỉ xem
  const [keoM, setKeoM] = useState<ThanhPhan | null>(null)
  const [dichM, setDichM] = useState<ThanhPhan | null>(null)
  const keoRef = useRef<ThanhPhan | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('.pop:not([hidden])')) return
      e.preventDefault()
      onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong])

  const doiCn = (nextCn: string) => {
    setCnChon(nextCn)
    const daRieng = nextCn ? layDsRieng(nextCn) : undefined
    setRieng(Boolean(daRieng))
    setDs(daRieng ?? dsChung)
  }

  const doiDs = (p: Partial<DanhSoCt>) => {
    setDs(prev => ({ ...prev, ...p }))
  }

  const doiTp = (m: ThanhPhan, k: 'on' | 'ngan', v: boolean | string) => {
    setDs(prev => ({ ...prev, [k]: { ...prev[k], [m]: v } }) as DanhSoCt)
  }

  // Chung: bỏ cách riêng khi lưu, bảng hiện cách chung; Riêng: sửa từ cách riêng đã lưu hoặc bản sao cách chung
  const chonRieng = (r: boolean) => {
    setRieng(r)
    setDs(r ? (layDsRieng(cnChon) ?? dsChung) : dsChung)
  }
  const khoa = Boolean(cnChon) && !rieng

  const thuTu = useMemo(
    () => [...THU_TU_GOC].sort((a, b) => (ds.ord[a] - ds.ord[b]) || (THU_TU_GOC.indexOf(a) - THU_TU_GOC.indexOf(b))),
    [ds.ord],
  )
  const hien = useMemo(() => dsThanhPhan(ds), [ds])
  const coRiengDangChon = Boolean(cnChon) && rieng

  const dsApDung = useMemo(() => [
    { v: '', t: 'Tất cả cửa hàng (cách chung)' },
    ...cuaHangs.map(ch => {
      const rieng = ch.id === cnChon ? coRiengDangChon : Boolean(layDsRieng(ch.id))
      return { v: ch.id, t: ch.ten, tag: (rieng ? 'Riêng' : 'Chung') as 'Chung' | 'Riêng' }
    }),
  ], [cuaHangs, cnChon, coRiengDangChon, layDsRieng])

  const handleDragStart = (e: React.DragEvent, m: ThanhPhan) => {
    keoRef.current = m
    setKeoM(m)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', m)
  }

  const handleDragOver = (e: React.DragEvent, m: ThanhPhan) => {
    const src = keoRef.current ?? keoM
    if (src && src !== m) {
      e.preventDefault()
      setDichM(m)
    }
  }

  const handleDrop = (e: React.DragEvent, m: ThanhPhan) => {
    e.preventDefault()
    const src = keoRef.current ?? keoM ?? (e.dataTransfer.getData('text/plain') as ThanhPhan | '')
    if (src && src !== m) {
      const moi = thuTu.filter(x => x !== src)
      const idx = moi.indexOf(m)
      moi.splice(thuTu.indexOf(src) < thuTu.indexOf(m) ? idx + 1 : idx, 0, src)
      const ord = { ...ds.ord }
      moi.forEach((tp, i) => { ord[tp] = i + 1 })
      doiDs({ ord })
    }
    keoRef.current = null
    setKeoM(null)
    setDichM(null)
  }

  const handleDragEnd = () => {
    keoRef.current = null
    setKeoM(null)
    setDichM(null)
  }

  const maChMau = (cnChon || cuaHangs[0]?.id || 'q1').toUpperCase()

  const giaTriO = (m: ThanhPhan, bat: boolean): React.ReactNode => {
    switch (m) {
      case 'tt':
        return (
          <input
            className="inp code"
            value={ds.tienTo}
            maxLength={8}
            disabled={!bat}
            aria-label="Tiền tố"
            onChange={e => doiDs({ tienTo: e.target.value.toUpperCase().replace(/\s/g, '') })}
          />
        )
      case 'ch':
        return <span className="cct-lbl">Lấy mã cửa hàng vào số</span>
      case 'nam':
        return (
          <Select
            className="inp"
            value={ds.namDang}
            aria-label="Kiểu năm"
            disabled={!bat}
            onChange={e => doiDs({ namDang: e.target.value as DanhSoCt['namDang'] })}
            ds={[{ v: 'YY', t: '2 chữ số (26)' }, { v: 'YYYY', t: '4 chữ số (2026)' }]}
          />
        )
      case 'thang':
        return <span className="cct-lbl">2 chữ số ({pad2(HOM_NAY.getMonth() + 1)})</span>
      case 'ngay':
        return <span className="cct-lbl">2 chữ số ({pad2(HOM_NAY.getDate())})</span>
      case 'stt':
        return (
          <div className="cct-stt-hai">
            <label className="cct-do-dai">
              <input
                type="number"
                min={1}
                max={10}
                value={ds.doDai}
                aria-label="Độ dài tối thiểu"
                onChange={e => doiDs({ doDai: Math.min(10, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })}
              />
              <span>chữ số</span>
            </label>
            <Select
              className="inp"
              value={ds.reset}
              aria-label="Số thứ tự về 1"
              onChange={e => doiDs({ reset: e.target.value as DanhSoCt['reset'] })}
              ds={DS_RESET}
            />
          </div>
        )
      case 'ht':
        return (
          <input
            className="inp code"
            value={ds.hauTo}
            maxLength={8}
            placeholder="Không có"
            disabled={!bat}
            aria-label="Hậu tố"
            onChange={e => doiDs({ hauTo: e.target.value.toUpperCase().replace(/\s/g, '') })}
          />
        )
    }
  }

  return (
    <div className="overlay ds-hop-nen cct-hop-nen" onClick={onDong}>
      <div className="cct-hop" role="dialog" aria-modal="true" aria-label="Sửa cách đánh số" onClick={e => e.stopPropagation()}>
        <header className="cct-hop-dau">
          <h2>Sửa cách đánh số: {l.ten}</h2>
          <button type="button" className="cct-hop-x" aria-label="Đóng" onClick={onDong}>
            <Icon n="x" className="ic sm" />
          </button>
        </header>

        <div className="cct-hop-than">
          <div className="cct-ap-hang">
            <span className="cct-ap-nhan">Áp dụng cho</span>
            <ChonApDung value={cnChon} ds={dsApDung} onChange={doiCn} />
            {cnChon && (
              <div className="seg cct-ap-seg" role="radiogroup" aria-label="Cách đánh số của cửa hàng">
                <button type="button" role="radio" aria-checked={!rieng} className={rieng ? '' : 'on'} onClick={() => chonRieng(false)}>Dùng cách chung</button>
                <button type="button" role="radio" aria-checked={rieng} className={rieng ? 'on' : ''} onClick={() => chonRieng(true)}>Đặt cách riêng</button>
              </div>
            )}
          </div>

          <p className="cct-goi-y">
            {khoa
              ? 'Cửa hàng này dùng cách chung. Muốn sửa thì chọn Tất cả cửa hàng, hoặc bấm Đặt cách riêng.'
              : 'Kéo tay nắm ⋮⋮ để đổi thứ tự. Thành phần tắt vẫn giữ chỗ, bật lên là đúng vị trí đã xếp. Dấu ngăn đi kèm thành phần.'}
          </p>

          <div className={`cct-sua-bang${khoa ? ' khoa' : ''}`} inert={khoa}>
            <div className="cct-sua-dong cct-sua-dau">
              <span />
              <span>Bật</span>
              <span>Thành phần</span>
              <span>Giá trị</span>
              <span>Dấu ngăn sau</span>
            </div>

            {thuTu.map(m => {
              const bat = m === 'stt' || ds.on[m]
              const laCuoi = bat && hien[hien.length - 1] === m
              return (
                <div
                  key={m}
                  data-tp={m}
                  draggable
                  onDragStart={e => handleDragStart(e, m)}
                  onDragOver={e => handleDragOver(e, m)}
                  onDrop={e => handleDrop(e, m)}
                  onDragEnd={handleDragEnd}
                  className={`cct-sua-dong${!bat ? ' tat' : ''}${keoM === m ? ' dang-keo' : ''}${dichM === m ? ' dich' : ''}`}
                >
                  <span className="cct-keo" aria-label="Kéo để đổi thứ tự">
                    <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">
                      <circle cx="4" cy="3" r="1.6" />
                      <circle cx="10" cy="3" r="1.6" />
                      <circle cx="4" cy="9" r="1.6" />
                      <circle cx="10" cy="9" r="1.6" />
                      <circle cx="4" cy="15" r="1.6" />
                      <circle cx="10" cy="15" r="1.6" />
                    </svg>
                  </span>
                  <span>
                    <input
                      type="checkbox"
                      className="bat-tat"
                      checked={bat}
                      disabled={m === 'stt'}
                      aria-label={`Bật ${TEN_THANH_PHAN[m]}`}
                      onChange={e => doiTp(m, 'on', e.target.checked)}
                    />
                  </span>
                  <span className="cct-sua-ten">
                    <i className={`cct-sw cct-m-${m}`} />
                    <span>{TEN_THANH_PHAN[m]}</span>
                  </span>
                  <div className="cct-sua-gt">{giaTriO(m, bat)}</div>
                  <div className="cct-sua-dau-ngan">
                    {laCuoi
                      ? <div className="inp cct-dau-cuoi">Thành phần cuối</div>
                      : (
                        <Select
                          className="inp"
                          value={ds.ngan[m]}
                          aria-label={`Dấu ngăn sau ${TEN_THANH_PHAN[m]}`}
                          disabled={!bat}
                          onChange={e => doiTp(m, 'ngan', e.target.value)}
                          ds={DS_NGAN}
                        />
                      )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="cct-xem-truoc">
            <span className="cct-lbl">Xem trước</span>
            <span className="cct-xem-so code"><Vi c={ds} ngay={HOM_NAY} maCh={maChMau} stt={1} /></span>
            <span className="cct-lbl">Tối thiểu {ds.doDai} chữ số, chèn 0 bên trái; vượt thì tự dài ra.</span>
          </div>
        </div>

        <footer className="cct-hop-chan">
          <button type="button" className="btn ghost" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn pri" data-hd="luuCt" onClick={() => onLuu(cnChon, khoa ? null : chuanHoaDanhSo(ds))}>Lưu</button>
        </footer>
      </div>
    </div>
  )
}

export function CauHinhChungTu() {
  const { s, set, toast } = useSession()
  const nhoms = useMemo(() => dsLoaiCt(), [])
  const tat = useMemo(() => nhoms.flatMap(n => n.ds), [nhoms])
  const [chon, setChon] = useState(tat[0]?.k ?? '')
  const [tim, setTim] = useState('')
  const [moNhom, setMoNhom] = useState<Record<string, boolean>>(() => {
    const k0 = tat[0]?.k ?? ''
    const n0 = nhoms.find(n => n.ds.some(x => x.k === k0))
    return n0 ? { [n0.nhom]: true } : {}
  })
  const [moSua, setMoSua] = useState(false)

  const l: LoaiCt = tat.find(x => x.k === chon) ?? tat[0]
  const nhomChon = nhoms.find(n => n.ds.some(x => x.k === l.k))
  const man = l.k.split(':')[0]
  const { phieuMoi } = useDaXoa(man)
  const cuaHangs = useMemo(() => dsCuaHang(s), [s])

  const cau: CauHinhCt = { ...CAU_HINH_CT_MAC_DINH, ...s.cauHinhCt?.[s.donVi]?.[l.k] }
  const dsChungDaLuu = s.danhSoCt?.[s.donVi]?.[l.k]
  const dsChung: DanhSoCt = dsChungDaLuu ?? danhSoMacDinh(l.tt)
  const hien = useMemo(() => dsThanhPhan(dsChung), [dsChung])

  const doiCau = (p: Partial<CauHinhCt>) => {
    set({
      cauHinhCt: {
        ...s.cauHinhCt,
        [s.donVi]: { ...s.cauHinhCt?.[s.donVi], [l.k]: { ...cau, ...p } },
      },
    })
  }

  const luuDanhSo = (cnId: string, dsMoi: DanhSoCt | null) => {
    const dvMap = { ...s.danhSoCt?.[s.donVi] }
    if (cnId) {
      const kr = khoaRieng(l.k, cnId)
      if (dsMoi) dvMap[kr] = dsMoi
      else delete dvMap[kr]
    } else if (dsMoi) {
      dvMap[l.k] = dsMoi
    }
    set({ danhSoCt: { ...s.danhSoCt, [s.donVi]: dvMap } })
    setMoSua(false)
    toast(dsMoi ? `Đã lưu cách đánh số ${l.ten}` : `Đã dùng lại cách chung cho ${l.ten}`)
  }

  const q = boDau(tim.trim())
  const dangTim = q.length > 0
  const nhomsHien = useMemo(
    () => nhoms
      .map(n => ({ ...n, ds: dangTim ? n.ds.filter(x => boDau(x.ten).includes(q)) : n.ds }))
      .filter(n => n.ds.length > 0),
    [nhoms, dangTim, q],
  )

  const dsTuyChon: { k: keyof CauHinhCt; ten: string; moTa: string; hien: boolean }[] = [
    {
      k: 'chuaGhiSo',
      ten: 'Chưa ghi sổ khi thêm mới',
      moTa: 'Thêm mới gắn nhãn Chưa ghi sổ, chưa lên sổ sách nào.',
      hien: s.goi === 'PR',
    },
    {
      k: 'lyDo',
      ten: 'Lý do nghiệp vụ hiện ở đầu phiếu',
      moTa: 'Chọn lý do trước khi nhập chi tiết.',
      hien: Boolean(l.ly),
    },
    {
      k: 'kho',
      ten: `${l.kho} hiện ở đầu phiếu`,
      moTa: 'Chọn kho mặc định ngay ở đầu phiếu.',
      hien: Boolean(l.kho),
    },
    {
      k: 'gomThue',
      ten: 'Đơn giá mặc định bao gồm thuế',
      moTa: 'Không bật là thuế xuôi.',
      hien: Boolean(l.thue),
    },
  ]
  const tuyChonItems = dsTuyChon.filter(x => x.hien)

  const maChMau = (cuaHangs[0]?.id ?? 'q1').toUpperCase()
  const dongKySau = dongChanKySau(dsChung, maChMau)

  // Số liệu mẫu: các cửa hàng chung dãy cấp số nối nhau trong kỳ (daCapMau), cộng phiếu mới lưu trong phiên (T996)
  const idsCh = cuaHangs.map(c => c.id)
  const hangCuaHang = cuaHangs.map(ch => {
    const kds = khoaDanhSo(s, l.k, ch.id)
    const dsCh = kds?.ds ?? dsChung
    const khoaDs = kds?.khoaDs ?? `${l.k}|`
    const day = cungDaySo(s, l.k, khoaDs, idsCh)
    const loc = (r: (typeof phieuMoi)[number]) => r._khoaDs === khoaDs && cungKyDanhSo(dsCh.reset, String(r.ngay ?? ''), HOM_NAY)
    const moiDay = demPhieu(man, loc)
    const moiCh = phieuMoi.filter(r => loc(r) && r._cn === ch.id)
    const viTri = day.indexOf(ch.id)
    const sttGan = day.slice(0, viTri + 1).reduce((t, id) => t + daCapMau(l.k, id), 0)
    const ngayMau = new Date(HOM_NAY)
    if (dsCh.reset !== 'ngay') ngayMau.setDate(Math.max(1, HOM_NAY.getDate() - (day.length - 1 - viTri)))
    const daCap = daCapMau(l.k, ch.id) + moiCh.length
    const soGan = moiCh.length ? String(moiCh[0].so ?? '') : soDanhSo(dsCh, ngayMau, ch.id.toUpperCase(), sttGan)
    const ngayGan = moiCh.length && moiCh[0].ngay ? String(moiCh[0].ngay).split(' ')[0] : dinhDangNgay(ngayMau)
    const tong = day.reduce((t, id) => t + daCapMau(l.k, id), 0) + moiDay
    const soTiep = soDanhSo(dsCh, HOM_NAY, ch.id.toUpperCase(), tong + 1)
    return { id: ch.id, ten: ch.ten, rieng: kds?.rieng ?? false, daCap, soGan, ngayGan, soTiep }
  })

  return (
    <div className="cct" data-hd="cauHinhCt">
      <aside className="cct-rail-khung" aria-label="Danh sách loại chứng từ">
        <div className="cct-tim-box">
          <label className="cct-tim">
            <Icon n="search" className="ic sm" />
            <input
              type="text"
              placeholder="Tìm loại chứng từ"
              aria-label="Tìm loại chứng từ"
              value={tim}
              onChange={e => setTim(e.target.value)}
            />
          </label>
        </div>
        <nav className="cct-rail" aria-label="Loại chứng từ">
          {nhomsHien.length === 0 && <div className="cct-trong">Không có loại chứng từ khớp</div>}
          {nhomsHien.map(n => {
            const mo = dangTim || Boolean(moNhom[n.nhom])
            return (
              <div key={n.nhom} className="cct-nhom">
                <button
                  type="button"
                  className="cct-nhom-btn"
                  aria-expanded={mo}
                  onClick={() => !dangTim && setMoNhom(prev => ({ ...prev, [n.nhom]: !prev[n.nhom] }))}
                >
                  <svg className={`cct-nhom-ic${mo ? ' mo' : ''}`} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                  <span className="cct-nhom-ten">{n.nhom}</span>
                  <span className="cct-nhom-so">{n.ds.length}</span>
                </button>
                {mo && (
                  <div className="cct-nhom-ds">
                    {n.ds.map(x => (
                      <button
                        key={x.k}
                        type="button"
                        className={`cct-ct-btn${x.k === l.k ? ' on' : ''}`}
                        aria-current={x.k === l.k ? 'true' : undefined}
                        onClick={() => setChon(x.k)}
                      >
                        <span className="cct-ct-ma">{s.danhSoCt?.[s.donVi]?.[x.k]?.tienTo || x.tt}</span>
                        <span className="cct-ct-ten">{x.ten}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>

      <div className="cct-phai">
        <div className="cct-phai-dau">
          <h2>{l.ten}</h2>
          <span className="cct-nhom-phu">
            {nhomChon?.nhom ?? ''}
            {l.kenh && ` · ${l.kenh === 'tm' ? 'Tiền mặt' : 'Ngân hàng'}`}
            {l.auto && ' · Hệ thống tự sinh'}
          </span>
          <span className="grow" />
          <button type="button" className="btn pri" data-hd="suaCt" onClick={() => setMoSua(true)}>
            Sửa cách đánh số
          </button>
        </div>

        <div className="cct-hai-khung">
          <section className="cct-khung">
            <div className="cct-khung-tieu">Tuỳ chọn</div>
            <div className="cct-opts">
              {l.auto
                ? <p className="cct-lbl">Chứng từ do hệ thống tự sinh khi chạy nghiệp vụ cuối kỳ, luôn ghi sổ ngay. Chỉ cấu hình cách đánh số.</p>
                : tuyChonItems.length === 0
                  ? <p className="cct-lbl">Loại chứng từ này không có tuỳ chọn thêm, chỉ cấu hình cách đánh số.</p>
                  : tuyChonItems.map(item => (
                    <label key={item.k} className="cct-bat">
                      <input
                        type="checkbox"
                        className="bat-tat"
                        checked={cau[item.k]}
                        onChange={e => doiCau({ [item.k]: e.target.checked })}
                      />
                      <span className="cct-bat-nd">
                        <span>{item.ten}</span>
                        <small>{item.moTa}</small>
                      </span>
                    </label>
                  ))}
            </div>
          </section>

          <section className="cct-khung">
            <div className="cct-khung-dau-inline">
              <span className="cct-khung-tieu">Cách đánh số chung</span>
              <span className="cct-khung-phu">Áp dụng cho mọi cửa hàng chưa đặt cách riêng</span>
            </div>
            <div className="cct-so-mau">
              <span>Số mẫu</span>
              <b>{soDanhSo(dsChung, HOM_NAY, maChMau, 1)}</b>
            </div>
            <table className="cct-tp-tbl">
              <thead>
                <tr>
                  <th style={{ width: 130 }}>Thành phần</th>
                  <th>Giá trị</th>
                  <th style={{ width: 110 }}>Dấu ngăn sau</th>
                </tr>
              </thead>
              <tbody>
                {hien.map((m, i) => (
                  <tr key={m}>
                    <td>{i + 1}. {TEN_THANH_PHAN[m]}</td>
                    <td className={m === 'tt' || m === 'ht' ? 'code' : undefined}>{moTaGiaTri(dsChung, m)}</td>
                    <td className="muted">{i < hien.length - 1 ? tenNgan(dsChung.ngan[m]) : '—'}</td>
                  </tr>
                ))}
                <tr>
                  <td>{hien.length + 1}. Về số 1</td>
                  <td>{DS_RESET.find(r => r.v === dsChung.reset)?.t ?? 'Theo tháng'}</td>
                  <td className="muted">—</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        <section className="cct-khung cct-ch-khung">
          <div className="cct-ch-dau">
            <span className="cct-khung-tieu">Số chứng từ theo cửa hàng</span>
            <span className="cct-khung-phu">{kyHienTai(dsChung.reset)}</span>
          </div>
          <div className="cct-ch-cuon">
            <table className="cct-ch-tbl">
              <thead>
                <tr>
                  <th>Cửa hàng</th>
                  <th>Cách đánh số</th>
                  <th className="num">Đã cấp trong kỳ</th>
                  <th>Số gần nhất</th>
                  <th>Ngày</th>
                  <th>Số tiếp theo</th>
                </tr>
              </thead>
              <tbody>
                {hangCuaHang.map(r => (
                  <tr key={r.id}>
                    <td>{r.ten}</td>
                    <td className={r.rieng ? 'cct-cach-rieng' : 'muted'}>{r.rieng ? 'Riêng' : 'Chung'}</td>
                    <td className="num">{r.daCap}</td>
                    <td className={r.soGan !== '—' ? 'code' : 'muted'}>{r.soGan}</td>
                    <td className="muted">{r.ngayGan}</td>
                    <td className="cct-so-tiep code">{r.soTiep}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dongKySau && <div className="cct-ch-chan">{dongKySau}</div>}
        </section>
      </div>

      {moSua && (
        <HopSuaDanhSo
          l={l}
          cuaHangs={cuaHangs}
          dsChungDaLuu={dsChungDaLuu}
          layDsRieng={cnId => s.danhSoCt?.[s.donVi]?.[khoaRieng(l.k, cnId)]}
          onLuu={luuDanhSo}
          onDong={() => setMoSua(false)}
        />
      )}
    </div>
  )
}
