// Thẻ gói, đơn hàng thuê bao, thông tin xuất hoá đơn và luồng Mua phí hỗ trợ thêm (T1143, QD148). Thanh toán giả lập.
import { useEffect, useState, type ReactNode } from 'react'
import { CHE_DO_GOI, DIEM_NOI_BAT, GOI, GOIS, TINH_NANG, goiKhuyenDung, type Goi } from '../../app/plan'
import { CAU_HOI, GIA, LINK_SO_SANH, PHI_BUOI, PHI_NGAY, SO_NGAY_DUNG_THU, TEN_DAY_DU, UU_DAI_TU, THANG_TANG, TK_NHAN, VOUCHER, noiDungCK, tinhDon, vnd, type DonTB, type SoNam } from '../../app/thue-bao'
import { ChiTietGoi, TabGoi } from '../../app/gioi-thieu-goi'
import { useDungThu, xetGoi } from '../../app/trai-nghiem'
import { Icon } from '../../ui/Icon'
import { Logo } from '../../ui/Logo'
import { Pk } from '../../ui/Page'
import { donViHienTai, dsDonVi, loaiHinhDv, useSession } from '../../app/session'
import { locCccd, locMst, traCuuMstDm } from '../danh-muc/tra-mst'
import { MaVietQr, chuoiVietQr } from '../../ui/MaVietQr'
import { useLaMobile } from '../../ui/mobile/useLaMobile'
import { SK_QUAY_LAI } from '../../ui/mobile/quayLai'

type KetQua = ReturnType<typeof tinhDon>
export interface MaDaAp { v1: string; v2: string }
export interface HoaDon { mst: string; ten: string; diaChi: string; nguoiMua: string; email: string; sdt: string; cccd: string; khongLay?: boolean; soHopDong?: string; hopDongGiay?: boolean }

type OHd = 'mst' | 'ten' | 'diaChi' | 'email' | 'nguoiMua' | 'sdt' | 'cccd'
const O_HD: [OHd, string][] = [['mst', 'Mã số thuế'], ['ten', 'Tên đơn vị'], ['diaChi', 'Địa chỉ'], ['email', 'Email']]
const O_NGUOI: [OHd, string][] = [['nguoiMua', 'Tên người mua hàng'], ['sdt', 'Số điện thoại'], ['cccd', 'Số CCCD']]
const LOI_MST = 'Mã số thuế gồm 10 số, 12 số, hoặc 14 ký tự dạng 0123456789-001'
const mstDung = (mst: string) => /^(\d{10}|\d{12}|\d{10}-\d{3})$/.test(mst)
const thieuO = (hd: HoaDon, ds: [OHd, string][]) => ds.filter(([k]) => !hd[k].trim()).map(o => o[1].charAt(0).toLowerCase() + o[1].slice(1))

/** coNguoi: đơn mua thuê bao bắt buộc đủ người liên hệ mua hàng. Không lấy hoá đơn thì bỏ qua thông tin xuất hoá đơn */
export function loiHoaDon(hd: HoaDon, coNguoi = false) {
  if (coNguoi) {
    const thieu = thieuO(hd, O_NGUOI)
    if (thieu.length) return `Còn thiếu: ${thieu.join(', ')}.`
    if (!/^0\d{9}$/.test(hd.sdt)) return 'Số điện thoại gồm 10 số, bắt đầu bằng 0.'
    if (!/^\d{12}$/.test(hd.cccd)) return 'Số CCCD gồm 12 số.'
  }
  if (hd.khongLay) return ''
  if (hd.mst.trim() && !mstDung(hd.mst.trim())) return LOI_MST
  const thieu = thieuO(hd, O_HD)
  if (thieu.length) return `Còn thiếu: ${thieu.join(', ')}.`
  return /^\S+@\S+\.\S+$/.test(hd.email.trim()) ? '' : 'Email chưa đúng dạng.'
}

/** Số hợp đồng tự sinh theo đơn hàng, sửa thành số hợp đồng đã có; tích ô bên cạnh khi cần bản giấy (T1143) */
function HopDong({ hd, onDoi, noiDung }: { hd: HoaDon; onDoi: (hd: HoaDon) => void; noiDung: string }) {
  const tuSinh = `HD${noiDung.split(' ').pop()!.slice(2)}`
  return (
    <div className="tbao-hd">
      <b><label htmlFor="tbao-hopdong">Số hợp đồng</label></b> <span className="muted">(Tự sinh số hoặc nhập số hợp đồng sẵn có)</span>
      <div className="tbao-hopdong">
        <input id="tbao-hopdong" className="inp" value={hd.soHopDong ?? tuSinh} placeholder={`Để trống sẽ tự sinh ${tuSinh}`} autoComplete="off"
          onChange={e => onDoi({ ...hd, soHopDong: e.target.value })} />
        <label><input type="checkbox" checked={!!hd.hopDongGiay} onChange={e => onDoi({ ...hd, hopDongGiay: e.target.checked })} /> Lấy hợp đồng giấy</label>
      </div>
    </div>
  )
}

