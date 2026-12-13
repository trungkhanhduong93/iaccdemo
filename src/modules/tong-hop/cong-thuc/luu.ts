// Lưu và gộp bản ghi đè công thức báo cáo theo công ty (T1056). Thiết kế mục 7.
import type { BanGhiDe, ChiTieu, MaMau, MauBaoCao, PhienBan, TruongDe } from './kieu'

const KHOA_DE = (donVi: string, ma: MaMau) => `ct-bc:${donVi}:${ma}`
const KHOA_LS = (donVi: string, ma: MaMau) => `ct-bc-ls:${donVi}:${ma}`
const GIOI_HAN_LS = 30
function chep<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T
}

function chepTruongDe(dich: ChiTieu, nguon: Partial<TruongDe>): void {
  if (nguon.kieu !== undefined) dich.kieu = nguon.kieu
  if (nguon.thanhPhan !== undefined) dich.thanhPhan = chep(nguon.thanhPhan)
  if (nguon.bieuThuc !== undefined) dich.bieuThuc = nguon.bieuThuc
  if (nguon.nhapTay !== undefined) dich.nhapTay = chep(nguon.nhapTay)
  if (nguon.amVe0 !== undefined) dich.amVe0 = nguon.amVe0
}

/** Gộp mẫu gốc với phần sửa của công ty: chỉ đè TruongDe trên dòng pháp định, chèn them sau chaId. */
export function gopMau(goc: MauBaoCao, de: BanGhiDe | null): MauBaoCao {
  const ketQua = chep(goc)
  if (!de) return ketQua

  if (de.cot?.length) ketQua.cot = chep(de.cot)

  for (const dong of ketQua.dong) {
    const patch = de.sua[dong.id]
    if (patch) chepTruongDe(dong, patch)
  }

  for (const them of de.them) {
    const banChep = chep(them)
    const idxCha = banChep.chaId ? ketQua.dong.findIndex(d => d.id === banChep.chaId) : -1
    if (idxCha < 0) {
      ketQua.dong.push(banChep)
      continue
    }
    let pos = idxCha + 1
    while (pos < ketQua.dong.length && ketQua.dong[pos].chaId === banChep.chaId) pos++
    ketQua.dong.splice(pos, 0, banChep)
  }

  return ketQua
}

function docJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

/** Đọc bản ghi đè theo đơn vị và mã mẫu. */
export function docBanGhiDe(donVi: string, ma: MaMau): BanGhiDe | null {
  return docJson<BanGhiDe>(KHOA_DE(donVi, ma))
}

/** Lưu bản ghi đè và ghi thêm một PhienBan vào lịch sử (giữ tối đa 30 bản mới nhất). */
export function luuBanGhiDe(de: BanGhiDe): void {
  const banLuu = chep(de)
  localStorage.setItem(KHOA_DE(de.donVi, de.maMau), JSON.stringify(banLuu))

  const pb: PhienBan = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    maMau: de.maMau,
    donVi: de.donVi,
    luc: de.suaLuc || new Date().toISOString(),
    boi: de.suaBoi,
    soDongDoi: Object.keys(de.sua).length + de.them.length,
    noiDung: banLuu,
  }
  const ls = [pb, ...docPhienBan(de.donVi, de.maMau)].slice(0, GIOI_HAN_LS)
  localStorage.setItem(KHOA_LS(de.donVi, de.maMau), JSON.stringify(ls))
}

/** Đọc danh sách phiên bản lịch sử (mới nhất trước, tối đa 30 bản). */
export function docPhienBan(donVi: string, ma: MaMau): PhienBan[] {
  const ds = docJson<PhienBan[]>(KHOA_LS(donVi, ma))
  return Array.isArray(ds) ? ds : []
}
