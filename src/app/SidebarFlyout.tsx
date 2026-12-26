import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { ModuleDef } from '../modules/types'
import { useSession, goiChinhGanNhan } from './session'
import { goiMoi } from './trai-nghiem'
import { duongDan, maKhoa, moDuoc, nhanTab, tenPhanHe } from './registry'
import { tabThanh } from './ModuleTabs'
import { GOI, minGoi } from './plan'
import { Icon } from '../ui/Icon'
import { Pk } from '../ui/Page'
import { heSoZoom } from '../ui/zoom'
import { useThaoTacNhanh } from './thaoTacNhanh'
import { TuyChinhThaoTac } from './TuyChinhThaoTac'

export interface FlyoutItem {
  ten: string
  di: string
  icon?: string
  khoa?: boolean
  ma?: string
}

export interface FlyoutData {
  trai: { tieuDe: string; items: FlyoutItem[] }
  phai: { tieuDe: string; items: FlyoutItem[] }
}

/** Danh mục ở màn Khác trên điện thoại (MKhac) */
export const FLYOUT_CONFIG: Record<string, FlyoutData> = {
  'danh-muc': {
    trai: {
      tieuDe: 'Đối tượng & Hàng hoá',
      items: [
        { ten: 'Hàng hoá, món ăn', di: '/app/danh-muc/1-2' },
        { ten: 'Đơn vị tính', di: '/app/danh-muc/1-3' },
        { ten: 'Quy đổi đơn vị tính', di: '/app/danh-muc/1-4' },
        { ten: 'Công thức chế biến', di: '/app/danh-muc/cong-thuc-che-bien' },   // chỉ gói Plus (T719)
        { ten: 'Khách hàng, NCC, nhân viên', di: '/app/danh-muc/1-5' },
        { ten: 'Kho hàng', di: '/app/danh-muc/1-8' },
        { ten: 'Cửa hàng làm việc', di: '/app/danh-muc/cua-hang' },
        { ten: 'Bảng giá bán & mua', di: '/app/danh-muc/1-14' },
        // Sơ đồ danh mục tạm ẩn cùng tab Quy trình của Danh mục (T225)
      ],
    },
    phai: {
      tieuDe: 'Tài chính & Khác',
      items: [
        { ten: 'Hệ thống tài khoản', di: '/app/danh-muc/1-1' },
        { ten: 'Quỹ tiền & Tài khoản NH', di: '/app/danh-muc/1-12' },
        { ten: 'Công việc, đơn đoạn', di: '/app/danh-muc/1-7' },
        { ten: 'Tiền tệ & Tỷ giá', di: '/app/danh-muc/1-9' },
        { ten: 'Loại thuế suất', di: '/app/danh-muc/1-11' },
        { ten: 'Danh mục loại TSCĐ', di: '/app/tscd/1-13' },
      ],
    },
  },
}

/** Menu phụ khi rê chuột vào phân hệ ở thanh bên: đúng các tab của phân hệ, gồm cả tab dồn trong Khác (T1149) */
export function SidebarFlyout({
  mod,
  top,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  mod: ModuleDef
  top: number
  onClose: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const { s } = useSession()
  const tabs = tabThanh(mod, s)
  if (tabs.length < 2) return null
  const haiCot = tabs.length > 10
  const chinh = goiChinhGanNhan(s)
  // Không để tràn đáy màn hình: đầu bảng 70px, mỗi dòng 32px
  const cao = 70 + 32 * (haiCot ? Math.ceil(tabs.length / 2) : tabs.length)
  const adjustedTop = Math.max(8, Math.min(top, window.innerHeight / heSoZoom() - cao - 12))

  return (
    <div
      className={`sb-flyout sb-flyout-tab${haiCot ? ' hai-cot' : ''}`}
      style={{ top: `${adjustedTop}px` }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="sb-flyout-bridge" />
      <div className="sb-flyout-title">{tenPhanHe(mod, s.goi).ten}</div>
      <div className="sb-flyout-list">
        {tabs.map(sc => {
          const khoa = !moDuoc(sc, s.goi)
          const ma = maKhoa(sc)
          return (
            <Link key={sc.slug} to={duongDan(mod, sc)} className={`sb-flyout-item${khoa ? ' lock' : ''}`} onClick={onClose}>
              <span>{nhanTab(sc, s.goi)}</span>
              {khoa && ma && <Pk g={minGoi(ma)} />}
              {chinh && goiMoi(mod, sc, chinh) && <Pk g={s.goi} />}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

/** Bảng nổi Thao tác nhanh bên cạnh sidebar (T273) */
export function ThaoTacNhanhFlyout({
  top,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  top: number
  onClose: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const { s } = useSession()
  const { ds } = useThaoTacNhanh(s)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const [moTuyChinh, setMoTuyChinh] = useState(false)

  // Esc và bấm ra ngoài đóng (T273)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (moTuyChinh) return
      if (e.key === 'Escape') onClose()
    }
    const onMouseDown = (e: MouseEvent) => {
      if (moTuyChinh) return
      if (flyoutRef.current && !flyoutRef.current.contains(e.target as Node)) {
        const el = e.target as HTMLElement
        if (el.closest('.sb-item-btn') || el.closest('.overlay')) return
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onMouseDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [onClose, moTuyChinh])

  const adjustedTop = (() => {
    const z = heSoZoom()
    const winH = typeof window !== 'undefined' ? window.innerHeight / z : 800
    const maxTop = Math.max(12, winH - 360)
    return Math.max(8, Math.min(top, maxTop))
  })()

  return (
    <div
      ref={flyoutRef}
      className="sb-flyout sb-flyout-ttn"
      style={{ top: `${adjustedTop}px` }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="sb-flyout-bridge" />
      <div className="sb-flyout-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Thao tác nhanh</span>
        <button
          type="button"
          className="sb-flyout-x"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng (Esc)"
        >
          <Icon n="x" className="ic sm" />
        </button>
      </div>
      <div className="sb-flyout-list sb-ttn-list">
        {ds.map(it => (
          <Link
            key={it.id}
            to={it.to}
            className={`sb-flyout-item${it.khoa ? ' lock' : ''}`}
            onClick={onClose}
            title={it.khoa && it.ma ? `${it.ten}: chưa có trong gói ${GOI[s.goi].ten}` : it.ten}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon n={it.icon} kieu="hai" />
              <span>{it.ten}</span>
            </div>
            {it.khoa && it.ma && <Pk g={minGoi(it.ma)} />}
          </Link>
        ))}
      </div>
      <div className="sb-ttn-chan">
        <button
          type="button"
          className="sb-ttn-tuy-chinh"
          onClick={() => setMoTuyChinh(true)}
        >
          Tuỳ chỉnh
        </button>
      </div>
      {moTuyChinh && (
        <TuyChinhThaoTac
          onClose={() => {
            setMoTuyChinh(false)
            onClose()
          }}
        />
      )}
    </div>
  )
}