/** Thông tin người liên hệ mua hàng, mọi ô bắt buộc */
function FormNguoiMua({ hd, onDoi }: { hd: HoaDon; onDoi: (hd: HoaDon) => void }) {
  const laMobile = useLaMobile()
  const loc: Partial<Record<OHd, (v: string) => string>> = { sdt: v => v.replace(/\D/g, '').slice(0, 10), cccd: locCccd }
  return (
    <div className="tbao-hd">
      <b>{laMobile ? 'Thông tin mua hàng' : 'Thông tin người liên hệ mua hàng'}</b>
      <div className="tbao-hd-o nguoi">
        {O_NGUOI.map(([k, ten]) => (
          <label key={k}><span>{ten}<span className="tbao-sao" aria-hidden="true"> *</span></span>
            <input className="inp" required inputMode={k === 'nguoiMua' ? 'text' : 'numeric'} value={hd[k]} onChange={e => onDoi({ ...hd, [k]: loc[k]?.(e.target.value) ?? e.target.value })} />
          </label>
        ))}
      </div>
    </div>
  )
}

function FormHoaDon({ hd, onDoi }: { hd: HoaDon; onDoi: (hd: HoaDon) => void }) {
  const { s } = useSession()
  const [loiTra, setLoiTra] = useState('')
  const [cu, setCu] = useState({ mst: '', ten: '', diaChi: '', email: '' })   // điền lại khi chọn lại Có lấy hoá đơn
  // Kính lúp cuối ô Mã số thuế: MST của đơn vị trong tài khoản lấy đúng đơn vị đó, MST khác tra như màn xuất hoá đơn (giả lập)
  const tra = () => {
    const so = hd.mst.trim()
    if (!mstDung(so)) return setLoiTra(so ? LOI_MST : 'Nhập mã số thuế để tra cứu')
    const d = dsDonVi(s).find(x => x.mst === so)
    const kq = d ? { ten: d.ten, diaChi: d.diaChi } : traCuuMstDm(so)!
    setLoiTra('')
    onDoi({ ...hd, ten: kq.ten, diaChi: kq.diaChi })
  }
  return (
    <div className="tbao-hd">
      <div className="row tbao-dau">
        <b>Thông tin xuất hoá đơn điện tử</b>
        <div className="seg tbao-phai">
          <button type="button" className={hd.khongLay ? '' : 'on'} aria-pressed={!hd.khongLay} onClick={() => { if (hd.khongLay) onDoi({ ...hd, khongLay: false, mst: hd.mst || cu.mst, ten: hd.ten || cu.ten, diaChi: hd.diaChi || cu.diaChi, email: hd.email || cu.email }) }}>Có lấy hoá đơn</button>
          <button type="button" className={hd.khongLay ? 'on' : ''} aria-pressed={!!hd.khongLay} onClick={() => { if (!hd.khongLay) { setCu({ mst: hd.mst, ten: hd.ten, diaChi: hd.diaChi, email: hd.email }); setLoiTra(''); onDoi({ ...hd, khongLay: true, mst: '', ten: '', diaChi: '', email: '' }) } }}>Không lấy hoá đơn</button>
        </div>
      </div>
      <div className="tbao-hd-o">
        {O_HD.map(([k, ten]) => (
          <label key={k} className={k}>{ten}
            {k === 'mst' ? <span className="tbao-mst">
              <input className="inp" inputMode="numeric" aria-invalid={!!loiTra} value={hd.mst} onChange={e => { setLoiTra(''); onDoi({ ...hd, mst: locMst(e.target.value) }) }} onBlur={() => hd.mst && !mstDung(hd.mst) && setLoiTra(LOI_MST)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); tra() } }} />
              <button type="button" className="icon-btn" title="Tra cứu mã số thuế, lấy tên đơn vị, địa chỉ" aria-label="Tra cứu mã số thuế" onClick={tra}><Icon n="search" className="ic sm" /></button>
            </span> : <input className="inp" type={k === 'email' ? 'email' : 'text'} value={hd[k]} onChange={e => onDoi({ ...hd, [k]: e.target.value })} />}
            {k === 'mst' && loiTra && <small className="tbao-mst-loi" role="alert">{loiTra}</small>}
          </label>
        ))}
      </div>
    </div>
  )
}

