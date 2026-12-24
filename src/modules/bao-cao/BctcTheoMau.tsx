// Màn xem báo cáo tài chính theo mẫu Công thức báo cáo (TT99, TT133) (T1100).
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Col, ModuleDef, Row, ScreenDef } from '../types'
import { tenMan } from '../../app/registry'
import { cuaHangHienTai, useSession } from '../../app/session'
import { Empty } from '../../ui/Page'
import { locSo, money } from '../../ui/format'
import { khoangThang } from '../../ui/ChonNgay'
import { KY_CHON, ReportPaper, ReportToolbar, RptTable } from '../../ui/generic/ReportScreen'
import { useTrangThaiLoc } from '../../ui/bao-cao/tuyChinhBC'
import { theoCuaHang } from '../tong-hop/so-cai'
import { cotHien } from '../tong-hop/cong-thuc/cot'
import { dongHienBaoCao } from '../tong-hop/cong-thuc/dong-hien'
import type { CheDo, KyTinh, MaMau } from '../tong-hop/cong-thuc/kieu'
import { docBanGhiDe, gopMau } from '../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../tong-hop/cong-thuc/mau-goc'
import { tinhBaoCao } from '../tong-hop/cong-thuc/tinh'
import { chonCuaHang, tenBC } from './danh-sach'
import { themTkChiTiet } from './tai-khoan-chi-tiet'

const MAP_BCTC: Record<string, string> = {
  '10.2.1': 'F01',
  '10.2.2': 'B01',
  '10.2.3': 'B02',
  '10.2.4': 'B03',
  '10.2.5': 'B09',
  '10.2.6': 'B03GT',
}

/** Trả mã mẫu BCTC trong MAU_GOC theo mã màn hình và chế độ TT99/TT133. */
export function khoaMauBctc(code: string | undefined, cheDo: CheDo): MaMau | undefined {
  if (!code || (cheDo !== 'TT99' && cheDo !== 'TT133')) return undefined
  const ma = MAP_BCTC[code]
  if (!ma) return undefined
  const khoa: MaMau = `${cheDo}:${ma}`
  return Object.prototype.hasOwnProperty.call(MAU_GOC, khoa) ? khoa : undefined
}

const kyTen = (ky: string) => KY_CHON.find(x => x[0] === ky)?.[1].replace(' (đến 07/10)', '') ?? `Tháng ${ky}/2026`

const fmtPhanTram = (v: number) => `${(Math.round(v * 10) / 10).toLocaleString(locSo(), { maximumFractionDigits: 1 })}%`

/** Tiêu đề 2 cấp của bảng cân đối số phát sinh: "Số dư đầu kỳ Nợ" thành nhóm "Dư đầu kỳ", cột "Nợ". Tên cột tự đặt khác thì giữ nguyên */
function tieuDeHaiCap(ten: string): { t: string; nhom?: string } {
  const m = ten.match(/^(.+) (Nợ|Có)$/)
  return m ? { t: m[2], nhom: m[1].replace(/^Số dư/, 'Dư') } : { t: ten }
}

