// Trải nghiệm gói (T1146, QD149): xem giao diện gói khác bằng số liệu mẫu. Dùng thử (QD165): gói thật của đơn vị trong 15 ngày.
// Gồm dải thông báo ở Trang chủ, chữ Số liệu mẫu và chặn lưu ở màn ngoài gói chính thức, luật khoá nút mua, dùng thử.
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { batThu, cuaHangThueBao, dangMoBan, donViHienTai, cuaHangMauHan, dsCuaHang, dungThuDv, daThuMst, goiGoc, hetThuDv, loaiHinhDv, traiNghiemGoi, useSession, type Session } from './session'
import { NHAC_TRUOC, SO_NGAY_DUNG_THU, TEN_DAY_DU, TONG_DAI, congNgay, conNgay, donDangCho, themHanMau, thueBaoMau, vnd, type DonTB, type GoiTraPhi, type ThueBao } from './thue-bao'
import { GOI, GOIS, goiKhuyenDung, type Goi } from './plan'
import { anPhanHeGoi, hienMan, hienPhanHe, moDuoc } from './registry'
import type { ModuleDef, ScreenDef } from '../modules/types'
import { Icon } from '../ui/Icon'
import { ChiTietGoi, TabGoi } from './gioi-thieu-goi'
import { useLaMobile } from '../ui/mobile/useLaMobile'

const MAN_GOI = '/app/he-thong/goi-thue-bao'
export const NHAC_DUNG_THU = 7   // còn từ 7 ngày dùng thử trở xuống thì nhãn trên thanh trên, dải ở Trang chủ đổi màu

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

/** Hộp xác nhận bắt đầu dùng thử một gói */
export function useDungThu() {
  const { s, set, toast } = useSession()
  const [g, setG] = useState<Goi | null>(null)
  const ten = g && GOI[g].ten
  const hop = g && (
    <div className="tn-nen" onClick={() => setG(null)}>
      <div className="card tn-hop tn-nc" role="dialog" aria-modal="true" aria-labelledby="tn-thu-td" onClick={e => e.stopPropagation()}>
        <div className="tn-nc-dau"><span className="tn-nc-ic"><Icon n="sparkle" /></span><h3 id="tn-thu-td">Dùng thử miễn phí gói {ten}</h3></div>
        <div className="tn-nc-goi hai">
          <div className="moi"><small>Gói dùng thử</small><b>{TEN_DAY_DU[g]}</b></div>
          <div><small>Thời gian</small><b>{SO_NGAY_DUNG_THU} ngày, đến {congNgay(SO_NGAY_DUNG_THU)}</b></div>
        </div>
        <p>Bạn làm việc trên số liệu thật của <b>{donViHienTai(s).ten}</b>. Hết thời gian dùng thử mà chưa mua, đơn vị tự về gói Standard. Chứng từ, sổ của gói dùng thử được giữ lại nhưng ẩn đi, mua gói thì hiện lại.</p>
        <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Mỗi MST chỉ được dùng thử một lần, tính chung cho Plus và Pro.</span></p>
        <div className="tn-nut">
          <button type="button" className="btn" onClick={() => setG(null)}>Để sau</button>
          <button type="button" className="btn acc" onClick={() => {
            set(batThu(s, g))
            setG(null)
            toast(`Đã bắt đầu dùng thử gói ${ten}`)
          }}>Bắt đầu dùng thử</button>
        </div>
      </div>
    </div>
  )
  return { hop, mo: setG }
}

/** Câu của đơn đang chờ, dùng cho dải ở Gói thuê bao và lý do khoá nút */
export const chuDonCho = (d: DonTB) => d.tt === 'tra' ? `Đơn ${d.ma} đã thanh toán, đang chờ kích hoạt gói`
  : `Có đơn chờ thanh toán ${d.ma}, ${vnd(d.tien)}, tạo ngày ${d.ngay.slice(0, 5)}`

/** Nút thay cho Nâng cấp, Dùng thử khi đơn vị có đơn đang chờ: mở thẳng bước thanh toán, đơn đã trả thì mở Gói thuê bao để xem */
export function NutDonCho({ don, lop = 'btn acc' }: { don: DonTB; lop?: string }) {
  const nav = useNavigate()
  return don.tt === 'cho' ? <button type="button" className={lop} onClick={() => nav(`${MAN_GOI}?tra=1`)}>Thanh toán tiếp</button>
    : <button type="button" className={lop} onClick={() => nav(MAN_GOI)}>Xem đơn hàng</button>
}

