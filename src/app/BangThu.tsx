// Bảng Trạng thái thử, chỉ có ở bản dev (T1213): đặt dùng thử, gói đã mua, đơn chờ, loại hình, mở bán, tải lỗi của đơn vị đang mở để kiểm từng ca.
import { createPortal } from 'react-dom'
import { DON_VI } from '../data/mock'
import { Icon } from '../ui/Icon'
import { kichHoatDon } from '../modules/he-thong/don-cho'
import { GOI, type Goi } from './plan'
import { batThu, cuaHangThueBao, dangMoBan, donViHienTai, dungThuDv, loaiHinhDv, useSession, type Session } from './session'
import { SO_NGAY_DUNG_THU, TEN_DAY_DU, UU_DAI_TU, congNgay, dangCho, donDangCho, hanMoi, maDon, tienNam, tinhDon, type DonTB, type GoiTraPhi, type ThueBao } from './thue-bao'
import { thueBaoDv } from './trai-nghiem'

const TINH_TRANG = [['moi', 'Standard, chưa thử'], ['thuPL', 'Đang thử Plus'], ['thuPR', 'Đang thử Pro'], ['muaPL', 'Đã mua Plus'], ['muaPR', 'Đã mua Pro'], ['tungMua', 'Từng mua, nay Standard']] as const
type TinhTrang = typeof TINH_TRANG[number][0]

