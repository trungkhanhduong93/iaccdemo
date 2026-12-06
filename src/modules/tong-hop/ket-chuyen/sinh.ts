// Chạy kết chuyển cuối kỳ (T1025): tính số dư từ sổ cái giả theo kỳ, sinh mỗi bút toán một chứng từ vào Chứng từ khác.
// Số dư Nợ: Nợ TK đích / Có TK nguồn. Số dư Có: Nợ TK nguồn / Có TK đích. Nguồn tổng hợp thì lấy cả tài khoản con.
import type { CheDo } from '../../../app/che-do'
import type { Row } from '../../types'
import { CONG_VIEC, HANG, HANG_SX, KHACH } from '../../../data/mock'
import { chiaTheo } from '../../ban-hang/ChungTuBanHang'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { butToan, tkTheoCheDo } from '../so-cai'
import { thayPhieuLienKet } from '../../../ui/generic/daXoa'
import { CHI_TIET, type ButToanKc, type ChiTietKc } from './du-lieu'

export const MAN_CTK = 'tong-hop/chung-tu-khac'
export const LY_DO_KC = 'Kết chuyển cuối kỳ'

export type LoaiKy = 'thang' | 'quy' | 'nam'
export interface Ky { loai: LoaiKy; so: number; nam: number }   // so: tháng hoặc quý; năm thì bỏ qua

export const NAM_KY = [2026, 2025]
export const THANG_CO_SO = [8, 9, 10]   // sổ cái giả có tháng 8 đến 10/2026
export const kyMacDinh = (loai: LoaiKy): Ky => ({ loai, so: loai === 'thang' ? 9 : loai === 'quy' ? 3 : 0, nam: 2026 })

