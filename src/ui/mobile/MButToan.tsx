import type { FC } from 'react'
import { money } from '../format'

export interface CapButToan {
  no: { so: string; ten: string }
  co: { so: string; ten: string }
  dg: string
  hang?: string   // tên hàng hoá của dòng sinh ra bút toán (T1172)
  tien: number
}

/** Thẻ Hạch toán ở màn xem phiếu trên điện thoại: mỗi cặp Nợ, Có một ô. Nhập mua, chuyển quỹ dùng chung (T1141) */
export const MButToan: FC<{ cap: CapButToan[] }> = ({ cap }) => {
  const tongNoCo = cap.reduce((a, c) => a + c.tien, 0)
  return (
    <div style={{ padding: '0 4px' }}>
      <div className="m-t600-nhom-tieu" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>BÚT TOÁN</span>
        <span style={{ color: 'var(--muted)', fontWeight: 'normal', textTransform: 'none', fontSize: 13 }}>
          {cap.length} cặp · tự sinh khi lưu
        </span>
      </div>
      {cap.length === 0 ? (
        <div className="m-card" style={{ padding: 16, textAlign: 'center', color: 'var(--muted)', background: '#fff', borderRadius: 10, marginTop: 8 }}>
          Không có bút toán hạch toán
        </div>
      ) : (
        cap.map((c, i) => (
          <div key={i} className="m-t600-bt-the">
            <div className="m-t600-bt-hang-dau">
              <span>{c.dg}</span>
              <b className="num">{money(c.tien)}</b>
            </div>
            {c.hang && <div className="m-t1172-hang">Hàng hoá: {c.hang}</div>}
            <div className="m-t600-bt-dong-tk">
              <span className="m-t600-chip-no">Nợ</span>
              <b>{c.no.so}</b>
              <span className="m-t600-ten-tk">{c.no.ten}</span>
            </div>
            <div className="m-t600-bt-dong-tk">
              <span className="m-t600-chip-co">Có</span>
              <b>{c.co.so}</b>
              <span className="m-t600-ten-tk">{c.co.ten}</span>
            </div>
          </div>
        ))
      )}
      {cap.length > 0 && (
        <div className="m-t600-tong-but-toan">
          <span>Tổng Nợ = Tổng Có</span>
          <b className="num">{money(tongNoCo)} đ</b>
        </div>
      )}
    </div>
  )
}
