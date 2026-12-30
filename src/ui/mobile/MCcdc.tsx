import { useEffect, useMemo, useState, type FC, type ReactNode } from 'react'
import { quayLaiMobile } from './quayLai'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { cuaHangHienTai, dsKyNam, kyMacDinh, ngayDauNam, ngayLamViec, truocDauNam, useSession } from '../../app/session'
import { hienMan, laBaoCao } from '../../app/registry'
import { CUA_HANG, LY_PHAN_BO_TEN } from '../../data/mock'
import { GOC_THE } from '../../modules/ccdc/goc-mau'
import { money, fold } from '../format'
import { Icon } from '../Icon'
import { ghiNhatKy, laDaXoa, suaPhieu, xoaPhieu } from '../generic/daXoa'
import { lyDoKhongXoaThe } from '../../modules/ccdc/the-phan-bo'
import { MDsChungTuChuan } from './MDsChungTuChuan'
import { MLoc, type GtLocMobile, MAC_DINH_LOC_MOBILE } from './MLoc'
import { MBaoCaoTheoDoi } from './MBaoCaoTheoDoi'
import { MChon } from './MChon'
import { MTheNoiDung, MTheSua, type TheMobile } from './MThePhanBo'
import { LichDon } from '../ChonNgay'
import { ThongBao } from '../ThongBao'
import { MTaoTheBoSung, useKhoanCho } from './MTaoTheBoSung'
import {
  daPhanBoToiKy,
  loaiTheTheoGoi,
  soTheKeTiep,
  type DongPb,
} from '../../modules/ccdc/the-phan-bo'

// Dữ liệu thẻ mẫu ccdc
const THE_MAU_BASE: TheMobile[] = ([
  { soThe: 'TCP2601-00001', loai: 'Công cụ dụng cụ', ngay: '05/01/2026', ten: 'Bộ nồi inox 50 lít', cn: 'Phố Mây Lê Lợi', gt: 24_600_000, ky: 12, soCt: 'PC2610-0250', ngayCt: '03/10/2026', ghiChuCt: 'Chi mua rau, củ tại chợ', _goc: '/app/tien/2-1-1/chi-3', dong: [{ ma: 'CCDC0001', ten: 'Bộ nồi inox 50 lít', gt: 24_600_000, ky: 12, sl: 1, dg: 24_600_000, ngayPb: '05/01/2026' }] },
  { soThe: 'TCP2606-00002', loai: 'Công cụ dụng cụ', ngay: '20/06/2026', ten: 'Bàn ghế gỗ khu ngoài trời', cn: 'Phố Mây Thảo Điền', gt: 86_400_000, ky: 24, soCt: 'PC2609-0240', ngayCt: '29/09/2026', ghiChuCt: 'Chi mua rau, củ tại chợ', _goc: '/app/tien/2-1-1/chi-6', dong: [{ ma: 'CCDC0002', ten: 'Bàn ghế gỗ khu ngoài trời', dvt: 'Bộ', gt: 86_400_000, ky: 24, sl: 1, dg: 86_400_000, ngayPb: '20/06/2026', ngung: true, ngayNgung: '31/08/2026' }] },
  { soThe: 'TCP2608-00003', loai: 'Công cụ dụng cụ', ngay: '01/08/2026', ten: 'Máy POS cầm tay và Máy xay', cn: 'Phố Mây Nguyễn Tri Phương', gt: 50_700_000, ky: 18, soCt: 'BN2610-0256', ngayCt: '05/10/2026', ghiChuCt: 'Trả tiền nhà cung cấp thịt bò', _goc: '/app/tien/2-1-1/unc-1', dong: [{ ma: 'CCDC0003', ten: 'Máy POS cầm tay', gt: 31_800_000, ky: 18, sl: 1, dg: 31_800_000, ngayPb: '01/08/2026' }, { ma: 'CCDC0004', ten: 'Máy xay sinh tố công nghiệp', gt: 18_900_000, ky: 12, sl: 1, dg: 18_900_000, ngayPb: '01/08/2026' }] },
  { soThe: 'TCP2607-00004', loai: 'Chi phí trả trước', ngay: '01/07/2026', ten: 'Tiền thuê mặt bằng trả trước 6 tháng', cn: 'Phố Mây Lê Lợi', gt: 594_000_000, ky: 6, soCt: 'BN2609-0236', ngayCt: '25/09/2026', ghiChuCt: 'Trả tiền thuê mặt bằng tháng 10', _goc: '/app/tien/2-1-1/unc-8', dong: [{ ma: 'TT001', ten: 'Tiền thuê mặt bằng trả trước 6 tháng', gt: 594_000_000, ky: 6, sl: 1, dg: 594_000_000, ngayPb: '01/07/2026' }] },
  { soThe: 'TCP2601-00005', loai: 'Chi phí trả trước', ngay: '01/01/2026', ten: 'Phí bản quyền phần mềm năm 2026', cn: 'Phố Mây Thảo Điền', gt: 18_000_000, ky: 12, soCt: 'BN2609-0237', ngayCt: '26/09/2026', ghiChuCt: 'Trả tiền nhà cung cấp thịt bò', _goc: '/app/tien/2-1-1/unc-7', dong: [{ ma: 'TT002', ten: 'Phí bản quyền phần mềm năm 2026', gt: 18_000_000, ky: 12, sl: 1, dg: 18_000_000, ngayPb: '01/01/2026' }] },
  { soThe: 'TCP2602-00006', loai: 'Chi phí trả trước', ngay: '01/02/2026', ten: 'Bảo hiểm cháy nổ 6 tháng', cn: 'Phố Mây Nguyễn Tri Phương', gt: 12_000_000, ky: 6, soCt: 'PC2609-0236', ngayCt: '26/09/2026', ghiChuCt: 'Chi tiền gas tháng 10', _goc: '/app/tien/2-1-1/chi-8', dong: [{ ma: 'TT003', ten: 'Bảo hiểm cháy nổ 6 tháng', gt: 12_000_000, ky: 6, sl: 1, dg: 12_000_000, ngayPb: '01/02/2026' }] },
  { soThe: 'TCP2611-00007', loai: 'Công cụ dụng cụ', ngay: '05/11/2026', ten: 'Dao thớt bếp trọn bộ', cn: 'Phố Mây Lê Lợi', gt: 9_600_000, ky: 12, soCt: 'PC2610-0259', ngayCt: '07/10/2026', ghiChuCt: 'Chi tiền điện tháng 9', _goc: '/app/tien/2-1-1/chi-0', dong: [{ ma: 'CCDC0005', ten: 'Dao thớt bếp trọn bộ', gt: 9_600_000, ky: 12, sl: 1, dg: 9_600_000, ngayPb: '05/11/2026' }] },
  { soThe: 'TCP2609-00008', loai: 'Chi phí trả trước', ngay: '01/09/2026', ten: 'Tiền thuê kho lạnh 6 tháng', cn: 'Phố Mây Thảo Điền', gt: 92_400_000, ky: 12, soCt: 'BN2610-0252', ngayCt: '03/10/2026', ghiChuCt: 'Trả tiền thuê mặt bằng tháng 10', _goc: '/app/tien/2-1-1/unc-2', dong: [{ ma: 'CPTT.0001', ten: 'Tiền thuê kho lạnh 6 tháng', gt: 54_000_000, ky: 6, sl: 1, dg: 54_000_000, ngayPb: '01/09/2026' }] },
  { soThe: 'TCP2609-00009', loai: 'Công cụ dụng cụ', ngay: '15/09/2026', ten: 'Ly thuỷ tinh 300ml và tủ mát', cn: 'Phố Mây Nguyễn Tri Phương', gt: 40_500_000, ky: 12, soCt: 'PC2609-0243', ngayCt: '30/09/2026', ghiChuCt: 'Chi tiền gas tháng 10', _goc: '/app/tien/2-1-1/chi-5', dong: [{ ma: 'CCDC0006', ten: 'Ly thuỷ tinh 300ml', gt: 7_200_000, ky: 12, sl: 240, dg: 30_000, ngayPb: '15/09/2026' }, { ma: 'CCDC0007', ten: 'Tủ mát 2 cánh', gt: 28_500_000, ky: 24, sl: 1, dg: 28_500_000, ngayPb: '15/09/2026' }] },
  { soThe: 'TCP2610-00010', loai: 'Tài sản cố định', ngay: '01/10/2026', ten: 'Máy rửa chén công nghiệp', cn: 'Phố Mây Lê Lợi', gt: 310_000_000, ky: 60, soCt: 'BN2609-0244', ngayCt: '28/09/2026', ghiChuCt: 'Nộp thuế GTGT tháng 9', _goc: '/app/tien/2-1-1/unc-5', dong: [{ ma: 'TSCD.0001', ten: 'Máy rửa chén công nghiệp', soHieu: 'MRC-HB-2026-01', moTa: 'Hobart AM15, công suất 1.000 đĩa/giờ, điện 3 pha, kèm bàn inox vào ra', gt: 186_000_000, ky: 60, sl: 1, dg: 186_000_000, ngayPb: '01/10/2026' }, { ma: 'TSCD.0002', ten: 'Hệ thống hút khói bếp', soHieu: 'HK-LL-02', moTa: 'Chụp hút inox 4 m, quạt ly tâm 7,5 kW, đường ống ra mái', gt: 124_000_000, ky: 60, sl: 1, dg: 124_000_000, ngayPb: '01/10/2026' }] },
  { soThe: 'TCP2601-00012', loai: 'Công cụ dụng cụ', _kieu: 'dau', ngay: '01/01/2026', ten: 'Bộ nồi inox và bếp á (dư đầu kỳ)', cn: 'Phố Mây Lê Lợi', gt: 39_000_000, ky: 24, dong: [{ ma: 'CCDC0008', ten: 'Bộ nồi inox 50 lít', dvt: 'Bộ', sl: 2, dg: 12_300_000, gt: 24_600_000, da: 8_200_000, ky: 24, kyDa: 8, ngayPb: '01/01/2026' }, { ma: 'CCDC0009', ten: 'Bếp á đôi công nghiệp', dvt: 'Cái', sl: 1, dg: 14_400_000, gt: 14_400_000, da: 7_200_000, ky: 24, kyDa: 12, ngayPb: '01/01/2026', ngung: true, ngayNgung: '30/09/2026' }] },
  // Thẻ dư đầu kỳ Chi phí trả trước, gói Free cũng thấy; cùng số liệu thẻ TDK2512-00001 bên web (T782)
  { soThe: 'TDK2512-00001', loai: 'Chi phí trả trước', _kieu: 'dau', ngay: '31/12/2025', ngayPb: '01/01/2026', ten: 'Tiền thuê kho tổng 24 tháng', cn: 'Phố Mây Thảo Điền', gt: 120_000_000, ky: 24, soCt: 'PC2501-0035', ngayCt: '02/01/2025', ghiChuCt: 'Trả trước tiền thuê kho tổng 2 năm', dong: [{ ma: 'CPTT.0005', ten: 'Tiền thuê kho tổng 24 tháng', gt: 120_000_000, da: 60_000_000, ky: 24, kyDa: 12, sl: 1, dg: 120_000_000, ngayPb: '01/01/2026' }] },
  { soThe: 'TCP2610-00011', loai: 'Chi phí trả trước', ngay: '07/10/2026', ten: 'Tiền nhà 6 tháng', cn: 'Phố Mây Lê Lợi', gt: 72_000_000, ky: 6, soCt: 'PC2610-0261', ngayCt: '07/10/2026', ghiChuCt: 'Tiền nhà 6 tháng', _goc: '/app/tien/2-1-1/chi-cpb', dong: [{ ma: 'CPTT.0004', ten: 'Tiền nhà 6 tháng', gt: 72_000_000, ky: 6, sl: 1, dg: 72_000_000, ngayPb: '07/10/2026' }] },
] as TheMobile[]).map(t => {
  // Chứng từ gốc, lý do nghiệp vụ cùng số liệu với thẻ mẫu bên web (goc-mau.ts, T1006)
  const g = GOC_THE.find(x => x[1] === t.soThe)
  if (g) return { ...t, soCt: g[2], ngayCt: g[3], ghiChuCt: g[4], lyDoCt: g[7], _goc: `/app/tien/2-1-1/${g[0]}` }
  if (t.soThe === 'TCP2610-00011') return { ...t, soCt: 'PC2610-0260', lyDoCt: 'Chi phí chờ phân bổ' }   // phiếu chi mẫu chi-cpb
  if (t._kieu === 'dau') return { ...t, lyDoCt: t.soThe === 'TDK2512-00001' ? 'Chi tiền thuê nhà' : 'Chi phí chờ phân bổ' }
  return t
})

