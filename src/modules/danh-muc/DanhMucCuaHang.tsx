// Danh mục cửa hàng (T142): cửa hàng của đơn vị và cửa hàng thêm từ màn Gói thuê bao (QD155).
import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { Col, Row, ScreenProps } from '../types'
import { congTyCn, cuaHangMauHan, daRoiCty, donViHienTai, dsDonVi, goiGoc, ngayDauNam, useSession, type Session } from '../../app/session'
import { CUA_HANG, DON_VI, type KyKhoa } from '../../data/mock'
import { khoaSoDenPh } from '../../app/khoa-so'
import { DaiGiaHan, thueBaoDv } from '../../app/trai-nghiem'
import { hanCuaHang } from '../../app/thue-bao'
import { Icon } from '../../ui/Icon'
import { Note, PageHead } from '../../ui/Page'
import { Table } from '../../ui/Table'
import { CO_TRANG_DM, PhanTrang } from '../../ui/PhanTrang'
import { NutTuyChinhCot, useCotDs, BoLoc, useLocNhap, useCauHinhLoc, type OLocDef } from '../../ui/LocNangCao'
import { IconFigmaSearch } from '../../ui/IconFigma'
import { fold } from '../../ui/format'
import { thongTinCh } from '../onboarding/cua-hang-fabi'
import { Select } from '../../ui/Dropdown'
import { useDongEsc } from '../../ui/LocNangCao'
import { ThongBao } from '../../ui/ThongBao'
import { batDongBoThuChi, datDongBoThuChi, batDongBoTienBan, datDongBoTienBan, phieuThuChiFabi } from '../tien/dong-bo-fabi'
import { DI_DOI_CACH_NVL } from '../home/chi-phi-nvl'
import { ODinhMuc, dinhMucCh, datDinhMucCh } from './dinh-muc-cua-hang'

/** Cột luôn hiện, không ẩn được ở Tuỳ chỉnh cột (T148) */
const COT_CO_DINH = new Set(['ma', 'ten'])

