// Bản mẫu màn soạn Thuyết minh BCTC (10.2.5) TT99, TT133: mục lục, tờ thuyết minh sửa tại chỗ, ô nổi nguồn số (T1133).
import { Fragment, useLayoutEffect, useMemo, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { ModuleDef, ScreenDef } from '../../types'
import { donViHienTai, useSession } from '../../../app/session'
import { money } from '../../../ui/format'
import { OSoGo } from '../../../ui/OSoGo'
import { Select } from '../../../ui/Dropdown'
import { ThongBao } from '../../../ui/ThongBao'
import { mucThuyetMinh, type Khoi } from './khoi'
import { BanIn } from './BanIn'
import { dsOKy } from '../../../ui/generic/ReportScreen'
import { layNguoiKy } from '../../../ui/bao-cao/khoMauIn'
import { COT, DS_LOAI_KY, DS_NAM, chiaTiLe, coSoLieu, docKy, docNoiDung, luuKy, luuNoiDung, tenKy, tinhSoLieu, tinhTrangBan, type KyTm, type NoiDung, type SoLieu } from './so-lieu'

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
  const [ky, setKy] = useState(docKy)
  const doiKy = (moi: KyTm) => { luuKy(moi); setKy(moi) }
  // Mở báo cáo thì hỏi kỳ trước, chọn sẵn kỳ xem lần gần nhất. Đổi kỳ: bấm tên kỳ cạnh tiêu đề để mở lại hộp
  const [chonKy, setChonKy] = useState<KyTm | null>(ky)
  const [daMo, setDaMo] = useState(false)
  return (
    <>
      {/* Đổi kỳ thì dựng lại màn để nạp đúng bản lưu của kỳ đó */}
      {daMo ? <Soan key={`${s.donVi}:${s.cheDo}:${ky.nam}:${ky.loai}`} ky={ky} doiKy={() => setChonKy(ky)} /> : <div className="page tm" />}
      {chonKy && (
        <ThongBao loai="hoi" tieuDe="Chọn kỳ báo cáo" onDong={() => daMo ? setChonKy(null) : history.back()}
          moTa={<>
            <OKy ky={chonKy} doiKy={setChonKy} />
            <span>{tinhTrangBan(s.donVi, s.cheDo, chonKy)}</span>
          </>}
          nut={{ ten: 'Xem báo cáo', onClick: () => { doiKy(chonKy); setDaMo(true); setChonKy(null) } }} />
      )}
    </>
  )
}

function OKy({ ky, doiKy }: { ky: KyTm; doiKy: (k: KyTm) => void }) {
  return (
    <span className="tm-chon-ky">
      <span>Kỳ báo cáo</span>
      <Select className="inp" aria-label="Kỳ báo cáo" value={ky.loai} onChange={e => doiKy({ ...ky, loai: e.target.value })}>
        {DS_LOAI_KY.map(x => <option key={x.k} value={x.k}>{x.ten}</option>)}
      </Select>
      <Select className="inp" aria-label="Năm" value={String(ky.nam)} onChange={e => doiKy({ ...ky, nam: Number(e.target.value) })}>
        {DS_NAM.map(n => <option key={n} value={n}>{n}</option>)}
      </Select>
    </span>
  )
}

