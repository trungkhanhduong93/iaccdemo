// Đơn hàng thuê bao và luồng Mua gói, Mua thêm cửa hàng, Đặt training, Gia hạn (T1143, QD148). Thanh toán giả lập.
import { useState, type ReactNode } from 'react'
import { DIEM_NOI_BAT, GOIS, type Goi } from '../../app/plan'
import { GIA, LINK_SO_SANH, PHI_BUOI, PHI_NGAY, TEN_DAY_DU, VOUCHER, tinhDon, vnd, type DauVaoDon, type GoiTraPhi } from '../../app/thue-bao'
import { GoiLogo } from '../../ui/GoiLogo'
import { Icon } from '../../ui/Icon'

export type KieuDon = 'moi' | 'them' | 'train' | 'gia-han'
type KetQua = ReturnType<typeof tinhDon>
export interface MaDaAp { v1: string; v2: string }

export function LinkSoSanh() {
  return <a className="tbao-link" href={LINK_SO_SANH} target="_blank" rel="noopener noreferrer">So sánh chi tiết tính năng 3 gói thuê bao iPOS Accounting</a>
}
export function GhiChuChuoi() {
  return <div className="note"><span><b>Cả 3 gói đều phù hợp mô hình chuỗi F&amp;B:</b> quản lý nhiều cửa hàng trong một đơn vị.</span></div>
}
/** Logo, tên, giá, tính năng của một gói; dùng ở dải gói và bước chọn gói */
export function NoiDungGoi({ g, them }: { g: Goi; them?: ReactNode }) {
  return (
    <>
      <span className="tbao-goi-ten"><GoiLogo g={g} size={34} /><b>{TEN_DAY_DU[g]}</b>{them}</span>
      <span className="muted">{DIEM_NOI_BAT[g].tieuDe}</span>
      <span className="tbao-gia">{g === 'S' ? 'Miễn phí' : vnd(GIA[g][0])}</span>
      <span className="muted">{g === 'S' ? 'trọn đời, không giới hạn cửa hàng' : `mỗi cửa hàng mỗi năm · từ 3 cửa hàng: ${vnd(GIA[g][1])}`}</span>
      <span className="tbao-tn" role="list">{DIEM_NOI_BAT[g].ds.map(d => <span key={d} role="listitem"><Icon n="check" className="ic sm" />{d}</span>)}</span>
    </>
  )
}

function OMa({ loai, ma, onAp }: { loai: 1 | 2; ma: string; onAp: (m: string) => void }) {
  const [go, setGo] = useState(ma)
  const v = VOUCHER[ma]
  const ten = loai === 1 ? 'Mã voucher thuê bao' : 'Mã voucher triển khai, training'
  const bao = !ma ? '' : !v ? `Mã ${ma} không tồn tại.` : v.loai !== loai ? `Mã này dùng cho ${v.loai === 1 ? 'thuê bao' : 'triển khai, training'}.` : `Đã áp dụng: ${v.ten}.`
  const ap = () => onAp(go.trim().toUpperCase())
  return (
    <div className="tbao-ma">
      <label htmlFor={`tbao-v${loai}`}>{ten}</label>
      <input id={`tbao-v${loai}`} className="inp" value={go} placeholder="Nhập mã" autoComplete="off"
        onChange={e => { setGo(e.target.value); if (ma) onAp('') }} onKeyDown={e => { if (e.key === 'Enter') ap() }} />
      <button type="button" className="btn sm" onClick={ap}>Áp dụng</button>
      <small role="status">{bao}</small>
    </div>
  )
}

