// Màn Đặt lịch đồng bộ gói Plus: 3 tab nhỏ, lịch sử chạy, hộp đặt lịch theo IVT Pro (T1013)
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import type { Col, ScreenProps } from '../types'
import { tenMan } from '../../app/registry'
import { useSession } from '../../app/session'
import { CUA_HANG, HOM_NAY } from '../../data/mock'
import { ONgay } from '../../ui/ChonNgay'
import { dmy, pad } from '../../ui/format'
import { Icon } from '../../ui/Icon'
import { St, Table } from '../../ui/Table'
import { ChonCuaHang } from './ChonCuaHang'

type LoaiDongBo = 'pos' | 'kho' | 'thuchi' | 'hddv'
type TrangThaiChay = 'cho' | 'ok' | 'loi'
type LocTT = 'all' | 'loi' | 'ok' | 'cho' | 'dang' | 'huy'

interface LichDat {
  lap: boolean
  ngay: number
  tu: string
  den: string
  tatCa: boolean
  khoChon: string[]
  tinh: boolean
  tongHop: boolean
  ngayMot: string
}

interface ThongTinLoai {
  tab: string
  title: string
  ten: string
  khoaThang: boolean
  coKho: boolean
  phu: string
  ctTen: string
  ctMoTa: string
  cau: string
  kq: [string, string, string]
}

const DS_LOAI: LoaiDongBo[] = ['pos', 'kho', 'thuchi', 'hddv']

const BANG_LOAI: Record<LoaiDongBo, ThongTinLoai> = {
  pos: {
    tab: 'Đồng bộ bán hàng',
    title: 'Tự động đồng bộ dữ liệu bán hàng',
    ten: 'Đồng bộ POS',
    khoaThang: true,
    coKho: true,
    phu: 'Hằng tháng hệ thống đồng bộ lại toàn bộ hoá đơn POS của tháng trước để bù hoá đơn bị thiếu.',
    ctTen: 'Tính lại cả hoá đơn đã có',
    ctMoTa: 'Bật khi trong kỳ bị sai công thức định lượng, cần đồng bộ lại toàn bộ hoá đơn POS đã nhận. Hoá đơn thiếu, thừa, sửa, huỷ thì hệ thống tự xử lý, không cần bật.',
    cau: 'Hệ thống đồng bộ lại dữ liệu bán hàng POS',
    kq: [
      '3 cửa hàng, 18.420 hoá đơn, bù 36 hoá đơn thiếu',
      'Phố Mây Lê Lợi: máy POS không phản hồi. 2 cửa hàng còn lại xong',
      '3 cửa hàng, 17.905 hoá đơn, bù 12 hoá đơn thiếu',
    ],
  },
  kho: {
    tab: 'Đồng bộ kho',
    title: 'Tự động đồng bộ dữ liệu kho iPOS Inventory',
    ten: 'Đồng bộ kho iPOS Inventory',
    khoaThang: false,
    coKho: true,
    phu: 'Hằng tháng hệ thống lấy lại phiếu nhập, xuất, điều chuyển, kiểm kê của tháng trước từ iPOS Inventory.',
    ctTen: 'Lấy lại cả phiếu đã có',
    ctMoTa: 'Bật khi phiếu kho bên iPOS Inventory bị sửa sau khi đã đồng bộ. Phiếu mới thì hệ thống tự lấy, không cần bật.',
    cau: 'Hệ thống lấy lại phiếu kho',
    kq: [
      '3 cửa hàng, 412 phiếu: nhập 168, xuất 197, điều chuyển 39, kiểm kê 8',
      'Phố Mây Thảo Điền: mất kết nối iPOS Inventory. 2 cửa hàng còn lại xong',
      '3 cửa hàng, 388 phiếu: nhập 150, xuất 190, điều chuyển 40, kiểm kê 8',
    ],
  },
  thuchi: {
    tab: 'Đồng bộ thu chi',
    title: 'Tự động đồng bộ thu chi FABi',
    ten: 'Đồng bộ thu chi FABi',
    khoaThang: false,
    coKho: true,
    phu: 'Hằng tháng hệ thống lấy lại phiếu thu, phiếu chi của tháng trước từ FABi để bù phiếu bị thiếu.',
    ctTen: 'Lấy lại cả phiếu đã có',
    ctMoTa: 'Bật khi phiếu thu chi bên FABi bị sửa sau khi đã đồng bộ. Phiếu mới thì hệ thống tự lấy, không cần bật.',
    cau: 'Hệ thống lấy lại phiếu thu chi FABi',
    kq: [
      '3 cửa hàng, 1.284 phiếu: thu 862, chi 422',
      'Phố Mây Lê Lợi: FABi không phản hồi. 2 cửa hàng còn lại xong',
      '3 cửa hàng, 1.197 phiếu: thu 801, chi 396',
    ],
  },
  hddv: {
    tab: 'Hoá đơn đầu vào',
    title: 'Nhận hoá đơn đầu vào',
    ten: 'Nhận hoá đơn đầu vào',
    khoaThang: false,
    coKho: false,
    phu: 'Hằng tháng hệ thống quét lại hoá đơn đầu vào từ iPOS Invoice của tháng trước để bù hoá đơn bị sót.',
    ctTen: 'Nhận lại cả hoá đơn đã có',
    ctMoTa: 'Bật khi cần kiểm lại trạng thái hoá đơn đã nhận, ví dụ người bán huỷ hoặc thay thế. Hoá đơn mới thì hệ thống tự nhận.',
    cau: 'Hệ thống quét lại hoá đơn đầu vào',
    kq: [
      '142 hoá đơn: nhận mới 4, trùng 2, người bán huỷ 1',
      'iPOS Invoice không phản hồi sau 120 giây',
      '131 hoá đơn: nhận mới 2, trùng 1',
    ],
  },
}

