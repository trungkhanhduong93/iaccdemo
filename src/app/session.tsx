// Phiên làm việc: người dùng, vai trò, đơn vị kế toán, gói. Lưu ở localStorage để F5 không mất.
import { Fragment, createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { GOI_MO, type Goi } from './plan'
import { CHE_DO, CHE_DO_DN_STANDARD, CHE_DO_HOP_LE, CHE_DO_MAC_DINH, chuanHoaCheDo, type CheDo } from './che-do'
import { CUA_HANG, CUA_HANG_MAU_HAN, DON_VI, HOM_NAY, type DonVi, type Role } from '../data/mock'
import { SO_NGAY_DUNG_THU, chuoiNgay, conNgay, sangNgay, type ThueBao } from './thue-bao'
import type { CachKhoa, QuyenKhoaSo } from './khoa-so'
import { datKieuSo, dmy, type KieuSo } from '../ui/format'
import { datLamTron, type LamTronSo } from './lam-tron-so'
import type { CauHinhCt, DanhSoCt } from './cau-hinh-ct'
import { datGiamVat, type CauHinhGiamVat } from '../modules/ban-hang/giam-thue'
import type { CauHinhHddt } from '../modules/ban-hang/hddt'
import type { LichCachNvl } from '../modules/home/chi-phi-nvl'
import { thangLamViec } from './thangLamViec'

export type PpGtgt = 'tyLe' | 'khauTru'
export type PpTndn = 'tyLe' | 'thuNhap'

/** Cửa hàng lên sổ thêm từ một cửa hàng FABi: tuNgay là ngày bắt đầu lên sổ, doanh thu FABi đồng bộ từ ngày này (T142) */
export interface CnThem { id: string; ten: string; khuVuc: string; tuNgay: string; banDau?: boolean }   // banDau: chọn lúc khởi tạo đơn vị, không phải bổ sung sau

/** Thông tin kê khai của đơn vị, khai lúc khởi tạo, sửa ở Hệ thống, Thông tin đơn vị (T145); ten, mst, diaChi sửa đè lên đơn vị */
export interface TtDonVi {
  loai?: 'hkd' | 'dn'; nhom?: number; ppHkd?: 'doanhThu' | 'loiNhuan'; cnChinh?: string; kenhOnline?: string[]; kenhSan?: string[]
  ten?: string; mst?: string; diaChi?: string
}

/** Lượt dùng thử của một đơn vị (QD167). goi: gói đang thử, là gói thật của đơn vị tới hết hạn. truoc: chế độ trước khi thử, về Standard thì trả lại.
 *  xong: đã mua gói nên thôi thử. an: email người đã đóng dải Đã hết dùng thử */
export interface LuotThu { goi: Goi; tu: string; truoc: Partial<Pick<Session, 'cheDo' | 'ppGtgt' | 'ppTndn'>>; xong?: boolean; an?: string[] }

export interface Session {
  loggedIn: boolean
  ten: string
  email: string
  role: Role
  donVi: string          // id đơn vị kế toán
  goi: Goi               // gói của đơn vị; thanh "Xem thử" đổi được để xem khoá theo gói
  traiNghiem?: { donVi: string; goi: Goi; cheDo: CheDo; ppGtgt?: PpGtgt; ppTndn?: PpTndn }   // gói, chế độ đang dùng thật khi bấm Trải nghiệm gói khác (T1143)
  thu?: Record<string, LuotThu | undefined>   // lượt dùng thử theo đơn vị, mỗi MST một lần (QD167)
  thuMan?: { taiGoi?: 'tai' | 'loi'; khongQr?: boolean; moBan?: Goi[] }   // bảng Trạng thái thử, chỉ bản dev (T1213)
  mauBan?: number   // đời dữ liệu đơn vị mẫu đã lưu (T1146)
  goiBan?: number        // phiên bản mã gói (T642): 2 = bộ 3 gói S/PL/PR mới
  cheDo: CheDo           // chế độ kế toán của đơn vị, chọn ở Cấu hình hệ thống; đổi gói thì về chế độ mặc định của gói
  cheDoDv?: Record<string, CheDo>   // chế độ kế toán của đơn vị lúc rời đi, quay lại thì lấy lại (T1157)
  cuaHang: string       // cửa hàng đang làm việc chọn trên thanh trên; 'all' là xem gộp mọi cửa hàng
  khoiTao: boolean       // đã chạy xong khởi tạo
  thuGon?: boolean       // sidebar thu gọn còn biểu tượng
  ngayDauNam?: Record<string, string>   // ngày đầu năm từng đơn vị (dd/mm/yyyy), khai ở Thông tin đơn vị
  ngayLamViec?: Record<string, string>   // ngày bắt đầu làm việc trên IACC từng đơn vị (dd/mm/yyyy), chọn lúc khởi tạo, sửa ở Thông tin đơn vị (T767)
  kyKetChuyen?: Record<string, 'thang' | 'quy' | 'nam'>   // kỳ kết chuyển cuối kỳ từng đơn vị, chọn ở Cấu hình kế toán > Cấu hình chung; chưa đặt là tháng (T1025)
  namTaiChinh?: Record<string, number>  // năm tài chính từng đơn vị, khai ở Thông tin đơn vị
  ppGtgt: PpGtgt         // phương pháp tính thuế GTGT (TT58): 'tyLe' hoặc 'khauTru', mặc định 'tyLe'
  ppTndn: PpTndn         // phương pháp tính thuế TNDN (TT58): 'tyLe' hoặc 'thuNhap', mặc định 'thuNhap'
  dvMoi?: DonVi        // đơn vị mới tạo khi dùng thử từ FABi (T138): tên FABi, chưa có MST; 3 đơn vị mẫu giữ nguyên
  soDuQuy?: Record<string, Record<string, { no: number; co: number; cn?: Record<string, number>; sua?: string[] }>>   // số dư ban đầu từng quỹ theo đơn vị, lưu ở màn Số dư ban đầu (T160); cn: phần chia theo mã cửa hàng, sua: cửa hàng sửa tay (T750)
  choKeKhai?: Record<string, boolean>   // đơn vị khởi tạo nhanh từ FABi, chưa chọn loại hình, gói, thông tin đơn vị; mở Kê khai thuế thì hỏi (T138)
  dongBoFabi?: Record<string, { bd: number; ct: number; tc: number }>   // chứng từ FABi còn đổ về sau khi Kết nối: lúc bắt đầu (ms), số chứng từ Bán hàng POS, số phiếu thu chi (T687)
  huongDan?: Record<string, boolean>   // hướng dẫn từng bước ở Trang chủ theo đơn vị: false là vừa khởi tạo xong, chờ hiện; true là đã xem hoặc bỏ qua (T138)
  ttDv?: Record<string, TtDonVi>   // thông tin kê khai từng đơn vị (T145)
  cnThem?: Record<string, CnThem[]>   // cửa hàng lên sổ thêm từ cửa hàng FABi theo từng đơn vị (T142)
  thueBao?: Record<string, ThueBao>   // hạn từng cửa hàng và đơn thuê bao theo đơn vị (T1143, QD148)
  cnBo?: Record<string, string[]>   // mã cửa hàng FABi có sẵn của đơn vị mẫu đã bớt khỏi đơn vị ở màn Danh sách đơn vị, về lại cửa hàng FABi chưa gán (T904)
  cnCongTy?: Record<string, Record<string, string>>   // công ty chọn lại cho cửa hàng ở Danh mục cửa hàng theo đơn vị; khoá mã cửa hàng, giá trị mã đơn vị; chưa đặt là đơn vị đang mở (T711)
  cachNvlDv?: Record<string, LichCachNvl[]>   // cách tính chi phí NVL gói Free theo đơn vị, chung mọi cửa hàng; mỗi lần đổi áp dụng từ kỳ đầu chưa khoá sổ (T767)
  cnActive?: Record<string, Record<string, boolean>>   // cửa hàng Active ở Danh mục cửa hàng theo đơn vị; chưa đặt là bật (T1156)
  dongBoTienBan?: Record<string, Record<string, boolean>>   // đồng bộ tiền bán hàng từ FABi theo đơn vị, từng cửa hàng; chưa đặt là bật (T1152)
  dongBoThuChi?: Record<string, Record<string, boolean>>   // tự động đồng bộ phiếu thu, chi lập trên FABi theo đơn vị, từng cửa hàng (mã cửa hàng); chưa đặt là bật (T264), đơn vị tạo lúc onboard là tắt (T1208)
  dinhMucCh?: Record<string, Record<string, { nvl?: number; haoHut?: number }>>   // định mức chi phí NVL (% doanh thu), định mức hao hụt (%) theo đơn vị, từng cửa hàng; chưa đặt là chưa có định mức (T938)
  mapPttt?: Record<string, Record<string, string>>   // map PTTT FABi về quỹ theo đơn vị; khoá 'mã cửa hàng|mã PTTT', giá trị mã quỹ (T264)
  cauHinhCt?: Record<string, Record<string, Partial<CauHinhCt>>>   // cấu hình chứng từ theo đơn vị rồi theo nhóm chứng từ, chọn ở Cấu hình kế toán; chưa đặt là chưa ghi sổ tắt, lý do, kho đầu phiếu bật, đơn giá gồm thuế tắt
  danhSoCt?: Record<string, Record<string, DanhSoCt>>   // mẫu đánh số chứng từ theo đơn vị rồi theo loại chứng từ (khoaCt), lưu ở Cấu hình kế toán; chưa lưu thì sinh số theo cách cũ. Chỉ bản web
  lamTronSo?: Record<string, LamTronSo>   // quy định làm tròn số theo đơn vị, chọn ở Cấu hình kế toán; chưa đặt là đơn giá 2, tiền ngoại tệ 2, tiền VND 0, số lượng 2, định lượng 2, tỷ lệ 2
  cachKhoa?: Record<string, CachKhoa>   // gói Pro: cách khoá sổ theo đơn vị; chưa đặt là theo cửa hàng (T478)
  quyenKhoaSo?: Record<string, QuyenKhoaSo>   // gói Pro: quyền màn Khoá sổ theo tên chức vụ, lưu ở Chức vụ và phân quyền; chưa lưu thì chỉ Kế toán trưởng khoá được (T478)
  quyenCongThuc?: Record<string, boolean>   // gói Pro: quyền Thiết lập công thức báo cáo theo tên chức vụ, lưu ở Chức vụ và phân quyền; chưa lưu thì chỉ Kế toán trưởng sửa được (T1058, QD164)
  kieuSo?: Record<string, KieuSo>   // quy định chữ số và dấu phân cách theo đơn vị, chọn ở Cấu hình kế toán: 'vn' 1.234.567,89 (mặc định), 'qt' 1,234,567.89 (T710)
  tienTeChinh?: Record<string, string>   // tiền tệ chính theo đơn vị, chọn ở Cấu hình kế toán > Cấu hình chung; chưa đặt là VND
  suDungNgoaiTe?: Record<string, boolean>   // tích Sử dụng ngoại tệ ở Cấu hình kế toán > Cấu hình chung > Tiền tệ, theo đơn vị; chưa đặt là tắt
  lyDoGhiDe?: Record<string, Record<string, { chiPhi: number; phanBo: number; nhomCp: string; tk?: string; tkTraTruoc?: string }>>   // lý do nghiệp vụ có sẵn sửa tích Là chi phí, Chi phí phân bổ nhiều kỳ, nhóm lý do theo đơn vị; khoá mã lý do (T700)
  giamVat?: Record<string, CauHinhGiamVat>   // giảm thuế GTGT theo nghị quyết theo đơn vị, chọn ở Cấu hình kế toán; chưa đặt là giảm 20% theo nghị quyết mới nhất (T754)
  tuDongPhanBo?: Record<string, boolean>   // gói Plus, Pro: Tự động phân bổ chi phí trả trước, theo đơn vị; chưa đặt là tắt, bật thì tới ngày cuối kỳ kỳ phân bổ tự chuyển Đã phân bổ (T969)
  tkChiPhiGiaThanh?: Record<string, string>   // gói Plus, Pro: Tài khoản chi phí giá thành theo đơn vị, chọn ở Cấu hình kế toán > Cấu hình chung > Giá thành; tích chọn nhiều, cả tài khoản tổng hợp lẫn chi tiết; lưu một chuỗi, các số tài khoản cách nhau dấu phẩy; chưa đặt là 621,622,627
  tkTinhGiaThanh?: Record<string, string>   // gói Plus, Pro: Tài khoản tính giá thành theo đơn vị, cùng cách chọn và cách lưu với tkChiPhiGiaThanh; chưa đặt là 154
  tkTheoNhom?: Record<string, boolean>   // gói Pro: Tài khoản hàng hoá theo nhóm hàng hoá, theo đơn vị; chưa đặt là bật, hàng hoá kế thừa tài khoản của nhóm, chỉ đọc
  hddt?: Record<string, CauHinhHddt>   // thiết lập xuất hoá đơn điện tử theo đơn vị, chọn ở Cấu hình kế toán (T763)
  hangGiamVat?: Record<string, Record<string, boolean>>   // ô tích Giảm thuế theo quy định của hàng hoá theo đơn vị; khoá mã hàng (T754)
}

/** Mã gói từ link ?goi=: nhận mã mới ('S', 'PL', 'PR'); mã Excel cũ 'M', 'A' (Plus, Pro cũ) đều thành Pro (QD80, T649) */
export function chuanHoaGoi(g: unknown): Goi {
  if (g === 'PR' || g === 'A' || g === 'M') return 'PR'
  if (g === 'PL') return 'PL'
  if (g === 'S') return 'S'
  return 'S'
}

const MAC_DINH: Session = {
  loggedIn: false,
  ten: 'Trần Thu Hà',
  email: 'thuha@phomay.vn',
  role: 'ktt',
  donVi: 'pm',
  goi: 'S',
  cheDo: 'TT58',
  cuaHang: 'all',
  khoiTao: true,
  thuGon: false,
  ppGtgt: 'tyLe',
  ppTndn: 'tyLe',
  goiBan: 2,
}
const KEY = 'iacc-cloud-session'

function doc(): Session {
  try {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
    const goiParam = params?.get('goi')
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    const res: Session = { ...MAC_DINH, ...parsed, goiBan: raw ? parsed.goiBan : 2 }
    // phiên cũ chưa có goiBan thì chuanHoaStandard đổi mã (T642)
    if (parsed.goi) {
      res.goi = parsed.goi
    }
    if (goiParam) {
      res.goi = chuanHoaGoi(goiParam)
      res.goiBan = 2
    }
    // đơn vị mẫu Plus, Standard đổi thành hộ kinh doanh: bỏ một lần tên, MST, loại hình đã lưu đè của hai đơn vị này (T1146)
    if (res.mauBan !== 2) {
      const tt = { ...res.ttDv } as Record<string, Record<string, unknown>>
      for (const id of ['pm', 'gn']) if (tt[id]) { const { ten: _t, mst: _m, loai: _l, ...con } = tt[id]; tt[id] = con }
      res.ttDv = tt as unknown as Session['ttDv']
      res.mauBan = 2
    }
    hetThuVeStandard(res)
    const n = chuanHoaStandard(res)
    n.cheDo = chuanHoaCheDo(n.goi, params?.get('cheDo') ?? parsed.cheDo)
    const ppGtgtParam = params?.get('ppGtgt')
    if (ppGtgtParam === 'tyLe' || ppGtgtParam === 'khauTru') {
      n.ppGtgt = ppGtgtParam
    } else if (n.ppGtgt !== 'tyLe' && n.ppGtgt !== 'khauTru') {
      n.ppGtgt = 'tyLe'
    }
    const ppTndnParam = params?.get('ppTndn')
    if (ppTndnParam === 'tyLe' || ppTndnParam === 'thuNhap') {
      n.ppTndn = ppTndnParam
    } else if (n.ppTndn !== 'tyLe' && n.ppTndn !== 'thuNhap') {
      n.ppTndn = 'thuNhap'
    }
    return n
  } catch { return MAC_DINH }
}

/** Gói Standard mới (Free cũ) theo loại hình (T632): hộ kinh doanh TT152; doanh nghiệp TT58, cách tính thuế GTGT, TNDN giữ theo lựa chọn đã lưu */
function chuanHoaStandard(n: Session): Session {
  let goi = n.goi
  let goiBan = n.goiBan
  if (goiBan !== 2) {
    const g = goi as unknown as string
    if (g === 'F') goi = 'S'
    else if (g === 'S') goi = 'PL'
    else if (g === 'PL') goi = 'PR'
    else if (g === 'PR' || g === 'M' || g === 'A') goi = 'PR'
    else goi = 'S'
    goiBan = 2
  }
  const s: Session = { ...n, goi, goiBan }
  if (s.goi !== 'S') return s
  if (loaiHinhDv(s, donViHienTai(s)) === 'hkd') return s.cheDo === 'TT152' ? s : { ...s, cheDo: 'TT152' }
  return { ...s, cheDo: CHE_DO_DN_STANDARD }
}

// Toast có loại (T889): không truyền thì loai 'xong'. xong 3 giây, loi và thongTin 5 giây, canhBao đứng tới khi bấm đóng.
export interface ToastTuyChon { loai?: 'xong' | 'loi' | 'thongTin' | 'canhBao'; phu?: string; nut?: { ten: string; onClick: () => void } }
const TOAST_MS = { xong: 3000, loi: 5000, thongTin: 5000, canhBao: 0 }
const TOAST_IC = {
  xong: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  loi: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 17h.01" /></>,
  thongTin: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></>,
  canhBao: <><path d="M12 3l10 18H2L12 3z" /><path d="M12 10v5M12 18h.01" /></>,
}

const Ctx = createContext<{ s: Session; set: (p: Partial<Session>) => void; toast: (m: string, tc?: ToastTuyChon) => void } | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Session>(doc)
  const [msg, setMsg] = useState<{ m: string; tc: ToastTuyChon; id: number } | null>(null)
  const toast = (m: string, tc: ToastTuyChon = {}) => setMsg({ m, tc, id: Date.now() })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* trình duyệt chặn lưu thì thôi */ } }, [s])
  useEffect(() => { if (!msg) return; const ms = TOAST_MS[msg.tc.loai ?? 'xong']; if (!ms) return; const t = setTimeout(() => setMsg(null), ms); return () => clearTimeout(t) }, [msg])
  // Đổi gói mà không chỉ định chế độ: hộ kinh doanh lấy TT152 nếu gói cho phép, còn lại lấy mặc định của gói (T179)
  const cheDoKhiDoiGoi = (n: Session, g: Goi): CheDo =>
    loaiHinhDv(n, donViHienTai(n)) === 'hkd' && CHE_DO_HOP_LE[g].includes('TT152') ? 'TT152' : CHE_DO_MAC_DINH[g]
  // Đổi đơn vị: cất chế độ gói thật của đơn vị cũ, trả chế độ đã cất của đơn vị mới (T1157)
  const nhoCheDo = (x: Session, n: Session) => {
    if (n.donVi === x.donVi) return undefined
    n.cheDoDv = { ...x.cheDoDv, [x.donVi]: goiGoc(x)?.cheDo ?? x.cheDo }
    return n.cheDoDv[n.donVi]
  }
  const set = (p: Partial<Session>) => setS(x => { const n = { ...x, ...p, goiBan: 2 }; const nho = nhoCheDo(x, n); if (p.goi && !p.cheDo) n.cheDo = nho && CHE_DO_HOP_LE[p.goi].includes(nho) ? nho : cheDoKhiDoiGoi(n, p.goi); if (p.goi === 'S' && x.goi !== 'S') Object.assign(n, { ppGtgt: p.ppGtgt ?? 'tyLe', ppTndn: p.ppTndn ?? 'tyLe' }); hetThuVeStandard(n); n.cheDo = chuanHoaCheDo(n.goi, n.cheDo); return chuanHoaStandard(n) })
  // Kiểu chữ số của đơn vị đặt trước khi vẽ; đổi kiểu thì vẽ lại toàn bộ để mọi số hiện theo kiểu mới (T710)
  const kieu = s.kieuSo?.[s.donVi] ?? 'vn'
  datKieuSo(kieu)
  datLamTron(s.lamTronSo?.[s.donVi])
  datGiamVat(s, loaiHinhDv(s, donViHienTai(s)) !== 'hkd')   // T754
  ngayLamViecHt = ngayLamViec(s)   // T782
  goiHt = s.goi
  tuDongPbHt = (s.goi === 'PL' || s.goi === 'PR') && Boolean(s.tuDongPhanBo?.[s.donVi])   // T969
  return (
    <Ctx.Provider value={{ s, set, toast }}>
      <Fragment key={kieu}>{children}</Fragment>
      {msg && (
        <div key={msg.id} className={`toast toast-${msg.tc.loai ?? 'xong'}`} role={msg.tc.loai === 'loi' ? 'alert' : 'status'}>
          <span className="toast-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{TOAST_IC[msg.tc.loai ?? 'xong']}</svg>
          </span>
          <div className="toast-chu"><b>{msg.m}</b>{msg.tc.phu && <span>{msg.tc.phu}</span>}</div>
          {msg.tc.nut && <button type="button" className="toast-nut" onClick={() => { msg.tc.nut!.onClick(); setMsg(null) }}>{msg.tc.nut.ten}</button>}
          {msg.tc.loai === 'canhBao' && <button type="button" className="toast-dong" aria-label="Đóng" onClick={() => setMsg(null)}>×</button>}
        </div>
      )}
    </Ctx.Provider>
  )
}

