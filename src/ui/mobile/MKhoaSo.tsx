import { useEffect, useState, type FC } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { ScreenProps } from '../../modules/types'
import { donViHienTai, useSession } from '../../app/session'
import { anNgoaiGoi, coTrongGoi } from '../../app/plan'
import {
  CUA_HANG,
  KY_KHOA_SO,
  KY_MO,
  LICH_SU_KHOA_SO,
  khoaSoCuaHang,
  khoaSoDenCua,
  kySau,
  kyTruoc,
  type CuaHang,
  type KyKhoa,
  type LichSuKhoaSo,
} from '../../data/mock'
import { mocKhoaSo, nhanKy, thangCuaNam, ttThang } from '../../modules/tong-hop/KhoaSoStandard'
import { Icon } from '../Icon'
import { MKhoaSoGoiPro } from './MKhoaSoGoiPro'
import { moneyD } from '../format'
import { MChon, type MChonMuc } from './MChon'
import { soLieuKiemKe } from '../../modules/home/khoStandard'
import { tonQuyTheoSo } from '../../modules/home/LichSuQuy'
import { useChoGhiTang } from '../../modules/ccdc/GhiTangHangLoat'
import { tinhToanTongQuan } from '../../modules/home/chiSo'
import { canKiemKeCuoiThang, cnChuaKiemKe } from '../../modules/home/chi-phi-nvl'
import { HopChotTonHt } from '../../modules/home/HopChotTonHt'

const soKy = (k: KyKhoa) => k.nam * 100 + k.thang
const sanSang = (den: KyKhoa) => soKy(kySau(den)) < soKy(KY_MO)
const coCh = (x: LichSuKhoaSo, c: CuaHang) => !x.ch || x.ch === 'Tất cả cửa hàng' || x.ch === c.ten || x.ch.split(', ').includes(c.ngan)
const lanKhoa = (c: CuaHang, k: KyKhoa) => LICH_SU_KHOA_SO.find(x => x.ky === nhanKy(k) && x.viec === 'Khoá sổ' && coCh(x, c))
const tenCh = (ids: string[]) => ids.length === CUA_HANG.length ? 'tất cả cửa hàng' : CUA_HANG.filter(c => ids.includes(c.id)).map(c => c.ten).join(', ')
const nguonDen = (ids: string[]) => (ids.length ? CUA_HANG.filter(c => ids.includes(c.id)) : CUA_HANG).map(c => khoaSoDenCua(c.id))
const dsKyKhoa = (ids: string[]): KyKhoa[] => {
  const thapNhat = nguonDen(ids).reduce((a, b) => (soKy(b) < soKy(a) ? b : a))
  const ds: KyKhoa[] = []
  for (let k = kySau(thapNhat); soKy(k) < soKy(KY_MO); k = kySau(k)) ds.unshift(k)
  return ds
}
const dsKyMo = (ids: string[]): KyKhoa[] => {
  const dsHopLe = nguonDen(ids).filter(k => k.nam > 0 && k.thang > 0)
  if (!dsHopLe.length) return []
  const caoNhat = dsHopLe.reduce((a, b) => (soKy(b) > soKy(a) ? b : a))
  const ds: KyKhoa[] = []
  for (let k = caoNhat; ds.length < 12 && k.nam > 0; k = kyTruoc(k)) ds.push(k)
  return ds
}
const mocChonChu = (ids: string[]) => CUA_HANG
  .filter(c => ids.includes(c.id))
  .map(c => {
    const d = khoaSoDenCua(c.id)
    return d.nam > 0 && d.thang > 0 ? `${c.ten} đang khoá tới ${nhanKy(d)}` : `${c.ten} chưa khoá tháng nào`
  })
  .join(', ')

type HopStandard =
  | { loai: 'khoa'; ky: KyKhoa }
  | { loai: 'mo'; ky: KyKhoa }
  | { loai: 'den' }
  | { loai: 'moDen' }
  | { loai: 'lichSu' }

