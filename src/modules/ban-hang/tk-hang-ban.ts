// Tài khoản hạch toán theo hàng hoá của chứng từ thuộc menu Bán hàng: lấy từ danh mục hàng hoá (1.2), hàng chưa khai thì dùng mặc định
import { dsDanhMucHang } from './hang-ban'
import { lanDoiDanhMuc } from '../../ui/generic/danhMucStore'
import type { Row } from '../types'
import type { Dong } from '../../ui/generic/gen'
import type { DongButToan } from '../../ui/generic/tk-mua'
import { giaVonBq, tienVon } from '../kho/tinh-gia-von/giaVonBq'
import { tronVnd } from '../../app/lam-tron-so'
import { chiTietTheoTk } from '../danh-muc/he-thong-tk'
import { HANG } from '../../data/mock'
import { theoDoiTonKho } from './xuat-kho-ban'

export interface TkHangBan {
  dt: string      // Tk doanh thu
  hbtl: string    // Tk hàng bán trả lại
  gv: string      // Tk giá vốn hàng bán
  giam: string    // Tk giảm giá
  ck: string      // Tk chiết khấu
}

/** Mặc định khi danh mục hàng hoá chưa khai: 5111, 5212, 632, 5213, 5211 */
export const TK_HANG_BAN_MAC_DINH: TkHangBan = { dt: '5111', hbtl: '5212', gv: '632', giam: '5213', ck: '5211' }

// Danh sách bút toán 10.1.1 tra hàng trăm nghìn lần một lượt: nhớ bảng mã trong lượt chạy đó, bỏ khi danh mục đổi hoặc hết lượt (T1163)
let nho: { ver: number; hang: Map<string, Row> } | null = null
function dongDanhMuc(ma?: string): Row | undefined {
  if (!ma) return undefined
  if (nho?.ver !== lanDoiDanhMuc()) {
    nho = { ver: lanDoiDanhMuc(), hang: new Map(dsDanhMucHang().reverse().map(r => [String(r.ma ?? ''), r])) }   // đảo để mã trùng lấy dòng đầu
    setTimeout(() => { nho = null })
  }
  return nho!.hang.get(ma)
}

/** Tk kho đã khai ở danh mục hàng hoá (1.2); chưa khai thì rỗng */
export function tkKhoDanhMuc(ma?: string): string {
  const tk = dongDanhMuc(ma)?.tkKho
  return typeof tk === 'string' ? tk.trim() : ''
}

/** Tk kho của hàng theo danh mục hàng hoá; chưa khai thì hàng theo dõi tồn 156, còn lại 152 */
export function tkKhoBan(ma?: string): string {
  const tk = dongDanhMuc(ma)?.tkKho
  return (typeof tk === 'string' && tk.trim()) || (HANG.find(h => h.ma === ma)?.tonKho ? '156' : '152')
}

export function tkHangBan(ma?: string, d?: Pick<Dong, 'tkDt' | 'tkGv' | 'tkGg' | 'tkCk' | 'tkHbtl'>): TkHangBan {
  const r = dongDanhMuc(ma)
  const lay = (k: string, md: string) => (typeof r?.[k] === 'string' && (r[k] as string).trim()) || md
  return {
    dt: lay('tkDt', TK_HANG_BAN_MAC_DINH.dt),
    hbtl: lay('tkTraLai', TK_HANG_BAN_MAC_DINH.hbtl),
    gv: lay('tkGv', TK_HANG_BAN_MAC_DINH.gv),
    giam: lay('tkGiamGia', TK_HANG_BAN_MAC_DINH.giam),
    ck: lay('tkChietKhau', TK_HANG_BAN_MAC_DINH.ck),
    ...(d?.tkDt ? { dt: d.tkDt } : {}), ...(d?.tkGv ? { gv: d.tkGv } : {}), ...(d?.tkGg ? { giam: d.tkGg } : {}),
    ...(d?.tkCk ? { ck: d.tkCk } : {}), ...(d?.tkHbtl ? { hbtl: d.tkHbtl } : {}),
  }
}

/** Bút toán chứng từ bán theo từng dòng hàng (tab Hạch toán), Tk theo danh mục hàng hoá hoặc giá trị mặc định đặt trên dòng:
 *  Nợ Tk công nợ / Có Tk doanh thu (thành tiền, phí dịch vụ); Nợ Tk giảm giá, Tk chiết khấu / Có Tk công nợ;
 *  Nợ Tk công nợ / Có Tk thuế; Nợ Tk giá vốn / Có Tk kho theo tiền vốn bình quân.
 *  Trả lại hàng bán đảo chiều và dùng Tk hàng bán trả lại thay Tk doanh thu */