export function DanhMucCuaHang({ sc, mod }: ScreenProps) {
  const { s, set, toast } = useSession()
  const [xem, setXem] = useState<Row | null>(null)   // hộp chi tiết cửa hàng (T285)
  const [doiCty, setDoiCty] = useState<{ cn: string; ten: string; cty: string } | null>(null)   // chọn lại công ty, chờ xác nhận (T711)
  const dv = donViHienTai(s)   // cửa hàng thuộc công ty của đơn vị đang mở (T285)
  const them = s.cnThem?.[s.donVi] ?? []
  // đơn vị mẫu có sẵn cửa hàng mẫu; đơn vị mới tạo từ FABi chỉ có cửa hàng đã lên sổ
  const coSan = DON_VI.some(d => d.id === s.donVi)
  // Gói Free: mỗi cửa hàng tự có một kho mặc định, lấy kho đầu tiên của cửa hàng trên iPOS Inventory (T143)
  const standard = s.goi === 'S' || s.goi === 'PL'   // gói Standard, Plus: dữ liệu mẫu một kho mỗi cửa hàng
  const khoCua = (id: string, ten: string) => CUA_HANG.find(c => c.id === id)?.kho ?? [`Kho ${ten.replace(/^Phố Mây /, '')}`]
  const kho = (id: string, ten: string) => standard ? khoCua(id, ten)[0] : khoCua(id, ten).join(', ')
  const rows: Row[] = useMemo(() => [
    ...(coSan ? CUA_HANG.map(c => ({ id: c.id, ma: c.id.toUpperCase(), posId: c.posId, ten: c.ten, diaChi: c.diaChi, kv: 'TP.HCM', kho: kho(c.id, c.ten), nguon: 'FABi' })) : []),
    ...cuaHangMauHan(s).map(c => ({ ...c, ma: c.id.toUpperCase(), kv: 'TP.HCM', kho: kho(c.id, c.ten), nguon: 'FABi' })),
    ...them.map((c, i) => ({ id: c.id, ma: c.id.toUpperCase(), posId: thongTinCh(c.id).posId || `2000${i + 1}`, ten: c.ten, diaChi: thongTinCh(c.id).diaChi, kv: c.khuVuc, kho: kho(c.id, c.ten), nguon: 'FABi', moi: !c.banDau })),
  ].filter(r => !daRoiCty(s, String(r.id))), [coSan, them, standard, s.cnCongTy, s.donVi, s.goi, s.traiNghiem, s.thueBao, s.cnBo])   // eslint-disable-line react-hooks/exhaustive-deps

  // Hạn dùng thuê bao từng cửa hàng, theo gói đang dùng thật, chỉ Plus, Pro (T1151)
  const goiThat = goiGoc(s)?.goi ?? s.goi
  const tb = thueBaoDv({ ...s, goi: goiThat }).tb
  const oHan = (r: Row) => {
    const h = hanCuaHang(tb, String(r.id))
    if (!h) return <span className="muted">–</span>
    return <span className="dmcn-han-o">{h.han}{h.nhan && <span className={`chip ${h.het ? 'err' : 'warn'}`}>{h.nhan}</span>}</span>
  }

  const colsGoc: Col[] = useMemo(() => [
    { k: 'ma', t: 'Mã', cls: 'code', w: 100 },
    { k: 'posId', t: 'POS ID', cls: 'code' },
    { k: 'ten', t: 'Tên cửa hàng', w: 220, r: r => <>
      <button type="button" className="ds-link-so" title="Xem chi tiết cửa hàng" onClick={e => { e.stopPropagation(); setXem(r) }}>{r.ten}</button>
      {r.moi && <span className="chip info" style={{ marginLeft: 8 }}>Mới lên sổ</span>}</> },
    { k: 'diaChi', t: 'Địa chỉ', w: 300 },
    ...(goiThat !== 'S' ? [{ k: 'han', t: 'Hạn dùng', w: 230, r: oHan }] : []),
    // Công ty của cửa hàng: tên, MST của đơn vị đang mở (T285), hoặc công ty chọn lại ở hộp chi tiết (T711)
    { k: 'cty', t: 'Công ty', w: 300, r: (r: Row) => {
      const c = congTyCn(s, String(r.id)); return <span className="dmcn-cty"><span>{c.ten}</span>{c.mst && <small>MST {c.mst}</small>}</span> } },
    { k: 'kv', t: 'Khu vực', cls: 'dim' },
    { k: 'kho', t: 'Kho', cls: 'dim', r: r => <>{r.kho}{standard && <span className="chip" style={{ marginLeft: 8 }}>Mặc định</span>}</> },
    { k: 'nguon', t: 'Nguồn', cls: 'dim' },
    // Cách tính chi phí NVL chung cả công ty, chọn ở Thông tin đơn vị, không còn theo cửa hàng (T767)
    // Định mức theo cửa hàng, nhập % ngay tại bảng (T938)
    // Chỉ gói Plus, Pro
    ...(s.goi !== 'S' ? [
      { k: 'dmNvl', t: 'Định mức chi phí NVL (%)', w: 190, r: (r: Row) => <ODinhMuc cn={String(r.id)} ten={String(r.ten)} k="nvl" /> },
      { k: 'dmHaoHut', t: 'Định mức hao hụt (%)', w: 170, r: (r: Row) => <ODinhMuc cn={String(r.id)} ten={String(r.ten)} k="haoHut" /> },
    ] : []),
    ...(s.goi !== 'S' ? [{ k: 'dongBoBan', t: 'Đồng bộ tiền bán hàng', w: 210, r: (r: Row) => <CongTacTienBan cn={String(r.id)} ten={String(r.ten)} /> }] : []),
    // Mọi gói: bật, tắt tự động đồng bộ phiếu thu, chi lập trên FABi theo cửa hàng, (T264)
    { k: 'dongBo', t: 'Đồng bộ thu chi FABi', w: 210, r: (r: Row) => {
      const bat = batDongBoThuChi(s, String(r.id))
      return (
        <span className="dmcn-db">
          <button type="button" role="switch" aria-checked={bat} aria-label={`Tự động đồng bộ thu chi FABi ${r.ten}`} className={`ds-ct${bat ? ' on' : ''}`}
            onClick={e => { e.stopPropagation(); set(datDongBoThuChi(s, String(r.id), !bat)); toast(`${bat ? 'Đã tắt' : 'Đã bật'} đồng bộ thu chi từ FABi cho ${r.ten}`) }}><i /></button>
          <small>{bat ? 'Tự động' : 'Không đồng bộ'}</small>
        </span>
      )
    } },
    { k: 'active', t: 'Trạng thái', w: 110, r: (r: Row) => <CongTacActive cn={String(r.id)} ten={String(r.ten)} /> },
  ], [standard, s, dv])   // eslint-disable-line react-hooks/exhaustive-deps
  // Phiếu thu, chi FABi của cửa hàng đang bật mà PTTT chưa gán quỹ: chờ, không vào sổ (T264)
  const cho = phieuThuChiFabi(s).cho

  const cot = useCotDs('/danh-muc/cua-hang', colsGoc, COT_CO_DINH)

  // Hàng lọc danh mục cửa hàng (T511): Tìm kiếm + ô dữ liệu lặp ít (Khu vực, Nguồn)
  const loc0 = useLocNhap(() => ({
    tim: '',
    kv: '',
    nguon: '',
  }))
  const { nhap, ap, dat } = loc0
  const apLoc = () => { loc0.loc(); setTrang(1) }

  const dsKv = useMemo(() => [...new Set(rows.map(r => String(r.kv ?? '')).filter(Boolean))].sort(), [rows])
  const dsNguon = useMemo(() => [...new Set(rows.map(r => String(r.nguon ?? '')).filter(Boolean))].sort(), [rows])

  const oLoc: OLocDef[] = useMemo(() => [
    {
      k: 'tim', ten: 'Tìm kiếm', coGiaTri: Boolean(nhap.tim.trim()),
      o: <input className="ds-o-inp" value={nhap.tim} placeholder="Tìm theo mã, tên, POS ID" onChange={e => dat('tim', e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') apLoc() }} />,
    },
    ...(dsKv.length > 0 ? [{
      k: 'kv', ten: 'Khu vực', coGiaTri: Boolean(nhap.kv),
      o: (
        <Select className="ds-o-sel" value={nhap.kv} aria-label="Khu vực" onChange={e => dat('kv', e.target.value)}>
          <option value="">Tất cả</option>
          {dsKv.map(v => <option key={v} value={v}>{v}</option>)}
        </Select>
      ),
    }] : []),
    ...(dsNguon.length > 0 ? [{
      k: 'nguon', ten: 'Nguồn', coGiaTri: Boolean(nhap.nguon),
      o: (
        <Select className="ds-o-sel" value={nhap.nguon} aria-label="Nguồn" onChange={e => dat('nguon', e.target.value)}>
          <option value="">Tất cả</option>
          {dsNguon.map(v => <option key={v} value={v}>{v}</option>)}
        </Select>
      ),
    }] : []),
  ], [nhap, dsKv, dsNguon, dat])

  const [cauHinhLoc, datCauHinhLoc] = useCauHinhLoc('/danh-muc/cua-hang', oLoc.map(o => o.k), ['tim', ...(dsKv.length > 0 ? ['kv'] : [])])

  const rowsLoc = useMemo(() => {
    return rows.filter(r => {
      if (ap.tim.trim() && !fold(`${r.ma} ${r.posId} ${r.ten} ${r.diaChi} ${r.kho} ${r.kv}`).includes(fold(ap.tim.trim()))) return false
      if (ap.kv && r.kv !== ap.kv) return false
      if (ap.nguon && r.nguon !== ap.nguon) return false
      return true
    })
  }, [rows, ap])

  // Phân trang như danh mục khác: mặc định 50 dòng/trang (T153)
  const [trang, setTrang] = useState(1)
  const [coTrang, setCoTrang] = useState(50)
  const trangHt = Math.min(trang, Math.max(1, Math.ceil(rowsLoc.length / coTrang)))
  const rowsTrang = rowsLoc.slice((trangHt - 1) * coTrang, trangHt * coTrang)

  return (
    <div className="page page-voucher page-dm dmcn-trang">
      <PageHead
        crumb={[mod.ten]}
        title={
          <BoLoc
            ds={oLoc}
            cauHinh={cauHinhLoc}
            datCauHinh={datCauHinhLoc}
            dangLoc={loc0.dangLoc}
            khacNhap={loc0.khacNhap}
            onLoc={apLoc}
            onXoaHet={loc0.xoaNhap}
            chiNutPheu
            ngoaiRieng={{
              tim: (
                <div key="tim" className="ds-tim-figma">
                  <IconFigmaSearch size={16} />
                  <input
                    value={nhap.tim}
                    placeholder="Tìm theo mã, tên, POS ID"
                    title="Tìm theo mã, tên, POS ID"
                    aria-label="Tìm kiếm"
                    onChange={e => dat('tim', e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') apLoc()
                    }}
                  />
                </div>
              ),
            }}
          />
        }
      >
        {/* Thêm cửa hàng ở màn Gói thuê bao, mọi gói (QD155) */}
        <NutTuyChinhCot cols={cot.colsDu} an={cot.an} coDinh={COT_CO_DINH} macDinh={cot.macDinh} dongBang={cot.dongBang}
          onLuu={cot.luu} onDoRongTuDong={cot.datDoRongTuDong} />
      </PageHead>
      <DaiGiaHan nhat />
      {/* Thông báo gọn: chữ ngắn, khoảng cách hẹp; chi tiết phiếu chờ để ở chữ rê chuột (T946) */}
      {(s.goi === 'S' || cho.length > 0) && <div className="dmcn-tb">
        {s.goi === 'S' && <Note kind="gon" icon="info">Gói Standard: mỗi cửa hàng có sẵn một kho mặc định. Cách tính chi phí NVL dùng chung cả công ty,
          đổi ở <Link to={DI_DOI_CACH_NVL}>Thông tin đơn vị</Link>.</Note>}
        {cho.length > 0 && <Note kind="warn gon" icon="alert"><span title={[...new Set(cho.map(x => `${x.pttt} · ${x.cn}`))].join('; ')}>{cho.length} phiếu thu, chi FABi
          đang chờ vì phương thức thanh toán chưa gán quỹ.</span> <Link to="/app/danh-muc/1-12">Gán ở Danh mục Quỹ tiền</Link></Note>}
      </div>}
      <section className="card dm-bang">
        <Table cols={cot.colsHien} doRong={cot.doRong} rows={rowsTrang} />
        <PhanTrang tong={rowsLoc.length} trang={trangHt} coTrang={coTrang} dsCoTrang={CO_TRANG_DM}
          onTrang={setTrang} onCoTrang={ct => { setCoTrang(ct); setTrang(1) }} />
      </section>
      {xem && <HopChiTietCn r={xem} hanO={goiThat !== 'S' ? oHan(xem) : undefined} onDong={() => setXem(null)} onDoiCty={(cn, ten, cty) => setDoiCty({ cn, ten, cty })} />}
      {doiCty && <HopDoiCty x={doiCty} onDong={() => setDoiCty(null)} onXong={() => { setDoiCty(null); setXem(null) }} />}
    </div>
  )
}

/** Công tắc Trạng thái của một cửa hàng, dùng ở bảng và hộp chi tiết (T1156) */
export function CongTacActive({ cn, ten }: { cn: string; ten: string }) {
  const { s, set, toast } = useSession()
  const bat = s.cnActive?.[s.donVi]?.[cn] ?? true
  return (
    <span className="dmcn-db">
      <button type="button" role="switch" aria-checked={bat} aria-label={`Trạng thái ${ten}`} title={bat ? 'Đang hoạt động' : 'Ngừng hoạt động'} className={`ds-ct${bat ? ' on' : ''}`}
        onClick={e => { e.stopPropagation(); set({ cnActive: { ...s.cnActive, [s.donVi]: { ...s.cnActive?.[s.donVi], [cn]: !bat } } }); toast(`${bat ? 'Đã chuyển sang ngừng hoạt động' : 'Đã bật hoạt động'}: ${ten}`) }}><i /></button>
    </span>
  )
}

/** Công tắc Đồng bộ tiền bán hàng của một cửa hàng, dùng ở bảng và hộp chi tiết (T1152) */
export function CongTacTienBan({ cn, ten }: { cn: string; ten: string }) {
  const { s, set, toast } = useSession()
  const bat = batDongBoTienBan(s, cn)
  return (
    <span className="dmcn-db">
      <button type="button" role="switch" aria-checked={bat} aria-label={`Đồng bộ tiền bán hàng ${ten}`} className={`ds-ct${bat ? ' on' : ''}`}
        onClick={e => { e.stopPropagation(); set(datDongBoTienBan(s, cn, !bat)); toast(`${bat ? 'Đã tắt' : 'Đã bật'} đồng bộ tiền bán hàng của ${ten}`) }}><i /></button>
      <small>{bat ? 'Tự động' : 'Không đồng bộ'}</small>
    </span>
  )
}

/** Cửa hàng mẫu đã khoá sổ kỳ nào từ ngày bắt đầu năm tài chính thì chưa xoá, chuyển được (T946).
 *  Cửa hàng mới lên sổ chưa có kỳ khoá */
const khoaSoCn = (s: Session, cn: string): KyKhoa | null => {
  if (!CUA_HANG.some(c => c.id === cn)) return null
  const k = khoaSoDenPh(cn)
  const [, m, y] = ngayDauNam(s).split('/').map(Number)
  return k.nam * 100 + k.thang >= y * 100 + m ? k : null
}

/** Hỏi xác nhận xoá cửa hàng khỏi công ty (cty rỗng) hoặc chuyển sang công ty khác (T946).
 *  Cả hai luôn xoá mọi chứng từ đã phát sinh của cửa hàng ở công ty cũ, không có ô tích chọn (bản mẫu chỉ báo, chưa xoá thật). */
function HopDoiCty({ x, onDong, onXong }: { x: { cn: string; ten: string; cty: string }; onDong: () => void; onXong: () => void }) {
  const { s, set, toast } = useSession()
  const cu = congTyCn(s, x.cn)
  const moi = x.cty ? dsDonVi(s).find(d => d.id === x.cty) : undefined
  const xoa = !x.cty
  const khoa = khoaSoCn(s, x.cn)
  if (khoa) return (
    <ThongBao loai="chan" nhan={xoa ? 'Không xoá được' : 'Không chuyển được'}
      tieuDe="Cửa hàng đã khoá sổ"
      moTa={<><b>{x.ten}</b> đã khoá sổ đến tháng {khoa.thang}/{khoa.nam} nên không {xoa ? 'xoá khỏi công ty' : 'chuyển công ty'} được.</>}
      onDong={onDong} />
  )
  const xacNhan = () => {
    set({ cnCongTy: { ...s.cnCongTy, [s.donVi]: { ...s.cnCongTy?.[s.donVi], [x.cn]: x.cty } } })
    onXong()
    toast((xoa ? `Đã xoá ${x.ten} khỏi ${cu.ten}.` : `Đã chuyển ${x.ten} sang ${moi?.ten}.`) + ` Đã xoá chứng từ của cửa hàng ở ${cu.ten}.`)
  }
  return (
    <ThongBao loai={xoa ? 'xoa' : 'canhBao'} nhan={xoa ? 'Xoá khỏi công ty' : 'Chuyển công ty'}
      tieuDe={xoa ? 'Xoá cửa hàng khỏi công ty?' : 'Chuyển sang công ty khác?'}
      moTa={xoa ? <>Cửa hàng <b>{x.ten}</b> sẽ không còn thuộc <b>{cu.ten}</b>.</> : <>Cửa hàng <b>{x.ten}</b></>}
      duKien={xoa ? undefined : [{ nhan: 'Từ', gt: cu.ten }, { nhan: 'Sang', gt: moi?.ten ?? '' }]}
      onDong={onDong}
      nut={{ ten: xoa ? 'Xoá cửa hàng và dữ liệu' : 'Chuyển và xoá dữ liệu', onClick: xacNhan }}>
      <ul className="dmcn-hq">
        <li className="dmcn-hq-do">Mọi chứng từ đã phát sinh của {x.ten} ở {cu.ten} sẽ bị xoá vĩnh viễn, không khôi phục được.</li>
        {xoa ? <>
          <li>Từ nay không nhập thêm phát sinh cho cửa hàng này được nữa.</li>
          <li>Thu chi FABi của cửa hàng ngừng đồng bộ.</li>
        </> : <>
          <li>Phát sinh mới của cửa hàng ghi vào {moi?.ten}.</li>
          <li>Thu chi FABi đồng bộ về công ty mới từ lúc chuyển.</li>
        </>}
      </ul>
    </ThongBao>
  )
}

/** Hộp chi tiết một cửa hàng, gồm công ty (tên, MST) của đơn vị đang mở (T285).
 *  Đồng bộ thu chi FABi sửa ngay trong hộp như cột của bảng (T321).
 *  Công ty chọn lại được; chọn công ty khác thì hỏi xác nhận vì số liệu cả cửa hàng chuyển theo (T711) */
function HopChiTietCn({ r, hanO, onDong, onDoiCty }: { r: Row; hanO?: React.ReactNode; onDong: () => void; onDoiCty: (cn: string, ten: string, cty: string) => void }) {
  const { s, set, toast } = useSession()
  useDongEsc(onDong)
  const id = String(r.id)
  const dv = congTyCn(s, id)
  const ctyGoc = dv.id
  // Công ty chọn nháp trong hộp: undefined là chưa đổi, '' là bỏ trống (T946)
  const [ctyNhap, setCtyNhap] = useState<string | undefined>(undefined)
  const ctyHien = ctyNhap ?? ctyGoc
  const doiCtyNhap = ctyHien !== ctyGoc
  const bat = batDongBoThuChi(s, id)
  // Định mức nhập nháp trong hộp, bấm Lưu mới ghi (T938)
  const [dm, setDm] = useState({ nvl: String(dinhMucCh(s, id, 'nvl') ?? ''), haoHut: String(dinhMucCh(s, id, 'haoHut') ?? '') })
  const coDm = s.goi !== 'S'   // định mức chỉ có ở gói Plus, Pro
  const doiDm = coDm && (dm.nvl !== String(dinhMucCh(s, id, 'nvl') ?? '') || dm.haoHut !== String(dinhMucCh(s, id, 'haoHut') ?? ''))
  // Lưu: ghi định mức; công ty đổi thì hỏi xác nhận, xong thì đóng hộp vì cửa hàng rời danh mục (T946)
  const luu = () => {
    let vua: Partial<Session> = {}
    if (doiDm) {
      const so = (t: string) => { const x = t.trim().replace(',', '.'); return x === '' ? undefined : Number(x) }
      const a = so(dm.nvl), b = so(dm.haoHut)
      const sai = (v: number | undefined) => v !== undefined && (!Number.isFinite(v) || v < 0 || v > 100)
      if (sai(a) || sai(b)) { toast('Định mức phải từ 0 đến 100%'); return }
      const p1 = datDinhMucCh(s, id, 'nvl', a)
      vua = { ...p1, ...datDinhMucCh({ ...s, ...p1 }, id, 'haoHut', b) }
    }
    if (doiDm) { set(vua); toast(`Đã lưu định mức của ${r.ten}`) }
    if (doiCtyNhap) { onDoiCty(id, String(r.ten), ctyHien); return }
    onDong()
  }
  const dong: [string, React.ReactNode][] = [
    ['Mã', <span className="code">{r.ma}</span>],
    ['POS ID', <span className="code">{r.posId}</span>],
    ['Tên cửa hàng', r.ten],
    ['Địa chỉ', r.diaChi || '—'],
    ...(hanO ? [['Hạn dùng', hanO] as [string, React.ReactNode]] : []),
    // Nút X bỏ trống công ty, chọn công ty khác là chuyển. Chỉ là nháp, bấm Lưu mới hỏi xác nhận ở HopDoiCty (T946).
    ['Công ty', (
      <span className="dmcn-cty-o">
        <Select className="inp dmcn-nvl" value={ctyHien} aria-label={`Công ty của ${r.ten}`}
          ds={[...(ctyHien === '' ? [{ v: '', t: '— Chưa thuộc công ty nào —' }] : []), ...dsDonVi(s).map(d => ({ v: d.id, t: d.ten }))]}
          onChange={e => { if (e.target.value) setCtyNhap(e.target.value) }} />
        {ctyHien !== '' && <button type="button" className="dmcn-cty-x" title="Bỏ trống công ty (xoá cửa hàng khỏi công ty)" aria-label={`Bỏ trống công ty của ${r.ten}`}
          onClick={() => setCtyNhap('')}><Icon n="x" className="ic sm" /></button>}
      </span>
    )],
    ['Mã số thuế', dv.mst ? <span className="code">{dv.mst}</span> : '—'],
    ['Khu vực', r.kv],
    ['Kho', r.kho],
    ['Nguồn', r.nguon],
    ...(coDm ? [
      ['Định mức chi phí NVL', <span className="dmcn-dm"><input className="inp" inputMode="decimal" placeholder="Chưa đặt" aria-label="Định mức chi phí NVL (%)"
        value={dm.nvl} onChange={e => setDm(x => ({ ...x, nvl: e.target.value }))} /><small>%</small></span>],
      ['Định mức hao hụt', <span className="dmcn-dm"><input className="inp" inputMode="decimal" placeholder="Chưa đặt" aria-label="Định mức hao hụt (%)"
        value={dm.haoHut} onChange={e => setDm(x => ({ ...x, haoHut: e.target.value }))} /><small>%</small></span>],
    ] as [string, React.ReactNode][] : []),
    ...(coDm ? [['Đồng bộ tiền bán hàng', <CongTacTienBan cn={id} ten={String(r.ten)} />] as [string, React.ReactNode]] : []),
    ['Đồng bộ thu chi FABi', (
      <span className="dmcn-db">
        <button type="button" role="switch" aria-checked={bat} aria-label={`Tự động đồng bộ thu chi FABi ${r.ten}`} className={`ds-ct${bat ? ' on' : ''}`}
          onClick={() => { set(datDongBoThuChi(s, id, !bat)); toast(`${bat ? 'Đã tắt' : 'Đã bật'} đồng bộ thu chi từ FABi cho ${r.ten}`) }}><i /></button>
        <small>{bat ? 'Tự động' : 'Không đồng bộ'}</small>
      </span>
    )],
    ['Trạng thái', <CongTacActive cn={id} ten={String(r.ten)} />],
  ]
  return createPortal(
    <div className="overlay ds-hop-nen" onMouseDown={e => { if (e.target === e.currentTarget) onDong() }}>
      <div className="ds-hop dmcn-hop-ct" role="dialog" aria-modal="true" aria-label={`Chi tiết ${r.ten}`}>
        <div className="ds-hop-dau"><b>Chi tiết cửa hàng</b><span className="grow" />
          <button type="button" className="btn ghost sm" title="Đóng" onClick={onDong}><Icon n="x" className="ic sm" /></button></div>
        <dl className="dmcn-ct">
          {dong.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="ds-chan"><button type="button" className="btn" onClick={onDong}>{doiDm || doiCtyNhap ? 'Huỷ' : 'Đóng'}</button>
          <button type="button" className="btn pri" disabled={!doiDm && !doiCtyNhap} onClick={luu}>Lưu</button></div>
      </div>
    </div>,
    document.body,
  )
}
