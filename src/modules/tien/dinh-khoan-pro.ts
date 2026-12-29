// Phiếu thu, chi bản Pro: tài khoản Nợ, Có của dòng và chi tiết đi kèm tài khoản (đối tượng, công việc, thành phẩm, vật tư hàng hoá).
// Nợ, Có lấy từ danh mục Quỹ tiền (1.12), Lý do nghiệp vụ (1.16), Đối tượng (1.5); người dùng chọn lại được trên dòng.
import { CUA_HANG, CONG_VIEC, HANG_SX, DINH_KHOAN_CTK, ganLyDo, dungCho, tkMacDinhLyDo } from '../../data/mock'
import { loaiHangBan } from '../ban-hang/xuat-kho-ban'
import type { Session } from '../../app/session'
import type { Row } from '../types'
import { fold } from '../../ui/format'
import { getAllCatalogRows, laLyPhanBo } from '../../ui/generic/danhMucStore'
import { tkCuaQuy, tkTheoLyDo, type Dong } from '../../ui/generic/gen'
import { macDinhCuaHang } from '../../ui/generic/giaTriMacDinh'
import { chiTietTheoTk, locTkChiTiet, heThongTk } from '../danh-muc/he-thong-tk'

type Chu = (v: unknown) => string
const chu: Chu = v => String(v ?? '').trim()

/** Tài khoản của quỹ tiền: theo danh mục Quỹ tiền, quỹ chưa khai tài khoản thì 1111 cho quỹ tiền mặt, 1121 cho ngân hàng */
export function tkQuyCua(quy: string): string {
  const ds = getAllCatalogRows('1.12')
  const r = ds.find(x => chu(x.ten) === quy) ?? ds.find(x => chu(x.stk) && quy.replace(/\s/g, '').includes(chu(x.stk).replace(/\s/g, '')))
  return chu(r?.tkQuy) || tkCuaQuy(quy)
}

/** Tài khoản chi phí gợi ý của lý do nghiệp vụ (danh mục 1.16) cho hoá đơn mua không qua kho; lý do chưa khai tài khoản thì 6422.
 *  Lý do tích Chi phí phân bổ nhiều kỳ thì ghi vào tài khoản chi phí trả trước của lý do (mặc định 242), khi phân bổ mới chuyển sang chi phí (T964) */
export function tkChiPhiCuaLy(ly: string, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): string {
  const r = getAllCatalogRows('1.16').find(x => chu(x.ten) === ly)
  if (r && laLyPhanBo(ly, s)) return chu(ganLyDo(r, s).tkTraTruoc) || '242'
  return chu(r ? ganLyDo(r, s).tk : '') || (tkMacDinhLyDo('Chi phí khác', s.cheDo) ?? '6422')
}

/** Bản Pro (T969): tài khoản, công việc, sản phẩm của một dòng chứng từ gốc mang sang dòng thẻ chi phí phân bổ.
 *  TK chi phí trả trước: dòng gốc đã chọn (Nợ phiếu chi, Tk chi phí hoá đơn mua), không có thì theo lý do nghiệp vụ.
 *  TK chi phí: tài khoản chi phí của lý do nghiệp vụ (không lấy 242). Công việc, sản phẩm: lấy của dòng gốc nếu có, để trống thì người dùng nhập ở thẻ */
export function dongTheTuGoc(d: Dong, ly: string, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): { tkTt: string; tkCp: string; cv: string; sp: string } {
  const r = getAllCatalogRows('1.16').find(x => chu(x.ten) === ly)
  const tkLy = chu(r ? ganLyDo(r, s).tk : '')
  return {
    tkTt: chu(d.tkCp) || chu(d.tkNo) || tkChiPhiCuaLy(ly, s),
    tkCp: tkLy && !tkLy.startsWith('242') ? tkLy : (tkMacDinhLyDo('Chi phí khác', s.cheDo) ?? '6422'),
    cv: chu(d.cvNo) || chu(d.cv),
    sp: chu(d.tpNo),
  }
}

/** Tài khoản công nợ khai ở danh mục Đối tượng (TK công nợ); đối tượng chưa khai thì rỗng */
export function tkCongNoDoiTuong(ten: string): string {
  return chu(getAllCatalogRows('1.5').find(x => chu(x.ten) === ten)?.tkCn)
}

/** Lý do thu, chi lấy tài khoản công nợ của đối tượng khi đã chọn đối tượng:
 *  thu nợ khách, thu tiền bán hàng, đi vay; trả tiền nhà cung cấp, đặt cọc trước cho nhà cung cấp, trả nợ vay */
