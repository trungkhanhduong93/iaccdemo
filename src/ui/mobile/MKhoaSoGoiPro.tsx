// Khoá sổ gói Pro trên điện thoại (T478): khung như gói Standard (MKhoaSo.tsx), logic dùng chung với màn web ở khoa-so-pro.ts
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { CUA_HANG, KY_MO, type KyKhoa, type PhanHeKhoa } from '../../data/mock'
import { ChonCachKhoa } from '../../modules/tong-hop/KhoaSoPro'
import { nhanKy } from '../../modules/tong-hop/KhoaSoStandard'
import {
  DS_PH, TEN_CACH, dsBuocKhoa, keoTheoTh, kyKhoaDuoc, kyMoDuoc, lichSuPro, phCanKhoa, phamVi, soKy, thangTruocChuaKhoa, theoCh, theoPh, thieuTruocTh, useKhoaSoPro,
  type KhoaSoPro,
} from '../../modules/tong-hop/khoa-so-pro'
import { Icon } from '../Icon'
import { MChon } from './MChon'

type Hop = { loai: 'khoa' | 'mo'; ky: KyKhoa } | { loai: 'khoaLoat' | 'moLoat' | 'cach' | 'lichSu' }
const MuiTen = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>

export function MKhoaSoGoiPro() {
  const q = useKhoaSoPro()
  const { cach, quyen } = q
  const [hop, setHop] = useState<Hop | null>(null)
  const [chon, setChon] = useState<'nam' | 'ch' | 'ph' | null>(null)
  const [phaiEl, setPhaiEl] = useState<HTMLElement | null>(null)
  useEffect(() => { setPhaiEl(document.getElementById('m-thanh-tren-phai-slot')) }, [])
  const dong = () => setHop(null), dongChon = () => setChon(null)
  if (!quyen.xem) return <div className="m-ks-std"><p className="m-ks-sheet-mota">Chức vụ của bạn không được xem màn Khoá sổ. Nhờ người quản trị bật quyền Xem ở Chức vụ và phân quyền.</p></div>
  return (
    <div className="m-ks-std">
      {phaiEl && createPortal(
        <button type="button" className="m-thanh-tren-nut-loc m-ks-nut-ls" onClick={() => setHop({ loai: 'lichSu' })} aria-label="Lịch sử khoá sổ" title="Lịch sử khoá sổ">
          <Icon n="clock" kieu="net" className="ic" />
        </button>, phaiEl)}
      <div className="m-ks-loc-hang">
        <button type="button" className="m-ks-chip" onClick={() => setChon('nam')}><span>Năm {q.nam}</span><MuiTen /></button>
        {theoCh(cach) && <button type="button" className="m-ks-chip m-ks-chip-ch" onClick={() => setChon('ch')}><span className="m-ks-chip-chu">{q.chs[0].ten}</span><MuiTen /></button>}
        {theoPh(cach) && <button type="button" className="m-ks-chip m-ks-chip-ch" onClick={() => setChon('ph')}><span className="m-ks-chip-chu">{q.ph === 'all' ? 'Tất cả phân hệ' : q.phs[0].ten}</span><MuiTen /></button>}
      </div>
      <div className="m-ks-than">
        <div className="m-ks-dai">
          <span className="m-ks-dai-ic" aria-hidden="true"><Icon n="lock" kieu="net" className="ic" /></span>
          <span className="m-ks-dai-nd">
            <b className="m-ks-dai-tieu">Khoá {TEN_CACH[cach]}</b>
            <span className="m-ks-dai-phu">Phiếu trong tháng đã khoá chỉ xem được.</span>
          </span>
          {quyen.lam && <button type="button" className="m-ks-btn-mo" onClick={() => setHop({ loai: 'cach' })}>Đổi</button>}
        </div>
        <div className="m-ks-ds">
          {q.hien.map(d => (
            <div key={soKy(d.k)} className="m-ks-dong">
              <div className="m-ks-dong-trai">
                <div className="m-ks-dong-dau">
                  <b className="m-ks-dong-ten">Tháng {String(d.k.thang).padStart(2, '0')}/{d.k.nam}</b>
                  <span className={`m-ks-pill ${d.mau || 'warn'}`}>{d.chu}</span>
                </div>
                <span className="m-ks-dong-phu">
                  {d.tt === 'khoa' ? (d.nguoi ? `${d.nguoi.ai} · ${d.nguoi.luc}` : 'Đã khoá sổ') : d.tt === 'mo' ? 'Chưa hết tháng'
                    : d.cho.length ? `Khoá trước: ${d.cho.map(p => p.ten).join('; ')}` : 'Chưa khoá sổ'}
                </span>
              </div>
              {quyen.lam && q.laChua(d) && !d.cho.length && <button type="button" className="m-ks-btn-khoa" onClick={() => setHop({ loai: 'khoa', ky: d.k })}>Khoá sổ</button>}
              {quyen.lam && d.moDuoc && <button type="button" className="m-ks-btn-mo" onClick={() => setHop({ loai: 'mo', ky: d.k })}>Mở khoá</button>}
            </div>
          ))}
        </div>
      </div>
      {quyen.lam && <div className="m-tacvu-day m-ks-day">
        <button type="button" className="btn m-ks-day-mo" onClick={() => setHop({ loai: 'moLoat' })}>Mở khoá hàng loạt</button>
        <button type="button" className="btn m-ks-day-khoa" onClick={() => setHop({ loai: 'khoaLoat' })}>Khoá sổ hàng loạt</button>
      </div>}
      <MChon mo={chon === 'nam'} onDong={dongChon} tieuDe="Chọn năm" ds={[KY_MO.nam, KY_MO.nam - 1].map(n => ({ k: String(n), ten: `Năm ${n}` }))} chon={String(q.nam)} onChon={v => q.setNam(Number(v))} />
      <MChon mo={chon === 'ch'} onDong={dongChon} tieuDe="Chọn cửa hàng" ds={CUA_HANG.map(c => ({ k: c.id, ten: c.ten }))} chon={q.chId} onChon={v => q.setChId(v)} />
      <MChon mo={chon === 'ph'} onDong={dongChon} tieuDe="Chọn phân hệ" ds={[{ k: 'all', ten: 'Tất cả phân hệ' }, ...DS_PH.map(p => ({ k: p.k as string, ten: p.ten }))]} chon={q.ph} onChon={v => q.setPh(v as PhanHeKhoa | 'all')} />
      {hop?.loai === 'khoa' && <TamKhoa q={q} ky={hop.ky} onDong={dong} />}
      {hop?.loai === 'mo' && <TamMo q={q} ky={hop.ky} onDong={dong} />}
      {(hop?.loai === 'khoaLoat' || hop?.loai === 'moLoat') && <TamLoat q={q} laMo={hop.loai === 'moLoat'} onDong={dong} />}
      {hop?.loai === 'cach' && <TamCach q={q} onDong={dong} />}
      {hop?.loai === 'lichSu' && <TamLichSu onDong={dong} />}
    </div>
  )
}

