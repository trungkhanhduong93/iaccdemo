// Trải nghiệm, dùng thử gói (T1146, QD149): dải thông báo ở Trang chủ, chữ Số liệu mẫu và chặn lưu ở màn ngoài gói chính thức.
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { SO_NGAY_DUNG_THU, batDauDungThu, cuaHangThueBao, donViHienTai, dsCuaHang, dungThuDv, goiGoc, thuGoi, traiNghiemGoi, useSession, type Session } from './session'
import { NHAC_TRUOC, TEN_DAY_DU, congNgay, conNgay, thueBaoMau, type ThueBao } from './thue-bao'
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
      <div className="card tn-hop tn-nc" role="dialog" aria-modal="true" aria-labelledby="tn-thu-td" onClick={e => e.stopPropagation()}>
        <div className="tn-nc-dau"><span className="tn-nc-ic"><Icon n="sparkle" /></span><h3 id="tn-thu-td">Dùng thử miễn phí gói {ten}</h3></div>
        <div className="tn-nc-goi hai">
          <div className="moi"><small>Gói dùng thử</small><b>{TEN_DAY_DU[s.goi]}</b></div>
          <div><small>Thời gian</small><b>{SO_NGAY_DUNG_THU} ngày, đến {congNgay(SO_NGAY_DUNG_THU)}</b></div>
        </div>
        <p>Bạn làm việc trên số liệu thật của <b>{donViHienTai(s).ten}</b>. Hết hạn dùng thử, bạn cần nâng cấp để tiếp tục sử dụng gói {ten}.</p>
        <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Mỗi đơn vị chỉ được dùng thử gói {ten} một lần.</span></p>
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

/** Nút Nâng cấp: đang trải nghiệm gói cao hơn gói thật thì hỏi trước, xác nhận mới ra đơn hàng (T1164) */
export function useNangCap() {
  const { s } = useSession()
  const nav = useNavigate()
  const [goi, setGoi] = useState<Goi | null>(null)
  const goc = goiGoc(s)
  const dv = donViHienTai(s)
  const ra = (g: Goi) => nav(`${MAN_GOI}?mua=${g}`)
  const hop = goc && goi && (
    <div className="tn-nen" onClick={() => setGoi(null)}>
      <div className="card tn-hop tn-nc" role="dialog" aria-modal="true" aria-labelledby="tn-nc-td" onClick={e => e.stopPropagation()}>
        <div className="tn-nc-dau"><span className="tn-nc-ic"><Icon n="sparkle" /></span><h3 id="tn-nc-td">Nâng cấp lên gói {GOI[goi].ten}?</h3></div>
        <div className="tn-nc-goi" aria-hidden="true">
          <div><small>Gói đang dùng</small><b>{TEN_DAY_DU[goc.goi]}</b></div>
          <Icon n="chevr" />
          <div className="moi"><small>Gói dịch vụ mới</small><b>{TEN_DAY_DU[goi]}</b></div>
        </div>
        <p>Sau khi thanh toán, toàn bộ cửa hàng của <b>{dv.ten}</b>{dv.mst && ` (MST ${dv.mst})`} sẽ chuyển từ gói <b>{TEN_DAY_DU[goc.goi]}</b> sang gói <b>{TEN_DAY_DU[goi]}</b>.</p>
        <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Bạn có thể phải cài đặt lại một số dữ liệu cho phù hợp với gói mới.</span></p>
        <div className="tn-nut">
          <button type="button" className="btn" onClick={() => setGoi(null)}>Huỷ bỏ</button>
          <button type="button" className="btn acc" onClick={() => { setGoi(null); ra(goi) }}>Xác nhận</button>
        </div>
      </div>
    </div>
  )
  return { hop, mo: (g: Goi) => goc && GOIS.indexOf(g) > GOIS.indexOf(goc.goi) ? setGoi(g) : ra(g) }
}

/** Dải đầu Trang chủ. Điện thoại chưa trải nghiệm thì là nút Nâng cấp */
export function DaiTraiNghiem() {
  const { s, set } = useSession()
  const nav = useNavigate()
  const laMobile = useLaMobile()
  const dungThu = useDungThu()
  const nangCap = useNangCap()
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
        <button type="button" className="btn sm acc tn-mua" onClick={() => nangCap.mo(s.goi)}><Icon n="sparkle" className="ic sm" />Nâng cấp {ten}</button>
        <button type="button" className="btn sm ghost" onClick={() => set(traiNghiemGoi(s, goc.goi))}>{thu?.con ? `Quay về gói ${GOI[goc.goi].ten}` : 'Thoát trải nghiệm'}</button>
      </div>
      {dungThu.hop}
      {nangCap.hop}
    </div>
  )
}

