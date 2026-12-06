// Tổng hợp › Kết chuyển (10.1.5, T1025): chạy kết chuyển cuối kỳ theo danh mục bút toán active, mỗi bút toán sinh một chứng từ ở Chứng từ khác.
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { Col, ScreenProps } from '../../types'
import { useSession } from '../../../app/session'
import { Icon } from '../../../ui/Icon'
import { Select } from '../../../ui/Dropdown'
import { Note } from '../../../ui/Page'
import { Table } from '../../../ui/Table'
import { money } from '../../../ui/format'
import { cheDoHienTai, ngayLamViec } from '../../../app/session'
import { CHI_TIET, PHUONG_PHAP, butToanActive, coKetChuyen, ghiDaChay, useBanKc } from './du-lieu'
import { ghiChungTu, kyMacDinh, maKy, nhanKy, ngayCuoiKy, thangBaoCao, thangCuaKy, tinhKetChuyen, xoaChungTuKy, type Ky, type KqKc, type LoaiKy } from './sinh'
import { DanhMucKetChuyen } from './DanhMuc'
import '../../../styles/ket-chuyen.css'

type Pha = 'chua' | 'chay' | 'xong'
const daChay = new Map<string, KqKc[]>()   // kết quả chạy của từng kỳ trong phiên, để vào lại màn vẫn thấy

const TT_CHIP: Record<string, [string, string]> = {
  chua: ['Chưa chạy', 'kc-st-chua'], cho: ['Chờ chạy', 'kc-st-chua'], dang: ['Đang chạy…', 'kc-st-dang'], xong: ['Hoàn thành', 'kc-st-xong'], khong: ['Không có số dư', 'kc-st-khong'],
}

