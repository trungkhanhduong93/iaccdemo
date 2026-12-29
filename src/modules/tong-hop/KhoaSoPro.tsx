// Khoá sổ gói Pro (T478, QD160): bố cục như gói Standard, thêm cách khoá theo cửa hàng, theo MST, theo phân hệ.
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ScreenProps } from '../types'
import type { CachKhoa } from '../../app/khoa-so'
import { useSession } from '../../app/session'
import { CUA_HANG, KY_MO, type KyKhoa, type PhanHeKhoa } from '../../data/mock'
import { docNgay } from '../../ui/ChonNgay'
import { ChonHaiCot } from '../../ui/ChonHaiCot'
import { Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { ChipTrangThai } from '../../ui/LocNangCao'
import { dangLoc, dsGiaTri, khopLoc, type GiaTriLoc, type KieuLoc } from '../../ui/LocCot'
import { Card, Empty, Note } from '../../ui/Page'
import { Table } from '../../ui/Table'
import { ThongBao } from '../../ui/ThongBao'
import { KhoaSoStandard, nhanKy } from './KhoaSoStandard'
import {
  DS_PH, GIOI_THIEU, TEN_CACH, dsBuocKhoa, keoTheoTh, kyKhoaDuoc, kyMoDuoc, lichSuPro, phCanKhoa, phamVi, soKy, tenChs, tenPhs, thangTruocChuaKhoa, theoCh, theoPh, thieuTruocTh, useKhoaSoPro,
  type KhoaSoPro as Q,
} from './khoa-so-pro'

type Hop = { loai: 'khoa' | 'mo'; ky: KyKhoa } | { loai: 'khoaLoat' | 'moLoat' | 'cach' | 'lichSu' }

/** Màn Khoá sổ ở Hệ thống: gói Pro có cách khoá riêng, gói khác giữ màn cũ */
export function KhoaSo(p: ScreenProps) {
  const { s } = useSession()
  return s.goi === 'PR' ? <KhoaSoPro /> : <KhoaSoStandard {...p} />
}

function KhoaSoPro() {
  const q = useKhoaSoPro()
  const { cach, quyen, chs, phs } = q
  const [hop, setHop] = useState<Hop | null>(null)
  const dong = () => setHop(null)
  if (!quyen.xem) return <div className="page"><Card><Empty title="Chức vụ của bạn không được xem màn Khoá sổ" sub="Nhờ người quản trị bật quyền Xem ở Chức vụ và phân quyền." /></Card></div>
  return (
    <div className="page">
      <div className="ph">
        <div className="ks-tua"><h1>Khoá sổ</h1><span className="ks-ten-cach">Khoá {TEN_CACH[cach]}</span></div>
        <div className="ph-act">
          <button className="btn" data-hd="lichSu" onClick={() => setHop({ loai: 'lichSu' })}><Icon n="clock" kieu="net" className="ic sm" />Lịch sử khoá sổ</button>
          {quyen.lam && <>
            <button className="btn" onClick={() => setHop({ loai: 'cach' })}>Đổi cách khoá</button>
            <button className="btn" onClick={() => setHop({ loai: 'moLoat' })}><Icon n="lock" kieu="net" className="ic sm" />Mở khoá hàng loạt</button>
            <button className="btn acc" onClick={() => setHop({ loai: 'khoaLoat' })}><Icon n="lock" kieu="net" className="ic sm" />Khoá sổ hàng loạt</button>
          </>}
        </div>
      </div>
      <div className="stack">
        <Note kind="ok" icon="lock">Phiếu trong tháng đã khoá chỉ xem được, không sửa, không xoá. {GIOI_THIEU[cach]} Cần sửa thì bấm Mở khoá và ghi lý do.</Note>
        <Card pad={false}>
          <div className="ks-thanh-loc" data-hd="loc">
            <ChipTrangThai ds={q.chips} chon={q.loc} onChon={q.setLoc} />
            <span className="grow" />
            {theoPh(cach) && <Select aria-label="Phân hệ" className="ks-ph" value={q.ph} onChange={e => q.setPh(e.target.value as PhanHeKhoa | 'all')} ds={[{ v: 'all', t: 'Tất cả phân hệ' }, ...DS_PH.map(p => ({ v: p.k, t: p.ten }))]} />}
            <Select aria-label="Năm" className="ks-nam" value={String(q.nam)} onChange={e => q.setNam(Number(e.target.value))} ds={[KY_MO.nam, KY_MO.nam - 1].map(n => ({ v: String(n), t: `Năm ${n}` }))} />
            {theoCh(cach) && <Select aria-label="Cửa hàng" className="ks-ch" value={q.chId} onChange={e => q.setChId(e.target.value)} ds={CUA_HANG.map(x => ({ v: x.id, t: x.ten }))} />}
          </div>
          <table className="tbl ks-bang" data-hd="bang">
            <thead>
              <tr><th className="ks-cot-stt">#</th><th>Tháng</th><th>Trạng thái</th><th>Người khoá</th><th>Lúc khoá</th><th className="ks-cot-hd">Hành động</th></tr>
            </thead>
            <tbody>
              {q.hien.map((d, i) => (
                <tr key={soKy(d.k)} className={d.tt === 'mo' ? 'ks-dong-mo' : undefined}>
                  <td className="ks-cot-stt dim">{i + 1}</td>
                  <td><b>Tháng {d.k.thang}</b></td>
                  <td><span className={`chip ${d.mau}`}>{d.tt === 'khoa' && <Icon n="lock" kieu="net" className="ic sm" />}{d.chu}</span></td>
                  <td>{d.tt === 'khoa' ? d.nguoi?.ai ?? '—' : ''}</td>
                  <td className="dim">{d.tt === 'khoa' ? d.nguoi?.luc ?? '—' : ''}</td>
                  <td className="ks-cot-hd">
                    {d.tt === 'mo' && <small className="muted">Chưa hết tháng</small>}
                    {quyen.lam && q.laChua(d) && (d.cho.length
                      ? <small className="muted" title={`Khoá trước: ${d.cho.map(p => p.ten).join('; ')}`}>Chờ {d.cho.length} phân hệ</small>
                      : <button className="btn sm acc" onClick={() => setHop({ loai: 'khoa', ky: d.k })}>Khoá sổ</button>)}
                    {quyen.lam && d.moDuoc && <button className="btn sm" onClick={() => setHop({ loai: 'mo', ky: d.k })}>Mở khoá</button>}
                  </td>
                </tr>
              ))}
              {!q.hien.length && <tr><td colSpan={6} className="dim ks-trong">Không có tháng nào</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>
      {hop?.loai === 'khoa' && <HopKhoa q={q} ky={hop.ky} onDong={dong} />}
      {hop?.loai === 'mo' && <HopMo q={q} ky={hop.ky} chs={chs} phs={phs} onDong={dong} />}
      {(hop?.loai === 'khoaLoat' || hop?.loai === 'moLoat') && <HopLoat q={q} laMo={hop.loai === 'moLoat'} onDong={dong} />}
      {hop?.loai === 'cach' && <HopCach q={q} onDong={dong} />}
      {hop?.loai === 'lichSu' && <HopLichSu onDong={dong} />}
    </div>
  )
}

/** Khoá một tháng của phần đang xem, kèm các bước kiểm tra của phân hệ sắp khoá */
function HopKhoa({ q, ky, onDong }: { q: Q; ky: KyKhoa; onDong: () => void }) {
  const { chs, cach } = q
  const phs = phCanKhoa(chs, q.phs, ky), buoc = dsBuocKhoa(q, chs, phs, ky)
  const con = buoc.filter(b => !b.xong).length, truoc = thangTruocChuaKhoa(chs, phs, ky)
  const khoa = () => {
    q.khoa(chs, phs, ky)
    q.toast(`Đã khoá sổ ${truoc.length ? 'đến hết ' : ''}tháng ${nhanKy(ky)}, ${phamVi(cach, chs, phs)}`)
    onDong()
  }
  return (
    <ThongBao loai="hoi" hinh="khoa" nhan="Khoá sổ" tieuDe={`Khoá sổ tháng ${nhanKy(ky)}${con ? `: còn ${con} bước chưa xong` : ''}`}
      moTa={`${phamVi(cach, chs, phs)}. Khoá xong, chứng từ trong tháng chỉ xem. Cần sửa thì mở khoá, ghi lý do.`}
      nut={{ ten: `Khoá sổ tháng ${ky.thang}`, onClick: khoa }} onDong={onDong}>
      {truoc.length > 0 && <Note kind="warn" icon="alert">Tháng {truoc.map(nhanKy).join(', ')} chưa khoá sổ. Khoá tháng {nhanKy(ky)} thì khoá luôn các tháng này.</Note>}
      <ul className="ks-tb-buoc">
        {buoc.map(b => (
          <li key={b.ten} className={b.xong ? 'xong' : 'thieu'}>
            <span className="ks-tb-dau" aria-label={b.xong ? 'Đã xong' : 'Chưa xong'}><Icon n={b.xong ? 'check' : 'alert'} className="ic sm" /></span>
            <div className="ks-tb-nd"><b>{b.ten}</b><small className="muted">{b.phu}</small></div>
            {!b.xong && <Link className="ks-tb-lam" to={b.to}>Làm ngay</Link>}
          </li>
        ))}
      </ul>
      {con > 0 && <p className="ks-tb-canh">Còn bước chưa xong thì số liệu tháng {nhanKy(ky)} có thể chưa đủ. Vẫn khoá được, hệ thống ghi người khoá và thời điểm.</p>}
    </ThongBao>
  )
}

/** Mở khoá tháng khoá gần nhất của phần đang xem, bắt buộc lý do */
function HopMo({ q, ky, chs, phs, onDong }: { q: Q; ky: KyKhoa; chs: Q['chs']; phs: Q['phs']; onDong: () => void }) {
  const [lyDo, setLyDo] = useState('')
  const mo = () => {
    if (!lyDo.trim()) { q.toast('Nhập lý do mở khoá', { loai: 'loi' }); return }
    q.moKhoa(chs, phs, ky, lyDo.trim())
    q.toast(`Đã mở khoá tháng ${nhanKy(ky)}, ${phamVi(q.cach, chs, phs)}`)
    onDong()
  }
  return (
    <ThongBao loai="hoi" hinh="moKhoa" nhan="Mở khoá sổ" tieuDe={`Mở khoá tháng ${nhanKy(ky)}?`}
      moTa={`Chứng từ tháng ${ky.thang} sửa, xoá được lại. Báo cáo đã nộp có thể khác số trên phần mềm.`}
      duKien={[
        { nhan: theoCh(q.cach) ? 'Cửa hàng' : 'Phạm vi', gt: tenChs(chs) },
        ...(theoPh(q.cach) ? [{ nhan: 'Phân hệ', gt: tenPhs(phs) }] : []),
        ...(keoTheoTh(chs, phs, ky) ? [{ nhan: 'Mở theo', gt: 'Tổng hợp' }] : []),
      ]}
      nut={{ ten: `Mở khoá tháng ${ky.thang}`, onClick: mo }} onDong={onDong}>
      <label className="ks-tb-nhan" htmlFor="ks-ly-do-mo">Lý do mở khoá</label>
      <textarea id="ks-ly-do-mo" className="inp ks-ly-do" rows={3} placeholder={`Vd bổ sung hoá đơn điện tháng ${ky.thang}`} value={lyDo} onChange={e => setLyDo(e.target.value)} />
    </ThongBao>
  )
}

const O = ({ nhan, children }: { nhan: string; children: ReactNode }) => <div><span className="ks-tb-nhan">{nhan} <i className="f-sao">*</i></span>{children}</div>

/** Khoá, mở khoá hàng loạt: như gói Standard, thêm ô Phân hệ khi khoá theo phân hệ */
function HopLoat({ q, laMo, onDong }: { q: Q; laMo: boolean; onDong: () => void }) {
  const { cach } = q
  const [sCh, setSCh] = useState(() => CUA_HANG.map(c => c.id))
  const [sPh, setSPh] = useState<string[]>(() => DS_PH.map(p => p.k))
  const [chon, setChon] = useState(0)
  const [lyDo, setLyDo] = useState('')
  const chs = CUA_HANG.filter(c => sCh.includes(c.id)), phs = DS_PH.filter(p => sPh.includes(p.k))
  const dsKy = laMo ? kyMoDuoc(chs, phs) : kyKhoaDuoc(chs, phs)
  const ky = dsKy.find(k => soKy(k) === chon) ?? dsKy[0] as KyKhoa | undefined
  const thieu = !laMo && ky ? thieuTruocTh(chs, phs, ky) : []
  const dem = cach === 'ch' ? `${chs.length} cửa hàng` : cach === 'mst' ? 'toàn bộ MST' : `${phs.length} phân hệ${cach === 'ph-ch' ? ` của ${chs.length} cửa hàng` : ''}`
  const lam = () => {
    const loi = !chs.length ? 'Chọn cửa hàng' : !phs.length ? 'Chọn phân hệ' : !ky ? (laMo ? 'Chưa khoá tháng nào' : 'Đã khoá hết các tháng')
      : thieu.length ? 'Khoá các phân hệ khác trước Tổng hợp' : laMo && !lyDo.trim() ? 'Nhập lý do mở khoá' : ''
    if (loi || !ky) { q.toast(loi, { loai: 'loi' }); return }
    if (laMo) q.moKhoa(chs, phs, ky, lyDo.trim())
    else q.khoa(chs, phs, ky)
    q.toast(`${laMo ? 'Đã mở khoá từ' : 'Đã khoá sổ đến hết'} tháng ${nhanKy(ky)}, ${phamVi(cach, chs, phs)}`)
    onDong()
  }
  return (
    <ThongBao loai="hoi" hinh={laMo ? 'moKhoa' : 'khoa'} nhan={laMo ? 'Mở khoá hàng loạt' : 'Khoá sổ hàng loạt'}
      tieuDe={ky ? `${laMo ? 'Mở khoá từ tháng' : 'Khoá tháng'} ${nhanKy(ky)} cho ${dem}` : `${laMo ? 'Mở khoá' : 'Khoá sổ'} cho ${dem}`}
      moTa={laMo ? 'Chứng từ từ tháng chọn trở về sau sửa, xoá được lại. Báo cáo đã nộp có thể khác số trên phần mềm.' : undefined}
      nut={{ ten: `${laMo ? 'Mở khoá' : 'Khoá'} ${dem}`, onClick: lam }} onDong={onDong}>
      <div className="ks-tb-rong">
        {theoCh(cach) && <O nhan="Cửa hàng"><ChonHaiCot the ds={CUA_HANG.map(c => ({ v: c.id, t: c.ten }))} value={sCh} onChange={setSCh} nhan="Cửa hàng" goiY="Chọn cửa hàng" /></O>}
        {theoPh(cach) && <O nhan="Phân hệ"><ChonHaiCot the ds={DS_PH.map(p => ({ v: p.k, t: p.ten }))} value={sPh} onChange={setSPh} nhan="Phân hệ" goiY="Chọn phân hệ" /></O>}
        <O nhan={laMo ? 'Mở khoá từ tháng' : 'Khoá đến hết tháng'}>
          <Select className="inp" disabled={!dsKy.length} aria-label={laMo ? 'Mở khoá từ tháng' : 'Khoá đến hết tháng'} value={ky ? String(soKy(ky)) : ''} onChange={e => setChon(Number(e.target.value))}
            ds={dsKy.length ? dsKy.map(k => ({ v: String(soKy(k)), t: `Tháng ${nhanKy(k)}` })) : [{ v: '', t: laMo ? 'Chưa khoá tháng nào' : 'Đã khoá hết các tháng' }]} />
        </O>
        {thieu.length > 0 && <Note kind="warn" icon="alert">Tổng hợp khoá sau cùng. Chọn thêm {thieu.map(p => p.ten).join('; ')}, hoặc bỏ Tổng hợp.</Note>}
        {laMo && ky && keoTheoTh(chs, phs, ky) && <Note kind="warn" icon="alert">Tổng hợp từ tháng {nhanKy(ky)} mở khoá theo.</Note>}
        {laMo
          ? <div>
            <label className="ks-tb-nhan" htmlFor="ks-ly-do-den">Lý do mở khoá <i className="f-sao">*</i></label>
            <textarea id="ks-ly-do-den" className="inp ks-ly-do" rows={2} placeholder={`Vd bổ sung hoá đơn điện${ky ? ` tháng ${ky.thang}` : ''}`} value={lyDo} onChange={e => setLyDo(e.target.value)} />
          </div>
          : <p className="tb-mota">Còn bước chưa xong vẫn khoá được. Muốn xem từng bước thì khoá từng tháng trên màn Khoá sổ.</p>}
      </div>
    </ThongBao>
  )
}

const DS_CACH: { v: 'ch' | 'mst' | 'ph'; ten: string; phu: string }[] = [
  { v: 'ch', ten: 'Theo cửa hàng', phu: 'Mỗi cửa hàng khoá riêng, gồm mọi phân hệ.' },
  { v: 'mst', ten: 'Theo MST', phu: 'Khoá một lần cho mọi cửa hàng, mọi phân hệ.' },
  { v: 'ph', ten: 'Theo phân hệ', phu: 'Mỗi phân hệ khoá riêng.' },
]
/** Ba cách khoá, mỗi lúc một cách; theo phân hệ thì chọn thêm phạm vi. Bản điện thoại dùng lại */
export function ChonCachKhoa({ cach, onDoi }: { cach: CachKhoa; onDoi: (c: CachKhoa) => void }) {
  return (
    <div className="ks-cach">
      {DS_CACH.map(o => {
        const on = o.v === 'ph' ? theoPh(cach) : cach === o.v
        return (
          <div key={o.v} className={`ks-cach-o${on ? ' on' : ''}`}>
            <label><input type="radio" name="ks-cach" checked={on} onChange={() => onDoi(o.v === 'ph' ? 'ph-mst' : o.v)} /><span><b>{o.ten}</b><small>{o.phu}</small></span></label>
            {o.v === 'ph' && on && <div className="ks-cach-con">
              {([['ph-mst', 'Cho toàn bộ MST'], ['ph-ch', 'Theo từng cửa hàng']] as const).map(([v, t]) => (
                <label key={v}><input type="radio" name="ks-pham-vi" checked={cach === v} onChange={() => onDoi(v)} /><span>{t}</span></label>
              ))}
            </div>}
          </div>
        )
      })}
    </div>
  )
}

function HopCach({ q, onDong }: { q: Q; onDong: () => void }) {
  const [c, setC] = useState(q.cach)
  return (
    <ThongBao loai="hoi" hinh="khoa" nhan="Cách khoá sổ" tieuDe="Chọn một cách khoá sổ" moTa="Áp dụng cho cả MST. Tháng đã khoá giữ nguyên khi đổi cách khoá."
      nut={{ ten: 'Lưu', onClick: () => { q.doiCach(c); onDong() } }} onDong={onDong}>
      <ChonCachKhoa cach={c} onDoi={setC} />
    </ThongBao>
  )
}

/** Lịch sử khoá sổ, lọc ở từng cột như gói Standard, thêm cột Phân hệ */
function HopLichSu({ onDong }: { onDong: () => void }) {
  const [locCot, setLocCot] = useState<Record<string, GiaTriLoc>>({})
  const tatCa = lichSuPro()
  const gt = (r: (typeof tatCa)[number], k: string) => String((r as unknown as Record<string, unknown>)[k] ?? '')
  const kieuCot = (k: string): KieuLoc => (k === 'luc' ? 'ngay' : k === 'viec' ? 'chu' : 'chon')
  const rows = tatCa.filter(r => Object.entries(locCot).every(([k, g]) =>
    !dangLoc(g) || khopLoc(kieuCot(k), g, gt(r, k), undefined, k === 'luc' ? docNgay(gt(r, k).split(' ')[0]) : undefined)))
  return (
    <ThongBao loai="thongTin" nhan="Lịch sử" tieuDe="Lịch sử khoá sổ" nut={{ ten: 'Đóng', onClick: onDong }} nutPhu={null} onDong={onDong}>
      <div className="ks-tb-rong ks-ls-pro">
        <Table cols={[{ k: 'ky', t: 'Tháng', w: 80 }, { k: 'ch', t: 'Cửa hàng', w: 130 }, { k: 'ph', t: 'Phân hệ', w: 130 }, { k: 'viec', t: 'Thao tác' }, { k: 'ai', t: 'Người làm', w: 120 }, { k: 'luc', t: 'Lúc', w: 160 }]}
          rows={rows} maxH={420}
          loc={{ gt: locCot, dat: (k, g) => setLocCot(x => ({ ...x, [k]: g })), kieu: c => kieuCot(c.k), layLuaChon: k => dsGiaTri(tatCa, r => gt(r as (typeof tatCa)[number], k)) }} />
        <small className="muted ks-dem-ls">{rows.length}/{tatCa.length} dòng</small>
      </div>
    </ThongBao>
  )
}