/** Màn xem BCTC tính số từ mẫu Công thức báo cáo đã gộp bản ghi đè của đơn vị. */
export function BctcTheoMau({ sc }: { sc: ScreenDef; mod: ModuleDef }) {
  const { s } = useSession()
  const [ky, setKy] = useState('9')

  const khoa = khoaMauBctc(sc.code, s.cheDo)
  const mau = useMemo(() => (khoa ? gopMau(MAU_GOC[khoa], docBanGhiDe(s.donVi, khoa)) : null), [khoa, s.donVi])
  const kyTinh: KyTinh = useMemo(() => khoangThang(Number(ky) || 9, 2026), [ky])
  const dsCot = useMemo(() => (mau ? cotHien(mau.cot) : []), [mau])
  // Mọi báo cáo xem dạng lưới như sổ, đầu mẫu in chỉ có ở Xem trước khi in; lọc theo cửa hàng (T1125)
  // Riêng bảng cân đối (10.2.1) theo tài khoản: cột số tài khoản, dòng chi tiết, ô lọc Tài khoản
  const canDoi = sc.code === '10.2.1'
  const { loc } = useTrangThaiLoc(useLocation().pathname)
  const cn = cuaHangHienTai(s)
  const tenCh = cn ? [cn.ten] : chonCuaHang(loc)
  const kq = useMemo(() => (mau ? theoCuaHang(tenCh, () => tinhBaoCao(mau, kyTinh, s.cheDo)) : null), [mau, kyTinh, s.cheDo, tenCh.join()])

  const cols: Col[] = useMemo(() => {
    const ten: Col = {
      k: 'ct',
      t: canDoi ? 'Tên tài khoản' : 'Chỉ tiêu',
      r: (x: Row) => (x._cap ? <span style={{ paddingLeft: Number(x._cap) * 14 }}>{x.ct}</span> : x.ct),
    }
    const ma: Col = { k: 'ma', t: canDoi ? 'Số tài khoản' : 'Mã số', c: !canDoi, w: canDoi ? 100 : 70 }
    return [
    ...(canDoi ? [ma, ten] : [ten, ma]),
    ...dsCot.map((c): Col => ({
      k: c.id,
      ...(canDoi ? tieuDeHaiCap(c.ten) : { t: c.ten }),
      num: true,
      r: c.dinhDang === 'phanTram'
        ? (row: Row) => {
            const v = row[c.id]
            return typeof v === 'number' && Number.isFinite(v) ? fmtPhanTram(v) : ''
          }
        : (row: Row) => {
            const v = row[c.id]
            return typeof v === 'number' && Number.isFinite(v) ? money(v) : ''
          },
    })),
    ]
  }, [dsCot, canDoi])

  const rows: Row[] = useMemo(() => {
    if (!mau || !kq) return []
    const ds = dongHienBaoCao(mau, kq).map(h => {
      const d = h.dong
      const row: Row = {
        ct: h.ten,
        ma: h.ma,
        _b: d.dam || d.kieu === 'tieuDe' || d.kieu === 'tong',
        _cap: d.cap,
        _z: d.kieu !== 'tieuDe',
        // Dòng tổng cộng lại theo tài khoản đang lọc
        _t: canDoi && d.kieu === 'tong' ? 1 : undefined,
        ...(canDoi && d.kieu === 'tong' ? { ma: '' } : {}),
        tkLoc: canDoi && h.ma ? `${h.ma} - ${h.ten}` : undefined,
        _tk: canDoi && d.kieu !== 'tong' && h.ma ? h.ma : undefined,
      }
      for (const c of dsCot) {
        row[c.id] = d.kieu === 'nhapTay' ? null : (h.giaTri[c.id] ?? null)
      }
      return row
    })
    return canDoi ? theoCuaHang(tenCh, () => themTkChiTiet(ds, dsCot.map(c => c.id), Number(ky) || 9, s.cheDo)) : ds
  }, [mau, kq, dsCot, canDoi])

  if (!mau) {
    return (
      <div className="page">
        <div className="card">
          <Empty title="Báo cáo chưa có mẫu" sub="Mẫu theo thông tư đang chờ cập nhật." />
        </div>
      </div>
    )
  }

  const tenHienThi = tenBC(sc.code, s.cheDo, s) ?? tenMan(sc)

  return (
    <>
      <div className="page page-report bc-tc">
        <section className="report">
          <ReportToolbar ky={ky} setKy={setKy} />
          {rows.length === 0 ? (
            <div className="card">
              <Empty title="Báo cáo chưa có dòng chỉ tiêu" sub="Bổ sung chỉ tiêu trong trình sửa công thức để xem số liệu." />
            </div>
          ) : (
            <ReportPaper title={tenHienThi} sub={kyTen(ky)} theoCn motTrang={!canDoi}>
              <RptTable cols={cols} rows={rows} />
            </ReportPaper>
          )}
        </section>
      </div>
    </>
  )
}
