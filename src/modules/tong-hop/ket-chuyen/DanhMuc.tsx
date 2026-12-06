// Danh mục bút toán kết chuyển (T1025): mở từ link Thiết lập bút toán ở màn Kết chuyển. Kiểu phần mềm để bàn: thanh Thêm, Sửa, Xoá, lưới chọn dòng, form một hộp.
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useSession } from '../../../app/session'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { Select } from '../../../ui/Dropdown'
import { Icon } from '../../../ui/Icon'
import { Note } from '../../../ui/Page'
import {
  CHI_TIET, DS_CHI_TIET, PHUONG_PHAP, danhMucKc, daTungChay, kiemTraButToan, luuButToanKc, useBanKc, xoaButToanKc,
  type ButToanKc, type ChiTietKc, type PhuongPhap,
} from './du-lieu'

export function DanhMucKetChuyen({ onDong }: { onDong: () => void }) {
  const { s, toast } = useSession()
  const cd = s.cheDo
  useBanKc()
  const ds = danhMucKc(cd)
  const [chon, setChon] = useState<string | null>(null)
  const [form, setForm] = useState<{ bt: ButToanKc; moi: boolean } | null>(null)
  const [hoiXoa, setHoiXoa] = useState<ButToanKc | null>(null)
  const dang = ds.find(b => b.id === chon)

  const them = () => setForm({ moi: true, bt: { id: `tk-${Date.now()}`, stt: ds.length, ten: '', tuTk: '', denTk: '', pp: 'DEB', chiTiet: [], active: true, macDinh: false } })
  const sua = () => { if (dang) setForm({ moi: false, bt: { ...dang } }); else toast('Chọn một bút toán để sửa', { loai: 'loi' }) }
  const xoa = () => {
    if (!dang) { toast('Chọn một bút toán để xoá', { loai: 'loi' }); return }
    if (dang.macDinh) { toast('Bút toán mặc định không xoá được. Bỏ tích Active nếu không dùng', { loai: 'loi' }); return }
    if (daTungChay(dang.id)) { toast('Bút toán đã chạy kết chuyển, chỉ bỏ tích Active được, không xoá', { loai: 'loi' }); return }
    setHoiXoa(dang)
  }

  return (
    <div className="page kc kc-dm">
      <div className="kc-dau"><h1>Danh mục bút toán kết chuyển</h1></div>
      <div className="kc-tool">
        <button className="btn" onClick={them}>Thêm</button>
        <button className="btn" onClick={sua} disabled={!dang}>Sửa</button>
        <button className="btn" onClick={xoa} disabled={!dang}>Xoá</button>
        <span className="grow" />
        <button className="btn" onClick={onDong}>Đóng</button>
      </div>
      <div className="kc-bang-bao">
        <table className="kc-bang kc-chon">
          <thead><tr><th style={{ width: 70 }}>Thứ tự KC</th><th style={{ width: 60 }}>Active</th><th>Tên bút toán</th><th>Từ TK</th><th>Đến TK</th><th>Phương pháp</th><th>Chi tiết kết chuyển</th><th style={{ width: 90 }}>Loại</th></tr></thead>
          <tbody>
            {ds.map(b => (
              <tr key={b.id} className={`${chon === b.id ? 'sel' : ''}${b.active ? '' : ' tat'}`} onClick={() => setChon(b.id)} onDoubleClick={() => setForm({ moi: false, bt: { ...b } })}>
                <td className="c">{b.stt}</td><td className="c">{b.active && <Icon n="check" className="ic sm" />}</td><td>{b.ten}</td><td className="code">{b.tuTk}</td><td className="code">{b.denTk}</td>
                <td>{PHUONG_PHAP[b.pp]}</td><td>{b.chiTiet.map(c => CHI_TIET[c]).join(', ') || <span className="muted">Không</span>}</td><td>{b.macDinh ? 'Mặc định' : 'Tự khai'}</td>
              </tr>
            ))}
            {!ds.length && <tr><td colSpan={8} className="kc-trong">Chưa có bút toán</td></tr>}
          </tbody>
        </table>
      </div>
      {form && <FormBt cd={cd} {...form} onDong={() => setForm(null)} onLuu={bt => { luuButToanKc(cd, bt); setChon(bt.id); setForm(null); toast('Đã lưu bút toán kết chuyển') }} />}
      {hoiXoa && createPortal(
        <div className="overlay ds-hop-nen" onMouseDown={e => { if (e.target === e.currentTarget) setHoiXoa(null) }}>
          <div className="ds-hop ds-hop-nho" role="dialog" aria-modal="true" aria-label="Xoá bút toán">
            <div className="ds-hop-dau"><b>Xoá bút toán?</b></div>
            <div className="kc-hop-than"><p>Xoá bút toán “{hoiXoa.ten}”. Các bút toán sau được đánh số lại thứ tự kết chuyển.</p>
              <div className="kc-hop-nut"><button className="btn" onClick={() => setHoiXoa(null)}>Không xoá</button>
                <button className="btn acc" autoFocus onClick={() => { xoaButToanKc(cd, hoiXoa.id); setChon(null); setHoiXoa(null); toast('Đã xoá bút toán kết chuyển') }}>Xoá</button></div></div>
          </div>
        </div>, document.body)}
    </div>
  )
}