/** Bảng đơn hàng. onMa bỏ trống là chỉ xem (bước thanh toán) */
export function BangDon({ r, kieu, goi, ma, onMa, buoi }: {
  r: KetQua; kieu: KieuDon; goi: GoiTraPhi; ma: MaDaAp; onMa?: (m: Partial<MaDaAp>) => void
  buoi?: ReactNode   // ô nhập số buổi ở đơn gia hạn
}) {
  const dongMa = (loai: 1 | 2, giam: number) => (onMa || giam > 0) && (
    <tr>
      <td colSpan={3}>{onMa ? <OMa loai={loai} ma={loai === 1 ? ma.v1 : ma.v2} onAp={m => onMa(loai === 1 ? { v1: m } : { v2: m })} /> : `Voucher ${loai === 1 ? ma.v1 : ma.v2}`}</td>
      <td className="num">{giam > 0 ? `− ${vnd(giam)}` : ''}</td>
    </tr>
  )
  const hang = (ten: string, ghi: string, sl: ReactNode, dg: number, tt: number) => (
    <tr><td>{ten}{ghi && <span className={`chip tbao-nhan${ghi === 'Bắt buộc' ? ' warn' : ghi.startsWith('Giá') ? ' info' : ''}`}>{ghi}</span>}</td><td className="num">{sl}</td><td className="num">{vnd(dg)}</td><td className="num">{vnd(tt)}</td></tr>
  )
  const cong = (ten: string, v: number) => <tr className="tbao-cong"><td colSpan={3}>{ten}</td><td className="num">{vnd(v)}</td></tr>
  const coBuoi = kieu === 'train' || kieu === 'gia-han' || r.moiTraining
  return (
    <div className="tbao-cuon">
      <table className="tbl tbao-phieu">
        <thead><tr><th>Nội dung</th><th className="num">Số lượng</th><th className="num">Đơn giá</th><th className="num">Thành tiền</th></tr></thead>
        <tbody>
          {r.don > 0 && <>
            <tr className="grp"><td colSpan={4}>Thuê bao phần mềm</td></tr>
            {hang(`${kieu === 'gia-han' ? 'Gia hạn' : 'Thuê bao'} ${TEN_DAY_DU[goi]}, 1 năm`, r.chuoi ? 'Giá chuỗi (từ 3 cửa hàng)' : 'Giá lẻ', `${r.don} cửa hàng`, r.donGia, r.tam)}
            {dongMa(1, r.giam)}
            {cong('Cộng thuê bao', r.tam - r.giam)}
          </>}
          <tr className="grp"><td colSpan={4}>Triển khai, training</td></tr>
          {r.soNgay > 0 && hang('Triển khai ban đầu', 'Bắt buộc', `${r.soNgay} ngày`, PHI_NGAY, r.soNgay * PHI_NGAY)}
          {coBuoi && hang(kieu === 'train' ? 'Buổi training' : 'Buổi triển khai thêm', kieu === 'train' ? '' : 'Tuỳ chọn', buoi ?? `${r.soBuoi} buổi`, PHI_BUOI, r.soBuoi * PHI_BUOI)}
          {dongMa(2, r.giam2)}
          {cong('Cộng triển khai', r.phi - r.giam2)}
          <tr className="tbao-tong"><td colSpan={3}>Tổng phải trả</td><td className="num" aria-live="polite">{vnd(r.tra)}</td></tr>
        </tbody>
      </table>
      {onMa && <small className="muted">Mã để thử: TB10, TB500 (thuê bao) · TK20, TK500 (triển khai).</small>}
    </div>
  )
}

function Dem({ ten, v, min, onDoi }: { ten: string; v: number; min: number; onDoi: (v: number) => void }) {
  return (
    <div className="row tbao-dem">
      <span>{ten}</span>
      <button type="button" className="btn sm" disabled={v <= min} aria-label={`Bớt ${ten}`} onClick={() => onDoi(v - 1)}>−</button>
      <b>{v}</b>
      <button type="button" className="btn sm" aria-label={`Thêm ${ten}`} onClick={() => onDoi(v + 1)}>+</button>
    </div>
  )
}

