// Báo cáo xuất nhập tồn: đầu kỳ, nhập, xuất, cuối kỳ theo số lượng và giá trị. Bấm mã hàng mở thẻ kho cùng hàng, kho, kỳ (T157, T412, T998)
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Col, Row, ScreenProps } from '../types'
import { apDung, moDuoc, tenMan, timMan } from '../../app/registry'
import { cuaHangHienTai, useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { PageHead } from '../../ui/Page'
import { ReportPaper, ReportToolbar, RptTable } from '../../ui/generic/ReportScreen'
import { xnt } from './data'
import { cotNhaHang, dongNhaHang, type NguonXnt } from './xnt-nha-hang'
import type { Goi } from '../../app/plan'
import { datLocDaXem, useTrangThaiLoc } from '../../ui/bao-cao/tuyChinhBC'
import { KHOA_LOC_NGUON, docLocNguon, ganLocNguon, nhomCuaMa } from '../bao-cao/loc-nguon'

/** layNguon: có thì là Xuất nhập tồn nhà hàng 5.2.17, tách cột nhập, xuất theo loại phiếu của gói đang dùng (T1196) */
export function XuatNhapTon({ sc, mod, layNguon }: ScreenProps & { layNguon?: (goi: Goi) => NguonXnt }) {
  const [ky, setKy] = useState('9')
  const { s } = useSession()
  const cn = cuaHangHienTai(s)
  // Gói Free mỗi cửa hàng một kho: lọc Kho đi theo cửa hàng đang chọn như các báo cáo khác (T412)
  const dsKhoCuaHang = useMemo(() => cn ? cn.kho : CUA_HANG.flatMap(c => c.kho), [cn])

  // Hàng hoá, nhóm hàng hoá, kho chọn ở bộ lọc (T207, T412)
  const path = useLocation().pathname
  const tt = useTrangThaiLoc(path)
  const daLoc = tt.loc
  const f = useMemo(() => docLocNguon(daLoc), [daLoc])

  // Báo cáo Nhập xuất tồn luôn tính theo đúng một kho (T998)
  const khoXem = (f.kho[0] && dsKhoCuaHang.includes(f.kho[0])) ? f.kho[0] : (dsKhoCuaHang[0] ?? '')

  // Đồng bộ kho đang xem vào store lọc để ô Kho trên thanh lọc hiện đúng kho đang xem (T998)
  useEffect(() => {
    if (!khoXem) return
    if (f.kho.length !== 1 || f.kho[0] !== khoXem) {
      datLocDaXem(path, { ...daLoc, [KHOA_LOC_NGUON.kho]: [khoXem] }, tt.daXem.ky || ky)
    }
  }, [khoXem, f.kho, path, daLoc, tt.daXem.ky, ky])

  const rows = useMemo(() => {
    const raw = xnt(Number(ky), khoXem ? [khoXem] : dsKhoCuaHang, dsKhoCuaHang).filter(x =>
      (f.hang.length === 0 || f.hang.includes(x.ten)) &&
      (f.nhom.length === 0 || f.nhom.includes(nhomCuaMa(x.ma)))
    )
    return ganLocNguon(raw, daLoc)
  }, [ky, f, daLoc, khoXem, dsKhoCuaHang])

  const sum = (k: string) => rows.reduce((a, x) => a + (x as Record<string, any>)[k], 0)

  // Mã hàng thành liên kết khi gói, thông tư đang dùng mở được thẻ kho
  const the = timMan('bao-cao', '5-2-1').sc
  const coThe = Boolean(the && moDuoc(the, s.goi) && apDung(the, s.cheDo, s))

  // Bấm mã hoặc tên hàng mở thẻ kho của hàng đó cùng kỳ và kho đang lọc (T211, T412, T998)
  const moThe = (ma: string, chu: string) => coThe
    ? <Link className="nxt-link-hang ds-link-so" style={{ fontSize: 'inherit' }} title="Xem thẻ kho" to={`/app/bao-cao/5-2-1?ma=${ma}&kho=${encodeURIComponent(khoXem)}&ky=${ky}&tu=xnt`}>{chu}</Link>
    : chu

  const isStandard = s.goi === 'S'

  const cols: Col[] = [
    { k: 'ma', t: 'Mã', cls: 'code', w: 90, r: x => x._t ? '' : moThe(String(x.ma), String(x.ma)) },
    { k: 'ten', t: 'Tên nguyên vật liệu, hàng hoá', r: x => x._t ? String(x.ten) : moThe(String(x.ma), String(x.ten)) },
    { k: 'dvt', t: 'ĐVT', c: true, w: 60 },
    { k: 'sl0', t: isStandard ? 'Đầu kỳ' : 'SL', num: true, ...(isStandard ? {} : { nhom: 'Đầu kỳ' }) },
    ...(isStandard ? [] : [{ k: 'gt0', t: 'Giá trị', num: true, nhom: 'Đầu kỳ' } as Col]),
    { k: 'sln', t: isStandard ? 'Nhập trong kỳ' : 'SL', num: true, ...(isStandard ? {} : { nhom: 'Nhập trong kỳ' }) },
    ...(isStandard ? [] : [{ k: 'gtn', t: 'Giá trị', num: true, nhom: 'Nhập trong kỳ' } as Col]),
    { k: 'slx', t: isStandard ? 'Xuất trong kỳ' : 'SL', num: true, ...(isStandard ? {} : { nhom: 'Xuất trong kỳ' }) },
    ...(isStandard ? [] : [{ k: 'gtx', t: 'Giá trị', num: true, nhom: 'Xuất trong kỳ' } as Col]),
    { k: 'sl1', t: isStandard ? 'Cuối kỳ' : 'SL', num: true, ...(isStandard ? {} : { nhom: 'Cuối kỳ' }) },
    ...(isStandard ? [] : [{ k: 'gt1', t: 'Giá trị', num: true, nhom: 'Cuối kỳ' } as Col]),
  ]

  // Xuất nhập tồn nhà hàng (T1196): hàng sơ chế, bán thành phẩm (_sx) chưa có thẻ kho nên không gắn liên kết
  const nguon = useMemo(() => layNguon?.(s.goi), [layNguon, s.goi])
  const rowsNh = useMemo(() => nguon ? ganLocNguon(dongNhaHang(nguon, Number(ky), khoXem, daLoc), daLoc) : [], [nguon, ky, khoXem, daLoc])
  const colsNh = nguon && cotNhaHang(nguon, rowsNh, s.goi).map(c => c.k === 'ma' || c.k === 'ten' ? { ...c, r: (x: Row) => x._t || x._sx ? x[c.k] : moThe(String(x.ma), String(x[c.k])) } : c)

  return (
    <div className="page">
      <PageHead crumb={[mod.ten, sc.nhom ?? '']} title={tenMan(sc)} code={sc.code} meta={<span className="chip">iPOS Accounting tự tính từ phiếu kho đồng bộ</span>} />
      <section className="report">
        <ReportToolbar ky={ky} setKy={setKy} />
        <ReportPaper title={nguon ? 'Báo cáo xuất nhập tồn nhà hàng' : 'Báo cáo xuất nhập tồn'} sub={`${khoXem} · Tháng ${ky}/2026`}>
          {/* Bảng dữ liệu RptTable (tiêu đề 2 tầng theo nhom) để màn chính hiện dạng bảng như các báo cáo khác, không phải tờ in (T308) */}
          <RptTable cols={colsNh ?? cols} rows={nguon ? rowsNh : [...rows as Row[], {
            ten: 'Tổng cộng',
            sl0: sum('sl0'),
            sln: sum('sln'),
            slx: sum('slx'),
            sl1: sum('sl1'),
            ...(isStandard ? {} : {
              gt0: sum('gt0'),
              gtn: sum('gtn'),
              gtx: sum('gtx'),
              gt1: sum('gt1'),
            }),
            _t: 1,
          }]} />
        </ReportPaper>
      </section>
    </div>
  )
}
