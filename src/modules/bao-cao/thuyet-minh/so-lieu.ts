// Số liệu và nội dung đơn vị nhập của bản mẫu Thuyết minh BCTC (T1133).
// Nội dung nhập lưu theo đơn vị, chế độ, năm; tách khỏi công thức báo cáo.
import type { CheDo } from '../../../app/che-do'
import type { ChiTieu, KetQua, KyTinh, MauBaoCao } from '../../tong-hop/cong-thuc/kieu'
import { docBanGhiDe, gopMau } from '../../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../../tong-hop/cong-thuc/mau-goc'
import { tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'

export const NAM = 2026
// Sổ cái giả chỉ có tháng 8 đến 10: đầu năm là số dư đầu tháng 8, luỹ kế năm cộng 3 tháng, chưa có năm trước
const KY: KyTinh = { tu: new Date(NAM, 7, 1), den: new Date(NAM, 9, 31) }
const KHOA_KY = `${NAM}-10`
export const COT = ['C01', 'C02'] as const

export interface NoiDung {
  chu: Record<string, string>
  /** Số sửa tay, khoá '<id dòng>.<cột>' */
  so: Record<string, number>
  dong: Record<string, string[][]>
  chot?: string
  /** Số sửa tay trước khi chốt, để bỏ chốt thì trả lại */
  suaTruocChot?: Record<string, number>
}

const khoaLuu = (donVi: string, cheDo: CheDo) => `iacc-thuyet-minh:${donVi}:${cheDo}:${NAM}`

export function docNoiDung(donVi: string, cheDo: CheDo): NoiDung {
  try {
    const v = JSON.parse(localStorage.getItem(khoaLuu(donVi, cheDo)) ?? 'null')
    return { chu: {}, so: {}, dong: {}, ...v }
  } catch {
    return { chu: {}, so: {}, dong: {} }
  }
}

export const luuNoiDung = (donVi: string, cheDo: CheDo, nd: NoiDung) => localStorage.setItem(khoaLuu(donVi, cheDo), JSON.stringify(nd))

const mauCua = (donVi: string, cheDo: CheDo, ma: 'B01' | 'B02' | 'B09'): MauBaoCao =>
  gopMau(MAU_GOC[`${cheDo}:${ma}`], docBanGhiDe(donVi, `${cheDo}:${ma}`))

export interface SoLieu {
  /** Dòng B09 đang hiện, đã gộp bản ghi đè của đơn vị */
  dong: ChiTieu[]
  /** Số đang hiện, đã tính cả ô sửa tay */
  so: (id: string, cot: string) => number
  /** Số máy tính, chưa sửa tay */
  may: (id: string, cot: string) => number
  /** Số của một chỉ tiêu B01, B02 theo mã */
  baoCao: (mau: 'B01' | 'B02', ma: string) => number | null
}

export function tinhSoLieu(donVi: string, cheDo: CheDo, sua: Record<string, number>): SoLieu {
  const mau = mauCua(donVi, cheDo, 'B09')
  const goc = tinhBaoCao(mau, KY, cheDo)
  const lay = (kq: KetQua, id: string, cot: string) => kq.giaTri[id]?.[cot] ?? 0

  // Dòng có ô sửa tay đổi thành dòng nhập tay để dòng Cộng tính lại theo số đã sửa
  const coSua = (id: string) => COT.some(c => `${id}.${c}` in sua)
  const mauSua: MauBaoCao = {
    ...mau,
    dong: mau.dong.map(d => !coSua(d.id) ? d : {
      ...d, kieu: 'nhapTay', amVe0: false,
      nhapTay: Object.fromEntries(COT.map(c => [c, { [KHOA_KY]: sua[`${d.id}.${c}`] ?? lay(goc, d.id, c) }])),
    }),
  }
  const kq = tinhBaoCao(mauSua, KY, cheDo)

  const bc = (ma: 'B01' | 'B02') => {
    const m = mauCua(donVi, cheDo, ma)
    return { m, kq: tinhBaoCao(m, KY, cheDo) }
  }
  const b = { B01: bc('B01'), B02: bc('B02') }

  return {
    dong: mau.dong.filter(d => !d.an),
    so: (id, cot) => lay(kq, id, cot),
    may: (id, cot) => lay(goc, id, cot),
    baoCao: (ten, ma) => {
      const d = b[ten].m.dong.find(x => x.ma === ma)
      return d ? b[ten].kq.giaTri[d.id]?.C01 ?? 0 : null
    },
  }
}

/** Chia một số theo tỷ lệ, phần cuối nhận chênh lệch làm tròn để cộng lại đúng số gốc */
export function chiaTiLe(tong: number, tiLe: number[]): number[] {
  const ra = tiLe.map(t => Math.round(tong * t))
  const du = Math.round(tong * tiLe.reduce((a, b) => a + b, 0)) - ra.reduce((a, b) => a + b, 0)
  if (ra.length) ra[ra.length - 1] += du
  return ra
}
