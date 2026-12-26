// Trải nghiệm, dùng thử gói (T1146, QD149): dải thông báo ở Trang chủ, chữ Số liệu mẫu và chặn lưu ở màn ngoài gói chính thức.
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { SO_NGAY_DUNG_THU, batDauDungThu, donViHienTai, goiGoc, thuGoi, traiNghiemGoi, useSession } from './session'
import { GOI, GOIS, goiKhuyenDung, type Goi } from './plan'
import { anPhanHeGoi, hienMan, hienPhanHe, moDuoc } from './registry'
import type { ModuleDef, ScreenDef } from '../modules/types'
import { Icon } from '../ui/Icon'
import { useLaMobile } from '../ui/mobile/useLaMobile'

const MAN_GOI = '/app/he-thong/goi-thue-bao'

/** Nhãn gói cho màn mà gói chính thức không có; null là màn gói chính thức đã có */
export function goiMoi(mod: ModuleDef, sc: ScreenDef, chinh: Goi, tab = sc.slug.split('=')[1]): Goi | null {
  // tab con tách từ một màn (vd Bán hàng cạnh Bán hàng POS): gói chính thức không chia tab thì chỉ có tab mặc định
  const chia = sc.chiaTab
  if (chia && tab && tab !== chia.macDinh && !chia.goi.includes(chinh)) return chia.goi[0]
  // tab Báo cáo của phân hệ: gói chính thức không còn báo cáo nào thì không có tab này
  if (sc.kind === 'baocao') {
    const coTab = (g: Goi) => !sc.anTab?.includes(g) && !anPhanHeGoi(mod, g) && hienPhanHe(mod, g) && hienMan(sc, g)
    return coTab(chinh) ? null : GOIS.find(g => g !== chinh && coTab(g)) ?? null
  }
  const co = (g: Goi) => moDuoc(sc, g) && !anPhanHeGoi(mod, g)
  return co(chinh) ? null : GOIS.find(g => g !== chinh && co(g)) ?? null
}

/** Hộp xác nhận bắt đầu dùng thử, và nút Dùng thử của gói đang xem */
function useDungThu() {
  const { s, set, toast } = useSession()
  const [mo, setMo] = useState(false)
  const ten = GOI[s.goi].ten
  const hop = mo && (
    <div className="tn-nen" onClick={() => setMo(false)}>
      <div className="card tn-hop" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <h3>Dùng thử gói {ten} {SO_NGAY_DUNG_THU} ngày</h3>
        <p>Miễn phí. Bạn làm việc trên số liệu thật của cửa hàng.</p>
        <div className="tn-nut">
          <button type="button" className="btn" onClick={() => setMo(false)}>Để sau</button>
          <button type="button" className="btn acc" onClick={() => {
            set({ dungThuGoi: { ...s.dungThuGoi, [`${s.donVi}:${s.goi}`]: batDauDungThu() } })
            setMo(false)
            toast(`Đã bắt đầu dùng thử gói ${ten}`)
          }}>Bắt đầu dùng thử</button>
        </div>
      </div>
    </div>
  )
  return { hop, mo: () => setMo(true) }
}

