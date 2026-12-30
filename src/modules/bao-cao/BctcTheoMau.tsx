// Màn xem báo cáo tài chính theo mẫu Công thức báo cáo (TT99, TT133) (T1100).
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Col, ModuleDef, Row, ScreenDef } from '../types'
import { tenMan } from '../../app/registry'
import { daKhoaSoPh } from '../../app/khoa-so'
import { cuaHangHienTai, useSession } from '../../app/session'
import { DaiCanhBao } from '../../ui/DaiCanhBao'
import { OSoGo } from '../../ui/OSoGo'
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
import { O_GO_B01, docSoGo, ganOGoB01, kyGo, luuSoGo, soDuOGo } from '../tong-hop/cong-thuc/o-go-b01'
import { doiUngBiDon, tinhBaoCao } from '../tong-hop/cong-thuc/tinh'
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

/** Bốn ô gõ phần ngắn hạn, dài hạn của B01 TT99 (T1200, QD163) */
function OGoB01({ donVi, tenCh, ky, doi }: { donVi: string; tenCh: string[]; ky: KyTinh; doi: () => void }) {
  const du = soDuOGo(tenCh, ky)
  const go = docSoGo(donVi, tenCh, kyGo(ky.den))
  const ngay = `01/${ky.den.getMonth() + 1}/${ky.den.getFullYear()}`
  const khoa = (tenCh.length ? tenCh : [undefined]).some(c => daKhoaSoPh(ngay, c, ['th']))
  const vuot = O_GO_B01.filter(o => (go[o.k] ?? 0) > du[o.k])
  return (
    <>
      <div className="b01-go">
        {O_GO_B01.map(o => (
          <label key={o.k}>
            <span>{o.ten}</span>
            <OSoGo val={go[o.k] ?? 0} hien={money} thapPhan={false} max={Math.max(du[o.k], go[o.k] ?? 0)} disabled={khoa || (!du[o.k] && !go[o.k])}
              onChange={v => { luuSoGo(donVi, tenCh, kyGo(ky.den), o.k, v); doi() }} />
            <small>Số dư {o.tk}: {money(du[o.k])}</small>
          </label>
        ))}
        {khoa && <small>Kỳ này đã khoá sổ, không sửa được.</small>}
      </div>
      {vuot.length > 0 && (
        <DaiCanhBao cb={{ so: vuot.length, noiDung: <>Số đã gõ lớn hơn số dư, báo cáo đang lấy bằng số dư: {vuot.map(o => `${o.tk} gõ ${money(go[o.k])}, dư ${money(du[o.k])}`).join('; ')}.</> }} />
      )}
    </>
  )
}

/** Màn xem BCTC tính số từ mẫu Công thức báo cáo đã gộp bản ghi đè của đơn vị. */
export function BctcTheoMau({ sc }: { sc: ScreenDef; mod: ModuleDef }) {
  const { s } = useSession()
  const [ky, setKy] = useState('9')

  const khoa = khoaMauBctc(sc.code, s.cheDo)
  const [lanGo, setLanGo] = useState(0)   // tăng mỗi lần gõ số ở B01 để tính lại
  const mauGop = useMemo(() => (khoa ? gopMau(MAU_GOC[khoa], docBanGhiDe(s.donVi, khoa)) : null), [khoa, s.donVi])
  const kyTinh: KyTinh = useMemo(() => khoangThang(Number(ky) || 9, 2026), [ky])
  const dsCot = useMemo(() => (mauGop ? cotHien(mauGop.cot) : []), [mauGop])
  // Mọi báo cáo xem dạng lưới như sổ, đầu mẫu in chỉ có ở Xem trước khi in; lọc theo cửa hàng (T1125)
  // Riêng bảng cân đối (10.2.1) theo tài khoản: cột số tài khoản, dòng chi tiết, ô lọc Tài khoản
  const canDoi = sc.code === '10.2.1'
  const { loc } = useTrangThaiLoc(useLocation().pathname)
  const cn = cuaHangHienTai(s)
  const tenCh = cn ? [cn.ten] : chonCuaHang(loc)
  const mau = useMemo(() => (mauGop ? ganOGoB01(mauGop, s.donVi, tenCh, kyTinh) : null), [mauGop, s.donVi, tenCh.join(), kyTinh, lanGo])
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

  const biDon = useMemo(() => (mau ? theoCuaHang(tenCh, () => doiUngBiDon(mau, kyTinh, s.cheDo)) : []), [mau, kyTinh, s.cheDo, tenCh.join()])
  // 341 dư Nợ là trả vượt hoặc hạch toán nhầm: vẫn lên phải thu khác, nhưng phải báo
  const vayDuNo = mau?.ma.endsWith(':B01')
    ? Object.values(kq?.dienGiai[s.cheDo === 'TT99' ? '135' : '134']?.C01 ?? []).reduce((a, x) => (x.tk.startsWith('341') ? a + x.giaTri : a), 0) : 0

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
          {khoa === 'TT99:B01' && <OGoB01 donVi={s.donVi} tenCh={tenCh} ky={kyTinh} doi={() => setLanGo(x => x + 1)} />}
          {vayDuNo > 0 && (
            <DaiCanhBao cb={{ so: 1, noiDung: <>Tài khoản 341 đang dư Nợ {money(vayDuNo)}, ghi vào phải thu khác. Kiểm tra lại phiếu trả nợ vay.</> }} />
          )}
          {biDon.length > 0 && (
            <DaiCanhBao cb={{ so: biDon.length, noiDung: <>Tài khoản chưa có dòng riêng, đang gộp vào thu khác, chi khác: {biDon.map(x => `${x.tk} vào mã ${x.ma} ${money(x.tien)}`).join('; ')}.</> }} />
          )}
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