const MA_LY_THEO_DT = ['THU02', 'THU04', 'THU10', 'CHI02', 'CHI16', 'CHI23', 'CHI32']
function lyTheoDoiTuong(ly: { ma?: unknown; ten?: unknown; dung?: unknown }): boolean {
  return MA_LY_THEO_DT.includes(chu(ly.ma)) || (dungCho(ly.dung, 'Chi tiền') && fold(chu(ly.ten)).includes('dat coc'))
}

interface DauVao { loai: string; ly: string; doiTuong: string; quy: string; s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'> }

/** Tài khoản công nợ của phiếu thu, chi sinh từ chứng từ bán, mua (đường dẫn tham chiếu trỏ về chứng từ gốc): bán 131, bán nội bộ 136, mua 331,
 *  mua nội bộ 336; chứng từ gốc có Tk công nợ riêng thì ghi ở _tkCongNo. Không phải phiếu sinh từ bán, mua thì trả về rỗng */
export function tkCongNoCuaGoc(r: Row | undefined, s?: Pick<Session, 'donVi'>): string {
  const rieng = chu(r?._tkCongNo)
  if (rieng) return rieng
  const di = chu(r?._thamChieuDi)
  if (/\/ban-hang\/3-1-3\//.test(di)) return '136'
  // Bán hàng POS, lập tay, hoá đơn: cùng Tk công nợ với chứng từ bán (Giá trị mặc định của cửa hàng, rồi Tk công nợ của đối tượng, rồi 131)
  const ma = /\/ban-hang\/3-1-(\d)\//.exec(di)?.[1]
  if (ma && s) {
    const ch = CUA_HANG.find(c => c.ten === chu(r?.cn) || c.id === chu(r?.cn))
    const md = ch ? macDinhCuaHang(s.donVi, ma === '2' || ma === '4' ? `3.1.${ma}` : '3.1.1', ch.id) : {}
    return md['dau:tkCn'] || tkCongNoDoiTuong(chu(r?.doiTuong)) || '131'
  }
  if (/\/ban-hang\//.test(di)) return '131'
  // Phiếu chi của phiếu mua: cùng Tk công nợ với phiếu mua (Giá trị mặc định của cửa hàng, rồi Tk công nợ của NCC, rồi 331; mua nội bộ 336)
  const mua = /\/mua-hang\/4-1-(\d)\//.exec(di)?.[1]
  if (mua && s) {
    const ch = CUA_HANG.find(c => c.ten === chu(r?.cn) || c.id === chu(r?.cn))
    const md = ch ? macDinhCuaHang(s.donVi, `4.1.${mua}`, ch.id) : {}
    return md['dau:tkCn'] || tkCongNoDoiTuong(chu(r?.doiTuong)) || (mua === '7' ? '336' : '331')
  }
  if (/\/mua-hang\/4-1-7\//.test(di)) return '336'
  if (/\/mua-hang\//.test(di)) return '331'
  return ''
}

/** Tài khoản Nợ, Có của dòng phiếu thu (thu, bc) hoặc chi (chi, unc) */
export function dinhKhoanThuChi({ loai, ly, doiTuong, quy, s }: DauVao): { tkNo: string; tkCo: string } {
  // Chứng từ khác: lý do có định khoản sẵn thì Nợ, Có theo lý do, không thì để trống cho người dùng tự định khoản
  if (loai === 'ctk') {
    const sn = DINH_KHOAN_CTK[ly]
    const r = ly === 'Chi phí khấu hao tài sản cố định' ? getAllCatalogRows('1.16').find(x => chu(x.ten) === ly) : undefined
    return { tkNo: (r ? chu(ganLyDo(r, s).tk) : '') || (sn?.[0] ?? ''), tkCo: sn?.[1] ?? '' }
  }
  const r = getAllCatalogRows('1.16').find(x => chu(x.ten) === ly)
  const tkLy = chu(r ? ganLyDo(r, s).tk : '')
  const tkDt = tkCongNoDoiTuong(doiTuong)
  // Lý do trống tài khoản, hoặc lý do theo công nợ: lấy tài khoản công nợ của đối tượng, đối tượng chưa khai thì về tài khoản của lý do
  const tkDoiUng = (!tkLy || (r && lyTheoDoiTuong(r))) && tkDt ? tkDt : tkLy
  const tkQuy = tkQuyCua(quy)
  // Phiếu chi, lý do tích Chi phí phân bổ nhiều kỳ: Nợ gợi ý theo Tk chi phí trả trước của lý do (mặc định 242), khi phân bổ mới chuyển sang chi phí
  if (loai !== 'thu' && loai !== 'bc' && r && laLyPhanBo(ly, s)) return { tkNo: chu(ganLyDo(r, s).tkTraTruoc) || '242', tkCo: tkQuy }
  return loai === 'thu' || loai === 'bc' ? { tkNo: tkQuy, tkCo: tkDoiUng } : { tkNo: tkDoiUng, tkCo: tkQuy }
}

/** Các cột chi tiết đi kèm tài khoản: [trường của dòng, tên cột, loại chi tiết, tài khoản mà cột đi theo] */
export const COT_CHI_TIET = [
  ['dtNo', 'Đối tượng Nợ', 'dt', 'tkNo'], ['dtCo', 'Đối tượng Có', 'dt', 'tkCo'],
  ['cvNo', 'Công việc Nợ', 'cv', 'tkNo'], ['cvCo', 'Công việc Có', 'cv', 'tkCo'],
  ['tpNo', 'Thành phẩm Nợ', 'tp', 'tkNo'], ['tpCo', 'Thành phẩm Có', 'tp', 'tkCo'],
  ['vtNo', 'VTHH Nợ', 'vt', 'tkNo'], ['vtCo', 'VTHH Có', 'vt', 'tkCo'],
] as const
export type CotChiTiet = typeof COT_CHI_TIET[number]

/** Mã đối tượng theo tên (cột chi tiết lưu mã); đối tượng chưa có trong danh mục thì giữ nguyên chữ */
export function maDoiTuong(ten: string): string {
  return chu(getAllCatalogRows('1.5').find(x => chu(x.ten) === ten)?.ma) || ten
}

/** Giữ chi tiết đúng theo tài khoản của dòng: tài khoản không theo dõi chi tiết nào thì xoá chi tiết đó;
 *  tài khoản theo dõi đối tượng mà chưa có thì gợi ý đối tượng đầu phiếu. ep = true: ghi đè bằng đối tượng đầu phiếu (vừa đổi đối tượng) */
export function chuanChiTiet(d: Dong, doiTuongDauPhieu: string, ep = false): Dong {
  const n: Dong = { ...d }
  for (const [k, , loai, tk] of COT_CHI_TIET) {
    if (!chiTietTheoTk(d[tk])[loai]) n[k] = ''
    else if (loai === 'dt' && (ep || !d[k])) n[k] = doiTuongDauPhieu ? maDoiTuong(doiTuongDauPhieu) : ''
  }
  return n
}

/** Lỗi khi lưu phiếu Pro: dòng thiếu tài khoản Nợ, Có, tài khoản tổng hợp, hoặc thiếu mã chi tiết đi kèm tài khoản; rỗng nếu đủ */
export function loiDinhKhoan(dong: Dong[], s: Pick<Session, 'cheDo' | 'goi'>): string {
  return loiDinhKhoanO(dong, s)?.msg ?? ''
}
/** Như loiDinhKhoan nhưng kèm ô cần bổ sung (dòng i, ô o) để form focus đúng ô; null nếu đủ */
export function loiDinhKhoanO(dong: Dong[], s: Pick<Session, 'cheDo' | 'goi'>): { msg: string; i: number; o: string } | null {
  const chiTiet = new Set(locTkChiTiet(heThongTk(s.cheDo), s.goi).map(t => t.so))
  for (const [i, d] of dong.entries()) {
    const dau = `Dòng ${i + 1}:`
    if (!d.tkNo) return { msg: `${dau} chọn tài khoản Nợ`, i, o: 'tkNo' }
    if (!d.tkCo) return { msg: `${dau} chọn tài khoản Có`, i, o: 'tkCo' }
    for (const [tk, o] of [[d.tkNo, 'tkNo'], [d.tkCo, 'tkCo']] as const) if (!chiTiet.has(tk)) return { msg: `${dau} tài khoản ${tk} không phải tài khoản chi tiết, chọn tài khoản chi tiết`, i, o }
    for (const [k, ten, loai, tk] of COT_CHI_TIET) {
      if (chiTietTheoTk(d[tk])[loai] && !d[k]) return { msg: `${dau} chọn ${ten.toLowerCase()} (tài khoản ${d[tk]})`, i, o: k }
    }
  }
  return null
}

type Muc = { v: string; t: string }
/** Danh sách chọn của từng loại chi tiết: công việc (danh mục 1.7), thành phẩm (loại Thành phẩm, Bán thành phẩm trong danh mục hàng hoá 1.2), vật tư hàng hoá (mọi hàng hoá, nguyên vật liệu 1.2) */
export function dsChiTiet(loai: 'dt' | 'cv' | 'tp' | 'vt'): Muc[] {
  const mucMa = (r: { ma?: unknown; ten?: unknown }): Muc => ({ v: chu(r.ma), t: `${chu(r.ma)} · ${chu(r.ten)}` })
  if (loai === 'dt') return getAllCatalogRows('1.5').filter(r => chu(r.ma)).map(mucMa)
  if (loai === 'cv') {
    const ds = getAllCatalogRows('1.7')
    return (ds.length ? ds : CONG_VIEC).map(mucMa)
  }
  const hang = getAllCatalogRows('1.2').filter(r => chu(r.ma))
  // Món mẫu chưa khai loại thì theo màn danh mục (loaiHangBan); bán thành phẩm mẫu nằm ngoài danh mục gốc nên nối thêm
  const tp = [...hang.filter(r => ['Thành phẩm', 'Bán thành phẩm'].includes(chu(r.loai) || loaiHangBan(chu(r.ma)))),
    ...HANG_SX.filter(h => h.nhom === 'Bán thành phẩm' && !hang.some(r => chu(r.ma) === h.ma))]
  return (loai === 'tp' ? tp : hang).map(mucMa)
}

const LOAI_THU_CHI = ['thu', 'chi', 'bc', 'unc', 'cq']

/** Phiếu thu, chi, chuyển quỹ bản Pro đã có trước khi có Nợ, Có chi tiết (phiếu mẫu, đồng bộ FABi, phiếu cũ): bổ sung tài khoản Nợ, Có
 *  và mã chi tiết còn thiếu theo cùng quy tắc với phiếu lập mới, dòng đã đủ thì giữ nguyên.
 *  Phiếu mẫu chưa lưu dòng (không có _dong) sinh tài khoản theo TT133: đổi sang tài khoản của lý do theo chế độ đang dùng (T1199) */
export function bosungDinhKhoan(dong: Dong[], r: Row | undefined, s: Pick<Session, 'donVi' | 'lyDoGhiDe' | 'cheDo'>): Dong[] {
  const loai = String(r?.loai ?? '')
  if (!LOAI_THU_CHI.includes(loai)) return dong
  const dt = chu(r?.doiTuong)
  const thu = loai === 'thu' || loai === 'bc'
  const quy = chu(r?._quy) || (loai === 'thu' || loai === 'chi' ? 'Quỹ tiền mặt' : 'Ngân hàng')
  const macDinh: Partial<Record<'cv' | 'tp' | 'vt', string>> = {}
  const mucDau = (l: 'cv' | 'tp' | 'vt') => macDinh[l] ??= dsChiTiet(l)[0]?.v ?? ''
  return dong.map(goc => {
    const d = !r?._dong && loai !== 'cq' && goc.ly ? { ...goc, ...tkTheoLyDo(loai, goc.ly, s.cheDo) } : goc
    let n = d
    if (!d.tkNo || !d.tkCo) {
      if (loai === 'cq') {
        n = { ...d, tkNo: d.tkNo || tkQuyCua(chu(r?._denQuy) || 'Ngân hàng'), tkCo: d.tkCo || tkQuyCua(chu(r?._tuQuy) || 'Quỹ tiền mặt') }
      } else {
        const tk = dinhKhoanThuChi({ loai, ly: d.ly ?? chu(r?._lyDo), doiTuong: dt, quy, s })
        // Thu, chi tiền của chứng từ bán, mua: thu Nợ quỹ tiền / Có Tk công nợ, chi Nợ Tk công nợ / Có quỹ tiền, theo Tk công nợ của chứng từ gốc
        const cn = tkCongNoCuaGoc(r, s)
        if (cn) n = { ...d, tkNo: d.tkNo || (thu ? tkQuyCua(quy) : cn), tkCo: d.tkCo || (thu ? cn : tkQuyCua(quy)) }
        else n = { ...d, tkNo: d.tkNo || tk.tkNo || (thu ? tkQuyCua(quy) : (tkMacDinhLyDo('Chi phí khác', s.cheDo) ?? '6422')), tkCo: d.tkCo || tk.tkCo || (thu ? '711' : tkQuyCua(quy)) }
      }
    }
    n = chuanChiTiet(n, dt)
    for (const [k, , l, tk] of COT_CHI_TIET) {
      if (l !== 'dt' && chiTietTheoTk(n[tk])[l] && !n[k]) n[k] = mucDau(l)
    }
    return n
  })
}

/** Số tài khoản tổng hợp (có tài khoản con) mà dòng đang dùng, sau khi thiết lập lại hệ thống tài khoản; rỗng nếu không có */
export function tkTongHopTrongDong(dong: Dong[], s: Pick<Session, 'cheDo' | 'goi'>): string[] {
  const ds = heThongTk(s.cheDo), chiTiet = new Set(locTkChiTiet(ds, s.goi).map(t => t.so))
  const cha = new Set(ds.filter(t => t.laCha).map(t => t.so))
  return [...new Set(dong.flatMap(d => [d.tkNo, d.tkCo]).filter((x): x is string => Boolean(x) && !chiTiet.has(x!) && cha.has(x!)))]
}