/** Dải đầu Trang chủ. Điện thoại chưa trải nghiệm thì là nút Nâng cấp */
export function DaiTraiNghiem() {
  const { s, set } = useSession()
  const nav = useNavigate()
  const laMobile = useLaMobile()
  const dungThu = useDungThu()
  const goc = goiGoc(s)
  if (!goc) {
    if (!laMobile || s.goi === 'PR') return null
    const g = goiKhuyenDung(donViHienTai(s).mst, s.goi)
    return (
      <div className="tn-dai">
        <span>Đang dùng gói <b>{GOI[s.goi].ten}</b></span>
        <button type="button" className="btn sm acc" onClick={() => nav(`${MAN_GOI}?mua=${g}`)}>Nâng cấp {GOI[g].ten}</button>
      </div>
    )
  }
  const thu = thuGoi(s)
  const ten = GOI[s.goi].ten
  return (
    <div className={`tn-dai${thu && !thu.con ? ' het' : ''}`}>
      <span className="tn-chu">
        <span className="tn-ic"><Icon n="sparkle" /></span>
        <span>{!thu ? <>Bạn đang trải nghiệm gói <b>{ten}</b></>
          : thu.con ? <>Bạn đang dùng thử gói <b>{ten}</b> · còn <b>{thu.con}</b> ngày</>
          : <>Đã hết hạn dùng thử gói <b>{ten}</b></>}
          <small>{thu && !thu.con ? 'Nâng cấp để tiếp tục sử dụng' : `Nâng cấp để giữ trọn tính năng của gói ${ten}`}</small></span>
      </span>
      <div className="tn-nut">
        {!thu && <button type="button" className="btn sm tn-thu" onClick={dungThu.mo}>Dùng thử {SO_NGAY_DUNG_THU} ngày</button>}
        <button type="button" className="btn sm acc tn-mua" onClick={() => nav(`${MAN_GOI}?mua=${s.goi}`)}><Icon n="sparkle" className="ic sm" />Nâng cấp {ten}</button>
        <button type="button" className="btn sm ghost" onClick={() => set(traiNghiemGoi(s, goc.goi))}>{thu?.con ? `Quay về gói ${GOI[goc.goi].ten}` : 'Thoát trải nghiệm'}</button>
      </div>
      {dungThu.hop}
    </div>
  )
}

const NUT_LUU = /^(Lưu|Ghi sổ|Cất)/

/** Bọc màn ngoài gói chính thức: chữ Số liệu mẫu chìm giữa màn, bấm Lưu thì báo không được lưu */
export function ManMau({ children }: { children: ReactNode }) {
  const { s } = useSession()
  const [chan, setChan] = useState(false)
  const dungThu = useDungThu()
  const nav = useNavigate()
  useEffect(() => {
    document.body.dataset.soLieuMau = '1'   // xuatBangExcel đọc cờ này
    // chặn Ctrl+S từ cửa sổ, trước phím tắt của form, kể cả khi con trỏ không nằm trong form
    const chanPhim = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return
      e.preventDefault()
      e.stopImmediatePropagation()
      setChan(true)
    }
    window.addEventListener('keydown', chanPhim, true)
    return () => {
      delete document.body.dataset.soLieuMau
      window.removeEventListener('keydown', chanPhim, true)
    }
  }, [])
  const chanBam = (e: MouseEvent) => {
    const nut = (e.target as HTMLElement).closest('button')
    if (!nut || nut.closest('.tn-nen') || !NUT_LUU.test((nut.textContent ?? '').trim())) return
    e.preventDefault()
    e.stopPropagation()
    setChan(true)
  }
  return (
    <div className="tn-boc" onClickCapture={chanBam}>
      {children}
      <div className="tn-chim" aria-hidden="true">Số liệu mẫu</div>
      {chan && (
        <div className="tn-nen" onClick={() => setChan(false)}>
          <div className="card tn-hop" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <h3>Đây là số liệu mẫu</h3>
            <p>Số liệu mẫu không được lưu.</p>
            <div className="tn-nut">
              <button type="button" className="btn" onClick={() => setChan(false)}>Đóng</button>
              {thuGoi(s)
                ? <button type="button" className="btn acc" onClick={() => nav(`${MAN_GOI}?mua=${s.goi}`)}>Nâng cấp {GOI[s.goi].ten}</button>
                : <button type="button" className="btn acc" onClick={() => { setChan(false); dungThu.mo() }}><Icon n="sparkle" className="ic sm" />Dùng thử {SO_NGAY_DUNG_THU} ngày</button>}
            </div>
          </div>
        </div>
      )}
      {dungThu.hop}
    </div>
  )
}