function Tam({ tieuDe, phu, nut, onNut, onDong, children }: { tieuDe: string; phu: string; nut?: string; onNut?: () => void; onDong: () => void; children: ReactNode }) {
  return (
    <div className="m-loc-overlay" onClick={onDong}>
      <div className="m-loc-tam m-ks-sheet" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-ks-sheet-dau"><b>{tieuDe}</b><span className="m-ks-sheet-phu">{phu}</span></div>
        <div className="m-ks-sheet-than">{children}</div>
        <div className="m-ks-sheet-chan">
          <button type="button" className="btn m-ks-day-mo" onClick={onDong}>{nut ? 'Huỷ' : 'Đóng'}</button>
          {nut && <button type="button" className="btn m-ks-day-khoa" onClick={onNut}>{nut}</button>}
        </div>
      </div>
    </div>
  )
}
type P = { q: KhoaSoPro; onDong: () => void }
const OLyDo = ({ v, dat, thang }: { v: string; dat: (x: string) => void; thang?: number }) => <>
  <label className="m-ks-nhan" htmlFor="m-ks-ly-do">Lý do mở khoá</label>
  <textarea id="m-ks-ly-do" className="inp m-ks-textarea" rows={3} placeholder={`Vd bổ sung hoá đơn điện${thang ? ` tháng ${thang}` : ''}`} value={v} onChange={e => dat(e.target.value)} />
</>