export const nhanKy = (k: Ky) => k.loai === 'thang' ? `tháng ${k.so}/${k.nam}` : k.loai === 'quy' ? `quý ${k.so}/${k.nam}` : `năm ${k.nam}`
export const maKy = (k: Ky) => `${k.loai}-${k.so}-${k.nam}`
export const thangCuaKy = (k: Ky): number[] => {
  const ds = k.loai === 'thang' ? [k.so] : k.loai === 'quy' ? [3 * k.so - 2, 3 * k.so - 1, 3 * k.so] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  return k.nam === 2026 ? ds.filter(m => THANG_CO_SO.includes(m)) : []
}
const thangCuoi = (k: Ky) => k.loai === 'thang' ? k.so : k.loai === 'quy' ? 3 * k.so : 12
/** Ngày cuối của kỳ, dd/mm/yyyy */
export function ngayCuoiKy(k: Ky): string {
  const m = thangCuoi(k), d = new Date(k.nam, m, 0).getDate()
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${k.nam}`
}
/** Số tháng gần nhất có số liệu của kỳ, dùng mở báo cáo: tháng 8..10 theo chọn kỳ của Cân đối số phát sinh */
export const thangBaoCao = (k: Ky) => thangCuaKy(k).slice(-1)[0] ?? thangCuoi(k)

export interface DongKc { tkNo: string; tkCo: string; tien: number; ten: string; ct: Partial<Record<ChiTietKc, string>>; benNguon: 'No' | 'Co' }
export interface KqKc {
  bt: ButToanKc
  tien: number                  // tổng số tiền kết chuyển (tổng bên Nợ của chứng từ)
  dong: DongKc[]
  so?: string                   // số chứng từ, chỉ bút toán có số dư
}

/** Số dư Nợ (dương) hoặc Có (âm) của từng tài khoản hiển thị trong kỳ, trước khi kết chuyển */
function soDuKy(cd: CheDo, k: Ky): Record<string, number> {
  const bal: Record<string, number> = {}
  for (const m of thangCuaKy(k)) {
    for (const [no, co, tien, nhom] of butToan(m)) {
      if (nhom === 'kc') continue
      // TT99: giảm trừ doanh thu hạch toán Nợ 521, sổ cái giả lưu Nợ 5111
      const noHt = cd === 'TT99' && nhom === 'ban' && no === '5111' ? '521' : tkTheoCheDo(no, cd).so
      const coHt = tkTheoCheDo(co, cd).so
      bal[noHt] = (bal[noHt] ?? 0) + tien
      bal[coHt] = (bal[coHt] ?? 0) - tien
    }
  }
  return bal
}

const chaCua = (cd: CheDo) => { const m = new Map(heThongTk(cd).map(t => [t.so, t.cha])); return (a: string, nguon: string) => { for (let x: string | undefined = a; x; x = m.get(x)) if (x === nguon) return true; return false } }

const DS_CT: Record<ChiTietKc, { ma: string; ten: string }[]> = {
  dt: KHACH.filter(x => x.ma !== 'KL').map(x => ({ ma: x.ma, ten: x.ten })),
  cv: CONG_VIEC.map(x => ({ ma: x.ma, ten: x.ten })),
  hh: HANG.map(x => ({ ma: x.ma, ten: x.ten })),
  sp: HANG_SX.map(x => ({ ma: x.ma, ten: x.ten })),
}
/** Tên bút toán bỏ phần số tài khoản trong ngoặc cuối tên, vd "Kết chuyển giảm trừ doanh thu (521)", dùng làm diễn giải chứng từ */
const tenGon = (ten: string) => ten.replace(/\s*\([^)]*\)\s*$/, '')
const BAM = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Chia số tiền theo chi tiết đã chọn: mỗi nhóm một dòng, 2 hoặc 3 nhóm, ổn định theo tài khoản (bản mẫu chưa có chi tiết thật trong sổ) */
function chiaNhom(tk: string, tien: number, ct: ChiTietKc[]): { tien: number; ct: Partial<Record<ChiTietKc, string>> }[] {
  if (!ct.length || Math.abs(tien) < 1000) return [{ tien, ct: {} }]
  const h = BAM(tk), n = 2 + (h % 2)
  const phan = chiaTheo(Math.abs(tien), n === 2 ? [6, 4] : [5, 3, 2]).map(v => Math.sign(tien) * v)
  return phan.map((v, i) => ({ tien: v, ct: Object.fromEntries(ct.map((c, j) => { const ds = DS_CT[c]; return [c, ds[(h + i * 3 + j) % ds.length].ten] })) }))
}
const maCt = (c: ChiTietKc, ten: string) => DS_CT[c].find(x => x.ten === ten)?.ma ?? ''

/** Tính kết quả chạy các bút toán active theo thứ tự; số dư của tài khoản đích dồn vào bút toán sau (911 → 4212) */
export function tinhKetChuyen(cd: CheDo, k: Ky, ds: ButToanKc[]): KqKc[] {
  const bal = soDuKy(cd, k), thuoc = chaCua(cd)
  return ds.map(bt => {
    const nguon = Object.keys(bal).filter(a => bal[a] !== 0 && thuoc(a, bt.tuTk))
    const dong: DongKc[] = []
    for (const a of nguon) {
      const v = bal[a]
      if ((bt.pp === 'DEB' && v < 0) || (bt.pp === 'CRD' && v > 0)) continue
      // Dư Nợ: Có nguồn, Nợ đích. Dư Có: Nợ nguồn, Có đích
      for (const g of chiaNhom(a, v, bt.chiTiet)) {
        const tien = Math.abs(g.tien)
        const nhan = Object.values(g.ct).join(' · ')
        dong.push(v > 0 ? { tkNo: bt.denTk, tkCo: a, tien, ten: nhan ? `${tenGon(bt.ten)} · ${nhan}` : tenGon(bt.ten), ct: g.ct, benNguon: 'Co' }
          : { tkNo: a, tkCo: bt.denTk, tien, ten: nhan ? `${tenGon(bt.ten)} · ${nhan}` : tenGon(bt.ten), ct: g.ct, benNguon: 'No' })
      }
      bal[bt.denTk] = (bal[bt.denTk] ?? 0) + v
      bal[a] = 0
    }
    return { bt, tien: dong.reduce((s, d) => s + d.tien, 0), dong }
  })
}

const pad = (n: number, r = 2) => String(n).padStart(r, '0')
const tienToKy = (k: Ky) => `kc-${maKy(k)}-`
/** Mã chứng từ kết chuyển của một bút toán trong kỳ, dùng mở thẳng chứng từ ở Chứng từ khác */
export const idChungTu = (k: Ky, idBt: string) => `${tienToKy(k)}${idBt}`

/** Ghi chứng từ vào Chứng từ khác: thay toàn bộ chứng từ kết chuyển cũ của kỳ; trả về kết quả kèm số chứng từ */
export function ghiChungTu(cd: CheDo, k: Ky, kq: KqKc[]): KqKc[] {
  const ngay = ngayCuoiKy(k), thang = thangCuoi(k), yy = String(k.nam).slice(-2)
  let n = 0
  const ra = kq.map(r => ({ ...r }))
  const rows: Row[] = []
  for (const r of ra) {
    if (!r.dong.length) continue
    n++
    r.so = `KC${yy}${pad(thang)}-${pad(n, 4)}`
    const dienGiai = `${tenGon(r.bt.ten)} ${nhanKy(k)}`
    const khoa: Record<ChiTietKc, string> = { dt: 'dt', cv: 'cv', hh: 'vt', sp: 'tp' }
    const dongCt = r.dong.map(d => {
      const them: Record<string, string> = {}
      for (const c of Object.keys(d.ct) as ChiTietKc[]) {
        const ma = maCt(c, d.ct[c] ?? '')
        them[`${khoa[c]}${d.benNguon}`] = ma
        if (r.bt.denTk.startsWith('154')) them[`${khoa[c]}${d.benNguon === 'No' ? 'Co' : 'No'}`] = ma   // tài khoản đích 154 cũng theo dõi chi tiết
      }
      return { ma: '', ten: d.ten, dvt: '', sl: 1, gia: d.tien, tien: d.tien, ts: 0, thue: 0, ly: LY_DO_KC, tkNo: d.tkNo, tkCo: d.tkCo, ...them }
    })
    rows.push({
      id: `${tienToKy(k)}${r.bt.id}`, so: r.so, ngay, gio: '23:59', thang, doiTuong: '', maDt: '', cn: 'Phố Mây Lê Lợi', dienGiai,
      tien: r.tien, thue: 0, tong: r.tien, nguon: 'tay', tt: 'ghi', _lyDo: LY_DO_KC, _ghiChu: dienGiai, _dong: dongCt, _kc: true,
    } as Row)
  }
  thayPhieuLienKet(MAN_CTK, tienToKy(k), rows)
  void cd
  return ra
}

/** Xoá tất cả chứng từ kết chuyển của kỳ */
export const xoaChungTuKy = (k: Ky) => thayPhieuLienKet(MAN_CTK, tienToKy(k), [])

export const tenChiTiet = (c: ChiTietKc) => CHI_TIET[c]