/** Dải 3 thẻ gói, dùng ở gói Standard và màn Thay đổi gói dịch vụ. Loại hình đơn vị quyết định nhãn Khuyên dùng; nút khoá theo xetGoi, kèm lý do (QD165) */
export function CacGoi({ dangDung, chon, onChon, ghiChu, anTieuDe }: {
  anTieuDe?: boolean; dangDung: Goi; chon: Goi | null; onChon: (g: Goi) => void; ghiChu?: ReactNode
}) {
  const [hoi, setHoi] = useState(false)
  const laMobile = useLaMobile()
  const { s } = useSession()
  const khuyen = dangDung === 'S' ? goiKhuyenDung(loaiHinhDv(s, donViHienTai(s))) : null   // chỉ gợi ý khi đang dùng Standard
  const dungThu = useDungThu()
  const nutThu = (g: Goi) => {
    const { khoa, coThu } = xetGoi(s, g)
    return coThu && <button type="button" className="btn tbao-nut-thu" disabled={!!khoa} onClick={() => dungThu.mo(g)}>Dùng thử {SO_NGAY_DUNG_THU} ngày</button>
  }
  const [xemGoi, setXemGoi] = useState<Goi>(chon ?? khuyen ?? GOIS[GOIS.indexOf(dangDung) + 1] ?? dangDung)   // điện thoại: gói đang xem thông tin
  return (
    <section className="tbao-goi-khu" data-hd="cacGoi">
      {!anTieuDe && <h3>{laMobile ? 'Chọn gói phù hợp với bạn' : 'Chọn gói iPOS Accounting phù hợp với mô hình kinh doanh của bạn'}</h3>}
      <div className="note tbao-ca3"><span>{laMobile ? 'Cả 3 gói đều quản lý được nhiều cửa hàng.' : <><b>Cả 3 gói đều phù hợp mô hình chuỗi F&amp;B:</b> quản lý nhiều cửa hàng trong một đơn vị.</>}</span>
        {!laMobile && <a className="tbao-link" href={LINK_SO_SANH} target="_blank" rel="noopener noreferrer">So sánh chi tiết tính năng 3 gói thuê bao iPOS Accounting</a>}</div>
      {laMobile ? <div className="card tbao-goi-xem">
        <TabGoi ds={GOIS} chon={xemGoi} onChon={setXemGoi} khuyen={khuyen} dangDung={dangDung} />
        <ChiTietGoi g={xemGoi} />
        {xemGoi === dangDung ? <p className="tbao-goi-dang">Bạn đang dùng gói này</p>
          : <>
            {xetGoi(s, xemGoi).sap && <span className="chip warn">Sắp ra mắt</span>}
            <button type="button" className={`btn${GOIS.indexOf(xemGoi) > GOIS.indexOf(dangDung) ? ' acc' : ''}`} disabled={!!xetGoi(s, xemGoi).khoa} onClick={() => onChon(xemGoi)}>
              {GOIS.indexOf(xemGoi) > GOIS.indexOf(dangDung) ? 'Nâng cấp lên' : 'Chuyển về'} {GOI[xemGoi].ten}
            </button>
            {nutThu(xemGoi)}
            {xetGoi(s, xemGoi).khoa && <small className="tbao-ly-do">{xetGoi(s, xemGoi).khoa}.</small>}
          </>}
      </div> : <div className="tbao-cac-goi">
        {GOIS.map(g => (
          <div key={g} className={`card tbao-goi${g === dangDung ? ' on' : g === khuyen ? ' khuyen' : ''}`}>
            <span className="tbao-goi-ten"><Logo cao={28} /><Pk g={g} />{g === dangDung && <span className="chip info tbao-dang-dung">Đang dùng</span>}{g === khuyen && g !== dangDung && <span className="chip tbao-khuyen tbao-dang-dung">★ Khuyên dùng</span>}{g !== dangDung && xetGoi(s, g).sap && <span className="chip warn">Sắp ra mắt</span>}</span>
            <span className="muted">{g === 'S' ? 'Kế toán rút gọn cho Hộ kinh doanh, doanh nghiệp' : DIEM_NOI_BAT[g].tieuDe}</span>
            <span className="tbao-gia-dong"><span className="tbao-gia">{g === 'S' ? vnd(0) : vnd(GIA[g][0] / 12)}</span>
              {g !== 'S' && <span className="muted">/cửa hàng/tháng</span>}</span>
            {g === 'S' ? <span className="muted tbao-uu-dai-trong">Miễn phí vĩnh viễn, không giới hạn số lượng cửa hàng</span>
              : <span className="tbao-uu-dai">Ưu đãi từ cửa hàng thứ {UU_DAI_TU}: <b>{vnd(GIA[g][1] / 12)}</b></span>}
            <span className="tbao-cd"><span className="muted">Chế độ kế toán</span><span>{CHE_DO_GOI[g].map(t => <b key={t}>{t}</b>)}</span></span>
            <span className="tbao-tn" role="list">{TINH_NANG[g].map(d => <span key={d} role="listitem"><Icon n="check" className="ic sm" />{d}</span>)}</span>
            {g !== dangDung && <div className="tbao-chan-goi">
              {xetGoi(s, g).khoa && <small className="tbao-ly-do">{xetGoi(s, g).khoa}.</small>}
              <div className="tbao-nut-goi">
                <button type="button" className={`btn tbao-chon${chon === g ? '' : ' acc'}`} aria-pressed={chon === g} disabled={!!xetGoi(s, g).khoa} onClick={() => onChon(g)}>
                  {chon === g ? 'Đã chọn' : 'Chọn gói này'}
                </button>
                {nutThu(g)}
              </div>
            </div>}
          </div>
        ))}
      </div>}
      {dungThu.hop}
      {ghiChu}
      {laMobile ? <>
        <a className="tbao-ss" href={LINK_SO_SANH} target="_blank" rel="noopener noreferrer"><span>Bảng so sánh tính năng chi tiết 3 gói</span><Icon n="chevr" className="ic sm" /></a>
        <div className="card tbao-hoi">
          <h3>Một số câu hỏi thường gặp</h3>
          {CAU_HOI.map(([h, d]) => <details key={h}><summary>{h}<Icon n="chevd" className="ic sm" /></summary><p>{d}</p></details>)}
        </div>
      </> : <>
        <div className="tbao-lienket">
          <button type="button" className="tbao-lk tbao-link" aria-expanded={hoi} onClick={() => setHoi(!hoi)}>Một số câu hỏi thường gặp</button>
        </div>
        {hoi && <div className="card tbao-faq">{CAU_HOI.map(([h, d]) => <details key={h}><summary>{h}</summary><p className="muted">{d}</p></details>)}</div>}
      </>}
    </section>
  )
}