const BO_LOC: { k: LocTT; ten: string; mau: string }[] = [
  { k: 'all', ten: 'Tất cả', mau: 'var(--blue)' },
  { k: 'loi', ten: 'Có lỗi', mau: 'var(--red)' },
  { k: 'ok', ten: 'Hoàn thành', mau: 'var(--green)' },
  { k: 'cho', ten: 'Chờ chạy', mau: 'var(--orange-d)' },
  { k: 'dang', ten: 'Đang chạy', mau: 'var(--md)' },
  { k: 'huy', ten: 'Đã huỷ', mau: 'var(--red)' },
]

const NGAY_TRONG_THANG = Array.from({ length: 28 }, (_, i) => i + 1)

const TRANG_THAI_ST: Record<TrangThaiChay, { k: string; nhan: string }> = {
  cho: { k: 'warn', nhan: 'Chờ chạy' },
  ok: { k: 'ok', nhan: 'Hoàn thành' },
  loi: { k: 'err', nhan: 'Có lỗi' },
}

const my = (d: Date) => `${pad(d.getMonth() + 1)}/${d.getFullYear()}`

const kyTruoc = (chay: Date) => my(new Date(chay.getFullYear(), chay.getMonth() - 1, 1))

const lanDau = (ngay: number) =>
  new Date(HOM_NAY.getFullYear(), HOM_NAY.getMonth() + (ngay > HOM_NAY.getDate() ? 0 : 1), ngay)

function docNgayHopLe(s: string): Date | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim())
  if (!m) return null
  const dd = Number(m[1])
  const mm = Number(m[2])
  const yy = Number(m[3])
  if (yy < 1900 || mm < 1 || mm > 12 || dd < 1 || dd > 31) return null
  const d = new Date(yy, mm - 1, dd)
  return d.getFullYear() === yy && d.getMonth() === mm - 1 && d.getDate() === dd ? d : null
}

