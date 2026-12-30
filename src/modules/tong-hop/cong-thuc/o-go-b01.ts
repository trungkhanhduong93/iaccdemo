// Bốn ô gõ của B01 TT99 (T1200, QD163): phần mềm không biết thời hạn còn lại nên kế toán gõ phần phải tách ngắn hạn, dài hạn.
// Số gõ lưu theo đơn vị, cửa hàng đang xem và kỳ; tính vào mẫu bằng thành phần gõ thẳng, không sửa mẫu công thức.
import { soCai, theoCuaHang, tkTheoCheDo } from '../so-cai'
import type { KyTinh, MauBaoCao, ThanhPhan } from './kieu'

interface OGo {
  k: string
  ten: string
  tk: string
  /** Bên lấy số dư của tài khoản */
  ben: 'no' | 'co'
  /** Mã chỉ tiêu bớt đi và nhận thêm, ở B01 và B09 */
  tu: string[]
  sang: string[]
  /** Dấu của chỉ tiêu nhận: dự phòng ghi số âm */
  dau: 1 | -1
}

export const O_GO_B01: OGo[] = [
  { k: 'vay', ten: 'Vay phải trả trong 12 tháng tới', tk: '341', ben: 'co', tu: ['339', 'V13.2'], sang: ['321', 'V13.1'], dau: 1 },
  { k: '2152', ten: 'Phần dài hạn của súc vật nuôi', tk: '2152', ben: 'no', tu: ['151'], sang: ['236'], dau: 1 },
  { k: '2153', ten: 'Phần dài hạn của cây trồng', tk: '2153', ben: 'no', tu: ['152'], sang: ['237'], dau: 1 },
  { k: '2295', ten: 'Phần dài hạn của dự phòng tài sản sinh học', tk: '2295', ben: 'co', tu: ['153'], sang: ['238'], dau: -1 },
]

type SoGo = Record<string, Record<string, number>>

// shortcut: cả công ty và từng cửa hàng gõ riêng, không cộng dồn; nối backend thì lưu theo cửa hàng rồi cộng lên
const khoaLuu = (donVi: string, tenCh: string[]) => `iacc-b01-go:${donVi}:${[...tenCh].sort().join('|')}`
export const kyGo = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

function docTatCa(donVi: string, tenCh: string[]): SoGo {
  try { return JSON.parse(localStorage.getItem(khoaLuu(donVi, tenCh)) ?? '{}') as SoGo } catch { return {} }
}
export const docSoGo = (donVi: string, tenCh: string[], ky: string): Record<string, number> => docTatCa(donVi, tenCh)[ky] ?? {}
export function luuSoGo(donVi: string, tenCh: string[], ky: string, k: string, v: number) {
  const ds = docTatCa(donVi, tenCh)
  localStorage.setItem(khoaLuu(donVi, tenCh), JSON.stringify({ ...ds, [ky]: { ...ds[ky], [k]: v } }))
}

const duCua = (o: OGo, so: Record<string, number>) =>
  Object.entries(so).reduce((a, [t, v]) => (tkTheoCheDo(t, 'TT99').so.startsWith(o.tk) ? a + Math.max(0, o.ben === 'no' ? v : -v) : a), 0)

/** Số dư cuối kỳ của bốn tài khoản, là số lớn nhất được gõ */
export const soDuOGo = (tenCh: string[], ky: KyTinh): Record<string, number> => {
  const cuoi = theoCuaHang(tenCh, () => soCai(ky.den.getMonth() + 1).cuoi)
  return Object.fromEntries(O_GO_B01.map(o => [o.k, duCua(o, cuoi)]))
}

/** Đưa số đã gõ vào B01, B09 của TT99. Cột đầu năm lấy số gõ cuối năm trước */
export function ganOGoB01(mau: MauBaoCao, donVi: string, tenCh: string[], ky: KyTinh): MauBaoCao {
  if (mau.ma !== 'TT99:B01' && mau.ma !== 'TT99:B09') return mau
  const nay = docSoGo(donVi, tenCh, kyGo(ky.den))
  const truoc = docSoGo(donVi, tenCh, `${ky.den.getFullYear() - 1}-12`)
  const duNay = soDuOGo(tenCh, ky)
  const dauNam = theoCuaHang(tenCh, () => soCai(8).mo)   // sổ mẫu bắt đầu từ tháng 8, cùng mốc 'dauNam' của tinh.ts
  const them: Record<string, ThanhPhan[]> = {}
  const nhanDuoc = (ma: string[]) => mau.dong.find(d => ma.includes(d.id) && d.kieu === 'chiTiet')?.id
  for (const o of O_GO_B01) {
    const tu = nhanDuoc(o.tu), sang = nhanDuoc(o.sang)
    // Đơn vị đã xoá hoặc đổi kiểu một trong hai dòng thì không chuyển, để bảng vẫn cân
    if (!tu || !sang) continue
    for (const [cot, go, du] of [['C01', nay[o.k], duNay[o.k]], ['C02', truoc[o.k], duCua(o, dauNam)]] as const) {
      const v = Math.min(go ?? 0, du)
      if (!v) continue
      const tp = (dau: 1 | -1): ThanhPhan => ({ id: `go-${o.k}-${cot}`, cot, dau, nguon: { loai: 'giaTri' }, tk: [], giaTri: v })
      ;(them[tu] ??= []).push(tp(o.dau === 1 ? -1 : 1))
      ;(them[sang] ??= []).push(tp(o.dau))
    }
  }
  if (!Object.keys(them).length) return mau
  return { ...mau, dong: mau.dong.map(d => (them[d.id] ? { ...d, thanhPhan: [...(d.thanhPhan ?? []), ...them[d.id]] } : d)) }
}
