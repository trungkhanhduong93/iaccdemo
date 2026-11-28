// Tài khoản hạch toán theo hàng hoá của chứng từ thuộc menu Bán hàng: lấy từ danh mục hàng hoá (1.2), hàng chưa khai thì dùng mặc định
import { getAllCatalogRows } from '../../ui/generic/danhMucStore'
import type { Dong } from '../../ui/generic/gen'
import type { DongButToan } from '../../ui/generic/tk-mua'
import { giaVonBq, tienVon } from '../kho/tinh-gia-von/giaVonBq'
import { tronVnd } from '../../app/lam-tron-so'
import { HANG } from '../../data/mock'

export interface TkHangBan {
  dt: string      // Tk doanh thu
  hbtl: string    // Tk hàng bán trả lại
  gv: string      // Tk giá vốn hàng bán
  giam: string    // Tk giảm giá
  ck: string      // Tk chiết khấu
}

/** Mặc định khi danh mục hàng hoá chưa khai: 5111, 5212, 632, 5213, 5211 */
export const TK_HANG_BAN_MAC_DINH: TkHangBan = { dt: '5111', hbtl: '5212', gv: '632', giam: '5213', ck: '5211' }

export function tkHangBan(ma?: string, d?: Pick<Dong, 'tkDt' | 'tkGv' | 'tkGg' | 'tkCk' | 'tkHbtl'>): TkHangBan {
  const r = ma ? getAllCatalogRows('1.2').find(x => String(x.ma ?? '') === ma) : undefined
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
export function butToanBan(dong: Dong[], o: { tkCn: string; tkThue: string; soCt: string; traLai?: boolean; coThue: boolean; ngay?: string }): DongButToan[] {
  const ra: DongButToan[] = []
  const them = (no: string, co: string, dg: string, tien: number, thue?: boolean) => {
    if (tien > 0 && no && co) ra.push({ no, co, dg, tien, soNo: o.soCt, soCo: o.soCt, ...(thue ? { thue: true } : {}) })
  }
  dong.forEach(d => {
    const tk = tkHangBan(d.ma, d)
    const ten = d.ten || d.ma || 'Hàng'
    const tkDtDong = o.traLai ? tk.hbtl : tk.dt
    const hang = (HANG.find(h => h.ma === d.ma))
    const r = getAllCatalogRows('1.2').find(x => String(x.ma ?? '') === d.ma)
    const tkKho = (typeof r?.tkKho === 'string' && r.tkKho.trim()) || (hang?.tonKho ? '156' : '152')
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
      them(tkKho, tk.gv, ten, von)
    } else {
      them(o.tkCn, tkDtDong, ten, tienH)
      them(o.tkCn, tkDtDong, `${ten} (phí dịch vụ)`, phiH)
      them(tk.giam, o.tkCn, ten, giamH)
      them(tk.ck, o.tkCn, ten, ckH)
      if (o.coThue) them(o.tkCn, o.tkThue, ten, d.thue || 0, true)
      them(tk.gv, tkKho, ten, von)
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
