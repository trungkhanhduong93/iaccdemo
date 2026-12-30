// Màn danh mục chung: bảng có tìm kiếm, lọc nhóm, ngăn kéo thêm và sửa (T70)
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Col, KetQuaNut, Row, ScreenProps } from '../../modules/types'
import { tenMan } from '../../app/registry'
import { cuaHangHienTai, dsKyNam, kyMacDinh, ngayDauNam, truocDauNam, useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { Icon } from '../Icon'
import { CanhBaoGon, DaiCanhBao, NutCachLam } from '../DaiCanhBao'
import { Table } from '../Table'
import { ChamTrangThai } from '../ChamTrangThai'
import { CO_TRANG_DM, PhanTrang } from '../PhanTrang'
import { fold, money, nhapSoQT, soQT, locSo } from '../format'
import { xongViecHuongDan } from '../../modules/home/HuongDan'
import { Dropdown, MenuItem, Popover, Select } from '../Dropdown'
import { LocO } from '../ThanhLoc'
import { TRUONG_DM, hopPp, type CauHinhDM, type HoiThem, type KhoiDM, type TruongDM, type KieuTruong } from '../../modules/danh-muc/truong-dm'
import { heThongTk, locTkChiTiet, loiTkTongHop } from '../../modules/danh-muc/he-thong-tk'
import { FormToanMan } from '../FormToanMan'
import { ThongBao } from '../ThongBao'
import { O_DOI_THEO_NHOM, phatSinhTkDoi } from '../../modules/danh-muc/tk-phat-sinh'
import { ThanhDongBo } from '../ThanhDongBo'
import { HopKetQuaDongBo, type KetQuaHop } from '../HopKetQuaDongBo'
import { LichSu } from './ChungTuForm'
import { HopCotPhieu } from './BangSua'
import { NutPhimTat, phimDong } from '../BangPhimTat'
import { ChipTrangThai, NutTuyChinhCot, ONhanVien, useCotDs, BoLoc, useLocNhap, useCauHinhLoc, type Chip, type OLocDef } from '../LocNangCao'
import { NutExcel, NutThemMoiSplit } from '../CongCuDs'
import { IconFigmaSearch } from '../IconFigma'
import { sinhCotBoSung } from './TuyChonCotDM'
import { ChonKhoangNgay, ONgay, docNgay } from '../ChonNgay'
import { ChonCoTim, ChonNhieu as ChonNhieuIf } from '../../modules/danh-muc/QuyDoiDvt'
import { ChonHaiCot } from '../ChonHaiCot'
import { useLaMobile } from '../mobile/useLaMobile'

/** Mã mở form thêm hàng loạt trên đường dẫn: ?moi=hang-loat */
const HANG_LOAT = 'hang-loat'
const BO_SUNG = 'bo-sung'

/** Cột luôn hiện, không ẩn được ở Tuỳ chỉnh cột (T148) */
const COT_CO_DINH = new Set(['_stt', 'ma', 'ten', 'so'])
import { TEN_DVT } from '../../modules/danh-muc/data'
import { GoiYLapPhieu } from './GoiYLapPhieu'
import { traCuuMstDm, locMst, locCccd } from '../../modules/danh-muc/tra-mst'
import { HOM_NAY } from '../../data/mock'
import { dmy } from '../format'
import { addCatalogRow, suaCatalogRow, useAddedCatalogRows, sinhMaKeTiep, apGhiDe, useCatalogVersion, useDanhDauNhap, ghiDeCatalogRow } from './danhMucStore'
import { theoNhom } from './theoNhom'
import { ghiNhatKy, suaPhieu, useDaXoa, xoaPhieu } from './daXoa'
import { HopNhapExcel } from './HopNhapExcel'
import { CAT_KEYS_NHAP_EXCEL, taiDuLieuDm } from './mauNhapDm'


const laHang = (slug?: string, code?: string) => code === '1.2' || slug === 'hang-hoa' || slug === '1-2' || slug === '1.2'

/** Ngày đơn "dd/mm/yyyy" nằm trong khoảng lọc "tu|den" (để trống một đầu là không giới hạn đầu đó) */
function trongKhoangLoc(oDong: unknown, loc: string): boolean {
  const d = docNgay(String(oDong ?? '').split(' ')[0])
  if (isNaN(d.getTime())) return false
  const [tu, den] = loc.split('|').map(x => docNgay(x ?? ''))
  return (isNaN(tu?.getTime()) || d >= tu) && (isNaN(den?.getTime()) || d <= den)
}
/** Dòng có khoảng ngày "dd/mm/yyyy - dd/mm/yyyy" giao khoảng lọc "tu|den" (để trống một đầu là không giới hạn đầu đó, T812) */
function giaoKhoangLoc(oDong: unknown, loc: string): boolean {
  const m = String(oDong ?? '').match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*-\s*(\d{1,2}\/\d{1,2}\/\d{4})/)
  if (!m) return false
  const [tu, den] = loc.split('|').map(x => docNgay(x ?? ''))
  const a = docNgay(m[1]), b = docNgay(m[2])
  return (isNaN(den?.getTime()) || a <= den) && (isNaN(tu?.getTime()) || b >= tu)
}
export function CatalogScreen({ sc }: ScreenProps) {
  const { s, set, toast } = useSession()
  const catKey = sc.code ?? sc.slug ?? ''
  const addedRows = useAddedCatalogRows(catKey)
  const ver = useCatalogVersion()
  const danhDau = useDanhDauNhap(catKey)
  const [moNhapExcel, setMoNhapExcel] = useState(false)
  const cfg = sc.catalog ?? { cols: [{ k: 'ma', t: 'Mã', cls: 'code' }, { k: 'ten', t: 'Tên' }], rows: () => [] }
  const dsct = cfg.dsChungTu
  // Kỳ số liệu (yyyymm): màn có kySoLieu tính số liệu tới hết kỳ đang chọn
  const [ky, setKy] = useState(() => kyMacDinh(s))
  // Cảnh báo trên bảng theo kỳ số liệu, vd khoản chờ phân bổ chưa tạo thẻ (T287); màn đổi thì CatalogScreen vẽ lại từ đầu nên gọi hook có điều kiện vẫn đúng thứ tự
  const canhBao = cfg.useCanhBao?.(ky) ?? null
  const cols0 = useMemo(() => typeof cfg.cols === 'function' ? cfg.cols(s.goi, s.cheDo, s) : cfg.cols, [sc, s.goi, s.cheDo, s.ppGtgt, s.ppTndn])
  // Ghi đè trạng thái bật/tắt theo dòng khi người dùng bấm chấm tròn (T181)
  const [ttGhiDe, setTtGhiDe] = useState<Record<string, number>>({})
  // Dòng xoá qua Tiện ích ở form toàn màn (T297): ẩn trong phiên, theo số chứng từ (vd số thẻ) hoặc khoá dòng
  const [daXoaDm, setDaXoaDm] = useState<Set<string>>(new Set())
  const xoaTheoPhieu = useDaXoa(`dm/${sc.slug}`)   // dòng xoá theo chứng từ gốc, vd thẻ chi phí khi xoá phiếu chi (T436)
  useEffect(() => {
    setTtGhiDe({})
  }, [sc, s.cheDo])
  const khoaDong = useCallback((r: Row) => String(r._k ?? r.ma ?? r.so ?? r.username ?? r.id ?? (cols0[0]?.k ? r[cols0[0].k] : undefined) ?? r.ten ?? ''), [cols0])
  const doiTrangThai = useCallback((r: Row) => {
    const k = khoaDong(r)
    if (!k) return
    const ttMoi = r._tt === 0 ? 1 : 0
    setTtGhiDe(prev => ({ ...prev, [k]: ttMoi }))
  }, [khoaDong])

  const hauXuLy = cfg.useHauXuLy?.(ky, s.goi)   // T438
  const [hoiNut, setHoiNut] = useState<{ n: NonNullable<typeof cfg.nutKichHoat>[number]; cau: string; k: number } | null>(null)   // hỏi lại nút phụ, vd Xoá phân bổ
  // Nút phụ chạy theo kỳ đang chọn ở ô Kỳ số liệu, kể cả khi chưa bấm Lọc: áp luôn bộ lọc, lấy dòng của kỳ đó (T438)
  // Nút phụ bị chặn (KetQuaNut): hộp báo, nút Xem về kỳ cần xem và gắn chấm than ở số thẻ còn tồn (T969)
  const [chanNut, setChanNut] = useState<KetQuaNut | null>(null)
  const [chamThan, setChamThan] = useState<Set<string>>(new Set())
  const [chuThichCham, setChuThichCham] = useState('')   // chữ rê chuột của chấm than, mỗi lý do chặn một chữ
  const [tieuDiem, setTieuDiem] = useState<string | null>(null)   // số thẻ cần nhảy tới: đổi trang, cuộn vào giữa, nháy dòng
  const chayNut = (kq: string | KetQuaNut) => { if (typeof kq === 'string') { setChamThan(new Set()); toast(kq) } else setChanNut(kq) }
  // Mọi dòng của kỳ k: dòng mẫu rồi dòng thêm trong phiên. Dòng tách hàng (moRong) qua cùng bước lọc gói, tính lại theo gói như dòng mẫu (T1195)
  const layDong = (k: number): Row[] => {
    const qua = (ds: Row[]) => ds.filter(r => !cfg.locGoi || cfg.locGoi(s.goi, r)).map(r => cfg.phien ? cfg.phien.gan(r, s) : r).map(r => hauXuLy ? hauXuLy(r) : r)
    return [...apGhiDe(catKey, qua(cfg.rows(s.cheDo, k))), ...(cfg.moRong ? qua(addedRows.flatMap(r => cfg.moRong!(r, k))) : addedRows)]
  }
  const bamNutPhu = (n: NonNullable<typeof cfg.nutKichHoat>[number]) => {
    const k = nhapLoc.ky
    if (k !== ky) apLoc()
    const ds = layDong(k)
    const h = n.hoi?.(ds, k)
    if (h) setHoiNut({ n, cau: h, k }); else chayNut(n.lam(ds, k))
  }
  const allGoc = useMemo(() => layDong(ky), [sc, s.cheDo, ky, s.goi, cfg.phien ? s : null, addedRows, hauXuLy, ver, catKey])
  const all = useMemo((): Row[] => {
    return allGoc.map((r, i) => {
      const k = String(r.ma ?? r.so ?? r.username ?? r.id ?? (cols0[0]?.k ? r[cols0[0].k] : undefined) ?? r.ten ?? `_r_${i}`)
      const _k = r._k ?? k
      const tt = ttGhiDe[_k] !== undefined ? ttGhiDe[_k] : r._tt
      return { ...(s.goi === 'S' && laHang(sc.slug, sc.code) ? theoNhom(r) : r), _k, _tt: tt }
    })
  }, [allGoc, ttGhiDe, cols0, s.goi, sc, ver])
  // Form thêm đánh số theo mọi thẻ đã có, kể cả thẻ gói đang dùng ẩn và thẻ ghi tăng sau kỳ đang xem, để không trùng số (T1195)
  const allForm = useMemo(() => cfg.moRong ? [...cfg.rows(s.cheDo, 999912), ...addedRows] : all, [all, addedRows, cfg, s.cheDo])
  const choThem = !cfg.khongThem?.includes(s.goi)
  const [q, setQ] = useState('')
  const [nhom, setNhom] = useState('')
  // danh sách kiểu chứng từ: giá trị đang gõ trên thanh lọc, bấm Lọc mới áp (T361)
  const [nhapLoc, setNhapLoc] = useState(() => ({ ky, q: '', nhom: '', ngay: {} as Record<string, string>, chon: {} as Record<string, string> }))
  const [chonAp, setChonAp] = useState<Record<string, string>>({})   // lọc chọn một giá trị đã áp (cfg.locChonDs)
  const [ngayAp, setNgayAp] = useState<Record<string, string>>({})   // lọc theo trường ngày đã áp (cfg.locNgayDs)
  const khacNhap = nhapLoc.ky !== ky || nhapLoc.q !== q || nhapLoc.nhom !== nhom || JSON.stringify(nhapLoc.ngay) !== JSON.stringify(ngayAp) || JSON.stringify(nhapLoc.chon) !== JSON.stringify(chonAp)
  const apLoc = () => { setKy(nhapLoc.ky); setQ(nhapLoc.q); setNhom(nhapLoc.nhom); setNgayAp(nhapLoc.ngay); setChonAp(nhapLoc.chon) }
  const [edit, setEdit] = useState<Row | null>(null)

  // Danh sách, cột và bảng ghi nhớ lại: mở panel hay gõ trong panel không vẽ lại cả bảng danh sách phía sau (T81)
  const nhoms = useMemo(() => cfg.nhomLoc ? [...new Set(all.map(r => r[cfg.nhomLoc!]))] : [], [all])
  const laHangHoa = sc.code === '1.2' || sc.slug === 'hang-hoa' || sc.slug === '1-2'
  const laDongBoFabi = laHangHoa || sc.slug === 'nhom-hang-hoa' || sc.slug === 'phuong-thuc-thanh-toan' || sc.code === '1.17' || sc.code === '1.3'
  const coTrangThai = !cfg.dsChungTu
  const [dangDongBo, setDangDongBo] = useState(false)
  const [ketQuaDongBo, setKetQuaDongBo] = useState<KetQuaHop | null>(null)

  // Tab theo giá trị một cột (cfg.tabTheo, vd Bảng giá: Giá nhập, Giá bán, T724)
  const tabTheo = cfg.tabTheo
  const [tabGt, setTabGt] = useState(tabTheo?.ds[0] ?? '')
  // Ô lọc chọn đang hiện: theo gói và tab đang xem
  const locChonHien = useMemo(() => (cfg.locChonDs ?? []).filter(f => (!f.goi || f.goi.includes(s.goi)) && (!f.tab || f.tab === tabGt)), [cfg.locChonDs, s.goi, tabGt])
  const anTheoTab = useMemo(() => new Set(tabTheo?.anCot?.[tabGt] ?? []), [tabTheo, tabGt])
  // Danh mục thường: dùng useLocNhap để đổi điều kiện chỉ ghi nháp, bấm Lọc mới lọc (T511)
  const locDm = useLocNhap(() => ({
    q: '',
    nhom: '',
    trangThai: 'hd' as 'hd' | 'ngung' | '',
    nangCao: {} as Record<string, string>,
  }))

  useEffect(() => {
    locDm.xoaHet()
    setTabGt(cfg.tabTheo?.ds[0] ?? '')
    setDangDongBo(false)
    setKetQuaDongBo(null)
  }, [sc])

  // Lọc theo trạng thái trước để tính số đếm tab
  const allSauTrangThai = useMemo(() => {
    if (!coTrangThai || !locDm.ap.trangThai) return all
    if (locDm.ap.trangThai === 'hd') return all.filter(r => r._tt !== 0)
    if (locDm.ap.trangThai === 'ngung') return all.filter(r => r._tt === 0)
    return all
  }, [all, coTrangThai, locDm.ap.trangThai])

  const demDangHd = useMemo(() => all.filter(r => r._tt !== 0).length, [all])
  const demKhongHd = useMemo(() => all.filter(r => r._tt === 0).length, [all])

  const chips: Chip[] = useMemo(() => {
    if (tabTheo) {
      const mau = ['var(--blue)', 'var(--green)', 'var(--amber)']
      return tabTheo.ds.map((t, i) => ({ k: t, ten: t, mau: mau[i % mau.length], so: allSauTrangThai.filter(r => r[tabTheo.k] === t).length }))
    }
    return [
      { k: 'hd', ten: 'Đang hoạt động', mau: 'var(--green)', so: demDangHd },
      { k: 'ngung', ten: 'Không hoạt động', mau: 'var(--red)', so: demKhongHd },
    ]
  }, [tabTheo, allSauTrangThai, demDangHd, demKhongHd])

  const [thamDau] = useSearchParams()   // ?tich=1 mở màn với ô tích lọc nhanh đã bật, vd Khoá sổ mở Quỹ tiền chưa map PTTT (T317)
  const [tichLoc, setTichLoc] = useState(thamDau.get('tich') === '1' || (cfg.tich?.macDinh ?? false))
  const [moHangLoat, setMoHangLoat] = useState(false)
  const [moBoSung, setMoBoSung] = useState(false)
  const [moFormThem, setMoFormThem] = useState(false)   // form thêm riêng của màn (cfg.formThem, T723)
  const [suaFormThem, setSuaFormThem] = useState<Row | null>(null)   // dòng đang sửa bằng form thêm riêng
  const khoaPhien = cfg.dsChungTu?.cotSo ?? 'ma'   // cột khoá của dòng thêm trong phiên
  const khoaXoa = (r: Row) => String(cfg.dsChungTu?.cotSo ? r[cfg.dsChungTu.cotSo] : khoaDong(r))

  // Các cột lọc nâng cao của riêng từng danh mục
  const cacCotLoc = useMemo(() => {
    const bo = new Set(['_stt', 'ma', 'ten', 'so', '_tt', '_k', '_cn', ...(cfg.khongLoc ?? [])])
    return cols0.filter(c => c.k && !bo.has(c.k) && c.k !== 'stk' && c.k !== 'mst')
  }, [cols0])

  const rows = useMemo(() => {
    return all.filter(r => {
      if (daXoaDm.has(khoaXoa(r)) || xoaTheoPhieu.laDaXoa(khoaXoa(r))) return false
      if (dsct) {
        if (nhom && r[cfg.nhomLoc!] !== nhom) return false
        if (q && !fold(Object.values(r).join(' ')).includes(fold(q))) return false
        for (const [k, v] of Object.entries(ngayAp)) if (v && !trongKhoangLoc(r[k], v)) return false
        for (const f of locChonHien) if (chonAp[f.k] && String(r[f.k] ?? '') !== chonAp[f.k]) return false
      } else {
        if (locDm.ap.nhom && r[cfg.nhomLoc!] !== locDm.ap.nhom) return false
        if (locDm.ap.q && !fold(Object.values(r).join(' ')).includes(fold(locDm.ap.q))) return false
        if (coTrangThai && locDm.ap.trangThai) {
          if (locDm.ap.trangThai === 'hd' && r._tt === 0) return false
          if (locDm.ap.trangThai === 'ngung' && r._tt !== 0) return false
        }
        for (const [k, v] of Object.entries(locDm.ap.nangCao)) {
          if (!v) continue
          if (v === '__co') {
            if (!r[k]) return false
          } else if (v === '__khong') {
            if (Boolean(r[k])) return false
          } else if (cfg.locKhoangNgay?.includes(k)) {
            if (!giaoKhoangLoc(r[k], v)) return false
          } else {
            if (String(r[k] ?? '') !== v) return false
          }
        }
      }
      if (tichLoc && cfg.tich && !cfg.tich.loc(r)) return false
      if (tabTheo && r[tabTheo.k] !== tabGt) return false
      return true
    })
  }, [all, dsct, nhom, q, ngayAp, chonAp, locChonHien, locDm.ap, tichLoc, daXoaDm, xoaTheoPhieu.ban, coTrangThai, tabTheo, tabGt, cfg])
  const cols: Col[] = useMemo(() => [
    ...(cfg.stt ? [{ k: '_stt', t: 'STT', w: 60, c: true }] : []),
    ...cols0.map(c => {
      if (c.k === 'ma' && !c.w) return { ...c, w: 100 }
      if (c.k === 'ten' && !c.w) return { ...c, w: 220 }
      return c
    }),
    // Danh sách kiểu chứng từ (dsChungTu, vd thẻ chi phí) không có cột Trạng thái như danh sách thu chi (T165)
    ...(cfg.dsChungTu ? [] : [{
      k: '_tt',
      t: 'Trạng thái',
      w: 100,
      c: true,
      r: (r: Row) => <ChamTrangThai bat={r._tt !== 0} onToggle={() => doiTrangThai(r)} />,
    }]),
    ...(cfg.chucNang ? [{
      k: '_cn',
      t: 'Chức năng',
      w: 150,
      dinh: 'phai' as const,
      r: (r: Row) => {
        const acts = cfg.chucNang!(r)
        if (!acts || acts.length === 0) return null
        const [dau, ...conLai] = acts
        return (
          <div className="row" style={{ gap: 4, justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
            <Link to={`/app/${dau.di}`} className="btn sm ghost">{dau.nhan}</Link>
            {conLai.length > 0 && (
              <Dropdown
                btnClass="icon-btn sm"
                align="end"
                label={<Icon n="more" className="ic sm" />}
              >
                {conLai.map(m => (
                  <MenuItem key={m.di} to={`/app/${m.di}`} icon={m.icon}>{m.nhan}</MenuItem>
                ))}
              </Dropdown>
            )}
          </div>
        )
      },
    }] : []),
  ], [cols0, sc, cfg.stt, cfg.chucNang])
  // Khối trường của danh mục: cấu hình riêng của màn, theo mã màn, hoặc dự phòng từ cột
  const cauHinh = cfg.truong ?? TRUONG_DM[sc.code ?? ''] ?? TRUONG_DM[sc.slug ?? '']
  const cotBoSung = useMemo(() => sinhCotBoSung(cols, cauHinh, s.goi, s.cheDo, s), [cols, cauHinh, s.goi, s.cheDo, s.ppGtgt, s.ppTndn, s.donVi, s.giamVat])
  const tatCaCols = useMemo(() => [...cols, ...cotBoSung], [cols, cotBoSung])
  // Thứ tự, ẩn hiện, độ rộng cột lưu theo màn dùng chung useCotDs (T148)
  const cot = useCotDs(`/danh-muc/${sc.slug ?? sc.code ?? 'chung'}`, tatCaCols, COT_CO_DINH)
  const [dienSan, setDienSan] = useState<Row | undefined>(undefined)
  // Bấm dòng: gán luôn giá trị form cùng lượt vẽ, không đợi useEffect vẽ lần hai
  const moSua = useCallback((r: Row | null, kieu?: string, them?: Row) => {
    // Màn có form thêm riêng: bấm dòng mở form đó để sửa, cùng bố cục với Thêm mới (vd Bảng giá)
    if (cfg.formThem && r && !kieu && Object.keys(r).length) { setSuaFormThem(r); setMoFormThem(true); return }
    setEdit(r ? (kieu ? { ...r, _kieu: kieu } : r) : {})
    setDienSan(them)
  }, [cfg.formThem])
  // STT đánh lại theo dòng đang hiện sau tìm, lọc
  const rowsHien = useMemo((): Row[] => cfg.stt ? rows.map((r, i) => ({ ...r, _stt: i + 1 })) : rows, [rows, cfg.stt])
  // Kiểu danh sách chứng từ (dsChungTu): phân trang, dòng Tổng, chọn dòng xem chi tiết ở khung dưới như danh sách thu chi
  // Kiểu thêm mới hiện theo gói đang dùng
  const bienHien = cauHinh?.bien?.filter(b => !b.goi || b.goi.includes(s.goi)) ?? []
  // Nút thêm: kiểu thêm từng dòng đầu tiên (nếu gói có), rồi Thêm hàng loạt, rồi các kiểu còn lại; gói không có kiểu đầu tiên thì Thêm hàng loạt là nút chính
  const hl = cfg.hangLoat ? [{ k: HANG_LOAT, ten: cfg.hangLoat.nhan, nut: cfg.hangLoat.nhanChinh ?? cfg.hangLoat.nhan, icon: 'layers' }] : []
  const tung = bienHien.map(b => ({ k: b.k, ten: b.menu ?? b.ten.charAt(0).toUpperCase() + b.ten.slice(1), nut: b.nut, icon: b.icon }))
  const nutThem = bienHien[0] === cauHinh?.bien?.[0] ? [tung[0], ...hl, ...tung.slice(1)] : [...hl, ...tung]
  const [trang, setTrang] = useState(1)
  const [coTrang, setCoTrang] = useState(dsct ? 20 : 50)   // danh mục thường mặc định 50 dòng/trang (T153)
  const [chon, setChon] = useState<Row | null>(null)
  const trangHt = Math.min(trang, Math.max(1, Math.ceil(rowsHien.length / coTrang)))
  const rowsTrang = useMemo(() => rowsHien.slice((trangHt - 1) * coTrang, trangHt * coTrang), [rowsHien, trangHt, coTrang])
  // Đổi danh mục, tìm, lọc thì về trang 1 (T153)
  useEffect(() => { setTrang(1) }, [sc, q, nhom, tichLoc, locDm.ap, tabGt])
  // Nút Xem của hộp chặn: tới trang có thẻ, bỏ ô Ẩn thẻ hết phân bổ nếu đang che thẻ đó, rồi cuộn dòng vào giữa màn
  useEffect(() => {
    if (!tieuDiem || !dsct?.cotSo) return
    const i = rowsHien.findIndex(r => String(r._k ?? r[dsct.cotSo!]) === tieuDiem)
    if (i < 0) { if (tichLoc) setTichLoc(false); return }
    const t = Math.floor(i / coTrang) + 1
    if (trangHt !== t) { setTrang(t); return }
    setTieuDiem(null)
    setTimeout(() => document.querySelector(`.dong-chua-hop-le`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50)
  }, [tieuDiem, rowsHien, dsct, coTrang, trangHt, tichLoc])
  const cong = (ds: Row[]) => Object.fromEntries((dsct?.cotCong ?? []).map(k => [k, ds.reduce((a, r) => a + (Number(r[k]) || 0), 0)]))
  // Dòng đang xem ở khung dưới: dòng đã chọn nếu còn trong danh sách, không thì dòng đầu
  const dangChon = (chon && rowsHien.find(r => r[cols0[0].k] === chon[cols0[0].k])) ?? rowsHien[0]
  const layRowCls = useCallback((r: Row) => {
    const ma = String(r.ma ?? '')
    const dsCls: string[] = []
    if (dsct && dangChon && r[cols0[0].k] === dangChon[cols0[0].k]) dsCls.push('dang-chon')
    if (chuThichCham && chamThan.has(String(r._k ?? r.soThe))) dsCls.push('dong-chua-hop-le')
    if (ma && danhDau.moi.has(ma)) dsCls.push('dm-vua-them')
    else if (ma && danhDau.sua.has(ma)) dsCls.push('dm-vua-sua')
    return dsCls.join(' ')
  }, [dsct, dangChon, cols0, danhDau, chamThan, chuThichCham])
  const bang = useMemo(() => dsct
    ? <Table cols={(anTheoTab.size ? cot.colsHien.filter(c => !anTheoTab.has(c.k)) : cot.colsHien).map(c => c.k === dsct.cotSo ? { ...c, r: (r: Row) => (
          <button type="button" className="ds-link-so" title={String(r[c.k] ?? '')} onClick={e => { e.stopPropagation(); moSua(r) }}>{r[c.k]}{chamThan.has(String(r._k ?? r[c.k])) && <span className="hd-canh-bao" title={chuThichCham || 'Chưa phân bổ kỳ này, kiểm tra lịch phân bổ'} aria-label={chuThichCham || 'Chưa phân bổ kỳ này, kiểm tra lịch phân bổ'}><Icon n="alert" className="ic sm" /></span>}</button>
        ) } : c)} doRong={cot.doRong} rows={rowsTrang} motDong keDoc onRow={setChon} onDbl={moSua}
        rowCls={layRowCls}
        sum={{ [cols[0].k]: `Tổng: ${rowsTrang.length}`, ...cong(rowsTrang) }} />
    : <Table cols={anTheoTab.size ? cot.colsHien.filter(c => !anTheoTab.has(c.k)) : cot.colsHien} doRong={cot.doRong} rows={rowsTrang} motDong onRow={moSua} rowCls={layRowCls} />, [dsct, anTheoTab, cot.colsHien, cot.doRong, rowsTrang, dangChon, cols0, cols, moSua, layRowCls, chamThan, chuThichCham])
  const ten = tenMan(sc)
  const gocTenDm = (sc.ngan ?? (ten !== sc.slug ? ten : '')).replace(/^Danh mục\s+/i, '').trim()
  const tenDmDongBo = gocTenDm ? thuongDau(gocTenDm) : 'danh mục'


  // Mở thẳng form thêm mới từ sơ đồ Quy trình: ?moi=<kiểu>, mở xong bỏ tham số khỏi đường dẫn
  const [thamSo, setThamSo] = useSearchParams()
  const viTri = useLocation()
  const nav = useNavigate()
  // T419: thẻ mở từ phiếu chi (state.tuPhieu có _goc): đóng form thẻ thì về lại phiếu chi gốc
  const [veGoc, setVeGoc] = useState<string | null>(null)
  const dongForm = () => { setEdit(null); if (veGoc) { const g = veGoc; setVeGoc(null); nav(g, { replace: true }) } }
  // ?goiY=thuchi: tạo quỹ từ trang chủ, lưu quỹ mới xong gợi ý lập phiếu thu, chi (T250)
  const [goiYThuChi, setGoiYThuChi] = useState(false)
  const [quyVuaTao, setQuyVuaTao] = useState<Row | null>(null)
  useEffect(() => {
    // ?mo=<số>: mở thẳng một dòng có sẵn, vd bấm số thẻ chi phí ở phiếu chi (T168)
    const mo = thamSo.get('mo')
    if (mo !== null) {
      const r = all.find(x => String(x[dsct?.cotSo ?? cols0[0].k]) === mo)
      if (r) moSua(r)
      // Mở từ phiếu chi gốc (state.veGoc): đóng thẻ thì về phiếu, xoá thẻ thì về phiếu ở chế độ sửa (T439)
      setVeGoc((viTri.state as { veGoc?: string } | null)?.veGoc ?? null)
      setThamSo({}, { replace: true })
      return
    }
    const k = thamSo.get('moi') ?? thamSo.get('loai')   // ?loai= từ menu Thêm theo loại của nút thêm
    if (k === null) return
    setGoiYThuChi(thamSo.get('goiY') === 'thuchi')
    if (k === HANG_LOAT) { setMoHangLoat(true); setThamSo({}, { replace: true }); return }
    if (k === BO_SUNG && cfg.boSung) { setMoBoSung(true); setThamSo({}, { replace: true }); return }
    if (cfg.formThem) { setMoFormThem(true); setThamSo({}, { replace: true }); return }
    const tuPhieu = (viTri.state as { tuPhieu?: Row } | null)?.tuPhieu
    setVeGoc(tuPhieu?._goc ? String(tuPhieu._goc) : null)
    moSua({}, cauHinh?.bien?.some(b => b.k === k) ? k : undefined, tuPhieu)
    setThamSo({}, { replace: true })
  }, [thamSo])




  const pathDsct = viTri.pathname
  const oLocDsct: OLocDef[] = useMemo(() => [
    {
      k: 'tim', ten: 'Tìm kiếm', coGiaTri: Boolean(nhapLoc.q.trim()),
      o: <input className="ds-o-inp" value={nhapLoc.q} placeholder="Số thẻ, mã, tên" onChange={e => setNhapLoc(n => ({ ...n, q: e.target.value }))}
        onKeyDown={e => { if (e.key === 'Enter') apLoc() }} />,
    },
    ...(cfg.kySoLieu ? [{
      k: 'ky', ten: 'Kỳ số liệu', coGiaTri: nhapLoc.ky !== kyMacDinh(s),
      o: (
        <Select className="ds-o-sel" value={String(nhapLoc.ky)} aria-label="Kỳ số liệu" onChange={e => setNhapLoc(n => ({ ...n, ky: Number(e.target.value) }))}
          ds={dsKyNam(s).map(k => ({ v: String(k.so), t: k.nhan }))} />
      ),
    }] : []),
    ...(nhoms.length > 1 ? [{
      k: cfg.nhomLoc ?? 'nhom', ten: cfg.nhanLoc ?? 'Nhóm', coGiaTri: Boolean(nhapLoc.nhom),
      o: (
        <Select className="ds-o-sel" value={nhapLoc.nhom} aria-label={cfg.nhanLoc ?? 'Nhóm'} onChange={e => setNhapLoc(n => ({ ...n, nhom: e.target.value }))}
          ds={[{ v: '', t: 'Tất cả' }, ...nhoms.map(n => ({ v: String(n), t: String(n) }))]} />
      ),
    }] : []),
    // Lọc chọn một giá trị của cột (vd Lý do nghiệp vụ)
    ...locChonHien.map(f => ({
      k: `chon_${f.k}`, ten: f.t, coGiaTri: Boolean(nhapLoc.chon[f.k]),
      o: (
        <Select className="ds-o-sel" value={nhapLoc.chon[f.k] ?? ''} aria-label={f.t} onChange={e => setNhapLoc(n => ({ ...n, chon: { ...n.chon, [f.k]: e.target.value } }))}
          ds={[{ v: '', t: 'Tất cả' }, ...[...new Set(all.map(r => String(r[f.k] ?? '')).filter(Boolean))].sort().map(v => ({ v, t: f.kemTen ? `${v} - ${all.find(r => String(r[f.k]) === v)?.ten ?? ''}` : v }))]} />
      ),
    })),
    // Lọc theo trường ngày (vd Ngày ghi tăng): hai ô Từ ngày, Đến ngày, giá trị lọc lưu "tu|den"
    ...(cfg.locNgayDs ?? []).map(f => {
      const [tu = '', den = ''] = String(nhapLoc.ngay[f.k] ?? '').split('|')
      const dat = (t: string, d: string) => setNhapLoc(n => ({ ...n, ngay: { ...n.ngay, [f.k]: t || d ? `${t}|${d}` : '' } }))
      return {
        k: `ngay_${f.k}`, ten: f.t, coGiaTri: Boolean(nhapLoc.ngay[f.k]),
        o: (
          <div className="ds-o-khoang">
            <ONgay value={tu} onChange={v => dat(v, den)} placeholder="Từ ngày" ariaLabel={`${f.t} từ ngày`} />
            <span aria-hidden="true">–</span>
            <ONgay value={den} onChange={v => dat(tu, v)} placeholder="Đến ngày" ariaLabel={`${f.t} đến ngày`} />
          </div>
        ),
      }
    }),
  ], [nhapLoc, cfg.kySoLieu, cfg.locNgayDs, locChonHien, all, s, nhoms, cfg.nhanLoc])
  const [cauHinhLocDsct, datCauHinhLocDsct] = useCauHinhLoc(pathDsct, oLocDsct.map(o => o.k), [cfg.kySoLieu ? 'ky' : '', 'tim'].filter(Boolean))

  const pathDm = `/danh-muc/${sc.slug ?? sc.code ?? 'chung'}`
  const khoaNhomLoc = cfg.nhomLoc ?? 'nhom'
  const keysDaCo = useMemo(() => new Set(['tim', ...(nhoms.length > 1 ? [khoaNhomLoc] : []), ...(coTrangThai ? ['trangThai'] : [])]), [nhoms, khoaNhomLoc, coTrangThai])
  const oLocDm: OLocDef[] = useMemo(() => [
    {
      k: 'tim', ten: 'Tìm kiếm', coGiaTri: Boolean(locDm.nhap.q.trim()),
      o: <input className="ds-o-inp" value={locDm.nhap.q} placeholder="Tìm theo mã, tên" onChange={e => locDm.dat('q', e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { locDm.loc(); setTrang(1) } }} />,
    },
    ...(nhoms.length > 1 ? [{
      k: khoaNhomLoc, ten: cfg.nhanLoc ?? 'Nhóm', coGiaTri: Boolean(locDm.nhap.nhom),
      o: (
        <Select className="ds-o-sel" value={locDm.nhap.nhom} aria-label={cfg.nhanLoc ?? 'Nhóm'} onChange={e => locDm.dat('nhom', e.target.value)}
          ds={[{ v: '', t: 'Tất cả' }, ...nhoms.map(n => ({ v: String(n), t: String(n) }))]} />
      ),
    }] : []),
    ...(coTrangThai ? [{
      k: 'trangThai', ten: 'Trạng thái', coGiaTri: locDm.nhap.trangThai !== 'hd',
      o: (
        <Select className="ds-o-sel" value={locDm.nhap.trangThai} aria-label="Trạng thái" onChange={e => locDm.dat('trangThai', e.target.value as 'hd' | 'ngung' | '')}
          ds={[{ v: 'hd', t: 'Đang hoạt động' }, { v: 'ngung', t: 'Không hoạt động' }, { v: '', t: 'Tất cả' }]} />
      ),
    }] : []),
    ...cacCotLoc.filter(c => !keysDaCo.has(c.k) && !anTheoTab.has(c.k)).map(c => {
      // Cột khoảng ngày (T812): hai ô Từ ngày, Đến ngày gõ được hoặc chọn lịch, giá trị lọc lưu "tu|den"
      if (cfg.locKhoangNgay?.includes(c.k)) {
        const [tu = '', den = ''] = String(locDm.nhap.nangCao[c.k] ?? '').split('|')
        const dat = (t: string, d: string) => locDm.dat('nangCao', { ...locDm.nhap.nangCao, [c.k]: t || d ? `${t}|${d}` : '' })
        return {
          k: c.k, ten: c.t, coGiaTri: Boolean(locDm.nhap.nangCao[c.k]),
          o: (
            <div className="ds-o-khoang">
              <ONgay value={tu} onChange={v => dat(v, den)} placeholder="Từ ngày" ariaLabel={`${c.t} từ ngày`} />
              <span aria-hidden="true">–</span>
              <ONgay value={den} onChange={v => dat(tu, v)} placeholder="Đến ngày" ariaLabel={`${c.t} đến ngày`} />
            </div>
          ),
        }
      }
      const laBool = c.k === 'tonKho' || c.k === 'chiPhi' || c.k === 'dongY' || all.some(r => typeof r[c.k] === 'boolean')
      const dsGiaTri = [...new Set(all.map(r => r[c.k]).filter(v => v !== undefined && v !== '' && typeof v !== 'object'))].sort()
      return {
        k: c.k, ten: c.t, coGiaTri: Boolean(locDm.nhap.nangCao[c.k]),
        o: (
          <Select className="ds-o-sel" value={locDm.nhap.nangCao[c.k] ?? ''} aria-label={c.t}
            onChange={e => locDm.dat('nangCao', { ...locDm.nhap.nangCao, [c.k]: e.target.value })}>
            <option value="">Tất cả</option>
            {laBool ? (
              <>
                <option value="__co">Có</option>
                <option value="__khong">Không</option>
              </>
            ) : dsGiaTri.map(v => (
              <option key={String(v)} value={String(v)}>{String(v)}</option>
            ))}
          </Select>
        ),
      }
    }),
  ], [locDm.nhap, nhoms, cfg.nhanLoc, cfg.locKhoangNgay, coTrangThai, cacCotLoc, all, anTheoTab])
  // Màn có tab (tabTheo) không còn chip trạng thái, ô Trạng thái hiện sẵn trên thanh lọc (T724)
  const [cauHinhLocDm, datCauHinhLocDm] = useCauHinhLoc(pathDm, oLocDm.map(o => o.k), ['tim', ...(nhoms.length > 1 ? [khoaNhomLoc] : []), ...(tabTheo && coTrangThai ? ['trangThai'] : [])])

  return (
    <div className={dsct ? 'page page-voucher' : 'page page-voucher page-dm'}>
      <h1 className="sr-only" style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>{ten}</h1>
      {cfg.note && <div style={{ marginBottom: 12 }}>{cfg.note(s.goi)}</div>}
      <div className={dsct ? 'voucher-split' : 'dm-khung'}>
      <section className={dsct ? 'card voucher-top' : 'card dm-bang'}>
        {/* Danh sách kiểu chứng từ: thanh công cụ như danh sách thu chi (T511: 1 hàng lọc như VoucherScreen; Tuỳ chỉnh cột, Excel xuống hàng 2 phải) */}
        {dsct ? (
          <div className="voucher-top" style={{ flex: 'none', border: 0, borderRadius: 0, boxShadow: 'none' }}>
            <div className="ds-toolbar-figma">
              <BoLoc
                ds={oLocDsct}
                cauHinh={cauHinhLocDsct}
                datCauHinh={datCauHinhLocDsct}
                dangLoc={nhapLoc.ky !== kyMacDinh(s) || Boolean(nhapLoc.q) || Boolean(nhapLoc.nhom) || Object.values(nhapLoc.ngay).some(Boolean) || locChonHien.some(f => nhapLoc.chon[f.k])}
                khacNhap={khacNhap}
                onLoc={apLoc}
                onXoaHet={() => {
                  const md = { ky: kyMacDinh(s), q: '', nhom: '', ngay: {} as Record<string, string>, chon: {} as Record<string, string> }
                  setNhapLoc(md)
                  setKy(md.ky); setQ(md.q); setNhom(md.nhom); setNgayAp({}); setChonAp({})
                }}
                chiNutPheu
                ngoaiRieng={{
                  tim: (
                    <div key="tim" className="ds-tim-figma">
                      <IconFigmaSearch size={16} />
                      <input
                        value={nhapLoc.q}
                        placeholder="Số thẻ, mã, tên"
                        title="Tìm theo số thẻ, mã, tên"
                        aria-label="Tìm kiếm"
                        onChange={e => setNhapLoc(n => ({ ...n, q: e.target.value }))}
                        onKeyDown={e => {
                          if (e.key === 'Enter') apLoc()
                        }}
                      />
                    </div>
                  ),
                }}
              />
              <div className="ds-toolbar-phai">
                {canhBao?.cachLam && <NutCachLam cachLam={canhBao.cachLam} />}
                {cfg.nutKichHoat?.filter(n => n.goi.includes(s.goi)).map(n => (
                  <button key={n.nhan} type="button" className="btn ds-nut-phu" onClick={() => bamNutPhu(n)}>
                    <Icon n={n.icon} className="ic sm" />{n.nhan}
                  </button>
                ))}
                {nutThem.length > 0 && (() => {
                  const ds = cfg.hangLoat ? nutThem.filter((b, i) => i === 0 || b.k !== HANG_LOAT) : nutThem
                  return (
                    <NutThemMoiSplit toMoi={`${viTri.pathname}?moi=${ds[0].k}`} thamSo="moi"
                      loai={ds.length > 1 ? ds.map(b => ({ k: b.k, ten: b.ten, icon: b.icon })) : undefined} />
                  )
                })()}
              </div>
            </div>

            <div className="ds-hang-trang-thai">
              <div className="ds-thanh-h2-trai">
                {/* Màn có tab (tabTheo): tab bên trái, ô tích và cảnh báo ở giữa, Excel và tuỳ chỉnh cột bên phải (T969) */}
                {tabTheo && <ChipTrangThai ds={chips} chon={tabGt} onChon={k => setTabGt(k)} />}
                {cfg.tich && (
                  <label className={`row ky-so-lieu${tabTheo ? ' ds-tich-giua' : ''}`}>
                    <input type="checkbox" className="bat-tat" checked={tichLoc} onChange={e => setTichLoc(e.target.checked)} />
                    <span>{cfg.tich.nhan}</span>
                  </label>
                )}
                {canhBao && <CanhBaoGon cb={canhBao} />}
              </div>
              <div className="ds-toolbar-phai ds-cong-cu-h2">
                <NutExcel onNhap={() => toast('Nhập danh sách từ Excel')} onXuat={() => toast(`Đã xuất ${rows.length} dòng ra Excel`)} />
                <NutTuyChinhCot cols={cot.colsDu} an={cot.an} coDinh={COT_CO_DINH} macDinh={cot.macDinh} dongBang={cot.dongBang}
                  onLuu={cot.luu} onDoRongTuDong={cot.datDoRongTuDong} />
              </div>
            </div>
          </div>
        ) : (
          <div className="voucher-top" style={{ flex: 'none', border: 0, borderRadius: 0, boxShadow: 'none' }}>
            <div className="ds-toolbar-figma">
              <BoLoc
                ds={oLocDm}
                cauHinh={cauHinhLocDm}
                datCauHinh={datCauHinhLocDm}
                dangLoc={locDm.dangLoc}
                khacNhap={locDm.khacNhap}
                onLoc={() => { locDm.loc(); setTrang(1) }}
                onXoaHet={() => { locDm.xoaHet(); setTrang(1) }}
                chiNutPheu
                ngoaiRieng={{
                  tim: (
                    <div key="tim" className="ds-tim-figma">
                      <IconFigmaSearch size={16} />
                      <input
                        value={locDm.nhap.q}
                        placeholder="Tìm theo mã, tên"
                        title="Tìm theo mã, tên"
                        aria-label="Tìm kiếm"
                        onChange={e => locDm.dat('q', e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            locDm.loc()
                            setTrang(1)
                          }
                        }}
                      />
                    </div>
                  ),
                }}
              />

              <div className="ds-toolbar-phai">
                {laDongBoFabi && cfg.nutPhu && (
                  <button
                    type="button"
                    className="btn"
                    disabled={dangDongBo}
                    onClick={() => setDangDongBo(true)}
                  >
                    <Icon n={cfg.nutPhu.icon ?? 'refresh'} className={`ic sm${dangDongBo ? ' hdb-spin' : ''}`} />
                    <span>{dangDongBo ? 'Đang đồng bộ…' : cfg.nutPhu.nhan}</span>
                  </button>
                )}
                {choThem && (
                  <button type="button" className="btn pri" onClick={() => cfg.formThem ? setMoFormThem(true) : moSua({})}>
                    <Icon n="plus" className="ic sm" />
                    <span>Thêm mới</span>
                  </button>
                )}
              </div>
            </div>

            <div className="ds-hang-trang-thai">
              <div className="ds-thanh-h2-trai">
                {cfg.tich && (
                  <label className="row ky-so-lieu">
                    <input type="checkbox" className="bat-tat" checked={tichLoc} onChange={e => setTichLoc(e.target.checked)} />
                    <span>{cfg.tich.nhan}</span>
                  </label>
                )}
                {coTrangThai && (
                  <ChipTrangThai
                    ds={chips}
                    chon={tabTheo ? tabGt : (locDm.ap.trangThai || 'hd')}
                    onChon={k => {
                      if (tabTheo) setTabGt(k)
                      else {
                        locDm.datVaAp('trangThai', k as 'hd' | 'ngung')
                        setTrang(1)
                      }
                    }}
                  />
                )}
              </div>
              <div className="ds-toolbar-phai ds-cong-cu-h2">
                <span className="muted" style={{ fontSize: 12, marginRight: 4 }}>{rows.length}/{all.length} dòng</span>
                {!cfg.khongExcel?.includes(s.goi) && (
                  <NutExcel
                    onNhap={() => {
                      if (CAT_KEYS_NHAP_EXCEL.includes(catKey)) {
                        setMoNhapExcel(true)
                      } else {
                        toast('Nhập danh mục từ Excel')
                      }
                    }}
                    onXuat={() => {
                      // Danh mục nhập được Excel xuất đúng khuôn file mẫu, nhập lại được (T895)
                      if (CAT_KEYS_NHAP_EXCEL.includes(catKey)) {
                        void taiDuLieuDm(catKey, (sc.ngan ?? 'danh mục').trim(), s, rowsHien).then(() => toast(`Đã xuất ${rowsHien.length} dòng`))
                      } else {
                        toast(`Đã xuất ${rows.length} dòng ra Excel`)
                      }
                    }}
                  />
                )}
                <NutTuyChinhCot cols={cot.colsDu} an={cot.an} coDinh={COT_CO_DINH} macDinh={cot.macDinh} dongBang={cot.dongBang}
                  onLuu={cot.luu} onDoRongTuDong={cot.datDoRongTuDong} />
              </div>
            </div>
          </div>
        )}
        {dangDongBo && cfg.nutPhu && (
          <ThanhDongBo
            ten={tenDmDongBo}
            onXong={() => {
              setDangDongBo(false)
              setKetQuaDongBo({
                loai: 'ok',
                tieuDe: `Đã đồng bộ ${tenDmDongBo}`,
                dong: cfg.nutPhu!.bao,
              })
            }}
            onHuy={() => setDangDongBo(false)}
          />
        )}
        {/* Dải cảnh báo trên bảng; không có nút riêng, chỉ sang nút thêm hàng loạt đang có số đếm ngay phía trên (T287) */}
        {canhBao && !dsct && <DaiCanhBao cb={canhBao} />}   {/* danh sách kiểu chứng từ: cảnh báo gọn trong thanh công cụ (T429) */}
        {rows.length ? bang : (
          all.length ? (
            <div className="empty">
              <b>Không có dòng khớp bộ lọc</b>
              <button type="button" className="btn sm empty-btn" onClick={() => { setQ(''); setNhom(''); setNgayAp({}); setChonAp({}); setNhapLoc(n => ({ ...n, q: '', nhom: '', ngay: {}, chon: {} })); locDm.xoaHet(); setTrang(1) }}>Xoá bộ lọc</button>
            </div>
          ) : (
            <div className="empty">
              <b>Chưa có dữ liệu</b>
              {choThem && <button type="button" className="btn sm pri empty-btn" onClick={() => cfg.formThem ? setMoFormThem(true) : moSua({})}>{cfg.them ?? 'Thêm mới'}</button>}
            </div>
          )
        )}
        {rows.length > 0 && (dsct
          ? <PhanTrang tong={rowsHien.length} tongCong={cong(rowsHien)} trang={trangHt} coTrang={coTrang}
              onTrang={setTrang} onCoTrang={ct => { setCoTrang(ct); setTrang(1) }} />
          // Danh mục thường: chỉ đếm dòng, không cộng tiền (T153)
          : <PhanTrang tong={rowsHien.length} trang={trangHt} coTrang={coTrang} dsCoTrang={CO_TRANG_DM}
              onTrang={setTrang} onCoTrang={ct => { setCoTrang(ct); setTrang(1) }} />
        )}
        <div className="ct-panel" style={{ display: 'none' }} aria-hidden="true" />
      </section>

      </div>

      {edit && (
        <CatalogPanel
          key={String(edit.ma ?? edit.username ?? (edit.ten ? edit.ten : 'moi'))}
          cauHinh={cauHinh}
          edit={edit}
          dienSan={dienSan}
          nhomLoc={cfg.nhomLoc}
          all={allForm}
          cols0={cols0}
          nhoms={nhoms}
          ten={ten}
          tenNgan={sc.ngan ?? ten}
          scSlug={sc.slug}
          chiXem={Boolean(edit.ma || edit.ten) && Boolean(cfg.chiXem?.includes(s.goi))}
          onDong={dongForm}
          onXoa={val => {
            suaCatalogRow(catKey, val[khoaPhien], null, khoaPhien)   // dòng thêm trong phiên thì bỏ hẳn khỏi kho (T708)
            setDaXoaDm(x => new Set(x).add(khoaXoa(val))); xoaPhieu(`dm/${sc.slug}`, [{ id: khoaXoa(val), so: String(val.soThe ?? val.ma ?? '') }], s.ten); setEdit(null); toast(`Đã xoá ${val.soThe ?? val.ma ?? ''}`)
            if (veGoc) { const g = veGoc; setVeGoc(null); nav(`${g}?sua=1`) }
          }}
          onSaoChep={(kieu, d) => { setEdit(null); setTimeout(() => moSua({}, kieu, d), 0) }}
          onLuu={(val, themTiep) => {
            if (val && !val._sua) {
              addCatalogRow(catKey, val)
            } else if (val) { suaCatalogRow(catKey, edit[khoaPhien], val, khoaPhien); cfg.luuMau?.(val) }   // sửa dòng đã thêm trong phiên, vd lý do thủ công (T708); dòng mẫu thì màn tự ghi
            if (val && val._tt !== undefined) {
              const k = khoaDong(val)
              if (k) setTtGhiDe(prev => ({ ...prev, [k]: Number(val._tt) }))
            }
            if (val && cfg.phien) set(cfg.phien.luu(val, s))   // T245
            toast('Đã lưu')
            // Nhập số dư két từ hướng dẫn Trang chủ (T138): lưu số dư quỹ xong về Trang chủ, hướng dẫn khen rồi chạy tiếp
            const duQuy = Number(String(val?.soDu ?? '').replace(/[^\d-]/g, '')) || 0
            if ((catKey === '1.12' || catKey === '1-12') && duQuy && xongViecHuongDan('quy', `${val?.ten ?? ''} ${money(duQuy)}`.trim(), s.donVi, nav)) { dongForm(); return }
            if (goiYThuChi && val && !edit.ma && !themTiep) { setQuyVuaTao(val); setGoiYThuChi(false) }
            // T419: thẻ tạo từ phiếu chi thì ghi số thẻ vào phiếu gốc, phiếu hiện dòng Thẻ chi phí liên quan (T168)
            if (veGoc && val?.soThe) {
              const m = veGoc.match(/^\/app\/(.+)\/([^/]+)$/)
              if (m) suaPhieu(m[1], m[2], { _theCp: [String(val.soThe)] })
            }
            if (!themTiep) dongForm()
          }}
        />
      )}
      {hoiNut && (() => {
        // Câu hỏi đầu làm tiêu đề, phần sau làm mô tả; k là kỳ yyyymm (T889)
        const i = hoiNut.cau.indexOf('? ')
        const xoa = hoiNut.n.icon === 'trash'
        return (
          <ThongBao loai={xoa ? 'xoa' : 'hoi'} nhan={xoa ? hoiNut.n.nhan : undefined}
            tieuDe={i >= 0 ? hoiNut.cau.slice(0, i + 1) : `${hoiNut.n.nhan}?`} moTa={i >= 0 ? hoiNut.cau.slice(i + 2) : hoiNut.cau}
            onDong={() => setHoiNut(null)}
            nut={{ ten: `${hoiNut.n.nhan} tháng ${hoiNut.k % 100}`, onClick: () => { const h = hoiNut; setHoiNut(null); chayNut(h.n.lam(layDong(h.k), h.k)) } }} />
        )
      })()}
      {quyVuaTao && <GoiYLapPhieu quy={quyVuaTao} onDong={() => setQuyVuaTao(null)} />}
      {chanNut && (
        <ThongBao loai="chan" nhan="Chưa phân bổ được" tieuDe={chanNut.loi}
          nut={chanNut.xem ? { ten: 'Xem', onClick: () => { const x = chanNut.xem!; setChanNut(null); setNhapLoc(l => ({ ...l, ky: x.ky })); setKy(x.ky); setChamThan(new Set(x.chamThan)); setChuThichCham(x.chuThich ?? ''); if (x.tab) setTabGt(x.tab); setTieuDiem(x.chamThan[0] ?? null) } } : undefined}
          nutPhu="Đóng" onDong={() => setChanNut(null)} />
      )}
      {moBoSung && cfg.boSung && <cfg.boSung.Form onDong={() => setMoBoSung(false)} />}
      {moHangLoat && cfg.hangLoat && <cfg.hangLoat.Form soDong={all.length} rows={allForm} onDong={() => setMoHangLoat(false)} />}
      {moFormThem && cfg.formThem && (
        <cfg.formThem tab={tabGt || undefined} sua={suaFormThem ?? undefined}
          onDong={() => { setMoFormThem(false); setSuaFormThem(null) }} />
      )}
      {moNhapExcel && (
        <HopNhapExcel
          sc={sc}
          cfg={cfg}
          all={all}
          rowsLoc={rowsHien}
          rowsTrang={rowsTrang}
          onDong={() => setMoNhapExcel(false)}
        />
      )}
      {ketQuaDongBo && <HopKetQuaDongBo kq={ketQuaDongBo} onDong={() => setKetQuaDongBo(null)} />}
    </div>
  )
}

export interface CatalogPanelProps {
  cauHinh?: CauHinhDM
  edit: Row | null
  dienSan?: Row
  nhomLoc?: string
  all?: Row[]
  cols0?: Col[]
  nhoms?: string[]
  ten?: string
  tenNgan?: string
  scSlug?: string
  anNutThemTiep?: boolean
  nutChanPhu?: React.ReactNode | ((formVal: Record<string, any>) => React.ReactNode)
  onDong: () => void
  onLuu?: (formVal: Record<string, any>, themTiep: boolean) => void
  onXoa?: (formVal: Record<string, any>) => void            // Tiện ích Xoá (T297)
  onSaoChep?: (kieu: string | undefined, dienSan: Record<string, any>) => void   // Tiện ích Sao chép: mở form thêm mới điền sẵn
  chiXem?: boolean                                           // chỉ xem: khoá mọi ô, không có nút Sửa, Lưu, Xoá (T328)
  xemTruoc?: boolean                                         // mở dòng ở chế độ xem, bấm Sửa mới sửa (T1042)
  rong?: number                                              // độ rộng panel trên máy tính (T751)
}

/** Nhãn trong câu báo, ô chọn: hạ chữ đầu, giữ chữ viết tắt như MST, CCCD, GTGT (T471) */
const thuongDau = (t: string) => /^[A-ZĐ]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)

export function CatalogPanel({
  cauHinh,
  edit,
  dienSan,
  nhomLoc,
  all = [],
  cols0 = [],
  nhoms = [],
  ten = '',
  tenNgan,
  scSlug = '',
  anNutThemTiep: anNutThemTiepGoc = false,
  nutChanPhu,
  onDong,
  onLuu,
  onXoa,
  onSaoChep,
  chiXem = false,
  xemTruoc = false,
  rong,
}: CatalogPanelProps) {
  const { s, set, toast } = useSession()
  const cnChon = cuaHangHienTai(s)
  const laMobile = useLaMobile()

  const dangSua = Boolean(edit && (edit.ma || edit.ten || edit.username || Object.keys(edit).length > 1))

  const [formVal, setFormVal] = useState<Record<string, any>>(() => {
    if (!edit) return {}
    const kieu = edit._kieu ?? cauHinh?.bien?.[0]?.k
    // Thêm mới: giá trị sẵn của cấu hình, kèm kiểu thêm mới (_kieu) khi màn có nhiều kiểu
    const moi = !dangSua ? (cauHinh?.moi?.(all, { kieu, ngayDauNam: ngayDauNam(s) }) ?? {}) : {}
    let v: Record<string, any> = dangSua
      ? { ...edit, _sua: 1, _tt: edit._tt === undefined ? 1 : edit._tt } // _sua: đang sửa dòng có sẵn
      : { ...moi, ...(kieu ? { _kieu: kieu } : {}), _tt: 1, _sua: 0 }
    // Giá trị điền sẵn từ màn khác (vd tạo thẻ từ phiếu chi): ghi đè rồi cho cấu hình tự tính các ô phụ thuộc
    if (!dangSua && dienSan) {
      for (const [k, val] of Object.entries(dienSan)) {
        v[k] = val
        if (cauHinh?.doi) v = { ...v, ...cauHinh.doi(k, v, all, s) }
      }
    }
    // Gói Free (T380): theo dõi kho cố định theo Loại hàng (Thành phẩm = TẮT, loại khác = BẬT)
    if (s.goi === 'S' && (scSlug === '1-2' || scSlug === '1.2' || cauHinh?.khoi?.some(kh => kh.truong?.some(tr => tr.k === 'tonKho' && tr.cot === 'IS_INVENTORY')))) {
      v.tonKho = v.loai === 'Thành phẩm' ? 0 : 1
    }
    return v
  })
  useEffect(() => {
    if (s.goi === 'S' && laHang(scSlug)) setFormVal(v => theoNhom(v))
  }, [formVal.nhom, s.goi, scSlug])
  // Form có cấu hình ẩn Lưu và thêm theo dữ liệu (vd thẻ chi phí phân bổ ghi tăng đều xuất phát từ chứng từ gốc, T969)
  const anNutThemTiep = anNutThemTiepGoc || Boolean(cauHinh?.anThemTiep?.(formVal))

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [moKhoi, setMoKhoi] = useState<Record<string, boolean>>({})
  const [tab, setTab] = useState('')
  // Tuỳ chỉnh giao diện form toàn màn có lưới (T297): cột ẩn theo tab, khoá "tab|cột", nhớ theo màn trên máy
  const khoaCot = `iacc-cot-dm:${scSlug}`
  const [anCot, setAnCot] = useState<string[]>(() => {
    try { const v = JSON.parse(localStorage.getItem(khoaCot) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
  })
  const [hopCot, setHopCot] = useState(false)
  const doiAnCot = (an: string[]) => {
    setAnCot(an)
    try { localStorage.setItem(khoaCot, JSON.stringify(an)) } catch { /* trình duyệt chặn lưu thì chỉ giữ trong phiên */ }
  }
  // Cột luôn hiện: cột hệ thống (_stt, _xoa), Mã, Tên
  const cotKhoa = (k: string) => k.startsWith('_') || k === 'ma' || k === 'ten'
  // Form toàn màn hình hoặc xem trước: mở dòng có sẵn ở chế độ xem, bấm Sửa mới sửa; Huỷ/Đóng khi đang sửa thì về xem
  const [xem, setXem] = useState(Boolean((cauHinh?.toanMan || xemTruoc) && dangSua) || chiXem)
  const goc = useRef(formVal)
  useEffect(() => {
    if (!xem) return
    const onKey = (e: KeyboardEvent) => {
      if (chiXem) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') { e.preventDefault(); setXem(false) }
      // Ctrl+O sao chép như Tiện ích Sao chép (T297)
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') { e.preventDefault(); saoChepRef.current() }
      // Ctrl+Delete xoá như Tiện ích Xoá, hỏi lại trước (T297)
      else if ((e.ctrlKey || e.metaKey) && e.key === 'Delete' && cauHinhRef.current?.tienIch?.xoa?.(formValRef.current)) { e.preventDefault(); thuXoaRef.current() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [xem])
  const huySua = () => { setFormVal(goc.current); setErrors({}); setXem(true) }
  const [canMoSo, setCanMoSo] = useState<string | null>(null)   // T1108: đổi tài khoản vướng kỳ đã khoá sổ
  const [hoiBoSua, setHoiBoSua] = useState(false)
  const coThayDoi = () => {
    const ks = new Set([...Object.keys(formVal), ...Object.keys(goc.current)])
    return [...ks].some(k => JSON.stringify(formVal[k]) !== JSON.stringify(goc.current[k]))
  }
  const dongKhiSua = () => {
    if (!dangSua) { onDong(); return }
    if (coThayDoi()) setHoiBoSua(true)
    else huySua()
  }
  // Tiện ích (T297): sao chép mở form thêm mới điền sẵn; xoá hỏi lại trước
  const [hoiXoa, setHoiXoa] = useState(false)
  const saoChep = () => { const d = cauHinh?.tienIch?.saoChep?.(formVal); if (d) onSaoChep?.(formVal._kieu, d) }
  // Xoá: có lý do chặn (vd thẻ thuộc kỳ đã khoá sổ, T439) thì báo, không hỏi xoá
  const [chanXoa, setChanXoa] = useState<string | null>(null)   // lý do không xoá được, hiện hộp chặn (T889)
  const thuXoa = () => { const ly = cauHinh?.tienIch?.chanXoa?.(formVal); if (ly) setChanXoa(ly); else setHoiXoa(true) }
  const thuXoaRef = useRef(thuXoa)
  thuXoaRef.current = thuXoa
  const saoChepRef = useRef(saoChep)
  saoChepRef.current = saoChep
  const cauHinhRef = useRef(cauHinh)
  cauHinhRef.current = cauHinh
  const formValRef = useRef(formVal)
  formValRef.current = formVal
  const [hoi, setHoi] = useState<({ tieuDe: string; hoi: string; sua: Record<string, any>; themTiep: boolean; luu?: boolean } & HoiThem) | null>(null)

  // Khung panel hiện ngay, thân nhiều trường vẽ ở khung hình sau để bấm mở không bị khựng (T81)
  const editThan = useDeferredValue(edit)

  // Đóng panel bằng phím Escape
  useEffect(() => {
    if (!edit) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.ds-hop-nen')) onDong()   // đang mở hộp hỏi thì Esc chỉ đóng hộp
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [edit, onDong])

  const dsKhoi: KhoiDM[] = useMemo(() => {
    if (cauHinh?.khoi) return cauHinh.khoi.filter(kh => (!kh.goi || kh.goi.includes(s.goi)) && (!kh.cheDo || kh.cheDo.includes(s.cheDo)) && hopPp(kh.pp, s) && (!kh.chiKhiXem || dangSua))
    if (cols0.length > 0) {
      const dsTuCot: TruongDM[] = cols0.map(c => ({
        k: c.k,
        nhan: c.t,
        kieu: (c.num ? 'so' : 'chu') as KieuTruong,
      }))
      dsTuCot.push({ k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich', caHang: true })
      return [{ ten: 'Thông tin chung', truong: dsTuCot }]
    }
    return []
  }, [cauHinh, cols0, s.goi, s.cheDo, s.ppGtgt, s.ppTndn, dangSua])

  const dsTk = useMemo(() => locTkChiTiet(heThongTk(s.cheDo), s.goi), [s.cheDo, s.goi])   // QD119
  // Lựa chọn của ô chọn tính một lần theo khoá trường, dùng lại giữa các lần vẽ
  const dsTkChon = useMemo(() => dsTk.map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` })), [dsTk])
  const boNho = useMemo(() => new Map<string, { v: string; t: string }[]>(), [dsTkChon, nhoms, nhomLoc])

  const getOptions = (tr: TruongDM): { v: string; t: string }[] => {
    const daCo = boNho.get(tr.k)
    if (daCo) return daCo
    const dau = { v: '', t: `(Chọn ${thuongDau(tr.nhan)})` }
    let ds: { v: string; t: string }[] = []
    // ô Nhóm lấy nhóm có trong dữ liệu trước, để dòng đang sửa luôn có nhóm của nó trong danh sách (T87)
    if (tr.k === 'nhom' && nhomLoc === 'nhom' && nhoms.length > 0) ds = nhoms.map(d => ({ v: d, t: d }))
    else if ((tr.dsGoi?.[s.goi] ?? tr.ds)?.length) ds = (tr.dsGoi?.[s.goi] ?? tr.ds ?? []).map(d => ({ v: d, t: tr.nhanDs ? tr.nhanDs(d) : d }))
    else if (tr.k.toLowerCase().startsWith('tk')) ds = dsTkChon
    else if (tr.k === 'dvt') ds = TEN_DVT.map(d => ({ v: d, t: d }))
    const kq = [dau, ...ds]
    boNho.set(tr.k, kq)
    return kq
  }

  const laSo = (tr: TruongDM) => tr.kieu === 'tien' || tr.kieu === 'so'
  const formatGiaTri = (tr: TruongDM, v: any) => {
    // Số kiểu quốc tế: phẩy ngăn nghìn, chấm thập phân, chèn phẩy cả khi đang gõ
    if (cauHinh?.soQuocTe && laSo(tr)) return soQT(v)
    if (typeof v === 'number') {
      return tr.kieu === 'tien' ? v.toLocaleString(locSo()) : String(v)
    }
    return v ?? ''
  }

  const hienO = (tr: TruongDM) => (!tr.goi || tr.goi.includes(s.goi)) && (!tr.cheDo || tr.cheDo.includes(s.cheDo)) && hopPp(tr.pp, s) && (!tr.hien || tr.hien(formVal))
  // Nút phụ ở chân panel theo màn (vd Áp cho hàng hoá trong nhóm, T136)
  const nutPhu = typeof nutChanPhu === 'function' ? nutChanPhu(formVal) : nutChanPhu
  const isMo = (tenK: string, dong?: boolean) => moKhoi[tenK] ?? !dong   // dong: khối đóng sẵn khi mở form, người dùng tự mở
  const toggleKhoi = (tenK: string, dong?: boolean) => setMoKhoi(m => ({ ...m, [tenK]: !isMo(tenK, dong) }))

  // Gõ một ô: ghi giá trị rồi cho cấu hình tự tính các ô phụ thuộc
  const doiO = (k: string, val: unknown) => {
    let m = { ...formVal, [k]: val }
    if (s.goi === 'S' && (scSlug === '1-2' || scSlug === '1.2' || cauHinh?.khoi?.some(kh => kh.truong?.some(tr => tr.k === 'tonKho' && tr.cot === 'IS_INVENTORY')))) {
      if (k === 'loai') {
        m.tonKho = val === 'Thành phẩm' ? 0 : 1
      }
    }
    if (cauHinh?.doi) m = { ...m, ...cauHinh.doi(k, m, all, s) }
    if (cauHinh?.hoiDoi && (!cauHinh.goiHoiDoi || cauHinh.goiHoiDoi.includes(s.goi))) {
      const hd = cauHinh.hoiDoi(k, m, all, s)
      if (hd) {
        if (hd.dien) m = { ...m, ...hd.dien }
        if (hd.sua && Object.keys(hd.sua).length > 0) {
          setHoi({ ...hd, themTiep: false, luu: false })
        }
      }
    }
    setFormVal(m)
  }

  // Kính lúp ô MST: điền Tên đối tượng, Địa chỉ, hiện Trạng thái MST; sai dạng thì báo lỗi
  const traMstO = (k: string) => {
    const kq = traCuuMstDm(String(formVal[k] ?? ''))
    setFormVal(m => kq
      ? { ...m, ten: kq.ten, diaChi: kq.diaChi, _ttMst: kq.trangThai, _loiMst: '' }
      : { ...m, _ttMst: '', _loiMst: 'Mã số thuế gồm số và dấu -, dài 10, 12 hoặc 14 ký tự' })
  }

  const handleLuu = (themTiep: boolean) => {
    if (s.goi === 'S' && (scSlug === '1-2' || scSlug === '1.2' || cauHinh?.khoi?.some(kh => kh.truong?.some(tr => tr.k === 'tonKho' && tr.cot === 'IS_INVENTORY')))) {
      formVal.tonKho = formVal.loai === 'Thành phẩm' ? 0 : 1
    }
    const errs: Record<string, string> = {}
    const cKey = scSlug ?? cauHinh?.ten ?? ''
    const coTruongMa = dsKhoi.some(kh => kh.truong.some(tr => tr.k === 'ma'))

    // T347: Tự sinh mã kế tiếp nếu để trống ô Mã khi thêm mới
    let curMa = formVal.ma !== undefined && formVal.ma !== null ? String(formVal.ma).trim() : ''
    if (coTruongMa && !dangSua && !curMa) {
      curMa = sinhMaKeTiep(cKey, formVal, all)
      formVal.ma = curMa
      setFormVal(prev => ({ ...prev, ma: curMa }))
    }

    // T347: Báo lỗi ngay ở ô Mã nếu mã đã tồn tại
    if (curMa) {
      const daTrung = all.some(r => r.ma && String(r.ma).trim().toUpperCase() === curMa.toUpperCase() && (dangSua ? (r.ma !== edit?.ma && r._k !== formVal._k) : true))
      if (daTrung) {
        errs.ma = `Mã ${curMa} đã có`
      }
    }

    for (const kh of dsKhoi) {
      for (const tr of kh.truong) {
        if (!hienO(tr)) continue
        // Thêm mới: ngày so với ngày đầu năm của đơn vị (chứng từ phát sinh từ ngày đầu năm, số dư trước ngày đầu năm)
        const dn = !dangSua && formVal[tr.k] ? tr.dauNam?.(formVal) : undefined
        if (dn) {
          const truoc = truocDauNam(s, String(formVal[tr.k]))
          if (dn === 'tu' && truoc) errs[tr.k] = `Phải từ ngày đầu năm ${ngayDauNam(s)} trở đi`
          if (dn === 'truoc' && !truoc) errs[tr.k] = `Thẻ dư đầu kỳ phải có ngày trước ngày đầu năm ${ngayDauNam(s)}`
        }
        // QD119: bản Pro không lưu tài khoản tổng hợp
        if (tr.kieu === 'chon' && tr.k.toLowerCase().startsWith('tk')) {
          const loiTk = loiTkTongHop(formVal[tr.k], s.cheDo, s.goi)
          if (loiTk) errs[tr.k] = loiTk
        }
        if (tr.batBuoc && !(s.goi === 'S' && laHang(scSlug) && tr.k.startsWith('nganhNghe'))) {
          const val = formVal[tr.k]
          if (tr.kieu === 'tich') {
            if (val === undefined || val === null || val === 0 || val === '0' || val === false || val === 'false') {
              errs[tr.k] = tr.k === 'dongY'
                ? 'Cần tích xác nhận đã đồng ý chia sẻ thông tin cá nhân'
                : `Cần tích ${thuongDau(tr.nhan)}`
            }
          } else {
            if (val === undefined || val === null || String(val).trim() === '') {
              errs[tr.k] = `Vui lòng nhập ${thuongDau(tr.nhan)}`
            }
          }
        }
      }
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    // Lỗi cần người dùng chọn cách xử lý (vd tổng phân bổ lệch): hỏi trước, không lưu khi chưa khớp
    const chan = cauHinh?.loi?.(formVal, { cheDo: s.cheDo, goi: s.goi })
    if (chan) {
      toast(chan, { loai: 'loi' })
      return
    }
    const loi = cauHinh?.kiemLuu?.(formVal)
    if (loi) {
      setHoi({ ...loi, themTiep, luu: true })
      return
    }
    // T1108, gói Pro: đổi nhóm hàng làm đổi tài khoản đã phát sinh thì báo; có phiếu trong kỳ đã khoá sổ thì không cho lưu
    if (s.goi === 'PR' && laHang(scSlug) && dangSua && edit && formVal.nhom !== edit.nhom) {
      const ps = phatSinhTkDoi(edit, formVal)
      if (ps) {
        if (ps.khoa) setCanMoSo(`${ps.cau} Cần mở sổ tới trước ngày phát sinh và cập nhật lại.`)
        else setHoi({ tieuDe: 'Cập nhật tài khoản hàng hoá', hoi: ps.cau, sua: {}, nut: 'Lưu', themTiep, luu: true })
        return
      }
    }
    luuXong(themTiep)
  }
  // Form toàn màn đang thêm, sửa: Ctrl+S lưu, Ctrl+Shift+S lưu và thêm như phiếu chứng từ (T297)
  const luuRef = useRef(handleLuu)
  luuRef.current = handleLuu
  const huySuaRef = useRef(huySua)
  huySuaRef.current = huySua
  useEffect(() => {
    if (!edit || !cauHinh?.toanMan || xem) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); luuRef.current(e.shiftKey && !anNutThemTiep) }
      // Ctrl+Q huỷ thay đổi như nút Huỷ: đang sửa thì về xem, thêm mới thì đóng
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'q') { e.preventDefault(); if (dangSua) huySuaRef.current(); else onDong() }
      else phimDong(e)   // Ctrl+Insert, Alt+Delete ở bảng có nút Thêm dòng, Xoá dòng
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [edit, xem, anNutThemTiep, dangSua, onDong])

  const luuXong = (themTiep: boolean) => {
    // Đổi nhóm hàng (T1108): ghi nhóm và tài khoản mới lên dòng hàng, kể cả dòng mẫu, để chứng từ lấy đúng tài khoản
    if (s.goi === 'PR' && laHang(scSlug) && dangSua && edit?.ma && formVal.nhom !== edit.nhom)
      ghiDeCatalogRow('1.2', String(edit.ma), Object.fromEntries(O_DOI_THEO_NHOM.map(k => [k, formVal[k]])) as Row)
    // Form toàn màn có tab Lịch sử: ghi nhật ký thêm, sửa (T1194)
    if (cauHinh?.toanMan) {
      const viec = cauHinh.toanMan.moTaDoi(dangSua && edit ? edit : null, formVal), id = cauHinh.toanMan.id(formVal)
      if (viec) ghiNhatKy(`dm/${scSlug}`, id, id, s.ten, viec)
    }
    onLuu?.(formVal, themTiep)
    if (themTiep) {
      const resetVal = cauHinh?.moi?.(all, { kieu: formVal._kieu, ngayDauNam: ngayDauNam(s) }) ?? {}
      setFormVal({ ...resetVal, _kieu: formVal._kieu, _tt: 1, _sua: 0 })
      setErrors({})
    }
  }

  const veBang = (kh: KhoiDM, maxH = 280) => {
    const b = kh.bang!(formVal, doiO, s.goi, xem)
    // Cột người dùng tắt ở Tuỳ chỉnh giao diện (T297)
    const cols = b.cols.filter(c => cotKhoa(c.k) || !anCot.includes(`${kh.ten}|${c.k}`))
    // Lưới có ô nhập dùng chung kiểu bảng chi tiết phiếu (bang-sua): ô cao 30px, chữ 12.5px
    return (
      <div className="bang-sua">
        {/* Chế độ xem: ẩn cột xoá dòng (_xoa) và nút dưới lưới (Thêm dòng, Xoá hết) (T165) */}
        {b.rows.length ? <Table cols={xem ? cols.filter(c => c.k !== '_xoa') : cols} rows={b.rows} sum={b.sum} rowCls={b.rowCls} maxH={maxH || undefined} /> : <div className="muted">{b.trong}</div>}
        {!xem && b.chan}
      </div>
    )
  }

  // Tab đang mở ở form toàn màn hình: mặc định khối lưới đầu tiên
  const tabTm = tab || dsKhoi.find(kh => kh.bang)?.ten || 'Lịch sử'

  // Một khối của panel: ô nhập theo lưới, hoặc lưới tự tính (kh.bang)
  // Dòng có sẵn chỉ sửa được các ô trong chiSua, ô khác khoá (vd Lý do nghiệp vụ chỉ tích Là chi phí, T334)
  const khoaO = (tr: { k: string }, el: React.ReactNode) =>
    dangSua && cauHinh?.chiSua && (cauHinh.chiSuaKhi?.(formVal) ?? true) && !cauHinh.chiSua.includes(tr.k) ? <fieldset key={tr.k} className="pn-fs" disabled>{el}</fieldset> : el
  const veKhoi = (kh: KhoiDM) => {
    const truongHien = kh.truong.filter(hienO)
    if (!kh.bang && !kh.ve && truongHien.length === 0) return null
    const mo = kh.anDau || kh.khongGap || isMo(kh.ten, kh.dongMacDinh)
    return (
      <div key={kh.ten} className={`pn-khoi${mo ? ' mo' : ''}${kh.anDau ? ' pn-an-dau' : ''}`}>
        {!kh.anDau && <div className="pn-khoi-dau" onClick={() => !kh.khongGap && toggleKhoi(kh.ten, kh.dongMacDinh)}>
          {/* Form toàn màn hình: mô tả nằm cạnh tên khối đầu, đầu form chỉ có nhãn cửa hàng như phiếu chi */}
          <span>{kh.ten}{cauHinh?.toanMan && cauHinh.moTa && kh === dsKhoi[0] && <small className="muted"> · {cauHinh.moTa}</small>}</span>
          {kh.chonDau && (
            // Nút chọn tròn cạnh tên khối, vd Tổ chức / Cá nhân (T471); bấm không gập khối
            <span className="pn-chon-dau" role="radiogroup" aria-label={kh.chonDau.ds.join(' / ')} onClick={e => e.stopPropagation()}>
              {kh.chonDau.ds.map(x => (
                <label key={x}>
                  <input type="radio" name={`chon-dau-${kh.chonDau!.k}`} checked={formVal[kh.chonDau!.k] === x} disabled={xem} onChange={() => doiO(kh.chonDau!.k, x)} />
                  {x}
                </label>
              ))}
            </span>
          )}
          <span className="grow" />
          {kh.congTac && (() => {
            // Trạng thái dạng công tắc ở đầu khối như iFaster (T154)
            const bat = formVal[kh.congTac] !== 0 && formVal[kh.congTac] !== false
            return (
              <button type="button" role="switch" aria-checked={bat} aria-label={bat ? 'Đang sử dụng' : 'Ngừng sử dụng'} title={bat ? 'Đang sử dụng' : 'Ngừng sử dụng'}
                className={`ds-ct pn-cong-tac${bat ? ' on' : ''}`} onClick={e => { e.stopPropagation(); doiO(kh.congTac!, bat ? 0 : 1) }}><i /></button>
            )
          })()}
          {!kh.khongGap && <Icon n={mo ? 'chevd' : 'chevr'} className="ic sm" />}
        </div>}
        {mo && kh.bang && <div className="pn-khoi-than">{veBang(kh)}</div>}
        {mo && kh.ve && <div className="pn-khoi-than">{kh.ve(formVal, doiO, xem)}</div>}
        {mo && !kh.bang && !kh.ve && (
          <div className="pn-khoi-than">
            <div className={`pn-luoi${cauHinh?.haiCot ? ' pn-luoi-2' : ''}${kh.ba ? ' pn-luoi-3' : ''}`}>
              {truongHien.map(tr => khoaO(tr, (() => {
                const isChiDoc = typeof tr.chiDoc === 'function' ? tr.chiDoc(formVal, s) : Boolean(tr.chiDoc)
                const chuThich = typeof tr.chuThich === 'function' ? tr.chuThich(formVal, s) : tr.chuThich
                if (tr.kieu === 'tich') {
                  // Ô tích mặc định chiếm cả hàng; caHang: false thì nằm cùng hàng với ô khác
                  return (
                    <div className={`${tr.caHang === false ? 'f pn-tich-o' : 'f pn-hang-dai'}${tr.lop ? ' ' + tr.lop : ''}`} key={tr.k}>
                      <label className="row pn-tich">
                        <input
                          type="checkbox"
                          className={tr.oVuong ? 'o-vuong' : 'bat-tat'}
                          disabled={isChiDoc}
                          checked={tr.oVuong ? Boolean(formVal[tr.k] && formVal[tr.k] !== 0 && formVal[tr.k] !== '0') : (formVal[tr.k] !== 0 && formVal[tr.k] !== false)}
                          onChange={e => {
                            if (isChiDoc) return
                            doiO(tr.k, e.target.checked ? 1 : 0)
                            setErrors(err => ({ ...err, [tr.k]: '' }))
                          }}
                        />
                        <span>{tr.nhan}{tr.batBuoc && !(isChiDoc && tr.k.startsWith('nganhNghe')) && <em>*</em>}</span>
                      </label>
                      {chuThich && <small className="muted pn-chu-thich">{chuThich}</small>}
                      {errors[tr.k] && <span className="pn-loi pn-tich-loi">{errors[tr.k]}</span>}
                    </div>
                  )
                }

                const chon = tr.kieu === 'chon' ? (tr.dsTheoForm ? [{ v: '', t: `(Chọn ${thuongDau(tr.nhan)})` }, ...tr.dsTheoForm(formVal).map(d => ({ v: d, t: d }))] : getOptions(tr)) : []
                // giá trị của dòng không có trong danh sách chọn thì thêm vào cuối, ô chọn khỏi bị trống
                const gt = String(formVal[tr.k] ?? '')
                const opts = gt && !chon.some(o => o.v === gt) ? [...chon, { v: gt, t: gt }] : chon
                const hangDai = tr.caHang || tr.kieu === 'nhieuDong'

                return (
                  <div className={`f${hangDai ? ' pn-hang-dai' : ''}${tr.chiem === 2 ? ' pn-chiem-2' : ''}`} key={tr.k}>
                    <label>
                      {tr.nhan} {tr.batBuoc && !(isChiDoc && tr.k.startsWith('nganhNghe')) && <em>*</em>}
                    </label>
                    {tr.kieu === 'nhieuDong' ? (
                      <textarea
                        className="inp"
                        rows={2}
                        disabled={isChiDoc}
                        readOnly={isChiDoc}
                        value={formVal[tr.k] ?? ''}
                        onChange={e => {
                          if (isChiDoc) return
                          doiO(tr.k, e.target.value)
                          setErrors(err => ({ ...err, [tr.k]: '' }))
                        }}
                      />
                    ) : tr.kieu === 'chonHaiCot' ? (
                      laMobile ? (
                        <ChonNhieu ds={tr.ds ?? []} maDs={tr.maDs} giaTri={String(formVal[tr.k] ?? '')} nhan={tr.nhan} goiY={tr.goiY} giu={tr.giuChon?.(formVal)}
                          onDoi={v => { doiO(tr.k, v); setErrors(err => ({ ...err, [tr.k]: '' })) }} />
                      ) : (
                        <OChonHaiCot ds={tr.ds ?? []} maDs={tr.maDs} giaTri={String(formVal[tr.k] ?? '')} nhan={tr.nhan} goiY={tr.goiY}
                          disabled={isChiDoc}
                          onDoi={v => { doiO(tr.k, v); setErrors(err => ({ ...err, [tr.k]: '' })) }} />
                      )
                    ) : tr.kieu === 'chonNhieu' ? (
                      <fieldset className="pn-fs" disabled={isChiDoc}>
                        <ChonNhieu ds={tr.ds ?? []} maDs={tr.maDs} giaTri={String(formVal[tr.k] ?? '')} nhan={tr.nhan} goiY={tr.goiY} giu={tr.giuChon?.(formVal)}
                          onDoi={v => { doiO(tr.k, v); setErrors(err => ({ ...err, [tr.k]: '' })) }} />
                      </fieldset>
                    ) : tr.kieu === 'chonTim' ? (
                      // Ô chọn có tìm, mỗi dòng tên và mã; ô đã chọn hiện "mã · tên" (T151), có maDs thì "Tên (MÃ)" (T154)
                      <fieldset className="pn-fs" disabled={isChiDoc}>
                        <ChonCoTim nhan={tr.nhan} value={String(formVal[tr.k] ?? '')}
                          ds={(tr.ds ?? []).map(v => ({ v, t: tr.nhanDs ? tr.nhanDs(v) : v, phu: tr.phuDs ? tr.phuDs(v) : tr.maDs ? (tr.maDs(v) && `Mã: ${tr.maDs(v)}`) : `Mã: ${v}` }))}
                          hienChon={m => tr.chiTen ? m.t : tr.maDs ? (tr.maDs(m.v) ? `${m.t} (${tr.maDs(m.v)})` : m.t) : `${m.v} · ${m.t}`}
                          onChange={v => { doiO(tr.k, v); setErrors(err => ({ ...err, [tr.k]: '' })) }} />
                      </fieldset>
                    ) : tr.kieu === 'khoangNgay' ? (
                      // Khoảng ngày lưu "dd/mm/yyyy - dd/mm/yyyy", dùng khung chọn khoảng ngày chung (T154)
                      <ChonKhoangNgay value={docKhoang(String(formVal[tr.k] ?? ''))}
                        onChange={k => { doiO(tr.k, `${dmy(k.tu)} - ${dmy(k.den)}`); setErrors(err => ({ ...err, [tr.k]: '' })) }} />
                    ) : tr.kieu === 'chon' ? (
                      <Select
                        className="inp"
                        value={String(formVal[tr.k] ?? '')}
                        ds={opts}
                        aria-label={tr.nhan}
                        disabled={isChiDoc}
                        onChange={e => {
                          if (isChiDoc) return
                          doiO(tr.k, e.target.value)
                          setErrors(err => ({ ...err, [tr.k]: '' }))
                        }}
                      />
                    ) : tr.kieu === 'ngay' ? (
                      <ONgay
                        value={String(formVal[tr.k] ?? '')}
                        readOnly={isChiDoc}
                        placeholder="dd/mm/yyyy"
                        ariaLabel={tr.nhan}
                        onChange={v => {
                          if (isChiDoc) return
                          doiO(tr.k, v)
                          setErrors(err => ({ ...err, [tr.k]: '' }))
                        }}
                      />
                    ) : tr.traMst ? (
                      // Kính lúp cuối ô Mã số thuế: trả về Tên đối tượng, Địa chỉ, Trạng thái MST
                      <>
                        <span className="pn-mst">
                          <input
                            className="inp"
                            readOnly={isChiDoc}
                            disabled={isChiDoc}
                            value={formatGiaTri(tr, formVal[tr.k])}
                            onChange={e => {
                              if (isChiDoc) return
                              setFormVal(m => ({ ...m, [tr.k]: locMst(e.target.value), _ttMst: '', _loiMst: '' }))
                              setErrors(err => ({ ...err, [tr.k]: '' }))
                            }}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); traMstO(tr.k) } }}
                          />
                          {!isChiDoc && <button type="button" className="icon-btn" title="Tra cứu mã số thuế, lấy tên đối tượng, địa chỉ" aria-label="Tra cứu mã số thuế" onClick={() => traMstO(tr.k)}>
                            <Icon n="search" className="ic sm" /></button>}
                        </span>
                        {formVal._ttMst && <small className={`pn-mst-tt${formVal._ttMst === 'Đang hoạt động' ? '' : ' loi'}`}>Trạng thái MST: {String(formVal._ttMst)}</small>}
                        {formVal._loiMst && <small className="pn-mst-tt loi">{String(formVal._loiMst)}</small>}
                      </>
                    ) : (
                      <input
                        className={`inp${tr.kieu === 'tien' ? ' pn-tien' : tr.kieu === 'so' ? ' pn-so' : ''}`}
                        readOnly={isChiDoc}
                        disabled={isChiDoc}
                        value={formatGiaTri(tr, formVal[tr.k])}
                        onChange={e => {
                          if (isChiDoc) return
                          // Ô mã danh mục luôn viết hoa (T597)
                          doiO(tr.k, cauHinh?.soQuocTe && laSo(tr) ? nhapSoQT(e.target.value) : tr.k === 'ma' ? e.target.value.toUpperCase() : tr.k === 'cccd' ? locCccd(e.target.value) : e.target.value)
                          setErrors(err => ({ ...err, [tr.k]: '' }))
                        }}
                      />
                    )}
                    {errors[tr.k] && <span className="muted pn-loi">{errors[tr.k]}</span>}
                  </div>
                )
              })()))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (!edit) return null

  const tenNganHien = cauHinh?.bien?.find(b => b.k === formVal._kieu)?.ten ?? cauHinh?.ten ?? tenNgan ?? ten ?? 'danh mục'
  // Hộp xoá danh mục theo bản vẽ (T889): tên, mã số thuế nếu có
  const maXoa = String(edit.soThe ?? edit.ma ?? '')
  const hopXoa = hoiXoa && (
    <ThongBao loai="xoa" nhan="Xoá danh mục" tieuDe={`Xoá ${tenNganHien} ${maXoa}?`}
      duKien={[
        ...(formVal.ten && formVal.ten !== maXoa ? [{ nhan: 'Tên', gt: String(formVal.ten) }] : []),
        ...(formVal.mst ? [{ nhan: 'Mã số thuế', gt: String(formVal.mst) }] : []),
      ]}
      moTa="Xoá xong không lấy lại được."
      onDong={() => setHoiXoa(false)}
      nut={{ ten: `Xoá ${tenNganHien}`, onClick: () => { setHoiXoa(false); onXoa?.(formVal) } }} />
  )

  return (
    <>
      {/* Đang xem tất cả cửa hàng thì chọn cửa hàng trước khi thêm, như form chứng từ */}
      {cauHinh?.toanMan && !dangSua && !cnChon && (
        <FormToanMan icon={cauHinh.toanMan.icon} onClose={onDong} title={`Thêm ${tenNganHien}`}
          foot={<button type="button" className="btn" onClick={onDong}>Huỷ</button>}>
          <section className="card chon-cn">
            <b>Chọn cửa hàng lập {tenNganHien}</b>
            <p className="muted">Bạn đang xem tất cả cửa hàng. {tenNganHien.charAt(0).toUpperCase() + tenNganHien.slice(1)} mới lập cho một cửa hàng và không đổi được sau khi lập.</p>
            <div className="chon-cn-ds">
              {CUA_HANG.map(c => (
                <button key={c.id} type="button" className="btn" onClick={() => set({ cuaHang: c.id })}>
                  <Icon n="cuahang" className="ic sm" />{c.ten}
                </button>
              ))}
            </div>
          </section>
        </FormToanMan>
      )}

      {cauHinh?.toanMan && (dangSua || cnChon) && (
        <FormToanMan
          icon={cauHinh.toanMan.icon}
          iconNet
          xem={xem}
          footClass="fsf-f-xem"
          onClose={onDong}
          title={tenNganHien.charAt(0).toUpperCase() + tenNganHien.slice(1)}
          // Tuỳ chỉnh giao diện: nút vuông nhỏ ở góc trên phải như form chứng từ (T297); chỉ form có lưới
          phai={<>
            {dsKhoi.some(kh => kh.bang) && (
              <button type="button" className={`nut-vuong ds-nut-cot${hopCot ? ' on' : ''}`} onClick={() => setHopCot(true)}
                title="Tuỳ chỉnh giao diện: bật tắt cột bảng chi tiết" aria-label="Tuỳ chỉnh giao diện"><Icon n="chinh" className="ic sm" /></button>
            )}
            {/* Hướng dẫn phím tắt như phiếu thu chi (T297) */}
            <NutPhimTat ds={[['Lưu', 'Ctrl + S'], ...(!anNutThemTiep ? [['Lưu và thêm mới', 'Ctrl + Shift + S'] as [string, string]] : []),
              ['Sửa ' + tenNganHien.split(' ')[0], 'Ctrl + E'], ['Huỷ thay đổi', 'Ctrl + Q'],
              // Thêm, xoá dòng chỉ khi lưới có nút dưới lưới (vd thẻ dư đầu kỳ)
              ...(dsKhoi.some(kh => kh.bang && kh.bang(formVal, doiO, s.goi, false).chan) ? [['Thêm dòng chi tiết', 'Ctrl + Insert'], ['Xoá dòng chi tiết', 'Alt + Delete']] as [string, string][] : []),
              ...(cauHinh?.tienIch?.saoChep?.(formVal) ? [['Sao chép ' + tenNganHien.split(' ')[0], 'Ctrl + O'] as [string, string]] : []),
              ...(cauHinh?.tienIch?.xoa?.(formVal) ? [['Xoá ' + tenNganHien.split(' ')[0], 'Ctrl + Delete'] as [string, string]] : []),
              ['Đóng form', 'Esc']]} />
          </>}
          meta={(
            <>
              {(edit.cn ?? cnChon?.ten) && (
                <span className="chip info" title={dangSua ? 'Cửa hàng lập thẻ, không sửa được' : 'Theo cửa hàng chọn trên thanh trên, không sửa được'}>
                  <Icon n="cuahang" className="ic sm" />{edit.cn ?? cnChon?.ten}
                </span>
              )}
            </>
          )}
          giua={!dangSua ? <span className="fsf-tt moi">Thêm mới</span>
            : xem ? <span className="fsf-tt xem">Chi tiết {tenNganHien} <b>{edit.soThe ?? edit.ma}</b></span>
              : <span className="fsf-tt sua">Đang chỉnh sửa <b>{edit.soThe ?? edit.ma}</b></span>}
          foot={xem ? (
            <>
              {nutPhu}
              <span className="grow" />
              {/* Tiện ích như phiếu thu chi: Sao chép, Xoá (T297) */}
              {!chiXem && (cauHinh?.tienIch?.saoChep?.(formVal) || cauHinh?.tienIch?.xoa?.(formVal)) && (
                <Dropdown btnClass="btn" align="end" width={180} label={<><Icon n="more" className="ic sm" />Tiện ích</>}>
                  {dongMenu => <>
                    {cauHinh?.tienIch?.saoChep?.(formVal) && (
                      <MenuItem icon="copy" onClick={() => { dongMenu(); saoChep() }}>Sao chép</MenuItem>
                    )}
                    {cauHinh?.tienIch?.xoa?.(formVal) && (
                      <MenuItem icon="trash" onClick={() => { dongMenu(); thuXoa() }}>Xoá</MenuItem>
                    )}
                  </>}
                </Dropdown>
              )}
              {!chiXem && <button type="button" className="btn pri" onClick={() => setXem(false)}><Icon n="edit" className="ic sm" />Sửa (Ctrl+E)</button>}
              <button type="button" className="btn" onClick={onDong}>Đóng (Esc)</button>
            </>
          ) : (
            <>
              {nutPhu}
              <button type="button" className="btn" onClick={dangSua ? huySua : onDong}>Huỷ</button>
              <span className="grow" />
              {!anNutThemTiep && <button type="button" className="btn" onClick={() => handleLuu(true)}>Lưu và thêm</button>}
              <button type="button" className="btn pri" onClick={() => handleLuu(false)}>Lưu</button>
            </>
          )}
        >
          <div className="pn-hop pn-trong">
            <div className="pn-than">
              {/* Các khối theo thứ tự khai báo; các khối lưới liền nhau gộp thành một khung tab, thêm tab Lịch sử, như phiếu chi */}
              {/* Chế độ xem: fieldset disabled khoá mọi ô nhập, nút trong khối; tab, thu gọn khối vẫn bấm được */}
              {editThan && dsKhoi.map((kh, i) => !kh.bang ? <fieldset key={kh.ten} className="pn-fs" disabled={xem}>{veKhoi(kh)}</fieldset> : dsKhoi.findIndex(k => k.bang) === i && (
                <div key="tab" className="pn-khoi mo pn-duoi">
                  <div className="tabs">
                    {[...dsKhoi.filter(kh => kh.bang).map(kh => kh.ten), 'Lịch sử'].map(t => (
                      <button key={t} type="button" className={t === tabTm ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
                    ))}
                  </div>
                  <div className="pn-khoi-than">
                    {tabTm === 'Lịch sử'
                      ? <LichSu goi={s.goi} moi={!dangSua} man={`dm/${scSlug}`} id={cauHinh.toanMan!.id(edit)} mau={cauHinh.toanMan!.lichSuMau(edit, s.goi)} />
                      : (() => { const kh = dsKhoi.find(k => k.ten === tabTm); return kh && <fieldset className="pn-fs" disabled={xem}>{veBang(kh, 0)}</fieldset> })()}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {hopCot && (() => {
            // Cột của tab đang mở (tab Lịch sử thì lấy tab lưới đầu), bỏ cột luôn hiện
            const kh = dsKhoi.find(k => k.bang && k.ten === tabTm) ?? dsKhoi.find(k => k.bang)!
            const ds = kh.bang!(formVal, doiO, s.goi, xem).cols.filter(c => !cotKhoa(c.k) && c.t).map((c): [string, string] => [`${kh.ten}|${c.k}`, c.t])
            return <HopCotPhieu ds={ds} an={anCot} onDoi={doiAnCot} onDong={() => setHopCot(false)} />
          })()}
          {hopXoa}
        </FormToanMan>
      )}

      {!cauHinh?.toanMan && (
        <>
          <div className="overlay" onClick={onDong} />
          <aside className="pn-hop" style={rong ? { width: `min(${rong}px, 100vw)`, minWidth: `min(${rong}px, 100vw)` } : undefined}>
            <div className="pn-dau">
              <div>
                <h3>{(chiXem || (xemTruoc && xem)) ? `Chi tiết ${tenNganHien}` : dangSua ? `Sửa ${tenNganHien}` : `Thêm ${tenNganHien}`}</h3>
                {!cauHinh?.anPhuDe && !(cauHinh?.anPhuDeMoi && !dangSua) && <small className="muted">
                  {dangSua
                    ? ([formVal.ma, formVal.ten].filter(Boolean).join(' - ') || tenNganHien)
                    : (cauHinh?.moTa ?? tenNganHien)}
                </small>}
              </div>
              <button type="button" className="icon-btn" onClick={onDong} aria-label="Đóng">
                <Icon n="x" />
              </button>
              {!chiXem && xemTruoc && xem && cauHinh?.tienIch?.xoa?.(formVal) && (
                <button type="button" className="icon-btn pn-dau-xoa" onClick={thuXoa} aria-label="Xoá">
                  <Icon n="trash" />
                </button>
              )}
            </div>

            <div className="pn-than">
              {/* Chỉ xem (T328) hoặc xem trước (T1042): fieldset disabled khoá mọi ô */}
              {editThan && <fieldset className="pn-fs" disabled={chiXem || (xemTruoc && xem)}>{dsKhoi.map(veKhoi)}</fieldset>}
            </div>

            <div className="pn-chan">
              {chiXem ? <>
                <span className="grow" />
                <button type="button" className="btn" onClick={onDong}>Đóng</button>
              </> : xemTruoc ? (xem ? <>
                <button type="button" className="btn" onClick={onDong}>Đóng</button>
                <button type="button" className="btn pri" onClick={() => setXem(false)}>Sửa</button>
              </> : <>
                <button type="button" className="btn" onClick={dongKhiSua}>Đóng</button>
                <button type="button" className="btn pri" onClick={() => handleLuu(false)}>Lưu</button>
              </>) : <>
                {nutPhu}
                {/* Xoá ở panel cạnh (T708): danh mục cho xoá dòng này, vd lý do nghiệp vụ thủ công */}
                {dangSua && cauHinh?.tienIch?.xoa?.(formVal) && <button type="button" className="btn" onClick={thuXoa}><Icon n="trash" className="ic sm" />Xoá</button>}
                {(nutPhu || (dangSua && cauHinh?.tienIch?.xoa?.(formVal))) && <span className="grow" />}
                <button type="button" className="btn" onClick={onDong}>Huỷ</button>
                {!anNutThemTiep && <button type="button" className="btn" onClick={() => handleLuu(true)}>Lưu và thêm</button>}
                <button type="button" className="btn pri" onClick={() => handleLuu(false)}>Lưu</button>
              </>}
            </div>
          </aside>
          {hopXoa}
        </>
      )}

      {hoi && (
        <ThongBao loai={hoi.loai ?? 'hoi'} nhan={hoi.nhan} tieuDe={hoi.tieuDe} moTa={hoi.bang ? undefined : hoi.hoi} anhHuong={hoi.anhHuong}
          nutPhu={hoi.nutPhu} onDong={() => setHoi(null)}
          nut={{ ten: hoi.nut ?? 'Áp dụng', onClick: () => {
            // Nút chính: áp phần sửa (vd dồn phần lệch vào kỳ cuối) rồi lưu; Huỷ: về form để người dùng tự sửa
            setFormVal(v => ({ ...v, ...hoi.sua }))
            const isSave = Boolean(hoi.luu || hoi.themTiep)
            const themTiep = hoi.themTiep
            setHoi(null)
            if (isSave) luuXong(themTiep)
          } }}>
          {hoi.bang && (
            <table className="tb-doi-chieu">
              <thead><tr>{hoi.bang.cot.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{hoi.bang.dong.map((d, i) => <tr key={i}>{d.map((o, j) => <td key={j}>{j === d.length - 1 ? <b>{o}</b> : o}</td>)}</tr>)}</tbody>
            </table>
          )}
        </ThongBao>
      )}

      {canMoSo && (
        <ThongBao loai="chan" nhan="Kỳ đã khoá sổ" tieuDe="Cần mở sổ cập nhật thay đổi" moTa={canMoSo}
          nutPhu={null} onDong={() => setCanMoSo(null)} nut={{ ten: 'Đóng', onClick: () => setCanMoSo(null) }} />
      )}

      {hoiBoSua && (
        <ThongBao
          loai="hoi"
          tieuDe="Bỏ các thay đổi chưa lưu?"
          onDong={() => setHoiBoSua(false)}
          nut={{ ten: 'Bỏ thay đổi', onClick: () => { setHoiBoSua(false); huySua() } }}
        />
      )}
      {chanXoa && (() => {
        // Câu đầu làm tiêu đề, phần sau là cách làm (T889)
        const i = chanXoa.indexOf('. ')
        return (
          <ThongBao loai="chan" nhan="Không xoá được" tieuDe={i >= 0 ? chanXoa.slice(0, i + 1) : chanXoa} moTa={i >= 0 ? chanXoa.slice(i + 2) : undefined}
            nutPhu={null} onDong={() => setChanXoa(null)} nut={{ ten: 'Đóng', onClick: () => setChanXoa(null) }} />
        )
      })()}
    </>
  )
}

/** Đọc khoảng ngày "dd/mm/yyyy - dd/mm/yyyy"; thiếu hay sai thì lấy hôm nay (T154) */
function docKhoang(v: string) {
  const [tu, den] = v.split(' - ').map(docNgay)
  const hn = new Date(HOM_NAY.getFullYear(), HOM_NAY.getMonth(), HOM_NAY.getDate())
  const tuOk = tu && !isNaN(tu.getTime()) ? tu : hn
  return { tu: tuOk, den: den && !isNaN(den.getTime()) ? den : tuOk }
}

/** Ô chọn hai cột của form danh mục trên máy tính (T751): hiện thẻ tên đã chọn có nút x, để trống hiện goiY màu xám */
function OChonHaiCot({ ds, maDs, giaTri, nhan, goiY, disabled, onDoi }: {
  ds: string[]
  maDs?: (v: string) => string
  giaTri: string
  nhan: string
  goiY?: string
  disabled?: boolean
  onDoi: (v: string) => void
}) {
  const chon = !giaTri || giaTri === 'Tất cả' ? [] : giaTri.split(', ').map(s => s.trim()).filter(x => ds.includes(x))
  return (
    <ChonHaiCot
      ds={ds}
      maDs={maDs}
      value={chon}
      nhan={nhan}
      goiY={goiY ?? 'Chọn...'}
      the
      disabled={disabled}
      onChange={moi => onDoi(moi.join(', '))}
    />
  )
}

/** Ô chọn nhiều của form danh mục: lưu dạng "A, B"; chọn đủ lưu "Tất cả", bỏ hết cũng hiểu là tất cả (T144)
 *  Có goiY thì chọn đủ hay bỏ hết đều lưu rỗng, ô hiện chữ gợi ý mờ (T151). Giao diện kiểu iFaster dùng chung ChonNhieu (T154) */
function ChonNhieu({ ds, maDs, giaTri, nhan, goiY, giu = [], onDoi }: { giu?: string[]; ds: string[]; maDs?: (v: string) => string; giaTri: string; nhan: string; goiY?: string; onDoi: (v: string) => void }) {
  const chon = !giaTri || giaTri === 'Tất cả' ? [] : giaTri.split(', ').filter(x => ds.includes(x))
  return (
    <ChonHaiCot
      ds={ds}
      maDs={maDs}
      value={chon}
      nhan={nhan}
      goiY={goiY ?? 'Tất cả'}
      onChange={moi0 => {
        const moi = giu.length ? ds.filter(d => giu.includes(d) || moi0.includes(d)) : moi0   // mục giữ tích không bỏ được
        onDoi(moi.length === 0 ? (goiY ? '' : 'Tất cả') : moi.join(', '))
      }}
    />
  )
}
