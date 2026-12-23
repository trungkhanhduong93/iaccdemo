// Báo cáo quản trị tự tạo (T1059): lưu theo đơn vị, mã 'tu-tao:<id>'. Thiết kế mục 8.6.
import type { CheDo, ChiTieu, MaMau, MauBaoCao, Nguon, PhienBan } from './kieu'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { COT_MAC_DINH } from './cot'
import { docBanGhiDe, docPhienBan, gopMau } from './luu'
import { MAU_GOC } from './mau-goc'

const KHOA = (donVi: string) => `ct-bc2-tu-tao:${donVi}`
const KHOA_LS = (donVi: string, ma: MaMau) => `ct-bc2-ls:${donVi}:${ma}`
const GIOI_HAN_LS = 30
const chep = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T
let demMa = 0

export interface GoiYTuTao { khoa: string; ten: string; moTa: string }

/** Mẫu gợi ý ở hộp Tạo báo cáo theo chế độ kế toán (TT133 dùng 154, 642; không có 62x, 521). */
export function goiYTuTao(cheDo: CheDo): readonly GoiYTuTao[] {
  const la133 = cheDo === 'TT133'
  return [
    {
      khoa: 'chiPhiTheoThang',
      ten: 'Chi phí theo tháng',
      moTa: la133
        ? 'Dòng theo nhóm TK 154, 63x, 642, 811 (phát sinh Nợ trừ đối ứng 911) và tổng chi phí.'
        : 'Dòng theo nhóm TK 62x, 63x, 64x, 811 (phát sinh Nợ trừ đối ứng 911) và tổng chi phí.',
    },
    {
      khoa: 'doanhThuLaiGop',
      ten: 'Doanh thu và lãi gộp theo tháng',
      moTa: 'Doanh thu (511), giá vốn (632) và dòng tổng lãi gộp.',
    },
  ]
}

const PS_NO: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' }
const PS_CO: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' }

const dongPs = (ma: string, ten: string, nguon: Nguon, tk: string[], doiUngTru: string[]): ChiTieu => ({
  id: ma,
  ma,
  ten,
  cap: 0,
  kieu: 'chiTiet',
  thanhPhan: [
    {
      id: `${ma}-1`,
      cot: 'C01',
      dau: 1,
      nguon,
      tk,
      ...(doiUngTru.length ? { doiUng: { kieu: 'tru', tk: doiUngTru } } : {}),
    },
  ],
})

const DONG_GOI_Y: Record<string, (locTk: (ds: string[]) => string[], la133: boolean) => ChiTieu[]> = {
  chiPhiTheoThang: (locTk, la133) => {
    const mucDau = la133
      ? { ten: 'Chi phí sản xuất, kinh doanh dở dang (154)', tk: locTk(['154']) }
      : { ten: 'Chi phí sản xuất (62x)', tk: locTk(['62']) }
    const mucQuanLy = la133
      ? { ten: 'Chi phí quản lý kinh doanh (642)', tk: locTk(['642']) }
      : { ten: 'Chi phí bán hàng, quản lý (64x)', tk: locTk(['64']) }
    const doiUng911 = locTk(['911'])
    return [
      dongPs('01', mucDau.ten, PS_NO, mucDau.tk, doiUng911),
      dongPs('02', 'Giá vốn và chi phí tài chính (63x)', PS_NO, locTk(['63']), doiUng911),
      dongPs('03', mucQuanLy.ten, PS_NO, mucQuanLy.tk, doiUng911),
      dongPs('04', 'Chi phí khác (811)', PS_NO, locTk(['811']), doiUng911),
      { id: '05', ma: '05', ten: 'Tổng chi phí', cap: 0, kieu: 'tong', bieuThuc: '[01]+[02]+[03]+[04]', dam: true },
    ]
  },
  doanhThuLaiGop: (locTk) => [
    dongPs('01', 'Doanh thu bán hàng và cung cấp dịch vụ (511)', PS_CO, locTk(['511']), locTk(['911', '521'])),
    dongPs('02', 'Giá vốn hàng bán (632)', PS_NO, locTk(['632']), locTk(['911'])),
    { id: '03', ma: '03', ten: 'Lãi gộp', cap: 0, kieu: 'tong', bieuThuc: '[01]-[02]', dam: true },
  ],
}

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

/** nguon: 'trong', mã mẫu gốc ('TT99:B02'…), mã tự tạo ('tu-tao:…') hoặc khoá của goiYTuTao. */
export function taoBaoCaoMoi(ten: string, nguon: string, cheDo: CheDo, donVi: string): MauBaoCao {
  const ma = 'tu-tao:' + Date.now().toString(36) + (demMa++ ? '-' + demMa.toString(36) : '')
  const cheDoChuan: CheDo = cheDo === 'TT133' ? 'TT133' : 'TT99'
  if (nguon === 'trong') return { ma, ten, loai: 'tuTao', phienBanGoc: 1, cot: [], dong: [] }

  const taoDong = DONG_GOI_Y[nguon]
  if (taoDong) {
    const dsTk = heThongTk(cheDoChuan)
    const locTk = (ds: string[]) => ds.filter(tk => dsTk.some(t => t.so.startsWith(tk)))
    return {
      ma,
      ten,
      loai: 'tuTao',
      phienBanGoc: 1,
      cot: chep([...COT_MAC_DINH]),
      dong: taoDong(locTk, cheDoChuan === 'TT133'),
    }
  }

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
