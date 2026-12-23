// Bảng kê doanh thu theo phương thức thanh toán 3.2.10 trên điện thoại theo mẫu D (T1121):
// mỗi ngày một thẻ gập mở, trong thẻ là phương thức của Bán hàng POS rồi tới quỹ nhận phiếu thu, chênh lệch ghim đáy màn
import { useState, type FC } from 'react'
import type { Col, Row } from '../../modules/types'
import { money } from '../format'

const so = (r: Row | undefined, k: string) => Number(r?.[k]) || 0
const chuLech = (v: number) => v === 0 ? 'Đã thu đủ' : `${v < 0 ? 'Thiếu' : 'Thừa'} ${money(Math.abs(v))}`

export const MDoanhThuPttt: FC<{ cols?: Col[]; rows: Row[]; q?: string }> = ({ cols = [], rows, q = '' }) => {
  const [mo, setMo] = useState<Record<string, boolean>>({})
  const tong = rows.find(r => r._t)
  const ds = rows.filter(r => !r._t && !r._b && String(r.ngay).includes(q.trim()))
  const soLech = ds.filter(r => so(r, 'chenh') !== 0).length
  const lechTong = so(tong, 'chenh')
  const khu = ['Bán hàng POS', 'Phiếu thu tiền'].map(ten => ({ ten, cot: cols.filter(c => c.nhom === ten && c.k !== 'posTong' && c.k !== 'thuTong') }))

  return (
    <div className="m-bkm-d m-bkm-3210">
      {ds.length === 0 ? (
        <div className="m-so-dong-trong">{q.trim() ? 'Không tìm thấy ngày phù hợp' : 'Không có dữ liệu trong kỳ'}</div>
      ) : (
        <div className="m-bkm-nhom-ngay">
          <div className="m-bkm-ngay-head">
            <span className="m-bkm-ngay-ten">Tiền bán hàng theo ngày</span>
            <span className="m-bkm-ngay-phai">{ds.length} ngày · <b className="m-bkm-ngay-tong num">{soLech} ngày lệch</b></span>
          </div>
          <div className="m-bkm-ds-phieu">
            {ds.map((r, i) => {
              const ngay = String(r.ngay), bung = mo[ngay] ?? i === 0, lech = so(r, 'chenh')
              return (
                <div key={ngay} className="m-bkm-card" onClick={() => setMo(m => ({ ...m, [ngay]: !bung }))}>
                  <div className="m-bkm-card-h1">
                    <span className="m-bkm-card-tong num">{ngay}</span>
                    <div className="m-bkm-card-h1-phai">
                      <span className="m-bkm-card-tong num">{money(so(r, 'posTong'))}</span>
                      <span className="m-bkm-card-chev">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points={bung ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                        </svg>
                      </span>
                    </div>
                  </div>
                  <div className={`m-bkm-ncc-ten${lech ? ' lech' : ''}`}>{chuLech(lech)}</div>
                  {bung && (
                    <div className="m-bkm-chi-tiet">
                      {khu.map(k => (
                        <div key={k.ten} className="m-bkm-khu">
                          <div className="m-bkm-hang-sub">{k.ten}</div>
                          <div className="m-bkm-ds-hang">
                            {k.cot.map(c => {
                              const lechQuy = c.k.startsWith('thu') ? so(r, c.k) - so(r, `_du${c.k}`) : 0
                              return (
                                <div key={c.k} className="m-bkm-hang-item">
                                  <div className="m-bkm-hang-top">
                                    <span className="m-bkm-hang-ten">{c.t}</span>
                                    <span className="m-bkm-hang-tien num">{money(so(r, c.k))}</span>
                                  </div>
                                  {lechQuy !== 0 && <div className="m-bkm-hang-sub lech">{chuLech(lechQuy)}</div>}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                      <div className="m-bkm-ct-chan">
                        <div className="m-bkm-ct-chan-trai"><span>Phiếu thu <b className="num">{money(so(r, 'thuTong'))}</b></span></div>
                        <span className={`m-bkm-tt-badge${lech ? ' lech' : ' da'}`}>{chuLech(lech)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="m-bkm-chan">
        <div className="m-bkm-chan-trai">
          <div className="m-bkm-chan-nhan">Chênh lệch</div>
          <div className="m-bkm-chan-phu">phiếu thu trừ Bán hàng POS</div>
        </div>
        <div className="m-bkm-chan-phai">
          <span className={`m-bkm-chan-tien num${lechTong ? ' lech' : ''}`}>{money(lechTong)} đ</span>
        </div>
      </div>
    </div>
  )
}