function OMa({ loai, ma, onAp }: { loai: 1 | 2; ma: string; onAp: (m: string) => void }) {
  const [go, setGo] = useState(ma)
  const v = VOUCHER[ma]
  const bao = !ma ? '' : !v ? 'Mã không tồn tại.' : v.loai !== loai ? `Mã này dùng cho ${v.loai === 1 ? 'thuê bao' : 'triển khai'}.` : `Đã áp dụng: ${v.ten}.`
  const ap = () => onAp(go.trim().toUpperCase())
  const dung = !!v && v.loai === loai
  // trả về hai ô: ô nhập nằm trong cột Nội dung, ghi chú nằm ở hai cột Số lượng, Đơn giá
  return (<>
    <td colSpan={3}><div className="tbao-ma">
      <label htmlFor={`tbao-v${loai}`}>{loai === 1 ? 'Mã giảm giá thuê bao' : 'Mã giảm giá phí triển khai'}</label>
      <input id={`tbao-v${loai}`} className="inp" value={go} placeholder="Nhập mã" autoComplete="off"
        onChange={e => { setGo(e.target.value); if (ma) onAp('') }} onKeyDown={e => { if (e.key === 'Enter') ap() }} />
      <button type="button" className="btn sm" onClick={ap}>Áp dụng</button>
    </div></td>
    <td colSpan={2} className={`tbao-ma-bao${dung ? ' dung' : ''}`} role="status">{bao}</td>
  </>)
}

/** Dòng dịch vụ của bảng đơn hàng */
export function Dong({ ten, ghi, sl, dg, tt, rong, onXoa }: { ten: string; ghi?: string; sl: ReactNode; dg: number; tt: number; rong?: number; onXoa?: () => void }) {
  return (
    <tr>
      <td>{ten}{ghi && <span className={`chip tbao-nhan${ghi === 'Bắt buộc' ? ' warn' : ghi.startsWith('Ưu') ? ' info' : ''}`}>{ghi}</span>}{onXoa && <button type="button" className="icon-btn tbao-xoa" title={`Xoá ${ten.toLowerCase()}`} aria-label={`Xoá ${ten.toLowerCase()}`} onClick={onXoa}><Icon n="trash" className="ic sm" /></button>}</td>
      <td className="num" colSpan={rong}>{sl}</td><td className="num">{vnd(dg)}</td><td className="num">{vnd(tt)}</td>
    </tr>
  )
}
export function SoO({ ten, dv, v, min, onDoi }: { ten: string; dv: string; v: number; min: number; onDoi: (v: number) => void }) {
  return (
    <>
      <input type="number" className="inp tbao-so" min={min} max={30} value={v} aria-label={ten}
        onChange={e => onDoi(Math.min(30, Math.max(min, Math.floor(+e.target.value || 0))))} />
      <span className="tbao-dv">{dv}</span>
    </>
  )
}

/** Điện thoại: đơn hàng chia trang. 1 là thời hạn và cửa hàng, 2 là người mua và hoá đơn, 3 là mã QR. Web trả 0, hiện hết một trang */
function useTrangDon(tra: boolean, setTra: (v: boolean) => void) {
  const laMobile = useLaMobile()
  const [sau, setSau] = useState(false)
  const trang = !laMobile ? 0 : tra ? 3 : sau ? 2 : 1
  useEffect(() => { if (trang) document.querySelector('.m-than')?.scrollTo(0, 0) }, [trang])
  useEffect(() => {
    if (trang < 2) return
    // màn cha thấy đơn đang ở trang 2, 3 thì nhường, chỉ lùi một trang trong đơn
    const lui = (e: Event) => { e.preventDefault(); if (trang === 3) setTra(false); else setSau(false) }
    window.addEventListener(SK_QUAY_LAI, lui)
    return () => window.removeEventListener(SK_QUAY_LAI, lui)
  }, [trang])
  return { trang, sangSau: () => setSau(true) }
}
const DauTrangSau = ({ tien }: { tien: number }) => <div className="tbao-dau-sau"><span>Tổng phải trả</span><b>{vnd(tien)}</b></div>

