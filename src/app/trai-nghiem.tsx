// Trải nghiệm, dùng thử gói (T1146, QD149): dải thông báo ở Trang chủ, chữ Số liệu mẫu và chặn lưu ở màn ngoài gói chính thức.
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { SO_NGAY_DUNG_THU, batDauDungThu, cuaHangThueBao, donViHienTai, cuaHangMauHan, dsCuaHang, dungThuDv, daThuMst, goiGoc, thuGoi, traiNghiemGoi, useSession, type Session } from './session'
import { NHAC_TRUOC, TEN_DAY_DU, congNgay, conNgay, themHanMau, thueBaoMau, type GoiTraPhi, type ThueBao } from './thue-bao'
import { GOI, GOIS, goiKhuyenDung, type Goi } from './plan'
import { anPhanHeGoi, hienMan, hienPhanHe, moDuoc } from './registry'
import type { ModuleDef, ScreenDef } from '../modules/types'
import { Icon } from '../ui/Icon'
import { ChiTietGoi, TabGoi } from './gioi-thieu-goi'
import { useLaMobile } from '../ui/mobile/useLaMobile'

const MAN_GOI = '/app/he-thong/goi-thue-bao'
const NHAC_DUNG_THU = 7   // app điện thoại: còn từ 7 ngày dùng thử trở xuống thì dải đổi sang cảnh báo, cùng mốc với nút trên thanh trên của web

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

/** Hộp xác nhận bắt đầu dùng thử, và nút Dùng thử của gói đang xem. MST đã dùng thử thì hetLuot, không còn nút Dùng thử */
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
        <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Mỗi MST chỉ được dùng thử một lần, tính chung cho Plus và Pro.</span></p>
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
  return { hop, mo: () => setMo(true), hetLuot: daThuMst(s) }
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

const GOI_CAO: GoiTraPhi[] = ['PL', 'PR']

/** Tấm giới thiệu các gói cao hơn trên điện thoại: xem gói dành cho ai, giá, chế độ kế toán, lợi ích chính rồi vào trải nghiệm */
function TamKhamPha({ onDong }: { onDong: () => void }) {
  const { s, set } = useSession()
  const khuyen = goiKhuyenDung(donViHienTai(s).mst, s.goi)
  const [g, setG] = useState<GoiTraPhi>(khuyen === 'PR' ? 'PR' : 'PL')
  return createPortal(
    <div className="m-tam-overlay" onClick={onDong}>
      <div className="m-tam-hop tn-kp" role="dialog" aria-modal="true" aria-labelledby="tn-kp-td" onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-tam-dau">
          <h2 className="m-tam-tieu" id="tn-kp-td">Khám phá gói kế toán chuyên nghiệp hơn</h2>
          <button type="button" className="m-tam-dong-btn" onClick={onDong} aria-label="Đóng"><Icon n="x" className="ic sm" /></button>
        </div>
        <div className="tn-kp-than">
          <TabGoi ds={GOI_CAO} chon={g} onChon={x => setG(x as GoiTraPhi)} khuyen={khuyen} />
          <ChiTietGoi g={g} />
        </div>
        <div className="tn-kp-day">
          <button type="button" className="btn acc" onClick={() => { set(traiNghiemGoi(s, g)); document.querySelector('.m-than')?.scrollTo(0, 0) }}>Trải nghiệm gói {GOI[g].ten}</button>
          <small>Xem thử bằng số liệu mẫu, chưa đổi gói đang dùng</small>
        </div>
      </div>
    </div>, document.body)
}

