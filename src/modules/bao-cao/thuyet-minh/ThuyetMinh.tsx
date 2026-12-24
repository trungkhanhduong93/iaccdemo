// Bản mẫu màn soạn Thuyết minh BCTC (10.2.5) TT99, TT133: mục lục, tờ thuyết minh sửa tại chỗ, khung nguồn số (T1133).
import { Fragment, useMemo, useState } from 'react'
import type { ModuleDef, ScreenDef } from '../../types'
import { donViHienTai, useSession } from '../../../app/session'
import { money } from '../../../ui/format'
import { OSoGo } from '../../../ui/OSoGo'
import { Select } from '../../../ui/Dropdown'
import { PageHead } from '../../../ui/Page'
import { mucThuyetMinh, type Khoi } from './khoi'
import { COT, NAM, chiaTiLe, docNoiDung, luuNoiDung, tinhSoLieu, type NoiDung, type SoLieu } from './so-lieu'

interface OChon { id: string; cot: string; ten: string; khoi: Khoi }
type TrangThai = 'du' | 'thieu' | 'lech'
const NHAN: Record<TrangThai, string> = { du: 'Đủ', thieu: 'Còn thiếu', lech: 'Lệch' }

const giaTriChu = (nd: NoiDung, khoi: string, k: string, mau?: string) => nd.chu[`${khoi}.${k}`] ?? mau ?? ''

const chenhLech = (k: Khoi, sl: SoLieu) => (k.loai === 'soDu' || k.loai === 'phatSinh' ? k.doiChieu ?? [] : [])
  .map(d => ({ ...d, b: sl.baoCao(d.mau, d.ma), tm: sl.so(d.dong, 'C01') }))
  .filter(d => d.b !== null && Math.abs(d.tm - d.b) >= 1)

function trangThai(k: Khoi, nd: NoiDung, sl: SoLieu): TrangThai {
  if (k.loai === 'chu') return k.o.some(o => o.batBuoc && !giaTriChu(nd, k.id, o.k, o.mau).trim()) ? 'thieu' : 'du'
  return chenhLech(k, sl).length ? 'lech' : 'du'
}

export function ThuyetMinh(_: { sc: ScreenDef; mod: ModuleDef }) {
  const { s } = useSession()
  return <Soan key={`${s.donVi}:${s.cheDo}`} />
}