/** Thuê bao của đơn vị (s theo gói đang dùng thật) và các cửa hàng đã mua sắp hết hạn hoặc đã hết hạn */
export function thueBaoDv(s: Session) {
  const cuaHang = cuaHangThueBao(s)
  const thu = dungThuDv(s)
  const luu = s.thueBao?.[s.donVi]
  // MST đã từng mua: có đơn đã lưu, hoặc đơn vị mẫu đang ở gói trả phí và không dùng thử
  const daMua = luu ? luu.don.length > 0 : s.goi !== 'S' && !thu
  const tb: ThueBao = luu ?? (daMua && s.goi !== 'S' ? thueBaoMau(dsCuaHang(s), s.goi) : { han: {}, don: [] })
  const canGiaHan = s.goi === 'S' ? [] : cuaHang.filter(c => tb.han[c.id] && conNgay(tb.han[c.id]) <= NHAC_TRUOC)
  return { daMua, tb, canGiaHan }
}

/** Dải gói Plus, Pro: cửa hàng sắp hết hạn, đã hết hạn (T1153). nhat: nền nhạt ở Danh mục cửa hàng (T1151) */
export function DaiGiaHan({ nhat }: { nhat?: boolean }) {
  const { s } = useSession()
  const nav = useNavigate()
  const goi = goiGoc(s)?.goi ?? s.goi
  const { tb, canGiaHan } = thueBaoDv({ ...s, goi })
  if (!canGiaHan.length) return null
  const het = canGiaHan.filter(c => conNgay(tb.han[c.id]) < 0).length
  const sap = canGiaHan.length - het
  return (
    <div className={nhat ? 'dmcn-han' : 'tn-dai'}>
      <span className="tn-chu">
        <span className="tn-ic"><Icon n={nhat ? 'clock' : 'sparkle'} /></span>
        <span>Gói <b>{GOI[goi].ten}</b>: {het > 0 && <><b>{het}</b> cửa hàng đã hết hạn</>}{het > 0 && sap > 0 && ', '}{sap > 0 && <><b>{sap}</b> cửa hàng sắp hết hạn</>}
          <small>Gia hạn để tiếp tục sử dụng</small></span>
      </span>
      <div className="tn-nut">
        <button type="button" className="btn sm acc tn-mua tn-giahan" onClick={() => nav(`${MAN_GOI}?giahan=1`)}><Icon n="sparkle" className="ic sm" />Gia hạn ngay</button>
      </div>
    </div>
  )
}

const NUT_BO_QUA = /^(?:Xoá|Xóa)\s+(?:bộ lọc|lọc|lựa chọn|từ tìm)(?:\s|$)/i
const NUT_LUU = /^(?:Lưu|Ghi sổ|Cất|Xoá|Xóa|Khoá sổ|Khóa sổ|Mở khoá|Mở khóa|Chạy|Duyệt|Trả lại|Hạch toán|Phân bổ|Tính khấu hao|Tính giá thành|Tính lại|Khôi phục|Đồng bộ lại|Tải sao kê|Tải từ iPOS Invoice|Lập tờ khai|Nộp tờ khai|Gửi CQT|Xác nhận|Thực hiện)/i

const laNutChan = (el: HTMLElement) => {
  const txt = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
  const ds = txt
    ? [txt]
    : [el.getAttribute('aria-label') ?? '', el.getAttribute('title') ?? ''].map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
  return ds.some(x => !NUT_BO_QUA.test(x) && NUT_LUU.test(x))
}

/** Bọc màn ngoài gói chính thức: chữ Số liệu mẫu chìm giữa màn, bấm nút ghi dữ liệu thì báo không được lưu */
export function ManMau({ children }: { children: ReactNode }) {
  const { s } = useSession()
  const [chan, setChan] = useState(false)
  const dungThu = useDungThu()
  const nangCap = useNangCap()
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
    const nut = (e.target as HTMLElement).closest<HTMLElement>('button, [role="menuitem"]')
    if (!nut || nut.closest('.tn-nen') || !laNutChan(nut)) return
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
                ? <button type="button" className="btn acc" onClick={() => { setChan(false); nangCap.mo(s.goi) }}>Nâng cấp {GOI[s.goi].ten}</button>
                : <button type="button" className="btn acc" onClick={() => { setChan(false); dungThu.mo() }}><Icon n="sparkle" className="ic sm" />Dùng thử {SO_NGAY_DUNG_THU} ngày</button>}
            </div>
          </div>
        </div>
      )}
      {dungThu.hop}
      {nangCap.hop}
    </div>
  )
}