/** Đơn vị đang mở có mua, dùng thử, đổi sang gói g được không (QD165). Mọi nút mua, thử, đổi gói đều hỏi hàm này.
 *  khoa: lý do khoá nút, rỗng là bấm được. sap: gắn nhãn Sắp ra mắt. coThu: còn lượt nên có nút Dùng thử (nút theo khoa) */
export function xetGoi(s: Session, g: Goi): { khoa: string; sap: boolean; coThu: boolean } {
  const that = { ...s, goi: goiGoc(s)?.goi ?? s.goi }
  const { daMua } = thueBaoDv(that)
  if (g === 'S') return { sap: false, coThu: false, khoa: daMua ? `Vui lòng gọi ${TONG_DAI} để được hỗ trợ chuyển về gói Standard`
    : dungThuDv(s) ? 'Hết thời gian dùng thử mà chưa mua, đơn vị tự về gói Standard. Dữ liệu được giữ nguyên' : '' }
  const cho = donDangCho(s.thueBao?.[s.donVi])
  const sap = that.goi === 'S' && !dangMoBan(s).includes(g) && s.thu?.[s.donVi]?.goi !== g   // đã dùng thử gói này thì gói đã mở bán
  // hộ kinh doanh đã có Pro từ trước thì vẫn gia hạn, mua thêm cửa hàng được
  const hkdPro = g === 'PR' && loaiHinhDv(s, donViHienTai(s)) === 'hkd' && !(daMua && that.goi === 'PR')
  return {
    sap, coThu: that.goi === 'S' && !daThuMst(s),
    khoa: cho ? chuDonCho(cho) : hkdPro ? 'Gói Accounting Pro chỉ áp dụng cho doanh nghiệp, hộ kinh doanh không mua được'
      : sap ? `Gói ${GOI[g].ten} sắp ra mắt, chưa mua${daThuMst(s) ? '' : ' hoặc dùng thử'} được` : '',
  }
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
  const khuyen = goiKhuyenDung(loaiHinhDv(s, donViHienTai(s)))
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

/** Banner gợi tò mò ở Trang chủ điện thoại gói Standard, bấm vào mở tấm giới thiệu gói cao hơn. Đang trải nghiệm, đang dùng thử, vừa hết dùng thử thì chỗ này là dải tương ứng */
export function ThanhTraiNghiem() {
  const { s } = useSession()
  const [mo, setMo] = useState(false)
  if (goiGoc(s) || dungThuDv(s) || hetThuDv(s)) return <DaiTraiNghiem trongTrang />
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

/** Dải ở Trang chủ khi đang trải nghiệm gói khác, đang dùng thử, hoặc đã hết dùng thử mà chưa mua.
 *  Web ở đầu trang, điện thoại nằm trong trang (trongTrang), dưới thanh tab Quản trị */
export function DaiTraiNghiem({ trongTrang }: { trongTrang?: boolean }) {
  const { s, set } = useSession()
  const laMobile = useLaMobile()
  const dungThu = useDungThu()
  const nangCap = useNangCap()
  const goc = goiGoc(s)
  const thu = goc ? null : dungThuDv(s)
  const het = goc || thu ? null : hetThuDv(s)
  if ((!goc && !thu && !het) || (laMobile && !trongTrang)) return null
  const g = het?.goi ?? s.goi
  const ten = GOI[g].ten
  const { khoa, coThu } = xetGoi(s, g)
  const cho = donDangCho(s.thueBao?.[s.donVi])
  const lop = `${het ? ' het' : ''}${thu && thu.con <= NHAC_DUNG_THU ? ' sap' : ''}`
  const tieu = goc ? <>Bạn đang trải nghiệm gói <b>{ten}</b></>
    : het ? <>Đã hết dùng thử gói <b>{ten}</b> ngày {het.den.slice(0, 5)}. Đơn vị đang dùng gói Standard.</>
    : thu!.con ? <>Bạn đang dùng thử gói <b>{ten}</b> · còn <b>{thu!.con}</b> ngày</>
    : <>Dùng thử gói <b>{ten}</b> hết hạn hôm nay</>
  const phu = cho ? khoa : thu ? `Hết ngày ${thu.den} mà chưa mua, đơn vị tự về gói Standard, dữ liệu được giữ nguyên.` : khoa || (goc ? `Nâng cấp để giữ trọn tính năng của gói ${ten}` : '')
  const nutThu = !cho && coThu && <button type="button" className="btn sm tn-thu" disabled={!!khoa} title={khoa || undefined} onClick={() => dungThu.mo(g)}>Dùng thử {SO_NGAY_DUNG_THU} ngày</button>
  const nutMua = cho ? <NutDonCho don={cho} lop="btn sm acc tn-mua" /> : <button type="button" className="btn sm acc tn-mua" disabled={!!khoa} title={khoa || undefined} onClick={() => nangCap.mo(g)}>{!laMobile && <Icon n="sparkle" className="ic sm" />}Nâng cấp {ten}</button>
  // đóng dải hết dùng thử: ẩn hẳn với người bấm, người khác của đơn vị vẫn thấy
  const dong = () => { const t = s.thu![s.donVi]!; set({ thu: { ...s.thu, [s.donVi]: { ...t, an: [...(t.an ?? []), s.email] } } }) }
  const chuVe = goc && (laMobile ? `Quay về ${GOI[goc.goi].ten}` : 'Thoát trải nghiệm')
  if (laMobile) {
    return (
      <div className={`tn-dai tn-dai-thu${lop}`}>
        <div className="tn-thu-dau">
          <span className="tn-ic"><Icon n="sparkle" /></span>
          <div className="tn-thu-chu">
            <span className="tn-thu-tieu">{tieu}</span>
            {phu && <small className="tn-thu-phu">{phu}</small>}
          </div>
          {goc && <button type="button" className="tn-ve" aria-label={chuVe!} title={chuVe!} onClick={() => set(traiNghiemGoi(s, goc.goi))}><Icon n="quay-ve" /></button>}
          {het && <button type="button" className="tn-ve" aria-label="Đóng thông báo" onClick={dong}><Icon n="x" /></button>}
        </div>
        <div className="tn-nut tn-nut-2">{nutThu}{nutMua}</div>
        {dungThu.hop}
        {nangCap.hop}
      </div>
    )
  }
  return (
    <div className={`tn-dai${lop}`}>
      <span className="tn-chu">
        <span className="tn-ic"><Icon n="sparkle" /></span>
        <span>{tieu}{phu && <small>{phu}</small>}</span>
      </span>
      <div className="tn-nut">
        {nutThu}
        {nutMua}
        {goc && <button type="button" className="btn sm ghost" onClick={() => set(traiNghiemGoi(s, goc.goi))}>{chuVe}</button>}
        {het && <button type="button" className="btn sm ghost" aria-label="Đóng thông báo" title="Đóng" onClick={dong}><Icon n="x" className="ic sm" /></button>}
      </div>
      {dungThu.hop}
      {nangCap.hop}
    </div>
  )
}

/** Thuê bao của đơn vị (s theo gói đang dùng thật) và các cửa hàng đã mua sắp hết hạn hoặc đã hết hạn.
 *  tungMua: MST đã từng mua gói. daMua: đang dùng gói đã mua; từng mua mà nay ở Standard hoặc đang dùng thử thì không tính (QD165) */
export function thueBaoDv(s: Session) {
  const cuaHang = cuaHangThueBao(s)
  const thu = dungThuDv(s)
  const luu = s.thueBao?.[s.donVi]
  // có đơn mua gói đã xong, hoặc đơn vị mẫu đang ở gói trả phí và không dùng thử
  const tungMua = luu ? luu.don.some(d => !d.tt && d.loai !== 'hotro') : s.goi !== 'S' && !thu
  const daMua = tungMua && s.goi !== 'S' && !thu
  const goc: ThueBao = luu ?? (daMua && s.goi !== 'S' ? thueBaoMau(dsCuaHang(s), s.goi) : { han: {}, don: [] })
  const mau = cuaHangMauHan(s)
  const tb: ThueBao = { ...(mau.length ? themHanMau(goc, mau) : goc), thu: undefined }
  const canGiaHan = s.goi === 'S' ? [] : cuaHang.filter(c => tb.han[c.id] && conNgay(tb.han[c.id]) <= NHAC_TRUOC)
  return { daMua, tungMua, tb, canGiaHan }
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
  const { khoa, coThu } = xetGoi(s, s.goi)
  const cho = donDangCho(s.thueBao?.[s.donVi])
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
            <p>Số liệu mẫu không được lưu.{khoa && ` ${khoa}.`}</p>
            <div className="tn-nut">
              <button type="button" className="btn" onClick={() => setChan(false)}>Đóng</button>
              {cho ? <NutDonCho don={cho} /> : coThu
                ? <button type="button" className="btn acc" disabled={!!khoa} onClick={() => { setChan(false); dungThu.mo(s.goi) }}><Icon n="sparkle" className="ic sm" />Dùng thử {SO_NGAY_DUNG_THU} ngày</button>
                : <button type="button" className="btn acc" disabled={!!khoa} onClick={() => { setChan(false); nangCap.mo(s.goi) }}>Nâng cấp {GOI[s.goi].ten}</button>}
            </div>
          </div>
        </div>
      )}
      {dungThu.hop}
      {nangCap.hop}
    </div>
  )
}