function TamKhoa({ q, ky, onDong }: P & { ky: KyKhoa }) {
  const { chs, cach } = q
  const phs = phCanKhoa(chs, q.phs, ky), buoc = dsBuocKhoa(q, chs, phs, ky), truoc = thangTruocChuaKhoa(chs, phs, ky)
  const khoa = () => {
    q.khoa(chs, phs, ky)
    q.toast(`Đã khoá sổ ${truoc.length ? 'đến hết ' : ''}tháng ${nhanKy(ky)}, ${phamVi(cach, chs, phs)}`)
    onDong()
  }
  return (
    <Tam tieuDe={`Khoá sổ tháng ${nhanKy(ky)}`} phu={`${phamVi(cach, chs, phs)} · ${buoc.filter(b => b.xong).length}/${buoc.length} bước đã xong`} nut={`Khoá sổ tháng ${ky.thang}`} onNut={khoa} onDong={onDong}>
      {truoc.length > 0 && <div className="m-tacvu-ks-note warn">Tháng {truoc.map(nhanKy).join(', ')} chưa khoá sổ. Khoá tháng {nhanKy(ky)} thì khoá luôn các tháng này.</div>}
      <div className="m-tacvu-bc-ds">
        {buoc.map(b => (
          <div key={b.ten} className={`m-tacvu-bc-dong${b.xong ? '' : ' mo'}`}>
            <span className={`m-tacvu-bc-ic ${b.xong ? 'ok' : 'now'}`}>{b.xong && <Icon n="check" className="ic sm" />}</span>
            <div className="m-tacvu-bc-info" style={{ flex: 1 }}><span className="m-tacvu-bc-ten">{b.ten}</span><span className="m-tacvu-bc-sub">{b.phu}</span></div>
            <Link to={b.to} className="btn sm ghost" onClick={onDong}>Xem</Link>
          </div>
        ))}
      </div>
    </Tam>
  )
}

function TamMo({ q, ky, onDong }: P & { ky: KyKhoa }) {
  const { chs, phs, cach } = q
  const [lyDo, setLyDo] = useState('')
  const mo = () => {
    if (!lyDo.trim()) { q.toast('Nhập lý do mở khoá', { loai: 'loi' }); return }
    q.moKhoa(chs, phs, ky, lyDo.trim())
    q.toast(`Đã mở khoá tháng ${nhanKy(ky)}, ${phamVi(cach, chs, phs)}`)
    onDong()
  }
  return (
    <Tam tieuDe={`Mở khoá tháng ${nhanKy(ky)}?`} phu={phamVi(cach, chs, phs)} nut={`Mở khoá tháng ${ky.thang}`} onNut={mo} onDong={onDong}>
      <p className="m-ks-sheet-mota">Chứng từ tháng {ky.thang} sửa, xoá được lại. Báo cáo đã nộp có thể khác số trên phần mềm.</p>
      {keoTheoTh(chs, phs, ky) && <div className="m-tacvu-ks-note warn">Tổng hợp từ tháng {nhanKy(ky)} mở khoá theo.</div>}
      <OLyDo v={lyDo} dat={setLyDo} thang={ky.thang} />
    </Tam>
  )
}