export function BangThu({ onDong }: { onDong: () => void }) {
  const { s, set } = useSession()
  const dv = donViHienTai(s)
  const luot = s.thu?.[s.donVi]
  const thu = dungThuDv(s)
  // bảng đặt trên gói thật nên luôn thoát trải nghiệm trước
  const goiThat = dv.goi
  const that: Session = { ...s, goi: goiThat, traiNghiem: undefined }
  const { daMua, tungMua, tb } = thueBaoDv(that)
  const cho = donDangCho(s.thueBao?.[s.donVi])
  const loai = loaiHinhDv(s, dv)
  const dat = (p: Partial<Session>) => set({ traiNghiem: undefined, goi: goiThat, ...p })
  const luuTb = (t: ThueBao) => ({ thueBao: { ...s.thueBao, [s.donVi]: t } })
  const boLuot = () => Object.fromEntries(Object.entries(s.thu ?? {}).filter(([k]) => k !== s.donVi))
  const donCu = (g: GoiTraPhi, n: number): DonTB => ({ ngay: congNgay(-80), nd: `Mua mới ${n} cửa hàng`, tien: tienNam(g, n) })
  const cuaHang = (g: Goi) => cuaHangThueBao({ ...that, goi: g, thu: boLuot() })

  const datTinhTrang = (k: TinhTrang) => {
    const trang: Session = { ...that, goi: 'S', thu: boLuot(), ...luuTb({ goi: 'S', han: {}, don: [] }) }
    if (k === 'moi') return dat({ goi: 'S', thu: trang.thu, thueBao: trang.thueBao })
    if (k === 'tungMua') return dat({ goi: 'S', thu: trang.thu, ...luuTb({ goi: 'S', han: {}, don: [donCu('PL', 3)] }) })
    const g: GoiTraPhi = k.endsWith('PL') ? 'PL' : 'PR'
    if (k.startsWith('thu')) return dat({ thueBao: trang.thueBao, ...batThu(trang, g) })
    const ds = cuaHangThueBao({ ...trang, goi: g })   // đơn vị vốn ở Standard thì giữ đúng số cửa hàng, không thêm cửa hàng mẫu
    dat({ goi: g, thu: trang.thu, ...luuTb({ goi: g, han: Object.fromEntries(ds.map(c => [c.id, congNgay(285)])), don: [donCu(g, ds.length)] }) })
  }
  // qua ngày cuối thì phiên tự đưa đơn vị về Standard, ở đây chỉ lùi ngày bắt đầu
  const datNgayThu = (con: number) => luot && dat({ goi: luot.goi, thu: { ...s.thu, [s.donVi]: { ...luot, tu: congNgay(con - SO_NGAY_DUNG_THU), an: undefined } } })
  const datHan = (k: string) => {
    const ds = cuaHang(goiThat)
    const ngay = (i: number) => k === 'het' || (k === 'mot' && !i) ? -1 : k === 'homNay' ? 0 : 285
    dat(luuTb({ ...tb, goi: goiThat, han: Object.fromEntries(ds.map((c, i) => [c.id, congNgay(ngay(i))])) }))
  }
  const datDon = (tt: '' | 'cho' | 'tra') => {
    const con = tb.don.filter(d => !dangCho(d))
    if (!tt) return dat(luuTb({ ...tb, don: con }))
    if (cho) return dat(luuTb({ ...tb, don: [{ ...cho, tt }, ...con] }))
    const goi: GoiTraPhi = goiThat !== 'S' ? goiThat : loai === 'dn' && dangMoBan(s).includes('PR') ? 'PR' : 'PL'
    const ds = cuaHang(goiThat)   // đúng các cửa hàng đang hiện trên màn
    const r = tinhDon({ goi, co: 0, don: ds.length, them: ds.length, uu: Math.max(0, ds.length - UU_DAI_TU + 1), lanDau: !tungMua, ngay: 1, buoi: 0, v1: '', v2: '' })
    dat(luuTb({ ...tb, don: [{ ngay: congNgay(0), nd: `Mua mới ${TEN_DAY_DU[goi]}, ${ds.length} cửa hàng`, tien: r.tra, ma: maDon(dv.mst), tt, kq: { goi, han: Object.fromEntries(ds.map(c => [c.id, hanMoi(tb.han[c.id])])) } }, ...con] }))
  }
  const macDinh = () => {
    const { [s.donVi]: _t, ...thueBao } = s.thueBao ?? {}
    const { loai: _l, ...tt } = s.ttDv?.[s.donVi] ?? {}
    set({ traiNghiem: undefined, thu: boLuot(), thueBao, thuMan: undefined, ttDv: { ...s.ttDv, [s.donVi]: tt }, goi: DON_VI.find(d => d.id === s.donVi)?.goi ?? 'S' })
  }
  const tinhTrang: TinhTrang | '' = thu ? `thu${thu.goi as GoiTraPhi}` : daMua ? `mua${goiThat as GoiTraPhi}` : luot ? '' : tungMua ? 'tungMua' : 'moi'
  const moBan = dangMoBan(s)

  return createPortal(
    <section className="bthu" aria-label="Trạng thái thử">
      <header><b>Trạng thái thử</b><span className="chip warn">Bản dev</span>
        <button type="button" className="icon-btn" aria-label="Đóng bảng Trạng thái thử" onClick={onDong}><Icon n="x" className="ic sm" /></button></header>
      <p className="muted">{dv.ten}</p>
      <label>Gói của đơn vị
        <select className="inp" value={tinhTrang} onChange={e => datTinhTrang(e.target.value as TinhTrang)}>
          {!tinhTrang && <option value="">Standard, đã hết dùng thử</option>}
          {TINH_TRANG.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select></label>
      <label>Số ngày thử còn lại (-1 là đã hết)
        <input type="number" className="inp" min={-1} max={SO_NGAY_DUNG_THU} disabled={!luot || luot.xong} value={thu?.con ?? (luot && !luot.xong ? -1 : '')}
          onChange={e => e.target.value !== '' && datNgayThu(Math.max(-1, Math.min(SO_NGAY_DUNG_THU, Math.floor(+e.target.value))))} /></label>
      <label>Hạn gói đã mua
        <select className="inp" value="" disabled={!daMua} onChange={e => datHan(e.target.value)}>
          <option value="" disabled>Chọn để đặt lại</option>
          <option value="dai">Mọi cửa hàng còn 285 ngày</option>
          <option value="homNay">Mọi cửa hàng hết hạn hôm nay</option>
          <option value="mot">Một cửa hàng đã hết hạn</option>
          <option value="het">Mọi cửa hàng đã hết hạn</option>
        </select></label>
      <label>Đơn đang chờ
        <select className="inp" value={cho?.tt ?? ''} onChange={e => datDon(e.target.value as '' | 'cho' | 'tra')}>
          <option value="">Không có</option><option value="cho">Chờ thanh toán</option><option value="tra">Đã trả, chờ kích hoạt</option>
        </select></label>
      {cho?.tt === 'tra' && <button type="button" className="btn sm" onClick={() => set(kichHoatDon(s, cho))}>Kích hoạt đơn</button>}
      <label>Loại hình
        <select className="inp" value={loai} onChange={e => dat({ ttDv: { ...s.ttDv, [s.donVi]: { ...s.ttDv?.[s.donVi], loai: e.target.value as 'hkd' | 'dn' } } })}>
          <option value="hkd">Hộ kinh doanh</option><option value="dn">Doanh nghiệp</option>
        </select></label>
      <label>Màn Gói thuê bao
        <select className="inp" value={s.thuMan?.taiGoi ?? ''} onChange={e => set({ thuMan: { ...s.thuMan, taiGoi: (e.target.value || undefined) as 'tai' | 'loi' | undefined } })}>
          <option value="">Bình thường</option><option value="tai">Đang tải</option><option value="loi">Lỗi tải</option>
        </select></label>
      <fieldset><legend>Đang mở bán</legend>
        {(['PL', 'PR'] as Goi[]).map(g => <label key={g}><input type="checkbox" checked={moBan.includes(g)}
          onChange={e => set({ thuMan: { ...s.thuMan, moBan: e.target.checked ? [...moBan, g] : moBan.filter(x => x !== g) } })} /> {GOI[g].ten}</label>)}
        <label><input type="checkbox" checked={!!s.thuMan?.khongQr} onChange={e => set({ thuMan: { ...s.thuMan, khongQr: e.target.checked } })} /> Không có mã QR</label>
      </fieldset>
      <button type="button" className="btn sm" onClick={macDinh}>Về mặc định</button>
    </section>, document.body)
}
