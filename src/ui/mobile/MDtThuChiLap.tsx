import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import { baoDaLuu, ganForm, huongDanDangChay } from '../../ui/huongDanForm'
import { quayLaiMobile } from './quayLai'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { duongDan } from '../../app/registry'
import { kieuGhiSoDv } from '../../app/plan'
import { bosungDinhKhoan, chuanChiTiet, COT_CHI_TIET, dinhKhoanThuChi, dsChiTiet, type CotChiTiet, loiDinhKhoanO, tkQuyCua } from '../../modules/tien/dinh-khoan-pro'
import { keKhaiCuaPhieuChi } from '../../modules/tien/phieu-chi-hoa-don'
import { chiTietTheoTk, heThongTk, locTkChiTiet } from '../../modules/danh-muc/he-thong-tk'
import { DM_THUE_SUAT, DS_LOAI_THUE_DONG } from '../../modules/danh-muc/thue-suat'
import { kyHieuDung } from '../../modules/ban-hang/hddt'
import { dongBoKk, dongKkMoi, tyLe, type DongKkHd } from '../generic/KeKhaiHoaDon'
import { cuaHangHienTai, useSession } from '../../app/session'
import { docSoTien, money } from '../format'
import { goSoVN, docSoVN } from '../OSoGo'
import { CUA_HANG, HOM_NAY, KHACH, LY_DO, NCC, NHAN_VIEN, TK_NGAN_HANG, dungCho } from '../../data/mock'
import { layChiNhanhNho } from '../ChonCuaHangTruoc'
import { MAN_KE_KHAI_MUA, soKeTiep, suaPhieu, thayPhieuLienKet, themPhieu, ghiNhatKy } from '../generic/daXoa'
import { MAN_THU_CHI, QUY_TIEN, TEN_CT_TT, TIEN_TO_CT_TT } from '../generic/ChungTuForm'
import { doanLyDoThuChi, dongCua, quyCuaCq, tkTheoLyDo, ttNghiepVu, type Dong } from '../generic/gen'
import { useDongChungTu } from '../generic/VoucherScreen'
import { theoLoai } from '../generic/nhom'
import { MChon } from './MChon'
import { soDuQuy } from './MThanhToanNgay'
import { Icon } from '../Icon'
import { MThanhCong, type DongTomTat } from './MThanhCong'
import { addCatalogRow, getAllCatalogRows, getDmMeta, laLyChiPhi, laLyPhanBo, sinhMaKeTiep, useAddedCatalogRows } from '../generic/danhMucStore'
import { LichDon } from '../ChonNgay'
import { xongViecHuongDan } from '../../modules/home/HuongDan'
import { ghiTraNo, phieuMuaConNo, type TraNo } from '../generic/BangTraNoNcc'
import { useBanPhieu } from '../generic/daXoa'
import { MTraNoNcc } from './MTraNoNcc'
import { ThongBao } from '../ThongBao'
import { chanLuuPhieu } from '../../app/khoa-so'

export interface MDtThuChiLapProps extends ScreenProps {
  id?: string
  row?: Row
}

type OTk = 'tkNo' | 'tkCo' | CotChiTiet[0]
type DongChiTiet = Partial<Dong> & {
  ten: string
  sl: number
  gia: number
  tien: number
  moi?: boolean   // dòng vừa bấm Thêm dòng, nền xanh nhạt để phân biệt dòng đã có
}

interface DoiTuongDm {
  ma: string
  ten: string
  loai: string
  mst: string
  diaChi?: string
}

/** Địa chỉ mẫu theo mã đối tượng để ô Địa chỉ tự điền; danh mục giả chưa có cột địa chỉ */
const DIA_CHI_DT: Record<string, string> = {
  NCC001: '12 Nguyễn Thị Định, An Phú, TP. Thủ Đức',
  NCC003: '158 Đinh Tiên Hoàng, Đa Kao, Quận 1, TP.HCM',
  NCC005: 'Ấp Chợ Cũ, An Nhơn Tây, Củ Chi, TP.HCM',
  NCC006: '228 Cộng Hoà, Phường 12, Tân Bình, TP.HCM',
  NCC007: '72 Hai Bà Trưng, Bến Nghé, Quận 1, TP.HCM',
  KL: 'Bán lẻ tại quầy',
  KH004: '88 Nguyễn Huệ, Bến Nghé, Quận 1, TP.HCM',
  SPF: 'Tầng 17 Saigon Centre, 67 Lê Lợi, Quận 1',
  NV002: 'Bộ phận Kế toán',
  NV004: 'Cửa hàng trưởng Lê Lợi',
}

const vietTatTenNcc = (ten: string) => {
  const words = ten.replace(/^(Công ty|Cơ sở|Hợp tác xã|HTX|Đại lý|Doanh nghiệp)\s+(TNHH|CP|Cổ phần)?\s*/i, '').trim().split(/\s+/)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return ten.slice(0, 2).toUpperCase()
}

/** Danh sách chọn đối tượng đọc từ danh mục Đối tượng (1.5), gồm cả đối tượng vừa thêm trong phiên */
const dsDoiTuongDm = (): DoiTuongDm[] => getAllCatalogRows('1.5').map(d => {
  const ma = String(d.ma ?? '')
  const loai = String(d.loai ?? '')
  return { ma, ten: String(d.ten ?? ''), loai, mst: String(d.mst ?? ''), diaChi: d.diaChi ? String(d.diaChi) : DIA_CHI_DT[ma] }
})