/** Bản Pro: tài khoản hạch toán của dòng theo dõi chi tiết theo gì (đối tượng, công việc, thành phẩm, vật tư hàng hoá) thì phiếu phải có thông tin đó,
 *  thiếu thì không cho lưu. Không kiểm tài khoản thuế GTGT và tài khoản ngoài bảng (đầu 0). Trả lỗi kèm ô cần bổ sung (dòng i, ô o), null nếu đủ */
export function loiChiTietBan(dong: Dong[], o: { tkCn: string; doiTuong: string; traLai?: boolean; khongXuatKho?: boolean }): { msg: string; i: number; o: string } | null {
  for (const [i, d] of dong.entries()) {
    if (!d.ma && !d.ten) continue
    const tk = tkHangBan(d.ma, d)
    const tkKho = tkKhoBan(d.ma)
    // Hoá đơn bán hàng không xuất kho: không kiểm Tk giá vốn, Tk kho
    const dsTk = [o.tkCn, o.traLai ? tk.hbtl : tk.dt, ...(o.khongXuatKho ? [] : [tk.gv, tkKho]), ...(d.giam ? [tk.giam] : []), ...(d.ck ? [tk.ck] : [])]
    for (const so of new Set(dsTk)) {
      if (!so || so.startsWith('0') || /^3331/.test(so)) continue
      const ct = chiTietTheoTk(so)
      const dau = `Dòng ${i + 1}:`
      if (ct.dt && !o.doiTuong.trim()) return { msg: `${dau} chọn khách hàng (tài khoản ${so} theo dõi theo đối tượng)`, i: -1, o: 'doiTuong' }
      if (ct.cv && !d.cv) return { msg: `${dau} chọn công việc (tài khoản ${so} theo dõi theo công việc)`, i, o: 'cv' }
      if (ct.tp && !d.tp && !d.ma) return { msg: `${dau} chọn thành phẩm (tài khoản ${so} theo dõi theo thành phẩm)`, i, o: 'tp' }
      if (ct.vt && !d.ma) return { msg: `${dau} chọn hàng hoá (tài khoản ${so} theo dõi theo vật tư hàng hoá)`, i, o: 'ma' }
    }
  }
  return null
}

/** Dòng hàng bán đã bóc tách thuế (đơn giá gồm thuế): thành tiền, giảm giá, chiết khấu, phí dịch vụ theo số chưa thuế, thuế giữ nguyên.
 *  Dùng chung cho hạch toán và hoá đơn điện tử để hai nơi cùng số; dòng không gồm thuế trả về nguyên dòng */
export function dongBocThue(d: Dong): Dong {
  if (!(d.giaGomThue && d.ts)) return d
  const gross = (d.tien || 0) - (d.giam || 0) - (d.ck || 0) + (d.phiDv || 0)
  const heSo = gross > 0 ? (gross - (d.thue || 0)) / gross : 1
  const giam = tronVnd((d.giam || 0) * heSo), ck = tronVnd((d.ck || 0) * heSo), phiDv = tronVnd((d.phiDv || 0) * heSo)
  const tien = gross - (d.thue || 0) + giam + ck - phiDv
  return { ...d, tien, giam, ck, phiDv, gia: d.sl ? Math.round(tien / d.sl * 100) / 100 : d.gia }
}

