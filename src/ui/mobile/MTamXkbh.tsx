import { useEffect, useState } from 'react'
import { CUA_HANG } from '../../data/mock'
import type { KhoangNgay } from '../ChonNgay'
import { dmy, money, soLuong } from '../format'
import { Icon } from '../Icon'
import { MChon } from './MChon'
import { MChonKhoangNgay } from './MChonKhoangNgay'

const BieuTuongHop = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 8l-9-5-9 5 9 5 9-5z" />
    <path d="M3 8v8l9 5 9-5V8M12 13v8" />
  </svg>
)

const BieuTuongXong = () => (
  <svg className="m-t1027-kq-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </svg>
)

const BieuTuongCanhBao = () => (
  <svg className="m-t1027-kq-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l9.5 17h-19z" />
    <path d="M12 10v4M12 17.5v.01" />
  </svg>
)

/** Tấm 1: chọn chứng từ chưa xuất kho bán hàng để tạo xuất kho. */
export function MTamChuaXuatXkbh(p: {
  ds: { id: string; so: string; tien: number; phu: string; lyDo: string }[]
  phu: string
  onDong: () => void
  onTao: (ids: string[]) => void
}) {
  const dsKhoa = p.ds.map(r => r.id).join('\0')
  const [chon, setChon] = useState<Set<string>>(() => new Set(p.ds.map(r => r.id)))

  useEffect(() => {
    setChon(new Set(p.ds.map(r => r.id)))
  }, [dsKhoa])

  const chonHopLe = p.ds.filter(r => chon.has(r.id))
  const tong = p.ds.length
  const dem = chonHopLe.length
  const tatCa = tong > 0 && dem === tong

  const doiTatCa = () => {
    setChon(tatCa ? new Set() : new Set(p.ds.map(r => r.id)))
  }

  const doiDong = (id: string) => {
    setChon(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="m-tam-overlay m-t1027-overlay" onClick={p.onDong}>
      <div
        className="m-tam-hop m-t1027-hop m-t1027-cao"
        role="dialog"
        aria-modal="true"
        aria-label="Chứng từ chưa xuất kho bán hàng"
        onClick={e => e.stopPropagation()}
      >
        <div className="m-tam-keo" />
        <div className="m-tam-dau m-t1027-dau">
          <div className="m-t1027-dau-chu">
            <h2 className="m-tam-tieu">Chứng từ chưa xuất kho bán hàng</h2>
            <span className="m-t1027-phu">{p.phu}</span>
          </div>
          <button type="button" className="m-tam-dong-btn m-t1027-dong-btn" onClick={p.onDong} aria-label="Đóng">
            <Icon n="x" className="ic" />
          </button>
        </div>

        <label className="m-t1027-chon-all">
          <input type="checkbox" className="m-t1027-cb" checked={tatCa} onChange={doiTatCa} disabled={tong === 0} />
          <span className="m-t1027-chon-all-chu">Chọn tất cả</span>
          <span className="m-t1027-chon-all-dem">{soLuong(dem)}/{soLuong(tong)}</span>
        </label>

        <div className="m-t1027-ds">
          {p.ds.map(r => {
            const daChon = chon.has(r.id)
            return (
              <label key={r.id} className={`m-t1027-dong ${daChon ? 'on' : ''}`}>
                <input type="checkbox" className="m-t1027-cb" checked={daChon} onChange={() => doiDong(r.id)} />
                <span className="m-t1027-dong-nd">
                  <span className="m-t1027-dong-tren">
                    <b className="m-t1027-dong-so">{r.so}</b>
                    <b className="m-t1027-dong-tien num">{money(r.tien)}</b>
                  </span>
                  <span className="m-t1027-dong-phu">{r.phu}</span>
                  <span className="m-t1027-dong-lydo">{r.lyDo}</span>
                </span>
              </label>
            )
          })}
        </div>

        <div className="m-t1027-day">
          <button
            type="button"
            className="m-t1027-btn-chinh"
            disabled={dem === 0}
            onClick={() => p.onTao(chonHopLe.map(r => r.id))}
          >
            <BieuTuongHop />
            <span>Tạo xuất kho BH ({soLuong(dem)})</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/** Tấm 2: chọn cửa hàng và khoảng thời gian để tạo lại xuất kho bán hàng. */
export function MTamChonXkbh(p: {
  cnMd: string
  khoangMd: KhoangNgay
  demSo: (cn: string, khoang: KhoangNgay) => number
  onDong: () => void
  onTao: (cn: string, khoang: KhoangNgay) => void
}) {
  const [cn, setCn] = useState(p.cnMd)
  const [khoang, setKhoang] = useState<KhoangNgay>(p.khoangMd)
  const [moCn, setMoCn] = useState(false)

  useEffect(() => {
    setCn(p.cnMd)
  }, [p.cnMd])

  useEffect(() => {
    setKhoang(p.khoangMd)
  }, [p.khoangMd])

  const tenCn = cn === '' ? 'Tất cả cửa hàng' : (CUA_HANG.find(c => c.id === cn)?.ten ?? cn)
  const n = p.demSo(cn, khoang)

  return (
    <>
      <div className="m-tam-overlay m-t1027-overlay-duoi" onClick={p.onDong}>
        <div
          className="m-tam-hop m-t1027-hop m-t1027-vua"
          role="dialog"
          aria-modal="true"
          aria-label="Tạo xuất kho bán hàng"
          onClick={e => e.stopPropagation()}
        >
          <div className="m-tam-keo" />
          <div className="m-tam-dau m-t1027-dau-giua">
            <h2 className="m-tam-tieu">Tạo xuất kho bán hàng</h2>
            <button type="button" className="m-tam-dong-btn m-t1027-dong-btn" onClick={p.onDong} aria-label="Đóng">
              <Icon n="x" className="ic" />
            </button>
          </div>

          <div className="m-t1027-than-chon">
            <button type="button" className="m-t1027-o" onClick={() => setMoCn(true)}>
              <span className="m-t1027-o-chu">
                <span className="m-t1027-o-nhan">Cửa hàng</span>
                <span className="m-t1027-o-tri">{tenCn}</span>
              </span>
              <Icon n="chevr" className="ic sm m-t1027-o-ic" />
            </button>

            <MChonKhoangNgay
              value={khoang}
              onChange={setKhoang}
              nut={moLich => (
                <button type="button" className="m-t1027-o" onClick={moLich}>
                  <span className="m-t1027-o-chu">
                    <span className="m-t1027-o-nhan">Thời gian</span>
                    <span className="m-t1027-o-tri">{dmy(khoang.tu)} - {dmy(khoang.den)}</span>
                  </span>
                  <Icon n="chevr" className="ic sm m-t1027-o-ic" />
                </button>
              )}
            />

            <div className="m-t1027-dem">
              <span>Sẽ tạo xuất kho cho</span>
              <b>{soLuong(n)} chứng từ</b>
            </div>

            <p className="m-t1027-canh-bao">
              Phiếu xuất kho cũ trong khoảng này bị xoá, lập lại theo hàng bán. Số phiếu cũ giữ nguyên.
            </p>
          </div>

          <div className="m-t1027-day">
            <button type="button" className="m-t1027-btn-chinh" disabled={n <= 0} onClick={() => p.onTao(cn, khoang)}>
              <BieuTuongHop />
              <span>Tạo xuất kho BH</span>
            </button>
          </div>
        </div>
      </div>

      <MChon
        mo={moCn}
        onDong={() => setMoCn(false)}
        tieuDe="Chọn cửa hàng"
        ds={[{ k: '', ten: 'Tất cả cửa hàng' }, ...CUA_HANG.map(c => ({ k: c.id, ten: c.ten }))]}
        chon={cn}
        onChon={setCn}
      />
    </>
  )
}

/** Tấm 3: hiển thị tiến trình đang tạo và kết quả xuất kho bán hàng. */
export function MTamTienTrinhXkbh(p: {
  k: number
  n: number
  chay: boolean
  loi: { so: string; lyDo: string }[]
  hetKhoang: boolean
  phu?: string
  /** Chữ nút tới chỗ sửa lý do kẹt, mặc định Danh mục hàng hoá (T1175) */
  nutSua?: string
  onDong: () => void
  onXem: () => void
  onSua: () => void
}) {
  const pct = p.n > 0 ? Math.min(100, Math.round((p.k / p.n) * 100)) : (p.chay ? 0 : 100)
  const thanhCong = Math.max(0, p.n - p.loi.length)

  return (
    <div className="m-tam-overlay m-t1027-overlay" onClick={p.chay ? undefined : p.onDong}>
      <div
        className="m-tam-hop m-t1027-hop m-t1027-vua"
        role="dialog"
        aria-modal="true"
        aria-label="Tạo xuất kho bán hàng"
        onClick={e => e.stopPropagation()}
      >
        <div className="m-tam-keo" />
        <div className="m-t1027-than-tt">
          <div className="m-t1027-td-nhom">
            <h2 className="m-tam-tieu">Tạo xuất kho bán hàng</h2>
            {p.phu && <span className="m-t1027-phu">{p.phu}</span>}
          </div>

          <div className="m-t1027-tiendo">
            <div className="m-t1027-tiendo-chu">
              <span>Đã xong <b>{soLuong(p.k)}/{soLuong(p.n)}</b> chứng từ</span>
              {p.chay ? <span className="m-t1027-pct">{pct}%</span> : <span className="m-t1027-hoantat">Hoàn tất</span>}
            </div>
            <div className="m-t1027-thanh">
              <div className="m-t1027-thanh-muc" style={{ width: `${p.chay ? pct : 100}%` }} />
            </div>
          </div>

          {p.chay ? (
            <>
              <p className="m-t1027-giu">
                {p.hetKhoang
                  ? 'Đang xoá phiếu cũ và lập lại theo hàng bán. Giữ màn hình này tới khi xong.'
                  : 'Đang lập phiếu xuất kho theo hàng bán. Giữ màn hình này tới khi xong.'}
              </p>
              <button type="button" className="m-t1027-btn-cho" disabled>Đang tạo…</button>
            </>
          ) : (
            <>
              <div className="m-t1027-kq-xanh">
                <BieuTuongXong />
                <span>
                  {p.hetKhoang
                    ? <>Đã tạo xuất kho <b>{soLuong(thanhCong)} chứng từ</b></>
                    : <b>Đã tạo {soLuong(thanhCong)} phiếu xuất kho bán hàng</b>}
                </span>
              </div>

              {p.loi.length > 0 && (
                <div className="m-t1027-kq-vang">
                  <BieuTuongCanhBao />
                  <div className="m-t1027-kq-nd">
                    <b>{soLuong(p.loi.length)} chứng từ vẫn chưa xuất kho</b>
                    <div className="m-t1027-loi-ds">
                      {p.loi.map((e, i) => (
                        <div key={`${e.so}-${i}`}>{e.so} · {e.lyDo}</div>
                      ))}
                    </div>
                    <button type="button" className="m-t1027-link" onClick={p.onSua}>
                      {p.nutSua ?? 'Sửa ở Danh mục hàng hoá'}
                    </button>
                  </div>
                </div>
              )}

              <div className="m-t1027-hai-nut">
                <button type="button" className="m-t1027-btn-vien" onClick={p.onXem}>Xem phiếu xuất kho</button>
                <button type="button" className="m-t1027-btn-chinh" onClick={p.onDong}>Đóng</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