/** Banner gợi tò mò ở Trang chủ điện thoại gói Standard, bấm vào mở tấm giới thiệu gói cao hơn. Vào trải nghiệm rồi thì chỗ này là dải mời dùng thử, nâng cấp */
export function ThanhTraiNghiem() {
  const { s } = useSession()
  const nav = useNavigate()
  const [mo, setMo] = useState(false)
  if (goiGoc(s)) return <DaiTraiNghiem trongTrang />
  // đơn vị tạo mới đã chọn thẳng Plus, Pro để dùng thử: không có gói cũ để quay về, cả banner là nút như banner gia hạn
  const dt = dungThuDv(s)
  if (dt && dt.con <= NHAC_DUNG_THU) return (
    <button type="button" className={`tn-dai tn-dai-nut${dt.con ? '' : ' het'}`} onClick={() => nav(`${MAN_GOI}?mua=${s.goi}`)}>
      <span className="tn-chu">
        <span><span className="tn-chu-chinh">{dt.con > 0 ? <>Còn <b>{dt.con}</b> ngày dùng thử gói {GOI[s.goi].ten}</> : <>Đã hết hạn dùng thử gói <b>{GOI[s.goi].ten}</b></>}</span>
          <small className="tn-chu-phu">Nâng cấp để tiếp tục sử dụng</small></span>
      </span>
      <Icon n="chevr" className="ic sm" />
    </button>
  )
  if (s.goi !== 'S') return null
  return <>
    <button type="button" className="tn-thanh" aria-haspopup="dialog" onClick={() => setMo(true)}>
      <span className="tn-ic"><Icon n="sparkle" /></span>
      <span className="tn-thanh-chu"><b>Nguyên liệu hao hụt từ đâu?</b>
        <small>Trải nghiệm quản lý định lượng với Plus, Pro</small></span>
      <Icon n="chevr" className="ic sm" />
    </button>
    {mo && <TamKhamPha onDong={() => setMo(false)} />}
  </>
}