/** Đơn hàng kèm thông tin xuất hoá đơn. Bấm Thanh toán thì tạo đơn chờ thanh toán (onTao), hiện mã QR, xác nhận đã chuyển khoản mới xong */
export function DonHang({ r, goi, dong, lanDau, ngay, setNgay, buoi, setBuoi, ma, setMa, hd, setHd, duoiTong, chanTrai, khoaTra, noiDung, nam, setNam, onTao, onXong }: {
  r: KetQua; goi: 'PL' | 'PR'
  dong: ReactNode          // các dòng thuê bao
  lanDau: boolean; ngay: number; setNgay: (v: number) => void
  buoi: number; setBuoi: (v: number) => void
  ma: MaDaAp; setMa: (m: MaDaAp) => void
  hd: HoaDon; setHd: (hd: HoaDon) => void
  duoiTong?: ReactNode; chanTrai?: ReactNode; khoaTra?: boolean; noiDung: string; nam: SoNam; setNam: (v: SoNam) => void; onTao: () => void; onXong: () => void
}) {
  const [mo, setMo] = useState({ v1: false, v2: false, buoi: false })
  const [tra, setTra] = useState(false)
  const { trang, sangSau } = useTrangDon(tra, setTra)
  const [dongY, setDongY] = useState(false)
  const [loi, setLoi] = useState('')
  const coPhi = lanDau && r.don > 0
  const hienV1 = mo.v1 || !!ma.v1
  const hienV2 = coPhi && (mo.v2 || !!ma.v2)
  const hienBuoi = r.moiTraining && (mo.buoi || buoi > 0)
  const lk = (chu: string, k: keyof typeof mo) => <button type="button" className="tbao-lk tbao-link" onClick={() => setMo({ ...mo, [k]: true })}>{chu}</button>
  const dongMa = (loai: 1 | 2, giam: number) => (
    <tr>
      {tra ? <td colSpan={5}>Voucher {loai === 1 ? ma.v1 : ma.v2}</td> : <OMa loai={loai} ma={loai === 1 ? ma.v1 : ma.v2} onAp={m => setMa(loai === 1 ? { ...ma, v1: m } : { ...ma, v2: m })} />}
      <td className="num">{giam > 0 ? `− ${vnd(giam)}` : ''}</td>
    </tr>
  )
  const cong = (ten: string, v: number) => <tr className="tbao-cong"><td colSpan={5}>{ten}</td><td className="num">{vnd(v)}</td></tr>
  const bamTra = () => { const l = loiHoaDon(hd, true); setLoi(l); if (!l) { onTao(); setTra(true) } }
  const lks = !tra && (
    <span className="tbao-lks">
      {!hienV1 && lk('Nhập mã giảm giá phí thuê bao', 'v1')}
      {r.moiTraining && !hienBuoi && lk('+ Buổi triển khai thêm', 'buoi')}
      {coPhi && !hienV2 && lk('Nhập mã giảm giá phí triển khai', 'v2')}
    </span>
  )
  const phanCh = <>
      <div className="tbao-cuon">
        <table className="tbl tbao-phieu tbao-theo-ch">
          <thead><tr><th>Nội dung</th><th>Loại thuê bao</th><th>Gói thuê bao</th><th>Thời hạn</th><th className="num">Đơn giá</th><th className="num">Thành tiền</th></tr></thead>
          <tbody>
            {dong}
            {hienV1 && dongMa(1, r.giam)}
            {!trang && r.don > 0 && <tr className="tbao-cong"><td>Cộng thuê bao</td><td colSpan={4}>{r.don} cửa hàng × {nam} năm</td><td className="num">{vnd(r.tam - r.giam)}</td></tr>}
            {r.soNgay > 0 && <Dong rong={3} ten="Triển khai ban đầu" ghi="Bắt buộc" sl={tra ? `${r.soNgay} ngày` : <SoO ten="Số ngày" dv="ngày" v={ngay} min={1} onDoi={setNgay} />} dg={PHI_NGAY} tt={r.soNgay * PHI_NGAY} />}
            {hienBuoi && <Dong rong={3} ten="Buổi triển khai thêm" ghi="Tuỳ chọn" sl={tra ? `${r.soBuoi} buổi` : <SoO ten="Số buổi" dv="buổi" v={buoi} min={0} onDoi={setBuoi} />} dg={PHI_BUOI} tt={r.soBuoi * PHI_BUOI} onXoa={trang ? () => { setBuoi(0); setMo({ ...mo, buoi: false }) } : undefined} />}
            {hienV2 && dongMa(2, r.giam2)}
            {!trang && (r.soBuoi > 0 || r.giam2 > 0) && cong('Cộng triển khai', r.phi - r.giam2)}
            <tr className="tbao-tong"><td colSpan={4}>Tổng phải trả{trang > 0 && r.don > 0 && <small className="tbao-tong-phu">{r.don} cửa hàng × {nam} năm{THANG_TANG[nam] > 0 && ` + ${THANG_TANG[nam]} tháng`}</small>}</td><td colSpan={2} className="num" aria-live="polite">{vnd(r.tra)}</td></tr>
          </tbody>
        </table>
      </div>
      {duoiTong}
      {!tra && <small className="muted">Mã để thử: TB10, TB500 (thuê bao){coPhi && ' · TK20, TK500 (triển khai)'} · DT001 (người giới thiệu).</small>}
  </>

  return (
    <div className={`card tbao-hai${trang ? ` tbao-tr${trang}` : ''}`}>
    <div className="tbao-the tbao-don">
      <div className="row tbao-dau">
        <b><Icon n="receipt" className="ic sm" /> Đơn hàng</b>
        {!trang && lks}
      </div>
      {!tra && r.don > 0 && (
        <fieldset className="tbao-han">
          <legend>Thời hạn</legend>
          {([1, 2, 3] as SoNam[]).map(n => (
            <label key={n} className={n === nam ? 'on' : ''}>
              <input type="radio" name="tbao-han" checked={n === nam} onChange={() => setNam(n)} />
              <b>{n} năm</b>
              {THANG_TANG[n] > 0 && <span className="tbao-uu-dai">Tặng {THANG_TANG[n]} tháng sử dụng</span>}
              <small className="muted">Thời gian sử dụng: {n * 12 + THANG_TANG[n]} tháng</small>
            </label>
          ))}
        </fieldset>
      )}
      {trang ? <section className="tbao-khoi"><b className="tbao-muc">Cửa hàng trong đơn</b>{phanCh}{lks}</section> : phanCh}
    </div>
    <div className="tbao-the tbao-don tbao-cot">
      {tra ? (
        <div className="tbao-qr">
          <ThongTinThanhToan tien={r.tra} noiDung={noiDung} />
        </div>
      ) : <>
        {trang > 0 && <DauTrangSau tien={r.tra} />}
        <HopDong hd={hd} onDoi={setHd} noiDung={noiDung} />
        <FormNguoiMua hd={hd} onDoi={v => { setHd(v); setLoi('') }} />
        <FormHoaDon hd={hd} onDoi={v => { setHd(v); setLoi('') }} />
        <NguoiGioiThieu />
        <label className="row"><input type="checkbox" checked={dongY} onChange={e => setDongY(e.target.checked)} /> <span>Đồng ý chia sẻ dữ liệu cá nhân<span className="tbao-sao" aria-hidden="true"> *</span></span></label>
      </>}
    </div>
    <div className="tbao-chan-day">
      {trang < 2 && chanTrai}
      <span className="muted" role="status">{loi}</span>
      {tra ? <>
        <button type="button" className="btn tbao-phai" onClick={() => setTra(false)}>Quay lại</button>
        <button type="button" className="btn acc" onClick={onXong}>Tôi đã chuyển khoản (giả lập)</button>
      </> : trang === 1 ? <button type="button" className="btn acc" disabled={khoaTra} onClick={sangSau}>Tiếp tục</button>
        : <button type="button" className="btn acc tbao-phai" disabled={khoaTra || !dongY || thieuO(hd, O_NGUOI).length > 0} onClick={bamTra}><Icon n="bank" className="ic sm" /> Thanh toán</button>}
    </div>
    </div>
  )
}