function doiThang(x: Date | null, n: number): Date | null {
  if (!x) return null
  const dauThang = new Date(x.getFullYear(), x.getMonth() + n, 1)
  const cuoiThang = new Date(dauThang.getFullYear(), dauThang.getMonth() + 1, 0).getDate()
  return new Date(dauThang.getFullYear(), dauThang.getMonth(), Math.min(x.getDate(), cuoiThang))
}

const nganKhoang = (tu: Date | null, den: Date | null) =>
  tu && den ? `${pad(tu.getDate())}/${pad(tu.getMonth() + 1)} – ${dmy(den)}` : '—'

const macDinh = (ngay: number): LichDat => ({
  lap: true,
  ngay,
  tu: '01/10/2026',
  den: '31/10/2026',
  tatCa: true,
  khoChon: CUA_HANG.slice(0, 2).map(c => c.id),
  tinh: true,
  tongHop: false,
  ngayMot: '08/10/2026',
})

const docLoaiUrl = (raw: string | null): LoaiDongBo =>
  raw === 'kho' || raw === 'thuchi' || raw === 'hddv' ? raw : 'pos'

export function DatLichDongBo({ sc }: ScreenProps) {
  const { toast } = useSession()
  const [sp, setSp] = useSearchParams()
  const loai = docLoaiUrl(sp.get('loai'))
  const cur = BANG_LOAI[loai]

  const [lichDaLuu, setLichDaLuu] = useState<Record<LoaiDongBo, LichDat>>(() => ({
    pos: macDinh(2),
    kho: macDinh(3),
    thuchi: macDinh(4),
    hddv: macDinh(5),
  }))
  const [loc, setLoc] = useState<LocTT>('all')
  const [moHop, setMoHop] = useState(false)
  const [nhapLich, setNhapLich] = useState<LichDat | null>(null)

  const sv = lichDaLuu[loai]

  useEffect(() => {
    if (!moHop) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoHop(false)
        setNhapLich(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moHop])

  const chonTab = (l: LoaiDongBo) => {
    const tiep = new URLSearchParams(sp)
    tiep.set('loai', l)
    setSp(tiep)
    setLoc('all')
  }

  const moModal = () => {
    setNhapLich({ ...sv, khoChon: [...sv.khoChon] })
    setMoHop(true)
  }

  const dongModal = () => {
    setMoHop(false)
    setNhapLich(null)
  }

  const sua = (phan: Partial<LichDat>) => {
    setNhapLich(truoc => (truoc ? { ...truoc, ...phan } : truoc))
  }

  const ngayMotDaLuu = docNgayHopLe(sv.ngayMot)
  const lichText = sv.lap
    ? `Ngày ${sv.ngay} hằng tháng, 02:30`
    : `Chạy 1 lần ${ngayMotDaLuu ? dmy(ngayMotDaLuu) : sv.ngayMot}`

  const { tatCaHang, hangLoc, soLan } = useMemo(() => {
    const n = sv.lap ? sv.ngay : 2
    const ke = lanDau(n)
    const goc = [0, 1, 2, 3].map(i => {
      const ngay = new Date(ke.getFullYear(), ke.getMonth() - i, n)
      const tt: TrangThaiChay = i === 0 ? 'cho' : i === 2 ? 'loi' : 'ok'
      const ky = kyTruoc(ngay)
      return {
        tt,
        ky,
        ten: `${cur.ten} kỳ ${ky}`,
        ngay: `${dmy(ngay)} 02:30`,
        kq: i === 0 ? '—' : cur.kq[i - 1],
      }
    })
    const locRa = goc
      .filter(r => loc === 'all' || r.tt === loc)
      .map((r, idx) => ({ stt: idx + 1, ...r }))
    return { tatCaHang: goc, hangLoc: locRa, soLan: goc.length - 1 }
  }, [cur, loc, sv.lap, sv.ngay])

  const cols: Col[] = useMemo(
    () => [
      { k: 'stt', t: '#', w: 46 },
      { k: 'ky', t: 'Kỳ', w: 130 },
      { k: 'ten', t: 'Tên lượt' },
      {
        k: 'tt',
        t: 'Trạng thái',
        w: 140,
        r: r => {
          const st = TRANG_THAI_ST[r.tt as TrangThaiChay]
          return <St k={st.k}>{st.nhan}</St>
        },
      },
      { k: 'kq', t: 'Kết quả' },
      { k: 'ngay', t: 'Ngày chạy', w: 150, cls: 'dim' },
    ],
    [],
  )

  const d = nhapLich ?? sv
  const k0Tu = docNgayHopLe(d.tu)
  const k0Den = docNgayHopLe(d.den)
  const ngayMotMoi = docNgayHopLe(d.ngayMot)
  const hopKhoang = Boolean(k0Tu && k0Den && k0Tu <= k0Den)
  const hopNgayChay = d.lap || Boolean(ngayMotMoi)
  const soNgay = k0Tu && k0Den ? Math.round((k0Den.getTime() - k0Tu.getTime()) / 864e5) + 1 : 0
  const quaThang = cur.khoaThang && hopKhoang && soNgay > 31
  const loi = !hopNgayChay || !hopKhoang
    ? 'Ngày không hợp lệ hoặc Từ ngày sau Đến ngày.'
    : quaThang
      ? 'Đồng bộ lại hoá đơn POS tối đa 1 tháng. Chọn khoảng ngắn hơn.'
      : cur.coKho && !d.tatCa && d.khoChon.length === 0
        ? 'Chọn ít nhất 1 cửa hàng.'
        : ''

  const dau = d.lap ? lanDau(d.ngay) : (ngayMotMoi ?? HOM_NAY)
  const t1 = doiThang(dau, 1)
  const t2 = doiThang(dau, 2)
  const k1Tu = doiThang(k0Tu, 1)
  const k1Den = doiThang(k0Den, 1)
  const k2Tu = doiThang(k0Tu, 2)
  const k2Den = doiThang(k0Den, 2)
  const phamVi = !cur.coKho
    ? 'mã số thuế đơn vị'
    : d.tatCa
      ? `tất cả ${CUA_HANG.length} cửa hàng`
      : `${d.khoChon.length} cửa hàng đã chọn`

  const xemDau = d.lap || ngayMotMoi ? `${dmy(dau)} lúc 02:30` : 'Chưa chọn ngày chạy'
  const xemCau = hopKhoang && k0Tu && k0Den
    ? `${cur.cau} từ ${dmy(k0Tu)} đến ${dmy(k0Den)} cho ${phamVi}.`
    : 'Chưa tính được, kiểm lại khoảng ngày.'
  const xemTiep = t1 && t2 ? `${dmy(t1)} (${nganKhoang(k1Tu, k1Den)}) · ${dmy(t2)} (${nganKhoang(k2Tu, k2Den)})` : ''

  const ghiChuNgay = (d.lap
    ? 'Các tháng sau khoảng ngày tự dời theo tháng chạy.'
    : 'Bấm ô ngày để chọn trên lịch.') + (cur.khoaThang ? ' Đồng bộ lại hoá đơn POS tối đa 1 tháng.' : '')

  const luu = () => {
    if (loi || !nhapLich) return
    setLichDaLuu(truoc => ({ ...truoc, [loai]: nhapLich }))
    toast(`Đã lưu lịch ${cur.ten}`)
    dongModal()
  }

  return (
    <div className="page ht-trang">
      <h1 className="sr-only">{tenMan(sc)}</h1>

      <div className="tabs" role="tablist" aria-label="Loại đồng bộ">
        {DS_LOAI.map(ma => (
          <button
            key={ma}
            type="button"
            role="tab"
            aria-selected={loai === ma}
            className={loai === ma ? 'on' : ''}
            onClick={() => chonTab(ma)}
          >
            {BANG_LOAI[ma].tab}
          </button>
        ))}
        <span className="grow" />
        <button type="button" className="btn pri" onClick={moModal}>
          <Icon n="clock" className="ic sm" />
          Đặt lịch
        </button>
      </div>

      <section className="card dlc-tong">
        <div className="dlc-tong-trai">
          <div className="dlc-tong-ten">Lịch sử {cur.ten}</div>
          <div className="dlc-tong-mo">
            Các lần hệ thống chạy theo lịch tự động. Bấm một lần chạy để xem kết quả từng công việc.
          </div>
        </div>
        <div className="dlc-o dlc-o-so">
          <div className="dlc-o-nhan">Lần chạy</div>
          <b className="dlc-o-gt">{soLan}</b>
        </div>
        <div className="dlc-o">
          <div className="dlc-o-nhan">Lịch tự động</div>
          <b className="dlc-o-gt lich">{lichText}</b>
        </div>
      </section>

      <section className="card dlc-bang-card">
        <div className="dlc-loc">
          {BO_LOC.map(c => (
            <button
              key={c.k}
              type="button"
              className={`dlc-chip${loc === c.k ? ' on' : ''}`}
              onClick={() => setLoc(c.k)}
            >
              <span className="dlc-dot" style={{ background: c.mau }} />
              {c.ten}
            </button>
          ))}
        </div>
        <Table cols={cols} rows={hangLoc} />
        {hangLoc.length === 0 && tatCaHang.length > 0 && (
          <div className="dlc-rong">Không có dữ liệu nào theo điều kiện bạn đang lọc</div>
        )}
        <div className="dlc-tong-dong">Tổng: {hangLoc.length}</div>
      </section>

      {moHop && createPortal(
        <div
          className="overlay hdb-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Đặt lịch · ${cur.ten}`}
          onMouseDown={e => {
            if (e.target === e.currentTarget) dongModal()
          }}
        >
          <div className="hdb-hop dlc-hop">
            <header className="hdb-dau">
              <div className="hdb-ic-wrap">
                <Icon n="clock" className="ic sm" />
              </div>
              <div className="hdb-dau-chu">
                <div className="hdb-tieu-de">Đặt lịch · {cur.ten}</div>
                <div className="hdb-phu">{cur.phu}</div>
              </div>
              <button
                type="button"
                className="icon-btn hdb-dong"
                title="Đóng (Esc)"
                aria-label="Đóng"
                onClick={dongModal}
              >
                <Icon n="x" />
              </button>
            </header>

            <div className="hdb-than dlc-than">
              <div className="dlc-lbl">Chu kỳ</div>
              <div>
                <span className="dlc-seg">
                  <button type="button" className={d.lap ? 'on' : ''} onClick={() => sua({ lap: true })}>
                    Lặp lại hằng tháng
                  </button>
                  <button type="button" className={!d.lap ? 'on' : ''} onClick={() => sua({ lap: false })}>
                    Chạy 1 lần
                  </button>
                </span>
              </div>

              {d.lap ? (
                <>
                  <div>
                    <span className="dlc-lbl">Ngày chạy trong tháng</span>{' '}
                    <span className="dlc-goi-y">chạy lúc 02:30 · chọn từ 1 đến 28</span>
                  </div>
                  <div className="dlc-days">
                    {NGAY_TRONG_THANG.map(ng => (
                      <button
                        key={ng}
                        type="button"
                        className={`dlc-day${d.ngay === ng ? ' on' : ''}`}
                        onClick={() => sua({ ngay: ng })}
                      >
                        {ng}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="dlc-lbl">Ngày chạy</div>
                  <div className="dlc-ngay-hang">
                    <ONgay
                      className="dlc-ngay-o"
                      value={d.ngayMot}
                      ariaLabel="Ngày chạy"
                      onChange={v => sua({ ngayMot: v })}
                    />
                    <span className="dlc-goi-y">chạy lúc 02:30</span>
                  </div>
                </>
              )}

              <div className="dlc-lbl">Xử lý dữ liệu</div>
              <div className="dlc-ngay-hang">
                <span className="dlc-ngay-tu">Từ</span>
                <ONgay
                  className="dlc-ngay-o"
                  value={d.tu}
                  ariaLabel="Từ ngày"
                  onChange={v => sua({ tu: v })}
                />
                <span className="dlc-ngay-tu">Đến</span>
                <ONgay
                  className="dlc-ngay-o"
                  value={d.den}
                  ariaLabel="Đến ngày"
                  onChange={v => sua({ den: v })}
                />
              </div>
              <div className="dlc-ghi-chu">{ghiChuNgay}</div>
              {loi && <div className="dlc-loi">{loi}</div>}

              {cur.coKho && (
                <>
                  <div className="dlc-lbl-hang">
                    <span className="dlc-lbl">Cửa hàng áp dụng</span>
                    {!d.tatCa && (
                      <span className="dlc-kho-dem">
                        {d.khoChon.length === 0
                          ? 'Chưa chọn cửa hàng'
                          : `${d.khoChon.length}/${CUA_HANG.length} cửa hàng`}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="dlc-seg">
                      <button type="button" className={d.tatCa ? 'on' : ''} onClick={() => sua({ tatCa: true })}>
                        Tất cả {CUA_HANG.length} cửa hàng
                      </button>
                      <button type="button" className={!d.tatCa ? 'on' : ''} onClick={() => sua({ tatCa: false })}>
                        Chọn cửa hàng cụ thể
                      </button>
                    </span>
                  </div>
                  {d.tatCa ? (
                    <div className="dlc-ghi-chu">
                      Áp dụng cho toàn bộ cửa hàng đang hoạt động và tự thêm cửa hàng mới mở sau này.
                    </div>
                  ) : (
                    <ChonCuaHang chon={d.khoChon} onDoi={ids => sua({ khoChon: ids })} />
                  )}
                </>
              )}

              {loai === 'thuchi' && (
                <div className="dlc-the-sw">
                  <div className="dlc-the-sw-chu">
                    <span className="dlc-the-sw-tieu">
                      <b>Đồng bộ thu chi tổng hợp</b>
                      <span className="dlc-goiy" tabIndex={0} aria-label="Giải thích">
                        <Icon n="info" className="ic sm" />
                        <span className="dlc-goiy-nd" role="tooltip">
                          Khi bật, hệ thống tải thu chi về dạng tổng hợp theo phương thức thanh toán, không tải từng phiếu chi tiết.
                        </span>
                      </span>
                    </span>
                    <div>Tắt thì tải từng phiếu thu, phiếu chi như trên FABi.</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={d.tongHop}
                    aria-label="Đồng bộ thu chi tổng hợp"
                    className={`dlc-sw${d.tongHop ? ' on' : ''}`}
                    onClick={() => sua({ tongHop: !d.tongHop })}
                  >
                    <span />
                  </button>
                </div>
              )}

              <div className="dlc-the-sw">
                <div className="dlc-the-sw-chu">
                  <b>{cur.ctTen}</b>
                  <div>{cur.ctMoTa}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={d.tinh}
                  aria-label={cur.ctTen}
                  className={`dlc-sw${d.tinh ? ' on' : ''}`}
                  onClick={() => sua({ tinh: !d.tinh })}
                >
                  <span />
                </button>
              </div>

              <div className="dlc-xem">
                <div className="dlc-xem-dau">Lần chạy đầu tiên · {xemDau}</div>
                <div className="dlc-xem-cau">{xemCau}</div>
                {d.lap && xemTiep && <div className="dlc-xem-tiep">Các lần tiếp: {xemTiep}</div>}
              </div>
            </div>

            <footer className="hdb-chan">
              <div className="hdb-chan-hang">
                <div />
                <div className="hdb-chan-phai">
                  <button type="button" className="btn" onClick={dongModal}>
                    Huỷ
                  </button>
                  <button type="button" className="btn pri" disabled={Boolean(loi)} onClick={luu}>
                    Lưu lịch
                  </button>
                </div>
              </div>
            </footer>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
