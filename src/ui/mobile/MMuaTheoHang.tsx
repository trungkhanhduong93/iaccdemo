// Tổng hợp mua hàng theo hàng hoá 4.2.8 trên điện thoại (T1031, QD131)
import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import type { Row } from '../../modules/types'
import { money, soLuong } from '../format'

interface HangMuaChuan {
  key: string
  ma: string
  ten: string
  dvt: string
  sl: number
  gia: number
  thanhTien: number
  thue: number
  tong: number
}

const TIEU_DE_428 = 'Mua hàng theo hàng hoá'

export const MMuaTheoHang: FC<{ maBc: string; rows: Row[]; q?: string }> = ({ rows, q = '' }) => {
  const [hangMo, setHangMo] = useState<Record<string, boolean>>({})
  const tieuDeGocRef = useRef<Map<HTMLElement, string | null>>(new Map())

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.m-sq-tieu-de, .m-thanh-tren-tieu-de')
    els.forEach(el => {
      if (!tieuDeGocRef.current.has(el)) {
        tieuDeGocRef.current.set(el, el.textContent)
      }
      if (el.textContent !== TIEU_DE_428) {
        el.textContent = TIEU_DE_428
      }
    })
  }, [rows, q])

  useEffect(() => {
    const goc = tieuDeGocRef.current
    return () => {
      goc.forEach((text, el) => {
        if (el.isConnected && text !== null) el.textContent = text
      })
    }
  }, [])

  const dsHang = useMemo<HangMuaChuan[]>(() => {
    const qTrim = q.trim().toLowerCase()
    return rows
      .filter(r => !r._t && !r._b)
      .filter(r => {
        if (!qTrim) return true
        const text = `${r.ma || ''} ${r.ten || r.tenHang || ''}`.toLowerCase()
        return text.includes(qTrim)
      })
      .map((r, idx) => {
        const ma = String(r.ma || '')
        const ten = String(r.ten || r.tenHang || '')
        const dvt = String(r.dvt || '')
        const sl = Number(r.sl) || 0
        const gia = Number(r.gia) || 0
        const thanhTien = Number(r.tien ?? r.thanhTien ?? sl * gia) || 0
        const thue = Number(r.thue) || 0
        const tong = Number(r.tong ?? (thanhTien + thue)) || 0
        return {
          key: ma ? `${ma}-${idx}` : `hang-${idx}`,
          ma,
          ten,
          dvt,
          sl,
          gia,
          thanhTien,
          thue,
          tong,
        }
      })
  }, [rows, q])

  const tongTatCa = useMemo(() => dsHang.reduce((s, x) => s + x.tong, 0), [dsHang])

  const toggleHang = (key: string, macDinhMo: boolean) => {
    setHangMo(prev => {
      const hienTai = prev[key] !== undefined ? prev[key] : macDinhMo
      return { ...prev, [key]: !hienTai }
    })
  }

  return (
    <div className="m-mth-d">
      <div className="m-mth-head">
        <span className="m-mth-head-nhan">Hàng hoá đã mua</span>
        <span className="m-mth-head-phai">
          {dsHang.length} mặt hàng · <b className="m-mth-head-tong num">{money(tongTatCa)}</b>
        </span>
      </div>

      {dsHang.length === 0 ? (
        <div className="m-so-dong-trong">
          {q.trim() ? 'Không tìm thấy mặt hàng phù hợp' : 'Không có phát sinh trong kỳ'}
        </div>
      ) : (
        <div className="m-mth-ds">
          {dsHang.map((item, idx) => {
            const macDinhMo = idx === 0
            const isBung = hangMo[item.key] !== undefined ? hangMo[item.key] : macDinhMo

            return (
              <div
                key={item.key}
                className="m-mth-card"
                onClick={() => toggleHang(item.key, macDinhMo)}
              >
                <div className="m-mth-card-h1">
                  <span className="m-mth-ma">{item.ma}</span>
                  <div className="m-mth-card-h1-phai">
                    <span className="m-mth-card-tong num">{money(item.tong)}</span>
                    <span className="m-mth-card-chev">
                      {isBung ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="18 15 12 9 6 15" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      )}
                    </span>
                  </div>
                </div>

                <div className="m-mth-ten">{item.ten}</div>

                {isBung && (
                  <div className="m-mth-chi-tiet">
                    <div className="m-mth-ct-dong">
                      <span className="m-mth-ct-nhan">Số lượng</span>
                      <span className="m-mth-ct-gia-tri num">
                        {soLuong(item.sl)}{item.dvt ? ` ${item.dvt}` : ''}
                      </span>
                    </div>
                    <div className="m-mth-ct-dong">
                      <span className="m-mth-ct-nhan">Đơn giá</span>
                      <span className="m-mth-ct-gia-tri num">{money(item.gia)}</span>
                    </div>
                    <div className="m-mth-ct-dong">
                      <span className="m-mth-ct-nhan">Thành tiền</span>
                      <span className="m-mth-ct-gia-tri num">{money(item.thanhTien)}</span>
                    </div>
                    <div className="m-mth-ct-dong">
                      <span className="m-mth-ct-nhan">Thuế GTGT</span>
                      <span className="m-mth-ct-gia-tri num">{money(item.thue)}</span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="m-mth-chan">
        <div className="m-mth-chan-trai">
          <div className="m-mth-chan-nhan">Tổng tiền mua hàng</div>
          <div className="m-mth-chan-phu">gồm thuế GTGT</div>
        </div>
        <div className="m-mth-chan-phai">
          <span className="m-mth-chan-tien num">{money(tongTatCa)} đ</span>
        </div>
      </div>
    </div>
  )
}
