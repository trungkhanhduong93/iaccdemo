import { useEffect, useMemo, useState, type FC, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { cuaHangHienTai, gtgtTyLe, useSession } from '../../app/session'
import { kieuGhiSoDv } from '../../app/plan'
import { CUA_HANG, DAILY, HANG, cnTen } from '../../data/mock'
import { docNgay, thangNay, trongKhoang, type KhoangNgay } from '../ChonNgay'
import { Icon } from '../Icon'
import { dmy, fold, money, soLuong } from '../format'
import { MChon } from './MChon'
import { MThanhToanNgay, NutThanhToan, lapPhieuThuBan, type ThongTinTt } from './MThanhToanNgay'
import { MChonKhoangNgay } from './MChonKhoangNgay'
import {
  PTTT,
  dongCuaPhieu,
  donPosCua,
  giamThuePhieu,
  hdFabi,
  khachBillCua,
  ptttCua,
  soXb,
  theoDon,
  POS_OK_MAU,
  POS_LOI_MAU,
  MON_POS,
  type XPos,
  BAN_TAY,
  hangTay,
  mauTay,
  NGOAI_POS,
  phieuPosKeToan,
} from '../../modules/ban-hang/ChungTuBanHang'
import { soFabi } from '../../modules/ban-hang/so-fabi'
import { MChungTu } from './MChungTu'
import { giamThueHang } from '../../modules/ban-hang/giam-thue'
import { HopXemHd, cauHinhHddt, type HdDaXuat } from '../../modules/ban-hang/hddt'
import { thuPosCua } from '../../modules/tien/thu-pos'
import { ctTtCon, dsTtCon, useDaXoa } from '../generic/daXoa'
import { DS_TT_THU, MDsChungTuChuan, MDsDongPhieu, HangTabsBanHang, TEN_TT_THU, ttThuCua, type TtThu } from './MDsChungTuChuan'
import { quayLaiMobile } from './quayLai'
import { MButToan } from './MButToan'
import { capPhieu } from './capButToan'
import type { Dong } from '../generic/gen'
import { Dg, DgThamChieu, HangBanXem, MBanHangTay, layVeTabTay } from './MBanHangTay'
import { trangThaiXuatPos, useTaoXkbh } from '../../modules/ban-hang/taoXkbh'
import { useDsPhieuXdl } from '../../modules/kho/xuat-dinh-luong'
import { NUT, diSua } from '../../modules/kho/HopXuatDinhLuong'
import { DI_XDL } from '../../modules/ban-hang/xdl-ban-tay'
import { MTamChonXkbh, MTamChuaXuatXkbh, MTamTienTrinhXkbh } from './MTamXkbh'

type KhoaLoc = 'cn' | 'kh' | 'kenh' | 'pttt' | 'hang' | 'tonKho' | 'trangThai' | 'monBan' | 'nguyenNhan' | 'tt' | 'hd'
const LOC_TRONG: Record<KhoaLoc, string> = { cn: '', kh: '', kenh: '', pttt: '', hang: '', tonKho: '', trangThai: '', monBan: '', nguyenNhan: '', tt: '', hd: '' }

/** Phiếu thu còn của đơn POS và số đã thu, như phiếu web: phiếu thu tự sinh là thu đủ, phiếu thu lập thêm trên web cộng dồn (T1162, T1176).
 *  Truyền dòng đã áp phần sửa (apSua) để có phiếu thu lập thêm */
function thuCuaDon(r: Row) {
  const tong = Number(r.tong ?? 0)
  const tuSinh = ctTtCon({ ...r, _ctTt: thuPosCua(String(r.id)) }), them = dsTtCon(r)
  const daThu = tuSinh ? tong : Math.min(tong, them.reduce((a, c) => a + c.tien, 0))
  return { ds: [...(tuSinh ? [tuSinh] : []), ...them], daThu, tt: ttThuCua(daThu, tong) }
}

/** Gói Plus (T831): web gộp chứng từ FABi và lập tay vào màn 3.1.1 Bán hàng (T753). Điện thoại tách 2 mục: Bán hàng POS giữ chứng từ FABi,
 *  mục Bán hàng (?tay=1) mở chứng từ lập tay, nhập Excel của 3.1.1, chung dữ liệu với web.
 *  Danh sách, chi tiết của mục Bán hàng theo khuôn xem phiếu mua, có Trả lại, Xuất HĐĐT (T833); lập, sửa theo form chung */
export const MXuatBanPos: FC<ScreenProps> = ({ sc, mod }) => {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const { s } = useSession()
  const scTay = useMemo(() => ({ ...sc, ten: 'Bán hàng', voucher: { ...BAN_TAY, rowsMau: () => mauTay().map(r => hangTay(r, false)) } }), [sc])
  // Pro cùng nguồn chứng từ lập tay với Plus và web (T1172); mã toàn số là đơn FABi, về Bán hàng POS
  const maPos = s.goi === 'PR' && /^\d+$/.test(id ?? '')
  if (s.goi === 'PL' || (s.goi === 'PR' && !maPos)) {
    if (id === 'moi' || sp.get('sua') === '1') return <MChungTu sc={scTay} mod={mod} />
    if (id !== undefined || sp.get('tay') === '1') return <BanTayPlus sc={sc} mod={mod} idMo={id} />
  }
  return <MXuatBanPosFabi sc={sc} mod={mod} />
}

/** Chứng từ bán hàng lập tay gói Plus: cùng nguồn với web (phiếu lập thêm, mẫu, nhập Excel), mới nhất trước */
const BanTayPlus: FC<ScreenProps & { idMo?: string }> = ({ sc, mod, idMo }) => {
  const { s } = useSession()
  const tyLe = gtgtTyLe(s)
  const { ban, laDaXoa, phieuMoi, apSua } = useDaXoa(`${mod.key}/${sc.slug}`)
  const rows = useMemo(() => {
    const t = (r: Row) => { const [d, g = ''] = String(r.ngay).split(' '); return docNgay(d).getTime() + (Number(g.slice(0, 2)) * 60 + Number(g.slice(3, 5)) || 0) * 60000 }
    return [...phieuMoi, ...mauTay()].map(apSua).map(r => hangTay(r, tyLe)).filter(r => !laDaXoa(r.id))
      .map((r, i) => ({ r, i, t: t(r) })).sort((a, b) => b.t - a.t || a.i - b.i).map(x => x.r)
  }, [ban, tyLe])   // eslint-disable-line react-hooks/exhaustive-deps
  return <MBanHangTay sc={{ ...sc, ten: 'Bán hàng', voucher: BAN_TAY }} mod={mod} rows={rows} duong={`/app/${mod.key}/${sc.slug}`} tabTay idMo={idMo} />
}

const MXuatBanPosFabi: FC<ScreenProps> = ({ sc, mod }) => {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const { ban, laDaXoa, apSua } = useDaXoa(`${mod.key}/${sc.slug}`)
  const tyLe = gtgtTyLe(s)   // GTGT theo % doanh thu: Giảm thuế GTGT thay VAT (T163, T450)
  const kieu = kieuGhiSoDv(s)
  const laStd = s.goi === 'S'
  const cnChon = cuaHangHienTai(s)

  // Khoảng ngày lọc
  const [thoiGian, setThoiGian] = useState<KhoangNgay>(() => thangNay())
  // Ô lọc như danh sách Bán hàng POS trên web (T570); chuỗi rỗng là tất cả
  const [tim, setTim] = useState('')
  const [loc, setLoc] = useState<Record<KhoaLoc, string>>(LOC_TRONG)
  const [moLoc, setMoLoc] = useState(false)
  const [moChon, setMoChon] = useState<KhoaLoc | null>(null)
  const [moChuaXuat, setMoChuaXuat] = useState(false)
  const [moChonXkbh, setMoChonXkbh] = useState(false)
  // Lập chứng từ ở tab Bán hàng xong bấm Đóng thì về lại tab Bán hàng (T833)
  useEffect(() => { if (layVeTabTay()) nav('?tay=1', { replace: true }) }, [])   // eslint-disable-line react-hooks/exhaustive-deps
  // Tấm chi tiết đơn
  const [donDangXem, setDonDangXem] = useState<Row | null>(null)
  const [moThu, setMoThu] = useState(false)
  const [tabCt, setTabCt] = useState<'ct' | 'ht'>('ct')
  const [xemHd, setXemHd] = useState(false)   // xem hoá đơn điện tử FABi như web (T835, theo T802)

  // Tạo xuất kho BH và dải cảnh báo chưa xuất kho: mọi gói như web, ẩn khi đang xem đơn Chưa đồng bộ (T1176)
  const coXkbh = loc.trangThai !== 'chua-db'
  const dsXdl = useDsPhieuXdl()
  const xuatPos = useMemo(() => trangThaiXuatPos(dsXdl), [dsXdl])

  // Danh sách chứng từ theo cách đồng bộ FABi
  const tatCa = useMemo(() => {
    return DAILY.filter(x => x.date.getMonth() >= 8)
      .slice()
      .reverse()
      .flatMap(x => theoDon(x).reverse())   // FABi kéo chi tiết theo hoá đơn (T247)
      .map((x, i) => {
        const id = String(i)
        const xp = xuatPos.get(id)
        return {
          id,
          so: soXb(x.seed),   // số chứng từ kế toán dãy XB; mã hoá đơn FABi ở maHd (T897)
          maHd: soFabi(`fabi-${x.seed}`),
          ngay: dmy(x.date),   // chứng từ chỉ ghi ngày, không ghi giờ phút (T823)
          gio: x.gio,
          thang: x.date.getMonth() + 1,
          cn: cnTen(x.cn),
          x,
          kenh: x.kenh,
          dienGiai:
            x.loai === 'don'
              ? `Hoá đơn FABi ${x.kenh.toLowerCase()} ${x.gio} ngày ${dmy(x.date).slice(0, 5)}`
              : `Doanh thu ${x.kenh.toLowerCase()} ${x.don} đơn POS ngày ${dmy(x.date).slice(0, 5)}`,
          doiTuong: khachBillCua(x, i),   // khách trên bill POS như web, đơn vị lấy hoá đơn ở Thông tin VAT (T1162)
          tien: x.dt,
          thue: tyLe ? 0 : x.vat,
          giamThue: tyLe ? giamThuePhieu(x) : 0,
          tong: tyLe ? x.dt - giamThuePhieu(x) : x.dt + x.vat,
          nguon: 'FABi',
          tt: i < 3 ? 'nhap' : 'ghi',
          ngayTao: `${dmy(x.date)} 23:30`,
          nguoiTao: 'Hệ thống',
          mon: dongCuaPhieu(x).map(d => ({ ma: d.ma, ten: d.ten, tonKho: Boolean(d.tonKho) })),   // lọc theo hàng hoá, tồn kho, tìm theo tên món
          _xuatTt: xp?.tt ?? ('khong' as const),
          _xuatLyDo: xp?.lyDo ?? '',
        }
      })
  }, [tyLe, xuatPos])

  const rows = useMemo(() => tatCa.filter(r => !laDaXoa(r.id)).map(r => ({ ...r, ttThu: thuCuaDon(apSua(r)).tt })), [tatCa, ban])   // eslint-disable-line react-hooks/exhaustive-deps
  const { ttKho, setTtKho, taoXkbh } = useTaoXkbh(rows, dsXdl, r => String(r.x?.cn ?? ''))

  const dsChuaXuat = useMemo(() => {
    return rows.filter(r => {
      if (r._xuatTt !== 'chua') return false
      const d = r.x?.date instanceof Date ? r.x.date : docNgay(r.ngay)
      if (!trongKhoang(d, thoiGian)) return false
      if (cnChon && r.x?.cn !== cnChon.id) return false
      if (loc.cn && r.x?.cn !== loc.cn) return false
      return true
    })
  }, [rows, thoiGian, cnChon, loc.cn])

  const idsTheoKhoang = (cn: string, khoang: KhoangNgay) =>
    rows
      .filter(r => {
        if (r._xuatTt !== 'chua' && r._xuatTt !== 'da') return false
        if (cn && r.x?.cn !== cn) return false
        const d = r.x?.date instanceof Date ? r.x.date : docNgay(String(r.ngay))
        return trongKhoang(d, khoang)
      })
      .map(r => String(r.id))

  // Chỗ sửa của chứng từ kẹt đầu tiên theo đúng lý do, cùng bảng với web: khớp mã hàng, công thức, ĐVT (T1176)
  const loaiKet = dsXdl.find(p => !p.btId && p.posSo === ttKho?.loi[0]?.so)?.dong.find(m => m.lyDo && m.lyDo.loai <= 4)?.lyDo?.loai ?? 2

  // Lọc theo khoảng ngày, ô tìm, các ô chọn; cửa hàng chọn trên thanh trên thì bỏ ô Cửa hàng
  const list = useMemo(() => {
    const q = fold(tim.trim())
    return rows.filter(r => {
      const d = r.x?.date instanceof Date ? r.x.date : docNgay(r.ngay)
      if (!trongKhoang(d, thoiGian)) return false
      if (cnChon && r.x?.cn !== cnChon.id) return false
      if (loc.cn && r.x?.cn !== loc.cn) return false
      if (loc.kh && r.doiTuong !== loc.kh) return false
      if (loc.kenh && r.kenh !== loc.kenh) return false
      if (loc.pttt && !ptttCua(r.x).includes(loc.pttt)) return false
      if (loc.tt && r.ttThu !== loc.tt) return false
      if (loc.hd && Boolean(donPosCua(r.x as XPos).hoaDon) !== (loc.hd === 'da')) return false
      if (loc.hang && !r.mon.some(m => m.ma === loc.hang)) return false
      if (loc.tonKho && !r.mon.some(m => m.tonKho === (loc.tonKho === 'co'))) return false
      if (q && !fold(`${r.so} ${r.maHd} ${r.dienGiai} ${r.mon.map(m => m.ten).join(' ')}`).includes(q)) return false
      return true
    })
  }, [rows, thoiGian, cnChon, loc, tim])

  // Lựa chọn từng ô; khách hàng, kênh lấy từ chính các chứng từ như web (T116)
  const tuDs = (ds: string[]) => [...new Set(ds.filter(Boolean))].map(v => ({ k: v, ten: v }))

  const rowsPosOk = useMemo(() => {
    return POS_OK_MAU.map(([soCt, soHd, ngay, cn, maMon, sl, pttt], i) => {
      const infoMon = MON_POS[maMon] ?? [maMon, 'Cốc', 0]
      const dt = (infoMon[2] || 0) * sl
      const tong = Math.round(dt * 1.08)
      return {
        id: `pos_ok_${i + 1}`,
        soCt,
        soFabi: soHd,
        so: soHd,
        ngay,
        gio: ngay.split(' ')[1] || '',
        cn,
        maMon,
        tenMon: infoMon[0],
        dvt: infoMon[1],
        sl,
        pttt,
        dt,
        tong,
        tien: tong,
      }
    })
  }, [])

  const rowsPosLoi = useMemo(() => {
    const LY_MAP: Record<string, string> = {
      hang: 'Món chưa có trong danh mục',
      pttt: 'PTTT chưa map tài khoản',
      kho: 'Chưa chọn kho xuất',
      khoa: 'Kỳ đã khoá sổ',
    }
    return POS_LOI_MAU.map(([soHd, ngay, cn, maMon, sl, pttt, lyDo, chiTiet], i) => {
      const infoMon = MON_POS[maMon] ?? [maMon, 'Cốc', 0]
      const dt = (infoMon[2] || 0) * sl
      const tong = Math.round(dt * 1.08)
      const lyDoTieuDe = LY_MAP[lyDo] ?? 'Lỗi đồng bộ'
      return {
        id: `pos_loi_${i + 1}`,
        soFabi: soHd,
        so: soHd,
        ngay,
        gio: ngay.split(' ')[1] || '',
        cn,
        maMon,
        tenMon: infoMon[0],
        dvt: infoMon[1],
        sl,
        pttt,
        tong,
        tien: tong,
        lyDo,
        lyDoTieuDe,
        lyDoChiTiet: chiTiet,
      }
    })
  }, [])

  const dsMonBan = useMemo(() => {
    const set = new Set<string>()
    rowsPosOk.forEach(m => set.add(m.tenMon))
    rowsPosLoi.forEach(m => set.add(m.tenMon))
    return Array.from(set).map(ten => ({ k: ten, ten }))
  }, [rowsPosOk, rowsPosLoi])

  const dsNguyenNhan = useMemo(() => {
    const map = new Map<string, string>()
    rowsPosLoi.forEach(m => {
      if (!map.has(m.lyDoTieuDe)) map.set(m.lyDoTieuDe, m.lyDoTieuDe)
    })
    return Array.from(map.entries()).map(([k, ten]) => ({ k, ten }))
  }, [rowsPosLoi])

  const oLoc = useMemo(() => {
    const o: { k: KhoaLoc; nhan: string; tieuDe: string; tatCa: string; ds: { k: string; ten: string }[]; tim?: boolean }[] = [
      // Gói Standard không lọc theo trạng thái Đã, Chưa đồng bộ (T717)
      ...(s.goi === 'S' ? [] : [{ k: 'trangThai' as KhoaLoc, nhan: 'Trạng thái', tieuDe: 'Chọn trạng thái', tatCa: 'Tất cả trạng thái', ds: [{ k: 'da-db', ten: 'Đã đồng bộ' }, { k: 'chua-db', ten: 'Chưa đồng bộ' }] }]),
      { k: 'monBan', nhan: 'Món bán', tieuDe: 'Chọn món bán', tatCa: 'Tất cả món bán', ds: dsMonBan, tim: true },
      { k: 'kh', nhan: 'Khách hàng', tieuDe: 'Chọn khách hàng', tatCa: 'Tất cả khách hàng', ds: tuDs(rows.map(r => String(r.doiTuong ?? ''))) },
      { k: 'kenh', nhan: 'Kênh', tieuDe: 'Chọn kênh bán hàng', tatCa: 'Tất cả kênh', ds: tuDs(rows.map(r => String(r.kenh ?? ''))) },
      { k: 'tt', nhan: 'Trạng thái thanh toán', tieuDe: 'Trạng thái thanh toán', tatCa: 'Tất cả', ds: DS_TT_THU },
      { k: 'hd', nhan: 'Hoá đơn điện tử', tieuDe: 'Trạng thái hoá đơn', tatCa: 'Tất cả', ds: [{ k: 'da', ten: 'Đã xuất HĐĐT' }, { k: 'chua', ten: 'Chưa xuất HĐĐT' }] },
      { k: 'pttt', nhan: 'Phương thức thanh toán', tieuDe: 'Chọn phương thức thanh toán', tatCa: 'Tất cả phương thức', ds: PTTT.map(([, t]) => ({ k: t, ten: t })) },
      { k: 'hang', nhan: 'Hàng hoá', tieuDe: 'Chọn hàng hoá', tatCa: 'Tất cả hàng hoá', ds: HANG.map(h => ({ k: h.ma, ten: `${h.ma} - ${h.ten}` })), tim: true },
      { k: 'tonKho', nhan: 'Tồn kho', tieuDe: 'Theo dõi tồn kho', tatCa: 'Tất cả', ds: [{ k: 'co', ten: 'Có theo dõi tồn kho' }, { k: 'khong', ten: 'Không theo dõi tồn kho' }] },
    ]
    if (loc.trangThai === 'chua-db') {
      o.splice(2, 0, { k: 'nguyenNhan', nhan: 'Nguyên nhân', tieuDe: 'Chọn nguyên nhân lỗi', tatCa: 'Tất cả nguyên nhân', ds: dsNguyenNhan })
    }
    if (!cnChon) o.unshift({ k: 'cn', nhan: 'Kho/CN', tieuDe: 'Chọn cửa hàng', tatCa: 'Tất cả cửa hàng', ds: CUA_HANG.map(c => ({ k: c.id, ten: c.ten })) })
    return o
  }, [rows, cnChon, dsMonBan, dsNguyenNhan, loc.trangThai, s.goi])
  const oDangMo = oLoc.find(o => o.k === moChon)
  // Chip ghi ngắn: hàng hoá chỉ hiện mã
  const tenChip = (o: (typeof oLoc)[number]) => !loc[o.k] ? 'Tất cả' : o.k === 'hang' ? loc.hang : o.ds.find(d => d.k === loc[o.k])?.ten ?? 'Tất cả'
  const dangLoc = Boolean(tim.trim()) || Object.values(loc).some(Boolean)

  const pad = (n: number) => String(n).padStart(2, '0')
  const chuoiKhoangNgay = `${pad(thoiGian.tu.getDate())}/${pad(thoiGian.tu.getMonth() + 1)} – ${pad(thoiGian.den.getDate())}/${pad(thoiGian.den.getMonth() + 1)}/${thoiGian.den.getFullYear()}`
  const nhanCn = cnChon ? cnChon.ten : (loc.cn ? CUA_HANG.find(c => c.id === loc.cn)?.ten ?? 'Kho/CN: Tất cả' : 'Kho/CN: Tất cả')

  const chipsLoc = useMemo(() => {
    const arr: ReactNode[] = []
    arr.push(<span key="kn" className="m-chip-xem">{chuoiKhoangNgay}</span>)
    arr.push(<span key="cn" className="m-chip-xem">{cnChon ? nhanCn : `Kho/CN: ${loc.cn ? CUA_HANG.find(c => c.id === loc.cn)?.ten ?? 'Tất cả' : 'Tất cả'}`}</span>)
    if (loc.trangThai) arr.push(<span key="trangThai" className="m-chip-xem">Trạng thái: {loc.trangThai === 'da-db' ? 'Đã đồng bộ' : 'Chưa đồng bộ'}</span>)
    if (loc.monBan) arr.push(<span key="monBan" className="m-chip-xem">Món: {loc.monBan}</span>)
    if (loc.nguyenNhan) arr.push(<span key="nguyenNhan" className="m-chip-xem">Lỗi: {loc.nguyenNhan}</span>)
    if (loc.kh) arr.push(<span key="kh" className="m-chip-xem">Khách: {loc.kh}</span>)
    if (loc.kenh) arr.push(<span key="kenh" className="m-chip-xem">Kênh: {loc.kenh}</span>)
    if (loc.tt) arr.push(<span key="tt" className="m-chip-xem">{TEN_TT_THU[loc.tt as TtThu]}</span>)
    if (loc.hd) arr.push(<span key="hd" className="m-chip-xem">{loc.hd === 'da' ? 'Đã xuất HĐĐT' : 'Chưa xuất HĐĐT'}</span>)
    if (loc.pttt) arr.push(<span key="pttt" className="m-chip-xem">Phương thức: {loc.pttt}</span>)
    if (loc.hang) arr.push(<span key="hang" className="m-chip-xem">Hàng: {loc.hang}</span>)
    if (loc.tonKho) arr.push(<span key="tonKho" className="m-chip-xem">{loc.tonKho === 'co' ? 'Có tồn kho' : 'Không tồn kho'}</span>)
    return arr
  }, [chuoiKhoangNgay, cnChon, nhanCn, loc])

  // Mở đơn xem chi tiết
  const xemDon = (r: Row) => {
    setDonDangXem(r)
    setTabCt('ct')
    setXemHd(false)
  }

  // Dòng món của đơn đang xem (T780)
  const dsMon = useMemo(() => {
    if (!donDangXem?.x) return []
    const x = donDangXem.x as XPos
    const dong0 = dongCuaPhieu(x)
    if (!tyLe) return dong0
    return dong0.map(d => ({ ...d, giamThue: giamThueHang(d.dtTruocThue, d.ma) }))
  }, [donDangXem, tyLe])

  // Bút toán gói Pro (T1172): doanh thu, thuế theo từng món; giá vốn ghi ở phiếu Xuất kho bán hàng (QD154)
  const capPos = useMemo(() => {
    const r = donDangXem && kieu === 'noco' ? phieuPosKeToan(tyLe).find(x => x.id === String(donDangXem.id)) : undefined
    return r ? capPhieu({ s, mod, sc, cfg: NGOAI_POS, row: r, dong: r._dong as Dong[] }) : []
  }, [donDangXem, kieu, tyLe, s, mod, sc])

  // Thông tin bổ trợ cho đơn đang xem
  const tenKhoDon = useMemo(() => {
    if (!donDangXem) return ''
    return CUA_HANG.find(c => c.ten === donDangXem.cn)?.kho[0] ?? 'Kho mặc định'
  }, [donDangXem])

  // Đơn hàng POS, khách lấy hoá đơn GTGT, hoá đơn điện tử: cùng nguồn với chi tiết web (T651)
  const dp = useMemo(() => (donDangXem?.x ? donPosCua(donDangXem.x as XPos) : null), [donDangXem])
  // Chứng từ kèm hoá đơn FABi như dòng danh sách web (hdFabi): mở được hộp Xem hoá đơn của web
  const ctHd = useMemo(() => (donDangXem?.x ? { ...donDangXem, ...hdFabi(donDangXem.x as XPos, tyLe) } : null), [donDangXem, tyLe])
  const hdPos = ctHd?._hdPos as HdDaXuat | undefined
  const coXemHd = s.goi !== 'S' && Boolean(hdPos) && cauHinhHddt(s).bat   // như web: Standard chỉ hiện số (T1162)
  const tongDon = Number(donDangXem?.tong ?? 0)
  const { ds: dsThu, daThu, tt: ttThu } = thuCuaDon(donDangXem ? apSua(donDangXem) : {} as Row)
  // Nút Thanh toán ở chân như Thu tiền ngay trên web: gói Plus, Pro; gói Standard không có (T1073, T1176)
  const conThu = Math.max(0, tongDon - daThu)
  const coThuTien = !laStd && conThu > 0
  const lapThu = (tt: ThongTinTt) => {
    if (!donDangXem) return
    setMoThu(false)
    const so = lapPhieuThuBan(tt, s, {
      man: `${mod.key}/${sc.slug}`, row: apSua(donDangXem), xdl: soXdlDon ? { so: soXdlDon, to: `${DI_XDL}/${donDangXem.id}` } : undefined,
    })
    toast(`Đã lập ${so}, thu ${money(tt.soTien)} đ`)
  }
  // Tham chiếu như phiếu Bán hàng: phiếu thu đứng đầu, rồi phiếu Xuất kho bán hàng
  const soXdlDon = dsXdl.find(p => !p.btId && p.posId === donDangXem?.id)?.so
  const dsThamChieu = [
    ...dsThu.map(c => ({ so: c.so, ten: 'Chứng từ thu tiền', mo: () => nav(`/app/tien/2-1-1/${c.id}`) })),
    ...(soXdlDon ? [{ so: soXdlDon, ten: 'Xuất kho bán hàng', mo: () => nav(`${DI_XDL}/${donDangXem!.id}`) }] : []),
  ]

  // T716: mỗi thẻ là một hoá đơn POS: Mã hoá đơn POS, khách hàng · cửa hàng; bên phải Tổng tiền đậm, trạng thái thanh toán (T1176)
  const listDong = useMemo(() => {
    return list.map(r => {
      const dp = r.x ? donPosCua(r.x as XPos) : null
      const khach = r.doiTuong
      return {
        ...r,
        phieu: r,
        dongPhu: `${khach} · ${r.cn}`,   // ngày đã ở đầu thẻ ngày (T653)
        vat: Boolean(dp?.hoaDon),   // đã xuất HĐĐT tại máy POS: nhãn VAT trên số đơn như web (T802)
        laDongMon: false,
      }
    })
  }, [list])

  const listPosDaDb = useMemo(() => {
    if (loc.trangThai !== 'da-db') return []
    const q = fold(tim.trim())
    return rowsPosOk.filter(r => {
      const d = docNgay(r.ngay.split(' ')[0])
      if (!trongKhoang(d, thoiGian)) return false
      if (cnChon && r.cn !== cnChon.ten) return false
      if (loc.cn) {
        const cnTenChon = CUA_HANG.find(c => c.id === loc.cn)?.ten
        if (cnTenChon && r.cn !== cnTenChon) return false
      }
      if (loc.pttt && r.pttt !== loc.pttt) return false
      if (loc.monBan && r.tenMon !== loc.monBan) return false
      if (q && !fold(`${r.soFabi} ${r.soCt} ${r.tenMon} ${r.maMon} ${r.cn}`).includes(q)) return false
      return true
    }).map((r, i) => ({
      id: `pos_ok_${i}_${r.soFabi}_${r.maMon}`,
      so: r.soFabi,
      soFabi: r.soFabi,
      ngay: r.ngay,
      gio: r.gio,
      cn: r.cn,
      tenMon: r.tenMon,
      maMon: r.maMon,
      dvt: r.dvt,
      sl: r.sl,
      pttt: r.pttt,
      tien: r.tong,
      tong: r.tong,
      dienGiai: '',
      doiTuong: '',
      laDongMon: true,
      laLoi: false,
    }))
  }, [loc.trangThai, rowsPosOk, loc.cn, loc.pttt, loc.monBan, thoiGian, cnChon, tim])

  const listPosChuaDb = useMemo(() => {
    if (loc.trangThai !== 'chua-db') return []
    const q = fold(tim.trim())
    return rowsPosLoi.filter(r => {
      const d = docNgay(r.ngay.split(' ')[0])
      if (!trongKhoang(d, thoiGian)) return false
      if (cnChon && r.cn !== cnChon.ten) return false
      if (loc.cn) {
        const cnTenChon = CUA_HANG.find(c => c.id === loc.cn)?.ten
        if (cnTenChon && r.cn !== cnTenChon) return false
      }
      if (loc.pttt && r.pttt !== loc.pttt) return false
      if (loc.monBan && r.tenMon !== loc.monBan) return false
      if (loc.nguyenNhan && r.lyDoTieuDe !== loc.nguyenNhan) return false
      if (q && !fold(`${r.soFabi} ${r.tenMon} ${r.maMon} ${r.cn} ${r.lyDoTieuDe}`).includes(q)) return false
      return true
    }).map((r, i) => ({
      id: `pos_loi_${i}_${r.id}`,
      so: r.soFabi,
      soFabi: r.soFabi,
      ngay: r.ngay,
      gio: r.gio,
      cn: r.cn,
      tenMon: r.tenMon,
      maMon: r.maMon,
      dvt: r.dvt,
      sl: r.sl,
      pttt: r.pttt,
      tien: r.tong,
      tong: r.tong,
      lyDo: `${r.lyDoTieuDe} · ${r.lyDoChiTiet}`,
      dienGiai: '',
      doiTuong: '',
      laDongMon: true,
      laLoi: true,
    }))
  }, [loc.trangThai, rowsPosLoi, loc.cn, loc.pttt, loc.monBan, loc.nguyenNhan, thoiGian, cnChon, tim])

  const rowsHienThi = useMemo(() => {
    if (loc.trangThai === 'da-db') return listPosDaDb
    if (loc.trangThai === 'chua-db') return listPosChuaDb
    return listDong
  }, [loc.trangThai, listPosDaDb, listPosChuaDb, listDong])

  return (
    <>
      <MDsChungTuChuan
        tieuDe="Bán hàng"
        hangTabs={<HangTabsBanHang sc={sc} />}
        onQuayLai={() => quayLaiMobile(nav, '/app/nghiep-vu')}
        tuKhoa={tim}
        onTuKhoaChange={setTim}
        timPlaceholder="Số, diễn giải, tên hàng..."
        onMoLoc={() => setMoLoc(true)}
        coLoc={dangLoc}
        chipsLoc={chipsLoc}
        chuoiKhoangNgay={chuoiKhoangNgay}
        hienTien={true}
        theTongThem={coXkbh && dsChuaXuat.length > 0 ? () => (
          <button type="button" className="m-t827-canh" onClick={() => setMoChuaXuat(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17.5v.01" /></svg>
            <span className="nd"><b>{soLuong(dsChuaXuat.length)} chứng từ chưa xuất kho bán hàng</b><small>Bấm để xem lý do và tạo xuất kho</small></span>
            <span className="nut">Xem</span>
          </button>
        ) : undefined}
        onThem={coXkbh ? () => setMoChonXkbh(true) : undefined}
        nhanThem={coXkbh ? 'Tạo xuất kho BH' : undefined}
        rows={rowsHienThi}
        renderDong={(r, i) => {
          if (r.laDongMon) {
            return (
              <MDsDongPhieu
                key={r.id ?? i}
                so={r.soFabi}
                tieuDe={<span>{r.tenMon} <span className="m-ma">{r.maMon}</span></span>}
                soLuong={r.sl}
                dvt={r.dvt}
                dongPhu={`${r.soFabi} · ${r.cn} · ${String(r.ngay ?? '').split(' ')[0]}`}
                tien={Number(r.tong ?? 0)}
                hienTien={true}
                lyDo={r.lyDo}
                onClick={() => {}}
              />
            )
          }
          const xuatKho = r._xuatTt === 'chua' || r._xuatTt === 'da' ? r._xuatTt : 'khong'   // mọi gói, như cột Trạng thái xuất kho trên web (T1176)
          return (
            <MDsDongPhieu
              key={r.id ?? i}
              so={r.so}
              tieuDe={r.maHd ? `${r.so} · #${String(r.maHd).slice(-5)}` : String(r.so)}
              dongPhu={r.dongPhu}
              tien={Number(r.tong ?? 0)}
              hienTien={true}
              thanhToan={r.ttThu as TtThu}
              vat={Boolean(r.vat)}
              xuatKho={xuatKho}
              onClick={() => xemDon(r.phieu ?? r)}
            />
          )
        }}
        thongBaoTrong={loc.trangThai === 'chua-db' ? 'Không có dòng món lỗi chưa đồng bộ' : 'Không có đơn bán hàng POS'}
      />

      {/* Sheet bộ lọc nâng cao */}
      {moLoc && (
        <div className="m-loc-overlay" onClick={() => setMoLoc(false)}>
          <div className="m-loc-tam" onClick={e => e.stopPropagation()}>
            <div className="m-tam-keo" />
            <div className="m-loc-dau">
              <h2 className="m-loc-tieu-de">Bộ lọc</h2>
              <button type="button" className="m-loc-btn-dong" onClick={() => setMoLoc(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" />
              </button>
            </div>

            <div className="m-loc-than">
              {/* Dòng Thời gian (T571) */}
              <MChonKhoangNgay
                value={thoiGian}
                onChange={setThoiGian}
                nut={moLich => (
                  <div className="m-loc-dong" onClick={moLich}>
                    <div className="m-loc-dong-trai">
                      <span className="m-loc-dong-nhan">Thời gian</span>
                      <span className="m-loc-dong-tri">{dmy(thoiGian.tu)} - {dmy(thoiGian.den)}</span>
                    </div>
                    <Icon n="chevr" className="ic sm m-loc-dong-ic" />
                  </div>
                )}
              />

              {/* Các ô lọc từ T570 */}
              {oLoc.map(o => (
                <div
                  key={o.k}
                  className="m-loc-dong"
                  onClick={() => setMoChon(o.k)}
                >
                  <div className="m-loc-dong-trai">
                    <span className="m-loc-dong-nhan">{o.nhan}</span>
                    <span className="m-loc-dong-tri">{tenChip(o)}</span>
                  </div>
                  <Icon n="chevr" className="ic sm m-loc-dong-ic" />
                </div>
              ))}
            </div>

            <div className="m-loc-day">
              <button
                type="button"
                className="m-loc-btn-reset"
                onClick={() => {
                  setTim('')
                  setLoc(LOC_TRONG)
                  setThoiGian(thangNay())
                }}
              >
                Đặt lại
              </button>
              <button
                type="button"
                className="m-loc-btn-apply"
                onClick={() => setMoLoc(false)}
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sheet chọn của ô lọc đang mở */}
      {oDangMo && (
        <MChon
          mo
          onDong={() => setMoChon(null)}
          tieuDe={oDangMo.tieuDe}
          ds={[{ k: '', ten: oDangMo.tatCa }, ...oDangMo.ds]}
          chon={loc[oDangMo.k]}
          onChon={v => setLoc(l => ({ ...l, [oDangMo.k]: v, ...(oDangMo.k === 'trangThai' && v !== 'chua-db' ? { nguyenNhan: '' } : {}) }))}
          tim={oDangMo.tim}
        />
      )}

      {/* Chi tiết theo đúng khuôn chi tiết Bán hàng (T1176): thẻ đầu tổng tiền, thanh toán; thông tin chung; hoá đơn; hàng hoá.
          Đơn FABi chỉ xem nên chân chỉ có nút Thanh toán khi chưa thu đủ, không có Trả lại, Xuất HĐĐT (T1179) */}
      {donDangXem && (
        <div className="m-pb-man m-xp-mua m-t834-ct">
          <header className="m-pb-thanh-dau">
            <button type="button" className="m-pb-btn-back" onClick={() => setDonDangXem(null)} aria-label="Quay lại">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="m-pb-tieu-de">Bán hàng POS {donDangXem.so}</h2>
            <span className="m-pb-thanh-dau-phai" />
          </header>

          <div className="m-pb-noi-dung">
            <div className="m-t600-the-dau m-t655-dau">
              <div className="m-tc-xem-dong-cn">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>{donDangXem.cn}</span>
                <span className="m-tc-badge-nguon m-tc-xem-nguon">FABi</span>
              </div>
              <div className="m-t834-hang-tong">
                <div>
                  <div className="m-t600-tong-tien-nhan">Tổng tiền</div>
                  <div className="m-t600-tong-tien-so xanh">{money(tongDon)} đ</div>
                </div>
                <div className="m-t834-hd">
                  <span className={`m-t600-chip-tt ${dp?.hoaDon ? 'da' : 'chua'}`}>{dp?.hoaDon ? 'Đã xuất HĐĐT' : 'Chưa xuất HĐĐT'}</span>
                </div>
              </div>
              <div className="m-t600-khung-tt">
                <div className="m-t600-tt-tien-do-khu">
                  <div className="m-t600-tt-tien-do-hang">
                    <span>Thanh toán</span>
                    <span className={`m-t600-chip-tt ${ttThu}`}>{TEN_TT_THU[ttThu]}</span>
                  </div>
                  <div className="m-t600-tt-tien-do-hang">
                    <span>Đã thu</span>
                    <b>{money(daThu)} / {money(tongDon)}</b>
                  </div>
                  <div className="m-t600-thanh-tien-do">
                    <div className="m-t600-tien-do-fill" style={{ width: `${tongDon > 0 ? Math.round((daThu / tongDon) * 100) : 0}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {kieu === 'noco' && (
              <div className="m-pb-tabs" role="tablist">
                {([['ct', 'Chi tiết'], ['ht', 'Hạch toán']] as const).map(([k, ten]) => (
                  <button key={k} type="button" role="tab" aria-selected={tabCt === k} className={`m-pb-tab-btn${tabCt === k ? ' on' : ''}`} onClick={() => setTabCt(k)}>{ten}</button>
                ))}
              </div>
            )}
            {kieu === 'noco' && tabCt === 'ht' ? <MButToan cap={capPos} /> : <>
              <div className="m-pb-nhom">THÔNG TIN CHUNG</div>
              <div className="m-pb-the m-pb-the-gon m-t655-gon">
                <Dg nhan="Mã đơn POS">{donDangXem.maHd ? `#${String(donDangXem.maHd).slice(-5)}` : null}</Dg>
                <Dg nhan="Số đơn POS">{dp?.soDon}</Dg>
                <Dg nhan="Khách hàng" dam>{donDangXem.doiTuong}</Dg>
                {/* Khách lấy hoá đơn của đơn POS, cùng nguồn với web; đơn không lấy hoá đơn thì ghi — (T1176) */}
                <Dg nhan="Mã số thuế">{dp?.khach?.mst || '—'}</Dg>
                <Dg nhan="Người giao dịch">{dp?.khach?.nguoiMua || '—'}</Dg>
                <Dg nhan="Ngày chứng từ">{donDangXem.ngay}</Dg>
                <Dg nhan="Kho xuất">{tenKhoDon}</Dg>
                <Dg nhan="Kênh bán hàng">{donDangXem.kenh}</Dg>
                <Dg nhan="Ghi chú">{donDangXem.dienGiai}</Dg>
                <DgThamChieu ds={dsThamChieu} />
              </div>

              {dp?.hoaDon && (
                <>
                  <div className="m-pb-nhom">THÔNG TIN HOÁ ĐƠN</div>
                  <div className="m-pb-the m-pb-the-gon m-t655-gon">
                    <Dg nhan="Số hoá đơn">{coXemHd ? <button type="button" className="m-t835-so-hd" onClick={() => setXemHd(true)}>{dp.hoaDon.so}<Icon n="chevr" className="ic sm" /></button> : dp.hoaDon.so}</Dg>
                    <Dg nhan="Ngày hoá đơn">{dp.hoaDon.ngay}</Dg>
                    <Dg nhan="Ký hiệu">{dp.hoaDon.kyHieu}</Dg>
                    {/* Tên đơn vị mua ghi trên hoá đơn VAT, cùng nguồn với ô Thông tin VAT trên web (T1020) */}
                    <Dg nhan="Thông tin VAT">{(ctHd?._khachHd as { tenDv?: string } | undefined)?.tenDv}</Dg>
                    <Dg nhan="Email">{dp.khach?.email || '—'}</Dg>
                  </div>
                </>
              )}

              <HangBanXem tyLe={tyLe} tong={tongDon} dong={dsMon.map(m => ({ ...m, tien: m.thanh, dt: m.dtTruocThue, giamThue: Number(m.giamThue) || 0 }))} />
            </>}
          </div>
          {coThuTien && (
            <div className="m-pb-day">
              <div className="m-pb-day-nut"><NutThanhToan onClick={() => setMoThu(true)} /></div>
            </div>
          )}
          <MThanhToanNgay
            mo={moThu}
            thu
            onDong={() => setMoThu(false)}
            soPhieu={String(donDangXem.so)}
            cuaHang={String(donDangXem.cn ?? '')}
            conNo={conThu}
            ngayMacDinh={String(donDangXem.ngay ?? '').split(' ')[0]}
            onLapPhieuChi={lapThu}
          />
          {xemHd && ctHd && hdPos && <HopXemHd s={s} r={ctHd} hd={hdPos} toast={toast} dienThoai onDong={() => setXemHd(false)} />}
        </div>
      )}

      {moChuaXuat && (
        <MTamChuaXuatXkbh
          ds={dsChuaXuat.map(r => ({
            id: String(r.id),
            so: `${r.so} · #${String(r.maHd).slice(-5)}`,
            tien: Number(r.tong ?? 0),
            phu: `${r.ngay} ${r.gio} · ${r.doiTuong}`,
            lyDo: String(r._xuatLyDo ?? ''),
          }))}
          phu={`${cnChon ? cnChon.ten : (loc.cn ? CUA_HANG.find(c => c.id === loc.cn)?.ten ?? 'Tất cả cửa hàng' : 'Tất cả cửa hàng')} · ${chuoiKhoangNgay}`}
          onDong={() => setMoChuaXuat(false)}
          onTao={ids => {
            setMoChuaXuat(false)
            taoXkbh(ids)
          }}
        />
      )}

      {moChonXkbh && (
        <MTamChonXkbh
          cnMd={cnChon?.id ?? loc.cn ?? ''}
          khoangMd={thoiGian}
          demSo={(cn, khoang) => idsTheoKhoang(cn, khoang).length}
          onDong={() => setMoChonXkbh(false)}
          onTao={(cn, khoang) => {
            setMoChonXkbh(false)
            taoXkbh(idsTheoKhoang(cn, khoang), true, true)
          }}
        />
      )}

      {ttKho && (
        <MTamTienTrinhXkbh
          {...ttKho}
          hetKhoang={Boolean(ttKho.ch)}
          nutSua={loaiKet === 2 ? undefined : NUT[loaiKet]}
          onDong={() => setTtKho(null)}
          onXem={() => {
            setTtKho(null)
            nav(DI_XDL)
          }}
          onSua={() => {
            setTtKho(null)
            nav(diSua(s.goi)[loaiKet])
          }}
        />
      )}
    </>
  )
}
