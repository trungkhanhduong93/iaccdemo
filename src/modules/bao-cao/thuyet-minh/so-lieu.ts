// Số liệu và nội dung đơn vị nhập của bản mẫu Thuyết minh BCTC (T1133).
// Nội dung nhập lưu theo đơn vị, chế độ, kỳ; tách khỏi công thức báo cáo.
import type { CheDo } from '../../../app/che-do'
import type { ChiTieu, KetQua, KyTinh, MauBaoCao } from '../../tong-hop/cong-thuc/kieu'
import { docBanGhiDe, gopMau } from '../../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../../tong-hop/cong-thuc/mau-goc'
import { ganOGoB01 } from '../../tong-hop/cong-thuc/o-go-b01'
import { tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'

export const DS_NAM = [2026, 2025]
export interface LoaiKy { k: string; ten: string; tu: number; den: number }
export const DS_LOAI_KY: LoaiKy[] = [
  { k: 'nam', ten: 'Cả năm', tu: 1, den: 12 },
  { k: 'bn', ten: '6 tháng đầu năm', tu: 1, den: 6 },
  ...[1, 2, 3, 4].map(q => ({ k: `q${q}`, ten: `Quý ${q}`, tu: q * 3 - 2, den: q * 3 })),
  ...Array.from({ length: 12 }, (_, i) => ({ k: `t${i + 1}`, ten: `Tháng ${i + 1}`, tu: i + 1, den: i + 1 })),
]
export interface KyTm { nam: number; loai: string }

const loaiKy = (ky: KyTm) => DS_LOAI_KY.find(x => x.k === ky.loai) ?? DS_LOAI_KY[0]
export const tenKy = (ky: KyTm) => ky.loai === 'nam' ? `Năm ${ky.nam}` : ky.loai === 'bn' ? `6 tháng đầu năm ${ky.nam}` : `${loaiKy(ky).ten}/${ky.nam}`

// Sổ cái giả chỉ có tháng 8 đến 10/2026: kỳ nào giao với ba tháng này thì tính phần giao, kỳ khác chưa có số
function khoangSo(ky: KyTm): KyTinh | null {
  const tu = Math.max(loaiKy(ky).tu, 8), den = Math.min(loaiKy(ky).den, 10)
  return ky.nam === 2026 && tu <= den ? { tu: new Date(2026, tu - 1, 1), den: new Date(2026, den, 0) } : null
}
export const coSoLieu = (ky: KyTm) => khoangSo(ky) !== null

const KHOA_KY_DANG_XEM = 'iacc-thuyet-minh:ky'
export function docKy(): KyTm {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_KY_DANG_XEM) ?? 'null') as KyTm | null
    if (v && DS_NAM.includes(v.nam) && DS_LOAI_KY.some(x => x.k === v.loai)) return v
  } catch { /* hỏng thì về cả năm */ }
  return { nam: 2026, loai: 'nam' }
}
export const luuKy = (ky: KyTm) => localStorage.setItem(KHOA_KY_DANG_XEM, JSON.stringify(ky))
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

const khoaLuu = (donVi: string, cheDo: CheDo, ky: KyTm) => `iacc-thuyet-minh:${donVi}:${cheDo}:${ky.nam}${ky.loai === 'nam' ? '' : `-${ky.loai}`}`
const docBan = (khoa: string): Partial<NoiDung> | null => {
  try { return JSON.parse(localStorage.getItem(khoa) ?? 'null') } catch { return null }
}

/** Bản lưu của đúng kỳ. Kỳ chưa có bản lưu thì mang theo chữ đã điền ở bản cả năm, số lấy theo sổ của kỳ */
export function docNoiDung(donVi: string, cheDo: CheDo, ky: KyTm): NoiDung {
  const ban = docBan(khoaLuu(donVi, cheDo, ky))
  return { chu: ban ? {} : docBan(khoaLuu(donVi, cheDo, { ...ky, loai: 'nam' }))?.chu ?? {}, so: {}, dong: {}, ...ban }
}

/** Câu cho biết mở kỳ này sẽ lên bản nào, ghi trong hộp chọn kỳ */
export function tinhTrangBan(donVi: string, cheDo: CheDo, ky: KyTm) {
  const ban = docBan(khoaLuu(donVi, cheDo, ky))
  return !ban ? 'Kỳ này chưa có bản lưu, số lấy theo sổ.' : ban.chot ? `Mở bản đã lưu lúc ${ban.chot}.` : 'Mở bản nháp đang soạn.'
}

export const luuNoiDung =(donVi: string, cheDo: CheDo, ky: KyTm, nd: NoiDung) => localStorage.setItem(khoaLuu(donVi, cheDo, ky), JSON.stringify(nd))
// Thuyết minh lập cho cả công ty nên lấy số gõ ở B01 của cả công ty
const mauCua = (donVi: string, cheDo: CheDo, ma: 'B01' | 'B02' | 'B09', ky: KyTinh): MauBaoCao =>
  ganOGoB01(gopMau(MAU_GOC[`${cheDo}:${ma}`], docBanGhiDe(donVi, `${cheDo}:${ma}`)), donVi, [], ky)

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

export function tinhSoLieu(donVi: string, cheDo: CheDo, sua: Record<string, number>, ky: KyTm): SoLieu {
  const khoang = khoangSo(ky)
  const KY = khoang ?? { tu: new Date(ky.nam, 0, 1), den: new Date(ky.nam, 11, 31) }
  const KHOA_KY = `${KY.den.getFullYear()}-${String(KY.den.getMonth() + 1).padStart(2, '0')}`
  const mau = mauCua(donVi, cheDo, 'B09', KY)
  const goc = tinhBaoCao(mau, KY, cheDo)
  const lay = (kq: KetQua, id: string, cot: string) => kq.giaTri[id]?.[cot] ?? 0

  // Dòng có ô sửa tay đổi thành dòng nhập tay để dòng Cộng tính lại theo số đã sửa
  const coSua = (id: string) => COT.some(c => `${id}.${c}` in sua)
  const mauSua: MauBaoCao = {
    ...mau,
    dong: mau.dong.map(d => !(coSua(d.id) || (!khoang && d.kieu === 'chiTiet')) ? d : {
      ...d, kieu: 'nhapTay', amVe0: false,
      nhapTay: Object.fromEntries(COT.map(c => [c, { [KHOA_KY]: sua[`${d.id}.${c}`] ?? lay(goc, d.id, c) }])),
    }),
  }
  const kq = tinhBaoCao(mauSua, KY, cheDo)

  const bc = (ma: 'B01' | 'B02') => {
    const m = mauCua(donVi, cheDo, ma, KY)
    return { m, kq: tinhBaoCao(m, KY, cheDo) }
  }
  const b = { B01: bc('B01'), B02: bc('B02') }

  return {
    dong: mau.dong.filter(d => !d.an),
    so: (id, cot) => lay(kq, id, cot),
    may: (id, cot) => lay(goc, id, cot),
    baoCao: (ten, ma) => {
      const d = b[ten].m.dong.find(x => x.ma === ma)
      return d ? (khoang ? b[ten].kq.giaTri[d.id]?.C01 ?? 0 : 0) : null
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