export const MKhoaSo: FC<ScreenProps> = () => {
  const { s } = useSession()
  return s.goi === 'S' ? <MKhoaSoStandard /> : s.goi === 'PR' ? <MKhoaSoGoiPro /> : <MKhoaSoPro />
}

/** Khoá sổ gói Standard trên điện thoại: đồng bộ dữ liệu, luật khoá/mở với KhoaSoStandard.tsx (T1047) */
function MKhoaSoStandard() {
  const { s } = useSession()
  const [, veLai] = useState(0)
  const [nam, setNam] = useState(KY_MO.nam)
  const [chId, setChId] = useState(() => (CUA_HANG.find(c => c.id === s.cuaHang) ?? CUA_HANG[0]).id)
  const [moNam, setMoNam] = useState(false)
  const [moCh, setMoCh] = useState(false)
  const [hop, setHop] = useState<HopStandard | null>(null)
  const [phaiEl, setPhaiEl] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setPhaiEl(document.getElementById('m-thanh-tren-phai-slot'))
  }, [])

  useEffect(() => {
    const on = () => veLai(x => x + 1)
    window.addEventListener('iacc-khoa-so', on)
    return () => window.removeEventListener('iacc-khoa-so', on)
  }, [])

  const ch = CUA_HANG.find(x => x.id === chId) ?? CUA_HANG[0]
  const den = khoaSoDenCua(ch.id)
  const dong = thangCuaNam(nam)
  const coKhoaDuoc = CUA_HANG.some(x => sanSang(khoaSoDenCua(x.id)))
  const dongHop = () => setHop(null)

  const dsNam: MChonMuc[] = [KY_MO.nam, KY_MO.nam - 1].map(n => ({ k: String(n), ten: `Năm ${n}` }))
  const dsCh: MChonMuc[] = CUA_HANG.map(x => ({ k: x.id, ten: x.ten }))

  return (
    <div className="m-ks-std">
      {phaiEl && createPortal(
        <button
          type="button"
          className="m-thanh-tren-nut-loc m-ks-nut-ls"
          onClick={() => setHop({ loai: 'lichSu' })}
          aria-label="Lịch sử khoá sổ"
          title="Lịch sử khoá sổ"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5M12 7v5l3 2" />
          </svg>
        </button>,
        phaiEl,
      )}

      <div className="m-ks-loc-hang">
        <button type="button" className="m-ks-chip" onClick={() => setMoNam(true)}>
          <span>Năm {nam}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <button type="button" className="m-ks-chip m-ks-chip-ch" onClick={() => setMoCh(true)}>
          <span className="m-ks-chip-chu">Cửa hàng: {ch.ten}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      <div className="m-ks-than">
        <div className="m-ks-dai">
          <span className="m-ks-dai-ic" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <span className="m-ks-dai-nd">
            <b className="m-ks-dai-tieu">
              {den.nam > 0 && den.thang > 0
                ? `Đã khoá sổ đến hết tháng ${String(den.thang).padStart(2, '0')}/${den.nam}`
                : 'Chưa khoá sổ tháng nào'}
            </b>
            <span className="m-ks-dai-phu">Tháng đã khoá không thêm, sửa, xoá chứng từ được.</span>
          </span>
        </div>

        <div className="m-ks-ds">
          {dong.map(k => {
            const tt = ttThang(den, k)
            const laChua = tt === 'duoc' || tt === 'chua'
            const laKhoaCuoi = tt === 'khoa' && soKy(k) === soKy(den)
            const l = tt === 'khoa' ? lanKhoa(ch, k) : undefined
            const pillCls = tt === 'khoa' ? 'ok' : tt === 'mo' ? 'info' : 'warn'
            const pillTen = tt === 'khoa' ? 'Đã khoá' : tt === 'mo' ? 'Đang mở' : 'Chưa khoá'
            const dongPhu = tt === 'khoa'
              ? (l ? `${l.ai} · ${l.luc}` : 'Đã khoá sổ')
              : tt === 'duoc'
                ? 'Tháng kế tiếp được khoá'
                : tt === 'chua'
                  ? 'Khoá trước các tháng sau để khoá tháng này'
                  : 'Chưa hết tháng'
            return (
              <div key={soKy(k)} className="m-ks-dong">
                <div className="m-ks-dong-trai">
                  <div className="m-ks-dong-dau">
                    <b className="m-ks-dong-ten">Tháng {String(k.thang).padStart(2, '0')}/{k.nam}</b>
                    <span className={`m-ks-pill ${pillCls}`}>{pillTen}</span>
                  </div>
                  <span className="m-ks-dong-phu">{dongPhu}</span>
                </div>
                {laChua && (
                  <button type="button" className="m-ks-btn-khoa" onClick={() => setHop({ loai: 'khoa', ky: k })}>
                    Khoá sổ
                  </button>
                )}
                {laKhoaCuoi && (
                  <button type="button" className="m-ks-btn-mo" onClick={() => setHop({ loai: 'mo', ky: k })}>
                    Mở khoá
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="m-tacvu-day m-ks-day">
        <button type="button" className="btn m-ks-day-mo" onClick={() => setHop({ loai: 'moDen' })}>
          Mở khoá hàng loạt
        </button>
        <button type="button" className="btn m-ks-day-khoa" disabled={!coKhoaDuoc} onClick={() => setHop({ loai: 'den' })}>
          Khoá sổ hàng loạt
        </button>
      </div>

      <MChon
        mo={moNam}
        onDong={() => setMoNam(false)}
        tieuDe="Chọn năm"
        ds={dsNam}
        chon={String(nam)}
        onChon={v => setNam(Number(v))}
      />
      <MChon
        mo={moCh}
        onDong={() => setMoCh(false)}
        tieuDe="Chọn cửa hàng"
        ds={dsCh}
        chon={ch.id}
        onChon={v => setChId(v)}
      />

      {hop?.loai === 'khoa' && <MSheetKhoa ch={ch} ky={hop.ky} onDong={dongHop} />}
      {hop?.loai === 'mo' && <MSheetMo ch={ch} ky={hop.ky} onDong={dongHop} />}
      {hop?.loai === 'den' && <MSheetKhoaHangLoat onDong={dongHop} />}
      {hop?.loai === 'moDen' && <MSheetMoHangLoat onDong={dongHop} />}
      {hop?.loai === 'lichSu' && <MSheetLichSu onDong={dongHop} />}
    </div>
  )
}

function MSheetKhoa({ ch, ky, onDong }: { ch: CuaHang; ky: KyKhoa; onDong: () => void }) {
  const { s, toast } = useSession()
  const [moChot, setMoChot] = useState(false)
  const ids = [ch.id]
  const truoc: KyKhoa[] = []
  for (let k = kySau(khoaSoDenCua(ch.id)); soKy(k) < soKy(ky); k = kySau(k)) truoc.push(k)
  const canKk = canKiemKeCuoiThang(s, ky.thang)
  const cnsChuaKk = cnChuaKiemKe(ky.thang, ids)
  const kk = soLieuKiemKe(ky.thang, new Set([ch.ten]))
  const tonQuy = tonQuyTheoSo(ky.thang, ids).reduce((a, r) => a + r.cuoi, 0)
  const cho = useChoGhiTang(soKy(ky))
  const pbThang = tinhToanTongQuan(ky.thang === KY_MO.thang ? 'thang-nay' : 'thang-truoc', ids, s.cheDo, ky.thang).cpPhanBo
  const phieuCho: number = 3
  const kkXong = canKk ? cnsChuaKk.length === 0 : kk.chuaKiem.length === 0
  const buoc = [
    {
      xong: kkXong,
      ten: 'Kiểm kê cuối tháng',
      phu: canKk
        ? (cnsChuaKk.length ? `Chưa kiểm kê: ${ch.ten}` : `Đã kiểm kê, lệch ${kk.thieu + kk.thua} mặt hàng`)
        : (kk.chuaKiem.length ? `Chưa kiểm kê: ${kk.chuaKiem.join(', ')}` : `Đã kiểm kê, lệch ${kk.thieu + kk.thua} mặt hàng`),
      to: '/app/kho/5-1-10',
    },
    { xong: true, ten: 'Phân bổ chi phí trong tháng', phu: `Đã phân bổ ${moneyD(pbThang)}`, to: '/app/ccdc/8-1-1' },
    { xong: cho.so === 0, ten: 'Chi phí chờ phân bổ chưa ghi tăng thẻ', phu: cho.so ? `Còn ${cho.so} khoản · ${moneyD(cho.tong)}` : 'Không còn khoản nào', to: '/app/ccdc/8-1-1' },
    { xong: true, ten: 'Đối chiếu tồn quỹ cuối tháng', phu: `Tồn quỹ ${moneyD(tonQuy)}`, to: `/app/trang-chu/lich-su-quy?quy=tat-ca&thang=${ky.thang}` },
    { xong: phieuCho === 0, ten: 'Phiếu thu, chi FABi chờ xử lý', phu: `Còn ${phieuCho} phiếu chờ gán phương thức thanh toán`, to: '/app/danh-muc/1-12?tich=1' },
  ]
  const soXong = buoc.filter(b => b.xong).length
  const khoa = () => {
    while (soKy(khoaSoDenCua(ch.id)) < soKy(ky)) khoaSoCuaHang(ids, false, 'Khoá sổ', s.ten)
    toast(`Đã khoá sổ ${truoc.length ? `đến hết tháng ${nhanKy(ky)}` : `tháng ${nhanKy(ky)}`}, ${ch.ten}`)
    onDong()
  }
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau">
          <b>Khoá sổ tháng {nhanKy(ky)}</b>
          <span className="m-ks-sheet-phu">{ch.ten} · {soXong}/{buoc.length} bước đã xong</span>
        </div>
        <div className="m-ks-sheet-than">
          {truoc.length > 0 && (
            <div className="m-tacvu-ks-note warn">
              Tháng {truoc.map(nhanKy).join(', ')} chưa khoá sổ. Khoá tháng {nhanKy(ky)} thì khoá luôn các tháng này.
            </div>
          )}
          <div className="m-tacvu-bc-ds">
            {buoc.map(b => {
              const laKkChuaXong = !b.xong && b.ten === 'Kiểm kê cuối tháng' && canKk
              return (
                <div key={b.ten} className={`m-tacvu-bc-dong${!b.xong ? ' mo' : ''}`}>
                  <span className={`m-tacvu-bc-ic ${b.xong ? 'ok' : 'now'}`}>
                    {b.xong ? <Icon n="check" className="ic sm" /> : null}
                  </span>
                  <div className="m-tacvu-bc-info" style={{ flex: 1 }}>
                    <span className="m-tacvu-bc-ten">{b.ten}</span>
                    <span className="m-tacvu-bc-sub">{b.phu}</span>
                    {laKkChuaXong && (
                      <div className="m-ks-bc-nut-doc">
                        <button type="button" className="btn sm nhat" onClick={() => setMoChot(true)}>Chốt theo tồn hệ thống</button>
                        <Link to="/app/kho/5-1-10/moi" className="btn sm pri" onClick={onDong}>Lập phiếu kiểm kê</Link>
                      </div>
                    )}
                  </div>
                  {b.to && !laKkChuaXong && (
                    <Link to={b.to} className="btn sm ghost" onClick={onDong}>Xem</Link>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn m-ks-day-khoa" onClick={khoa}>Khoá sổ tháng {ky.thang}</button>
        </div>
        {moChot && <HopChotTonHt thang={ky.thang} cns={cnsChuaKk} onDong={() => setMoChot(false)} />}
      </div>
    </div>
  )
}

function MSheetMo({ ch, ky, onDong }: { ch: CuaHang; ky: KyKhoa; onDong: () => void }) {
  const { s, toast } = useSession()
  const [lyDo, setLyDo] = useState('')
  const l = lanKhoa(ch, ky)
  const mo = () => {
    if (!lyDo.trim()) { toast('Nhập lý do mở khoá', { loai: 'loi' }); return }
    khoaSoCuaHang([ch.id], true, `Mở khoá, lý do: ${lyDo.trim()}`, s.ten)
    toast(`Đã mở khoá tháng ${nhanKy(ky)}, ${ch.ten}`)
    onDong()
  }
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau">
          <b>Mở khoá tháng {nhanKy(ky)}?</b>
          <span className="m-ks-sheet-phu">{ch.ten}{l ? ` · Khoá lúc ${l.luc}` : ''}</span>
        </div>
        <div className="m-ks-sheet-than">
          <p className="m-ks-sheet-mota">Chứng từ tháng {ky.thang} sửa, xoá được lại. Báo cáo đã nộp có thể khác số trên phần mềm.</p>
          <label className="m-ks-nhan" htmlFor="m-ks-ly-do">Lý do mở khoá</label>
          <textarea
            id="m-ks-ly-do"
            className="inp m-ks-textarea"
            rows={3}
            placeholder={`Vd bổ sung hoá đơn điện tháng ${ky.thang}`}
            value={lyDo}
            onChange={e => setLyDo(e.target.value)}
          />
        </div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn m-ks-day-khoa" onClick={mo}>Mở khoá tháng {ky.thang}</button>
        </div>
      </div>
    </div>
  )
}

function MSheetKhoaHangLoat({ onDong }: { onDong: () => void }) {
  const { s, toast } = useSession()
  const [chon, setChon] = useState<string[]>(() => CUA_HANG.filter(c => sanSang(khoaSoDenCua(c.id))).map(c => c.id))
  const dsKy = dsKyKhoa(chon)
  const [dich, setDich] = useState(() => (dsKy[0] ? soKy(dsKy[0]) : 0))
  const toggle = (id: string) => {
    const moi = chon.includes(id) ? chon.filter(x => x !== id) : [...chon, id]
    setChon(moi)
    const ds = dsKyKhoa(moi)
    if (!ds.some(k => soKy(k) === dich)) setDich(ds[0] ? soKy(ds[0]) : 0)
  }
  const kyDich = dsKy.find(k => soKy(k) === dich) ?? dsKy[0]
  const seKhoa = chon.filter(id => {
    if (!kyDich) return false
    return soKy(kySau(khoaSoDenCua(id))) <= soKy(kyDich)
  })
  const mocChon = mocChonChu(chon)
  const khoa = () => {
    if (!seKhoa.length || !kyDich) { toast('Chọn cửa hàng cần khoá', { loai: 'loi' }); return }
    const dichSo = soKy(kyDich)
    for (;;) {
      const con = seKhoa.filter(id => soKy(khoaSoDenCua(id)) < dichSo)
      if (!con.length) break
      khoaSoCuaHang(con, false, 'Khoá sổ', s.ten)
    }
    toast(`Đã khoá sổ đến hết tháng ${nhanKy(kyDich)}, ${tenCh(seKhoa)}`)
    onDong()
  }
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau">
          <b>Khoá sổ hàng loạt</b>
          <span className="m-ks-sheet-phu">Chọn cửa hàng và tháng cần khoá</span>
        </div>
        <div className="m-ks-sheet-than">
          <div className="m-ks-nhan">Cửa hàng</div>
          <div className="m-ks-ch-ds">
            {CUA_HANG.map(c => (
              <label key={c.id} className="m-ks-ch-muc">
                <input type="checkbox" checked={chon.includes(c.id)} onChange={() => toggle(c.id)} />
                <span>{c.ten}</span>
                <small>Khoá tới {nhanKy(khoaSoDenCua(c.id))}</small>
              </label>
            ))}
          </div>
          <label className="m-ks-nhan" htmlFor="m-ks-hl-den">Khoá đến hết tháng</label>
          <select
            id="m-ks-hl-den"
            className="inp m-ks-select"
            disabled={!dsKy.length}
            value={kyDich ? String(soKy(kyDich)) : ''}
            onChange={e => setDich(Number(e.target.value))}
          >
            {dsKy.length ? dsKy.map(k => <option key={soKy(k)} value={String(soKy(k))}>Tháng {nhanKy(k)}</option>) : <option value="">Đã khoá hết các tháng</option>}
          </select>
          {mocChon && <p className="m-ks-sheet-mota">{mocChon}</p>}
        </div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn m-ks-day-khoa" disabled={!seKhoa.length || !kyDich} onClick={khoa}>
            Khoá {seKhoa.length} cửa hàng
          </button>
        </div>
      </div>
    </div>
  )
}

function MSheetMoHangLoat({ onDong }: { onDong: () => void }) {
  const { s, toast } = useSession()
  const [chon, setChon] = useState<string[]>([])
  const dsKy = dsKyMo(chon)
  const [tu, setTu] = useState(() => (dsKy[0] ? soKy(dsKy[0]) : 0))
  const [lyDo, setLyDo] = useState('')
  const toggle = (id: string) => {
    const moi = chon.includes(id) ? chon.filter(x => x !== id) : [...chon, id]
    setChon(moi)
    const ds = dsKyMo(moi)
    if (!ds.some(k => soKy(k) === tu)) setTu(ds[0] ? soKy(ds[0]) : 0)
  }
  const kyTu = dsKy.find(k => soKy(k) === tu) ?? dsKy[0]
  const seMo = chon.filter(id => {
    if (!kyTu) return false
    const d = khoaSoDenCua(id)
    return d.nam > 0 && d.thang > 0 && soKy(d) >= soKy(kyTu)
  })
  const mocChon = mocChonChu(chon)
  const mo = () => {
    if (!seMo.length || !kyTu) { toast('Chọn cửa hàng cần mở khoá', { loai: 'loi' }); return }
    if (!lyDo.trim()) { toast('Nhập lý do mở khoá', { loai: 'loi' }); return }
    const tuSo = soKy(kyTu)
    for (;;) {
      const con = seMo.filter(id => soKy(khoaSoDenCua(id)) >= tuSo)
      if (!con.length) break
      khoaSoCuaHang(con, true, `Mở khoá, lý do: ${lyDo.trim()}`, s.ten)
    }
    toast(`Đã mở khoá từ tháng ${nhanKy(kyTu)}, ${tenCh(seMo)}`)
    onDong()
  }
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau">
          <b>Mở khoá hàng loạt</b>
          <span className="m-ks-sheet-phu">Chứng từ từ tháng chọn trở về sau sửa, xoá được lại</span>
        </div>
        <div className="m-ks-sheet-than">
          <div className="m-ks-nhan">Cửa hàng</div>
          <div className="m-ks-ch-ds">
            {CUA_HANG.map(c => (
              <label key={c.id} className="m-ks-ch-muc">
                <input type="checkbox" checked={chon.includes(c.id)} onChange={() => toggle(c.id)} />
                <span>{c.ten}</span>
                <small>Khoá tới {nhanKy(khoaSoDenCua(c.id))}</small>
              </label>
            ))}
          </div>
          <label className="m-ks-nhan" htmlFor="m-ks-hl-tu">Mở khoá từ tháng</label>
          <select
            id="m-ks-hl-tu"
            className="inp m-ks-select"
            disabled={!dsKy.length}
            value={kyTu ? String(soKy(kyTu)) : ''}
            onChange={e => setTu(Number(e.target.value))}
          >
            {dsKy.length ? dsKy.map(k => <option key={soKy(k)} value={String(soKy(k))}>Tháng {nhanKy(k)}</option>) : <option value="">Chưa khoá tháng nào</option>}
          </select>
          {mocChon && <p className="m-ks-sheet-mota">{mocChon}</p>}
          <label className="m-ks-nhan" htmlFor="m-ks-hl-lydo">Lý do mở khoá</label>
          <textarea
            id="m-ks-hl-lydo"
            className="inp m-ks-textarea"
            rows={2}
            placeholder={kyTu ? `Vd bổ sung hoá đơn điện tháng ${kyTu.thang}` : 'Vd bổ sung hoá đơn điện'}
            value={lyDo}
            onChange={e => setLyDo(e.target.value)}
          />
        </div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn m-ks-day-khoa" onClick={mo}>
            Mở khoá {seMo.length} cửa hàng
          </button>
        </div>
      </div>
    </div>
  )
}

function MSheetLichSu({ onDong }: { onDong: () => void }) {
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau">
          <b>Lịch sử khoá sổ</b>
          <span className="m-ks-sheet-phu">{LICH_SU_KHOA_SO.length} lượt thao tác</span>
        </div>
        <div className="m-ks-sheet-than">
          <div className="m-tacvu-nk-ds">
            {LICH_SU_KHOA_SO.map((ls, idx) => (
              <div key={idx} className="m-tacvu-nk-dong">
                <div className="m-tacvu-nk-trai">
                  <span className="m-tacvu-nk-nd">{ls.viec} · kỳ {ls.ky}</span>
                  <span className="m-tacvu-nk-luc">{ls.ch ? `${ls.ch} · ` : ''}{ls.ai} · {ls.luc}</span>
                </div>
                <span className={`m-ks-pill ${ls.viec.startsWith('Khoá') ? 'ok' : 'warn'}`}>
                  {ls.viec.startsWith('Khoá') ? 'Khoá sổ' : 'Mở khoá'}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>Đóng</button>
        </div>
      </div>
    </div>
  )
}

function MKhoaSoPro() {
  const { s, toast } = useSession()
  const dv = donViHienTai(s)
  const { pham } = mocKhoaSo(s.cuaHang)

  // ── 2. Logic cho gói khác (Standard, Plus, Pro theo CuoiKy.tsx) ──
  const [khoaPro, setKhoaPro] = useState(false)
  const [moChonKy, setMoChonKy] = useState(false)
  const [kyChonPro, setKyChonPro] = useState(`Tháng ${KY_KHOA_SO.thang}/${KY_KHOA_SO.nam}`)

  const coKiem = coTrongGoi('10.1.4', s.goi)
  const coKc = coTrongGoi('10.1.5', s.goi)

  const buocPro: [string, string, string, boolean][] = [
    ['done', 'Đồng bộ đủ dữ liệu bán hàng tháng 9', '30/30 ngày từ FABi', true],
    ['done', 'Đối soát doanh thu với sổ', 'Khớp 100%', true],
    ['now', 'Tính giá vốn cuối kỳ', 'Chưa chạy bản chính thức', true],
    ['', 'Phân bổ CCDC, chi phí trả trước', '6 khoản phân bổ', true],
    ['', 'Kiểm tra cuối kỳ', coKiem ? '1 lỗi, 1 cảnh báo' : 'Có từ gói Pro', coKiem],
    ['', 'Kết chuyển lãi lỗ', coKc ? 'Kết chuyển 632, 642, 511 sang 911' : 'Có từ gói Pro', coKc],
  ]

  const dsBuocPro = anNgoaiGoi(s.goi) ? buocPro.filter(b => b[3]) : buocPro

  const dsKyPro: MChonMuc[] = [
    { k: 'Tháng 9/2026', ten: 'Tháng 9/2026', moTa: 'Khoá sổ đến 30/09/2026' },
    { k: 'Tháng 10/2026', ten: 'Tháng 10/2026', moTa: 'Khoá sổ đến 31/10/2026' },
    { k: 'Tháng 11/2026', ten: 'Tháng 11/2026', moTa: 'Khoá sổ đến 30/11/2026' },
    { k: 'Tháng 12/2026', ten: 'Tháng 12/2026', moTa: 'Khoá sổ đến 31/12/2026' },
  ]

  const onBatKhoaPro = () => {
    if (khoaPro) {
      setKhoaPro(false)
      toast('Đã mở khoá kỳ 9/2026')
    } else {
      setKhoaPro(true)
      toast('Đã khoá sổ kỳ 9/2026')
    }
  }

  const lichSuPro = [
    ...(khoaPro ? [{ ky: '9/2026', viec: 'Khoá sổ', ai: s.ten, luc: '07/10/2026' }] : []),
    { ky: '8/2026', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '05/09/2026' },
    { ky: '7/2026', viec: 'Mở khoá, lý do: bổ sung hoá đơn điện', ai: 'Trần Thu Hà', luc: '12/08/2026' },
    { ky: '7/2026', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '06/08/2026' },
  ]

  return (
    <div className="m-tacvu">
      {/* 1. Thẻ thông tin kỳ & trạng thái */}
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Kỳ khoá sổ & Trạng thái</div>
        <div className="m-tacvu-cd-ds">
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Đơn vị</span>
            <div className="m-tacvu-cd-tri">
              <span>{dv.ten}</span>
            </div>
          </div>
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Cửa hàng</span>
            <div className="m-tacvu-cd-tri">
              <span>{pham}</span>
            </div>
          </div>

          <div className="m-tacvu-cd-dong" onClick={() => setMoChonKy(true)}>
            <span className="m-tacvu-cd-nhan">Kỳ khoá sổ</span>
            <div className="m-tacvu-cd-tri">
              <span>{kyChonPro}</span>
              <Icon n="chevr" className="ic sm" />
            </div>
          </div>
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Trạng thái</span>
            <span className={`m-tacvu-badge ${khoaPro ? 'err' : 'ok'}`}>
              {khoaPro ? 'Đã khoá' : 'Đang mở'}
            </span>
          </div>
        </div>

        <div className={`m-tacvu-ks-note ${khoaPro ? 'ok' : 'warn'}`}>
          {khoaPro
            ? 'Kỳ 9/2026 đã khoá lúc 07/10/2026. Chứng từ trong kỳ không sửa được. Sai sót phát hiện sau thì lập bút toán điều chỉnh ở kỳ đang mở.'
            : 'Khoá sổ khi chưa làm đủ các bước thì báo cáo tài chính kỳ 9 có thể sai. Vẫn khoá được, hệ thống ghi lại người khoá và thời điểm.'}
        </div>
      </div>

      {/* 3. Thẻ các bước kiểm tra */}
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">{`Các bước khoá sổ ${kyChonPro}`}</div>

        <div className="m-tacvu-bc-ds">
          {dsBuocPro.map(([st, b, sub, ok]) => (
            <div key={b} className={`m-tacvu-bc-dong${!ok ? ' mo' : ''}`}>
              <span className={`m-tacvu-bc-ic ${khoaPro || st === 'done' ? 'ok' : st === 'now' ? 'now' : ''}`}>
                {(khoaPro || st === 'done') ? <Icon n="check" className="ic sm" /> : null}
              </span>
              <div className="m-tacvu-bc-info">
                <span className="m-tacvu-bc-ten">{b}</span>
                <span className="m-tacvu-bc-sub">{sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Thẻ lịch sử khoá sổ */}
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Lịch sử khoá sổ</div>
        <div className="m-tacvu-nk-ds">
          {lichSuPro.map((ls, idx) => (
            <div key={idx} className="m-tacvu-nk-dong">
              <div className="m-tacvu-nk-trai">
                <span className="m-tacvu-nk-nd">{ls.viec} kỳ {ls.ky}</span>
                <span className="m-tacvu-nk-luc">{ls.ai} · {ls.luc}</span>
              </div>
              <span className={`m-tacvu-badge ${ls.viec === 'Khoá sổ' ? 'err' : 'ok'}`}>
                {ls.viec.startsWith('Khoá') ? 'Khoá sổ' : 'Mở khoá'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Nút thao tác dưới chân */}
      <div className="m-tacvu-day" style={{ gap: 10 }}>
        <button
          type="button"
          className={`m-tacvu-btn-thuc-hien btn ${khoaPro ? '' : 'acc'}`}
          onClick={onBatKhoaPro}
        >
          <Icon n="lock" className="ic sm" />
          <span>{khoaPro ? 'Mở khoá kỳ' : `Khoá sổ ${kyChonPro}`}</span>
        </button>
      </div>

      {/* Popup chọn kỳ (gói khác) */}
      <MChon
        mo={moChonKy}
        onDong={() => setMoChonKy(false)}
        tieuDe="Chọn kỳ khoá sổ"
        ds={dsKyPro}
        chon={kyChonPro}
        onChon={k => setKyChonPro(k)}
      />
    </div>
  )
}