function FormBt({ cd, bt, moi, onDong, onLuu }: { cd: Parameters<typeof heThongTk>[0]; bt: ButToanKc; moi: boolean; onDong: () => void; onLuu: (b: ButToanKc) => void }) {
  const [v, setV] = useState(bt)
  const [loi, setLoi] = useState<string[]>([])
  const [canh, setCanh] = useState<string[]>([])
  const khoa = bt.macDinh, daChay = daTungChay(bt.id)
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
  return createPortal(
    <div className="overlay ds-hop-nen" onKeyDown={e => { if (e.key === 'Escape') onDong() }}>
      <div className="ds-hop kc-form" role="dialog" aria-modal="true" aria-label={moi ? 'Thêm bút toán kết chuyển' : 'Sửa bút toán kết chuyển'}>
        <div className="ds-hop-dau"><b>{moi ? 'Thêm bút toán kết chuyển' : 'Sửa bút toán kết chuyển'}</b></div>
        <div className="kc-form-than">
          <div className="kc-f kc-f2">
            <div className="f"><label>Thứ tự KC</label>
              <input className="inp num" inputMode="numeric" value={v.stt || ''} disabled={v.cuoi} onFocus={e => e.target.select()} onChange={e => dat('stt', Number(e.target.value.replace(/\D/g, '')) || 0)} /></div>
            <label className="kc-chk"><input type="checkbox" className="bat-tat" checked={v.active} onChange={e => dat('active', e.target.checked)} />Active</label>
          </div>
          <div className="f"><label>Tên bút toán</label>
            <input className="inp" value={v.ten} disabled={khoa} maxLength={150} onChange={e => dat('ten', e.target.value)} /></div>
          <fieldset className="kc-nhom"><legend>Nội dung kết chuyển</legend>
            <div className="kc-f kc-f2">
              <div className="f"><label>Từ tài khoản</label><Select className="inp" ds={tkTu} value={v.tuTk} disabled={khoa || daChay} aria-label="Từ tài khoản" onChange={e => dat('tuTk', e.target.value)} tim /></div>
              <div className="f"><label>Đến tài khoản</label><Select className="inp" ds={tkDen} value={v.denTk} disabled={khoa || daChay} aria-label="Đến tài khoản" onChange={e => dat('denTk', e.target.value)} tim /></div>
            </div>
          </fieldset>
          <fieldset className="kc-nhom"><legend>Phương pháp</legend>
            <div className="kc-radio">
              {(Object.keys(PHUONG_PHAP) as PhuongPhap[]).map(k => (
                <label key={k}><input type="radio" name="kc-pp" checked={v.pp === k} disabled={khoa || daChay} onChange={() => dat('pp', k)} />{PHUONG_PHAP[k]}</label>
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
          {khoa && <Note kind="gray">Bút toán mặc định chỉ sửa được Thứ tự KC, Chi tiết kết chuyển và Active.</Note>}
          {!khoa && daChay && <Note kind="gray">Bút toán đã chạy kết chuyển nên không đổi được tài khoản, phương pháp.</Note>}
          {loi.length > 0 && <Note kind="err" icon="alert"><ul className="kc-ds">{loi.map(x => <li key={x}>{x}</li>)}</ul></Note>}
          {canh.length > 0 && <Note kind="warn" icon="alert"><ul className="kc-ds">{canh.map(x => <li key={x}>{x}</li>)}</ul>Bấm Vẫn lưu nếu đúng ý.</Note>}
        </div>
        <div className="kc-hop-nut kc-form-chan">
          <button className="btn pri" onClick={luu}>{canh.length ? 'Vẫn lưu' : 'Lưu và đóng'}</button>
          <button className="btn" onClick={onDong}>Đóng</button>
        </div>
      </div>
    </div>, document.body)
}