const BUOC = { goi: 'Chọn gói', sl: 'Số cửa hàng', train: 'Training, triển khai', buoi: 'Chọn buổi training', don: 'Đơn hàng, voucher', tra: 'Thanh toán' }
const CAC_BUOC: Record<KieuDon, (keyof typeof BUOC)[]> = {
  moi: ['goi', 'train', 'don', 'tra'], them: ['sl', 'train', 'don', 'tra'], train: ['buoi', 'don', 'tra'], 'gia-han': ['tra'],
}
const TEN_KIEU: Record<KieuDon, string> = { moi: 'Mua gói', them: 'Mua thêm cửa hàng', train: 'Đặt training', 'gia-han': 'Gia hạn thuê bao' }

export interface DonXong { kieu: KieuDon; goi: Goi; n: number; buoi: number; lich: string; tien: number }

export function LuongMua({ kieu, goiDau, co, lanDau, giaHan, donVi, hkd, onXong, onDong }: {
  kieu: KieuDon; goiDau: Goi; co: number; lanDau: boolean
  giaHan?: { don: number; them: number; buoi: number; ma: MaDaAp }   // đơn gia hạn đã chọn ở bảng cửa hàng
  donVi: { ten: string; mst: string }
  hkd: boolean   // hộ kinh doanh không mua Pro
  onXong: (d: DonXong) => void; onDong: () => void
}) {
  const [b, setB] = useState(0)
  const [goi, setGoi] = useState<Goi>(hkd && goiDau === 'PR' ? 'PL' : goiDau)
  const [n, setN] = useState(kieu === 'moi' ? 2 : 1)
  const [ngay, setNgay] = useState(1)
  const [buoi, setBuoi] = useState(kieu === 'train' ? 1 : giaHan?.buoi ?? 0)
  const [lich, setLich] = useState('')
  const [ma, setMa] = useState<MaDaAp>(giaHan?.ma ?? { v1: '', v2: '' })

  const mienPhi = kieu === 'moi' && goi === 'S'
  const ds = mienPhi ? (['goi'] as const) : CAC_BUOC[kieu]
  const x = ds[Math.min(b, ds.length - 1)]
  const goiTra: GoiTraPhi = goi === 'PL' ? 'PL' : 'PR'
  const dauVao: DauVaoDon = {
    goi: goiTra, co, lanDau: kieu === 'moi' && lanDau, ngay, buoi, ...ma,
    don: kieu === 'train' ? 0 : giaHan ? giaHan.don : n,
    them: kieu === 'train' ? 0 : giaHan ? giaHan.them : n,
  }
  const r = tinhDon(dauVao)
  const cuoi = b >= ds.length - 1
  const tiep = () => cuoi ? onXong({ kieu, goi, n: r.don, buoi: r.soBuoi, lich, tien: r.tra }) : setB(b + 1)

  const goiY = () => {
    if (r.chuoi) return <div className="note ok"><span>Đang hưởng giá chuỗi, rẻ hơn giá lẻ {vnd(r.don * (GIA[goiTra][0] - GIA[goiTra][1]))}.</span></div>
    const can = 3 - co - n
    const chenh = (n + can) * GIA[goiTra][1] - n * GIA[goiTra][0]
    return <div className="note"><span>Thêm {can} cửa hàng để được giá chuỗi {vnd(GIA[goiTra][1])}/cửa hàng{chenh > 0 ? `, trả thêm ${vnd(chenh)}` : ''}.</span></div>
  }

  return (
    <div className="tbao-luong">
      <div className="row tbao-dau">
        <button type="button" className="btn sm" onClick={onDong}>Quay lại Gói thuê bao</button>
        <h2>{TEN_KIEU[kieu]}</h2>
      </div>
      {ds.length > 1 && (
        <ol className="tbao-buoc">
          {ds.map((k, i) => <li key={k} className={i === b ? 'on' : i < b ? 'qua' : ''} aria-current={i === b ? 'step' : undefined}><i>{i + 1}</i>{BUOC[k]}</li>)}
        </ol>
      )}

      {x === 'goi' && <>
        <GhiChuChuoi />
        <div className="tbao-cac-goi">
          {GOIS.map(g => (
            <button type="button" key={g} className={`card tbao-goi chon${goi === g ? ' on' : ''}`} aria-pressed={goi === g} disabled={hkd && g === 'PR'} onClick={() => setGoi(g)}>
              <NoiDungGoi g={g} />
              <span className="tbao-chon">{hkd && g === 'PR' ? 'Hộ kinh doanh lên doanh nghiệp thì tạo đơn vị theo MST mới' : goi === g ? '✓ Đã chọn' : 'Chọn gói này'}</span>
            </button>
          ))}
        </div>
        <LinkSoSanh />
        {mienPhi
          ? <div className="note"><span>Gói Standard miễn phí, không cần thanh toán. Bấm Dùng miễn phí là dùng được ngay.</span></div>
          : <><Dem ten="Số cửa hàng" v={n} min={1} onDoi={setN} />{goiY()}</>}
      </>}
      {x === 'sl' && <>
        <p className="muted">Cửa hàng mới dùng gói {TEN_DAY_DU[goi]} như cả đơn vị.</p>
        <Dem ten="Số cửa hàng" v={n} min={1} onDoi={setN} />{goiY()}
      </>}
      {x === 'train' && <>
        {r.soNgay > 0 && (
          <div className="card tbao-the"><b>Triển khai ban đầu</b> <span className="chip warn">Bắt buộc</span>
            <p className="muted">Cài đặt và hướng dẫn lần đầu, {vnd(PHI_NGAY)} mỗi ngày.</p><Dem ten="Số ngày" v={ngay} min={1} onDoi={setNgay} /></div>
        )}
        {r.moiTraining
          ? <div className="card tbao-the"><b>Training thêm</b> <span className="chip">Tuỳ chọn</span>
              <p className="muted">{vnd(PHI_BUOI)} mỗi buổi. Không cần thì để 0.</p><Dem ten="Số buổi" v={buoi} min={0} onDoi={setBuoi} /></div>
          : <p className="muted">Mua từ 2 cửa hàng thì chọn thêm được buổi training.</p>}
      </>}
      {x === 'buoi' && (
        <div className="card tbao-the"><b>Training</b>
          <p className="muted">{vnd(PHI_BUOI)} mỗi buổi.</p>
          <Dem ten="Số buổi" v={buoi} min={1} onDoi={setBuoi} />
          <div className="f tbao-lich"><label htmlFor="tbao-lich">Ngày muốn học</label>
            <input id="tbao-lich" type="date" className="inp" value={lich} onChange={e => setLich(e.target.value)} />
            <small className="muted">iPOS gọi lại để chốt giờ học.</small></div>
        </div>
      )}
      {x === 'don' && (
        <div className="card tbao-the"><b>Thông tin hoá đơn</b>
          <p className="muted">{donVi.ten} · MST {donVi.mst}. Hoá đơn điện tử gửi tới email nhận hoá đơn của đơn vị.</p></div>
      )}
      {x === 'tra' && (
        <div className="card tbao-the tbao-qr">
          <div className="tbao-qr-o">Mã QR chuyển khoản<small>(chỗ đặt mã, bản mẫu)</small></div>
          <p>Số tiền <b>{vnd(r.tra)}</b><br /><span className="muted">Đơn giữ 24 giờ. Nhận đủ tiền thì tự xác nhận.</span></p>
        </div>
      )}

      {!mienPhi && (
        <div className="card tbao-the"><b>Đơn hàng</b>
          <BangDon r={r} kieu={kieu} goi={goiTra} ma={ma} onMa={x === 'tra' ? undefined : m => setMa(cu => ({ ...cu, ...m }))} />
        </div>
      )}

      <div className="row tbao-chan">
        {b > 0 && <button type="button" className="btn" onClick={() => setB(b - 1)}>Quay lại</button>}
        <button type="button" className="btn acc tbao-phai" onClick={tiep}>
          {mienPhi ? 'Dùng miễn phí' : cuoi ? 'Tôi đã chuyển khoản (giả lập)' : 'Tiếp tục'}
        </button>
      </div>
    </div>
  )
}
