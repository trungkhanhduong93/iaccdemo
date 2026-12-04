// Khung chọn cửa hàng cụ thể trong hộp Đặt lịch đồng bộ (T1013)
import { useState } from 'react'
import { CUA_HANG } from '../../data/mock'

export function ChonCuaHang({ chon, onDoi }: { chon: string[]; onDoi: (ids: string[]) => void }) {
  const [tim, setTim] = useState('')
  const [chiChon, setChiChon] = useState(false)
  const q = tim.trim().toLowerCase()
  const ds = CUA_HANG.filter(
    ch => (!q || `${ch.ten} ${ch.posId ?? ''}`.toLowerCase().includes(q)) && (!chiChon || chon.includes(ch.id)),
  )
  const du = chon.length === CUA_HANG.length

  return (
    <div className="dlc-ch">
      <div className="dlc-ch-dau">
        <input
          type="search"
          className="dlc-ch-tim"
          aria-label="Tìm cửa hàng"
          placeholder="Tìm tên, mã cửa hàng"
          value={tim}
          onChange={e => setTim(e.target.value)}
        />
        <button
          type="button"
          className={'dlc-ch-loc' + (chiChon ? ' on' : '')}
          aria-pressed={chiChon}
          onClick={() => setChiChon(v => !v)}
        >
          Đã chọn ({chon.length})
        </button>
      </div>
      <div className="dlc-ch-ds">
        {ds.length === 0 ? (
          <div className="dlc-ch-rong">Không tìm thấy cửa hàng nào.</div>
        ) : (
          ds.map(ch => {
            const on = chon.includes(ch.id)
            return (
              <label key={ch.id} className="dlc-ch-dong">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onDoi(on ? chon.filter(x => x !== ch.id) : [...chon, ch.id])}
                />
                <span className="dlc-ch-ten">{ch.ten}</span>
                {ch.posId && <span className="dlc-ch-ma">{ch.posId}</span>}
              </label>
            )
          })
        )}
      </div>
      <div className="dlc-ch-chan">
        <span>Đã chọn {chon.length}/{CUA_HANG.length} cửa hàng</span>
        <button type="button" className="dlc-ch-het" onClick={() => onDoi(du ? [] : CUA_HANG.map(c => c.id))}>
          {du ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
        </button>
      </div>
    </div>
  )
}