export function useSession() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSession ngoài SessionProvider')
  return c
}

/** Các đơn vị của tài khoản: 3 đơn vị mẫu, thêm đơn vị mới tạo từ FABi nếu có */
export const dsDonVi = (s: Pick<Session, 'dvMoi' | 'ttDv' | 'thueBao' | 'thu'>): DonVi[] => (s.dvMoi ? [...DON_VI, s.dvMoi] : DON_VI).map(d0 => {
  const d = { ...d0, goi: dungThuDv({ thu: s.thu, donVi: d0.id })?.goi ?? s.thueBao?.[d0.id]?.goi ?? d0.goi }   // gói đang thử, gói đã mua, đã đổi thay gói mẫu (T1157, QD167)
  const t = s.ttDv?.[d.id]   // tên, MST, địa chỉ sửa ở Thông tin đơn vị (T145)
  return t ? { ...d, ...(t.ten !== undefined && { ten: t.ten }), ...(t.mst !== undefined && { mst: t.mst }), ...(t.diaChi !== undefined && { diaChi: t.diaChi }) } : d
})
/** Loại hình đơn vị: theo Thông tin đơn vị; chưa khai thì tên "Hộ kinh doanh..." là hộ kinh doanh (T145) */
export const loaiHinhDv = (s: Pick<Session, 'ttDv'>, d: DonVi): 'hkd' | 'dn' => s.ttDv?.[d.id]?.loai ?? (d.ten.startsWith('Hộ kinh doanh') ? 'hkd' : 'dn')
const hanThu = (t: LuotThu) => { const d = sangNgay(t.tu); return chuoiNgay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + SO_NGAY_DUNG_THU)) }
/** Đơn vị đang dùng thử: gói đang thử, còn bao nhiêu ngày, đến ngày nào; null là không dùng thử. con = 0 là ngày cuối, vẫn dùng được hết ngày (QD167) */
export function dungThuDv(s: Pick<Session, 'thu' | 'donVi'>): { goi: Goi; con: number; den: string } | null {
  const t = s.thu?.[s.donVi]
  if (!t || t.xong) return null
  const den = hanThu(t), con = conNgay(den)
  return con < 0 ? null : { goi: t.goi, con, den }
}
/** Đơn vị đã hết dùng thử mà chưa mua, đang ở Standard: gói đã thử, ngày hết; null khi không phải, hoặc người này đã đóng dải (QD167) */
export function hetThuDv(s: Session): { goi: Goi; den: string } | null {
  const t = s.thu?.[s.donVi]
  return !t || t.xong || s.goi !== 'S' || dungThuDv(s) || t.an?.includes(s.email) ? null : { goi: t.goi, den: hanThu(t) }
}
/** Bắt đầu dùng thử gói g: từ đây g là gói thật của đơn vị, không còn là trải nghiệm. Vào thử từ lúc trải nghiệm đúng gói thì giữ chế độ đang chọn */
export function batThu(s: Session, g: Goi, tu = dmy(HOM_NAY)): Partial<Session> {
  const goc = goiGoc(s)
  const truoc = goc ? { cheDo: goc.cheDo, ppGtgt: goc.ppGtgt ?? s.ppGtgt, ppTndn: goc.ppTndn ?? s.ppTndn } : { cheDo: s.cheDo, ppGtgt: s.ppGtgt, ppTndn: s.ppTndn }
  return { goi: g, ...(s.goi === g && { cheDo: s.cheDo }), traiNghiem: undefined, thu: { ...s.thu, [s.donVi]: { goi: g, tu, truoc } } }
}
/** Qua ngày cuối dùng thử mà chưa mua: đơn vị tự về Standard, trả lại chế độ trước khi thử */
function hetThuVeStandard(n: Session) {
  const t = n.thu?.[n.donVi]
  if (t && !t.xong && n.goi === t.goi && !goiGoc(n) && !dungThuDv(n)) Object.assign(n, { ...t.truoc, goi: 'S' })
}
/** Gói đang mở bán; bảng Trạng thái thử của bản dev đổi được */
export const dangMoBan = (s: Pick<Session, 'thuMan'>): Goi[] => s.thuMan?.moBan ?? GOI_MO
/** Đang trải nghiệm gói khác: trả gói thật để có đường quay về, không thì null */
export const goiGoc = (s: Pick<Session, 'traiNghiem' | 'donVi' | 'goi'>) => s.traiNghiem?.donVi === s.donVi && s.traiNghiem.goi !== s.goi ? s.traiNghiem : null
export const traiNghiemGoi = (s: Session, g: Goi): Partial<Session> => {
  const goc = s.traiNghiem?.donVi === s.donVi ? s.traiNghiem : { donVi: s.donVi, goi: s.goi, cheDo: s.cheDo, ppGtgt: s.ppGtgt, ppTndn: s.ppTndn }
  return g === goc.goi ? { goi: g, cheDo: goc.cheDo, ppGtgt: goc.ppGtgt ?? s.ppGtgt, ppTndn: goc.ppTndn ?? s.ppTndn, traiNghiem: undefined } : { goi: g, traiNghiem: goc }
}
/** Mỗi MST dùng thử một lần, chung cho Plus và Pro. Chưa có MST thì tính theo đơn vị */
export const daThuMst = (s: Session): boolean => {
  const mstCua = (id: string) => (dsDonVi(s).find(d => d.id === id)?.mst ?? '').replace(/\s/g, '')
  const mst = mstCua(s.donVi)
  const cungMst = (id: string) => id === s.donVi || (!!mst && mstCua(id) === mst)
  return Object.entries(s.thu ?? {}).some(([id, t]) => !!t && cungMst(id))
}
/** App điện thoại: đổi đơn vị. Đơn vị đang dùng thử thì d.goi đã là gói đang thử */
export const doiDonViApp = (_s: Session, d: DonVi): Partial<Session> => ({ donVi: d.id, goi: d.goi, cuaHang: 'all' })
/** Mua gói xong thì thôi dùng thử, giữ lại lượt để không thử lần hai (T1157) */
export const boThu = (s: Session): Partial<Session> => {
  const t = s.thu?.[s.donVi]
  return t ? { thu: { ...s.thu, [s.donVi]: { ...t, xong: true } } } : {}
}
/** Gói chính thức khi đang trải nghiệm gói khác: màn ngoài gói này được gắn nhãn, là số liệu mẫu (T1146). Dùng thử là gói thật nên không tính */
export const goiChinhGanNhan = (s: Session): Goi | null => goiGoc(s)?.goi ?? null
/** App điện thoại: gói ghi trên nhãn cạnh logo. Đang trải nghiệm thì ghi gói đang dùng thật. Web ghi gói đang mở */
export const goiNhanApp = (s: Session): Goi => goiChinhGanNhan(s) ?? s.goi
export const donViHienTai = (s: Session) => dsDonVi(s).find(d => d.id === s.donVi) ?? DON_VI[0]
/** Công ty của cửa hàng: công ty đã chọn lại ở Danh mục cửa hàng, chưa chọn là đơn vị đang mở (T711) */
export const congTyCn = (s: Session, cn: string) => {
  const ma = s.cnCongTy?.[s.donVi]?.[cn]
  return (ma && dsDonVi(s).find(d => d.id === ma)) || donViHienTai(s)
}
export const cheDoHienTai = (s: Session) => CHE_DO[s.cheDo]
/** Nhãn Bổ sung MST: gói có màn Kê khai thuế mở hộp Thông tin kê khai ở màn đó, gói khác mở Thông tin đơn vị */
export const denBoMst = (goi: Goi) => goi === 'S' || goi === 'PL' ? '/app/thue/to-khai?thongtin=1' : '/app/he-thong/thong-tin'
/** Thuế GTGT tính theo % doanh thu (T450): hộ kinh doanh luôn vậy; doanh nghiệp theo phương pháp GTGT ở Thông tin đơn vị, mọi gói
 *  (T753, PhuongXT 06/11/2026: bỏ cố định khấu trừ cho doanh nghiệp gói Plus, Pro).
 *  Chứng từ, báo cáo bán hàng: theo % doanh thu thì hiện Giảm thuế GTGT, ẩn Thuế suất, Tiền thuế; khấu trừ thì ngược lại */