function Soan() {
  const { s } = useSession()
  const dv = donViHienTai(s)
  const tt = s.ttDv?.[s.donVi]
  const muc = useMemo(
    () => mucThuyetMinh(s.cheDo, { ten: tt?.ten ?? dv.ten, mst: tt?.mst ?? dv.mst, diaChi: tt?.diaChi ?? dv.diaChi }),
    [s.cheDo, dv, tt],
  )
  const [nd, setNd] = useState(() => docNoiDung(s.donVi, s.cheDo))
  const [chon, setChon] = useState<OChon | null>(null)
  const [xemIn, setXemIn] = useState(false)
  const sl = useMemo(() => tinhSoLieu(s.donVi, s.cheDo, nd.so), [s.donVi, s.cheDo, nd.so])
  const khoa = xemIn || !!nd.chot

  const doi = (moi: NoiDung) => { setNd(moi); luuNoiDung(s.donVi, s.cheDo, moi) }
  const suaSo = (k: string, v: number) => doi({ ...nd, so: { ...nd.so, [k]: v } })
  const traLai = (k: string) => { const so = { ...nd.so }; delete so[k]; doi({ ...nd, so }) }

  // Chốt: ghi mọi số đang hiện thành số cố định, sổ đổi sau đó không làm đổi bản đã chốt
  const chot = () => {
    const so: Record<string, number> = {}
    for (const d of sl.dong) if (d.kieu === 'chiTiet' || d.kieu === 'nhapTay') for (const c of COT) so[`${d.id}.${c}`] = sl.so(d.id, c)
    doi({ ...nd, so, chot: new Date().toLocaleString('vi-VN'), suaTruocChot: nd.so })
  }
  const boChot = () => doi({ ...nd, chot: undefined, suaTruocChot: undefined, so: nd.suaTruocChot ?? {} })

  const oSo = (id: string, cot: string, ten: string, k: Khoi, nhapDuoc: boolean) => {
    const khoaO = `${id}.${cot}`
    const v = sl.so(id, cot)
    const dangChon = !khoa && chon?.id === id && chon.cot === cot
    const lop = `tm-o${!nd.chot && khoaO in nd.so ? ' sua' : ''}${dangChon ? ' chon' : ''}`
    if (khoa || !nhapDuoc) return <td className={`num ${lop}`}>{money(v)}</td>
    return (
      <td className={`num ${lop}`} onFocus={() => setChon({ id, cot, ten, khoi: k })}>
        <OSoGo className="tm-nhap num" val={v} hien={money} thapPhan={false} am onChange={x => suaSo(khoaO, x)} />
      </td>
    )
  }

  const bangSo = (k: Extract<Khoi, { loai: 'soDu' | 'phatSinh' }>) => {
    // 'VI' gom các dòng VI03 đến VI10, là dòng đơn không có dấu chấm
    const ds = sl.dong.filter(d => k.tienTo === 'VI' ? /^VI(0[3-9]|10)$/.test(d.id) : d.id === k.tienTo || d.id.startsWith(k.tienTo + '.') || (k.tienTo === 'V10' && /^V10(P|TH|T\.)/.test(d.id)))
    return (
      <table className="tm-bang">
        <thead><tr><th>Chỉ tiêu</th><th className="num">{k.loai === 'soDu' ? 'Cuối năm' : 'Năm nay'}</th><th className="num">{k.loai === 'soDu' ? 'Đầu năm' : 'Năm trước'}</th></tr></thead>
        <tbody>
          {ds.filter(d => !(d.kieu === 'tieuDe' && d.id === k.tienTo)).map(d => d.kieu === 'tieuDe'
            ? <tr key={d.id} className="dam"><td colSpan={3}>{d.ten}</td></tr>
            : (
              <tr key={d.id} className={d.kieu === 'tong' || d.dam ? 'dam' : ''}>
                <td>{d.ten}</td>
                {COT.map(c => <Fragment key={c}>{oSo(d.id, c, d.ten, k, d.kieu !== 'tong')}</Fragment>)}
              </tr>
            ))}
        </tbody>
      </table>
    )
  }

  const bangChiTiet = (k: Extract<Khoi, { loai: 'chiTiet' }>) => {
    const tiLe = k.ds.map(x => x[1])
    const [cuoi, dau] = COT.map(c => chiaTiLe(sl.so(k.dong, c), tiLe))
    return (
      <table className="tm-bang">
        <thead><tr><th>{k.cotTen}</th><th className="num">Cuối năm</th><th className="num">Đầu năm</th></tr></thead>
        <tbody>
          {k.ds.map(([ten], i) => <tr key={ten}><td>{ten}</td><td className="num">{money(cuoi[i])}</td><td className="num">{money(dau[i])}</td></tr>)}
          <tr className="dam"><td>Cộng</td><td className="num">{money(sl.so(k.dong, 'C01'))}</td><td className="num">{money(sl.so(k.dong, 'C02'))}</td></tr>
        </tbody>
      </table>
    )
  }

  const bangTangGiam = (k: Extract<Khoi, { loai: 'tangGiam' }>) => {
    const phan = (cot: { dong: string; tiLe: number }, c: string) => Math.round(sl.so(cot.dong, c) * cot.tiLe)
    const nhom = (ten: string, cot: typeof k.cot) => {
      const dau = cot.map(x => phan(x, 'C02'))
      const cuoi = cot.map(x => phan(x, 'C01'))
      const hang: [string, number[], boolean?][] = [
        ['Số đầu năm', dau, true],
        ['Tăng trong năm', cuoi.map((v, i) => Math.max(v - dau[i], 0))],
        ['Giảm trong năm', cuoi.map((v, i) => Math.max(dau[i] - v, 0))],
        ['Số cuối năm', cuoi, true],
      ]
      return (
        <Fragment key={ten}>
          {ten && <tr className="dam"><td colSpan={cot.length + 2}>{ten}</td></tr>}
          {hang.map(([t, v, dam]) => (
            <tr key={t} className={dam ? 'dam' : ''}>
              <td>{t}</td>
              {v.map((x, i) => <td key={i} className="num">{money(x)}</td>)}
              <td className="num">{money(v.reduce((a, b) => a + b, 0))}</td>
            </tr>
          ))}
        </Fragment>
      )
    }
    return (
      <table className="tm-bang">
        <thead><tr><th>Chỉ tiêu</th>{k.cot.map(c => <th key={c.t} className="num">{c.t}</th>)}<th className="num">Cộng</th></tr></thead>
        <tbody>
          {nhom(k.haoMon ? 'Nguyên giá' : '', k.cot)}
          {k.haoMon && nhom('Hao mòn luỹ kế', k.haoMon)}
        </tbody>
      </table>
    )
  }

  const bangTuNhap = (k: Extract<Khoi, { loai: 'tuNhap' }>) => {
    const dong = nd.dong[k.id] ?? []
    const ghi = (moi: string[][]) => doi({ ...nd, dong: { ...nd.dong, [k.id]: moi } })
    const suaO = (i: number, j: number, v: string) => ghi(dong.map((d, x) => x === i ? d.map((o, y) => y === j ? v : o) : d))
    return (
      <>
        <table className="tm-bang">
          <thead><tr>{k.cot.map(c => <th key={c.t} className={c.so ? 'num' : ''}>{c.t}</th>)}{!khoa && <th className="tm-xoa" />}</tr></thead>
          <tbody>
            {dong.length === 0 && <tr><td colSpan={k.cot.length + 1} className="tm-trong">Không phát sinh</td></tr>}
            {dong.map((d, i) => (
              <tr key={i}>
                {k.cot.map((c, j) => (
                  <td key={c.t} className={c.so ? 'num' : ''}>
                    {khoa ? (c.so && d[j] ? money(Number(d[j])) : d[j])
                      : c.so ? <OSoGo className="tm-nhap num" val={Number(d[j]) || 0} hien={money} thapPhan={false} am onChange={v => suaO(i, j, String(v))} />
                        : <input className="tm-nhap" aria-label={c.t} value={d[j]} onChange={e => suaO(i, j, e.target.value)} />}
                  </td>
                ))}
                {!khoa && <td className="tm-xoa"><button className="btn sm ghost" onClick={() => ghi(dong.filter((_, x) => x !== i))}>Xoá</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!khoa && <button className="btn sm ghost" onClick={() => ghi([...dong, k.cot.map(() => '')])}>+ Thêm dòng</button>}
      </>
    )
  }

  const oChu = (k: Extract<Khoi, { loai: 'chu' }>) => (
    <div className="tm-chu">
      {k.o.map(o => {
        const v = giaTriChu(nd, k.id, o.k, o.mau)
        const ghi = (x: string) => doi({ ...nd, chu: { ...nd.chu, [`${k.id}.${o.k}`]: x } })
        return (
          <label key={o.k} className={o.batBuoc && !v.trim() ? 'thieu' : ''}>
            <span>{o.t}</span>
            {khoa ? <p>{v || '…'}</p>
              : o.chon ? (
                <Select className="inp" aria-label={o.t} value={v} onChange={e => ghi(e.target.value)}>
                  <option value="">Chọn</option>
                  {o.chon.map(x => <option key={x} value={x}>{x}</option>)}
                </Select>
              ) : o.dai ? <textarea className="inp" rows={2} value={v} onChange={e => ghi(e.target.value)} />
                : <input className="inp" value={v} onChange={e => ghi(e.target.value)} />}
          </label>
        )
      })}
    </div>
  )

  const veKhoi = (k: Khoi) => k.loai === 'chu' ? oChu(k)
    : k.loai === 'chiTiet' ? bangChiTiet(k)
      : k.loai === 'tangGiam' ? bangTangGiam(k)
        : k.loai === 'tuNhap' ? bangTuNhap(k)
          : bangSo(k)

  const tatCa = muc.flatMap(m => m.khoi)
  const dem = (t: TrangThai) => tatCa.filter(k => trangThai(k, nd, sl) === t).length
  const toi = (id: string) => document.getElementById('tm-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const khungNguon = () => {
    if (!chon) return <p className="tm-mo">Bấm vào một ô số để xem số đó lấy từ đâu.</p>
    const d = sl.dong.find(x => x.id === chon.id)
    const khoaO = `${chon.id}.${chon.cot}`
    const tk = [...new Set((d?.thanhPhan ?? []).filter(t => t.cot === chon.cot).flatMap(t => t.tk))]
    return (
      <dl>
        <dt>Ô đang chọn</dt><dd>{chon.ten}, {chon.cot === 'C01' ? 'cuối năm hoặc năm nay' : 'đầu năm hoặc năm trước'}</dd>
        <dt>Nguồn</dt><dd>{tk.length ? `${chon.khoi.nguon}. Tài khoản ${tk.join(', ')}` : NHAP_TAY}</dd>
        <dt>Số máy tính</dt><dd>{money(sl.may(chon.id, chon.cot))}</dd>
        {khoaO in nd.so && !nd.chot && <><dt>Số đã sửa</dt><dd>{money(nd.so[khoaO])}</dd><dd><button className="btn sm" onClick={() => traLai(khoaO)}>Trả lại số máy tính</button></dd></>}
      </dl>
    )
  }

  return (
    <div className="page tm">
      <PageHead title="" meta={`${s.cheDo === 'TT99' ? 'B09-DN' : 'B09-DNN'} · Năm ${NAM}${nd.chot ? ` · Đã chốt lúc ${nd.chot}` : ''}`}>
        <button className="btn" onClick={() => setXemIn(!xemIn)}>{xemIn ? 'Quay lại soạn' : 'Xem bản in'}</button>
        {xemIn && <button className="btn" onClick={() => window.print()}>In</button>}
        {nd.chot ? <button className="btn" onClick={boChot}>Bỏ chốt</button> : <button className="btn pri" onClick={chot}>Chốt số liệu</button>}
      </PageHead>
      <div className={`tm-khung${xemIn ? ' xem-in' : ''}`}>
        {!xemIn && (
          <nav className="card tm-muc">
            <div className="tm-dem">{dem('thieu')} khối còn thiếu · {dem('lech')} khối lệch</div>
            {muc.map(m => (
              <div key={m.id}>
                <button className="tm-muc-lon" onClick={() => toi(m.khoi[0].id)}>{m.id}. {m.ten}</button>
                {m.khoi.map(k => {
                  const t = trangThai(k, nd, sl)
                  return <button key={k.id} onClick={() => toi(k.id)}><i className={`tm-cham ${t}`} title={NHAN[t]} />{k.ten}</button>
                })}
              </div>
            ))}
          </nav>
        )}
        <article className="card tm-giay">
          <h2>BẢN THUYẾT MINH BÁO CÁO TÀI CHÍNH</h2>
          <p className="tm-ky">Năm {NAM}. Đơn vị tính: đồng</p>
          {!xemIn && <p className="tm-ky">Bản mẫu: số lấy từ sổ tháng 8 đến 10/{NAM}, chưa có số năm trước.</p>}
          {muc.map(m => (
            <section key={m.id}>
              <h3>{m.id}. {m.ten}</h3>
              {m.khoi.map(k => (
                <div key={k.id} id={'tm-' + k.id} className="tm-khoi">
                  <h4>{k.ten}{!xemIn && <small>{k.nguon}</small>}</h4>
                  {veKhoi(k)}
                  {!xemIn && chenhLech(k, sl).map(d => (
                    <div key={d.dong} className="tm-lech">Lệch {money(d.tm - d.b!)} so với chỉ tiêu {d.ma} trên {d.mau === 'B01' ? 'Báo cáo tình hình tài chính' : 'Báo cáo kết quả kinh doanh'} ({money(d.b!)}).</div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </article>
        {!xemIn && <aside className="card tm-nguon"><h4>Nguồn số</h4>{khungNguon()}</aside>}
      </div>
    </div>
  )
}

const NHAP_TAY = 'Đơn vị nhập tay, hệ thống chưa tách được từ sổ'