export const MDtThuChiLap: FC<MDtThuChiLapProps> = ({ sc, mod, id, row: rowProp }) => {
  const { s, toast } = useSession()
  const [chanKhoa, setChanKhoa] = useState<ReturnType<typeof chanLuuPhieu>>(null)   // tháng đã khoá sổ (T478)
  const nav = useNavigate()
  const path = duongDan(mod, sc)
  const [sp] = useSearchParams()
  const formRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (formRef.current) return ganForm(formRef.current, () => nav(path, { replace: true }))
  }, [path, nav])

  const { rows, cfg } = useDongChungTu(sc, mod)
  const manKey = `${mod.key}/${sc.slug}`
  const row = rowProp ?? (id && id !== 'moi' ? rows.find(r => String(r.id) === String(id)) : undefined)
  const dangSua = Boolean(id && id !== 'moi' && row)
  // Sao chép từ màn xem (T539): phiếu mới mang nội dung phiếu gốc, trừ số phiếu, ngày, thẻ chi phí
  const loc = useLocation()
  const saoChep = !row ? (loc.state as { saoChep?: Row } | null)?.saoChep : undefined
  const dienSan = !row ? (loc.state as {
    dienSan?: {
      loai: string
      quy: string
      ngay: string
      soTien: number
      doiTuong: string
      diaChi?: string
      nguoiGiaoDich?: string
      lyDo?: string
      dienGiai?: string
      thamChieuSo?: string
      thamChieuDi?: string
      veGoc?: string
      manMua?: string
      idMua?: string
      soMua?: string
      dsTtCu?: { id: string; so: string; loai: string; tien: number; ngay?: string; quy?: string }[]
    }
  } | null)?.dienSan : undefined
  const goc = row ?? saoChep
  const dongHoacHuy = () => {
    if (dienSan?.veGoc) {
      nav(dienSan.veGoc, { replace: true })
      return
    }
    quayLaiMobile(nav, dangSua ? `${path}/${id}` : path)
  }
  // Lý do, người giao dịch đoán như màn xem phiếu để sửa, sao chép không bị trống
  // Dòng chi tiết của phiếu như màn xem: phiếu mẫu chưa có _dong thì sinh theo số phiếu
  const dongGoc = (r: Row) => (r._dong as DongChiTiet[] | undefined) ?? dongCua(theoLoai(cfg, String(r.loai ?? '')), `${sc.code ?? sc.slug}-${r.id}`) as DongChiTiet[]
  const lyDoGoc = (r?: Row) => !r ? '' : String(r._lyDo ?? dongGoc(r)[0]?.ly ?? doanLyDoThuChi(String(r.loai ?? ''), String(r.dienGiai || '')) ?? '')
  const nguoiGoc = (r?: Row) => !r ? '' : String(r._nguoiGiao ?? r._nguoi ?? ttNghiepVu(r).nguoi ?? '')
  const loaiUrl = sp.get('loai') || 'chi'
  const [loai, setLoai] = useState<string>(() => dienSan?.loai ?? (goc?.loai ? String(goc.loai) : loaiUrl))

  const isChi = loai === 'chi' || loai === 'unc'
  const isThu = loai === 'thu' || loai === 'bc'
  const isCq = loai === 'cq'
  // Gói Pro: TK Nợ, TK Có và chi tiết đi kèm nhập ở từng dòng, cùng quy tắc với web (T1178)
  const proTk = kieuGhiSoDv(s) === 'noco'
  /** Phiếu Pro đã lưu, phiếu mẫu, phiếu sao chép: giữ tài khoản, chi tiết của dòng, thiếu thì bổ sung như web */
  const napPro = (ds: DongChiTiet[], r: Row): DongChiTiet[] => bosungDinhKhoan(ds as Dong[], r, s)
  const CT_DONG = (d: DongChiTiet) => Object.fromEntries(COT_CHI_TIET.map(([k]) => [k, d[k] ?? '']))
  /** Tiền phiếu chưa gồm thuế: phiếu chi có hoá đơn thì tổng phiếu gồm cả tiền thuế, tiền ở Chi tiết thì không */
  const tienGoc = (r: Row) => proTk && r._coHd ? dongGoc(r).reduce((a, d) => a + (Number(d.tien) || 0), 0) : Number(r.tong) || Number(r.tien) || 0

  const cnNhoId = layChiNhanhNho()
  const cnNhoTen = CUA_HANG.find(c => c.id === cnNhoId)?.ten
  const [cuaHang, setCuaHang] = useState<string>(() =>
    row?.cn ? String(row.cn) : (dangSua && goc?.cn ? String(goc.cn) : (cuaHangHienTai(s)?.ten || cnNhoTen || CUA_HANG[0].ten))
  )
  const [moChonCn, setMoChonCn] = useState(false)

  const [soTien, setSoTien] = useState<number>(() => {
    if (dienSan?.soTien) return Number(dienSan.soTien)
    if (goc) return tienGoc(goc)
    return 0
  })
  const [strTien, setStrTien] = useState<string>(() => (soTien > 0 ? money(soTien) : (dienSan?.soTien ? money(dienSan.soTien) : '')))

  const [quy, setQuy] = useState<string>(() => {
    if (dienSan?.quy) return dienSan.quy
    if (goc?._quy) return String(goc._quy)
    if (loai === 'unc' || loai === 'bc') {
      return TK_NGAN_HANG[0] ? `${TK_NGAN_HANG[0].nh.split(',')[0]} ${TK_NGAN_HANG[0].so}` : ''
    }
    if (loai === 'chi' || loai === 'thu') {
      const ch = CUA_HANG.find(c => c.ten === cuaHang || c.id === cuaHang) ?? CUA_HANG[0]
      return ch ? `Quỹ tiền mặt ${ch.ngan}` : ''
    }
    return ''
  })
  // T920: Quỹ đến cho phiếu chuyển quỹ
  const [denQuy, setDenQuy] = useState<string>(() => {
    if (goc?._denQuy) return String(goc._denQuy)
    return goc && isCq ? quyCuaCq(goc).den : ''   // phiếu mẫu chưa lưu Đến quỹ thì suy như web (T920)
  })
  const [loiDenQuy, setLoiDenQuy] = useState('')
  const [moChonDenQuy, setMoChonDenQuy] = useState(false)
  const [timDenQuy, setTimDenQuy] = useState('')

  const ngayHomNay = `${String(HOM_NAY.getDate()).padStart(2, '0')}/${String(HOM_NAY.getMonth() + 1).padStart(2, '0')}/${HOM_NAY.getFullYear()}`
  const [ngay, setNgay] = useState<string>(() => dienSan?.ngay ?? (row?.ngay ? String(row.ngay) : ngayHomNay))
  const [soCt, setSoCt] = useState<string>(() => {
    if (row?.so) return String(row.so)
    const pfx = isChi ? (loai === 'unc' ? 'BN' : 'PC') : isThu ? (loai === 'bc' ? 'BC' : 'PT') : 'CQ'
    return soKeTiep(manKey, `${pfx}2610-`)
  })

  // T526: Lập phiếu mới để trống các trường, chỉ giữ mặc định bắt buộc
  const [doiTuong, setDoiTuong] = useState<string>(() => dienSan?.doiTuong ?? (goc?.doiTuong ? String(goc.doiTuong) : goc ? '' : sp.get('dt') ?? ''))
  const [diaChi, setDiaChi] = useState<string>(() => dienSan?.diaChi ?? (goc?._diaChi || goc?.diaChi ? String(goc._diaChi || goc?.diaChi) : ''))
  const [nguoiGiaoDich, setNguoiGiaoDich] = useState<string>(() => dienSan?.nguoiGiaoDich ?? nguoiGoc(goc))

  const [lyDo, setLyDo] = useState<string>(() => {
    if (dienSan?.lyDo) return dienSan.lyDo
    if (!goc && sp.get('ly')) return LY_DO.find(x => x.ma === sp.get('ly'))?.ten ?? ''   // mở từ nút Thanh toán nhà cung cấp (?ly=CHI02, T718)
    return lyDoGoc(goc)
  })
  const [thangChiPhi, setThangChiPhi] = useState<string>(() => `Tháng ${goc?.thang || 10}/2026`)
  const [ghiChu, setGhiChu] = useState<string>(() => {
    if (dienSan?.dienGiai) return dienSan.dienGiai
    if (goc?._ghiChu) return String(goc._ghiChu)
    if (goc?.dienGiai) return String(goc.dienGiai)
    const ds = goc ? dongGoc(goc) : []
    return ds[0]?.ten ? String(ds[0].ten) : ''
  })
  const theCpDs = Array.isArray(row?._theCp) ? (row?._theCp as string[]) : []

  // Dòng chi tiết
  const [dsDong, setDsDong] = useState<DongChiTiet[]>(() => {
    if (dienSan) {
      const tien = dienSan.soTien || 0
      const dg = dienSan.dienGiai || 'Chi tiền mua hàng'
      const ly = dienSan.lyDo || 'Thanh Toán Công Nợ Nhà Cung Cấp'
      const isUnc = dienSan.loai === 'unc'
      if (proTk) return napPro([{ ten: dg, sl: 1, gia: tien, tien, ly, dt: dienSan.doiTuong || '', km: '', cv: '' }],
        { id: '', loai: dienSan.loai, cn: cuaHang, doiTuong: dienSan.doiTuong, _quy: quy, _lyDo: ly, _thamChieuDi: dienSan.thamChieuDi } as unknown as Row)
      return [{
        ten: dg,
        sl: 1,
        gia: tien,
        tien,
        ly,
        dt: dienSan.doiTuong || '',
        km: '',
        cv: '',
        tkNo: '331',
        tkCo: isUnc ? '1121' : '1111',
      }]
    }
    const ds = goc ? dongGoc(goc) : []
    if (ds.length > 0 && goc && proTk) {
      return napPro(ds.map(d => ({ ...CT_DONG(d), ten: d.ten || '', sl: d.sl || 1, gia: d.gia || soTien, tien: d.tien || soTien, ly: d.ly || lyDo, dt: d.dt || doiTuong, km: d.km || '', cv: d.cv || '', tkNo: d.tkNo, tkCo: d.tkCo })), { ...goc, _quy: quy })
    }
    if (ds.length > 0) {
      return ds.map(d => ({
        ten: d.ten || '',
        sl: d.sl || 1,
        gia: d.gia || soTien,
        tien: d.tien || soTien,
        ly: d.ly || lyDo,
        dt: d.dt || doiTuong,
        km: d.km || '',
        cv: d.cv || '',
        tkNo: d.tkNo || (isChi ? '242' : '1111'),
        tkCo: d.tkCo || (isChi ? '1111' : '131'),
      }))
    }
    // T650: phiếu mới luôn có sẵn 1 dòng chi tiết, diễn giải theo ghi chú
    return [{
      ten: ghiChu,
      sl: 1,
      gia: soTien,
      tien: soTien,
      ly: lyDo,
      dt: doiTuong,
      km: '',
      cv: '',
      ...(proTk ? {} : { tkNo: isChi ? '242' : '1111', tkCo: isChi ? '1111' : '131' }),   // Pro: điền theo lý do, đối tượng, quỹ ở dưới
    }]
  })

  // Pro: đổi lý do, đối tượng, quỹ thì Nợ, Có của mọi dòng tính lại như web, vẫn chọn lại được trên dòng; phiếu có sẵn giữ nguyên tới khi đổi
  const ganTk = (d: DongChiTiet, ly: string, dt = doiTuong, ep = false): DongChiTiet => {
    const tk = dinhKhoanThuChi({ loai, ly, doiTuong: dt, quy, s })
    return chuanChiTiet({ ...d, ly, ...(tk.tkNo ? { tkNo: tk.tkNo } : {}), ...(tk.tkCo ? { tkCo: tk.tkCo } : {}) } as Dong, dt, ep)
  }
  const truocTk = useRef(goc || dienSan ? { loai, lyDo, doiTuong, quy } : undefined)
  useEffect(() => {
    const cu = truocTk.current
    truocTk.current = { loai, lyDo, doiTuong, quy }
    if (!proTk || isCq || (cu && cu.loai === loai && cu.lyDo === lyDo && cu.doiTuong === doiTuong && cu.quy === quy)) return
    setDsDong(ds => ds.map(d => ganTk(d, cu?.lyDo === lyDo ? d.ly || lyDo : lyDo, doiTuong, cu?.doiTuong !== doiTuong)))
  }, [proTk, loai, lyDo, doiTuong, quy])

  // Pro, phiếu chi có hoá đơn (T1178): thông tin hoá đơn và dòng thuế, lưu cùng kiểu với tab Kê khai hoá đơn của web. Sao chép phiếu thì không chép hoá đơn
  const [batHd, setBatHd] = useState(Boolean(row?._coHd))
  const coHd = proTk && isChi && batHd
  const [soHd, setSoHd] = useState(String(row?._soHd ?? ''))
  const [kyHieuHd, setKyHieuHd] = useState(String(row?._kyHieuHd ?? ''))
  const [ngayHd, setNgayHd] = useState(String(row?._ngayHd ?? ''))
  const [kkHd, setKkHd] = useState<DongKkHd[]>(() => (row?._kkHd as DongKkHd[] | undefined) ?? [])
  const [moLichHd, setMoLichHd] = useState(false)
  const suaKk = (i: number, p: Partial<DongKkHd>) => { setKkHd(ds => ds.map((d, j) => j === i ? { ...d, ...p } : d)); setDaSua(true) }
  // Dòng thuế chạy theo dòng Chi tiết (diễn giải, tiền trước thuế, TK Có) tới khi người dùng gõ lại
  useEffect(() => {
    if (coHd) setKkHd(cu => {
      const ds = dongBoKk(cu, dsDong as Dong[], d => d.tkCo || tkQuyCua(quy)), co = new Set(ds.map(d => d.lk))
      // Dòng chưa nhập tiền cũng có sẵn khối bút toán thuế, lưu phiếu thì bỏ dòng 0 đồng
      const thieu = dsDong.flatMap((d, i) => co.has(i) ? [] : [dongKkMoi({ lk: i, hhdv: d.ten, tkDu: d.tkCo || tkQuyCua(quy) })])
      return [...ds.filter(d => d.lk !== undefined), ...thieu, ...ds.filter(d => d.lk === undefined)]
    })
  }, [coHd, dsDong, quy])
  /** Dòng thuế dưới dạng dòng phiếu để hiện Nợ TK thuế, Có TK đối ứng */
  const dongThue = (k?: DongKkHd): Partial<Dong> => k ? chuanChiTiet({ tkNo: k.tkThue, tkCo: k.tkDu } as Dong, doiTuong) : {}
  const tongThue = coHd ? kkHd.reduce((a, d) => a + (d.thue || 0), 0) : 0
  const tongPhieu = soTien + tongThue
  // Ô đang mở tấm chọn: tài khoản, chi tiết của dòng Chi tiết hoặc của dòng thuế; thuế suất của dòng thuế
  const [chonO, setChonO] = useState<{ i: number; o: OTk | 'loaiThue'; thue?: boolean } | null>(null)

  const [dongMoRong, setDongMoRong] = useState<Record<number, boolean>>({})
  const [daSua, setDaSua] = useState(false)
  const [daLuu, setDaLuu] = useState(false)
  const [phieuVuaLuu, setPhieuVuaLuu] = useState<{ id: string; so: string } | null>(null)
  const [hoiThe, setHoiThe] = useState<{ soCt: string; idMoi: string } | null>(null)

  useEffect(() => {
    if (row) {
      if (row.loai) setLoai(String(row.loai))
      if (row.cn) setCuaHang(String(row.cn))
      const t = tienGoc(row)
      if (t) {
        setSoTien(t)
        setStrTien(money(t))
      }
      if (row.so) setSoCt(String(row.so))
      if (row.ngay) setNgay(String(row.ngay))
      if (row.doiTuong) setDoiTuong(String(row.doiTuong))
      if (row._diaChi || row.diaChi) setDiaChi(String(row._diaChi || row.diaChi))
      setNguoiGiaoDich(nguoiGoc(row))
      if (row._quy) setQuy(String(row._quy))
      setLyDo(lyDoGoc(row))
      if (row.thang) setThangChiPhi(`Tháng ${row.thang}/2026`)
      const ds = dongGoc(row)
      if (row._ghiChu || row.dienGiai) {
        setGhiChu(String(row._ghiChu || row.dienGiai))
      } else if (ds[0]?.ten) {
        setGhiChu(String(ds[0].ten))
      }
      if (ds.length > 0) {
        const dong: DongChiTiet[] = ds.map(d => ({
          ...CT_DONG(d),
          ten: d.ten || 'Chi tiết',
          sl: d.sl || 1,
          gia: d.gia || t,
          tien: d.tien || t,
          ly: d.ly || lyDoGoc(row),
          dt: d.dt || String(row.doiTuong || ''),
          km: d.km || '',
          cv: d.cv || '',
          tkNo: d.tkNo || (proTk ? undefined : '242'),
          tkCo: d.tkCo || (proTk ? undefined : '1111'),
        }))
        setDsDong(proTk ? napPro(dong, { ...row, _quy: row._quy ?? quy }) : dong)
      }
    }
  }, [row])

  // Gói Standard phiếu chi lý do Thanh toán công nợ nhà cung cấp (T718): Chi tiết chọn phiếu mua còn nợ, như web.
  // Thanh toán ngay từ một phiếu mua (dienSan.idMua) giữ cách cũ
  const traNoMode = s.goi === 'S' && isChi && !dienSan?.idMua && lyDo === LY_DO.find(x => x.ma === 'CHI02')?.ten
  const [traNo, setTraNo] = useState<TraNo[]>(() => (row?._traNo as TraNo[] | undefined) ?? [])
  useEffect(() => { setTraNo((row?._traNo as TraNo[] | undefined) ?? []) }, [row?.id])
  const banPhieu = useBanPhieu()
  const dsTraNo = useMemo(() => traNoMode ? phieuMuaConNo(doiTuong, cuaHang, row ? String(row.id) : undefined) : [],
    [traNoMode, doiTuong, cuaHang, row?.id, banPhieu])
  useEffect(() => {
    // Đổi nhà cung cấp thì bỏ phiếu không còn trong danh sách. Lưu xong phiếu mua đã trả hết rơi khỏi danh sách, giữ nguyên để màn thành công đúng số
    if (traNoMode && !daLuu) setTraNo(c => c.filter(x => dsTraNo.some(d => d.id === x.id)))
  }, [dsTraNo])
  useEffect(() => {
    if (!traNoMode || daLuu) return
    const tk = tkTheoLyDo('chi', lyDo, s.cheDo)
    setDsDong(traNo.map(x => ({ ten: `Thanh toán ${x.so}`, sl: 1, gia: x.tien, tien: x.tien, ly: lyDo, dt: doiTuong, km: '', cv: '', tkNo: tk.tkNo ?? '331', tkCo: tk.tkCo ?? '1111' })))
    const tong = traNo.reduce((a, x) => a + x.tien, 0)
    setSoTien(tong)
    setStrTien(tong ? money(tong) : '')
  }, [traNoMode, traNo, doiTuong])

  // Sheets modal
  const [moChonDt, setMoChonDt] = useState(false)
  const [moChonLoai, setMoChonLoai] = useState(false)
  const [moChonQuy, setMoChonQuy] = useState(false)
  const [moChonLyDo, setMoChonLyDo] = useState(false)
  const [moLich, setMoLich] = useState(false)
  const [moChonThangCp, setMoChonThangCp] = useState(false)

  // Sheet Đối tượng state
  const [timDt, setTimDt] = useState('')
  const [dangTaiDt, setDangTaiDt] = useState(false)
  const [moThemDt, setMoThemDt] = useState(false)
  const [formLoaiDt, setFormLoaiDt] = useState<string>('Nhà cung cấp')
  const [formMaDt, setFormMaDt] = useState('')
  const [formTenDt, setFormTenDt] = useState('')
  const [formMstDt, setFormMstDt] = useState('')
  const [formDiaChiDt, setFormDiaChiDt] = useState('')
  const [formEmailDt, setFormEmailDt] = useState('')
  const [formSdtDt, setFormSdtDt] = useState('')
  const [loiDt, setLoiDt] = useState('')
  const dtDaThem = useAddedCatalogRows('1.5')
  const lyDaThem = useAddedCatalogRows('1.16')
  const [moThemLy, setMoThemLy] = useState(false)
  const [formMaLy, setFormMaLy] = useState('')
  const [formTenLy, setFormTenLy] = useState('')
  const [formChiPhiLy, setFormChiPhiLy] = useState(false)
  const [loiLy, setLoiLy] = useState('')
  const [dangTaiLy, setDangTaiLy] = useState(false)
  const [tabLoaiDt, setTabLoaiDt] = useState<'all' | 'ncc' | 'nv' | 'kh'>('all')
  const [timQuy, setTimQuy] = useState('')

  const dsDoiTuongLoc = useMemo(() => {
    let list = dsDoiTuongDm()
    if (tabLoaiDt === 'ncc') list = list.filter(d => d.loai === 'Nhà cung cấp')
    else if (tabLoaiDt === 'nv') list = list.filter(d => d.loai === 'Nhân viên')
    else if (tabLoaiDt === 'kh') list = list.filter(d => d.loai === 'Khách hàng')

    if (timDt.trim()) {
      const q = timDt.trim().toLowerCase()
      list = list.filter(d => d.ten.toLowerCase().includes(q) || d.ma.toLowerCase().includes(q) || d.mst.replace(/\s/g, '').includes(q.replace(/\s/g, '')) || (d.diaChi && d.diaChi.toLowerCase().includes(q)))
    }
    return list
  }, [tabLoaiDt, timDt, dtDaThem])

  // Ghi chú mặc định theo lý do, diễn giải dòng mặc định theo ghi chú; người dùng đã gõ khác thì giữ nguyên
  const doiGhiChu = (moi: string) => {
    const cu = ghiChu
    setGhiChu(moi)
    setDsDong(ds => ds.map(d => !d.ten || d.ten === cu ? { ...d, ten: moi } : d))
  }

  const chonLyDo = (k: string) => {
    if (!ghiChu || ghiChu === lyDo) doiGhiChu(k)
    setLyDo(k)
    setDaSua(true)
    const tk = tkTheoLyDo(isChi ? 'chi' : isThu ? 'thu' : 'cq', k, s.cheDo)
    if (!proTk && (tk.tkNo || tk.tkCo)) {
      setDsDong(prev => prev.map((d, i) => i === 0 ? {
        ...d,
        tkNo: tk.tkNo ?? d.tkNo,
        tkCo: tk.tkCo ?? d.tkCo,
      } : d))
    }
  }

  const handleSuaTien = (valStr: string) => {
    const formatted = goSoVN(valStr, false)
    setStrTien(formatted ? money(docSoVN(formatted)) : '')
    const num = docSoVN(formatted)
    setSoTien(num)
    setDaSua(true)

    // Đồng bộ vào dòng chi tiết đầu tiên
    if (dsDong.length <= 1) {
      setDsDong(ds => {
        const n = [...ds]
        if (n[0]) n[0] = { ...n[0], gia: num, tien: num }
        return n
      })
    }
  }

  const handleThemDong = () => {
    if (proTk) {
      setDsDong(prev => [...prev, ganTk({ ten: ghiChu, sl: 1, gia: 0, tien: 0, dt: doiTuong, moi: true }, lyDo)])
      setDaSua(true)
      return
    }
    setDsDong(prev => [
      ...prev,
      {
        ten: ghiChu,
        sl: 1,
        gia: 0,
        tien: 0,
        ly: lyDo,
        dt: doiTuong,
        tkNo: '242',
        tkCo: '1111',
        moi: true,
      },
    ])
    setDaSua(true)
  }

  const handleXoaDong = (idx: number) => {
    if (dsDong.length <= 1) {
      toast('Phiếu phải có ít nhất 1 dòng chi tiết', { loai: 'loi' })
      return
    }
    const next = dsDong.filter((_, i) => i !== idx)
    setDsDong(next)
    setKkHd(ds => ds.filter(d => d.lk !== idx).map(d => d.lk !== undefined && d.lk > idx ? { ...d, lk: d.lk - 1 } : d))   // dòng thuế đi theo dòng Chi tiết
    const tongMoi = next.reduce((a, b) => a + (Number(b.tien) || 0), 0)
    setSoTien(tongMoi)
    setStrTien(money(tongMoi))
    setDaSua(true)
  }

  const handleSuaDong = (idx: number, patch: Partial<DongChiTiet>) => {
    const next = dsDong.map((d, i) => i === idx ? { ...d, ...patch } : d)
    setDsDong(next)
    if (patch.tien !== undefined) {
      const tongMoi = next.reduce((a, b) => a + (Number(b.tien) || 0), 0)
      setSoTien(tongMoi)
      setStrTien(money(tongMoi))
    }
    setDaSua(true)
  }

  const handleLuu = () => {
    const tour = huongDanDangChay()
    const ch = CUA_HANG.find(c => c.ten === cuaHang || c.id === cuaHang) ?? CUA_HANG[0]
    const tienLuu = tour && soTien <= 0 ? 500000 : soTien
    const lyDoLuu = tour && !lyDo ? 'Tiền điện' : lyDo
    const quyLuu = tour && !quy ? `Quỹ tiền mặt ${ch.ngan}` : quy
    if (traNoMode && !traNo.length) {
      toast(doiTuong ? 'Chọn phiếu mua cần thanh toán ở mục Chi tiết' : 'Chọn nhà cung cấp cần thanh toán', { loai: 'loi' })
      return
    }
    if (tienLuu <= 0) {
      toast('Vui lòng nhập số tiền lớn hơn 0', { loai: 'loi' })
      return
    }
    const thangNum = Number(ngay.split('/')[1]) || 10
    if (!quyLuu) {
      toast('Vui lòng chọn quỹ tiền', { loai: 'loi' })
      return
    }
    // T920: Kiểm tra quỹ đến với phiếu chuyển quỹ
    if (isCq) {
      if (!denQuy || denQuy === quyLuu) {
        setLoiDenQuy('Từ quỹ và Đến quỹ phải khác nhau')
        toast('Từ quỹ và Đến quỹ phải khác nhau', { loai: 'loi' })
        return
      }
    }
    // Pro: đủ TK Nợ, TK Có, chi tiết đi kèm; có hoá đơn thì đủ thông tin hoá đơn, như web
    const loiTk = proTk && !isCq ? loiDinhKhoanO(dsDong as Dong[], s) : null
    if (loiTk) {
      toast(loiTk.msg, { loai: 'loi' })
      return
    }
    if (coHd) {
      const thieu = !soHd.trim() ? 'Nhập Số hoá đơn' : !kyHieuDung(kyHieuHd) ? 'Ký hiệu hoá đơn gồm 7 ký tự, vd 1C26TMM' : !ngayHd ? 'Chọn Ngày hoá đơn' : ''
      if (thieu) {
        toast(thieu, { loai: 'loi' })
        return
      }
    }
    const chan = (dangSua && row && chanLuuPhieu(mod.key, row)) || chanLuuPhieu(mod.key, { ngay, cn: cuaHang })   // T478
    if (chan) { setChanKhoa(chan); return }
    const duLieuPhieu: Partial<Row> = {
      so: soCt,
      loai,
      tenLoai: TEN_CT_TT[loai] || (isChi ? 'Chi tiền mặt' : 'Thu tiền mặt'),
      ngay,
      thang: thangNum,
      cn: cuaHang,
      doiTuong,
      _diaChi: diaChi,
      _nguoiGiao: nguoiGiaoDich,
      _ghiChu: ghiChu,
      dienGiai: dsDong[0]?.ten || ghiChu || (isChi ? 'Chi tiền' : 'Thu tiền'),
      tien: tienLuu,
      tong: tienLuu + tongThue,
      ...(proTk && isChi ? { thue: tongThue, _coHd: coHd, _kkHd: coHd ? kkHd.filter(k => k.tien || k.thue) : [], _nhanKemHd: coHd, _soHd: coHd ? soHd.trim() : '', _kyHieuHd: coHd ? kyHieuHd : '', _ngayHd: coHd ? ngayHd : '' } : {}),
      _quy: quyLuu,
      ...(isCq ? { _tuQuy: quyLuu, _denQuy: denQuy } : {}),
      _lyDo: lyDoLuu,
      _dong: isCq
        ? undefined
        : dsDong.map(({ moi, ...d }) => ({
              ...d,
              ten: d.ten || ghiChu || (isChi ? 'Chi tiền' : 'Thu tiền'),
              tien: d.tien,
              gia: d.gia ?? d.tien,
              ...(s.goi !== 'S' ? {
                tkNo: d.tkNo || (lyDo.includes('lương') ? '334' : '6422'),
                tkCo: d.tkCo || '1111',
              } : {}),
            })),
      _theCp: theCpDs,
      _traNo: traNoMode ? traNo : undefined,
      tt: row?.tt ?? (s.goi === 'S' ? 'ghi' : 'nhap'),
      nguon: row?.nguon ?? 'tay',
    }
    const targetId = dangSua && row ? String(row.id) : `phieu-${Date.now()}`
    // Dòng thuế sang Kê khai mua vào (6.1.1); tắt Có hoá đơn hoặc sửa thì dòng cũ được thay, như web
    if (proTk && isChi) thayPhieuLienKet(MAN_KE_KHAI_MUA, `kkmv-${targetId}-`, keKhaiCuaPhieuChi({ ...duLieuPhieu, id: targetId } as Row))
    // Phiếu mua được trả ghi thêm phiếu chi này vào phần đã thanh toán; bỏ chọn hoặc đổi lý do thì gỡ ra (T718)
    if (traNoMode || row?._traNo) ghiTraNo({ id: targetId, so: soCt, loai }, (row?._traNo as TraNo[] | undefined) ?? [], traNoMode ? traNo : [], s.ten)
    if (dienSan) {
      const duLieuMoi: Partial<Row> = {
        ...duLieuPhieu,
        _thamChieu: dienSan.soMua ?? dienSan.thamChieuSo,
        _thamChieuDi: dienSan.thamChieuDi,
      }
      themPhieu(manKey, { id: targetId, ...duLieuMoi }, s.ten)
      ghiNhatKy(manKey, targetId, soCt, s.ten, `Lập mới chứng từ ${soCt}`)

      if (dienSan.manMua && dienSan.idMua) {
        const dsTtMoi = [...(dienSan.dsTtCu ?? []), { id: targetId, so: soCt, loai, tien: tongPhieu, ngay, quy }]
        suaPhieu(dienSan.manMua, dienSan.idMua, { _dsTt: dsTtMoi, _httt: 'congno' })
        ghiNhatKy(dienSan.manMua, dienSan.idMua, dienSan.soMua ?? '', s.ten, `Thanh toán ngay ${money(tongPhieu)} bằng ${soCt}`)
      }
      toast(`Đã lưu phiếu ${soCt}`)
      // Thanh toán ngay từ phiếu mua (T610): lưu xong mở phiếu chi vừa lập, nút quay lại về phiếu mua
      if (dienSan.veGoc) {
        nav(`${path}/${targetId}`, { replace: true })
        return
      }
      setPhieuVuaLuu({ id: targetId, so: soCt })
      setDaLuu(true)
      return
    }
    // Phiếu chi lý do tích Chi phí phân bổ nhiều kỳ: báo rồi mở tạo thẻ chi phí phân bổ, như MLapPhieu (T419, T633, T700)
    const laLyChoPb = isChi && [lyDo, ...dsDong.map(d => d.ly)].some(l => laLyPhanBo(l, s))
    if (dangSua && row) {
      suaPhieu(manKey, targetId, duLieuPhieu)
      ghiNhatKy(manKey, targetId, soCt, s.ten, `Sửa chứng từ ${soCt}`)
      toast(`Đã lưu thay đổi ${soCt}`)
      if (laLyChoPb) {
        setHoiThe({ soCt, idMoi: targetId })
        return
      }
      nav(`${path}/${targetId}`, { replace: true })
    } else {
      themPhieu(manKey, { id: targetId, ...duLieuPhieu }, s.ten)
      ghiNhatKy(manKey, targetId, soCt, s.ten, `Lập mới chứng từ ${soCt}`)
      toast(`Đã lưu phiếu ${soCt}`)
      if (tour) {
        baoDaLuu({ man: manKey, id: targetId, so: soCt })
        nav(path, { replace: true })
        return
      }
      if (laLyChoPb) {
        setHoiThe({ soCt, idMoi: targetId })
        return
      }
      // Ghi khoản chi từ hướng dẫn Trang chủ (T138): lưu xong về Trang chủ, hướng dẫn khen rồi chạy tiếp
      if (isChi && xongViecHuongDan('chi', `“${lyDo || 'Chi tiền'}” ${money(tongPhieu)}`, s.donVi, nav)) return
      setPhieuVuaLuu({ id: targetId, so: soCt })
      setDaLuu(true)
    }
  }

  const handleLapMoi = () => {
    setDaLuu(false)
    setPhieuVuaLuu(null)
    setTraNo([])
    setSoTien(0)
    setStrTien('')
    setDoiTuong('')
    setDiaChi('')
    setNguoiGiaoDich('')
    setGhiChu(lyDo)
    setBatHd(false)
    setSoHd('')
    setKyHieuHd('')
    setNgayHd('')
    setKkHd([])
    const dongMoi: DongChiTiet = { ten: lyDo, sl: 1, gia: 0, tien: 0, ly: lyDo, dt: '', km: '', cv: '' }
    setDsDong([proTk ? ganTk(dongMoi, lyDo, '') : { ...dongMoi, tkNo: isChi ? '242' : '1111', tkCo: isChi ? '1111' : '131' }])
    const pfx = isChi ? (loai === 'unc' ? 'BN' : 'PC') : isThu ? (loai === 'bc' ? 'BC' : 'PT') : 'CQ'
    setSoCt(soKeTiep(manKey, `${pfx}2610-`))
    if (dangSua) {
      nav(`${path}/moi?loai=${loai}`, { replace: true })
    }
  }

  const dsLoaiOptions = [
    { k: 'chi', ten: 'Chi tiền mặt' },
    { k: 'thu', ten: 'Thu tiền mặt' },
    { k: 'unc', ten: 'Chi ngân hàng' },
    { k: 'bc', ten: 'Thu ngân hàng' },
    { k: 'cq', ten: 'Chuyển quỹ' },
  ]

  // Phiếu chi có lý do thuộc nhóm Chi phí mới cần tháng ghi nhận chi phí; phiếu thu, phiếu chi khác thì ẩn
  const laChiPhi = isChi && laLyChiPhi(lyDo, s)

  // Lý do thu, chi lấy từ danh mục Lý do nghiệp vụ, gồm cả lý do vừa thêm trong phiên (như web)
  const dsLyDoOptions = useMemo(() => {
    const dung = isChi ? 'Chi tiền' : 'Thu tiền'
    const ds = [...LY_DO.filter(l => dungCho(l.dung, dung)).map(l => ({ ma: String(l.ma ?? ''), ten: l.ten })), ...lyDaThem.filter(l => dungCho(l.dung, dung)).map(l => ({ ma: String(l.ma ?? ''), ten: String(l.ten ?? '').trim() }))]
    const daCo = new Set<string>()
    return ds.filter(l => l.ten && !daCo.has(l.ten) && daCo.add(l.ten)).map(l => ({ k: l.ten, ten: l.ten, ma: l.ma }))
  }, [isChi, lyDaThem])
  const [timLy, setTimLy] = useState('')
  const dsLyDoLoc = useMemo(() => {
    const q = timLy.trim().toLowerCase()
    return q ? dsLyDoOptions.filter(l => l.ten.toLowerCase().includes(q) || l.ma.toLowerCase().includes(q)) : dsLyDoOptions
  }, [dsLyDoOptions, timLy])

  // T526: Quỹ lọc theo loại phiếu và chi nhánh
  const dsQuyOptions = useMemo(() => {
    const ch = CUA_HANG.find(c => c.ten === cuaHang || c.id === cuaHang)
    const listTm = ch ? [`Quỹ tiền mặt ${ch.ngan}`] : CUA_HANG.map(c => `Quỹ tiền mặt ${c.ngan}`)
    const listNh = TK_NGAN_HANG.map(t => `${t.nh.split(',')[0]} ${t.so}`)
    if (loai === 'thu' || loai === 'chi') {
      return listTm.map(q => ({ k: q, ten: q, loai: 'tm' as const }))
    }
    if (loai === 'bc' || loai === 'unc') {
      return listNh.map(q => ({ k: q, ten: q, loai: 'nh' as const }))
    }
    return [
      ...listTm.map(q => ({ k: q, ten: q, loai: 'tm' as const })),
      ...listNh.map(q => ({ k: q, ten: q, loai: 'nh' as const })),
    ]
  }, [cuaHang, loai])
  const dsQuyLoc = useMemo(() => {
    const q = timQuy.trim().toLowerCase()
    return q ? dsQuyOptions.filter(o => o.ten.toLowerCase().includes(q)) : dsQuyOptions
  }, [dsQuyOptions, timQuy])

  // T920: Quỹ đến cho phiếu chuyển quỹ
  const dsDenQuyLoc = useMemo(() => {
    const ds = QUY_TIEN.filter(q => q !== quy)
    const t = timDenQuy.trim().toLowerCase()
    return t ? ds.filter(q => q.toLowerCase().includes(t)) : ds
  }, [quy, timDenQuy])

  const handleChonCn = (tenCn: string) => {
    setMoChonCn(false)
    setCuaHang(tenCn)
    setDaSua(true)
    const chMoi = CUA_HANG.find(c => c.ten === tenCn || c.id === tenCn)
    if (loai === 'thu' || loai === 'chi') {
      const quyHopLe = chMoi ? `Quỹ tiền mặt ${chMoi.ngan}` : ''
      if (quy !== quyHopLe) {
        setQuy('')
      }
    }
  }

  const dsThangOptions = [
    { k: 'Tháng 10/2026', ten: 'Tháng 10/2026' },
    { k: 'Tháng 11/2026', ten: 'Tháng 11/2026' },
    { k: 'Tháng 12/2026', ten: 'Tháng 12/2026' },
  ]

  // Tấm chọn của ô tài khoản, chi tiết, thuế suất; bản Pro chỉ lấy tài khoản chi tiết (QD119)
  const dongChon = !chonO ? undefined : chonO.thue ? dongThue(kkHd[chonO.i]) : dsDong[chonO.i]
  const cotChon = COT_CHI_TIET.find(([k]) => k === chonO?.o)
  // Phía quỹ của phiếu (chi: TK Có, thu: TK Nợ): tiền mặt chỉ lấy TK 111, ngân hàng chỉ lấy TK 112
  const dauTkQuy = chonO?.o === (isChi ? 'tkCo' : 'tkNo') ? (loai === 'unc' || loai === 'bc' ? '112' : '111') : ''
  const dsChonO = useMemo(() => !chonO ? []
    : chonO.o === 'loaiThue' ? DM_THUE_SUAT.map(t => ({ k: t.ma, ten: `${t.ma} - ${t.ten}` }))
    : cotChon ? dsChiTiet(cotChon[2]).map(x => ({ k: x.v, ten: x.t }))
    : locTkChiTiet(heThongTk(s.cheDo), s.goi).filter(t => t.so.startsWith(dauTkQuy)).map(t => ({ k: t.so, ten: `${t.so} - ${t.ten}` })), [chonO, dauTkQuy, s.cheDo, s.goi])
  const chonXong = (k: string) => {
    if (!chonO) return
    const { i, o, thue } = chonO
    if (o === 'loaiThue') suaKk(i, { loaiThue: k, thue: Math.round((kkHd[i]?.tien || 0) * tyLe(k) / 100) })
    else if (thue) suaKk(i, o === 'tkNo' ? { tkThue: k } : o === 'tkCo' ? { tkDu: k } : {})
    else {
      setDsDong(ds => ds.map((d, j) => j === i ? (o === 'tkNo' || o === 'tkCo' ? chuanChiTiet({ ...d, [o]: k } as Dong, doiTuong) : { ...d, [o]: k }) : d))
      setDaSua(true)
    }
    setChonO(null)
  }

  const tenLoaiHienTai = dsLoaiOptions.find(o => o.k === loai)?.ten || 'Chi tiền mặt'

  // T650: ô Số tiền ở thẻ đầu chỉ cho chuyển quỹ (không có mục Chi tiết); mọi gói khác nhập ở Chi tiết
  const coTienDau = isCq

  const oChon = (tri: string, trong: string, mo: () => void, nhan?: string) => (
    <div className="m-tc-lap-dt-box" role="button" tabIndex={0} aria-label={nhan} onClick={mo}>
      <span className={`ten${tri ? '' : ' trong'}`}>{tri || trong}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
    </div>
  )
  const oTien = (tien: number, nhan: string, doi: (n: number) => void) => (
    <div className="m-tc-lap-inp-tien-wrap">
      <input type="text" inputMode="numeric" className="m-tc-lap-inp" aria-label={nhan} value={money(tien)} placeholder="0" onChange={e => doi(docSoVN(goSoVN(e.target.value, false)))} />
      <span className="don-vi">đ</span>
    </div>
  )
  /** Ô TK Nợ, TK Có thẳng cột với các ô khác của dòng, bấm mở danh sách có tìm; chi tiết đi kèm ngay dưới ô tài khoản.
   *  mo trả về undefined thì ô chỉ xem (chuyển quỹ theo quỹ, TK Có của dòng thuế theo dòng Chi tiết) */
  const cacOTk = (d: Partial<Dong>, mo: (o: OTk) => (() => void) | undefined) => {
    const hang = (o: OTk, nhan: string, tri: string, trong: string) => {
      const bam = mo(o)
      return (
        <div key={o} className="m-tc-lap-field m-t650-hang">
          <label className="nhan">{nhan}</label>
          {bam ? oChon(tri, trong, bam, nhan) : <input type="text" className="m-tc-lap-inp m-t1178-khoa" aria-label={nhan} readOnly value={tri} placeholder="—" />}
        </div>
      )
    }
    return (['tkNo', 'tkCo'] as const).flatMap(k => [
      hang(k, k === 'tkNo' ? 'TK Nợ' : 'TK Có', d[k] ? `${d[k]} - ${heThongTk(s.cheDo).find(t => t.so === d[k])?.ten ?? ''}` : '', 'Chọn tài khoản'),
      ...COT_CHI_TIET.filter(([, , loai, tk]) => tk === k && chiTietTheoTk(d[k])[loai]).map(([o, ten, loai]) =>
        hang(o, ten, d[o] ? dsChiTiet(loai).find(x => x.v === d[o])?.t ?? String(d[o]) : '', 'Chọn')),
    ])
  }
  /** Bút toán thuế của một dòng: thuế suất, tiền thuế, TK Nợ, TK Có */
  const oThue = (k: DongKkHd, i: number, xoa?: () => void) => (
    <div key={`thue-${i}`} className="m-t1178-thue">
      <div className="dau">
        <span>Bút toán thuế</span>
        {xoa && <button type="button" className="m-tc-btn-xoa-dong" aria-label={`Xoá dòng thuế ${i + 1}`} onClick={xoa}><Icon n="trash" className="ic sm" /></button>}
      </div>
      {/* Diễn giải, tiền trước thuế lấy theo dòng Chi tiết; chỉ hiện khi khác dòng Chi tiết: dòng thuế thêm tay hoặc đã gõ lại trên web */}
      {(k.lk === undefined || k.suaTen || k.suaTien) && (
        <>
          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan">Diễn giải</label>
            <input type="text" className="m-tc-lap-inp" aria-label={`Diễn giải dòng thuế ${i + 1}`} value={k.hhdv} placeholder="Hàng hoá, dịch vụ" onChange={e => suaKk(i, { hhdv: e.target.value, suaTen: true })} />
          </div>
          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan">Tiền trước thuế</label>
            {oTien(k.tien, `Tiền trước thuế dòng ${i + 1}`, tien => suaKk(i, { tien, suaTien: true, thue: Math.round(tien * tyLe(k.loaiThue) / 100) }))}
          </div>
        </>
      )}
      <div className="m-tc-lap-field m-t650-hang">
        <label className="nhan">Thuế suất</label>
        {oChon(DS_LOAI_THUE_DONG.find(x => x.v === k.loaiThue)?.t ?? k.loaiThue, 'Chọn thuế suất', () => setChonO({ i, o: 'loaiThue', thue: true }))}
      </div>
      <div className="m-tc-lap-field m-t650-hang">
        <label className="nhan">Tiền thuế</label>
        {oTien(k.thue, `Tiền thuế dòng ${i + 1}`, thue => suaKk(i, { thue }))}
      </div>
      {cacOTk(dongThue(k), o => o === 'tkNo' || (o === 'tkCo' && k.lk === undefined) ? () => setChonO({ i, o, thue: true }) : undefined)}
    </div>
  )
  const dongTongCong = (
    <div className={`m-tc-dong-tong-cong${traNoMode ? ' m-tra-no-tong' : ''}`}>
      <span className="nhan">Tổng cộng</span>
      <span className={`so ${isChi ? 'chi' : isThu ? 'thu' : 'cq'}`}>
        {money(tongPhieu)} đ
      </span>
    </div>
  )

  if (daLuu && phieuVuaLuu) {
    const dsTomTatThuChi: DongTomTat[] = [
      { nhan: 'Số phiếu', giaTri: <b>{phieuVuaLuu.so}</b> },
      { nhan: 'Số tiền', giaTri: `${money(tongPhieu)} đ`, noiBat: true },
      { nhan: 'Người giao dịch', giaTri: nguoiGiaoDich || doiTuong || 'Chưa chọn' },
      {
        nhan: isChi || isThu ? (loai === 'unc' || loai === 'bc' ? 'Tài khoản' : 'Quỹ tiền') : 'Quỹ',
        giaTri: quy || (isChi || isThu ? (loai === 'unc' || loai === 'bc' ? 'Tài khoản ngân hàng' : 'Quỹ tiền mặt') : 'Quỹ'),
      },
    ]
    return (
      <MThanhCong
        tieuDe="Lưu phiếu thành công"
        dsTomTat={dsTomTatThuChi}
        xemUrl={`${path}/${phieuVuaLuu.id}`}
        onLapMoi={handleLapMoi}
        onDong={() => nav(path, { replace: true })}
      />
    )
  }

  return (
    <div ref={formRef} className="m-tc-lap-man m-lp m-t650">
      {/* ── ĐẦU MÀN KIỂU NHẬP MUA HÀNG (T650): mũi tên quay lại, tiêu đề giữa, số phiếu dưới ── */}
      <header className="m-tc-lap-header">
        <button
          type="button"
          className="m-tc-btn-nav"
          onClick={dongHoacHuy}
          aria-label="Quay lại"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <div className="m-tc-lap-tieu-de-khu">
          <span className="dong1">{dangSua ? `Sửa ${isChi ? 'phiếu chi' : isThu ? 'phiếu thu' : 'phiếu'}` : `Tạo mới ${isChi ? 'phiếu chi' : isThu ? 'phiếu thu' : 'phiếu'}`}</span>
          {dangSua && <span className="dong2">{soCt}</span>}
        </div>
        <div className="m-tc-nav-khoang-trong" />
      </header>

      {/* Dòng trạng thái chỉnh sửa: chỉ khi sửa phiếu đã có, tạo mới thì không hiện */}
      {dangSua && daSua && (
        <div className="m-tc-trang-thai-sua">
          <span className="cham" />
          <span>Đang chỉnh sửa · 1 thay đổi chưa lưu</span>
        </div>
      )}

      {/* ── CONTENT THÂN CUỘN ── */}
      <main className="m-tc-lap-content">
        {dienSan && (
          <div className="m-t600-dai-dien-san">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            <span>Điền sẵn từ phiếu mua <b>{dienSan.soMua ?? dienSan.thamChieuSo}</b>. Kiểm lại rồi bấm Lưu.</span>
          </div>
        )}

        {/* 1. Thẻ thông tin chung: loại phiếu, cửa hàng, quỹ, lý do, ngày, ghi chú (T650) */}
        <section className="m-tc-lap-card m-t650-the" data-hd="ttc">
          <div className="m-t650-dau-the">
            <span className={`m-tc-pill-loai ${isChi ? 'chi' : isThu ? 'thu' : 'cq'}`} aria-label="Loại phiếu">
              <span>{tenLoaiHienTai}</span>
            </span>
            <span className="m-tc-badge-nguon">{String(goc?.nguon ?? '') === 'FABi' || soCt.startsWith('FB') ? 'FABi' : 'Thủ công'}</span>
            <span className="m-t650-ch" aria-label="Cửa hàng">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>{cuaHang}</span>
            </span>
          </div>
          <div className="m-t650-ke" />

          {/* Số tiền nhập ở đây khi không có mục Chi tiết: chuyển quỹ, gói Standard 1 dòng */}
          {coTienDau && (
            <>
              <div className="m-tc-lap-field m-t650-hang">
                <label className="nhan" htmlFor="tc-nhap-tien">
                  {isChi ? 'Số tiền chi' : isThu ? 'Số tiền thu' : 'Số tiền'} <span className="sao">*</span>
                </label>
                <label className="m-tc-lap-inp-tien-wrap" htmlFor="tc-nhap-tien">
                  <input
                    id="tc-nhap-tien"
                    type="text"
                    inputMode="numeric"
                    className={`m-tc-lap-inp m-lp-tien-inp m-t650-tien ${isChi ? 'chi' : isThu ? 'thu' : 'cq'}`}
                    value={strTien}
                    onChange={e => handleSuaTien(e.target.value)}
                    placeholder="0"
                  />
                  <span className="don-vi">đ</span>
                </label>
              </div>
              {soTien > 0 && <div className="m-t650-doc-tien">{docSoTien(soTien)}</div>}
            </>
          )}

          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan">
              {isCq ? 'Từ quỹ' : 'Quỹ tiền mặt'} <span className="sao">*</span>
            </label>
            <div
              className="m-tc-lap-select"
              onClick={() => setMoChonQuy(true)}
            >
              <span className={!quy ? 'trong' : ''}>{quy || 'Chọn quỹ tiền'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>

          {/* T920: Ô Đến quỹ cho phiếu chuyển quỹ */}
          {isCq && (
            <div className="m-tc-lap-field m-t650-hang">
              <label className="nhan">
                Đến quỹ <span className="sao">*</span>
              </label>
              <div
                className="m-tc-lap-select"
                onClick={() => setMoChonDenQuy(true)}
              >
                <span className={!denQuy ? 'trong' : ''}>{denQuy || 'Chọn quỹ tiền'}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
              {loiDenQuy && <div className="m-t601-loi">{loiDenQuy}</div>}
            </div>
          )}

          <div
            className="m-tc-lap-field m-t650-hang m-lp-sua-o"
            onClick={() => setMoChonLyDo(true)}
            style={{ cursor: 'pointer' }}
          >
            <div className="m-t650-nhan-cot">
              <label className="nhan">{isChi ? 'Lý do chi' : isCq ? 'Lý do' : 'Lý do thu'} <span className="sao">*</span></label>
              {laChiPhi && <span className="m-tc-badge-nhom-cp">Chi phí</span>}
            </div>
            <div className="m-tc-lap-select">
              <span className={`ten${!lyDo ? ' trong' : ''}`}>{lyDo || 'Chọn lý do'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>

          <div
            className="m-tc-lap-field m-t650-hang"
            id="m-lp-o-thoiGian"
            onClick={() => setMoLich(true)}
            style={{ cursor: 'pointer' }}
          >
            <label className="nhan">Ngày chứng từ <span className="sao">*</span></label>
            <div className="m-tc-lap-select">
              <span className="m-lp-dong-tri">{ngay}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>

          {laChiPhi && (
          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan">Tháng ghi nhận chi phí</label>
            <div
              className="m-tc-lap-select"
              onClick={() => setMoChonThangCp(true)}
            >
              <span>{thangChiPhi}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>
          )}

          {theCpDs.length > 0 && (
            <div className="m-tc-lap-the-cp-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0560a6" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              <div className="thong-tin">
                <span className="nhan">Tham chiếu</span>
                <span className="ma">{theCpDs[0]}</span>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0560a6" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          )}

          {/* Chuyển quỹ không có mục Chi tiết: Nợ theo Đến quỹ, Có theo Từ quỹ như bản web (T1138). Phiếu thu, chi: tài khoản ở từng dòng Chi tiết (T1178) */}
          {proTk && isCq && cacOTk({ tkNo: denQuy ? tkQuyCua(denQuy) : '', tkCo: quy ? tkQuyCua(quy) : '' }, () => undefined)}

          {/* Ghi chú rộng hết thẻ */}
          <textarea
            className="m-tc-lap-textarea m-t650-ghi-chu"
            aria-label="Ghi chú"
            rows={1}
            value={ghiChu}
            onChange={e => {
              doiGhiChu(e.target.value)
              setDaSua(true)
            }}
            placeholder="Ghi chú"
          />
        </section>

        {/* 2. Thẻ ĐỐI TƯỢNG: đối tượng, địa chỉ, người giao dịch */}
        <section className="m-tc-lap-card m-t650-the">
          <div className="m-t650-tieu">Đối tượng</div>
          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan">Đối tượng</label>
            <div
              className="m-tc-lap-dt-box"
              onClick={() => setMoChonDt(true)}
            >
              <span className={`ten${!doiTuong ? ' trong' : ''}`}>{doiTuong || 'Chọn đối tượng'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>

          <div className="m-tc-lap-field m-t650-hang">
            <label className="nhan" htmlFor="tc-nguoi-gd">Người giao dịch</label>
            <input
              id="tc-nguoi-gd"
              type="text"
              className="m-tc-lap-inp"
              value={nguoiGiaoDich}
              onChange={e => {
                setNguoiGiaoDich(e.target.value)
                setDaSua(true)
              }}
              placeholder="Nhập tên"
            />
          </div>
        </section>

        {/* Hoá đơn của phiếu chi, chỉ gói Pro: tích Có hoá đơn mới nhập thông tin hoá đơn, bút toán thuế nằm dưới từng dòng Chi tiết (T1178) */}
        {proTk && isChi && (
          <section className="m-tc-lap-card m-t650-the">
            <label className="m-t1178-tich">
              <input type="checkbox" className="m-t1027-cb" checked={batHd} onChange={e => { setBatHd(e.target.checked); setDaSua(true) }} />
              Có hoá đơn
            </label>
            {coHd && (
              <>
                <div className="m-tc-lap-field m-t650-hang">
                  <label className="nhan" htmlFor="tc-so-hd">Số hoá đơn <span className="sao">*</span></label>
                  <input id="tc-so-hd" type="text" inputMode="numeric" className="m-tc-lap-inp" value={soHd} placeholder="Nhập số" onChange={e => { setSoHd(e.target.value); setDaSua(true) }} />
                </div>
                <div className="m-tc-lap-field m-t650-hang">
                  <label className="nhan" htmlFor="tc-ky-hieu-hd">Ký hiệu <span className="sao">*</span></label>
                  <input id="tc-ky-hieu-hd" type="text" className="m-tc-lap-inp" value={kyHieuHd} maxLength={7} placeholder="vd 1C26TMM" onChange={e => { setKyHieuHd(e.target.value.toUpperCase()); setDaSua(true) }} />
                </div>
                <div className="m-tc-lap-field m-t650-hang">
                  <label className="nhan">Ngày hoá đơn <span className="sao">*</span></label>
                  {oChon(ngayHd, 'Chọn ngày', () => setMoLichHd(true))}
                </div>
              </>
            )}
          </section>
        )}

        {/* 3. Thẻ CHI TIẾT (mọi gói, trừ chuyển quỹ T555) */}
        {!coTienDau && traNoMode && (
          <section className="m-tc-lap-card m-t650-the" data-hd="chi-tiet">
            <div className="m-t650-tieu">
              Chi tiết {traNo.length > 0 && <small>{traNo.length} phiếu mua</small>}
            </div>
            <MTraNoNcc ncc={doiTuong} ds={dsTraNo} chon={traNo} onChange={v => { setTraNo(v); setDaSua(true) }} />
          </section>
        )}
        {!coTienDau && !traNoMode && (
          <section className="m-tc-lap-card m-t650-the" data-hd="chi-tiet">
            <div className="m-t650-tieu">
              Chi tiết {dsDong.length > 0 && <small>{dsDong.length} dòng</small>}
            </div>
            {dsDong.length === 0 && (
              <div className="m-t650-trong">
                <svg width="96" height="80" viewBox="0 0 96 80" fill="none" aria-hidden="true">
                  <ellipse cx="48" cy="72" rx="32" ry="5" fill="#f1f5f9" />
                  <rect x="24" y="14" width="48" height="56" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path d="M34 30h28M34 40h28M34 50h18" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="70" cy="56" r="11" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
                  <path d="M70 51v10M65 56h10" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <span>Chưa có dòng chi tiết nào</span>
              </div>
            )}
            {dsDong.map((d, idx) => {
              const moRong = dongMoRong[idx] ?? false
              return (
                <div key={idx} className="m-tc-lap-dong-item">
                  {/* Chỉ một dòng thì không hiện đầu dòng "Dòng 1"; từ 2 dòng mới hiện kèm nút xoá */}
                  {dsDong.length > 1 && (
                    <div className="m-tc-dong-item-dau">
                      <span className="ten">Dòng {idx + 1}</span>
                      <button
                        type="button"
                        className="m-tc-btn-xoa-dong"
                        onClick={() => handleXoaDong(idx)}
                        aria-label={`Xoá dòng ${idx + 1}`}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <div className="m-tc-lap-field m-t650-hang">
                    <label className="nhan">Diễn giải</label>
                    <input
                      type="text"
                      className="m-tc-lap-inp"
                      value={d.ten}
                      onChange={e => handleSuaDong(idx, { ten: e.target.value })}
                      placeholder="Nhập diễn giải"
                    />
                  </div>

                  <div className="m-tc-lap-field m-t650-hang">
                    <label className="nhan">Thành tiền</label>
                    <div className="m-tc-lap-inp-tien-wrap">
                      <input
                        type="text"
                        inputMode="numeric"
                        className={`m-tc-lap-inp${idx === 0 ? ' m-lp-tien-inp' : ''}`}
                        value={money(d.tien)}
                        onChange={e => {
                          const num = docSoVN(goSoVN(e.target.value, false))
                          handleSuaDong(idx, { tien: num, gia: num })
                        }}
                        placeholder="0"
                      />
                      <span className="don-vi">đ</span>
                    </div>
                  </div>

                  {/* Nút toggle mở rộng thông tin dòng (chỉ gói có phí QD18) */}
                  {proTk && cacOTk(d, o => () => setChonO({ i: idx, o }))}
                  {coHd && kkHd.map((k, i) => k.lk === idx && oThue(k, i))}
                  {s.goi !== 'S' && !proTk && (
                    <div className="m-tc-lap-mo-rong">
                      <button
                        type="button"
                        className="m-tc-btn-toggle-mo-rong"
                        onClick={() => setDongMoRong(m => ({ ...m, [idx]: !moRong }))}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: moRong ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                        <span>Thêm thông tin dòng</span>
                      </button>
                      <span className="m-tc-subtext">Lý do chi, Đối tượng, Công việc</span>

                      {moRong && (
                        <div className="m-tc-lap-cac-truong-mo-rong">
                          <div className="m-tc-lap-field m-t650-hang">
                            <label className="nhan">Công việc</label>
                            <input
                              type="text"
                              className="m-tc-lap-inp"
                              value={d.cv || ''}
                              onChange={e => handleSuaDong(idx, { cv: e.target.value })}
                              placeholder="Công việc hoặc sự kiện"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            <button
              type="button"
              className="m-t650-them-dong"
              onClick={handleThemDong}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M12 7.5v9M7.5 12h9" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span>Thêm dòng</span>
            </button>

            {/* Dòng thuế thêm tay trên web, không gắn với dòng Chi tiết nào */}
            {coHd && kkHd.map((k, i) => k.lk === undefined && oThue(k, i, () => { setKkHd(ds => ds.filter((_, j) => j !== i)); setDaSua(true) }))}
            {coHd && <div className="m-tc-dong-tong-muc"><span>Tổng tiền thuế</span><span className="so">{money(tongThue)} đ</span></div>}
            {dangSua && !coHd && dongTongCong}
          </section>
        )}
      </main>

      {/* ── CHÂN: một nút Lưu rộng hết màn (T650); huỷ bằng mũi tên quay lại. Tạo mới thì Tổng cộng ghim trên nút Lưu ── */}
      <footer className="m-tc-lap-footer m-lp-day">
        {(!dangSua || traNoMode || coHd) && !coTienDau && dongTongCong}
        <button
          type="button"
          className="m-tc-btn-luu m-lp-nut-chinh m-lp-nut-luu"
          onClick={handleLuu}
          data-hd="luu"
        >
          Lưu
        </button>
      </footer>

      {/* ── SHEET CHỌN ĐỐI TƯỢNG: cùng bố cục sheet Chọn nhà cung cấp của phiếu mua (T604, T621) ── */}
      {moChonDt && (
        <div className="m-tam-overlay" onClick={() => setMoChonDt(false)}>
          <div className="m-tam-hop m-t600-sheet-85" onClick={e => e.stopPropagation()}>
            <div className="m-tam-dau">
              <h2 className="m-tam-tieu">Chọn đối tượng</h2>
              <button type="button" className="m-tam-dong-btn" onClick={() => setMoChonDt(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" kieu="net" />
              </button>
            </div>

            <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)' }}>
              <div className="m-lp-tim-hang-wrap" style={{ width: '100%' }}>
                <Icon n="search" className="ic sm m-lp-tim-ic" kieu="net" />
                <input
                  type="text"
                  className="m-lp-tim-hang-inp"
                  placeholder="Tìm tên, mã, MST, SĐT..."
                  value={timDt}
                  onChange={e => setTimDt(e.target.value)}
                />
                {timDt && (
                  <button type="button" className="m-lp-tim-hang-x" onClick={() => setTimDt('')}>
                    <Icon n="x" className="ic sm" kieu="net" />
                  </button>
                )}
              </div>
              {/* Lọc loại đối tượng: thu chi chọn được cả nhà cung cấp, nhân viên, khách hàng */}
              <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
                {([['all', 'Tất cả'], ['ncc', 'Nhà cung cấp'], ['nv', 'Nhân viên'], ['kh', 'Khách hàng']] as const).map(([k, nhan]) => (
                  <button
                    key={k}
                    type="button"
                    className={`btn ${tabLoaiDt === k ? 'pri' : 'sub'} sm`}
                    style={{ height: 28, borderRadius: 14, fontSize: 12, padding: '0 12px', whiteSpace: 'nowrap', flexShrink: 0 }}
                    onClick={() => setTabLoaiDt(k)}
                  >
                    {nhan}
                  </button>
                ))}
              </div>
            </div>

            <div className="m-t601-thanh-cong-cu">
              <button
                type="button"
                className="m-t601-btn-ib"
                aria-label="Thêm đối tượng mới"
                onClick={() => {
                  const loaiMacDinh = tabLoaiDt === 'ncc' ? 'Nhà cung cấp' : tabLoaiDt === 'nv' ? 'Nhân viên' : tabLoaiDt === 'kh' ? 'Khách hàng' : isChi ? 'Nhà cung cấp' : 'Khách hàng'
                  setFormLoaiDt(loaiMacDinh)
                  const allDt = getAllCatalogRows('1.5')
                  setFormMaDt(sinhMaKeTiep('1.5', { loai: loaiMacDinh, ten: '' }, allDt))
                  setFormTenDt(timDt.trim())
                  setFormMstDt('')
                  setFormDiaChiDt('')
                  setFormEmailDt('')
                  setFormSdtDt('')
                  setLoiDt('')
                  setMoThemDt(true)
                }}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </button>
              <button
                type="button"
                className="m-t601-btn-ib"
                aria-label="Tải lại danh sách"
                onClick={() => {
                  setDangTaiDt(true)
                  setTimeout(() => setDangTaiDt(false), 300)
                }}
                title="Tải lại danh sách"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 12a8 8 0 1 1-2.34-5.66" />
                  <path d="M20 4v5h-5" />
                </svg>
              </button>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center' }}>
                {dsDoiTuongLoc.length} đối tượng
              </span>
            </div>

            <div className="m-t600-sheet-than" style={{ padding: '8px 16px' }}>
              {dangTaiDt ? (
                <div className="m-tc-dt-dang-tai">Đang tải dữ liệu</div>
              ) : dsDoiTuongLoc.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                  Không tìm thấy kết quả phù hợp
                </div>
              ) : (
                dsDoiTuongLoc.map(d => {
                  const isChon = d.ten === doiTuong
                  const vietTat = vietTatTenNcc(d.ten)
                  return (
                    <div
                      key={d.ma}
                      className={`m-t600-hang-ncc ${isChon ? 'on' : ''}`}
                      onClick={() => {
                        setDoiTuong(d.ten)
                        if (d.diaChi) setDiaChi(d.diaChi)
                        setMoChonDt(false)
                        setDaSua(true)
                      }}
                    >
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'var(--tint)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 13,
                        flexShrink: 0
                      }}>
                        {vietTat}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--fg)' }}>{d.ten}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                          {d.ma} · {d.loai}{d.mst ? ` · MST ${d.mst}` : ''}
                        </div>
                      </div>
                      {isChon && <span style={{ color: 'var(--blue)' }}><Icon n="check" className="ic sm" kieu="net" /></span>}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── B4: SUB-SHEET THÊM ĐỐI TƯỢNG (chồng lên sheet Chọn đối tượng, thấp hơn 60px) ── */}
      {moThemDt && (
        <div className="m-tam-overlay m-t609-sub-overlay" onClick={() => setMoThemDt(false)}>
          <div className="m-tam-hop m-t609-sub-sheet" onClick={e => e.stopPropagation()}>
            <div className="m-tam-dau">
              <h2 className="m-tam-tieu">Thêm đối tượng</h2>
              <button type="button" className="m-tam-dong-btn" onClick={() => setMoThemDt(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" kieu="net" />
              </button>
            </div>

            <div className="m-t600-sheet-than" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="m-t600-o-nhap-f">
                <label className="m-t600-lbl">Loại đối tượng <em>*</em></label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(['Nhà cung cấp', 'Nhân viên', 'Khách hàng'] as const).map(lx => (
                    <button
                      key={lx}
                      type="button"
                      className={`m-tc-dt-chip${formLoaiDt === lx ? ' on' : ''}`}
                      onClick={() => {
                        setFormLoaiDt(lx)
                        const allDt = getAllCatalogRows('1.5')
                        setFormMaDt(sinhMaKeTiep('1.5', { loai: lx, ten: formTenDt }, allDt))
                      }}
                    >
                      {lx}
                    </button>
                  ))}
                </div>
              </div>

              {formLoaiDt !== 'Nhân viên' && (
                <div className="m-t600-o-nhap-f">
                  <label className="m-t600-lbl">Mã số thuế</label>
                  <input
                    type="text"
                    className="m-t600-inp"
                    value={formMstDt}
                    onChange={e => setFormMstDt(e.target.value)}
                    placeholder="Mã số thuế doanh nghiệp / hộ KD"
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10 }}>
                <div className="m-t600-o-nhap-f">
                  <label className="m-t600-lbl">Mã đối tượng <em>*</em></label>
                  <input
                    type="text"
                    className="m-t600-inp"
                    value={formMaDt}
                    onChange={e => setFormMaDt(e.target.value)}
                    placeholder="Tự sinh"
                  />
                </div>
                <div className="m-t600-o-nhap-f">
                  <label className="m-t600-lbl">Tên đối tượng <em>*</em></label>
                  <input
                    type="text"
                    className="m-t600-inp"
                    value={formTenDt}
                    onChange={e => setFormTenDt(e.target.value)}
                    placeholder="Tên công ty hoặc người nộp, người nhận"
                  />
                </div>
              </div>

              <div className="m-t600-o-nhap-f">
                <label className="m-t600-lbl">Địa chỉ</label>
                <input
                  type="text"
                  className="m-t600-inp"
                  value={formDiaChiDt}
                  onChange={e => setFormDiaChiDt(e.target.value)}
                  placeholder="Số nhà, đường, phường, quận..."
                />
              </div>

              <div className="m-t600-o-nhap-f">
                <label className="m-t600-lbl">Email</label>
                <input
                  type="email"
                  className="m-t600-inp"
                  value={formEmailDt}
                  onChange={e => setFormEmailDt(e.target.value)}
                  placeholder="email@congty.com"
                />
              </div>

              <div className="m-t600-o-nhap-f">
                <label className="m-t600-lbl">Số điện thoại</label>
                <input
                  type="tel"
                  className="m-t600-inp"
                  value={formSdtDt}
                  onChange={e => setFormSdtDt(e.target.value)}
                  placeholder="0901234567"
                />
              </div>

              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                Mã đối tượng tự sinh, sửa được. Thông tin khác bổ sung ở Danh mục đối tượng.
              </div>
              {loiDt && <div className="m-t601-loi">{loiDt}</div>}
            </div>

            <div className="m-t600-sheet-day">
              <button
                type="button"
                className="m-t601-btn-foot-huy"
                onClick={() => setMoThemDt(false)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="m-t601-btn-foot-pri"
                disabled={!formTenDt.trim()}
                onClick={() => {
                  const ten = formTenDt.trim()
                  if (!ten) {
                    setLoiDt('Vui lòng nhập tên đối tượng')
                    return
                  }
                  const allDt = getAllCatalogRows('1.5')
                  const ma = formMaDt.trim() || sinhMaKeTiep('1.5', { loai: formLoaiDt, ten }, allDt)
                  const mst = formMstDt.trim()
                  const dc = formDiaChiDt.trim()
                  const email = formEmailDt.trim()
                  const sdt = formSdtDt.trim()
                  addCatalogRow('1.5', {
                    ma,
                    ten,
                    loai: formLoaiDt,
                    mst,
                    diaChi: dc,
                    email,
                    sdt,
                    dongY: 1,
                  })
                  setDoiTuong(ten)
                  if (dc) setDiaChi(dc)
                  setDaSua(true)
                  setLoiDt('')
                  setMoThemDt(false)
                  setMoChonDt(false)
                }}
              >
                Lưu và chọn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sheet chọn chi nhánh */}
      <MChon
        mo={moChonCn}
        onDong={() => setMoChonCn(false)}
        tieuDe="Chọn chi nhánh"
        ds={CUA_HANG.map(c => ({ k: c.ten, ten: c.ten }))}
        chon={cuaHang}
        onChon={handleChonCn}
      />

      {/* Sheet chọn loại phiếu */}
      <MChon
        mo={moChonLoai}
        onDong={() => setMoChonLoai(false)}
        tieuDe="Chọn loại phiếu"
        ds={dsLoaiOptions}
        chon={loai}
        onChon={k => {
          setLoai(k)
          const pfx = (k === 'chi' ? 'PC' : k === 'unc' ? 'BN' : k === 'thu' ? 'PT' : k === 'bc' ? 'BC' : 'CQ')
          if (!dangSua) setSoCt(soKeTiep(manKey, `${pfx}2610-`))
          setMoChonLoai(false)
          setDaSua(true)
          // Đổi loại phiếu: kiểm tra quỹ có còn hợp lệ không
          const ch = CUA_HANG.find(c => c.ten === cuaHang || c.id === cuaHang)
          if (k === 'thu' || k === 'chi') {
            const quyTm = ch ? `Quỹ tiền mặt ${ch.ngan}` : ''
            if (quy !== quyTm) setQuy('')
          } else if (k === 'bc' || k === 'unc') {
            const listNh = TK_NGAN_HANG.map(t => `${t.nh.split(',')[0]} ${t.so}`)
            if (!listNh.includes(quy)) setQuy('')
          }
        }}
      />

      {/* ── SHEET CHỌN QUỸ: theo khuôn MLapPhieu.tsx:3190-3250 (T621) ── */}
      {moChonQuy && (
        <div className="m-tam-overlay" onClick={() => setMoChonQuy(false)}>
          <div className="m-tam-hop m-t600-sheet-70" onClick={e => e.stopPropagation()}>
            <div className="m-tam-dau">
              <div>
                <h2 className="m-tam-tieu">
                  {loai === 'thu' || loai === 'chi' ? 'Chọn quỹ tiền mặt' : loai === 'bc' || loai === 'unc' ? 'Chọn quỹ ngân hàng' : 'Chọn quỹ tiền'}
                </h2>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  Cửa hàng {cuaHang || 'Phố Mây Nguyễn Trãi'}{soTien > 0 ? <> · {isChi ? 'cần chi' : 'cần thu'} <b style={{ color: 'var(--ink)' }}>{money(soTien)} đ</b></> : null}
                </div>
              </div>
              <button type="button" className="m-tam-dong-btn" onClick={() => setMoChonQuy(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" kieu="net" />
              </button>
            </div>

            <div className="m-t600-sheet-than" style={{ padding: '8px 16px' }}>
              <div style={{ padding: '0 0 10px' }}>
                <div className="m-t601-o-tim">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-4-4" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Tìm quỹ…"
                    value={timQuy}
                    onChange={e => setTimQuy(e.target.value)}
                  />
                  {timQuy && (
                    <button type="button" className="m-lp-tim-hang-x" onClick={() => setTimQuy('')} style={{ border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Icon n="x" className="ic sm" kieu="net" />
                    </button>
                  )}
                </div>
              </div>

              {dsQuyLoc.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                  Không tìm thấy quỹ phù hợp
                </div>
              ) : (
                dsQuyLoc.map((q, idx) => {
                  const sd = soDuQuy(q.ten)
                  const khongDu = isChi && soTien > 0 && sd < soTien
                  const isChon = quy === q.ten
                  const hienNhom = idx === 0 || q.loai !== dsQuyLoc[idx - 1].loai
                  return (
                    <div key={q.ten}>
                      {hienNhom && (
                        <div className="m-t601-nhom-chu" style={{ margin: idx === 0 ? '0 -16px 8px' : '8px -16px', padding: '4px 16px 6px' }}>
                          {q.loai === 'tm' ? 'TIỀN MẶT' : 'NGÂN HÀNG'}
                        </div>
                      )}
                      <div
                        className={`m-t600-hang-quy ${isChon ? 'on' : ''}`}
                        onClick={() => {
                          setQuy(q.ten)
                          if (isCq && denQuy === q.ten) {
                            setDenQuy('')
                          }
                          setMoChonQuy(false)
                          setDaSua(true)
                        }}
                      >
                        <span className={`m-t601-quy-ic ${q.loai}`}>
                          {q.loai === 'tm' ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#138a52" strokeWidth="1.8">
                              <rect x="2" y="6" width="20" height="13" rx="2" />
                              <circle cx="12" cy="12.5" r="2.5" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0560a6" strokeWidth="1.8">
                              <path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18" />
                            </svg>
                          )}
                        </span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>{q.ten}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            Số dư {money(sd)} đ
                            {khongDu && <span style={{ color: 'var(--orange-d)', marginLeft: 6 }}> · không đủ chi {money(soTien)} đ</span>}
                          </div>
                        </div>
                        {isChon && <span style={{ color: 'var(--blue)' }}><Icon n="check" className="ic sm" kieu="net" /></span>}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="m-t600-sheet-day">
              <button
                type="button"
                className="btn pri"
                style={{ width: '100%', height: 48, borderRadius: 10, fontSize: 15, fontWeight: 600 }}
                onClick={() => setMoChonQuy(false)}
              >
                Chọn quỹ này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SHEET CHỌN ĐẾN QUỸ (T920) ── */}
      {moChonDenQuy && (
        <div className="m-tam-overlay" onClick={() => setMoChonDenQuy(false)}>
          <div className="m-tam-hop m-t600-sheet-70" onClick={e => e.stopPropagation()}>
            <div className="m-tam-dau">
              <div>
                <h2 className="m-tam-tieu">Chọn đến quỹ</h2>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  Cửa hàng {cuaHang || 'Phố Mây Nguyễn Trãi'}
                </div>
              </div>
              <button type="button" className="m-tam-dong-btn" onClick={() => setMoChonDenQuy(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" kieu="net" />
              </button>
            </div>

            <div className="m-t600-sheet-than" style={{ padding: '8px 16px' }}>
              <div style={{ padding: '0 0 10px' }}>
                <div className="m-t601-o-tim">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-4-4" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Tìm quỹ…"
                    value={timDenQuy}
                    onChange={e => setTimDenQuy(e.target.value)}
                  />
                  {timDenQuy && (
                    <button type="button" className="m-lp-tim-hang-x" onClick={() => setTimDenQuy('')} style={{ border: 0, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Icon n="x" className="ic sm" kieu="net" />
                    </button>
                  )}
                </div>
              </div>

              {dsDenQuyLoc.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                  Không tìm thấy quỹ phù hợp
                </div>
              ) : (
                dsDenQuyLoc.map((tenQuy, idx) => {
                  const sd = soDuQuy(tenQuy)
                  const loaiQ = tenQuy.startsWith('Quỹ tiền mặt') ? 'tm' : 'nh'
                  const isChon = denQuy === tenQuy
                  const prevLoai = idx > 0 ? (dsDenQuyLoc[idx - 1].startsWith('Quỹ tiền mặt') ? 'tm' : 'nh') : ''
                  const hienNhom = idx === 0 || loaiQ !== prevLoai
                  return (
                    <div key={tenQuy}>
                      {hienNhom && (
                        <div className="m-t601-nhom-chu" style={{ margin: idx === 0 ? '0 -16px 8px' : '8px -16px', padding: '4px 16px 6px' }}>
                          {loaiQ === 'tm' ? 'TIỀN MẶT' : 'NGÂN HÀNG'}
                        </div>
                      )}
                      <div
                        className={`m-t600-hang-quy ${isChon ? 'on' : ''}`}
                        onClick={() => {
                          setDenQuy(tenQuy)
                          setLoiDenQuy('')
                          setMoChonDenQuy(false)
                          setDaSua(true)
                        }}
                      >
                        <span className={`m-t601-quy-ic ${loaiQ}`}>
                          {loaiQ === 'tm' ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#138a52" strokeWidth="1.8">
                              <rect x="2" y="6" width="20" height="13" rx="2" />
                              <circle cx="12" cy="12.5" r="2.5" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0560a6" strokeWidth="1.8">
                              <path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18" />
                            </svg>
                          )}
                        </span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>{tenQuy}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            Số dư {money(sd)} đ
                          </div>
                        </div>
                        {isChon && <span style={{ color: 'var(--blue)' }}><Icon n="check" className="ic sm" kieu="net" /></span>}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="m-t600-sheet-day">
              <button
                type="button"
                className="btn pri"
                style={{ width: '100%', height: 48, borderRadius: 10, fontSize: 15, fontWeight: 600 }}
                onClick={() => setMoChonDenQuy(false)}
              >
                Chọn quỹ này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SHEET CHỌN LÝ DO THU/CHI: cùng bố cục sheet Chọn nhà cung cấp của phiếu mua (T604, T621) ── */}
      {moChonLyDo && (
        <div className="m-tam-overlay" onClick={() => setMoChonLyDo(false)}>
          <div className="m-tam-hop m-t600-sheet-85" onClick={e => e.stopPropagation()}>
            <div className="m-tam-dau">
              <h2 className="m-tam-tieu">{isChi ? 'Chọn lý do chi' : 'Chọn lý do thu'}</h2>
              <button type="button" className="m-tam-dong-btn" onClick={() => setMoChonLyDo(false)} aria-label="Đóng">
                <Icon n="x" className="ic sm" kieu="net" />
              </button>
            </div>

            <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)' }}>
              <div className="m-lp-tim-hang-wrap" style={{ width: '100%' }}>
                <Icon n="search" className="ic sm m-lp-tim-ic" kieu="net" />
                <input
                  type="text"
                  className="m-lp-tim-hang-inp"
                  placeholder="Tìm tên, mã lý do..."
                  value={timLy}
                  onChange={e => setTimLy(e.target.value)}
                />
                {timLy && (
                  <button type="button" className="m-lp-tim-hang-x" onClick={() => setTimLy('')}>
                    <Icon n="x" className="ic sm" kieu="net" />
                  </button>
                )}
              </div>
            </div>

            <div className="m-t601-thanh-cong-cu">
              <button
                type="button"
                className="m-t601-btn-ib"
                aria-label={isChi ? 'Thêm lý do chi mới' : 'Thêm lý do thu mới'}
                onClick={() => {
                  const meta = getDmMeta(isChi ? 'ly:chi' : 'ly:thu')
                  setFormMaLy(sinhMaKeTiep(meta.catKey, { ten: '' }, meta.all))
                  setFormTenLy(timLy.trim())
                  setFormChiPhiLy(false)
                  setLoiLy('')
                  setMoThemLy(true)
                }}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </button>
              <button
                type="button"
                className="m-t601-btn-ib"
                aria-label="Tải lại danh sách"
                onClick={() => {
                  setDangTaiLy(true)
                  setTimeout(() => setDangTaiLy(false), 300)
                }}
                title="Tải lại danh sách"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 12a8 8 0 1 1-2.34-5.66" />
                  <path d="M20 4v5h-5" />
                </svg>
              </button>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center' }}>
                {dsLyDoLoc.length} lý do
              </span>
            </div>

            <div className="m-t600-sheet-than" style={{ padding: '8px 16px' }}>
              {dangTaiLy ? (
                <div className="m-tc-dt-dang-tai">Đang tải dữ liệu</div>
              ) : dsLyDoLoc.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                  Không tìm thấy kết quả phù hợp
                </div>
              ) : (
                dsLyDoLoc.map(l => {
                  const isChon = l.ten === lyDo
                  const vietTat = vietTatTenNcc(l.ten)
                  return (
                    <div
                      key={l.ten}
                      className={`m-t600-hang-ncc ${isChon ? 'on' : ''}`}
                      onClick={() => {
                        chonLyDo(l.ten)
                        setMoChonLyDo(false)
                      }}
                    >
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'var(--tint)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 13,
                        flexShrink: 0
                      }}>
                        {vietTat}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--fg)' }}>{l.ten}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                          {l.ma ? `${l.ma} · ` : ''}{isChi ? 'Chi tiền' : 'Thu tiền'}
                        </div>
                      </div>
                      {isChon && <span style={{ color: 'var(--blue)' }}><Icon n="check" className="ic sm" kieu="net" /></span>}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── B4: SUB-SHEET THÊM LÝ DO THU/CHI (chồng lên sheet Chọn lý do, thấp hơn 60px) ── */}
      {moThemLy && (() => {
        const meta = getDmMeta(isChi ? 'ly:chi' : 'ly:thu')
        return (
          <div className="m-tam-overlay m-t609-sub-overlay" onClick={() => setMoThemLy(false)}>
            <div className="m-tam-hop m-t609-sub-sheet" onClick={e => e.stopPropagation()}>
              <div className="m-tam-dau">
                <h2 className="m-tam-tieu">{isChi ? 'Thêm lý do chi' : 'Thêm lý do thu'}</h2>
                <button type="button" className="m-tam-dong-btn" onClick={() => setMoThemLy(false)} aria-label="Đóng">
                  <Icon n="x" className="ic sm" kieu="net" />
                </button>
              </div>

              <div className="m-t600-sheet-than" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10 }}>
                  <div className="m-t600-o-nhap-f">
                    <label className="m-t600-lbl">Mã lý do <em>*</em></label>
                    <input
                      type="text"
                      className="m-t600-inp"
                      value={formMaLy}
                      onChange={e => setFormMaLy(e.target.value)}
                      placeholder="Tự sinh"
                    />
                  </div>
                  <div className="m-t600-o-nhap-f">
                    <label className="m-t600-lbl">Lý do nghiệp vụ <em>*</em></label>
                    <input
                      type="text"
                      className="m-t600-inp"
                      value={formTenLy}
                      onChange={e => setFormTenLy(e.target.value)}
                      placeholder={isChi ? 'Vd: Chi tiền điện' : 'Vd: Thu tiền thanh lý'}
                    />
                  </div>
                </div>

                {isChi && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                    <input
                      type="checkbox"
                      checked={formChiPhiLy}
                      onChange={e => setFormChiPhiLy(e.target.checked)}
                    />
                    <span>Là chi phí</span>
                  </label>
                )}

                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                  Mã lý do tự sinh, sửa được. Thông tin khác bổ sung ở Danh mục lý do nghiệp vụ.
                </div>
                {loiLy && <div className="m-t601-loi">{loiLy}</div>}
              </div>

              <div className="m-t600-sheet-day">
                <button
                  type="button"
                  className="m-t601-btn-foot-huy"
                  onClick={() => setMoThemLy(false)}
                >
                  Huỷ
                </button>
                <button
                  type="button"
                  className="m-t601-btn-foot-pri"
                  disabled={!formTenLy.trim()}
                  onClick={() => {
                    const ten = formTenLy.trim()
                    if (!ten) {
                      setLoiLy('Vui lòng nhập tên lý do')
                      return
                    }
                    const ma = formMaLy.trim() || sinhMaKeTiep(meta.catKey, { ten }, meta.all)
                    const dong: Record<string, unknown> = { ma, ten, chiPhi: formChiPhiLy ? 1 : 0 }
                    addCatalogRow(meta.catKey, { ...dong, ...meta.cauHinh?.doi?.('chiPhi', dong, meta.all) })
                    chonLyDo(ten)
                    setLoiLy('')
                    setMoThemLy(false)
                    setMoChonLyDo(false)
                  }}
                >
                  Lưu và chọn
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Tấm chọn tài khoản, chi tiết đi kèm, thuế suất (T1178) */}
      <MChon
        mo={Boolean(chonO)}
        onDong={() => setChonO(null)}
        tieuDe={chonO?.o === 'loaiThue' ? 'Chọn thuế suất' : cotChon ? `Chọn ${cotChon[1].replace(/ (Nợ|Có)$/, '').toLowerCase()}` : `Chọn TK ${chonO?.o === 'tkCo' ? 'Có' : 'Nợ'}`}
        tim={chonO?.o !== 'loaiThue'}
        ds={dsChonO}
        chon={!chonO ? '' : chonO.o === 'loaiThue' ? kkHd[chonO.i]?.loaiThue : dongChon?.[chonO.o]}
        onChon={chonXong}
      />

      {/* Sheet chọn Tháng chi phí */}
      <MChon
        mo={moChonThangCp}
        onDong={() => setMoChonThangCp(false)}
        tieuDe="Chọn tháng ghi nhận"
        ds={dsThangOptions}
        chon={thangChiPhi}
        onChon={k => {
          setThangChiPhi(k)
          setMoChonThangCp(false)
          setDaSua(true)
        }}
      />

      {/* ── HỘP THÔNG BÁO TẠO THẺ CHI PHÍ PHÂN BỔ (T419, T633) ── */}
      {/* Bấm nền hoặc Esc: về phiếu vừa lưu như lưu thường (T889, như bản máy tính) */}
      {hoiThe && (
        <ThongBao
          loai="thongTin"
          nhan="Bước tiếp theo"
          tieuDe="Khoản chi này chia dần vào chi phí nhiều tháng"
          duKien={[
            { nhan: 'Phiếu', gt: hoiThe.soCt },
            { nhan: 'Khoản chi', gt: ghiChu || dsDong[0]?.ten || 'Chi phí chờ phân bổ' },
            { nhan: 'Số tiền', gt: money(soTien) },
          ]}
          moTa="Phần mềm mở màn Tạo thẻ chi phí phân bổ, điền sẵn số trên. Bạn sửa lại được."
          nutPhu={null}
          onDong={() => { const h = hoiThe; setHoiThe(null); nav(`${path}/${h.idMoi}`, { replace: true }) }}
          nut={{
            ten: 'Mở màn tạo thẻ',
            onClick: () => {
                  const h = hoiThe
                  setHoiThe(null)
                  nav('/app/ccdc/8-1-1?moi=the', {
                    state: {
                      tuPhieu: {
                        cn: cuaHang,
                        gt: soTien,
                        tien: soTien,
                        ngay: ngay,
                        ngayCt: ngay,
                        ngayPb: ngay,
                        ten: ghiChu || dsDong[0]?.ten || 'Chi phí chờ phân bổ',
                        ghiChuCt: ghiChu,
                        soCt: h.soCt,
                        idMoi: h.idMoi,
                        _goc: `${path}/${h.idMoi}`,
                        dong: [{
                          ten: ghiChu || dsDong[0]?.ten || 'Chi phí chờ phân bổ',
                          gt: soTien,
                        }],
                      },
                    },
                  })
            },
          }}
        />
      )}

      {moLichHd && <LichDon value={ngayHd || ngay} onChange={(val: string) => { setNgayHd(val); setMoLichHd(false); setDaSua(true) }} onDong={() => setMoLichHd(false)} />}

      {/* Sheet chọn Ngày */}
      {moLich && (
        <LichDon
          value={ngay}
          onChange={(val: string) => {
            setNgay(val)
            setMoLich(false)
            setDaSua(true)
          }}
          onDong={() => setMoLich(false)}
        />
      )}
      {chanKhoa && <ThongBao loai="chan" {...chanKhoa} nut={{ ten: 'Đóng', onClick: () => setChanKhoa(null) }} onDong={() => setChanKhoa(null)} />}
    </div>
  )
}
