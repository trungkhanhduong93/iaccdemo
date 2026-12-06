// Danh mục bút toán kết chuyển (T1025): mở từ link Thiết lập bút toán ở màn Kết chuyển. Kiểu phần mềm để bàn: thanh Thêm, Sửa, Xoá, lưới chọn dòng, form một hộp.
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useSession } from '../../../app/session'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { Select } from '../../../ui/Dropdown'
import { Icon } from '../../../ui/Icon'
import { Note } from '../../../ui/Page'
import { Table } from '../../../ui/Table'
import { useCaoDenDay } from './useCaoDenDay'
import { ThanhLoc } from '../../../ui/ThanhLoc'
import type { Col } from '../../types'
import {
  CHI_TIET, DS_CHI_TIET, PHUONG_PHAP, danhMucKc, daTungChay, kiemTraButToan, luuButToanKc, useBanKc, xoaButToanKc,
  type ButToanKc, type ChiTietKc, type PhuongPhap,
} from './du-lieu'

export function DanhMucKetChuyen({ onDong }: { onDong: () => void }) {
  const { s, toast } = useSession()
  const cd = s.cheDo
  useBanKc()
  const ds = danhMucKc(cd)
  const [form, setForm] = useState<{ bt: ButToanKc; moi: boolean } | null>(null)
  const [hoiXoa, setHoiXoa] = useState<ButToanKc | null>(null)
  const { khung, cao } = useCaoDenDay(48)
  const [q, setQ] = useState('')
  const hien = ds.filter(b => (!q.trim() || `${b.ten} ${b.tuTk} ${b.denTk}`.toLowerCase().includes(q.trim().toLowerCase())))

  const them = () => setForm({ moi: true, bt: { id: `tk-${Date.now()}`, stt: ds.length + 1, ten: '', tuTk: '', denTk: '', pp: 'DEB', chiTiet: [], active: true, macDinh: false } })
  const xoa = (b: ButToanKc) => {
    if (b.macDinh) { toast('Bút toán mặc định không xoá được. Bỏ tích Active nếu không dùng', { loai: 'loi' }); return }
    if (daTungChay(b.id)) { toast('Bút toán đã chạy kết chuyển, chỉ bỏ tích Active được, không xoá', { loai: 'loi' }); return }
    setForm(null); setHoiXoa(b)
  }
  const cols: Col[] = [
    { k: 'stt', t: 'Thứ tự KC', c: true, w: 90 },
    { k: 'ten', t: 'Tên bút toán', r: r => <span className="code">{String(r.ten)}</span> },
    { k: 'tu', t: 'Từ TK', w: 90 }, { k: 'den', t: 'Đến TK', w: 90 }, { k: 'pp', t: 'Phương pháp', w: 120 },
    { k: 'ct', t: 'Chi tiết kết chuyển', r: r => String(r.ct) || <span className="muted">Không</span> },
    { k: 'tt', t: 'Trạng thái', w: 140, r: r => (
      <label className="kc-bat" onClick={e => e.stopPropagation()}>
        <input type="checkbox" className="bat-tat" checked={!r._tat} aria-label={`Active: ${String(r.ten)}`}
          onChange={e => { const b = ds.find(x => x.id === r.id); if (b) luuButToanKc(cd, { ...b, active: e.target.checked }) }} />
      </label>) },
  ]
  return (
    <div className="page kc kc-dm">
      <div className="kc-dau"><h1>Danh mục bút toán kết chuyển</h1></div>
      <section className="card">
        <ThanhLoc
          tim={{ value: q, onChange: setQ, placeholder: 'Tìm bút toán, tài khoản' }}
          phai={<><button className="btn pri" onClick={them}>Thêm mới</button><button className="btn" onClick={onDong}>Đóng</button></>}
        />
        <div ref={khung} className="kc-luoi" style={{ ['--kc-cao' as string]: `${cao}px` }}>
        <Table keDoc motDong cols={cols} rowCls={r => r._tat ? 'dim' : ''} onRow={r => { const b = ds.find(x => x.id === r.id); if (b) setForm({ moi: false, bt: { ...b } }) }}
          rows={hien.map(b => ({ id: b.id, stt: b.stt, _tat: !b.active, ten: b.ten, tu: b.tuTk, den: b.denTk, pp: PHUONG_PHAP[b.pp], ct: b.chiTiet.map(c => CHI_TIET[c]).join(', '), loai: b.macDinh ? 'Mặc định' : 'Tự khai' }))} />
        </div>
        {!hien.length && <div className="empty"><b>Không có bút toán</b>Đổi bộ lọc hoặc bấm Thêm mới.</div>}
      </section>
      {form && <FormBt cd={cd} {...form} onXoa={xoa} onDong={() => setForm(null)} onLuu={bt => { luuButToanKc(cd, bt); setForm(null); toast('Đã lưu bút toán kết chuyển') }} />}
      {hoiXoa && createPortal(
        <div className="overlay ds-hop-nen" onMouseDown={e => { if (e.target === e.currentTarget) setHoiXoa(null) }}>
          <div className="ds-hop ds-hop-nho" role="dialog" aria-modal="true" aria-label="Xoá bút toán">
            <div className="ds-hop-dau"><b>Xoá bút toán?</b></div>
            <div className="kc-hop-than"><p>Xoá bút toán “{hoiXoa.ten}”. Các bút toán sau được đánh số lại thứ tự kết chuyển.</p>
              <div className="kc-hop-nut"><button className="btn" onClick={() => setHoiXoa(null)}>Không xoá</button>
                <button className="btn acc" autoFocus onClick={() => { xoaButToanKc(cd, hoiXoa.id); setHoiXoa(null); toast('Đã xoá bút toán kết chuyển') }}>Xoá</button></div></div>
          </div>
        </div>, document.body)}
    </div>
  )
}