export const gtgtTyLe = (s: Session) => s.goi !== 'PR' && (loaiHinhDv(s, donViHienTai(s)) === 'hkd' || s.ppGtgt === 'tyLe')   // gói Pro chỉ có thuế khấu trừ
/** Cửa hàng đang chọn trên thanh trên; undefined khi đang xem tất cả cửa hàng */
export const cuaHangHienTai = (s: Session) => CUA_HANG.find(c => c.id === s.cuaHang)
/** Cửa hàng của đơn vị đang làm việc: đơn vị mẫu có 3 cửa hàng mẫu; đơn vị mới từ FABi chỉ có cửa hàng đã chọn; cộng cửa hàng lên sổ thêm (T142) */
export const dsCuaHang = (s: Pick<Session, 'donVi' | 'cnThem' | 'cnBo'>): { id: string; ten: string }[] => [
  ...(DON_VI.some(d => d.id === s.donVi) ? CUA_HANG.filter(c => !s.cnBo?.[s.donVi]?.includes(c.id)).map(c => ({ id: c.id, ten: c.ten })) : []),   // bớt ở Danh sách đơn vị thì ẩn (T904)
  ...(s.cnThem?.[s.donVi] ?? []).map(c => ({ id: c.id, ten: c.ten })),
]
/** Cửa hàng đã xoá khỏi công ty hoặc chuyển sang công ty khác ở Danh mục cửa hàng */
export const daRoiCty = (s: Session, cn: string) => { const v = s.cnCongTy?.[s.donVi]?.[cn]; return v !== undefined && v !== s.donVi }
/** Cửa hàng mẫu đủ tình trạng hạn dùng (T1169): đơn vị mẫu đang dùng thật Plus, Pro. Đã mua hoặc đổi gói trong phiên thì xét gói mẫu ban đầu, để về Standard rồi mua lại vẫn còn (T1171) */
export const cuaHangMauHan = (s: Session) => {
  const luu = s.thueBao?.[s.donVi]
  const mau = DON_VI.find(d => d.id === s.donVi)
  if (!mau || dungThuDv(s) || !(luu ? mau.goi !== 'S' || CUA_HANG_MAU_HAN.some(c => luu.han[c.id]) : (goiGoc(s)?.goi ?? s.goi) !== 'S')) return []
  const daChuyen = (id: string) => s.cnBo?.[s.donVi]?.includes(id) || Object.values(s.cnThem ?? {}).some(ds => ds.some(c => c.id === id))
  return CUA_HANG_MAU_HAN.filter(c => !daChuyen(c.id))
}
/** Cửa hàng tính thuê bao: bỏ cửa hàng đã rời công ty (T1157) */
export const cuaHangThueBao = (s: Session) => [...dsCuaHang(s), ...cuaHangMauHan(s)].filter(c => !daRoiCty(s, c.id))


