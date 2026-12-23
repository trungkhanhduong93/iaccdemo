// Báo cáo quản trị tự tạo (T1059): lưu theo đơn vị, mã 'tu-tao:<id>'. Thiết kế mục 8.6.
import type { MaMau, MauBaoCao, PhienBan } from './kieu'
import { docBanGhiDe, docPhienBan, gopMau } from './luu'
import { MAU_GOC } from './mau-goc'

const KHOA = (donVi: string) => `ct-bc2-tu-tao:${donVi}`
const KHOA_LS = (donVi: string, ma: MaMau) => `ct-bc2-ls:${donVi}:${ma}`
const GIOI_HAN_LS = 30
const chep = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T
let demMa = 0

function docTenNguoi(): string {
  try {
    const raw = localStorage.getItem('iacc-cloud-session')
    if (!raw) return 'Kế toán trưởng'
    const s = JSON.parse(raw) as { ten?: string }
    return s.ten?.trim() || 'Kế toán trưởng'
  } catch {
    return 'Kế toán trưởng'
  }
}

function demDongDoi(truoc: MauBaoCao | null, sau: MauBaoCao): number {
  if (!truoc) return sau.dong.length || 1
  const mapCu = new Map(truoc.dong.map(d => [d.id, JSON.stringify(d)]))
  const mapMoi = new Map(sau.dong.map(d => [d.id, JSON.stringify(d)]))
  let dem = 0
  for (const [id, jsonMoi] of mapMoi) {
    if (mapCu.get(id) !== jsonMoi) dem++
  }
  for (const id of mapCu.keys()) {
    if (!mapMoi.has(id)) dem++
  }
  if (dem === 0 && JSON.stringify(truoc.cot) !== JSON.stringify(sau.cot)) return 1
  return dem
}

export function docBaoCaoTuTao(donVi: string): MauBaoCao[] {
  try {
    const ds = JSON.parse(localStorage.getItem(KHOA(donVi)) || '[]') as MauBaoCao[]
    return Array.isArray(ds) ? ds : []
  } catch {
    return []
  }
}

/** Thêm mới hoặc ghi đè báo cáo cùng mã, đồng thời ghi một PhienBan vào lịch sử. */
export function luuBaoCaoTuTao(donVi: string, mau: MauBaoCao): void {
  const banLuu = chep(mau)
  const ds = docBaoCaoTuTao(donVi).filter(m => m.ma !== banLuu.ma)
  localStorage.setItem(KHOA(donVi), JSON.stringify([...ds, banLuu]))

  const lsCu = docPhienBan(donVi, banLuu.ma)
  const banTruoc = lsCu[0] && !('sua' in lsCu[0].noiDung) ? lsCu[0].noiDung : null
  const pb: PhienBan = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    maMau: banLuu.ma,
    donVi,
    luc: new Date().toISOString(),
    boi: docTenNguoi(),
    soDongDoi: demDongDoi(banTruoc, banLuu),
    noiDung: banLuu,
  }
  const ls = [pb, ...lsCu].slice(0, GIOI_HAN_LS)
  localStorage.setItem(KHOA_LS(donVi, banLuu.ma), JSON.stringify(ls))
}

export function xoaBaoCaoTuTao(donVi: string, ma: MaMau): void {
  localStorage.setItem(KHOA(donVi), JSON.stringify(docBaoCaoTuTao(donVi).filter(m => m.ma !== ma)))
}

/** nguon: 'trong', mã mẫu gốc ('TT99:B02'…) hoặc mã tự tạo ('tu-tao:…'). */
export function taoBaoCaoMoi(ten: string, nguon: string, donVi: string): MauBaoCao {
  const ma = 'tu-tao:' + Date.now().toString(36) + (demMa++ ? '-' + demMa.toString(36) : '')
  if (nguon === 'trong') return { ma, ten, loai: 'tuTao', phienBanGoc: 1, cot: [], dong: [] }

  const mauGoc = MAU_GOC[nguon]
  if (mauGoc) {
    const banChep = chep(gopMau(mauGoc, docBanGhiDe(donVi, mauGoc.ma)))
    delete banChep.kyHieu
    return { ...banChep, ma, ten, loai: 'tuTao', phienBanGoc: 1 }
  }

  const tuTao = docBaoCaoTuTao(donVi).find(m => m.ma === nguon)
  if (tuTao) {
    const banChep = chep(tuTao)
    delete banChep.kyHieu
    return { ...banChep, ma, ten, loai: 'tuTao', phienBanGoc: 1 }
  }

  return { ma, ten, loai: 'tuTao', phienBanGoc: 1, cot: [], dong: [] }
}
