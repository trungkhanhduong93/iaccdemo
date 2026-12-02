// Thẻ tổng dùng chung màn Chi phí NVL, Chi phí hoạt động mở từ Trang chủ (T945, QD118): số to, % trên doanh thu,
// mục Cách tính gồm vài ô cố định. Máy tính xếp ô ngang; điện thoại (.m-standard-cpt) xếp dòng, dấu + − một cột riêng cho thẳng hàng.
import type { ReactNode } from 'react'
import { Icon } from '../../ui/Icon'
import { moneyD, pct } from '../../ui/format'

/** Một ô của mục Cách tính.
 *  so bỏ trống: ô chỉ có mô tả (phu), vd mô tả phương pháp tổng mua trong tháng.
 *  vien: ô phụ viền đứt; rong: chiếm 2 cột trên máy tính; anDt: ẩn trên điện thoại (vd Số lý do chi) */
export interface OCachTinh { dau?: '+' | '−'; nhan: string; so?: ReactNode; phu?: ReactNode; vien?: boolean; rong?: boolean; anDt?: boolean
  mau?: 'xanh' | 'cam' | 'xam'; tyTrong?: boolean }   // bố cục gon: mau của ô; tyTrong: hiện thanh và % trên tổng

export function TheTongChiPhi({ nhan, tien, phu, tyLe, dt, cachTinh, gon, goiY, lienKet, tienIch }: {
  nhan: string; tien: number; phu?: ReactNode; tyLe: number; dt: number; cachTinh: OCachTinh[]
  tienIch?: ReactNode   // bố cục gon: tiện ích phụ, hiện chữ nhỏ mờ cạnh nhãn (vd Đổi cách tính)
  lienKet?: ReactNode   // bố cục gon, không có ô con: liên kết đặt bên phải thẻ
  goiY?: ReactNode   // giải thích hiện khi rê chuột vào dấu i cạnh nhãn (chỉ bố cục gon)
  gon?: boolean   // bố cục gọn một hàng (máy tính, Chi phí hoạt động): số tổng + % bên trái, các ô tiền mặt/ngân hàng bên phải, không tiêu đề Cách tính
}) {
  const oCach = (o: OCachTinh, i: number) => (
    <div key={i} className={['ttcp-o', o.vien && 'vien', o.rong && 'rong', o.anDt && 'an-dt', o.so == null && 'mota'].filter(Boolean).join(' ')}>
      <i className={o.dau === '+' ? 'cong' : o.dau === '−' ? 'tru' : undefined}>{o.dau ?? ''}</i>
      <span className="ttcp-o-nhan">{o.nhan}</span>
      {o.so != null && <b className="ttcp-o-so">{typeof o.so === 'number' ? moneyD(o.so) : o.so}</b>}
      {o.phu && <small className="ttcp-o-phu">{o.phu}</small>}
    </div>
  )
  if (gon) {
    const o2 = cachTinh.filter(o => o.so != null)   // ô chỉ có mô tả không hiện ở bố cục gon, mô tả nằm ở dấu i
    return (
      <section className="ttcp ttcp-gon">
        <div className="ttcp-trai">
          <span className="ttcp-nhan">{nhan}
            {goiY && (
              <span className="ttcp-goiy" tabIndex={0} aria-label="Cách tính">
                <Icon n="info" className="ic sm" />
                <span className="ttcp-goiy-nd" role="tooltip">{goiY}</span>
              </span>
            )}
            {tienIch && <span className="ttcp-tienich">{tienIch}</span>}
          </span>
          <div className="ttcp-so-hang">
            <b className="ttcp-so">{moneyD(tien).replace(/\s*đ$/, '')}</b><i>đ</i>
            <div className="ttcp-ty"><span className="ttcp-chip">{pct(tyLe)}</span><span>trên doanh thu <b>{moneyD(dt)}</b></span></div>
          </div>
          {phu && <div className="ttcp-phu">{phu}</div>}
        </div>
        {o2.length === 0 ? (lienKet && <div className="ttcp-lk">{lienKet}</div>) : <div className="ttcp-hang" style={{ gridTemplateColumns: `repeat(${o2.length}, minmax(${o2.length > 2 ? 190 : 250}px, 1fr))`, flexBasis: o2.length * (o2.length > 2 ? 200 : 270) }}>
          {o2.map((o, i) => (
            <div key={i} className={`ttcp-o ttcp-o-${o.mau ?? 'xanh'}`}>
              <span className="ttcp-o-nhan"><u>₫</u>{o.nhan}</span>
              <b className="ttcp-o-so">{typeof o.so === 'number' ? moneyD(o.so) : o.so}</b>
              {o.tyTrong && typeof o.so === 'number' && <span className="ttcp-o-bar"><s style={{ width: `${tien ? (o.so / tien) * 100 : 0}%` }} /></span>}
              <span className="ttcp-o-chan">
                {o.tyTrong && typeof o.so === 'number' && <span>{pct(tien ? o.so / tien : 0)} tổng chi</span>}
                {o.phu}
              </span>
            </div>
          ))}
        </div>}
      </section>
    )
  }
  return (
    <section className="ttcp">
      <div className="ttcp-dau">
        <div className="ttcp-trai">
          <span className="ttcp-nhan">{nhan}</span>
          <b className="ttcp-so">{moneyD(tien)}</b>
          {phu && <span className="ttcp-phu">{phu}</span>}
        </div>
        <div className="ttcp-phai"><b>{pct(tyLe)}</b><span>trên doanh thu {moneyD(dt)}</span></div>
      </div>
      <div className="ttcp-cach">
        <span className="ttcp-tieu">Cách tính</span>
        <div className="ttcp-hang">
          {cachTinh.map((o, i) => (
            <div key={i} className={['ttcp-o', o.vien && 'vien', o.rong && 'rong', o.anDt && 'an-dt', o.so == null && 'mota'].filter(Boolean).join(' ')}>
              <i className={o.dau === '+' ? 'cong' : o.dau === '−' ? 'tru' : undefined}>{o.dau ?? ''}</i>
              <span className="ttcp-o-nhan">{o.nhan}</span>
              {o.so != null && <b className="ttcp-o-so">{typeof o.so === 'number' ? moneyD(o.so) : o.so}</b>}
              {o.phu && <small className="ttcp-o-phu">{o.phu}</small>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