/** Người giới thiệu đơn hàng, không bắt buộc. Bản mẫu nhận email @ipos.vn hoặc mã đối tác DTxxx */
function NguoiGioiThieu() {
  const laMobile = useLaMobile()
  const [v, setV] = useState('')
  const { toast } = useSession()
  const [sai, setSai] = useState(false)
  const kiem = () => {
    const ok = /^([^\s@]+@ipos\.vn|DT\d{3,})$/i.test(v.trim())
    setSai(!ok)
    if (ok) toast('Đã xác nhận khớp thông tin')
  }
  return (
    <div className="tbao-gt">
      <p><label htmlFor="tbao-gt">Người giới thiệu</label> <span className="muted">(email nhân viên iPOS hoặc mã đối tác{laMobile ? '' : ' đã tư vấn'})</span></p>
      <div>
        <span><Icon n="users" className="ic sm" /><input id="tbao-gt" className="inp" placeholder="Người giới thiệu" value={v}
          onChange={e => { setV(e.target.value); setSai(false) }} onKeyDown={e => { if (e.key === 'Enter' && v.trim()) kiem() }} /></span>
        <button type="button" className="btn" disabled={!v.trim()} onClick={kiem}>Kiểm tra</button>
      </div>
      {sai && <small className="tbao-gt-bao" role="alert">Không tìm thấy người giới thiệu.</small>}
    </div>
  )
}