function TamLoat({ q, laMo, onDong }: P & { laMo: boolean }) {
  const { cach } = q
  const [sCh, setSCh] = useState<string[]>(() => CUA_HANG.map(c => c.id))
  const [sPh, setSPh] = useState<string[]>(() => DS_PH.map(p => p.k))
  const [dich, setDich] = useState(0)
  const [lyDo, setLyDo] = useState('')
  const chs = CUA_HANG.filter(c => sCh.includes(c.id)), phs = DS_PH.filter(p => sPh.includes(p.k))
  const dsKy = laMo ? kyMoDuoc(chs, phs) : kyKhoaDuoc(chs, phs)
  const ky = dsKy.find(k => soKy(k) === dich) ?? dsKy[0] as KyKhoa | undefined
  const thieu = !laMo && ky ? thieuTruocTh(chs, phs, ky) : []
  const doi = (ds: string[], v: string) => ds.includes(v) ? ds.filter(x => x !== v) : [...ds, v]
  const lam = () => {
    const loi = !chs.length ? 'Chọn cửa hàng' : !phs.length ? 'Chọn phân hệ' : !ky ? (laMo ? 'Chưa khoá tháng nào' : 'Đã khoá hết các tháng')
      : thieu.length ? 'Khoá các phân hệ khác trước Tổng hợp' : laMo && !lyDo.trim() ? 'Nhập lý do mở khoá' : ''
    if (loi || !ky) { q.toast(loi, { loai: 'loi' }); return }
    if (laMo) q.moKhoa(chs, phs, ky, lyDo.trim())
    else q.khoa(chs, phs, ky)
    q.toast(`${laMo ? 'Đã mở khoá từ' : 'Đã khoá sổ đến hết'} tháng ${nhanKy(ky)}, ${phamVi(cach, chs, phs)}`)
    onDong()
  }
  const nhan = laMo ? 'Mở khoá từ tháng' : 'Khoá đến hết tháng'
  return (
    <Tam tieuDe={laMo ? 'Mở khoá hàng loạt' : 'Khoá sổ hàng loạt'} phu={`Khoá ${TEN_CACH[cach]}`} nut={laMo ? 'Mở khoá' : 'Khoá sổ'} onNut={lam} onDong={onDong}>
      {theoCh(cach) && <>
        <div className="m-ks-nhan">Cửa hàng</div>
        <div className="m-ks-ch-ds">{CUA_HANG.map(c => <label key={c.id} className="m-ks-ch-muc"><input type="checkbox" checked={sCh.includes(c.id)} onChange={() => setSCh(doi(sCh, c.id))} /><span>{c.ten}</span></label>)}</div>
      </>}
      {theoPh(cach) && <>
        <div className="m-ks-nhan">Phân hệ</div>
        <div className="m-ks-ch-ds">{DS_PH.map(p => <label key={p.k} className="m-ks-ch-muc"><input type="checkbox" checked={sPh.includes(p.k)} onChange={() => setSPh(doi(sPh, p.k))} /><span>{p.ten}</span></label>)}</div>
      </>}
      <label className="m-ks-nhan" htmlFor="m-ks-hl-ky">{nhan}</label>
      <select id="m-ks-hl-ky" className="inp m-ks-select" disabled={!dsKy.length} value={ky ? String(soKy(ky)) : ''} onChange={e => setDich(Number(e.target.value))}>
        {dsKy.length ? dsKy.map(k => <option key={soKy(k)} value={String(soKy(k))}>Tháng {nhanKy(k)}</option>) : <option value="">{laMo ? 'Chưa khoá tháng nào' : 'Đã khoá hết các tháng'}</option>}
      </select>
      {thieu.length > 0 && <div className="m-tacvu-ks-note warn">Tổng hợp khoá sau cùng. Chọn thêm {thieu.map(p => p.ten).join('; ')}, hoặc bỏ Tổng hợp.</div>}
      {laMo && ky && keoTheoTh(chs, phs, ky) && <div className="m-tacvu-ks-note warn">Tổng hợp từ tháng {nhanKy(ky)} mở khoá theo.</div>}
      {laMo && <OLyDo v={lyDo} dat={setLyDo} thang={ky?.thang} />}
    </Tam>
  )
}

function TamCach({ q, onDong }: P) {
  const [c, setC] = useState(q.cach)
  return (
    <Tam tieuDe="Chọn một cách khoá sổ" phu="Áp dụng cho cả MST. Tháng đã khoá giữ nguyên khi đổi cách khoá." nut="Lưu" onNut={() => { q.doiCach(c); onDong() }} onDong={onDong}>
      <ChonCachKhoa cach={c} onDoi={setC} />
    </Tam>
  )
}

function TamLichSu({ onDong }: { onDong: () => void }) {
  const ds = lichSuPro()
  const loai = (v: string) => v.startsWith('Khoá') ? 'Khoá sổ' : v.startsWith('Đổi') ? 'Đổi cách' : 'Mở khoá'
  return (
    <Tam tieuDe="Lịch sử khoá sổ" phu={`${ds.length} lượt thao tác`} onDong={onDong}>
      <div className="m-tacvu-nk-ds">
        {ds.map((x, i) => (
          <div key={i} className="m-tacvu-nk-dong">
            <div className="m-tacvu-nk-trai">
              <span className="m-tacvu-nk-nd">{x.viec}{x.ky === '—' ? '' : ` · tháng ${x.ky}`}</span>
              <span className="m-tacvu-nk-luc">{x.ch} · {x.ph === 'Tất cả' ? 'Tất cả phân hệ' : x.ph} · {x.ai} · {x.luc}</span>
            </div>
            <span className={`m-ks-pill ${loai(x.viec) === 'Khoá sổ' ? 'ok' : 'warn'}`}>{loai(x.viec)}</span>
          </div>
        ))}
      </div>
    </Tam>
  )
}
