// Đồng bộ phiếu iPOS Inventory (IVT) về gói Standard (T1134, QD146): nhập mua thành phiếu Mua hàng 4.1.1, thanh toán công nợ thành Phiếu chi,
// kiểm kê lấy tồn thực tế thành phiếu Kiểm kê rồi sinh phiếu xuất, nhập điều chỉnh như phiếu lập tay.
// Chỉ chạy khi người dùng bấm Đồng bộ IVT. Phiếu thuộc kỳ đã khoá sổ thì chờ, mở khoá sổ rồi đồng bộ lại.
import type { Goi } from '../../app/plan'
import type { Row } from '../types'
import { CUA_HANG, NCC, NVL, daKhoaSo } from '../../data/mock'
import { rng } from '../../ui/format'
import { tongDong, type Dong } from '../../ui/generic/gen'
import { ghiNhatKy, laDaXoa, napPhieu, phieuPhien, soKeTiep } from '../../ui/generic/daXoa'
import { addCatalogRow, getAllCatalogRows } from '../../ui/generic/danhMucStore'
import { DS_QUY_TIEN_112 } from '../danh-muc/data'
import { MAN_DC, MAN_KK, phieuDieuChinh, type LoaiDc } from '../kho/dieu-chinh'

export type ManIvt = 'mua' | 'kk'
type LoaiIvt = 'nm' | 'tt' | 'kk'
export interface PhieuIvt { ma: string; loai: LoaiIvt; ngay: string; cn: string; kho: string }
export const TEN_LOAI_IVT: Record<LoaiIvt, string> = { nm: 'Nhập mua', tt: 'Thanh toán công nợ', kk: 'Kiểm kê' }
export const LY_TT_IVT = 'Thanh toán nợ NCC từ IVT'
const MAN: Record<LoaiIvt, string> = { nm: 'mua-hang/4-1-1', tt: 'tien/2-1-1', kk: MAN_KK }
const TIEN_TO: Record<LoaiIvt, string> = { nm: 'MH', tt: 'PC', kk: 'KK' }

/** Phiếu đồng bộ về chỉ xem và xoá, không sửa: thu chi FABi ở mọi gói, phiếu IVT ở gói Standard (QD146) */
export const laPhieuDongBo = (modKey: string, r: Row | undefined, goi: Goi) =>
  (modKey === 'tien' && r?.nguon === 'FABi') || (goi === 'S' && r?.nguon === 'IVT')

// ── Dữ liệu mẫu trên IVT ──
const p2 = (n: number) => String(n).padStart(2, '0')
/** Nhà cung cấp, hàng hoá mới có trên IVT: Acc tự tạo theo mã IVT khi phiếu đầu tiên về */
const NCC_MOI = { ma: 'NCC-IVT01', ten: 'Cơ sở rau mầm Hoà Bình', mst: '', nhom: 'Rau củ' }
const HANG_MOI = { ma: 'NVL-IVT01', ten: 'Rau mầm các loại', nhom: 'Rau củ', dvt: 'kg', gia: 60_000, ts: 0 }
const DS_NCC = [...NCC, NCC_MOI], DS_HANG = [...NVL, HANG_MOI]

const nhieu = (loai: LoaiIvt, tienTo: string, tu: number, ds: [string, number][]): PhieuIvt[] =>
  ds.map(([ngay, c], i) => ({ ma: `${tienTo}-${String(tu + i).padStart(4, '0')}`, loai, ngay, cn: CUA_HANG[c].id, kho: CUA_HANG[c].kho[0] }))
const T10: [string, number][] = [1, 2, 3, 4, 5, 6].flatMap(d => CUA_HANG.map((_, c): [string, number] => [`${p2(d)}/10/2026`, c]))
const DS_IVT: PhieuIvt[] = [
  ...nhieu('nm', 'NM', 371, [['28/08/2026', 0], ['31/08/2026', 1], ['14/09/2026', 0], ['21/09/2026', 1], ['28/09/2026', 2], ...T10]),
  ...nhieu('tt', 'TT', 91, [['31/08/2026', 0], ['25/09/2026', 2], ['02/10/2026', 0], ['03/10/2026', 1], ['05/10/2026', 2], ['06/10/2026', 0]]),
  ...nhieu('kk', 'KK', 31, [['31/08/2026', 1], ['05/10/2026', 0], ['06/10/2026', 2], ['06/10/2026', 1]]),
]
/** Dòng kiểm kê: thứ tự hàng trong NVL, tồn hệ thống, tồn thực tế đếm trên IVT */
const DONG_KK: Record<string, [number, number, number][]> = {
  'KK-0031': [[0, 14, 13], [4, 60, 60]],
  'KK-0032': [[0, 18, 16], [1, 25, 24], [2, 40, 40], [6, 9, 9]],   // chỉ thiếu
  'KK-0033': [[3, 12, 11], [5, 8, 9], [7, 15, 15]],                // vừa thiếu vừa thừa
  'KK-0034': [[0, 10, 10], [2, 32, 32], [4, 45, 45]],              // khớp, không sinh phiếu điều chỉnh
}

const nccCua = (p: PhieuIvt) => p.ma === 'NM-0393' ? NCC_MOI : NCC[Math.floor(rng(p.ma)() * NCC.length)]
function dongMua(p: PhieuIvt): Dong[] {
  const r = rng(`${p.ma}-dong`), dau = Math.floor(r() * NVL.length)
  const hang = p.ma === 'NM-0393' ? [HANG_MOI] : [0, 1, 2].slice(0, 1 + Math.floor(r() * 3)).map(i => NVL[(dau + i * 3) % NVL.length])
  return hang.map(h => {
    const sl = 5 + Math.floor(r() * 20), tien = sl * h.gia
    return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl, gia: h.gia, tien, ts: h.ts, thue: Math.round(tien * h.ts / 100), kho: p.kho }
  })
}