/** Mã QR, tài khoản nhận và nội dung chuyển khoản */
function ThongTinThanhToan({ tien, noiDung }: { tien: number; noiDung: string }) {
  const laMobile = useLaMobile()
  const { s } = useSession()
  const dong: [string, string][] = [['Ngân hàng', TK_NHAN.nganHang], ['Chủ tài khoản', TK_NHAN.chuTk], ['Số tài khoản', TK_NHAN.soTk], ['Số tiền', vnd(tien)], ['Nội dung chuyển khoản', noiDung]]
  return (
    <>
      <b className="tbao-tt-ten">Thông tin thanh toán</b>
      {s.thuMan?.khongQr ? <p className="tbao-khong-qr" role="status">Chưa tạo được mã QR. Vui lòng chuyển khoản theo thông tin dưới đây.</p> : <MaVietQr chuoi={chuoiVietQr(TK_NHAN.bin, TK_NHAN.soTk, tien, noiDung)} nhan={`Mã VietQR chuyển ${vnd(tien)}`} />}
      <dl className="tbao-tk">{dong.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {laMobile ? <div className="tbao-luu-y"><Icon n="clock" /><p>Vui lòng chuyển <b>đúng số tiền và nội dung</b> để hệ thống tự xác nhận.</p></div>
        : <p className="muted">Vui lòng chuyển đúng số tiền và nội dung để hệ thống tự xác nhận.</p>}
    </>
  )
}

export function Training({ hdDau, onTao, onXong, onDong }: { hdDau: HoaDon; onTao: (buoi: number, tien: number) => void; onXong: (buoi: number, tien: number) => void; onDong?: () => void }) {
  const laMobile = useLaMobile()
  const [buoi, setBuoi] = useState(1)
  const [lich, setLich] = useState('')
  const [gio, setGio] = useState('Buổi sáng')
  const [ghiChu, setGhiChu] = useState('')
  const [tra, setTra] = useState(false)
  const { trang, sangSau } = useTrangDon(tra, setTra)
  const [dongY, setDongY] = useState(false)
  const [hd, setHd] = useState(hdDau)
  const [loi, setLoi] = useState('')
  const r = tinhDon({ goi: 'PL', co: 0, don: 0, them: 0, uu: 0, lanDau: false, ngay: 0, buoi, v1: '', v2: '' })
  const bamTra = () => { const l = loiHoaDon(hd, true); setLoi(l); if (!l) { onTao(buoi, r.tra); setTra(true) } }
  const sao = <span className="tbao-sao" aria-hidden="true"> *</span>
  // Cùng bố cục với đơn mua phần mềm: đơn hàng bên trái, người mua và hoá đơn hoặc mã QR bên phải (T1143)
  return (
    <div className="tbao-luong">
      <div className="row tbao-dau">
        {onDong && <button type="button" className="btn sm" onClick={onDong}>← Danh sách cửa hàng</button>}
        <h2>Mua phí hỗ trợ thêm</h2>
      </div>
      <div className={`card tbao-hai${trang ? ` tbao-tr${trang}` : ''}`}>
        <div className="tbao-the tbao-don">
          <div className="row tbao-dau"><b><Icon n="receipt" className="ic sm" /> Đơn hàng</b></div>
          <fieldset className="tbao-ht" disabled={tra}>
            <div className="f"><span className="muted">Số buổi{sao}</span><span className="tbao-sobuoi"><SoO ten="Số buổi" dv="buổi" v={buoi} min={1} onDoi={setBuoi} /></span></div>
            <div className="f"><label htmlFor="tbao-lich">Ngày muốn hỗ trợ{sao}</label>
              <input id="tbao-lich" type="date" className="inp" required value={lich} onChange={e => setLich(e.target.value)} /></div>
            {laMobile ? <div className="f"><span id="tbao-gio-nhan">Chọn buổi{sao}</span>
              <div className="tbao-buoi" role="radiogroup" aria-labelledby="tbao-gio-nhan" aria-required="true">
                {['Buổi sáng', 'Buổi chiều'].map(x => <label key={x} className={x === gio ? 'on' : ''}><input type="radio" name="tbao-gio" checked={x === gio} onChange={() => setGio(x)} />{x}</label>)}
              </div></div>
              : <div className="f"><label htmlFor="tbao-gio">Chọn buổi{sao}</label>
                <select id="tbao-gio" className="inp" value={gio} onChange={e => setGio(e.target.value)}><option>Buổi sáng</option><option>Buổi chiều</option></select></div>}
            <div className="f tbao-ghichu"><label htmlFor="tbao-ghichu">Ghi chú</label>
              <textarea id="tbao-ghichu" className="inp" rows={2} placeholder="Nội dung cần hỗ trợ" value={ghiChu} onChange={e => setGhiChu(e.target.value)} />
              <small className="muted">Chúng tôi sẽ liên hệ để xác nhận lại lịch hỗ trợ.</small></div>
          </fieldset>
          <div className="tbao-cuon">
            <table className="tbl tbao-phieu">
              <thead><tr><th>Nội dung</th><th className="num">Số lượng</th><th className="num">Đơn giá</th><th className="num">Thành tiền</th></tr></thead>
              <tbody>
                <Dong ten="Buổi hỗ trợ thêm" sl={`${buoi} buổi`} dg={PHI_BUOI} tt={r.phi} />
                <tr className="tbao-tong"><td colSpan={3}>Tổng phải trả</td><td className="num" aria-live="polite">{vnd(r.tra)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="tbao-the tbao-don tbao-cot">
          {tra ? (
            <div className="tbao-qr">
              <ThongTinThanhToan tien={r.tra} noiDung={noiDungCK(hdDau.mst)} />
            </div>
          ) : <>
            {trang > 0 && <DauTrangSau tien={r.tra} />}
            <HopDong hd={hd} onDoi={setHd} noiDung={noiDungCK(hdDau.mst)} />
            <FormNguoiMua hd={hd} onDoi={v => { setHd(v); setLoi('') }} />
            <FormHoaDon hd={hd} onDoi={v => { setHd(v); setLoi('') }} />
            <NguoiGioiThieu />
            <label className="row"><input type="checkbox" checked={dongY} onChange={e => setDongY(e.target.checked)} /> <span>Đồng ý chia sẻ dữ liệu cá nhân{sao}</span></label>
          </>}
        </div>
        <div className="tbao-chan-day">
          <span className="muted" role="status">{loi}</span>
          {tra ? <>
            <button type="button" className="btn tbao-phai" onClick={() => setTra(false)}>Quay lại</button>
            <button type="button" className="btn acc" onClick={() => onXong(buoi, r.tra)}>Tôi đã chuyển khoản (giả lập)</button>
          </> : trang === 1 ? <button type="button" className="btn acc" disabled={!lich} onClick={sangSau}>Tiếp tục</button>
            : <button type="button" className="btn acc tbao-phai" disabled={!dongY || !lich || thieuO(hd, O_NGUOI).length > 0} onClick={bamTra}><Icon n="bank" className="ic sm" /> Thanh toán</button>}
        </div>
      </div>
    </div>
  )
}

/** Mở lại đơn đang chờ từ nút Thanh toán tiếp */
export function ThanhToanTiep({ don, noiDung, onDong, onHuy, onXong }: { don: DonTB; noiDung: string; onDong?: () => void; onHuy: () => void; onXong: () => void }) {
  return (
    <div className="tbao-luong">
      <div className="row tbao-dau">
        {onDong && <button type="button" className="btn sm" onClick={onDong}>← Danh sách cửa hàng</button>}
        <h2>Thanh toán đơn {don.ma}</h2>
      </div>
      <section className="card tbao-the">
        <p className="muted">{don.nd}, tạo ngày {don.ngay}</p>
        <div className="tbao-qr"><ThongTinThanhToan tien={don.tien} noiDung={noiDung} /></div>
        <div className="tbao-nut tbao-tiep-nut">
          <button type="button" className="btn" onClick={onHuy}>Huỷ đơn</button>
          <button type="button" className="btn acc" onClick={onXong}>Tôi đã chuyển khoản (giả lập)</button>
        </div>
      </section>
    </div>
  )
}

export interface DonXong { nd: string; tien: number; ck: string; thoiHan?: string; email?: string; ghi?: string; ds?: { id: string; ten: string; han: string }[] }

/** Điện thoại: màn xác nhận sau khi thanh toán xong, thay cho dòng báo nhỏ của web */
export function XacNhanThanhToan({ don, onGoi, onTrangChu }: { don: DonXong; onGoi: () => void; onTrangChu: () => void }) {
  useEffect(() => { document.querySelector('.m-than')?.scrollTo(0, 0) }, [])
  const dong = ([['Nội dung', don.nd], ['Thời hạn mua', don.thoiHan], ['Hình thức', 'Chuyển khoản'], ['Nội dung chuyển khoản', don.ck], ['Email nhận hoá đơn', don.email]] as [string, string | undefined][]).filter(d => d[1])
  return (
    <div className="tbao-xong">
      <div className="tbao-xong-dau" role="status">
        <span className="tbao-xong-ic"><Icon n="check" /></span>
        <h2>Thanh toán thành công</h2>
        <b>{vnd(don.tien)}</b>
        {don.ghi && <p>{don.ghi}</p>}
      </div>
      <section className="tbao-xong-khoi">
        <h3>Thông tin đơn hàng</h3>
        <dl>{dong.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      {!!don.ds?.length && <section className="tbao-xong-khoi">
        <h3>Hạn dùng mới</h3>
        <dl>{don.ds.map(d => <div key={d.id}><dt>{d.ten}</dt><dd>{d.han}</dd></div>)}</dl>
      </section>}
      <div className="tbao-xong-chan">
        <button type="button" className="btn" onClick={onGoi}>Xem gói thuê bao</button>
        <button type="button" className="btn acc" onClick={onTrangChu}>Về Trang chủ</button>
      </div>
    </div>
  )
}