/** Dòng ghi âm đổi về số dương để tính bút toán */
const dongDuong = (d: Dong): Dong => ({ ...d, sl: Math.abs(d.sl || 0), tien: Math.abs(d.tien || 0), giam: Math.abs(d.giam || 0), ck: Math.abs(d.ck || 0), phiDv: Math.abs(d.phiDv || 0), thue: Math.abs(d.thue || 0) })
export function butToanBan(dong: Dong[], o: { tkCn: string; tkThue: string; soCt: string; traLai?: boolean; coThue: boolean; ngay?: string; khongXuatKho?: boolean; giaVonMoiDong?: boolean; soTt?: string }): DongButToan[] {
  const ra: DongButToan[] = []
  // Thu tiền ngay (soTt là số phiếu thu, báo có): tài khoản hoặc đối ứng thuộc 111, 112 lấy số phiếu thu, riêng tài khoản kho (15x) giữ số chứng từ bán hàng, như logic mua hàng
  const soCua = (tk: string, du: string) => o.soTt && (/^11[12]/.test(tk) || /^11[12]/.test(du)) && !/^15/.test(tk) ? o.soTt : o.soCt
  const ghi = (no: string, co: string, dg: string, tien: number, thue?: boolean, giaVon?: boolean) => {
    // Bút toán giá vốn được đánh dấu: chưa có giá vốn lúc lập (tien 0) vẫn ghi nhận, giá vốn tính sau khi tính giá xuất kho
    if ((tien > 0 || giaVon) && no && co) ra.push({ no, co, dg, tien, soNo: soCua(no, co), soCo: soCua(co, no), ...(thue ? { thue: true } : {}), ...(giaVon ? { giaVon: true } : {}) })
  }
  dong.forEach(d0 => {
    // Dòng ghi âm (hoá đơn điều chỉnh giảm, huỷ bán): bút toán ngược lại bán hàng, đảo Nợ, Có với số tiền dương (T1179)
    const am = (d0.tien || 0) < 0
    const d = am ? dongDuong(d0) : d0
    const them: typeof ghi = am ? (no, co, ...x) => ghi(co, no, ...x) : ghi
    const tk = tkHangBan(d.ma, d)
    const ten = d.ten || d.ma || 'Hàng'
    const tkDtDong = o.traLai ? tk.hbtl : tk.dt
    const tkKho = tkKhoBan(d.ma)
    const von = o.ngay ? tienVon(giaVonBq(d.ma, o.ngay), d.sl) ?? 0 : 0
    // Đơn giá gồm thuế: tách tiền thuế ra, các khoản hạch toán theo số chưa thuế (tỷ lệ chưa thuế / gồm thuế, làm tròn theo số thập phân VND),
    // thành tiền nhận phần lẻ để Có doanh thu − giảm giá − chiết khấu + phí dịch vụ đúng bằng doanh thu tính thuế
    const gomThue = Boolean(d.giaGomThue && d.ts)
    const gross = (d.tien || 0) - (d.giam || 0) - (d.ck || 0) + (d.phiDv || 0)
    const heSo = gomThue && gross > 0 ? (gross - (d.thue || 0)) / gross : 1
    const giamH = gomThue ? tronVnd((d.giam || 0) * heSo) : d.giam || 0
    const ckH = gomThue ? tronVnd((d.ck || 0) * heSo) : d.ck || 0
    const phiH = gomThue ? tronVnd((d.phiDv || 0) * heSo) : d.phiDv || 0
    const tienH = gomThue ? gross - (d.thue || 0) + giamH + ckH - phiH : d.tien || 0
    if (o.traLai) {
      them(tkDtDong, o.tkCn, ten, tienH)
      them(tkDtDong, o.tkCn, `${ten} (phí dịch vụ)`, phiH)
      them(o.tkCn, tk.giam, ten, giamH)
      them(o.tkCn, tk.ck, ten, ckH)
      if (o.coThue) them(o.tkThue, o.tkCn, ten, d.thue || 0, true)
      them(tkKho, tk.gv, ten, von, false, true)
    } else {
      them(o.tkCn, tkDtDong, ten, tienH)
      them(o.tkCn, tkDtDong, `${ten} (phí dịch vụ)`, phiH)
      them(tk.giam, o.tkCn, ten, giamH)
      them(tk.ck, o.tkCn, ten, ckH)
      if (o.coThue) them(o.tkCn, o.tkThue, ten, d.thue || 0, true)
      // Giá vốn chỉ ghi ở chứng từ cho hàng theo dõi tồn kho (xuất kho ngay khi lưu); thành phẩm không theo dõi tồn ghi ở Xuất kho bán hàng.
      // Hoá đơn bán hàng 3.1.2, Bán hàng POS (QD154) không ghi giá vốn
      if (!o.khongXuatKho && (o.giaVonMoiDong || theoDoiTonKho(d.ma))) them(tk.gv, tkKho, ten, von, false, true)
    }
  })
  return ra
}

/** Giá trị mặc định dòng chi tiết chứng từ bán (Giá trị mặc định theo cửa hàng, gói Pro): mã hàng và các trường gán thẳng lên dòng */
export function dongMacDinhBan(md: Record<string, string>): { ma?: string; dong: Partial<Dong> } {
  const lay = (k: string) => md[`luoi:${k}`] || undefined
  const ma = lay('ma') && HANG.some(h => h.ma === md['luoi:ma']) ? md['luoi:ma'] : undefined
  const dong: Partial<Dong> = {}
  for (const [k, f] of [['kho', 'kho'], ['cv', 'cv'], ['tp', 'tp'], ['tkDt', 'tkDt'], ['tkGv', 'tkGv'], ['tkGg', 'tkGg'], ['tkCk', 'tkCk'], ['tkHbtl', 'tkHbtl']] as const) {
    const v = lay(k)
    if (v) dong[f] = v
  }
  return { ma, dong }
}
