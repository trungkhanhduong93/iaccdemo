// Hộp lập biến động TSCĐ (đánh giá lại, điều chuyển, ngừng khấu hao, thanh lý) và huỷ biến động gần nhất (G7).
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import {
  doanSuDung,
  khauHaoThang,
  mucThang,
  soThangConLai,
  tinhTrang,
  type BienDong,
  type KyTs,
  type TaiSan,
} from '../../data/tai-san'
import type { Row } from '../types'
import { ONgay } from '../../ui/ChonNgay'
import { Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { money } from '../../ui/format'
import { ghiNhatKy, themPhieu, xoaPhieu } from '../../ui/generic/daXoa'
import {
  MAN_TS,
  dsBienDong,
  dsPhieuTs,
  kiemBienDong,
  kiemHuyBienDong,
  lanTinh,
  soPhieuKe,
  thangTinhMoiNhat,
  thieuThongTin,
} from './kho-ts'
import { tkCuaThe } from './loai-ts'

type KieuBd = 'dg' | 'dc' | 'ngung' | 'tl'

const TIEN_TO: Record<KieuBd, string> = {
  dg: 'DGL',
  dc: 'DCTS',
  ngung: 'NKH',
  tl: 'TLTS',
}

const TIEU_DE: Record<KieuBd, string> = {
  dg: 'Đánh giá lại',
  dc: 'Điều chuyển',
  ngung: 'Ngừng khấu hao',
  tl: 'Thanh lý',
}

const TEN_NV: Record<string, string> = {
  tang: 'Ghi tăng',
  dg: 'Đánh giá lại',
  dc: 'Điều chuyển',
  ngung: 'Ngừng khấu hao',
  lai: 'Khấu hao lại',
  tl: 'Thanh lý',
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const parseSo = (s: string) => Number(s.replace(/\D/g, '')) || 0
const tenCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id
const tenNganCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ngan ?? id

function parseNgay(s: string): { d: number; m: number; y: number } | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim())
  if (!m) return null
  const d = Number(m[1])
  const mo = Number(m[2])
  const y = Number(m[3])
  if (mo < 1 || mo > 12 || d < 1) return null
  const dt = new Date(y, mo - 1, d)
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null
  return { d, m: mo, y }
}

function chuanNgay(s: string): string | null {
  const p = parseNgay(s)
  return p ? `${pad2(p.d)}/${pad2(p.m)}/${p.y}` : null
}

function ngaySo(s: string): number {
  const p = parseNgay(s)
  return p ? p.y * 10000 + p.m * 100 + p.d : 0
}

function soThanhNgay(n: number): string {
  const y = Math.floor(n / 10000)
  const m = Math.floor((n % 10000) / 100)
  const d = n % 100
  return `${pad2(d)}/${pad2(m)}/${y}`
}

function ngayTruoc(s: string): string {
  const p = parseNgay(s)
  if (!p) return s
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d - 1))
  return `${pad2(dt.getUTCDate())}/${pad2(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`
}

function ngayCuoiThang(k: KyTs): string {
  const d = new Date(k.nam, k.thang, 0).getDate()
  return `${pad2(d)}/${pad2(k.thang)}/${k.nam}`
}

function ngayMacDinh(ts: TaiSan, bd: BienDong[], kieu: KieuBd): string {
  let maxSo = Math.max(ngaySo('07/10/2026'), ngaySo(ts.ngayKh))
  for (const b of bd) {
    if (b.ma === ts.ma) maxSo = Math.max(maxSo, ngaySo(b.ngay))
  }
  const minNgay = soThanhNgay(maxSo)
  let cur = minNgay

  for (let i = 0; i < 36; i++) {
    const p = parseNgay(cur)
    if (!p) break
    const chHien = tinhTrang(ts, bd, cur).ch
    const chMoi = kieu === 'dc' ? CUA_HANG.find(c => c.id !== chHien)?.id : undefined
    if (!kiemBienDong(ts.ma, cur, chMoi)) return cur

    const ky: KyTs = { thang: p.m, nam: p.y }
    if (!lanTinh(ky, chHien) && !(chMoi && lanTinh(ky, chMoi))) break
    const nextM = p.m === 12 ? 1 : p.m + 1
    const nextY = p.m === 12 ? p.y + 1 : p.y
    cur = `01/${pad2(nextM)}/${nextY}`
  }

  return minNgay
}