/** Dải ở Trang chủ khi đang trải nghiệm hoặc dùng thử gói khác: web ở đầu trang, điện thoại nằm trong trang (trongTrang), dưới thanh tab Quản trị */
export function DaiTraiNghiem({ trongTrang }: { trongTrang?: boolean }) {
  const { s, set } = useSession()
  const laMobile = useLaMobile()
  const dungThu = useDungThu()
  const nangCap = useNangCap()
  const goc = goiGoc(s)
  if (!goc || (laMobile && !trongTrang)) return null
  const thu = thuGoi(s)
  const ten = GOI[s.goi].ten
  const coThu = !thu && !dungThu.hetLuot
  const sapHet = laMobile && !!thu && thu.con > 0 && thu.con <= NHAC_DUNG_THU
  const chuVe = laMobile ? `Quay về ${GOI[goc.goi].ten}` : thu?.con ? `Quay về gói ${GOI[goc.goi].ten}` : 'Thoát trải nghiệm'
  if (laMobile) {
    return (
      <div className={`tn-dai tn-dai-thu${thu && !thu.con ? ' het' : ''}${sapHet ? ' sap' : ''}`}>
        <div className="tn-thu-dau">
          <span className="tn-ic"><Icon n="sparkle" /></span>
          <div className="tn-thu-chu">
            <span className="tn-thu-tieu">
              {!thu ? <>Bạn đang trải nghiệm gói <b>{ten}</b></>
                : sapHet ? <>Còn <b>{thu.con}</b> ngày dùng thử gói <b>{ten}</b></>
                : thu.con ? <>Bạn đang dùng thử gói <b>{ten}</b> · còn <b>{thu.con}</b> ngày</>
                : <>Đã hết hạn dùng thử gói <b>{ten}</b></>}
            </span>
            {thu && (
              <small className="tn-thu-phu">
                {sapHet ? `Hết hạn ngày ${thu.den}. Nâng cấp để tiếp tục sử dụng` : !thu.con ? 'Nâng cấp để tiếp tục sử dụng' : `Nâng cấp để giữ trọn tính năng của gói ${ten}`}
              </small>
            )}
          </div>
          <button type="button" className="tn-ve" aria-label={chuVe} title={chuVe} onClick={() => set(traiNghiemGoi(s, goc.goi))}>
            <Icon n="quay-ve" />
          </button>
        </div>
        <div className="tn-nut tn-nut-2">
          {coThu && <button type="button" className="btn sm tn-thu" onClick={dungThu.mo}>Dùng thử {SO_NGAY_DUNG_THU} ngày</button>}
          <button type="button" className="btn sm acc tn-mua" onClick={() => nangCap.mo(s.goi)}>Nâng cấp {ten}</button>
        </div>
        {dungThu.hop}
        {nangCap.hop}
      </div>
    )
  }
  return (
    <div className={`tn-dai${thu && !thu.con ? ' het' : ''}${sapHet ? ' sap' : ''}`}>
      <span className="tn-chu">
        <span className="tn-ic"><Icon n="sparkle" /></span>
        <span>{!thu ? <>Bạn đang trải nghiệm gói <b>{ten}</b></>
          : sapHet ? <>Còn <b>{thu.con}</b> ngày dùng thử gói <b>{ten}</b></>
          : thu.con ? <>Bạn đang dùng thử gói <b>{ten}</b> · còn <b>{thu.con}</b> ngày</>
          : <>Đã hết hạn dùng thử gói <b>{ten}</b></>}
          <small>{sapHet ? `Hết hạn ngày ${thu.den}. Nâng cấp để tiếp tục sử dụng` : thu && !thu.con ? 'Nâng cấp để tiếp tục sử dụng' : `Nâng cấp để giữ trọn tính năng của gói ${ten}`}</small></span>
      </span>
      <div className="tn-nut">
        {coThu && <button type="button" className="btn sm tn-thu" onClick={dungThu.mo}>Dùng thử {SO_NGAY_DUNG_THU} ngày</button>}
        <button type="button" className="btn sm acc tn-mua" onClick={() => nangCap.mo(s.goi)}><Icon n="sparkle" className="ic sm" />Nâng cấp {ten}</button>
        <button type="button" className="btn sm ghost" onClick={() => set(traiNghiemGoi(s, goc.goi))}>{chuVe}</button>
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
  const goc: ThueBao = luu ?? (daMua && s.goi !== 'S' ? thueBaoMau(dsCuaHang(s), s.goi) : { han: {}, don: [] })
  const mau = cuaHangMauHan(s)
  const tb: ThueBao = { ...(mau.length ? themHanMau(goc, mau) : goc), thu: undefined }
  const canGiaHan = s.goi === 'S' ? [] : cuaHang.filter(c => tb.han[c.id] && conNgay(tb.han[c.id]) <= NHAC_TRUOC)
  return { daMua, tb, canGiaHan }
}

/** Dải gói Plus, Pro: cửa hàng sắp hết hạn, đã hết hạn (T1153). nhat: nền nhạt ở Danh mục cửa hàng (T1151).
 *  Trang chủ điện thoại đặt trong trang (trongTrang), dưới thanh tab Quản trị */
export function DaiGiaHan({ nhat, trongTrang }: { nhat?: boolean; trongTrang?: boolean }) {
  const { s } = useSession()
  const laMobile = useLaMobile()
  const nav = useNavigate()
  const goi = goiGoc(s)?.goi ?? s.goi
  const { tb, canGiaHan } = thueBaoDv({ ...s, goi })
  if (!canGiaHan.length || (laMobile && !nhat && !trongTrang)) return null
  const het = canGiaHan.filter(c => conNgay(tb.han[c.id]) < 0).length
  const sap = canGiaHan.length - het
  const dem = <>{het > 0 && <><b>{het}</b> cửa hàng đã hết hạn</>}{het > 0 && sap > 0 && ', '}{sap > 0 && <><b>{sap}</b> cửa hàng sắp hết hạn</>}</>
  const demMobile = <>{het > 0 && <><b>{het}</b> cửa hàng hết hạn</>}{het > 0 && sap > 0 && ', '}{sap > 0 && <><b>{sap}</b> {het > 0 ? '' : 'cửa hàng '}sắp hết hạn</>}</>
  // điện thoại: cảnh báo chung cho cả đơn vị (MST), đếm như web; cả banner là nút, mở màn chọn cửa hàng dạng thẻ
  if (trongTrang) return (
    <button type="button" className="tn-dai tn-dai-nut" onClick={() => nav(`${MAN_GOI}?giahan=1`)}>
      <span className="tn-chu">
        <span className="tn-chu-chinh">{demMobile}</span>
        <small className="tn-chu-phu">Gia hạn để tiếp tục sử dụng</small>
      </span>
      <Icon n="chevr" className="ic sm" />
    </button>
  )
  return (
    <div className={nhat ? 'dmcn-han' : 'tn-dai'}>
      <span className="tn-chu">
        <span className="tn-ic"><Icon n={nhat ? 'clock' : 'sparkle'} /></span>
        <span>Gói <b>{GOI[goi].ten}</b>: {dem}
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
              {thuGoi(s) || dungThu.hetLuot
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
