import { useEffect, useState } from 'react'
import { Icon } from '../Icon'

export function MChonKy({
  mo,
  nam,
  thang,
  dsNam,
  dsThang,
  onChon,
  onDong,
}: {
  mo: boolean
  nam: number
  thang: number
  dsNam: number[]
  dsThang: number[]
  onChon: (nam: number, thang: number) => void
  onDong: () => void
}) {
  const [namDangXem, setNamDangXem] = useState(nam)

  useEffect(() => {
    if (mo) setNamDangXem(nam)
  }, [mo, nam])

  if (!mo) return null

  const namTruoc = dsNam.filter(n => n < namDangXem).sort((a, b) => b - a)[0]
  const namSau = dsNam.filter(n => n > namDangXem).sort((a, b) => a - b)[0]
  const thangHopLe = new Set(dsThang)

  return (
    <div className="m-tam-overlay" onClick={onDong}>
      <div className="m-tam-hop" onClick={e => e.stopPropagation()}>
        <div className="m-tam-dau">
          <h2 className="m-tam-tieu">Chọn kỳ</h2>
          <button
            type="button"
            className="m-tam-dong-btn"
            onClick={onDong}
            aria-label="Đóng"
          >
            <Icon n="x" className="ic sm" />
          </button>
        </div>
        <div className="m-ky-than">
          <div className="m-ky-nam-hang">
            <button
              type="button"
              className="m-ky-nam-btn"
              disabled={namTruoc === undefined}
              onClick={() => namTruoc !== undefined && setNamDangXem(namTruoc)}
              aria-label="Năm trước"
            >
              ‹
            </button>
            <span className="m-ky-nam-chu">{namDangXem}</span>
            <button
              type="button"
              className="m-ky-nam-btn"
              disabled={namSau === undefined}
              onClick={() => namSau !== undefined && setNamDangXem(namSau)}
              aria-label="Năm sau"
            >
              ›
            </button>
          </div>
          <div className="m-ky-luoi">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(t => {
              const hopLe = thangHopLe.has(t)
              const dangChon = hopLe && t === thang && namDangXem === nam
              return (
                <button
                  key={t}
                  type="button"
                  className={`m-ky-o${dangChon ? ' on' : ''}`}
                  disabled={!hopLe}
                  onClick={() => onChon(namDangXem, t)}
                >
                  T{t}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