function FormBt({ cd, bt, moi, onDong, onLuu, onXoa }: { cd: Parameters<typeof heThongTk>[0]; bt: ButToanKc; moi: boolean; onDong: () => void; onLuu: (b: ButToanKc) => void; onXoa: (b: ButToanKc) => void }) {
  const [v, setV] = useState(bt)
  const [loi, setLoi] = useState<string[]>([])
  const [canh, setCanh] = useState<string[]>([])
  const dsTk = heThongTk(cd)
  const tkTu = [{ v: '', t: 'Chọn tài khoản' }, ...dsTk.map(t => ({ v: t.so, t: `${t.so} - ${t.ten}${t.laCha ? ' (tổng hợp)' : ''}` }))]
  const tkDen = [{ v: '', t: 'Chọn tài khoản' }, ...dsTk.filter(t => !t.laCha).map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` }))]
  const dat = <K extends keyof ButToanKc>(k: K, x: ButToanKc[K]) => { setV(o => ({ ...o, [k]: x })); setCanh([]) }
  const luu = () => {
    const kt = kiemTraButToan(cd, v, moi)
    setLoi(kt.loi)
    if (kt.loi.length) return
    // Có cảnh báo thì hiện trước, bấm lần nữa mới lưu
    if (kt.canhBao.length && canh.join('|') !== kt.canhBao.join('|')) { setCanh(kt.canhBao); return }
    onLuu(v)
  }
  return (
    <>
      <div className="overlay" onClick={onDong} />
      <aside className="pn-hop" role="dialog" aria-label={moi ? 'Thêm bút toán kết chuyển' : 'Sửa bút toán kết chuyển'} onKeyDown={e => { if (e.key === 'Escape') onDong() }}>
        <div className="pn-dau">
          <div><h3>{moi ? 'Thêm bút toán kết chuyển' : 'Sửa bút toán kết chuyển'}</h3>{!moi && <small className="muted">{bt.macDinh ? 'Bút toán mặc định' : 'Bút toán tự khai'}</small>}</div>
          <button type="button" className="icon-btn" onClick={onDong} aria-label="Đóng"><Icon n="x" /></button>
        </div>
        <div className="pn-than kc-form-than">
          <div className="kc-f kc-hang">
            <div className="f"><label>Thứ tự KC <em>*</em></label>
              <input className="inp num" inputMode="numeric" value={v.stt || ''} onFocus={e => e.target.select()} onChange={e => dat('stt', Number(e.target.value.replace(/\D/g, '')) || 0)} /></div>
            <div className="f"><label>Tên bút toán <em>*</em></label>
              <input className="inp" value={v.ten} maxLength={150} onChange={e => dat('ten', e.target.value)} /></div>
          </div>
          <fieldset className="kc-nhom"><legend>Nội dung kết chuyển</legend>
            <div className="kc-f kc-f2">
              <div className="f"><label>Từ tài khoản <em>*</em></label><Select className="inp" ds={tkTu} value={v.tuTk} aria-label="Từ tài khoản" onChange={e => dat('tuTk', e.target.value)} tim /></div>
              <div className="f"><label>Đến tài khoản <em>*</em></label><Select className="inp" ds={tkDen} value={v.denTk} aria-label="Đến tài khoản" onChange={e => dat('denTk', e.target.value)} tim /></div>
            </div>
          </fieldset>
          <fieldset className="kc-nhom"><legend>Phương pháp <em>*</em></legend>
            <div className="kc-radio">
              {(Object.keys(PHUONG_PHAP) as PhuongPhap[]).map(k => (
                <label key={k}><input type="radio" name="kc-pp" checked={v.pp === k} onChange={() => dat('pp', k)} />{PHUONG_PHAP[k]}</label>
              ))}
            </div>
          </fieldset>
          <fieldset className="kc-nhom"><legend>Chi tiết kết chuyển</legend>
            <div className="kc-radio">
              {DS_CHI_TIET.map((c: ChiTietKc) => (
                <label key={c}><input type="checkbox" className="bat-tat" checked={v.chiTiet.includes(c)}
                  onChange={e => dat('chiTiet', e.target.checked ? DS_CHI_TIET.filter(x => x === c || v.chiTiet.includes(x)) : v.chiTiet.filter(x => x !== c))} />{CHI_TIET[c]}</label>
              ))}
            </div>
          </fieldset>
          <Note kind="gray" icon="info">
            <b>Bút toán sau kết chuyển</b>
            {v.pp === 'DEBCRD'
              ? <><div>Số dư Nợ: Nợ tài khoản {v.denTk || '...'}, Có tài khoản {v.tuTk || '...'}</div><div>Số dư Có: Nợ tài khoản {v.tuTk || '...'}, Có tài khoản {v.denTk || '...'}</div></>
              : <><div>Nợ tài khoản: {(v.pp === 'DEB' ? v.denTk : v.tuTk) || '...'}</div><div>Có tài khoản: {(v.pp === 'DEB' ? v.tuTk : v.denTk) || '...'}</div></>}
            <div>Chi tiết theo: {v.chiTiet.length ? v.chiTiet.map(c => CHI_TIET[c]).join(', ') : 'Không'}</div>
          </Note>
          {loi.length > 0 && <Note kind="err" icon="alert"><ul className="kc-ds">{loi.map(x => <li key={x}>{x}</li>)}</ul></Note>}
          {canh.length > 0 && <Note kind="warn" icon="alert"><ul className="kc-ds">{canh.map(x => <li key={x}>{x}</li>)}</ul>Bấm Vẫn lưu nếu đúng ý.</Note>}
          <label className="kc-chk"><input type="checkbox" className="bat-tat" checked={v.active} onChange={e => dat('active', e.target.checked)} />Active</label>
        </div>
        <div className="pn-chan">
          {!moi && <button type="button" className="btn" onClick={() => onXoa(bt)}><Icon n="trash" className="ic sm" />Xoá</button>}
          <span className="grow" />
          <button type="button" className="btn" onClick={onDong}>Huỷ</button>
          <button type="button" className="btn pri" onClick={luu}>{canh.length ? 'Vẫn lưu' : 'Lưu'}</button>
        </div>
      </aside>
    </>
  )
}