function Soan({ ky, doiKy }: { ky: KyTm; doiKy: () => void }) {
  const { s, toast } = useSession()
  const dv = donViHienTai(s)
  const tt = s.ttDv?.[s.donVi]
  const muc = useMemo(
    () => mucThuyetMinh(s.cheDo, { ten: tt?.ten ?? dv.ten, mst: tt?.mst ?? dv.mst, diaChi: tt?.diaChi ?? dv.diaChi }),
    [s.cheDo, dv, tt],
  )
  const [nd, setNd] = useState(() => docNoiDung(s.donVi, s.cheDo, ky))
  const [chon, setChon] = useState<OChon | null>(null)
  const sl = useMemo(() => tinhSoLieu(s.donVi, s.cheDo, nd.so, ky), [s.donVi, s.cheDo, nd.so, ky])

  const doi = (moi: NoiDung) => { setNd(moi); luuNoiDung(s.donVi, s.cheDo, ky, moi) }
  const suaSo = (k: string, v: number) => doi({ ...nd, so: { ...nd.so, [k]: v } })
  const traLai = (k: string) => { const so = { ...nd.so }; delete so[k]; doi({ ...nd, so }) }

  // Lưu: ghi mọi số đang hiện thành số cố định và khoá; Sửa: mở khoá, số chưa sửa tay lấy lại theo sổ.
  // Đang soạn thì từng ô vẫn tự lưu ngầm, thoát ra không mất.
  const ghiSo = (nguon: SoLieu, suaTay: Record<string, number>, thongBao: string) => {
    const so: Record<string, number> = {}
    for (const d of nguon.dong) if (d.kieu === 'chiTiet' || d.kieu === 'nhapTay') for (const c of COT) so[`${d.id}.${c}`] = nguon.so(d.id, c)
    doi({ ...nd, so, chot: new Date().toLocaleString('vi-VN'), suaTruocChot: suaTay })
    toast(thongBao)
  }
  const luu = () => ghiSo(sl, nd.so, 'Đã lưu thuyết minh')

  // Bản đã lưu: so với số tính theo sổ hiện tại (vẫn giữ ô sửa tay) để biết sổ có đổi sau khi lưu
  const moiNhat = useMemo(
    () => nd.chot ? tinhSoLieu(s.donVi, s.cheDo, nd.suaTruocChot ?? {}, ky) : null,
    [s.donVi, s.cheDo, nd.chot, nd.suaTruocChot, ky],
  )
  const doiSo = !moiNhat ? [] : sl.dong
    .filter(d => d.kieu === 'chiTiet' || d.kieu === 'nhapTay')
    .flatMap(d => COT.map(c => ({ khoa: `${d.id}.${c}`, ten: d.ten, cot: c, cu: sl.so(d.id, c), moi: moiNhat.so(d.id, c) })))
    .filter(x => Math.abs(x.cu - x.moi) >= 1)
  const layLai = () => { if (moiNhat) ghiSo(moiNhat, nd.suaTruocChot ?? {}, 'Đã lấy lại số liệu và lưu') }
  const sua = () => doi({ ...nd, chot: undefined, suaTruocChot: undefined, so: nd.suaTruocChot ?? {} })

  // Đang soạn: số lấy theo sổ, riêng ô đã sửa tay thì giữ. Lấy lại số liệu là bỏ số sửa tay của dòng có nguồn từ sổ;
  // dòng không có nguồn (đơn vị nhập tay) giữ nguyên.
  const [hoi, setHoi] = useState<{ khoa: string[]; ten: string } | null>(null)
  // Trạng thái đứng cạnh tên báo cáo, nút đứng trước Hướng dẫn: chỗ chừa sẵn ở phần đầu (ThanhChonBaoCao)
  const [dau, setDau] = useState<{ ten?: Element | null; nut?: Element | null }>({})
  useLayoutEffect(() => {
    setDau({ ten: document.querySelector('.bc-dau-moi .bc-ten-hang'), nut: document.querySelector('.bc-dau-moi .bc-dau-nut') })
  }, [])
  const coNguon = (id: string) => sl.dong.some(d => d.id === id && d.kieu === 'chiTiet')
  const soSuaTay = Object.keys(nd.so).filter(k => coNguon(k.slice(0, k.lastIndexOf('.'))))
  const boSuaTay = (khoaBo: string[], thongBao: string) => {
    doi({ ...nd, so: Object.fromEntries(Object.entries(nd.so).filter(([k]) => !khoaBo.includes(k))) })
    toast(thongBao)
  }

  // 'VI' gom các dòng VI03 đến VI10, là dòng đơn không có dấu chấm
  const dongBang = (tienTo: string) => sl.dong.filter(d => tienTo === 'VI' ? /^VI(0[3-9]|10)$/.test(d.id) : d.id === tienTo || d.id.startsWith(tienTo + '.') || (tienTo === 'V10' && /^V10(P|TH|T\.)/.test(d.id)))
  // Dòng sổ mà một bảng con lấy số: bảng chi tiết, tăng giảm lấy lại theo dòng gốc của nó; bảng tự nhập thì không có
  const nguonBang = (k: Khoi) => k.loai === 'soDu' || k.loai === 'phatSinh' ? dongBang(k.tienTo).map(d => d.id)
    : k.loai === 'chiTiet' ? [k.dong]
      : k.loai === 'tangGiam' ? [...k.cot, ...(k.haoMon ?? [])].map(c => c.dong) : []
  const layLaiBang = (k: Khoi) => {
    const ds = nguonBang(k)
    const khoaSua = soSuaTay.filter(x => ds.includes(x.slice(0, x.lastIndexOf('.'))))
    if (khoaSua.length) setHoi({ khoa: khoaSua, ten: k.ten })
    else boSuaTay([], `Đã lấy số mới nhất từ sổ: ${k.ten}`)
  }

  // Độ rộng cột (%) người dùng tự kéo, nhớ theo từng bảng trong trình duyệt. Tờ in không dùng.
  const [rong, setRong] = useState<Record<string, number[]>>(docRong)
  const ghiRong = (r: Record<string, number[]>) => {
    setRong(r)
    try { localStorage.setItem(KHOA_RONG, JSON.stringify(r)) } catch { /* trình duyệt chặn lưu thì chỉ giữ tới khi rời màn */ }
  }
  const nhomCot = (id: string, n: number, inAn: boolean) => {
    if (inAn) return null
    const dau = n > 3 ? 24 : 40
    const w = rong[id]?.length === n ? rong[id] : [dau, ...Array<number>(n - 1).fill((100 - dau) / (n - 1))]
    return <colgroup>{w.map((x, i) => <col key={i} style={{ width: `${x}%` }} />)}</colgroup>
  }
  // Kéo mép phải tiêu đề: cột này rộng ra thì cột bên cạnh hẹp lại, bảng giữ nguyên bề ngang
  const keoCot = (e: PointerEvent<HTMLElement>, id: string, i: number) => {
    e.preventDefault()
    const o = [...e.currentTarget.closest('tr')!.children].filter(x => !x.classList.contains('tm-xoa'))
    const px = o.map(x => x.getBoundingClientRect().width)
    const tong = px.reduce((a, x) => a + x, 0)
    const w = px.map(x => x / tong * 100)
    const tu = e.clientX, cap = w[i] + w[i + 1]
    const keo = (ev: globalThis.PointerEvent) => {
      const moi = [...w]
      moi[i] = Math.min(cap - 8, Math.max(8, w[i] + (ev.clientX - tu) / tong * 100))
      moi[i + 1] = cap - moi[i]
      ghiRong({ ...rong, [id]: moi })
    }
    const tha = () => { window.removeEventListener('pointermove', keo); window.removeEventListener('pointerup', tha) }
    window.addEventListener('pointermove', keo)
    window.addEventListener('pointerup', tha)
  }
  const mepKeo = (id: string, i: number, n: number, inAn: boolean) => inAn || i >= n - 1 ? null
    : <i className="tm-keo" title="Kéo để đổi độ rộng, bấm đúp để về mặc định" onPointerDown={e => keoCot(e, id, i)}
        onDoubleClick={() => ghiRong(Object.fromEntries(Object.entries(rong).filter(([k]) => k !== id)))} />

  const caNam = ky.loai === 'nam'
  const cuoiKy = caNam ? 'Cuối năm' : 'Cuối kỳ'
  const kyNay = caNam ? 'Năm nay' : 'Kỳ này'
  const kyTruoc = caNam ? 'Năm trước' : 'Kỳ trước'

  const oSo = (id: string, cot: string, ten: string, k: Khoi, nhapDuoc: boolean, khoa: boolean) => {
    const khoaO = `${id}.${cot}`
    const v = sl.so(id, cot)
    const dangChon = !khoa && chon?.id === id && chon.cot === cot
    const lop = `tm-o${!khoa && khoaO in nd.so ? ' sua' : ''}${dangChon ? ' chon' : ''}`
    if (khoa || !nhapDuoc) return <td className={`num ${lop}`}>{money(v)}</td>
    return (
      // Ô nổi nguồn số nằm trong ô đang bấm: tự đi theo khi cuộn, con trỏ ra khỏi ô thì đóng
      <td className={`num ${lop}`} onFocus={() => setChon({ id, cot, ten, khoi: k })}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setChon(null) }}
        onKeyDown={e => { if (e.key === 'Escape') setChon(null) }}>
        <OSoGo className="tm-nhap num" val={v} hien={money} thapPhan={false} am onChange={x => suaSo(khoaO, x)} />
        {dangChon && <div className="tm-noi" tabIndex={-1}>{khungNguon()}</div>}
      </td>
    )
  }

  const bangSo = (k: Extract<Khoi, { loai: 'soDu' | 'phatSinh' }>, khoa: boolean, lopBang: string) => {
    const ds = dongBang(k.tienTo)
    const inAn = lopBang !== 'tm-bang'
    return (
      <table className={lopBang}>
        {nhomCot(k.id, 3, inAn)}
        <thead><tr><th>Chỉ tiêu{mepKeo(k.id, 0, 3, inAn)}</th><th className="num">{k.loai === 'soDu' ? cuoiKy : kyNay}{mepKeo(k.id, 1, 3, inAn)}</th><th className="num">{k.loai === 'soDu' ? 'Đầu năm' : kyTruoc}</th></tr></thead>
        <tbody>
          {ds.filter(d => !(d.kieu === 'tieuDe' && d.id === k.tienTo)).map(d => d.kieu === 'tieuDe'
            ? <tr key={d.id} className="dam"><td colSpan={3}>{d.ten}</td></tr>
            : (
              <tr key={d.id} className={d.kieu === 'tong' || d.dam ? 'dam' : ''}>
                <td>{d.ten}</td>
                {COT.map(c => <Fragment key={c}>{oSo(d.id, c, d.ten, k, d.kieu !== 'tong', khoa)}</Fragment>)}
              </tr>
            ))}
        </tbody>
      </table>
    )
  }

  const bangChiTiet = (k: Extract<Khoi, { loai: 'chiTiet' }>, lopBang: string) => {
    const tiLe = k.ds.map(x => x[1])
    const [cuoi, dau] = COT.map(c => chiaTiLe(sl.so(k.dong, c), tiLe))
    const inAn = lopBang !== 'tm-bang'
    return (
      <table className={lopBang}>
        {nhomCot(k.id, 3, inAn)}
        <thead><tr><th>{k.cotTen}{mepKeo(k.id, 0, 3, inAn)}</th><th className="num">{cuoiKy}{mepKeo(k.id, 1, 3, inAn)}</th><th className="num">Đầu năm</th></tr></thead>
        <tbody>
          {k.ds.map(([ten], i) => <tr key={ten}><td>{ten}</td><td className="num">{money(cuoi[i])}</td><td className="num">{money(dau[i])}</td></tr>)}
          <tr className="dam"><td>Cộng</td><td className="num">{money(sl.so(k.dong, 'C01'))}</td><td className="num">{money(sl.so(k.dong, 'C02'))}</td></tr>
        </tbody>
      </table>
    )
  }

  const bangTangGiam = (k: Extract<Khoi, { loai: 'tangGiam' }>, lopBang: string) => {
    const phan = (cot: { dong: string; tiLe: number }, c: string) => Math.round(sl.so(cot.dong, c) * cot.tiLe)
    const nhom = (ten: string, cot: typeof k.cot) => {
      const dau = cot.map(x => phan(x, 'C02'))
      const cuoi = cot.map(x => phan(x, 'C01'))
      const hang: [string, number[], boolean?][] = [
        ['Số đầu năm', dau, true],
        [caNam ? 'Tăng trong năm' : 'Tăng trong kỳ', cuoi.map((v, i) => Math.max(v - dau[i], 0))],
        [caNam ? 'Giảm trong năm' : 'Giảm trong kỳ', cuoi.map((v, i) => Math.max(dau[i] - v, 0))],
        [caNam ? 'Số cuối năm' : 'Số cuối kỳ', cuoi, true],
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
    const inAn = lopBang !== 'tm-bang'
    const n = k.cot.length + 2
    return (
      <table className={lopBang}>
        {nhomCot(k.id, n, inAn)}
        <thead><tr><th>Chỉ tiêu{mepKeo(k.id, 0, n, inAn)}</th>{k.cot.map((c, i) => <th key={c.t} className="num">{c.t}{mepKeo(k.id, i + 1, n, inAn)}</th>)}<th className="num">Cộng</th></tr></thead>
        <tbody>
          {nhom(k.haoMon ? 'Nguyên giá' : '', k.cot)}
          {k.haoMon && nhom('Hao mòn luỹ kế', k.haoMon)}
        </tbody>
      </table>
    )
  }

  const bangTuNhap = (k: Extract<Khoi, { loai: 'tuNhap' }>, khoa: boolean, lopBang: string) => {
    const dong = nd.dong[k.id] ?? []
    const ghi = (moi: string[][]) => doi({ ...nd, dong: { ...nd.dong, [k.id]: moi } })
    const suaO = (i: number, j: number, v: string) => ghi(dong.map((d, x) => x === i ? d.map((o, y) => y === j ? v : o) : d))
    return (
      <>
        <table className={lopBang}>
          {nhomCot(k.id, k.cot.length, lopBang !== 'tm-bang')}
          <thead><tr>{k.cot.map((c, i) => <th key={c.t} className={c.so ? 'num' : ''}>{c.t}{mepKeo(k.id, i, k.cot.length, lopBang !== 'tm-bang')}</th>)}{!khoa && <th className="tm-xoa" />}</tr></thead>
          <tbody>
            {dong.length === 0 && <tr><td colSpan={k.cot.length + (khoa ? 0 : 1)} className="tm-trong">Không phát sinh</td></tr>}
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

  const oChu = (k: Extract<Khoi, { loai: 'chu' }>, khoa: boolean) => (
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

  const veKhoi = (k: Khoi, khoa: boolean, lopBang = 'tm-bang') => k.loai === 'chu' ? oChu(k, khoa)
    : k.loai === 'chiTiet' ? bangChiTiet(k, lopBang)
      : k.loai === 'tangGiam' ? bangTangGiam(k, lopBang)
        : k.loai === 'tuNhap' ? bangTuNhap(k, khoa, lopBang)
          : bangSo(k, khoa, lopBang)

  const tatCa = muc.flatMap(m => m.khoi)
  const lechBc = tatCa.flatMap(k => chenhLech(k, sl).map(d => ({ ...d, khoi: k })))
  const dem = (t: TrangThai) => tatCa.filter(k => trangThai(k, nd, sl) === t).length
  const toi = (id: string) => document.getElementById('tm-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const khungNguon = () => {
    if (!chon) return null
    const d = sl.dong.find(x => x.id === chon.id)
    const khoaO = `${chon.id}.${chon.cot}`
    const tk = [...new Set((d?.thanhPhan ?? []).filter(t => t.cot === chon.cot).flatMap(t => t.tk))]
    return (
      <dl>
        <dt>Ô đang chọn</dt><dd>{chon.ten}, {chon.cot === 'C01' ? `${cuoiKy.toLowerCase()} hoặc ${kyNay.toLowerCase()}` : `đầu năm hoặc ${kyTruoc.toLowerCase()}`}</dd>
        <dt>Nguồn</dt><dd>{tk.length ? `${chon.khoi.nguon}. Tài khoản ${tk.join(', ')}` : NHAP_TAY}</dd>
        <dt>Số hệ thống tính toán</dt><dd>{money(sl.may(chon.id, chon.cot))}</dd>
        {khoaO in nd.so && !nd.chot && <><dt>Số đã sửa</dt><dd>{money(nd.so[khoaO])}</dd><dd><button className="btn sm" onClick={() => traLai(khoaO)}>Trả lại số hệ thống tính toán</button></dd></>}
      </dl>
    )
  }

  // Tờ in: tiêu đề mục đi liền khối đầu tiên của mục để không rớt một mình cuối trang
  const mauSo = s.cheDo === 'TT99' ? 'B09-DN' : 'B09-DNN'
  const donVi = { ten: tt?.ten ?? dv.ten, mst: tt?.mst ?? dv.mst, diaChi: tt?.diaChi ?? dv.diaChi }
  // Người ký như các báo cáo tài chính khác: họ tên theo "người ký chung" của đơn vị, riêng Người lập biểu là người đang xuất
  const nguoiKy = layNguoiKy(s.donVi)
  const chuKy = dsOKy('bctc', s.cheDo, dv.nguoiDaiDien).map(o => ({ ...o, hoTen: o.chucDanh === 'Người lập biểu' ? s.ten : nguoiKy[o.chucDanh] || o.hoTen }))
  const banIn = (
    <BanIn
      tt={{ ma: '10.2.5', tieuDe: 'Bản thuyết minh báo cáo tài chính', phu: tenKy(ky), kyHieu: mauSo, cheDo: s.cheDo, dv: donVi, ngayLap: '', ky: chuKy }}
      dau={
        <div className="tm-in">
          <div className="paper-h"><div><b>{donVi.ten}</b><br />{donVi.diaChi}<br />MST: {donVi.mst}</div><div className="bc-mau"><b>Mẫu số {mauSo}</b></div></div>
          <h2>BẢN THUYẾT MINH BÁO CÁO TÀI CHÍNH</h2>
          <p className="tm-ky">{tenKy(ky)}</p>
          <p className="tm-dvt">Đơn vị tính: đồng</p>
        </div>
      }
      than={muc.flatMap(m => m.khoi.map((k, i) => (
        <div key={k.id} className="tm-in">
          {i === 0 && <h3>{m.id}. {m.ten}</h3>}
          <div className="tm-in-khoi"><h4>{k.ten}</h4>{veKhoi(k, true, 'rpt tm-bang')}</div>
        </div>
      )))}
      cuoi={<div className="bc-cuoi tm-in-ky"><div className="sign" style={{ gridTemplateColumns: `repeat(${chuKy.length}, 1fr)` }}>{chuKy.map(o => <div key={o.chucDanh} className="sign-col"><b className="sign-chuc-danh">{o.chucDanh}</b><i className="sign-goi-y">{o.goiY}</i><div className="sign-ten">{o.hoTen}</div></div>)}</div></div>}
    />
  )

  return (
    <div className="page tm">
      {dau.ten && createPortal(<span className="tm-tt"><button type="button" title="Đổi kỳ báo cáo" onClick={doiKy}>{tenKy(ky)} ▾</button> · {nd.chot ? `Đã lưu lúc ${nd.chot}` : 'Bản nháp'}</span>, dau.ten)}
      {dau.nut && createPortal(<>
        {!nd.chot && (
          <button className="btn sm" onClick={() => soSuaTay.length ? setHoi({ khoa: soSuaTay, ten: 'toàn bộ thuyết minh' }) : boSuaTay([], 'Đã lấy số mới nhất từ sổ')}>Lấy lại số liệu</button>
        )}
        {nd.chot ? <button className="btn sm" onClick={sua}>Sửa</button> : <button className="btn sm pri" onClick={luu}>Lưu</button>}
        {banIn}
      </>, dau.nut)}
      {hoi && (
        <ThongBao loai="hoi" tieuDe={`Lấy lại số liệu ${hoi.ten}?`} onDong={() => setHoi(null)}
          moTa={`${hoi.khoa.length} ô bạn đã sửa tay sẽ trở về số theo sổ. Chữ đã điền, bảng tự thêm và dòng nhập tay giữ nguyên.`}
          nut={{ ten: 'Lấy lại', onClick: () => { boSuaTay(hoi.khoa, `Đã lấy lại số liệu ${hoi.ten}`); setHoi(null) } }} />
      )}
      <div className="tm-khung">
          <nav className="card tm-muc">
            <div className="tm-dem">
              {dem('thieu') + dem('lech') === 0 && <span className="du">Đã điền đủ, số khớp báo cáo</span>}
              {(['thieu', 'lech'] as const).map(t => dem(t) > 0 && (
                <button key={t} className={t} onClick={() => toi(tatCa.find(k => trangThai(k, nd, sl) === t)!.id)}>
                  <i className={`tm-cham ${t}`} />{dem(t)} {t === 'thieu' ? 'mục chưa điền đủ' : 'mục lệch số với báo cáo'}
                </button>
              ))}
            </div>
            {muc.map(m => (
              <div key={m.id} className="tm-nhom">
                <button className="tm-muc-lon" onClick={() => toi(m.khoi[0].id)}><b>{m.id}.</b><span>{m.ten}</span></button>
                {m.khoi.map(k => {
                  const t = trangThai(k, nd, sl)
                  return <button key={k.id} className="tm-muc-con" onClick={() => toi(k.id)}><i className={`tm-cham ${t}`} title={NHAN[t]} /><span>{k.ten}</span></button>
                })}
              </div>
            ))}
          </nav>
        <article className="card tm-giay">
          <h2>BẢN THUYẾT MINH BÁO CÁO TÀI CHÍNH</h2>
          <p className="tm-ky">{tenKy(ky)}</p>
          <p className="tm-dvt">Đơn vị tính: đồng</p>
          <p className="tm-ky">{coSoLieu(ky) ? 'Bản mẫu: số lấy từ sổ tháng 8 đến 10/2026, chưa có số kỳ trước.' : 'Bản mẫu: sổ mẫu chỉ có tháng 8 đến 10/2026, kỳ này chưa có số.'} Bấm vào một ô số để xem số đó lấy từ đâu.</p>
          {(doiSo.length > 0 || lechBc.length > 0) && (
            <div className="tm-bao" role="alert">
              {doiSo.length > 0 && (
                <div>
                  <b>Sổ đã thay đổi sau khi lưu: {doiSo.length} số khác.</b>
                  <ul>
                    {doiSo.slice(0, 5).map(x => <li key={x.khoa}>{x.ten} ({x.cot === 'C01' ? cuoiKy.toLowerCase() : 'đầu năm'}): đã lưu {money(x.cu)}, hiện là {money(x.moi)}</li>)}
                    {doiSo.length > 5 && <li>Còn {doiSo.length - 5} số khác.</li>}
                  </ul>
                  <button className="btn sm pri" onClick={layLai}>Lấy lại số liệu</button>
                </div>
              )}
              {lechBc.length > 0 && (
                <div>
                  <b>{lechBc.length} chỉ tiêu khác với báo cáo tài chính.</b>
                  <ul>
                    {lechBc.map(d => (
                      <li key={d.dong}><button onClick={() => toi(d.khoi.id)}>{d.khoi.ten}</button>: thuyết minh {money(d.tm)}, {d.mau === 'B01' ? 'Báo cáo tình hình tài chính' : 'Báo cáo kết quả kinh doanh'} chỉ tiêu {d.ma} là {money(d.b!)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {muc.map(m => (
            <section key={m.id}>
              <h3>{m.id}. {m.ten}</h3>
              {m.khoi.map(k => (
                <div key={k.id} id={'tm-' + k.id} className="tm-khoi">
                  <h4>
                    {k.ten}<small>{k.nguon}</small>
                    {!nd.chot && nguonBang(k).length > 0 && <button className="btn sm tm-lay" onClick={() => layLaiBang(k)}>Lấy lại số liệu</button>}
                  </h4>
                  {veKhoi(k, !!nd.chot)}
                  {chenhLech(k, sl).map(d => (
                    <div key={d.dong} className="tm-lech">Lệch {money(d.tm - d.b!)} so với chỉ tiêu {d.ma} trên {d.mau === 'B01' ? 'Báo cáo tình hình tài chính' : 'Báo cáo kết quả kinh doanh'} ({money(d.b!)}).</div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}

const KHOA_RONG = 'iacc-thuyet-minh:rong-cot'
function docRong(): Record<string, number[]> {
  try { return JSON.parse(localStorage.getItem(KHOA_RONG) ?? '{}') } catch { return {} }
}
const NHAP_TAY = 'Đơn vị nhập tay, hệ thống chưa tách được từ sổ'