type TheItem = TheMobile & {
  da?: number
  con?: number
  kyNay?: number
  het?: boolean
  ngayPb?: string
  ttCls?: string
  ttNhan?: string
  tien?: number
  tong?: number
}

/** Thẻ tạo trong phiên, giữ lại khi rời màn rồi quay lại (vd mở từ link Thẻ chi phí trên phiếu chi) (T421) */
const theTaoPhien: TheItem[] = []

// Kỳ yyyymm của ngày dd/mm/yyyy, kỳ liền trước (T645)
const thangCua = (ngay: string) => { const m = ngay.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? +m[3] * 100 + +m[2] : 0 }
const kyTruoc = (ky: number) => ky % 100 === 1 ? ky - 89 : ky - 1
const tenThang = (ky: number) => `${String(ky % 100).padStart(2, '0')}/${Math.floor(ky / 100)}`

export const MCcdc: FC<ScreenProps> = ({ sc, mod }) => {
  const { s, set, toast } = useSession()
  const nav = useNavigate()
  const loc = useLocation()
  const [sp] = useSearchParams()
  const cnChon = cuaHangHienTai(s)

  interface TuPhieuData {
    cn?: string
    gt?: number | string
    tien?: number | string
    ten?: string
    ghiChuCt?: string
    lyDoCt?: string
    ngay?: string
    ngayCt?: string
    ngayPb?: string
    soCt?: string
    idMoi?: string
    _goc?: string
    dong?: { ten?: string; gt?: number | string }[]
  }
  const tuPhieu = (loc.state as { tuPhieu?: TuPhieuData } | null)?.tuPhieu

  // Thẻ đã xoá (dm/8-1-1, cả từ máy tính) không hiện lại (T475)
  const [theList, setTheList] = useState<TheItem[]>(() => [...theTaoPhien, ...THE_MAU_BASE].filter(t => !laDaXoa('dm/8-1-1', t.soThe)))
  // ?mo=<số thẻ>: mở thẳng chi tiết thẻ, vd bấm Thẻ chi phí trên phiếu chi; quay lại thì về màn trước (T421)
  const [theXem, setTheXem] = useState<TheItem | null>(() => { const mo = sp.get('mo'); return mo ? [...theTaoPhien, ...THE_MAU_BASE].find(t => t.soThe === mo) ?? null : null })
  const [tuLink] = useState(() => Boolean(sp.get('mo')))
  useEffect(() => {
    const mo = sp.get('mo')
    if (mo) {
      const found = [...theTaoPhien, ...THE_MAU_BASE].find(t => t.soThe === mo) ?? null
      setTheXem(found)
    } else {
      setTheXem(null)
    }
  }, [sp])
  const [theSuaId, setTheSuaId] = useState<string | null>(null)
  const [moMenuMore, setMoMenuMore] = useState(false)
  const [hoiXoaThe, setHoiXoaThe] = useState(false)
  const [chanXoaThe, setChanXoaThe] = useState<string | null>(null)   // lý do không xoá được thẻ (T889: hộp chặn thay toast)
  const [moChonCn, setMoChonCn] = useState(false)
  const [moChonLoaiThe, setMoChonLoaiThe] = useState(false)
  const [themDau, setThemDau] = useState(false)
  const [moGhiTang, setMoGhiTang] = useState(() => Boolean(tuPhieu || sp.get('moi') === 'the'))
  const [cnGhiTang, setCnGhiTang] = useState<string>(() => tuPhieu?.cn || cnChon?.ten || 'Phố Mây Lê Lợi')
  const [moTheoDoi, setMoTheoDoi] = useState(false)

  // Form state ghi tăng mới
  const [ftLoai, setFtLoai] = useState('Chi phí trả trước')
  const [moChonLoai, setMoChonLoai] = useState(false)
  const [ftLyDo, setFtLyDo] = useState(() => tuPhieu?.lyDoCt || 'Chi phí chờ phân bổ')   // lý do nghiệp vụ của thẻ mới (T1006)
  const [ftTen, setFtTen] = useState(() => tuPhieu?.ten || tuPhieu?.ghiChuCt || tuPhieu?.dong?.[0]?.ten || '')
  const [ftGt, setFtGt] = useState(() => String(tuPhieu?.gt || tuPhieu?.tien || tuPhieu?.dong?.[0]?.gt || '24000000'))
  const [ftKy, setFtKy] = useState('12')
  const [ftNgayPb, setFtNgayPb] = useState(() => tuPhieu?.ngayPb || tuPhieu?.ngay || tuPhieu?.ngayCt || '01/10/2026')
  const [ftNgay, setFtNgay] = useState(() => tuPhieu?.ngay || tuPhieu?.ngayCt || '01/10/2026')
  const [daChonNgayPb, setDaChonNgayPb] = useState(() => Boolean(tuPhieu?.ngayPb))
  const [moLichGt, setMoLichGt] = useState(false)
  const [moLichPb, setMoLichPb] = useState(false)
  // Thẻ dư đầu kỳ dùng chung form, thêm giá trị và số tháng đã phân bổ (T644)
  const [ftDau, setFtDau] = useState(false)
  const [ftDa, setFtDa] = useState('')
  const [ftKyDa, setFtKyDa] = useState('')
  const [ftSoCt, setFtSoCt] = useState('')
  const [ftNgayCt, setFtNgayCt] = useState('')
  const [ftGhiChuCt, setFtGhiChuCt] = useState('')
  const [moLichCt, setMoLichCt] = useState(false)

  // Kỳ số liệu: 12 tháng của năm tài chính, mặc định tháng hiện tại (T645)
  const dsKy = useMemo(() => dsKyNam(s), [s])
  const kyMacDinhNay = kyMacDinh(s)

  const [chipTT, setChipTT] = useState('all')
  const [locMo, setLocMo] = useState(false)
  const [locVal, setLocVal] = useState<GtLocMobile>(() => ({
    ...MAC_DINH_LOC_MOBILE,
    thoiGian: 'tat-ca',
    chiNhanh: s.cuaHang || 'all',
    trangThai: 'all',
    ky: kyMacDinhNay,
    anHet: true,
  }))
  const kyHienTai = locVal.ky ?? kyMacDinhNay
  const anHet = locVal.anHet ?? true
  // Khoản chi phí chờ phân bổ chưa tạo thẻ tới hết kỳ đang xem, như dải cảnh báo web (T827)
  const khoanCho = useKhoanCho(kyHienTai)
  const [moBoSung, setMoBoSung] = useState(false)

  const dsChiNhanh = useMemo(
    () => [{ k: 'all', ten: 'Tất cả chi nhánh' }, ...CUA_HANG.map(c => ({ k: c.id, ten: c.ten }))],
    [],
  )

  const dsTrangThai = useMemo(
    () => [
      { k: 'all', ten: 'Tất cả' },
      { k: 'dang', ten: 'Đang phân bổ' },
      { k: 'het', ten: 'Đã phân bổ xong' },
    ],
    [],
  )

  useEffect(() => {
    setLocVal(prev => ({ ...prev, chiNhanh: s.cuaHang || 'all' }))
  }, [s.cuaHang])

  const handleApDungLoc = (val: GtLocMobile) => {
    setLocVal(val)
    if (val.chiNhanh !== undefined) {
      const ch = CUA_HANG.find(c => c.id === val.chiNhanh || c.ten === val.chiNhanh)
      const chId = ch ? ch.id : (val.chiNhanh === 'all' || !val.chiNhanh ? 'all' : val.chiNhanh)
      set({ cuaHang: chId })
    }
    if (val.trangThai !== undefined) setChipTT(val.trangThai || 'all')
  }

  const coLoc = kyHienTai !== kyMacDinhNay || !anHet || Boolean(locVal.trangThai && locVal.trangThai !== 'all')
  const laThangNay = kyHienTai === kyMacDinhNay

  // Danh sách theo kỳ số liệu: ẩn thẻ ghi tăng sau kỳ; đã phân bổ, còn lại tính tới hết kỳ (T645)
  const list = useMemo(() => {
    return theList
      .filter(t => !cnChon || t.cn === cnChon.ten)
      .filter(t => loaiTheTheoGoi(s.goi).includes(t.loai))   // gói Free chỉ thấy thẻ Chi phí trả trước (T605)
      .filter(t => thangCua(String(t.ngay)) <= kyHienTai)
      .map(t => {
        const da = daPhanBoToiKy(t, kyHienTai)
        const kyNay = da - daPhanBoToiKy(t, kyTruoc(kyHienTai))
        const con = Math.max(0, t.gt - da)
        // Ngày bắt đầu phân bổ sớm nhất của các dòng
        const ngayPb = (t.dong ?? []).map(d => String(d.ngayPb ?? t.ngay)).sort((a, b) => thangCua(a) * 100 + +a.slice(0, 2) - (thangCua(b) * 100 + +b.slice(0, 2)))[0] ?? String(t.ngay)
        const ttNhan = con <= 0 ? 'Đã phân bổ xong' : 'Đang phân bổ'
        const ttCls = con <= 0 ? 'dim' : 'ok'
        return {
          ...t,
          tien: t.gt,
          tong: t.gt,
          da,
          kyNay,
          con,
          ngayPb,
          ttNhan,
          ttCls,
        }
      })
      // Ẩn thẻ hết phân bổ như web: giữ thẻ còn phân bổ ở kỳ này hoặc còn giá trị sau kỳ này
      .filter(t => !anHet || t.kyNay > 0 || t.con > 0)
  }, [theList, cnChon, kyHienTai, s.goi, anHet])

  const listLoc = useMemo(() => {
    if (chipTT === 'dang') return list.filter(r => (r.con ?? 0) > 0)
    if (chipTT === 'het') return list.filter(r => (r.con ?? 0) <= 0)
    return list
  }, [list, chipTT])

  const nhanCn = cnChon ? cnChon.ten : 'CN: Tất cả'
  const chipHienTai = dsTrangThai.find(c => c.k === chipTT)
  const nhanTrangThai = chipHienTai ? `Trạng thái: ${chipHienTai.ten}` : 'Trạng thái'

  const chipsLoc = useMemo(() => {
    const arr: ReactNode[] = []
    arr.push(<span key="ky" className="m-chip-xem">Tháng {tenThang(kyHienTai)}</span>)
    arr.push(<span key="cn" className="m-chip-xem">{nhanCn}</span>)
    if (chipTT && chipTT !== 'all') {
      arr.push(<span key="tt" className="m-chip-xem">{nhanTrangThai}</span>)
    }
    return arr
  }, [kyHienTai, nhanCn, chipTT, nhanTrangThai])

  // Tabs ngang trên đầu danh sách (T363: ẩn tab ngoài gói theo hienMan / moDuoc / anNgoaiGoi; còn <= 1 tab thì ẩn luôn hàng tab)
  const tabs = useMemo(() => {
    const ds: { k: string; ten: string; on?: boolean; onClick?: () => void }[] = []

    const sc811 = mod?.screens.find(x => x.slug === '8-1-1' || x.code === '8.1.1')
    if (!sc811 || hienMan(sc811, s.goi, s.cheDo, s)) {
      ds.push({ k: '8-1-1', ten: 'Thẻ chi phí', on: true })
    }

    // Gói Pro như gói Plus: không có tab Tăng, giảm CCDC và Kiểm kê CCDC (T1172)
    const sc812 = s.goi === 'PR' ? undefined : mod?.screens.find(x => x.slug === '8-1-2' || x.code === '8.1.2')
    if (sc812 && hienMan(sc812, s.goi, s.cheDo, s)) {
      ds.push({ k: '8-1-2', ten: 'Tăng, giảm CCDC', onClick: () => nav('/app/ccdc/8-1-2') })
    }

    const sc813 = s.goi === 'PR' ? undefined : mod?.screens.find(x => x.slug === '8-1-3' || x.code === '8.1.3')
    if (sc813 && hienMan(sc813, s.goi, s.cheDo, s)) {
      ds.push({ k: '8-1-3', ten: 'Kiểm kê CCDC', onClick: () => nav('/app/ccdc/8-1-3') })
    }

    if (s.goi !== 'S') {
      ds.push({ k: 'bctd', ten: 'Báo cáo theo dõi', onClick: () => setMoTheoDoi(true) })
    }

    return ds
  }, [mod, s.goi, s.cheDo, s, nav])

  const hangTabs = tabs.length > 1 ? (
    <div className="m-tc-tabs" role="tablist">
      {tabs.map(t => (
        <button
          key={t.k}
          type="button"
          role="tab"
          aria-selected={Boolean(t.on)}
          className={`m-tc-tab-btn${t.on ? ' on' : ''}`}
          onClick={t.onClick}
        >
          {t.ten}
        </button>
      ))}
    </div>
  ) : undefined

  // T643: nút Thêm mới; gói Standard chọn Thẻ chi phí hoặc Thẻ chi phí dư đầu kỳ, gói khác mở thẳng thẻ dư đầu kỳ
  const handleThemMoi = () => {
    if (s.goi === 'S') setMoChonLoaiThe(true)
    else batDauThemDau()
  }

  const moTheDau = (cn: string) => {
    const [dd, mm, yy] = ngayDauNam(s).split('/').map(Number)
    const truoc = new Date(yy, mm - 1, dd - 1)
    const ngay = `${String(truoc.getDate()).padStart(2, '0')}/${String(truoc.getMonth() + 1).padStart(2, '0')}/${truoc.getFullYear()}`
    setTheSuaId(null)
    setFtDau(true)
    setFtLoai(loaiTheTheoGoi(s.goi)[0])
    setFtTen('')
    setFtGt('')
    setFtDa('')
    setFtKy('')
    setFtKyDa('')
    setFtSoCt('')
    setFtNgayCt('')
    setFtGhiChuCt('')
    setFtNgay(ngay)
    setFtNgayPb(ngayLamViec(s))   // thẻ dư đầu kỳ phân bổ từ Ngày bắt đầu làm việc (T782)
    setDaChonNgayPb(true)
    setCnGhiTang(cn)
    setMoGhiTang(true)
  }

  const batDauThemDau = () => {
    if (!cnChon) {
      setThemDau(true)
      setMoChonCn(true)
    } else {
      moTheDau(cnChon.ten)
    }
  }

  const handleBatDauThem = () => {
    setThemDau(false)
    setFtDau(false)
    setTheSuaId(null)
    setFtLoai('Chi phí trả trước')
    setFtTen('')
    setFtGt('24000000')
    setFtKy('12')
    setFtNgay('01/10/2026')
    setFtNgayPb('01/10/2026')
    setDaChonNgayPb(false)
    if (!cnChon) {
      setMoChonCn(true)
    } else {
      setCnGhiTang(cnChon.ten)
      setMoGhiTang(true)
    }
  }

  const handleChonCnDeThem = (ten: string) => {
    setMoChonCn(false)
    if (themDau) {
      moTheDau(ten)
      return
    }
    setCnGhiTang(ten)
    setMoGhiTang(true)
  }

  const valGt = Number(ftGt) || 0
  const valKy = Number(ftKy) || 12
  const valDa = ftDau ? Math.min(Number(ftDa) || 0, valGt) : 0
  const valKyDa = ftDau ? Math.min(Number(ftKyDa) || 0, valKy) : 0
  const canPb = valGt - valDa, kyConPb = valKy - valKyDa
  const moiThang = kyConPb > 0 ? Math.round(canPb / kyConPb) : 0

  const handleLuuGhiTang = () => {
    if (!ftTen.trim()) {
      toast('Vui lòng nhập tên mục chi phí / CCDC', { loai: 'loi' })
      return
    }
    if (!ftLyDo) {
      toast('Vui lòng chọn lý do nghiệp vụ', { loai: 'loi' })
      return
    }
    if (valGt <= 0) {
      toast('Số tiền phải lớn hơn 0', { loai: 'loi' })
      return
    }
    if (valKy <= 0) {
      toast('Số tháng phân bổ phải lớn hơn 0', { loai: 'loi' })
      return
    }
    if (ftDau) {
      if (!truocDauNam(s, ftNgay)) {
        toast(`Ngày ghi tăng phải trước ngày bắt đầu năm tài chính ${ngayDauNam(s)}`, { loai: 'loi' })
        return
      }
      if (kyConPb <= 0) {
        toast('Số tháng đã phân bổ phải nhỏ hơn số tháng phân bổ', { loai: 'loi' })
        return
      }
      const soTheDau = soTheKeTiep(theList.map(t => t.soThe), 'dau', ftNgay)
      const theDau: TheItem = {
        soThe: soTheDau, loai: ftLoai, ngay: ftNgay, ngayPb: ftNgayPb, ten: ftTen.trim(), cn: cnGhiTang || 'Phố Mây Lê Lợi',
        gt: valGt, ky: valKy, _kieu: 'dau', lyDoCt: ftLyDo,
        ...(ftSoCt.trim() ? { soCt: ftSoCt.trim() } : {}), ...(ftNgayCt ? { ngayCt: ftNgayCt } : {}), ...(ftGhiChuCt.trim() ? { ghiChuCt: ftGhiChuCt.trim() } : {}),
        dong: [{ ten: ftTen.trim(), gt: valGt, da: valDa, ky: valKy, kyDa: valKyDa, sl: 1, dg: valGt, ngayPb: ftNgayPb }],
      }
      setTheList(prev => [theDau, ...prev])
      theTaoPhien.unshift(theDau)
      ghiNhatKy('dm/8-1-1', soTheDau, soTheDau, s.ten, 'Nhập thẻ dư đầu kỳ')
      toast(`Đã thêm thẻ ${soTheDau}`)
      setMoGhiTang(false)
      setFtDau(false)
      setFtTen('')
      setDaChonNgayPb(false)
      return
    }
    if (theSuaId) {
      setTheList(prev => prev.map(t => t.soThe === theSuaId ? {
        ...t,
        loai: ftLoai,
        ten: ftTen.trim(),
        gt: valGt,
        ky: valKy,
        ngay: ftNgay,
        ngayPb: ftNgayPb,
        cn: cnGhiTang || t.cn,
        dong: t.dong?.length ? t.dong.map((d, i) => i === 0 ? { ...d, ten: ftTen.trim(), gt: valGt, ky: valKy, dg: valGt, ngayPb: ftNgayPb } : d) : [{ ma: 'CPTT.0001', ten: ftTen.trim(), gt: valGt, ky: valKy, sl: 1, dg: valGt, ngayPb: ftNgayPb }],
      } : t))
      toast(`Đã cập nhật thẻ ${theSuaId}`)
      setTheSuaId(null)
      setMoGhiTang(false)
      setFtTen('')
      setDaChonNgayPb(false)
      return
    }
    const sttMoi = theList.length + 1
    const soTheMoi = soTheKeTiep(theList.map(t => t.soThe), 'the', ftNgay) || `TCP2610-${String(sttMoi).padStart(4, '0')}`
    const theMoi: TheItem = {
      soThe: soTheMoi,
      loai: ftLoai,
      ngay: ftNgay,
      ngayPb: ftNgayPb,
      ten: ftTen.trim(),
      cn: cnGhiTang || 'Phố Mây Lê Lợi',
      gt: valGt,
      ky: valKy,
      soCt: tuPhieu?.soCt || `PC2610-${String(sttMoi + 200).padStart(4, '0')}`,
      ngayCt: tuPhieu?.ngayCt || ftNgay,
      ghiChuCt: tuPhieu?.ghiChuCt || ftTen.trim(),
      lyDoCt: tuPhieu?.lyDoCt || ftLyDo,
      _goc: tuPhieu?._goc || '',
      dong: [{ ma: `CPTT.${String(sttMoi).padStart(4, '0')}`, ten: ftTen.trim(), gt: valGt, ky: valKy, sl: 1, dg: valGt, ngayPb: ftNgayPb }],
    }
    setTheList(prev => [theMoi, ...prev])
    theTaoPhien.unshift(theMoi)
    toast(`Đã ghi tăng thẻ ${soTheMoi}`)
    setMoGhiTang(false)
    setFtTen('')
    setDaChonNgayPb(false)
    // T419: thẻ tạo từ phiếu chi thì ghi số thẻ vào phiếu gốc (phiếu hiện Thẻ chi phí) rồi về lại phiếu
    if (tuPhieu?._goc) {
      const m = tuPhieu._goc.match(/^\/app\/(.+)\/([^/]+)$/)
      if (m) suaPhieu(m[1], m[2], { _theCp: [soTheMoi] })
      nav(tuPhieu._goc, { replace: true })
    }
  }

  return (
    <>
      <MDsChungTuChuan
        tieuDe="Chi phí chờ phân bổ"
        hangTabs={hangTabs}
        onQuayLai={() => quayLaiMobile(nav, '/app/nghiep-vu')}
        timTheo={(r, q) => {
          const item = r as unknown as TheItem
          const text = `${item.soThe ?? ''} ${item.ten ?? ''} ${item.cn ?? ''} ${item.loai ?? ''}`.toLowerCase()
          return text.includes(q)
        }}
        timPlaceholder="Tìm theo số thẻ, tên, cửa hàng..."
        onMoLoc={() => setLocMo(true)}
        coLoc={coLoc}
        chipsLoc={chipsLoc}
        chuoiKhoangNgay={`Kỳ tháng ${tenThang(kyHienTai)}`}
        hienTien={true}
        nhanDem="thẻ"
        nhanTong="Tổng giá trị"
        theTongThem={rows => {
          const ds = rows as unknown as TheItem[]
          return (
            <div className="m-cp645-tong">
              <span>{laThangNay ? 'Phân bổ tháng này' : `Phân bổ tháng ${tenThang(kyHienTai)}`}</span>
              <b>{money(ds.reduce((a, t) => a + (t.kyNay ?? 0), 0))} đ</b>
              <span>Giá trị còn lại</span>
              <b>{money(ds.reduce((a, t) => a + (t.con ?? 0), 0))} đ</b>
              {/* Dải cảnh báo khoản chờ tạo thẻ ở khu tổng hợp, bấm mở Tạo thẻ bổ sung (T827, như web T287) */}
              {khoanCho.length > 0 ? (
                <button type="button" className="m-t827-canh" onClick={() => setMoBoSung(true)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17.5v.01" /></svg>
                  <span className="nd">
                    <b>{khoanCho.length} khoản chờ tạo thẻ</b> · {money(khoanCho.reduce((a, d) => a + d.gt, 0))} đ
                    <small>Từ phiếu chi, hoá đơn mua hàng</small>
                  </span>
                  <span className="nut">Tạo thẻ bổ sung</span>
                </button>
              ) : (
                <div className="m-t827-goi-y">Có khoản chi cần phân bổ nhiều kỳ? Lập phiếu chi lý do Chi phí chờ phân bổ, lưu xong phần mềm mở tạo thẻ.</div>
              )}
            </div>
          )
        }}
        nhomTheoNgay={false}
        rows={listLoc as unknown as Row[]}
        renderDong={(r, i) => {
          const item = r as unknown as TheItem
          const soKy = Number(item.dong?.[0]?.ky ?? item.ky ?? 12)
          const dongPhu = `${item.ten} · ${soKy} tháng`

          return (
            <button
              key={`${item.soThe}_${i}`}
              type="button"
              className="m-mh-dong-phieu m-the-ct m-ds-ngay-dong m-the-cp-dong m-cp645-dong"
              onClick={() => {
                nav(`?mo=${item.soThe}`)
                setTheXem(item)
              }}
            >
              <div className="m-mh-dong-trai">
                <span className="m-mh-dong-so">{item.soThe}</span>
                <span className="m-mh-dong-ncc" title={dongPhu}>
                  {dongPhu}
                </span>
                <span className="m-cp645-ngay">Ghi tăng {String(item.ngay).split(' ')[0]} · PB từ {item._kieu === 'dau' ? ngayLamViec(s) : item.ngayPb}</span>
              </div>
              <div className="m-the-cp-phai">
                <span className={`m-the-ct-tag ${item.ttCls}`}>{item.ttNhan}</span>
                <span className="m-mh-dong-tien">{money(item.gt)} đ</span>
              </div>
              <div className="m-cp645-so">
                <span>{laThangNay ? 'Phân bổ tháng này' : `Phân bổ tháng ${tenThang(kyHienTai)}`}</span>
                <b>{money(item.kyNay ?? 0)}</b>
                <span>Còn lại</span>
                <b>{money(item.con ?? 0)}</b>
              </div>
            </button>
          )
        }}
        onThem={handleThemMoi}
        nhanThem="Thêm mới"
        thongBaoTrong="Không có thẻ chi phí nào phù hợp"
      />

      {/* ── TẠO THẺ BỔ SUNG (T827) ── */}
      {moBoSung && (
        <MTaoTheBoSung
          ky={kyHienTai}
          cnMacDinh={cnChon?.ten || CUA_HANG[0].ten}
          dsSoThe={theList.map(t => t.soThe)}
          onDong={() => setMoBoSung(false)}
          onTao={dsMoi => {
            setTheList(prev => [...dsMoi, ...prev])
            theTaoPhien.unshift(...dsMoi)
            setMoBoSung(false)
          }}
        />
      )}

      {/* Màn lọc toàn màn (T583) */}
      <MLoc
        mo={locMo}
        onDong={() => setLocMo(false)}
        giaTri={locVal}
        onApDung={handleApDungLoc}
        dsChiNhanh={dsChiNhanh}
        dsTrangThai={dsTrangThai}
        kyThang={{ ds: dsKy, macDinh: kyMacDinhNay }}
      />

      {/* ── TẤM CHỌN CỬA HÀNG KÉO LÊN TỪ DƯỚI (Item 5 spec) ── */}
      {moChonCn && (
        <div className="m-loc-overlay" onClick={() => setMoChonCn(false)}>
          <div className="m-loc-tam" onClick={e => e.stopPropagation()}>
            <div className="m-loc-dau">
              <h2 className="m-loc-tieu-de">Chọn cửa hàng ghi tăng</h2>
              <button
                type="button"
                className="m-loc-btn-dong"
                onClick={() => setMoChonCn(false)}
                aria-label="Đóng"
              >
                <Icon n="x" className="ic sm" />
              </button>
            </div>
            <div className="m-loc-than">
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#666' }}>
                Bạn đang xem tất cả cửa hàng. Chọn cửa hàng để lập thẻ chi phí mới:
              </p>
              <div className="m-loc-ds-muc">
                {CUA_HANG.map(c => (
                  <div
                    key={c.id}
                    className="m-loc-muc-dong"
                    onClick={() => handleChonCnDeThem(c.ten)}
                  >
                    <span style={{ marginRight: 10, color: '#0066cc', display: 'inline-flex' }}>
                      <Icon n="cuahang" className="ic sm" />
                    </span>
                    <span className="m-loc-muc-ten">{c.ten}</span>
                    <span style={{ color: '#bbb', display: 'inline-flex' }}>
                      <Icon n="chevr" className="ic sm" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="m-loc-day">
              <button
                type="button"
                className="m-loc-btn-reset"
                onClick={() => setMoChonCn(false)}
              >
                Huỷ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tấm chọn loại thẻ khi Thêm mới, như Thu chi (T643) */}
      <MChon
        mo={moChonLoaiThe}
        onDong={() => setMoChonLoaiThe(false)}
        tieuDe="Chọn loại thẻ"
        ds={[{ k: 'the', ten: 'Thẻ chi phí' }, { k: 'dau', ten: 'Thẻ chi phí dư đầu kỳ' }]}
        onChon={k => {
          setMoChonLoaiThe(false)
          if (k === 'dau') batDauThemDau()
          else handleBatDauThem()
        }}
      />

      {/* ── MÀN SỬA THẺ (T590): sửa từng mục, sửa số tiền từng kỳ, không thêm, không xoá mục ── */}
      {moGhiTang && theSuaId && (() => {
        const goc = theList.find(t => t.soThe === theSuaId)
        if (!goc) return null
        return (
          <MTheSua
            t={goc}
            goi={s.goi}
            baoLoi={toast}
            onHuy={() => { setMoGhiTang(false); setTheSuaId(null); setTheXem(goc) }}
            onLuu={(moi, nhatKy) => {
              setTheList(prev => prev.map(t => t.soThe === moi.soThe ? { ...t, ...moi } : t))
              ghiNhatKy('dm/8-1-1', moi.soThe, moi.soThe, s.ten, nhatKy)
              toast(`Đã lưu thẻ ${moi.soThe}`)
              setMoGhiTang(false)
              setTheSuaId(null)
              setTheXem({ ...goc, ...moi })
            }}
          />
        )
      })()}

      {/* ── MÀN GHI TĂNG THẺ THEO MẪU MÀN XEM (T415) ── */}
      {moGhiTang && !theSuaId && (() => {
        const theSuaCard = theSuaId ? theList.find(t => t.soThe === theSuaId) : null
        const soCtHien = theSuaCard?.soCt || tuPhieu?.soCt
        const ngayCtHien = theSuaCard?.ngayCt || tuPhieu?.ngayCt || ftNgay
        const ghiChuCtHien = theSuaCard?.ghiChuCt || tuPhieu?.ghiChuCt || ftTen

        return (
          <div className="m-pb-man">
            <header className="m-pb-thanh-dau">
              <button
                type="button"
                className="m-pb-btn-back"
                onClick={() => { setMoGhiTang(false); setTheSuaId(null); setDaChonNgayPb(false); if (tuPhieu?._goc && !theSuaId) nav(tuPhieu._goc, { replace: true }) }}
                aria-label="Quay lại"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="m-pb-tieu-de">{theSuaId ? `Sửa thẻ ${theSuaId}` : ftDau ? 'Thêm thẻ chi phí dư đầu kỳ' : 'Thêm thẻ chi phí'}</h1>
              <span className="m-pb-thanh-dau-phai" />
            </header>

            <div className="m-pb-noi-dung">
              {/* Thẻ 1: Thông tin chung */}
              <div className="m-pb-the m-pb-the-gon">
                {/* Cửa hàng */}
                <div className="m-pb-dong">
                  <span className="m-gt-nhan">
                    <Icon n="cuahang" className="ic sm m-lp-dong-ic" />
                    Cửa hàng
                  </span>
                  <span className="m-gt-tri">{cnGhiTang || 'Phố Mây Lê Lợi'}</span>
                </div>

                {/* Loại thẻ */}
                <div
                  className="m-pb-dong m-gt-bam"
                  onClick={() => setMoChonLoai(true)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="m-gt-nhan">
                    <Icon n="layers" className="ic sm m-lp-dong-ic" kieu="net" />
                    Loại thẻ
                  </span>
                  <span className="m-gt-tri">
                    <span>{ftLoai}</span>
                    <Icon n="chevr" className="ic sm" kieu="net" />
                  </span>
                </div>

                {/* Tên mục chi phí / CCDC */}
                <div className="m-pb-dong m-gt-dong-ten">
                  <span className="m-gt-nhan">
                    <Icon n="tool" className="ic sm m-lp-dong-ic" kieu="net" />
                    Tên mục chi phí / CCDC <b className="m-gt-sao">*</b>
                  </span>
                  <input
                    type="text"
                    className="m-gt-inp-ten"
                    placeholder="Vd: Bộ nồi inox 5 món"
                    value={ftTen}
                    onChange={e => setFtTen(e.target.value)}
                  />
                </div>

                {/* Số tiền */}
                <div className="m-pb-dong">
                  <span className="m-gt-nhan">
                    <Icon n="wallet" className="ic sm m-lp-dong-ic" kieu="net" />
                    Số tiền <b className="m-gt-sao">*</b>
                  </span>
                  <div className="m-gt-tri m-gt-o-nhap">
                    <input
                      type="text"
                      className="m-gt-inp num"
                      placeholder="0"
                      aria-label="Số tiền"
                      value={ftGt ? money(Number(ftGt) || 0) : ''}
                      onChange={e => setFtGt(e.target.value.replace(/\D/g, ''))}
                    />
                    <span className="m-gt-donvi">đ</span>
                  </div>
                </div>
              </div>

              {/* Thẻ 2: THÔNG TIN THẺ */}
              <div className="m-pb-nhom">THÔNG TIN THẺ</div>
              <div className="m-pb-the m-pb-the-gon">
                {/* Ngày ghi tăng */}
                <div
                  className="m-pb-dong m-gt-bam"
                  onClick={() => setMoLichGt(true)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="m-gt-nhan">
                    <Icon n="clock" className="ic sm m-lp-dong-ic" kieu="net" />
                    Ngày ghi tăng
                  </span>
                  {/* Ô ngày như phiếu thu chi điện thoại (T782) */}
                  <span className="m-tpb-ngay">
                    <span>{ftNgay}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                  </span>
                </div>
                {ftDau && <div className="m-gt-ghi-chu">Ngày ghi tăng phải trước ngày bắt đầu năm tài chính ban đầu.</div>}

                {/* Lý do nghiệp vụ: chọn trong các lý do phân bổ nhiều kỳ; thẻ tạo từ phiếu gốc lấy lý do của phiếu, chỉ xem (T1006) */}
                <label className="m-pb-dong" htmlFor="ft-ly-do">
                  <span className="m-gt-nhan">Lý do nghiệp vụ <b className="m-gt-sao">*</b></span>
                  <select id="ft-ly-do" className="m-tpb-sel" value={ftLyDo} disabled={Boolean(tuPhieu?.lyDoCt)} onChange={e => setFtLyDo(e.target.value)}>
                    <option value="">Chọn lý do</option>
                    {LY_PHAN_BO_TEN.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </label>

                {/* Bắt đầu phân bổ; thẻ dư đầu kỳ theo Ngày bắt đầu làm việc, chỉ xem (T782) */}
                <div
                  className={`m-pb-dong${ftDau ? '' : ' m-gt-bam'}`}
                  onClick={ftDau ? undefined : () => setMoLichPb(true)}
                  role={ftDau ? undefined : 'button'}
                  tabIndex={ftDau ? undefined : 0}
                >
                  <span className="m-gt-nhan">
                    <Icon n="calendar" className="ic sm m-lp-dong-ic" kieu="net" />
                    Ngày bắt đầu phân bổ
                  </span>
                  {ftDau ? <span className="m-gt-tri m-gt-tinh">{ftNgayPb}</span> : (
                    <span className="m-tpb-ngay">
                      <span>{ftNgayPb}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                    </span>
                  )}
                </div>

                {/* Thẻ dư đầu kỳ: giá trị đã phân bổ, còn cần phân bổ, thứ tự như cột trên web (T644) */}
                {ftDau && (
                  <>
                    <div className="m-pb-dong">
                      <span className="m-gt-nhan">
                        <Icon n="wallet" className="ic sm m-lp-dong-ic" kieu="net" />
                        Giá trị đã phân bổ
                      </span>
                      <div className="m-gt-tri m-gt-o-nhap">
                        <input
                          type="text"
                          className="m-gt-inp num"
                          placeholder="0"
                          aria-label="Giá trị đã phân bổ"
                          value={ftDa ? money(Number(ftDa) || 0) : ''}
                          onChange={e => { const v = Number(e.target.value.replace(/\D/g, '')) || 0; setFtDa(v ? String(valGt > 0 ? Math.min(v, valGt) : v) : '') }}
                        />
                        <span className="m-gt-donvi">đ</span>
                      </div>
                    </div>
                    <div className="m-pb-dong">
                      <span className="m-gt-nhan">
                        <Icon n="phanbo" className="ic sm m-lp-dong-ic" kieu="net" />
                        Giá trị còn cần phân bổ
                      </span>
                      <span className="m-gt-tri m-gt-tinh">{money(canPb)} đ</span>
                    </div>
                  </>
                )}

                {/* Số tháng phân bổ */}
                <div className="m-pb-dong">
                  <span className="m-gt-nhan">
                    <Icon n="clock" className="ic sm m-lp-dong-ic" kieu="net" />
                    Số tháng phân bổ <b className="m-gt-sao">*</b>
                  </span>
                  <div className="m-gt-tri m-gt-o-nhap">
                    <input
                      type="text"
                      className="m-gt-inp num"
                      placeholder="12"
                      aria-label="Số tháng phân bổ"
                      value={ftKy}
                      onChange={e => setFtKy(e.target.value.replace(/\D/g, ''))}
                    />
                    <span className="m-gt-donvi">tháng</span>
                  </div>
                </div>

                {ftDau && (
                  <>
                    <div className="m-pb-dong">
                      <span className="m-gt-nhan">
                        <Icon n="clock" className="ic sm m-lp-dong-ic" kieu="net" />
                        Số tháng đã phân bổ
                      </span>
                      <div className="m-gt-tri m-gt-o-nhap">
                        <input
                          type="text"
                          className="m-gt-inp num"
                          placeholder="0"
                          aria-label="Số tháng đã phân bổ"
                          value={ftKyDa}
                          onChange={e => { const v = Number(e.target.value.replace(/\D/g, '')) || 0; setFtKyDa(v ? String(valKy > 0 ? Math.min(v, valKy) : v) : '') }}
                        />
                        <span className="m-gt-donvi">tháng</span>
                      </div>
                    </div>
                    <div className="m-pb-dong">
                      <span className="m-gt-nhan">
                        <Icon n="clock" className="ic sm m-lp-dong-ic" kieu="net" />
                        Số tháng còn phân bổ
                      </span>
                      <span className="m-gt-tri m-gt-tinh">{kyConPb} tháng</span>
                    </div>
                  </>
                )}

                {/* Mỗi tháng phân bổ (tính sẵn) */}
                <div className="m-pb-dong">
                  <span className="m-gt-nhan">
                    <Icon n="phanbo" className="ic sm m-lp-dong-ic" kieu="net" />
                    Mỗi tháng phân bổ
                  </span>
                  <span className="m-gt-tri m-gt-tinh">
                    {money(moiThang)} đ
                  </span>
                </div>
              </div>

              {/* Thẻ dư đầu kỳ không có phiếu gốc: nhập tay thông tin mua, không bắt buộc (T644) */}
              {ftDau && (
                <>
                  <div className="m-pb-nhom">THÔNG TIN MUA</div>
                  <div className="m-pb-the m-pb-the-gon">
                    <div className="m-pb-dong">
                      <span className="m-gt-nhan">Số chứng từ</span>
                      <div className="m-gt-tri m-gt-o-nhap">
                        <input type="text" className="m-gt-inp" placeholder="Vd: PC2512-0010" aria-label="Số chứng từ"
                          value={ftSoCt} onChange={e => setFtSoCt(e.target.value.toUpperCase())} />
                      </div>
                    </div>
                    <div className="m-pb-dong m-gt-bam" onClick={() => setMoLichCt(true)} role="button" tabIndex={0}>
                      <span className="m-gt-nhan">Ngày chứng từ</span>
                      <span className="m-tpb-ngay">
                        <span className={ftNgayCt ? undefined : 'trong'}>{ftNgayCt || 'Chọn ngày'}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                      </span>
                    </div>
                    <div className="m-pb-dong m-gt-dong-ten">
                      <span className="m-gt-nhan">Ghi chú</span>
                      <input type="text" className="m-gt-inp-ten" placeholder="Vd: Mua tủ mát năm 2025" aria-label="Ghi chú"
                        value={ftGhiChuCt} onChange={e => setFtGhiChuCt(e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {/* Thẻ 3: THÔNG TIN MUA (nếu có chứng từ gốc) */}
              {!ftDau && soCtHien && (
                <>
                  <div className="m-pb-nhom">THÔNG TIN MUA</div>
                  <div className="m-pb-the m-pb-the-gon">
                    <div className="m-pb-dong">
                      <span className="n">Số chứng từ</span>
                      {theSuaCard?._goc ? (
                        <Link to={theSuaCard._goc} className="m-pb-link-so">
                          {soCtHien}
                        </Link>
                      ) : (
                        <span className="g">{soCtHien}</span>
                      )}
                    </div>
                    <div className="m-pb-dong">
                      <span className="n">Ngày chứng từ</span>
                      <span className="g">{ngayCtHien}</span>
                    </div>
                    <div className="m-pb-dong">
                      <span className="n">Ghi chú</span>
                      <span className="g" style={{ fontWeight: 500 }}>
                        {ghiChuCtHien}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <MChon
                mo={moChonLoai}
                onDong={() => setMoChonLoai(false)}
                tieuDe="Loại thẻ"
                ds={loaiTheTheoGoi(s.goi).map(k => ({ k, ten: k }))}
                chon={ftLoai}
                onChon={k => { setFtLoai(k); setMoChonLoai(false) }}
              />

              {moLichPb && (
                <LichDon
                  value={ftNgayPb}
                  onChange={v => {
                    setFtNgayPb(v)
                    setDaChonNgayPb(true)
                  }}
                  onDong={() => setMoLichPb(false)}
                />
              )}

              {moLichGt && (
                <LichDon
                  value={ftNgay}
                  onChange={v => {
                    setFtNgay(v)
                    if (!daChonNgayPb) {
                      setFtNgayPb(v)
                    }
                  }}
                  onDong={() => setMoLichGt(false)}
                />
              )}

              {moLichCt && (
                <LichDon value={ftNgayCt || ftNgay} onChange={setFtNgayCt} onDong={() => setMoLichCt(false)} />
              )}
            </div>

            <div className="m-pb-day">
              <button
                type="button"
                className="m-pb-btn-huy"
                onClick={() => { setMoGhiTang(false); setTheSuaId(null); setDaChonNgayPb(false); if (tuPhieu?._goc && !theSuaId) nav(tuPhieu._goc, { replace: true }) }}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="m-pb-btn-luu"
                onClick={handleLuuGhiTang}
              >
                Lưu
              </button>
            </div>
          </div>
        )
      })()}

      {/* ── MÀN CHI TIẾT THẺ PHÂN BỔ MẪU A (T365) ── */}
      {theXem && (() => {
        const handleBatDauSua = () => {
          setTheSuaId(theXem.soThe)
          setTheXem(null)
          setMoGhiTang(true)
        }

        const handleSaoChepThe = () => {
          const sttMoi = theList.length + 1
          const soTheMoi = soTheKeTiep(theList.map(t => t.soThe), 'the', theXem.ngay) || `TCP2610-${String(sttMoi).padStart(4, '0')}`
          const theMoi = {
            ...theXem,
            soThe: soTheMoi,
            ten: `${theXem.ten} (Sao chép)`,
            da: 0,
            con: theXem.gt,
            het: false,
            ttNhan: 'Đang phân bổ',
            ttCls: 'm-the-tag-dang',
            dong: (theXem.dong || []).map(d => ({ ...d, da: 0, kyDa: 0 })),
          }
          setTheList(prev => [theMoi, ...prev])
          toast(`Đã sao chép thẻ ${soTheMoi}`)
          setMoMenuMore(false)
          setTheXem(theMoi)
        }

        // Xoá thẻ như bản máy tính (T475, theo T439): kỳ khoá sổ chứa tháng bắt đầu phân bổ thì không xoá; xoá ghi dm/8-1-1 để phiếu chi gốc biết;
        // thẻ mở từ phiếu (state.veGoc) xoá xong về phiếu ở chế độ sửa
        // Bấm Xoá thẻ: hỏi xác nhận trước như xoá phiếu (T539)
        const hoiXoa = () => {
          const ly = lyDoKhongXoaThe(theXem as unknown as Row)
          setMoMenuMore(false)
          if (ly) { setChanXoaThe(ly); return }
          setHoiXoaThe(true)
        }
        const handleXoaThe = () => {
          setHoiXoaThe(false)
          setTheList(prev => prev.filter(t => t.soThe !== theXem.soThe))
          xoaPhieu('dm/8-1-1', [{ id: theXem.soThe, so: theXem.soThe }], s.ten)
          toast(`Đã xoá thẻ ${theXem.soThe}`)
          setMoMenuMore(false)
          setTheXem(null)
          const veGoc = (loc.state as { veGoc?: string } | null)?.veGoc
          if (veGoc) nav(`${veGoc}?sua=1`, { replace: true })
        }

        return (
          <div className="m-pb-man">
            {hoiXoaThe && (
              <ThongBao
                loai="xoa"
                nhan="Xoá thẻ"
                tieuDe={`Xoá thẻ ${theXem.soThe}?`}
                duKien={[
                  { nhan: 'Tên', gt: theXem.ten },
                  { nhan: 'Giá trị', gt: money(theXem.gt) },
                  ...(theXem.soCt ? [{ nhan: 'Chứng từ gốc', gt: theXem.soCt }] : []),
                ]}
                moTa="Xoá xong không lấy lại được. Chứng từ gốc giữ nguyên."
                nut={{ ten: 'Xoá thẻ', onClick: handleXoaThe }}
                onDong={() => setHoiXoaThe(false)}
              />
            )}
            {chanXoaThe && (
              <ThongBao
                loai="chan"
                nhan="Không xoá được"
                tieuDe={`Thẻ ${theXem.soThe} thuộc kỳ đã khoá sổ`}
                moTa={chanXoaThe}
                nut={{ ten: 'Mở màn khoá sổ', onClick: () => { setChanXoaThe(null); nav(s.goi === 'PR' ? '/app/tong-hop/10-1-6' : '/app/he-thong/khoa-so') } }}
                onDong={() => setChanXoaThe(null)}
              />
            )}
            {/* Thanh đầu: nút back, tiêu đề là số thẻ */}
            <header className="m-pb-thanh-dau">
              <button
                type="button"
                className="m-pb-btn-back"
                onClick={() => { setTheXem(null); quayLaiMobile(nav, '/app/ccdc/8-1-1') }}
                aria-label="Quay lại"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="m-pb-tieu-de">{theXem.soThe}</h1>
              <span className="m-pb-thanh-dau-phai" />
            </header>

            <MTheNoiDung key={theXem.soThe} t={theXem} goi={s.goi} />

            {/* Thanh dưới: nút "..." và nút cam "Sửa thẻ" */}
            <div className="m-pb-day">
              <button
                type="button"
                className="m-pb-btn-more"
                aria-label="Thao tác khác"
                onClick={() => setMoMenuMore(true)}
              >
                <Icon n="more" className="ic sm" />
              </button>
              <button
                type="button"
                className="m-pb-btn-sua"
                onClick={handleBatDauSua}
              >
                Sửa thẻ
              </button>
            </div>

            {/* Menu thao tác khác */}
            {moMenuMore && (
              <div className="m-loc-overlay" onClick={() => setMoMenuMore(false)}>
                <div className="m-loc-tam" onClick={e => e.stopPropagation()}>
                  <div className="m-loc-dau">
                    <h2 className="m-loc-tieu-de">Thao tác thẻ {theXem.soThe}</h2>
                    <button
                      type="button"
                      className="m-loc-btn-dong"
                      onClick={() => setMoMenuMore(false)}
                      aria-label="Đóng"
                    >
                      <Icon n="x" className="ic sm" />
                    </button>
                  </div>
                  <div className="m-loc-than">
                    <div className="m-loc-ds-muc">
                      <div className="m-loc-muc-dong" onClick={handleSaoChepThe}>
                        <span style={{ marginRight: 10, color: '#0066cc', display: 'inline-flex' }}>
                          <Icon n="copy" className="ic sm" />
                        </span>
                        <span className="m-loc-muc-ten">Sao chép thẻ này</span>
                      </div>
                      <div className="m-loc-muc-dong" onClick={hoiXoa}>
                        <span style={{ marginRight: 10, color: '#d0650a', display: 'inline-flex' }}>
                          <Icon n="trash" className="ic sm" />
                        </span>
                        <span className="m-loc-muc-ten" style={{ color: '#d0650a' }}>Xoá thẻ này</span>
                      </div>
                    </div>
                  </div>
                  <div className="m-loc-day">
                    <button
                      type="button"
                      className="m-loc-btn-reset"
                      onClick={() => setMoMenuMore(false)}
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })()}

      {/* Sheet Báo cáo theo dõi */}
      <MBaoCaoTheoDoi
        mo={moTheoDoi}
        onDong={() => setMoTheoDoi(false)}
        modKey="ccdc"
      />
    </>
  )
}
