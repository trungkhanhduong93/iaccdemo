// Màn xem báo cáo tài chính theo mẫu Công thức báo cáo (TT99, TT133) (T1100).
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Col, ModuleDef, Row, ScreenDef } from '../types'
import { tenMan } from '../../app/registry'
import { cuaHangHienTai, donViHienTai, useSession } from '../../app/session'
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
const kyTenGiay = (ky: string) => `Tháng ${Number(ky) || 9} năm 2026`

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
  // Bảng cân đối số phát sinh xem dạng lưới như sổ, không kèm đầu mẫu in; lọc theo cửa hàng, tài khoản (T1125)
  const luoi = sc.code === '10.2.1'
  const { loc } = useTrangThaiLoc(useLocation().pathname)
  const cn = cuaHangHienTai(s)
  const tenCh = !luoi ? [] : cn ? [cn.ten] : chonCuaHang(loc)
  const kq = useMemo(() => (mau ? theoCuaHang(tenCh, () => tinhBaoCao(mau, kyTinh, s.cheDo)) : null), [mau, kyTinh, s.cheDo, tenCh.join()])

  const cols: Col[] = useMemo(() => {
    const ten: Col = {
      k: 'ct',
      t: luoi ? 'Tên tài khoản' : 'Chỉ tiêu',
      r: (x: Row) => (x._cap ? <span style={{ paddingLeft: Number(x._cap) * 14 }}>{x.ct}</span> : x.ct),
    }
    const ma: Col = { k: 'ma', t: luoi ? 'Số tài khoản' : 'Mã số', c: !luoi, w: luoi ? 100 : 70 }
    return [
    ...(luoi ? [ma, ten] : [ten, ma]),
    ...dsCot.map((c): Col => ({
      k: c.id,
      ...(luoi ? tieuDeHaiCap(c.ten) : { t: c.ten }),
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
  }, [dsCot, luoi])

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
        _t: luoi && d.kieu === 'tong' ? 1 : undefined,
        ...(luoi && d.kieu === 'tong' ? { ma: '' } : {}),
        tkLoc: luoi && h.ma ? `${h.ma} - ${h.ten}` : undefined,
        _tk: luoi && d.kieu !== 'tong' && h.ma ? h.ma : undefined,
      }
      for (const c of dsCot) {
        row[c.id] = d.kieu === 'nhapTay' ? null : (h.giaTri[c.id] ?? null)
      }
      return row
    })
    return luoi ? theoCuaHang(tenCh, () => themTkChiTiet(ds, dsCot.map(c => c.id), Number(ky) || 9, s.cheDo)) : ds
  }, [mau, kq, dsCot, luoi])

  if (!mau) {
    return (
      <div className="page">
        <div className="card">
          <Empty title="Báo cáo chưa có mẫu" sub="Mẫu theo thông tư đang chờ cập nhật." />
        </div>
      </div>
    )
  }

  const dv = donViHienTai(s)
  const tenHienThi = tenBC(sc.code, s.cheDo, s) ?? tenMan(sc)

  return (
    <>
      <div className={luoi ? 'page page-report' : 'page t1059-xem g2-xem'}>
        <section className="report">
          <ReportToolbar ky={ky} setKy={setKy} />
          {rows.length === 0 ? (
            <div className="card">
              <Empty title="Báo cáo chưa có dòng chỉ tiêu" sub="Bổ sung chỉ tiêu trong trình sửa công thức để xem số liệu." />
            </div>
          ) : luoi ? (
            <ReportPaper title={tenHienThi} sub={kyTen(ky)} theoCn>
              <RptTable cols={cols} rows={rows} />
            </ReportPaper>
          ) : (
            <div className="g2-giay">
              <div className="g2-giay-dau">
                <div className="paper-h">
                  <div className="paper-dv-trai">
                    <div className="paper-ten-dv">{dv.ten}</div>
                    <div className="paper-dc-mst">{dv.diaChi}{dv.mst ? ` — MST: ${dv.mst}` : ''}</div>
                    <div className="paper-dv-cs">{cn ? `Cửa hàng: ${cn.ten}` : 'Tất cả cửa hàng'}</div>
                  </div>
                </div>
                <div className="paper-tieu-de-khoi">
                  <h2 className="paper-tieu-de">{tenHienThi}</h2>
                  <div className="paper-dong-ky">{kyTenGiay(ky)}</div>
                </div>
                <div className="paper-dvt paper-dvt-bang">Đơn vị tính: đồng</div>
              </div>
              <ReportPaper title={tenHienThi} sub={kyTen(ky)}>
                <RptTable cols={cols} rows={rows} />
              </ReportPaper>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