function taoDanhMucThieu(ncc: { ma: string }, dong: Dong[]) {
  const thieu = (dm: string, ma: string) => !getAllCatalogRows(dm).some(x => x.ma === ma)
  const n = DS_NCC.find(x => x.ma === ncc.ma)
  if (n && thieu('1.5', n.ma)) addCatalogRow('1.5', { ...n, loai: 'Nhà cung cấp', dongY: true, _tt: 1 })
  for (const d of dong) {
    const h = DS_HANG.find(x => x.ma === d.ma)
    if (h && thieu('1.2', h.ma)) addCatalogRow('1.2', { ...h, loai: 'Nguyên vật liệu', _tt: 1 })
  }
}

/** Đưa một phiếu IVT vào sổ. Đồng bộ lại thì thay phiếu cũ, giữ số phiếu Acc */
function vaoSo(p: PhieuIvt, ai: string) {
  const man = MAN[p.loai], id = `ivt-${p.ma}`, [, m, y] = p.ngay.split('/')
  const so = String(phieuPhien(man, id)?.so ?? soKeTiep(man, `${TIEN_TO[p.loai]}${y.slice(2)}${m}-`))
  const ch = CUA_HANG.find(c => c.id === p.cn)!
  const dg = `${TEN_LOAI_IVT[p.loai]} IVT ${p.ma}`
  const chung = { id, so, ngay: p.ngay, thang: Number(m), cn: ch.ten, dienGiai: dg, _ghiChu: dg, nguon: 'IVT', tt: 'ghi' }
  const nap = (r: Row, manNap = man) => {
    napPhieu(manNap, r, ai)
    ghiNhatKy(manNap, String(r.id), String(r.so), ai, `Đồng bộ từ IVT, phiếu ${p.ma}`)
  }
  if (p.loai === 'nm') {
    const ncc = nccCua(p), dong = dongMua(p)
    taoDanhMucThieu(ncc, dong)
    nap({ ...chung, ...tongDong(dong), doiTuong: ncc.ten, maDt: ncc.ma, _dong: dong, _kho: p.kho, _httt: 'congno' })
  } else if (p.loai === 'tt') {
    const ncc = nccCua(p), tien = (5 + Math.floor(rng(`${p.ma}-tien`)() * 40)) * 100_000
    const quy = DS_QUY_TIEN_112.find(q => q.ma === `TM0${CUA_HANG.indexOf(ch) + 1}`)
    nap({ ...chung, loai: 'chi', tenLoai: 'Chi tiền mặt', doiTuong: ncc.ten, maDt: ncc.ma, tien, thue: 0, tong: tien, _quy: quy?.ten, _lyDo: LY_TT_IVT,
      _dong: [{ ma: '', ten: dg, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly: LY_TT_IVT, dt: ncc.ten, km: '', cv: '', tkNo: '331', tkCo: '1111' }] })
  } else {
    const dong: Dong[] = DONG_KK[p.ma].map(([i, tonHt, tonTt]) => {
      const h = NVL[i]
      return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl: tonTt, gia: h.gia, tien: tonTt * h.gia, ts: 0, thue: 0, tonHt, tonTt, ghiChu: '' }
    })
    const dc = (['xdc', 'ndc'] as LoaiDc[]).flatMap(l => phieuDieuChinh({ id, so, ngay: p.ngay, cn: ch.ten, kho: p.kho }, dong, l, `${id}-${l}`) ?? [])
    dc.forEach(x => nap(x, MAN_DC))
    nap({ ...chung, ...tongDong(dong), doiTuong: '', maDt: '', _dong: dong, _kho: p.kho, _dsDc: dc.map(x => ({ id: x.id, so: x.so, loai: x.loai })) })
  }
}

// ── Đồng bộ ──
const dangCho: Record<ManIvt, Set<string>> = { mua: new Set(), kk: new Set() }
/** Phiếu IVT đã thử lấy về mà chưa vào sổ */
export const phieuIvtCho = (man: ManIvt) => DS_IVT.filter(p => dangCho[man].has(p.ma))

const ngaySo = (n: string) => { const [d, m, y] = n.split('/').map(Number); return new Date(y, m - 1, d).getTime() }
export interface LocIvt { tu: Date; den: Date; chon: string[]; loai: LoaiIvt[] }
export const locIvt = (l: LocIvt) => DS_IVT.filter(p => l.loai.includes(p.loai) && l.chon.includes(p.cn) && ngaySo(p.ngay) >= l.tu.getTime() && ngaySo(p.ngay) <= l.den.getTime())

/** Lấy các phiếu về, trả số phiếu vừa vào sổ. Phiếu đã từng lấy về, kể cả đã xoá, chỉ lấy lại khi lamLai */
export function dongBoIvt(man: ManIvt, ds: PhieuIvt[], lamLai: boolean, ai: string): number {
  let vao = 0
  for (const p of ds) {
    const id = `ivt-${p.ma}`, daCo = Boolean(phieuPhien(MAN[p.loai], id)), daXoa = laDaXoa(MAN[p.loai], id)
    if (daCo && !lamLai) continue
    if (daKhoaSo(p.ngay, p.cn)) {
      if (!daCo || daXoa) dangCho[man].add(p.ma)   // phiếu đang có trong kỳ khoá sổ thì giữ nguyên
      continue
    }
    vaoSo(p, ai)
    dangCho[man].delete(p.ma)
    vao++
  }
  return vao
}