export function KetChuyen(_p: ScreenProps) {
  const { s, toast } = useSession()
  const cd = s.cheDo
  const loai: LoaiKy = s.kyKetChuyen?.[s.donVi] ?? 'thang'
  const [ky, setKy] = useState<Ky>(() => kyMacDinh(loai))
  const [pha, setPha] = useState<Pha>('chua')
  const [cur, setCur] = useState(-1)
  const [kq, setKq] = useState<KqKc[]>([])
  const [xem, setXem] = useState<KqKc | null>(null)
  const [hoiXoa, setHoiXoa] = useState(false)
  const [mo, setMo] = useState(false)   // danh mục bút toán
  const hen = useRef<number | undefined>(undefined)
  const [cao, setCao] = useState(window.innerHeight)   // bảng cuộn trong khung, phần chọn kỳ phía trên đứng yên
  useEffect(() => { const f = () => setCao(window.innerHeight); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  useBanKc()
  const ds = butToanActive(cd)

  // Đổi kiểu kỳ ở Cấu hình chung thì chọn lại kỳ mặc định của kiểu đó
  useEffect(() => { setKy(kyMacDinh(loai)) }, [loai])
  // Đổi kỳ: lấy kết quả đã chạy của kỳ đó nếu có
  useEffect(() => {
    window.clearInterval(hen.current)
    const c = daChay.get(maKy(ky))
    setKq(c ?? []); setPha(c ? 'xong' : 'chua'); setCur(-1)
  }, [ky])
  useEffect(() => () => window.clearInterval(hen.current), [])

  const dsKy = useMemo(() => thangCuaKy(ky), [ky])
  if (!coKetChuyen(cd)) {
    return (
      <div className="page kc"><div className="kc-dau"><h1>Kết chuyển cuối kỳ</h1></div>
        <Note kind="warn" icon="alert">Chế độ {cheDoHienTai(s).ngan} chưa có bút toán kết chuyển tự động. Màn này dùng cho chế độ TT99 và TT133 của gói Pro.</Note></div>
    )
  }
  if (mo) return <DanhMucKetChuyen onDong={() => setMo(false)} />

  const ngay = ngayCuoiKy(ky)
  const chayLai = pha === 'xong'
  const chay = () => {
    if (!ds.length) { toast('Chưa có bút toán nào active, vào Thiết lập bút toán để bật', { loai: 'loi' }); return }
    const kqMoi = tinhKetChuyen(cd, ky, ds)
    setKq(kqMoi); setPha('chay'); setCur(0)
    let i = 0
    hen.current = window.setInterval(() => {
      i++
      if (i < kqMoi.length) { setCur(i); return }
      window.clearInterval(hen.current)
      const ra = ghiChungTu(cd, ky, kqMoi)
      daChay.set(maKy(ky), ra); ghiDaChay(ds.map(b => b.id))
      setKq(ra); setPha('xong'); setCur(-1)
      const n = ra.filter(r => r.so).length
      toast(`Đã kết chuyển ${nhanKy(ky)}: ${n} chứng từ, ${ra.length - n} bút toán không có số dư`)
    }, 380)
  }
  const xoa = () => {
    xoaChungTuKy(ky); daChay.delete(maKy(ky)); setKq([]); setPha('chua'); setHoiXoa(false)
    toast(`Đã xoá chứng từ kết chuyển ${nhanKy(ky)}`)
  }
  const trangThai = (i: number) => pha === 'chua' ? 'chua' : pha === 'xong' ? (kq[i]?.so ? 'xong' : 'khong') : i < cur ? (kq[i].dong.length ? 'xong' : 'khong') : i === cur ? 'dang' : 'cho'
  const daXong = pha === 'chay' ? cur : kq.length
  const soCt = kq.filter(r => r.so).length
  const loiNhuan = kq.find(r => r.bt.cuoi)?.tien ?? 0
  const moBaoCao = () => window.open(`${location.origin}${location.pathname}#/app/tong-hop/10-2-1?ky=${thangBaoCao(ky)}`, '_blank', 'noopener')

  const cotBang: Col[] = [
    { k: 'kc', t: 'KC', c: true, w: 52 }, { k: 'ten', t: 'Bút toán' }, { k: 'tk', t: 'TK nguồn → đích', cls: 'code', w: 150 }, { k: 'pp', t: 'Phương pháp', w: 120 },
    { k: 'ct', t: 'Chi tiết theo', r: r => String(r.ct) || <span className="muted">Không</span> },
    { k: 'tt', t: 'Trạng thái', w: 140, r: r => { const [nhan, cls] = TT_CHIP[String(r._tt)]; return <span className={`kc-st ${cls}`}>{nhan}</span> } },
    { k: 'so', t: 'Chứng từ', w: 130, r: r => { const x = r._r as KqKc | undefined; return x?.so && pha !== 'chay' ? <button className="kc-link" onClick={() => setXem(x)}>{x.so}</button> : <span className="muted">—</span> } },
    { k: 'tien', t: 'Số tiền', num: true, w: 140, r: r => { const x = r._r as KqKc | undefined; return x?.so && r._tt !== 'dang' && r._tt !== 'cho' ? money(x.tien) : <span className="muted">—</span> } },
  ]
  const buoc = [
    { t: 'Chọn kỳ', k: 'xong' }, { t: 'Chạy kết chuyển', k: pha === 'xong' ? 'xong' : pha === 'chay' ? 'dang' : 'now' },
    { t: 'Kiểm tra chứng từ', k: pha === 'xong' ? 'now' : '' },
  ]
  // Không chọn được kỳ trước ngày bắt đầu làm việc trên hệ thống
  const [, tm, tn] = (ngayLamViec(s).match(/(\d+)\/(\d+)\/(\d+)/) ?? []).map(Number)
  const namBd = tn || 2026, thangBd = tm || 1
  const kyHopLe = (k: Ky) => k.nam > namBd || (k.nam === namBd && (k.loai === 'nam' || (k.loai === 'thang' ? k.so : 3 * k.so) >= thangBd))
  const doiKy = (k: Ky) => {
    if (kyHopLe(k)) { setKy(k); return }
    const dau = k.loai === 'thang' ? thangBd : Math.ceil(thangBd / 3)
    setKy({ ...k, so: k.loai === 'nam' ? 0 : dau })
  }
  const dsNam = Array.from({ length: Math.max(2026, namBd) - namBd + 1 }, (_, i) => namBd + i)
  const kyChon = (
    <div className="kc-ky">
      {ky.loai === 'thang' && <Select className="inp" aria-label="Tháng" value={String(ky.so)} onChange={e => doiKy({ ...ky, so: Number(e.target.value) })}
        ds={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => ({ v: String(m), t: `Tháng ${m}`, off: !kyHopLe({ ...ky, so: m }) }))} />}
      {ky.loai === 'quy' && <Select className="inp" aria-label="Quý" value={String(ky.so)} onChange={e => doiKy({ ...ky, so: Number(e.target.value) })}
        ds={[1, 2, 3, 4].map(q => ({ v: String(q), t: `Quý ${q}`, off: !kyHopLe({ ...ky, so: q }) }))} />}
      <Select className="inp" aria-label="Năm" value={String(ky.nam)} onChange={e => doiKy({ ...ky, nam: Number(e.target.value) })} ds={dsNam.map(n => ({ v: String(n), t: `Năm ${n}` }))} />
    </div>
  )

  return (
    <div className="page kc">
      <div className="kc-co-dinh">
      <div className="kc-dau">
        <h1>Kết chuyển cuối kỳ</h1>
        <ol className="kc-buoc" aria-label="Tiến trình kết chuyển">
          {buoc.map((b, i) => (
            <li key={b.t} className={`kc-b ${b.k}`}>
              {i > 0 && <span className="kc-noi" />}
              <span className="kc-so">{b.k === 'xong' ? <Icon n="check" className="ic sm" /> : i + 1}</span>
              {i === 2 && pha === 'xong' ? <Link to="/app/tong-hop/chung-tu-khac">{b.t}</Link> : b.t}
            </li>
          ))}
          <li className="kc-b kc-bc">
            <button type="button" className="kc-link" disabled={pha !== 'xong'} onClick={moBaoCao} title={pha === 'xong' ? 'Mở bảng cân đối số phát sinh của kỳ ở tab mới' : 'Có sau khi chạy kết chuyển xong'}>
              Xem báo cáo<Icon n="chevr" className="ic sm" />
            </button>
          </li>
        </ol>
      </div>

      <div className="kc-the">
        <div className="kc-the-tren">
          <div><label>Kỳ kết chuyển</label>{kyChon}</div>
          <div className="kc-ngay">Ngày chứng từ <b>{ngay}</b></div>
          <div className="kc-ngay"><Link to="/app/he-thong/cau-hinh" className="kc-link">Thay đổi kỳ kết chuyển</Link></div>
          <span className="grow" />
          <button className="btn pri" onClick={chay} disabled={pha === 'chay'} data-hd="chayKc">
            <Icon n={chayLai ? 'refresh' : 'play'} className="ic sm" />{chayLai ? 'Chạy lại' : 'Chạy kết chuyển'}
          </button>
          <button className="btn" onClick={() => setHoiXoa(true)} disabled={pha !== 'xong' || !soCt} data-hd="xoaKc"><Icon n="trash" className="ic sm" />Xoá kết chuyển</button>
        </div>
        {pha !== 'chua' && <div className="kc-tin">
          <span>{pha === 'xong' ? `Đã kết chuyển ${nhanKy(ky)}: ${soCt} chứng từ${loiNhuan ? `, lợi nhuận sau thuế ${money(loiNhuan)} đ` : ''}.`
            : pha === 'chay' ? `Đang kết chuyển ${nhanKy(ky)}…` : ''}</span>
        </div>}
        <div className="kc-mota">{ds.length} bút toán active sẽ chạy theo thứ tự kết chuyển.</div>
        <div className="kc-tien"><span className="kc-thanh"><i style={{ width: `${ds.length ? Math.round(daXong * 100 / ds.length) : 0}%` }} /></span>
          <small>{daXong}/{ds.length} bút toán</small></div>
        {!dsKy.length && <Note kind="warn" icon="alert">Kỳ {nhanKy(ky)} chưa có số liệu sổ cái, các bút toán sẽ không có số dư.</Note>}
      </div>

      <div className="kc-luoi-dau"><b>Danh sách bút toán kết chuyển</b><span className="grow" />
        <button className="kc-link" onClick={() => setMo(true)}>Thiết lập bút toán</button></div>
      </div>

      <Table keDoc motDong maxH={Math.max(260, cao - 340)} cols={cotBang} rows={ds.map((b, i) => ({ id: b.id, kc: i + 1, ten: b.ten, tk: `${b.tuTk} → ${b.denTk}`, pp: PHUONG_PHAP[b.pp],
        ct: b.chiTiet.map(c => CHI_TIET[c]).join(', '), _tt: trangThai(i), _r: kq[i] }))} />
      {!ds.length && <Note kind="gray">Chưa có bút toán active. Bấm Thiết lập bút toán để bật.</Note>}

      {xem && createPortal(
        <div className="overlay ds-hop-nen" onMouseDown={e => { if (e.target === e.currentTarget) setXem(null) }} onKeyDown={e => { if (e.key === 'Escape') setXem(null) }}>
          <div className="ds-hop kc-hop" role="dialog" aria-modal="true" aria-label={`Chứng từ ${xem.so}`}>
            <div className="ds-hop-dau"><b>Chứng từ {xem.so}</b><span className="grow" /><button type="button" className="btn ghost sm" onClick={() => setXem(null)} autoFocus title="Đóng"><Icon n="x" className="ic sm" /></button></div>
            <div className="kc-hop-than">
              <p className="muted">{xem.bt.ten} · ngày {ngay} · lý do nghiệp vụ Kết chuyển cuối kỳ</p>
              <Table keDoc motDong cols={[{ k: 'ten', t: 'Diễn giải' }, { k: 'no', t: 'Tk Nợ', w: 80 }, { k: 'co', t: 'Tk Có', w: 80 }, { k: 'tien', t: 'Số tiền', num: true, w: 130 }]}
                rows={xem.dong.map((d, i) => ({ id: String(i), ten: d.ten, no: d.tkNo, co: d.tkCo, tien: money(d.tien) }))} sum={{ ten: 'Tổng', tien: money(xem.tien) }} />
              <Link className="kc-link" to="/app/tong-hop/chung-tu-khac" onClick={() => setXem(null)}>Mở ở Chứng từ khác</Link>
            </div>
          </div>
        </div>, document.body)}
      {hoiXoa && createPortal(
        <div className="overlay ds-hop-nen" onMouseDown={e => { if (e.target === e.currentTarget) setHoiXoa(false) }}>
          <div className="ds-hop ds-hop-nho" role="dialog" aria-modal="true" aria-label="Xoá kết chuyển">
            <div className="ds-hop-dau"><b>Xoá kết chuyển {nhanKy(ky)}?</b></div>
            <div className="kc-hop-than"><p>Xoá tất cả {soCt} chứng từ kết chuyển của {nhanKy(ky)} ở Chứng từ khác. Chạy lại kết chuyển để sinh chứng từ mới.</p>
              <div className="kc-hop-nut"><button className="btn" onClick={() => setHoiXoa(false)}>Không xoá</button><button className="btn acc" onClick={xoa} autoFocus>Xoá</button></div></div>
          </div>
        </div>, document.body)}
    </div>
  )
}
