import { useMemo, useState, type FC, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { coTrongGoi } from '../../app/plan'
import { useSession } from '../../app/session'
import { docNgay } from '../ChonNgay'
import { money, soLuong } from '../format'
import { KHACH } from '../../data/mock'
import { MNutHuongDan } from './MHuongDanNhanh'
import { MBaoCaoTheoDoi } from './MBaoCaoTheoDoi'

/** Lấy mã khách hàng, nếu là khách lẻ không mã thì ghi 'Khách lẻ' (T628) */
export function layMaKh(doiTuong?: unknown, kh?: unknown): string {
  const dt = String(kh || doiTuong || '').trim()
  if (!dt || dt === 'KL' || dt.toLowerCase().includes('khách lẻ') || dt.toLowerCase().includes('khach le')) {
    return 'Khách lẻ'
  }
  const timKh = KHACH.find(k => k.ma === dt || k.ten === dt)
  if (timKh) {
    return timKh.ma === 'KL' ? 'Khách lẻ' : timKh.ma
  }
  if (!dt.includes(' ') && dt.length <= 15) {
    return dt
  }
  return 'Khách lẻ'
}

function parseDateTimeTs(s?: unknown): number {
  if (!s || typeof s !== 'string') return 0
  const parts = s.trim().split(' ')
  const d = docNgay(parts[0]).getTime()
  if (isNaN(d)) return 0
  if (parts.length > 1 && parts[1].includes(':')) {
    const [hh, mm] = parts[1].split(':').map(Number)
    return d + (hh || 0) * 3600000 + (mm || 0) * 60000
  }
  return d
}


export function dinhDangThuNgay(chuoiNgay: string): string {
  const d = docNgay(chuoiNgay)
  if (isNaN(d.getTime())) return chuoiNgay
  const ngay = String(d.getDate()).padStart(2, '0')
  const thang = String(d.getMonth() + 1).padStart(2, '0')
  const nam = d.getFullYear()
  return `${ngay}/${thang}/${nam}`
}

export function HangTabsBanHang({
  sc,
}: {
  sc: ScreenProps['sc']
}) {
  const nav = useNavigate()
  const { s } = useSession()
  // 3.1.1 có cấu hình phiếu là chứng từ lập tay gói Plus, mục Bán hàng riêng (T831); màn FABi 3.1.1 không có voucher
  const tay311 = (sc.code === '3.1.1' || sc.slug === '3-1-1') && !!sc.voucher
  const is311 = (sc.code === '3.1.1' || sc.slug === '3-1-1') && !tay311
  const is317 = sc.code === '3.1.7' || sc.slug === '3-1-7'
  const is312 = sc.code === '3.1.2' || sc.slug === '3-1-2'
  const is313 = sc.code === '3.1.3' || sc.slug === '3-1-3'
  const is314 = sc.code === '3.1.4' || sc.slug === '3-1-4'
  const is315 = sc.code === '3.1.5' || sc.slug === '3-1-5'
  const is316 = sc.code === '3.1.6' || sc.slug === '3-1-6'
  // Bán hàng, Hàng bán trả lại là mục riêng trong menu Nghiệp vụ (T830): không là tab của màn khác, màn của mình chỉ một tab
  const RIENG = ['3.1.7', '3.1.4', '3.1.3']
  const isXdl = sc.code === '5.1.2' || sc.slug === '5-1-2'   // Xuất kho bán hàng: một tab riêng, không phải tab Bán hàng POS
  const manRieng = is317 ? '3.1.7' : is314 ? '3.1.4' : is313 ? '3.1.3' : tay311 ? '3.1.1-tay' : isXdl ? '5.1.2-xdl' : ''
  // Tab Báo cáo theo dõi giữ ở mọi màn bán hàng như màn mua hàng (T832, người dùng chốt sau T833); tấm báo cáo mở ngay tại đây
  const [moTheoDoi, setMoTheoDoi] = useState(false)

  return (
    <>
    <div className="m-tc-tabs" role="tablist" data-hd="tab">
      {/* Phiếu ngoài gói ẩn như web, gói Free chỉ còn Bán hàng POS (T622) */}
      {([['3.1.1', is311, 'Bán hàng POS'], ['3.1.7', is317, 'Bán hàng'], ['3.1.2', is312, 'Hoá đơn bán hàng'],
        ['3.1.3', is313, 'Bán nội bộ'], ['3.1.4', is314, 'Hàng bán trả lại']] as const)
        // Gói Pro như gói Plus: không có tab Hoá đơn bán hàng (T1172); mở thẳng màn đó thì vẫn hiện tab của nó
        .filter(([ma, on]) => coTrongGoi(ma, s.goi) && (on || ma !== '3.1.2') && (manRieng ? ma === manRieng : !RIENG.includes(ma)))
        .map(([ma, on, nhan]) => (
          <button
            key={ma}
            type="button"
            role="tab"
            aria-selected={on}
            className={`m-tc-tab-btn${on ? ' on' : ''}`}
            onClick={() => nav(`/app/ban-hang/${ma.replace(/\./g, '-')}`)}
          >
            {nhan}
          </button>
        ))}
      {isXdl && (
        <button type="button" role="tab" aria-selected={true} className="m-tc-tab-btn on">Xuất kho bán hàng</button>
      )}
      {tay311 && (
        <button type="button" role="tab" aria-selected={true} className="m-tc-tab-btn on" onClick={() => nav('/app/ban-hang/3-1-1?tay=1')}>
          Bán hàng
        </button>
      )}
      {is315 && (
        <button
          type="button"
          role="tab"
          aria-selected={true}
          className="m-tc-tab-btn on"
        >
          Hoá đơn điện tử
        </button>
      )}
      {is316 && (
        <button
          type="button"
          role="tab"
          aria-selected={true}
          className="m-tc-tab-btn on"
        >
          Điều chỉnh hoá đơn
        </button>
      )}
      <button type="button" role="tab" aria-selected={false} className="m-tc-tab-btn" onClick={() => setMoTheoDoi(true)}>
        Báo cáo theo dõi
      </button>
    </div>
    <MBaoCaoTheoDoi mo={moTheoDoi} onDong={() => setMoTheoDoi(false)} modKey="ban-hang" />
    </>
  )
}

export interface MDsDongPhieuProps {
  so: string
  soDongHang?: number
  dongPhu?: string
  dongPhu2?: string   // dòng phụ thứ hai, vd loại chứng từ ở Bán hàng (T838)
  tien?: number
  hienTien?: boolean
  onClick: () => void
  tieuDe?: ReactNode
  soLuong?: number
  dvt?: string
  lyDo?: string
  /** Đã xuất hoá đơn điện tử: nhãn VAT trên số chứng từ như danh sách web (T802, T835) */
  vat?: boolean
  /** Hoá đơn thay thế, điều chỉnh chưa phát hành: nhãn Dự thảo cùng chỗ, cùng kiểu nhãn VAT (T837) */
  duThao?: boolean
  /** Chữ bên phải khi không hiện tiền, vd số chứng từ bán hàng tham chiếu của phiếu Xuất kho bán hàng gói Standard (T1011) */
  phai?: string
  /** Trạng thái xuất kho bán hàng của đơn POS (T1027, mọi gói từ T1175) */
  xuatKho?: 'chua' | 'da' | 'khong'
  /** Trạng thái thanh toán, nhãn dưới số tiền ở danh sách Bán hàng, Bán hàng POS (T1175) */
  thanhToan?: TtThu
}

/** Trạng thái thanh toán của chứng từ bán: đủ, một phần, chưa; dùng chung cho nhãn, ô lọc và thẻ đầu phiếu */
export type TtThu = 'da' | 'mot' | 'chua'
export const TEN_TT_THU: Record<TtThu, string> = { da: 'Đã thanh toán', mot: 'Thanh toán một phần', chua: 'Chưa thanh toán' }
export const DS_TT_THU = (Object.keys(TEN_TT_THU) as TtThu[]).map(k => ({ k, ten: TEN_TT_THU[k] }))
export const ttThuCua = (daThu: number, tong: number): TtThu => (tong > 0 && daThu >= tong ? 'da' : daThu > 0 ? 'mot' : 'chua')

const NHAN_XUAT_KHO: Record<'chua' | 'da' | 'khong', string> = {
  chua: 'Chưa xuất kho',
  da: 'Đã xuất kho',
  khong: 'Không phát sinh',
}

export function MDsDongPhieu({
  so,
  soDongHang = 0,
  dongPhu,
  dongPhu2,
  tien = 0,
  hienTien = true,
  onClick,
  tieuDe,
  soLuong: slProp,
  dvt,
  lyDo,
  vat,
  duThao,
  phai,
  xuatKho,
  thanhToan,
}: MDsDongPhieuProps) {
  const coSl = slProp !== undefined
  return (
    <button
      type="button"
      className="m-mh-dong-phieu m-the-ct m-ds-ngay-dong"
      onClick={onClick}
    >
      <div className="m-mh-dong-trai">
        <div className="m-mh-dong-hang1">
          <span className="m-mh-dong-so">{tieuDe ?? so}{vat && <span className="m-t835-vat" title="Đã xuất hoá đơn điện tử">VAT</span>}{duThao && <span className="m-t835-vat nhap" title="Hoá đơn điện tử dự thảo, chưa phát hành">Dự thảo</span>}</span>
          {soDongHang > 0 && <span className="m-mh-dong-hh">{soDongHang} hàng hoá</span>}
        </div>
        {dongPhu && <span className="m-mh-dong-ncc" title={dongPhu}>{dongPhu}</span>}
        {dongPhu2 && <span className="m-mh-dong-ncc">{dongPhu2}</span>}
        {xuatKho && <span className={`m-t1027-nhan ${xuatKho}`}>{NHAN_XUAT_KHO[xuatKho]}</span>}
        {lyDo && <div className="m-dong-ly">{lyDo}</div>}
      </div>
      {coSl ? (
        <div className="m-the-hang-phai">
          <span className="m-the-hang-sl num">{soLuong(slProp)}{dvt ? ` ${dvt}` : ''}</span>
          {hienTien && <span className="m-mh-dong-tien">{money(Math.abs(tien))} đ</span>}
        </div>
      ) : thanhToan ? (
        <div className="m-t1175-phai">
          {hienTien && <span className="m-mh-dong-tien">{money(Math.abs(tien))} đ</span>}
          <span className={`m-t600-chip-tt ${thanhToan}`}>{TEN_TT_THU[thanhToan]}</span>
        </div>
      ) : (
        hienTien ? <span className="m-mh-dong-tien">{money(Math.abs(tien))} đ</span>
          : phai && <span className="m-t1011-tc" title="Chứng từ bán hàng tham chiếu">{phai}</span>
      )}
    </button>
  )
}

export interface MDsChungTuChuanProps {
  tieuDe: string
  hangTabs?: ReactNode
  onQuayLai?: () => void

  // Tìm kiếm
  tuKhoa?: string
  onTuKhoaChange?: (val: string) => void
  timPlaceholder?: string
  timTheo?: (r: Row, q: string) => boolean

  // Bộ lọc
  onMoLoc?: () => void
  coLoc?: boolean
  chipsLoc?: ReactNode[]

  // Thẻ tổng & khoảng ngày
  chuoiKhoangNgay?: string                 // không còn hiện ở thẻ tổng, hàng lọc đã ghi (T653)
  hienTien?: boolean
  nhanDem?: string                          // đơn vị đếm, mặc định chứng từ (T645)
  nhanTong?: string                         // nhãn số tổng, mặc định Tổng cộng (T645)
  theTongThem?: (rows: Row[]) => ReactNode  // hàng thêm dưới thẻ tổng, tính trên danh sách sau tìm (T645)

  // Dữ liệu dòng
  rows: Row[]
  renderDong: (r: Row, index: number) => ReactNode

  // Sắp xếp
  sortMoiNhat?: boolean
  onToggleSort?: () => void

  // Nhóm theo ngày (mặc định true, tắt nhóm ngày nếu false) (T625)
  nhomTheoNgay?: boolean

  // FAB thêm mới
  onThem?: () => void
  nhanThem?: string

  // Thông báo trống
  thongBaoTrong?: string
}

export const MDsChungTuChuan: FC<MDsChungTuChuanProps> = ({
  tieuDe,
  hangTabs,
  onQuayLai,
  tuKhoa: tuKhoaProp,
  onTuKhoaChange,
  timPlaceholder = 'Tìm mã chứng từ, đối tượng, diễn giải...',
  timTheo,
  onMoLoc,
  coLoc = false,
  chipsLoc = [],
  hienTien = true,
  nhanDem = 'chứng từ',
  nhanTong = 'Tổng cộng',
  theTongThem,
  rows,
  renderDong,
  sortMoiNhat: sortMoiNhatProp,
  onToggleSort,
  nhomTheoNgay: coNhomTheoNgay = true,
  onThem,
  nhanThem = 'Thêm mới',
  thongBaoTrong = 'Không có chứng từ nào phù hợp',
}) => {
  const [timMo, setTimMo] = useState(false)
  const [tuKhoaNoiBo, setTuKhoaNoiBo] = useState('')
  const [sortMoiNhatNoiBo, setSortMoiNhatNoiBo] = useState(true)

  const tuKhoa = tuKhoaProp !== undefined ? tuKhoaProp : tuKhoaNoiBo
  const sortMoiNhat = sortMoiNhatProp !== undefined ? sortMoiNhatProp : sortMoiNhatNoiBo

  const setTuKhoa = (val: string) => {
    if (onTuKhoaChange) {
      onTuKhoaChange(val)
    } else {
      setTuKhoaNoiBo(val)
    }
  }

  const toggleSort = () => {
    if (onToggleSort) {
      onToggleSort()
    } else {
      setSortMoiNhatNoiBo(v => !v)
    }
  }

  const listSauTim = useMemo(() => {
    if (!tuKhoa.trim()) return rows
    const q = tuKhoa.trim().toLowerCase()
    if (timTheo) {
      return rows.filter(r => timTheo(r, q))
    }
    return rows.filter(r => {
      const text = `${r.so ?? ''} ${r.doiTuong ?? ''} ${r.dienGiai ?? ''} ${r.cn ?? ''} ${r.tenHang ?? ''}`.toLowerCase()
      return text.includes(q)
    })
  }, [rows, tuKhoa, timTheo])

  const tongTien = useMemo(
    () => listSauTim.reduce((a, r) => a + (Number(r.tong) || Number(r.tien) || 0), 0),
    [listSauTim],
  )

  const listKhongNhom = useMemo(() => {
    if (coNhomTheoNgay) return []
    const arr = [...listSauTim]
    arr.sort((a, b) => {
      const timeA = parseDateTimeTs(a.ngay)
      const timeB = parseDateTimeTs(b.ngay)
      return sortMoiNhat ? timeB - timeA : timeA - timeB
    })
    return arr
  }, [listSauTim, sortMoiNhat, coNhomTheoNgay])

  const nhomTheoNgay = useMemo(() => {
    if (!coNhomTheoNgay) return []
    const map = new Map<string, Row[]>()
    for (const r of listSauTim) {
      const ngayRaw = String(r.ngay ?? '').split(' ')[0]
      const cur = map.get(ngayRaw) ?? []
      cur.push(r)
      map.set(ngayRaw, cur)
    }
    const arr = Array.from(map.entries()).map(([ngayRaw, ds]) => {
      const tongNgay = ds.reduce((sum, r) => sum + (Number(r.tong) || Number(r.tien) || 0), 0)
      return {
        ngayRaw,
        tieuDeNgay: dinhDangThuNgay(ngayRaw),
        tongNgay,
        ds,
      }
    })
    arr.sort((a, b) => {
      const da = docNgay(a.ngayRaw).getTime()
      const db = docNgay(b.ngayRaw).getTime()
      return sortMoiNhat ? db - da : da - db
    })
    return arr
  }, [listSauTim, sortMoiNhat, coNhomTheoNgay])

  return (
    <div className="m-tc-man m-ds-khung">
      {/* Header */}
      <header className="m-tc-header">
        <div className="m-tc-nav">
          {onQuayLai && (
            <button
              type="button"
              className="m-tc-btn-nav"
              onClick={onQuayLai}
              aria-label="Quay lại"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}
          <h1 className="m-tc-tieu-de">{tieuDe}</h1>
          <MNutHuongDan />
          <button
            type="button"
            className={`m-tc-btn-nav${timMo ? ' on' : ''}`}
            onClick={() => {
              setTimMo(v => !v)
              if (timMo) setTuKhoa('')
            }}
            aria-label="Tìm kiếm"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </div>

        {/* Ô tìm kiếm khi mở */}
        {timMo && (
          <div className="m-tc-tim-wrap">
            <svg className="m-tc-tim-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              autoFocus
              className="m-tc-tim-inp m-ds-tim-inp"
              placeholder={timPlaceholder}
              value={tuKhoa}
              onChange={e => setTuKhoa(e.target.value)}
              aria-label="Tìm kiếm chứng từ"
            />
            {tuKhoa && (
              <button
                type="button"
                className="m-tc-tim-x"
                onClick={() => setTuKhoa('')}
                aria-label="Xoá tìm kiếm"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}

        {hangTabs}
      </header>

      <main className="m-tc-content">
        {/* Hàng bộ lọc */}
        <div className="m-tc-loc-bar" data-hd="loc">
          {onMoLoc && (
            <button
              type="button"
              className={`m-tc-btn-loc-vuong m-ds-nut-loc-vuong m-ds-nut-loc${coLoc ? ' co-loc' : ''}`}
              onClick={onMoLoc}
              aria-label="Bộ lọc nâng cao"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              {coLoc && <span className="m-tc-loc-cham" />}
            </button>
          )}

          {chipsLoc.map((chip, idx) =>
            typeof chip === 'string' ? (
              <span key={idx} className="m-chip-xem">{chip}</span>
            ) : (
              chip
            ),
          )}
        </div>

        {/* Thẻ tổng */}
        <div className={`m-mh-card-tong${theTongThem ? ' m-mh-card-tong-them' : ''}`} data-hd="tong">
          <div className="m-mh-th-trai">
            <span className="m-mh-th-dem">{listSauTim.length} {nhanDem}</span>
          </div>
          {hienTien && (
            <div className="m-mh-th-phai">
              <span className="m-mh-th-nhan">{nhanTong}</span>
              <span className="m-mh-th-so">{money(tongTien)} đ</span>
            </div>
          )}
          {theTongThem?.(listSauTim)}
        </div>

        {/* Hàng Sắp xếp */}
        <div className="m-mh-hang-sx">
          <span className="m-mh-sx-tieu-de">Danh sách {nhanDem}</span>
          <button
            type="button"
            className="m-mh-sx-btn"
            onClick={toggleSort}
            aria-label="Sắp xếp chứng từ"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6h16M4 12h10M4 18h5" />
            </svg>
            <span>{sortMoiNhat ? 'Mới nhất' : 'Cũ nhất'}</span>
          </button>
        </div>

        {/* Danh sách nhóm theo ngày */}
        {listSauTim.length === 0 ? (
          <div className="m-trong m-mh-trong m-tc-trong">
            <p>{thongBaoTrong}</p>
          </div>
        ) : coNhomTheoNgay ? (
          <div className="m-mh-ds-nhom m-t653-ds" data-hd="bang">
            {nhomTheoNgay.map(nhom => (
              // Ngày nằm trong thẻ: đầu thẻ nền xám ghi ngày, tổng tiền hoặc số chứng từ (T653)
              <div key={nhom.ngayRaw} className="m-mh-nhom-item m-t653-ngay">
                <div className="m-mh-nhom-header m-t653-ngay-dau">
                  <span className="m-mh-nhom-ngay">{nhom.tieuDeNgay}</span>
                  {hienTien
                    ? <span className="m-mh-nhom-tong">{money(nhom.tongNgay)} đ</span>
                    : <span className="m-t653-ngay-dem">{nhom.ds.length} {nhanDem}</span>}
                </div>
                <div className="m-mh-the-trang">
                  {nhom.ds.map((r, i) => renderDong(r, i))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="m-mh-ds-nhom" data-hd="bang">
            <div className="m-mh-the-trang">
              {listKhongNhom.map((r, i) => renderDong(r, i))}
            </div>
          </div>
        )}
      </main>

      {/* Nút thêm mới FAB */}
      {onThem && (
        <button
          type="button"
          className="m-tc-fab m-nut-them-fab m-ds-fab" data-hd="them"
          onClick={onThem}
          aria-label="Thêm mới"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>{nhanThem}</span>
        </button>
      )}
    </div>
  )
}
