// Hộp Xem trước báo cáo với số liệu mẫu từ sổ cái giả (T1077).
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CheDo, ChiTieu, KhoaLoc, MauBaoCao } from '../../tong-hop/cong-thuc/kieu'
import { COT_LOC } from '../../tong-hop/cong-thuc/cot-loc'
import { dongHienBaoCao } from '../../tong-hop/cong-thuc/dong-hien'
import { cotHien } from '../../tong-hop/cong-thuc/cot'
import { tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'
import { CHE_DO, canCu } from '../../../app/che-do'
import { donViHienTai, useSession } from '../../../app/session'
import { ChonKhoangNgay, dmy, khoangThang, type KhoangNgay } from '../../../ui/ChonNgay'
import { IconFigmaDownload, IconFigmaPrinter } from '../../../ui/IconFigma'
import { locSo, money } from '../../../ui/format'
import { dsOKy } from '../../../ui/generic/ReportScreen'
import { taoTenFile, xuatFile, type NguonXuat } from '../../../ui/bao-cao/xuat'
import type { Col, Row } from '../../types'

export interface XemTruocBaoCaoProps {
  mau: MauBaoCao
  cheDo: CheDo
  onDong: () => void
}

function dinhDangKhoang(k: KhoangNgay): { nhanGiay: string; taiNgay: string; ngayLap: string } {
  const { tu, den } = k
  const nam = tu.getFullYear()
  const cungNam = nam === den.getFullYear()
  const cuoiThang = new Date(den.getFullYear(), den.getMonth() + 1, 0).getDate()
  const tronDauCuoi = cungNam && tu.getDate() === 1 && den.getDate() === cuoiThang
  let nhanGiay: string
  if (tronDauCuoi && tu.getMonth() === den.getMonth()) {
    nhanGiay = `Tháng ${tu.getMonth() + 1} năm ${nam}`
  } else if (tronDauCuoi && tu.getMonth() % 3 === 0 && den.getMonth() === tu.getMonth() + 2) {
    nhanGiay = `Quý ${tu.getMonth() / 3 + 1} năm ${nam}`
  } else if (tronDauCuoi && tu.getMonth() === 0 && den.getMonth() === 11) {
    nhanGiay = `Năm ${nam}`
  } else {
    nhanGiay = `Từ ngày ${dmy(tu)} đến ngày ${dmy(den)}`
  }
  const dd = String(den.getDate()).padStart(2, '0')
  const mm = String(den.getMonth() + 1).padStart(2, '0')
  return {
    nhanGiay,
    taiNgay: dmy(den),
    ngayLap: `${dd} tháng ${mm} năm ${den.getFullYear()}`,
  }
}

const TEN_COT_LOC = new Map<KhoaLoc, string>(COT_LOC.map(c => [c.k, c.ten]))

function fmtPhanTram(v: number): string {
  return `${(Math.round(v * 10) / 10).toLocaleString(locSo(), { maximumFractionDigits: 1 })}%`
}

function dinhDangO(v: number | null | undefined, dinhDang?: 'so' | 'phanTram'): string {
  if (typeof v !== 'number' || Number.isNaN(v)) return ''
  return dinhDang === 'phanTram' ? fmtPhanTram(v) : money(v)
}

export function XemTruocBaoCao({ mau, cheDo, onDong }: XemTruocBaoCaoProps) {
  const { s, toast } = useSession()
  const [khoang, setKhoang] = useState<KhoangNgay>(() => khoangThang(9, 2026))
  const [dangIn, setDangIn] = useState(false)
  const giayRef = useRef<HTMLDivElement>(null)

  const thongTinKy = useMemo(() => dinhDangKhoang(khoang), [khoang])
  const dsCot = useMemo(() => cotHien(mau.cot), [mau.cot])
  const kq = useMemo(() => tinhBaoCao(mau, khoang, cheDo), [mau, khoang, cheDo])
  const dongHien = useMemo(() => dongHienBaoCao(mau, kq), [mau, kq])

  const chuaTinhTheoDong = useMemo(() => {
    const map = new Map<string, Set<KhoaLoc>>()
    for (const item of kq.chuaTinh) {
      let set = map.get(item.dongId)
      if (!set) {
        set = new Set<KhoaLoc>()
        map.set(item.dongId, set)
      }
      for (const c of item.cot) set.add(c)
    }
    return map
  }, [kq.chuaTinh])

  const ghiChuChuaTinh = useMemo(() => {
    const out: { dong: ChiTieu; cotTen: string[] }[] = []
    const daGhi = new Set<string>()
    for (const { dong: d } of dongHien) {
      if (daGhi.has(d.id)) continue
      const set = chuaTinhTheoDong.get(d.id)
      if (!set || set.size === 0) continue
      daGhi.add(d.id)
      out.push({
        dong: d,
        cotTen: [...set].map(k => TEN_COT_LOC.get(k) ?? k),
      })
    }
    return out
  }, [dongHien, chuaTinhTheoDong])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.pop')) onDong()
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onDong])

  useEffect(() => {
    if (!dangIn) return
    document.getElementById('bc-in-kho')?.remove()
    const st = document.createElement('style')
    st.id = 'bc-in-kho'
    st.textContent = `@page { size: A4 ${dsCot.length >= 5 ? 'landscape' : 'portrait'}; margin: 12mm; }`
    document.head.appendChild(st)
    const xong = () => setDangIn(false)
    window.addEventListener('afterprint', xong)
    let r2 = 0
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => window.print())
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      window.removeEventListener('afterprint', xong)
      st.remove()
    }
  }, [dangIn, dsCot.length])

  const dv = donViHienTai(s)
  const cdDef = CHE_DO[cheDo]
  const dsKy = useMemo(() => dsOKy('bctc', cheDo, dv.nguoiDaiDien), [cheDo, dv.nguoiDaiDien])
  const kyChuoi = mau.ma.endsWith(':B01') ? `Tại ngày ${thongTinKy.taiNgay}` : thongTinKy.nhanGiay
  const cotDanhDauIdx = useMemo(() => {
    const idx = dsCot.findIndex(c => c.kieu === 'dong')
    return idx >= 0 ? idx : 0
  }, [dsCot])

  const xuatExcel = async () => {
    const cols: Col[] = [
      { k: 'ct', t: 'Chỉ tiêu' },
      { k: 'ma', t: 'Mã số', c: true, w: 70 },
      { k: 'tm', t: 'Thuyết minh', c: true, w: 80 },
      ...dsCot.map((c): Col => ({ k: c.id, t: c.ten, num: true })),
    ]
    const rows: Row[] = dongHien.map(h => {
      const d = h.dong
      const row: Row = {
        ct: h.ten,
        ma: h.ma,
        tm: '',
        _b: d.dam || d.kieu === 'tieuDe' || d.kieu === 'tong',
        _i: d.cap,
        _z: d.kieu !== 'tieuDe',
      }
      for (const c of dsCot) {
        const v = h.giaTri[c.id] ?? null
        row[c.id] = c.dinhDang === 'phanTram' && typeof v === 'number' ? fmtPhanTram(v) : v
      }
      return row
    })
    const nguon: NguonXuat = {
      ma: mau.kyHieu || mau.ma,
      tieuDe: mau.ten,
      phu: kyChuoi,
      kyHieu: mau.kyHieu,
      canCu: mau.kyHieu ? canCu(cdDef) : undefined,
      cheDo,
      dv: { ten: dv.ten, diaChi: dv.diaChi, mst: dv.mst },
      kho: dsCot.length >= 5 ? 'ngang' : 'doc',
      bang: [{ cols, rows, kyHieuCot: 'so' }],
      ky: dsKy,
      ngayLap: `Lập, ngày ${thongTinKy.ngayLap}`,
      layHtml: () => giayRef.current?.innerHTML ?? '',
    }
    toast('Đang tạo file Excel…')
    try {
      await xuatFile('xlsx', nguon)
      toast(`Đã xuất ${taoTenFile(nguon, 'xlsx')}`)
    } catch {
      toast('Không xuất được file Excel.', { loai: 'loi' })
    }
  }

  const noiDungGiay = (
    <>
      <div className="xtbc-gi-dau">
        <div>
          <b className="xtbc-dv-ten">{dv.ten}</b>
          <br />
          Địa chỉ: {dv.diaChi}
          {dv.mst ? (
            <>
              <br />
              Mã số thuế: {dv.mst}
            </>
          ) : null}
        </div>
        {mau.kyHieu && (
          <div className="xtbc-mauso">
            <b>Mẫu số {mau.kyHieu}</b>
            <br />
            <i>({canCu(cdDef)})</i>
          </div>
        )}
      </div>

      <div className="xtbc-tieu">{mau.ten}</div>
      <div className="xtbc-ky">{kyChuoi}</div>
      <div className="xtbc-dvt">Đơn vị tính: Đồng Việt Nam</div>

      <table className="xtbc-bang">
        <thead>
          <tr>
            <th className="xtbc-col-ct">CHỈ TIÊU</th>
            <th className="xtbc-col-ma">Mã số</th>
            <th className="xtbc-col-tm">Thuyết minh</th>
            {dsCot.map(c => (
              <th key={c.id}>{c.ten}</th>
            ))}
          </tr>
          <tr className="xtbc-so-cot">
            {Array.from({ length: 3 + dsCot.length }, (_, i) => (
              <th key={i + 1}>{i + 1}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dongHien.map(h => {
            const d = h.dong
            const laDam = Boolean(d.dam || d.kieu === 'tieuDe' || d.kieu === 'tong')
            const laCon = h.ten.startsWith('Trong đó:')
            const coChuaTinh = chuaTinhTheoDong.has(d.id)
            return (
              <tr key={h.key} className={`${laDam ? 'xtbc-dam' : ''} ${laCon ? 'xtbc-con' : ''}`.trim()}>
                <td
                  className="xtbc-ten"
                  style={d.cap > 0 ? { paddingLeft: 8 + d.cap * 18 } : undefined}
                >
                  {h.ten}
                </td>
                <td className="xtbc-c">{h.ma}</td>
                <td className="xtbc-tm" />
                {dsCot.map((c, idx) => {
                  const v = d.kieu === 'tieuDe' ? null : (h.giaTri[c.id] ?? null)
                  const chu = dinhDangO(v, c.dinhDang)
                  const hien = coChuaTinh && idx === cotDanhDauIdx ? (chu ? `${chu} *` : '*') : chu
                  return (
                    <td key={c.id} className="xtbc-so">
                      {hien}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>

      {ghiChuChuaTinh.length > 0 && (
        <div className="xtbc-chan">
          {ghiChuChuaTinh.map(({ dong, cotTen }) => (
            <div key={dong.id}>
              * Dòng {dong.ma || dong.ten}: thành phần dùng cột {cotTen.join(', ')} chưa có dữ liệu mẫu, chưa cộng.
            </div>
          ))}
        </div>
      )}

      <div
        className="xtbc-ky-ten"
        style={{ gridTemplateColumns: `repeat(${dsKy.length}, 1fr)` }}
      >
        <div className="xtbc-ngay" style={{ gridColumn: dsKy.length }}>
          Lập, ngày {thongTinKy.ngayLap}
        </div>
        {dsKy.map(o => (
          <div key={o.chucDanh}>
            <b>{o.chucDanh}</b>
            <i>{o.goiY}</i>
            <div className="xtbc-ky-trong" />
            <b>{o.hoTen}</b>
          </div>
        ))}
      </div>
    </>
  )

  return (
    <>
      <div
        className="xtbc-nen"
        role="dialog"
        aria-modal="true"
        aria-label="Xem trước báo cáo"
        onMouseDown={e => {
          if (e.target === e.currentTarget) onDong()
        }}
      >
        <div className="xtbc-hop">
          <div className="xtbc-dau">
            <h3>Xem trước báo cáo</h3>
            <span className="xtbc-mau">Số liệu mẫu</span>
            <span className="grow" />
            <label className="xtbc-ky-lbl">Thời gian</label>
            <ChonKhoangNgay value={khoang} onChange={setKhoang} align="end" />
            <button type="button" className="btn sm" onClick={() => setDangIn(true)}>
              <IconFigmaPrinter />
              In
            </button>
            <button type="button" className="btn sm" onClick={xuatExcel}>
              <IconFigmaDownload />
              Xuất Excel
            </button>
            <button type="button" className="btn sm" onClick={onDong}>
              Đóng
            </button>
          </div>

          <div ref={giayRef} className="xtbc-giay">
            {noiDungGiay}
          </div>
        </div>
      </div>

      {dangIn && createPortal(
        <div className="bc-in-goc xtbc-in">
          <div className="xtbc-giay">{noiDungGiay}</div>
        </div>,
        document.body,
      )}
    </>
  )
}