/** Năm tài chính của đơn vị đang làm việc; chưa khai thì năm hiện tại */
export const namTaiChinh = (s: Session) => s.namTaiChinh?.[s.donVi] ?? new Date().getFullYear()
/** Ngày đầu năm của đơn vị đang làm việc; chưa khai thì 01/01 của năm tài chính như lúc khởi tạo đơn vị */
export const ngayDauNam = (s: Session) => s.ngayDauNam?.[s.donVi] ?? `01/01/${namTaiChinh(s)}`
/** Ngày bắt đầu làm việc (ô ở Hệ thống, Thông tin đơn vị) của đơn vị đang làm việc, cho hàm ngoài React như lịch phân bổ thẻ dư đầu kỳ (T782) */
let ngayLamViecHt = ''
/** Đơn vị đang làm việc bật Tự động phân bổ chi phí trả trước (Plus, Pro), cho hàm ngoài React như trạng thái kỳ phân bổ (T969) */
let tuDongPbHt = false
let goiHt: Goi = 'S'
/** Gói đang dùng, cho hàm ngoài React (T969) */
export const goiHienTaiNgoai = () => goiHt
export const tuDongPhanBoHienTai = () => tuDongPbHt
export const ngayLamViecHienTai = () => ngayLamViecHt
/** Ngày bắt đầu làm việc của đơn vị: ngày chọn lúc khởi tạo; đơn vị cũ chưa lưu thì lấy ngày lên sổ của cửa hàng khởi tạo, không có thì ngày đầu năm */
export const ngayLamViec = (s: Session) => s.ngayLamViec?.[s.donVi] ?? s.cnThem?.[s.donVi]?.find(c => c.banDau)?.tuNgay ?? ngayDauNam(s)
/** Ngày số dư ban đầu của mọi màn số dư: năm đầu là ngày bắt đầu làm việc, các năm sau là ngày bắt đầu năm tài chính */
export const ngaySoDuBanDau = (s: Session) => Number(ngayLamViec(s).slice(-4)) >= namTaiChinh(s) ? ngayLamViec(s) : ngayDauNam(s)
/** Ngày bắt đầu làm việc của một đơn vị bất kỳ theo mã, như ngayLamViec; cửa hàng chuyển đến đơn vị lên sổ từ ngày này (T906) */
export const ngayLamViecDv = (s: Session, dv: string) =>
  s.ngayLamViec?.[dv] ?? s.cnThem?.[dv]?.find(c => c.banDau)?.tuNgay ?? s.ngayDauNam?.[dv] ?? `01/01/${s.namTaiChinh?.[dv] ?? new Date().getFullYear()}`
