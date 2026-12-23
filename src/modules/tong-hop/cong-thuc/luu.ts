// Lưu và gộp bản ghi đè công thức báo cáo theo công ty (T1056). Thiết kế mục 7.
import type { BanGhiDe, ChiTieu, KhoaLoc, LocThanhPhan, MaMau, MauBaoCao, PhienBan, ThanhPhan, TruongDe } from './kieu'

const KHOA_DE = (donVi: string, ma: MaMau) => `ct-bc2:${donVi}:${ma}`
const KHOA_LS = (donVi: string, ma: MaMau) => `ct-bc2-ls:${donVi}:${ma}`
const GIOI_HAN_LS = 30

// Xoá bản lưu cũ dùng cột kiểu 'ky' trước T1084 một lần khi nạp module
const TIEN_TO_CU = ['ct-bc:', 'ct-bc-ls:', 'ct-bc-tu-tao:']
try {
  if (typeof localStorage !== 'undefined') {
    const canXoa: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && TIEN_TO_CU.some(p => k.startsWith(p))) canXoa.push(k)
    }
    for (const k of canXoa) localStorage.removeItem(k)
  }
} catch {
  // Bỏ qua khi localStorage bị khoá
}
const MAP_LOC_DM: Record<string, KhoaLoc> = {
  'Quỹ': 'quy',
  'Tài khoản ngân hàng': 'nh',
  'Đối tượng': 'dt',
  'Vật tư, hàng hoá': 'hh',
  'Công việc': 'cv',
  'Ngoại tệ': 'nt',
}

type ThanhPhanCu = ThanhPhan & {
  tungTkCon?: boolean
  locDm?: Record<string, string[]>
}

function chuanHoaThanhPhan(tp: ThanhPhanCu): ThanhPhan {
  const { tungTkCon: _boTung, locDm, ...sach } = tp
  if (!locDm) return sach
  const loc: Partial<Record<KhoaLoc, LocThanhPhan>> = { ...(sach.loc ?? {}) }
  for (const [tenDm, dsMa] of Object.entries(locDm)) {
    const khoa = MAP_LOC_DM[tenDm]
    if (!khoa || !Array.isArray(dsMa)) continue
    const ma = dsMa.map(s => String(s).trim()).filter(Boolean)
    if (ma.length > 0 && !loc[khoa]) loc[khoa] = { ma }
  }
  return Object.keys(loc).length > 0 ? { ...sach, loc } : sach
}

function chuanHoaDsTp(ds: ThanhPhanCu[] | undefined): ThanhPhan[] | undefined {
  return ds?.map(chuanHoaThanhPhan)
}

function chuanHoaBanGhiDe(de: BanGhiDe): BanGhiDe {
  const sua: Record<string, Partial<TruongDe>> = {}
  for (const [id, patch] of Object.entries(de.sua ?? {})) {
    sua[id] = patch.thanhPhan
      ? { ...patch, thanhPhan: chuanHoaDsTp(patch.thanhPhan as ThanhPhanCu[]) }
      : patch
  }
  const them = (de.them ?? []).map(d =>
    d.thanhPhan ? { ...d, thanhPhan: chuanHoaDsTp(d.thanhPhan as ThanhPhanCu[]) } : d,
  )
  return { ...de, sua, them }
}

function chuanHoaMau(mau: MauBaoCao): MauBaoCao {
  return {
    ...mau,
    dong: mau.dong.map(d =>
      d.thanhPhan ? { ...d, thanhPhan: chuanHoaDsTp(d.thanhPhan as ThanhPhanCu[]) } : d,
    ),
  }
}
function chep<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T
}

function chepTruongDe(dich: ChiTieu, nguon: Partial<TruongDe>): void {
  if (nguon.ma !== undefined) dich.ma = nguon.ma
  if (nguon.ten !== undefined) dich.ten = nguon.ten
  if (nguon.kieu !== undefined) dich.kieu = nguon.kieu
  if (nguon.thanhPhan !== undefined) dich.thanhPhan = chuanHoaDsTp(chep(nguon.thanhPhan) as ThanhPhanCu[])
  if (nguon.bieuThuc !== undefined) dich.bieuThuc = nguon.bieuThuc
  if (nguon.nhapTay !== undefined) dich.nhapTay = chep(nguon.nhapTay)
  if (nguon.amVe0 !== undefined) dich.amVe0 = nguon.amVe0
  if (nguon.dam !== undefined) dich.dam = nguon.dam
  if (nguon.an !== undefined) dich.an = nguon.an
  if (nguon.nhom !== undefined) dich.nhom = nguon.nhom
}

/** Gộp mẫu gốc với phần sửa của công ty: đè TruongDe trên dòng pháp định, chèn them sau chaId, bỏ dòng trong xoa. */
export function gopMau(goc: MauBaoCao, de: BanGhiDe | null): MauBaoCao {
  const ketQua = chep(goc)
  if (!de) return ketQua
  const deSach = chuanHoaBanGhiDe(de)

  if (deSach.cot?.length) ketQua.cot = chep(deSach.cot)

  for (const dong of ketQua.dong) {
    const patch = deSach.sua[dong.id]
    if (patch) chepTruongDe(dong, patch)
  }

  for (const them of deSach.them) {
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

  if (deSach.xoa?.length) {
    const xoa = new Set(deSach.xoa)
    ketQua.dong = ketQua.dong.filter(d => !xoa.has(d.id))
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
  const de = docJson<BanGhiDe>(KHOA_DE(donVi, ma))
  return de ? chuanHoaBanGhiDe(de) : null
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
    soDongDoi: Object.keys(de.sua).length + de.them.length + (de.xoa?.length ?? 0),
    noiDung: banLuu,
  }
  const ls = [pb, ...docPhienBan(de.donVi, de.maMau)].slice(0, GIOI_HAN_LS)
  localStorage.setItem(KHOA_LS(de.donVi, de.maMau), JSON.stringify(ls))
}

/** Đọc danh sách phiên bản lịch sử (mới nhất trước, tối đa 30 bản). */
export function docPhienBan(donVi: string, ma: MaMau): PhienBan[] {
  const ds = docJson<PhienBan[]>(KHOA_LS(donVi, ma))
  if (!Array.isArray(ds)) return []
  return ds.map(pb => ({
    ...pb,
    noiDung: 'sua' in pb.noiDung ? chuanHoaBanGhiDe(pb.noiDung) : chuanHoaMau(pb.noiDung),
  }))
}
