// Giới thiệu gói trên điện thoại: ô chọn gói và thông tin một gói. Dùng ở tấm Khám phá gói (trang chủ) và màn Gói thuê bao
import { CHE_DO_GOI, DIEM_NOI_BAT, GOI, type Goi } from './plan'
import { UU_DAI_TU, GIA, vnd } from './thue-bao'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Logo'
import { Pk } from '../ui/Page'

/** Lợi ích chính của từng gói: [icon, việc làm được, giải thích]. Chỉ ghi tính năng có màn đang mở ở gói đó; dòng đầu của Plus, Pro nối với câu trên banner */
const LOI_ICH: Record<Goi, { ds: [string, string, string][]; cung: string }> = {
  S: {
    ds: [
      ['chart', 'Xem lãi lỗ đơn giản', 'Doanh thu, chi phí, lợi nhuận từng tháng'],
      ['wallet', 'Quản lý thu chi', 'Theo dõi tiền mặt, tiền ngân hàng'],
      ['truck', 'Quản lý mua hàng', 'Biết còn nợ nhà cung cấp nào, bao nhiêu'],
      ['box', 'Kiểm kê kho', 'Biết hàng thừa thiếu sau mỗi lần kiểm'],
    ],
    cung: 'Cùng chi phí phân bổ, kê khai thuế theo % doanh thu',
  },
  PL: {
    ds: [
      ['box', 'Theo dõi định lượng', 'Đối chiếu xuất kho với công thức món'],
      ['chart', 'Tính giá vốn mỗi kỳ', 'Lấy từ số liệu nhập, xuất kho'],
      ['users', 'Quản lý công nợ khách hàng', 'Biết ai còn nợ, nợ bao nhiêu'],
      ['receipt', 'Xuất hoá đơn điện tử', 'Lập hoá đơn ngay trong phần mềm'],
    ],
    cung: 'Cùng kế toán tiền, bán hàng, mua hàng, kiểm kê kho, chi phí, kê khai thuế',
  },
  PR: {
    ds: [
      ['box', 'Theo dõi định lượng', 'Đối chiếu xuất kho với công thức món'],
      ['giathanh', 'Tính giá thành nhiều cấp', 'Phân bổ chi phí vào từng sản phẩm'],
      ['building', 'Quản lý tài sản cố định', 'Theo dõi thẻ tài sản, tính khấu hao'],
      ['book', 'Lập báo cáo tài chính', 'Theo Thông tư 133 hoặc Thông tư 99'],
    ],
    cung: 'Cùng kế toán tiền, bán hàng, mua hàng, kiểm kê kho, công nợ, thuế, hoá đơn điện tử',
  },
}
/** Ô chọn gói: logo sản phẩm kèm nhãn gói; gói khuyên dùng, gói đang dùng có nhãn nổi trên viền */
export function TabGoi({ ds, chon, onChon, khuyen, dangDung }: { ds: Goi[]; chon: Goi; onChon: (g: Goi) => void; khuyen?: Goi | null; dangDung?: Goi }) {
  return (
    <div className={`tn-kp-tab${ds.length > 2 ? ' ba' : ''}`} role="group" aria-label="Chọn gói">{ds.map(x => (
      <button key={x} type="button" className={x === chon ? 'on' : ''} aria-pressed={x === chon} onClick={() => onChon(x)}>
        <span><Logo cao={ds.length > 2 ? 17 : 22} /><Pk g={x} /></span>
        {x === dangDung ? <small className="dang">Đang dùng</small> : x === khuyen && <small>★ Khuyên dùng</small>}
      </button>
    ))}</div>
  )
}

/** Thông tin một gói: dành cho ai, giá, chế độ kế toán, lợi ích chính */
export function ChiTietGoi({ g }: { g: Goi }) {
  return <>
    <dl className="tn-kp-tt">
      <div><dt>Dành cho</dt><dd>{DIEM_NOI_BAT[g].tieuDe}</dd></div>
      <div><dt>Giá</dt>{g === 'S'
        ? <dd><b className="tn-kp-gia">{vnd(0)}</b><small>Miễn phí trọn đời, không giới hạn cửa hàng</small></dd>
        : <dd><b className="tn-kp-gia">{vnd(GIA[g][0] / 12)}</b> /cửa hàng/tháng<small>Từ cửa hàng thứ {UU_DAI_TU}: {vnd(GIA[g][1] / 12)}</small></dd>}</div>
      <div><dt>Chế độ kế toán</dt><dd>{CHE_DO_GOI[g].map(t => <span key={t}>{t}</span>)}</dd></div>
    </dl>
    <section className="tn-kp-li">
      <h3>{GOI[g].ten} giúp bạn làm gì?</h3>
      <ul>{LOI_ICH[g].ds.map(([ic, ten, mo]) => (
        <li key={ten}><span className="tn-kp-ic"><Icon n={ic} /></span><span><b>{ten}</b><small>{mo}</small></span></li>
      ))}</ul>
      <p>{LOI_ICH[g].cung}</p>
    </section>
  </>
}