/** Các kỳ (tháng) của năm tài chính, từ tháng của ngày đầu năm, 12 tháng. so = yyyymm để so sánh */
export function dsKyNam(s: Session): { nhan: string; so: number }[] {
  const [, mm, yy] = ngayDauNam(s).split('/').map(Number)
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(yy, mm - 1 + i, 1)
    return { nhan: `Tháng ${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`, so: d.getFullYear() * 100 + d.getMonth() + 1 }
  })
}
/** Kỳ mặc định: tháng làm việc chọn ở trang chủ gói Free (T617), không có thì tháng hiện tại nếu nằm trong năm tài chính, không thì kỳ cuối năm */
export function kyMacDinh(s: Session): number {
  const d = new Date(), ds = dsKyNam(s), nay = d.getFullYear() * 100 + d.getMonth() + 1
  const lv = s.goi === 'S' ? thangLamViec() : null
  if (lv && ds.some(k => k.so === 2026 * 100 + lv)) return 2026 * 100 + lv
  return ds.some(k => k.so === nay) ? nay : ds[ds.length - 1].so
}
const soNgay = (d: string) => { const m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : NaN }
/** Chứng từ thêm mới phải có ngày từ ngày đầu năm trở đi (trừ màn khai số dư) */
export const truocDauNam = (s: Session, ngay: string) => soNgay(ngay) < soNgay(ngayDauNam(s))