export function HopBienDong({
  kieu,
  ts,
  onDong,
}: {
  kieu: KieuBd
  ts: TaiSan
  onDong: () => void
}) {
  const { s, toast } = useSession()
  const bdAll = useMemo(() => dsBienDong(), [])
  const bdTs = useMemo(() => bdAll.filter(b => b.ma === ts.ma), [bdAll, ts.ma])

  const [ngay, setNgay] = useState(() => ngayMacDinh(ts, bdTs, kieu))
  const [lyDo, setLyDo] = useState('')
  const [loiLyDo, setLoiLyDo] = useState('')

  // Riêng đánh giá lại
  const [clText, setClText] = useState('')
  const [thText, setThText] = useState('')
  const [daSuaDg, setDaSuaDg] = useState(false)
  const [loiDg, setLoiDg] = useState('')

  // Riêng điều chuyển
  const [chMoi, setChMoi] = useState('')
  const [giao, setGiao] = useState('')
  const [nhan, setNhan] = useState('')

  // Riêng ngừng khấu hao
  const [ngayLai, setNgayLai] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong])

  const ngayChuan = useMemo(() => chuanNgay(ngay), [ngay])

  const chHien = useMemo(() => {
    const moc = ngayChuan ?? ts.ngayKh
    return tinhTrang(ts, bdTs, moc).ch
  }, [ts, bdTs, ngayChuan])

  const dsChDen = useMemo(() => CUA_HANG.filter(c => c.id !== chHien), [chHien])

  useEffect(() => {
    if (kieu !== 'dc') return
    if (!chMoi || chMoi === chHien || !dsChDen.some(c => c.id === chMoi)) {
      setChMoi(dsChDen[0]?.id ?? '')
    }
  }, [kieu, chHien, chMoi, dsChDen])

  const so = useMemo(() => {
    if (!ngayChuan) return ''
    return soPhieuKe(TIEN_TO[kieu], ngayChuan)
  }, [kieu, ngayChuan])

  const loiNgay = useMemo(() => {
    if (!ngayChuan) return 'Ngày không hợp lệ (DD/MM/YYYY).'
    if (ngaySo(ngayChuan) < ngaySo(ts.ngayKh)) {
      return `Ngày phiếu phải từ ngày tính KH ${ts.ngayKh}.`
    }
    return kiemBienDong(ts.ma, ngayChuan, kieu === 'dc' ? chMoi : undefined) ?? ''
  }, [ngayChuan, ts.ma, ts.ngayKh, kieu, chMoi])

  const loiNgayLai = useMemo(() => {
    if (kieu !== 'ngung' || !ngayLai.trim()) return ''
    const laiChuan = chuanNgay(ngayLai)
    if (!laiChuan) return 'Ngày không hợp lệ (DD/MM/YYYY).'
    if (ngayChuan && ngaySo(laiChuan) <= ngaySo(ngayChuan)) {
      return 'Ngày khấu hao lại phải sau ngày ngừng.'
    }
    return ''
  }, [kieu, ngayLai, ngayChuan])

  // Số "trước" của Đánh giá lại: tới hết ngày liền trước ngày phiếu
  const dgTruoc = useMemo(() => {
    const moc = ngayChuan ? ngayTruoc(ngayChuan) : ngayTruoc(ts.ngayKh)
    const tt = tinhTrang(ts, bdTs, moc)
    const th = soThangConLai(ts, bdTs, moc)
    const m = mucThang(ts, bdTs, moc).muc
    return {
      nguyenGia: tt.nguyenGia,
      haoMon: tt.haoMon,
      conLai: tt.conLai,
      soThang: th,
      muc: m,
    }
  }, [ts, bdTs, ngayChuan])

  useEffect(() => {
    if (kieu !== 'dg' || daSuaDg) return
    setClText(money(dgTruoc.conLai))
    setThText(String(dgTruoc.soThang || 1))
  }, [kieu, daSuaDg, dgTruoc.conLai, dgTruoc.soThang])

  const conLaiMoi = parseSo(clText)
  const soThangMoi = parseSo(thText)
  const ngSau = dgTruoc.haoMon + conLaiMoi
  const mucSau = soThangMoi > 0 ? Math.round(conLaiMoi / soThangMoi) : 0
  const chenh = conLaiMoi - dgTruoc.conLai

  // Chia khấu hao tháng khi điều chuyển
  const dcChiaKh = useMemo(() => {
    if (kieu !== 'dc' || !ngayChuan || !chMoi) return ''
    const p = parseNgay(ngayChuan)
    if (!p) return ''
    const ky: KyTs = { thang: p.m, nam: p.y }
    const bdGia: BienDong[] = [...bdTs, { kieu: 'dc', ma: ts.ma, so: so || 'TEMP', ngay: ngayChuan, chMoi }]
    const kh = khauHaoThang(ts, bdGia, ky)
    const noi = kh.theoCh.length
      ? kh.theoCh.map(x => `${tenNganCh(x.ch)} ${money(x.tien)}`).join(', ')
      : '0 đ'
    return `Khấu hao tháng ${pad2(p.m)}/${p.y}: ${noi}.`
  }, [kieu, ngayChuan, chMoi, bdTs, ts, so])

  // Số liệu thanh lý tới hết ngày thanh lý
  const tk = useMemo(() => tkCuaThe(ts, s.cheDo), [ts, s.cheDo])

  const tlSo = useMemo(() => {
    if (kieu !== 'tl') return { nguyenGia: 0, haoMon: 0, conLai: 0 }
    const moc = ngayChuan ?? ts.ngayKh
    const bdGia: BienDong[] = [...bdTs, { kieu: 'tl', ma: ts.ma, so: so || 'TEMP', ngay: moc }]
    const tt = tinhTrang(ts, bdGia, moc)
    return { nguyenGia: tt.nguyenGia, haoMon: tt.haoMon, conLai: tt.conLai }
  }, [kieu, ngayChuan, ts, bdTs, so])

  const butToanTl = useMemo(() => {
    if (kieu !== 'tl') return []
    const ds: { ben: 'Nợ' | 'Có'; tk: string; dienGiai: string; tien: number; tkNo?: string; tkCo?: string }[] = []
    if (tlSo.haoMon > 0 || tlSo.conLai === 0) {
      ds.push({
        ben: 'Nợ',
        tk: tk.hm,
        dienGiai: 'Xoá sổ phần đã hao mòn',
        tien: tlSo.haoMon,
        tkNo: tk.hm,
        tkCo: tk.ng,
      })
    }
    if (tlSo.conLai > 0) {
      ds.push({
        ben: 'Nợ',
        tk: '811',
        dienGiai: 'Ghi nhận giá trị còn lại vào chi phí khác',
        tien: tlSo.conLai,
        tkNo: '811',
        tkCo: tk.ng,
      })
    }
    return ds
  }, [kieu, tlSo, tk])

  const khoaLuu = Boolean(loiNgay || loiNgayLai || !ngayChuan || (kieu === 'dc' && !chMoi))

  const luu = () => {
    if (khoaLuu || !ngayChuan) return
    const lyDoTrim = lyDo.trim()

    if ((kieu === 'ngung' || kieu === 'tl') && !lyDoTrim) {
      setLoiLyDo('Nhập lý do.')
      return
    }
    setLoiLyDo('')

    if (kieu === 'dg') {
      if (soThangMoi <= 0) {
        setLoiDg('Số tháng còn lại phải lớn hơn 0.')
        return
      }
      setLoiDg('')
    }

    const soLuu = soPhieuKe(TIEN_TO[kieu], ngayChuan)
    const p = parseNgay(ngayChuan)!
    const chCuTen = tenCh(chHien)
    const id = `bd-${ts.ma}-${Date.now()}`
    const namSd = ts.ngayKh.split('/')[2] ?? ''

    let row: Row
    if (kieu === 'dg') {
      const lyDoLuu = lyDoTrim || 'Đánh giá lại TSCĐ'
      const bd: BienDong = { kieu: 'dg', ma: ts.ma, so: soLuu, ngay: ngayChuan, conLaiMoi, soThangMoi }
      row = {
        id,
        so: soLuu,
        ngay: ngayChuan,
        gio: '23:59',
        thang: p.m,
        doiTuong: '',
        maDt: '',
        cn: chCuTen,
        dienGiai: lyDoLuu,
        loai: 'dg',
        tien: conLaiMoi,
        thue: 0,
        tong: conLaiMoi,
        nguon: 'tay',
        tt: 'ghi',
        _bd: bd,
        _in: {
          ma: ts.ma,
          ten: ts.ten,
          soHieu: ts.soHieu ?? '',
          nuocSx: ts.nuocSx ?? '',
          namSx: ts.namSx ?? '',
          namSd,
          nguyenGia: ngSau,
          haoMon: dgTruoc.haoMon,
          conLai: conLaiMoi,
          chCu: chCuTen,
          lyDo: lyDoLuu,
        },
      }
    } else if (kieu === 'dc') {
      const truoc = tinhTrang(ts, bdTs, ngayTruoc(ngayChuan))
      const chMoiTen = tenCh(chMoi)
      const lyDoLuu = lyDoTrim || 'Điều chuyển TSCĐ'
      const bd: BienDong = { kieu: 'dc', ma: ts.ma, so: soLuu, ngay: ngayChuan, chMoi }
      row = {
        id,
        so: soLuu,
        ngay: ngayChuan,
        gio: '23:59',
        thang: p.m,
        doiTuong: '',
        maDt: '',
        cn: chCuTen,
        dienGiai: lyDoLuu,
        loai: 'dc',
        tien: truoc.nguyenGia,
        thue: 0,
        tong: truoc.nguyenGia,
        nguon: 'tay',
        tt: 'ghi',
        _bd: bd,
        _in: {
          ma: ts.ma,
          ten: ts.ten,
          soHieu: ts.soHieu ?? '',
          nuocSx: ts.nuocSx ?? '',
          namSx: ts.namSx ?? '',
          namSd,
          nguyenGia: truoc.nguyenGia,
          haoMon: truoc.haoMon,
          conLai: truoc.conLai,
          chCu: chCuTen,
          chMoi: chMoiTen,
          giao: giao.trim(),
          nhan: nhan.trim(),
          lyDo: lyDoLuu,
        },
      }
    } else if (kieu === 'ngung') {
      const truoc = tinhTrang(ts, bdTs, ngayTruoc(ngayChuan))
      const laiChuan = ngayLai.trim() ? chuanNgay(ngayLai) : null
      const bd: BienDong = {
        kieu: 'ngung',
        ma: ts.ma,
        so: soLuu,
        ngay: ngayChuan,
        ...(laiChuan ? { ngayLai: laiChuan } : {}),
      }
      row = {
        id,
        so: soLuu,
        ngay: ngayChuan,
        gio: '23:59',
        thang: p.m,
        doiTuong: '',
        maDt: '',
        cn: chCuTen,
        dienGiai: lyDoTrim,
        loai: 'ngung',
        tien: 0,
        thue: 0,
        tong: 0,
        nguon: 'tay',
        tt: 'ghi',
        _bd: bd,
        _in: {
          ma: ts.ma,
          ten: ts.ten,
          soHieu: ts.soHieu ?? '',
          nuocSx: ts.nuocSx ?? '',
          namSx: ts.namSx ?? '',
          namSd,
          nguyenGia: truoc.nguyenGia,
          haoMon: truoc.haoMon,
          conLai: truoc.conLai,
          chCu: chCuTen,
          lyDo: lyDoTrim,
        },
      }
    } else {
      const bd: BienDong = { kieu: 'tl', ma: ts.ma, so: soLuu, ngay: ngayChuan }
      const dong = butToanTl.map(d => ({
        ten: d.dienGiai,
        dienGiai: d.dienGiai,
        tkNo: d.tkNo ?? '',
        tkCo: d.tkCo ?? '',
        tien: d.tien,
      }))
      row = {
        id,
        so: soLuu,
        ngay: ngayChuan,
        gio: '23:59',
        thang: p.m,
        doiTuong: '',
        maDt: '',
        cn: chCuTen,
        dienGiai: lyDoTrim,
        loai: 'tl',
        tien: tlSo.nguyenGia,
        thue: 0,
        tong: tlSo.nguyenGia,
        nguon: 'tay',
        tt: 'ghi',
        _bd: bd,
        _dong: dong,
        _in: {
          ma: ts.ma,
          ten: ts.ten,
          soHieu: ts.soHieu ?? '',
          nuocSx: ts.nuocSx ?? '',
          namSx: ts.namSx ?? '',
          namSd,
          nguyenGia: tlSo.nguyenGia,
          haoMon: tlSo.haoMon,
          conLai: tlSo.conLai,
          chCu: chCuTen,
          lyDo: lyDoTrim,
        },
      }
    }

    themPhieu(MAN_TS, row, s.ten)
    const phieuTang = dsPhieuTs().find(r => r._ts?.ma === ts.ma)
    if (phieuTang) ghiNhatKy(MAN_TS, String(phieuTang.id), String(phieuTang.so), s.ten, `${TIEU_DE[kieu]}, phiếu ${soLuu}`)
    toast(`Đã lưu ${soLuu}.`)
    onDong()
  }

  const width = kieu === 'dc' ? 600 : kieu === 'ngung' ? 620 : 640
  const tieuDe = `${TIEU_DE[kieu]} ${ts.ma}`
  const nhanNutLuu = `Lưu ${TIEU_DE[kieu].toLowerCase()}`

  return createPortal(
    <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label={tieuDe}>
      <div className="ct-modal tscd-bd-modal" style={{ width }}>
        <div className="ct-modal-h">
          <h3>{tieuDe}</h3>
          <button type="button" className="icon-btn sm" title="Đóng (Esc)" aria-label="Đóng" onClick={onDong}>
            <Icon n="x" className="ic sm" />
          </button>
        </div>

        <div className="ct-modal-b">
          {kieu === 'ngung' ? (
            <>
              <div className="modal-grid-3" style={{ gridTemplateColumns: '150px 160px minmax(0, 1fr)' }}>
                <div className="f">
                  <label>Số phiếu</label>
                  <input className="inp" type="text" value={so} readOnly tabIndex={-1} />
                </div>
                <div className="f">
                  <label>Ngừng từ ngày <em>*</em></label>
                  <ONgay value={ngay} onChange={setNgay} ariaLabel="Ngừng từ ngày" />
                  {loiNgay && <div className="tscd-bd-loi">{loiNgay}</div>}
                </div>
                <div className="f">
                  <label>Khấu hao lại từ ngày</label>
                  <ONgay
                    value={ngayLai}
                    onChange={setNgayLai}
                    placeholder="Để trống nếu chưa mở lại"
                    ariaLabel="Khấu hao lại từ ngày"
                  />
                  {loiNgayLai && <div className="tscd-bd-loi">{loiNgayLai}</div>}
                </div>
              </div>
              <div className="f">
                <label>Lý do <em>*</em></label>
                <input
                  className="inp"
                  type="text"
                  value={lyDo}
                  onChange={e => { setLyDo(e.target.value); if (loiLyDo) setLoiLyDo('') }}
                />
                {loiLyDo && <div className="tscd-bd-loi">{loiLyDo}</div>}
              </div>
            </>
          ) : (
            <div className="modal-grid-2">
              <div className="f">
                <label>Số phiếu</label>
                <input className="inp" type="text" value={so} readOnly tabIndex={-1} />
              </div>
              <div className="f">
                <label>Ngày <em>*</em></label>
                <ONgay value={ngay} onChange={setNgay} ariaLabel="Ngày" />
                {loiNgay && <div className="tscd-bd-loi">{loiNgay}</div>}
              </div>

              {kieu === 'dc' && (
                <>
                  <div className="f">
                    <label>Từ</label>
                    <input className="inp" type="text" value={tenCh(chHien)} readOnly tabIndex={-1} />
                  </div>
                  <div className="f">
                    <label>Đến <em>*</em></label>
                    <Select
                      className="inp"
                      aria-label="Đến"
                      value={chMoi}
                      onChange={e => setChMoi(e.target.value)}
                      ds={dsChDen.map(c => ({ v: c.id, t: c.ten }))}
                    />
                  </div>
                  <div className="f">
                    <label>Người giao</label>
                    <input className="inp" type="text" value={giao} onChange={e => setGiao(e.target.value)} />
                  </div>
                  <div className="f">
                    <label>Người nhận</label>
                    <input className="inp" type="text" value={nhan} onChange={e => setNhan(e.target.value)} />
                  </div>
                </>
              )}

              <div className="f c2">
                <label>Lý do {kieu === 'tl' && <em>*</em>}</label>
                <input
                  className="inp"
                  type="text"
                  value={lyDo}
                  onChange={e => { setLyDo(e.target.value); if (loiLyDo) setLoiLyDo('') }}
                />
                {loiLyDo && <div className="tscd-bd-loi">{loiLyDo}</div>}
              </div>
            </div>
          )}

          {kieu === 'dg' && (
            <>
              <div className="tbl-wrap" style={{ borderRadius: 10 }}>
                <table className="tbl bang-sua">
                  <thead>
                    <tr>
                      <th>Chỉ tiêu</th>
                      <th className="num" style={{ width: 140 }}>Trước</th>
                      <th className="num" style={{ width: 170 }}>Sau</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Nguyên giá</td>
                      <td className="num">{money(dgTruoc.nguyenGia)}</td>
                      <td className="num">{money(ngSau)}</td>
                    </tr>
                    <tr>
                      <td>Hao mòn</td>
                      <td className="num">{money(dgTruoc.haoMon)}</td>
                      <td className="num">{money(dgTruoc.haoMon)}</td>
                    </tr>
                    <tr>
                      <td>Còn lại</td>
                      <td className="num">{money(dgTruoc.conLai)}</td>
                      <td className="num">
                        <input
                          className="inp sm num"
                          type="text"
                          aria-label="Còn lại mới"
                          value={clText}
                          onChange={e => { setDaSuaDg(true); setClText(e.target.value) }}
                          onBlur={() => setClText(money(conLaiMoi))}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>Số tháng còn lại</td>
                      <td className="num">{dgTruoc.soThang}</td>
                      <td className="num">
                        <input
                          className="inp sm num"
                          type="text"
                          aria-label="Số tháng mới"
                          value={thText}
                          onChange={e => { setDaSuaDg(true); setLoiDg(''); setThText(e.target.value) }}
                          onBlur={() => setThText(String(soThangMoi))}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>Mức tháng</td>
                      <td className="num">{money(dgTruoc.muc)}</td>
                      <td className="num">{money(mucSau)}</td>
                    </tr>
                    <tr>
                      <td>Chênh lệch</td>
                      <td className="num dim">—</td>
                      <td className={`num ${chenh > 0 ? 'dg-chenh-pos' : chenh < 0 ? 'dg-chenh-neg' : ''}`}>
                        {chenh > 0 ? `+${money(chenh)}` : chenh < 0 ? `-${money(Math.abs(chenh))}` : '0'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {loiDg && <div className="tscd-bd-loi">{loiDg}</div>}
              <div className="note">
                <svg className="ic sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 10v6M12 7h.01" /></svg>
                <span>Bút toán chênh lệch lập ở Chứng từ khác.</span>
              </div>
            </>
          )}

          {kieu === 'dc' && dcChiaKh && (
            <div className="note">
              <svg className="ic sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 10v6M12 7h.01" /></svg>
              <span>{dcChiaKh}</span>
            </div>
          )}

          {kieu === 'tl' && (
            <>
              <div className="tl-strip">
                <div className="tl-stat">
                  <small>Nguyên giá</small>
                  <b>{money(tlSo.nguyenGia)}</b>
                </div>
                <div className="tl-stat">
                  <small>Hao mòn</small>
                  <b>{money(tlSo.haoMon)}</b>
                </div>
                <div className="tl-stat">
                  <small>Còn lại</small>
                  <b>{money(tlSo.conLai)}</b>
                </div>
              </div>

              <div className="tbl-wrap" style={{ borderRadius: 10 }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th style={{ width: 64 }}>Bên</th>
                      <th style={{ width: 90 }}>Tài khoản</th>
                      <th>Diễn giải</th>
                      <th className="num" style={{ width: 145 }}>Số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {butToanTl.map((d, i) => (
                      <tr key={i}>
                        <td>{d.ben}</td>
                        <td className="code">{d.tk}</td>
                        <td>{d.dienGiai}</td>
                        <td className="num">{money(d.tien)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td>Có</td>
                      <td className="code">{tk.ng}</td>
                      <td>Ghi giảm nguyên giá TSCĐ</td>
                      <td className="num">{money(tlSo.nguyenGia)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="note">
                <svg className="ic sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 10v6M12 7h.01" /></svg>
                <span>Tiền bán tài sản lập ở Phiếu thu hoặc Hoá đơn bán hàng.</span>
              </div>
            </>
          )}
        </div>

        <div className="ct-modal-f">
          <button type="button" className="xp-btn-outline" onClick={onDong}>Huỷ</button>
          <button type="button" className="xp-btn-sua" disabled={khoaLuu} onClick={luu}>{nhanNutLuu}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function HopHuyBienDong({ ts, onDong }: { ts: TaiSan; onDong: () => void }) {
  const { s, toast } = useSession()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong])

  const info = useMemo(() => {
    const phieuTs = dsPhieuTs()
    const tangRow = phieuTs.find(r => r._ts?.ma === ts.ma)
    const soTang = String(tangRow?.so ?? '')
    const bdRows = phieuTs.filter((r): r is Row & { _bd: BienDong } => Boolean(r._bd && r._bd.ma === ts.ma))
    if (bdRows.length === 0) return null

    let rowCuoi = bdRows[0]
    let maxSo = ngaySo(rowCuoi._bd.ngay)
    for (const r of bdRows) {
      const n = ngaySo(r._bd.ngay)
      if (n > maxSo) {   // cùng ngày thì phiếu lập sau đứng trước, khớp kiemHuyBienDong
        maxSo = n
        rowCuoi = r
      }
    }

    const bdAll = bdRows.map(r => r._bd)
    const bdSau = bdAll.filter(b => b !== rowCuoi._bd)
    const doanTruoc = doanSuDung(ts, bdAll, soTang)
    const doanSau = doanSuDung(ts, bdSau, soTang)
    const segTruoc = doanTruoc[doanTruoc.length - 1]
    const segSau = doanSau[doanSau.length - 1]

    const moiNhat = thangTinhMoiNhat()
    const moc = moiNhat.nam > 0 ? ngayCuoiThang(moiNhat) : ts.ngayKh
    const conLaiSau = thieuThongTin(ts).length === 0
      ? tinhTrang(ts, bdSau, moc).conLai
      : Math.max(0, ts.nguyenGia - (ts.haoMonDau ?? 0))

    const conLaiTruoc = rowCuoi._bd.kieu === 'tl'
      ? 0
      : rowCuoi._bd.kieu === 'dg'
        ? rowCuoi._bd.conLaiMoi
        : conLaiSau

    const bd = rowCuoi._bd
    let moTa = `Sẽ huỷ phiếu ${bd.so}, ${TEN_NV[bd.kieu]} ngày ${bd.ngay}`
    if (bd.kieu === 'dc') {
      moTa += `, ${tenNganCh(segSau.ch)} sang ${tenNganCh(bd.chMoi)}.`
    } else {
      moTa += '.'
    }

    return {
      rowCuoi,
      bd,
      moTa,
      truoc: { ch: tenNganCh(segTruoc.ch), conLai: conLaiTruoc, muc: segTruoc.muc },
      sau: { ch: tenNganCh(segSau.ch), conLai: conLaiSau, muc: segSau.muc },
    }
  }, [ts])

  const loi = useMemo(() => kiemHuyBienDong(ts.ma), [ts.ma])
  const tieuDe = `Huỷ biến động gần nhất ${ts.ma}`

  if (!info) return null

  const huy = () => {
    if (loi) return
    xoaPhieu(MAN_TS, [{ id: String(info.rowCuoi.id), so: String(info.rowCuoi.so) }], s.ten)
    const phieuTang = dsPhieuTs().find(r => r._ts?.ma === ts.ma)
    if (phieuTang) ghiNhatKy(MAN_TS, String(phieuTang.id), String(phieuTang.so), s.ten, `Huỷ phiếu ${info.rowCuoi.so}`, true)
    toast(`Đã huỷ ${info.rowCuoi.so}.`)
    onDong()
  }

  return createPortal(
    <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label={tieuDe}>
      <div className="ct-modal tscd-bd-modal" style={{ width: 560 }}>
        <div className="ct-modal-h">
          <h3>{tieuDe}</h3>
          <button type="button" className="icon-btn sm" title="Đóng (Esc)" aria-label="Đóng" onClick={onDong}>
            <Icon n="x" className="ic sm" />
          </button>
        </div>

        <div className="ct-modal-b">
          <div className="note warn">
            <svg className="ic sm" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
            <span>{info.moTa}</span>
          </div>

          <div className="tbl-wrap" style={{ borderRadius: 10 }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Chỉ tiêu</th>
                  <th className="num" style={{ width: 170 }}>Trước khi huỷ</th>
                  <th className="num" style={{ width: 170 }}>Sau khi huỷ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Cửa hàng</td>
                  <td className="num">{info.truoc.ch}</td>
                  <td className="num">{info.sau.ch}</td>
                </tr>
                <tr>
                  <td>Giá trị còn lại</td>
                  <td className="num">{money(info.truoc.conLai)}</td>
                  <td className="num">{money(info.sau.conLai)}</td>
                </tr>
                <tr>
                  <td>Mức tháng</td>
                  <td className="num">{money(info.truoc.muc)}</td>
                  <td className="num">{money(info.sau.muc)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {loi && (
            <div className="note err">
              <svg className="ic sm" viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
              <span>{loi}</span>
            </div>
          )}
        </div>

        <div className="ct-modal-f">
          <button type="button" className="xp-btn-outline" onClick={onDong}>Đóng</button>
          <button type="button" className="xp-btn-sua tscd-huy-btn" disabled={Boolean(loi)} onClick={huy}>
            Huỷ biến động
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
