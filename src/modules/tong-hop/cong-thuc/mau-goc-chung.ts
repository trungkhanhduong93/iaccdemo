// Hàm, cột, nguồn số dùng chung cho mẫu gốc BCTC (tách từ mau-goc.ts, T1099).
import type { ChiTieu, CotBaoCao, Nguon, ThanhPhan } from './kieu'

export const COT_B01: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Số cuối kỳ', kyHieu: '4', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Số đầu năm', kyHieu: '5', kieu: 'dong', dinhDang: 'so', hien: true },
]

export const COT_B02: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Năm nay', kyHieu: '4', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Năm trước', kyHieu: '5', kieu: 'dong', dinhDang: 'so', hien: true },
]

export const COT_B03: CotBaoCao[] = COT_B02

export const td = (id: string, ten: string): ChiTieu => ({
  id, ten, cap: 0, kieu: 'tieuDe', dam: true, phapDinh: true,
})

export const tong = (
  ma: string, ten: string, bieuThuc: string,
  o?: { cap?: 0 | 1 | 2 | 3; dam?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'tong', bieuThuc,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

export const ct = (
  ma: string, ten: string, thanhPhan: ThanhPhan[],
  o?: { cap?: 0 | 1 | 2 | 3; dam?: boolean; an?: boolean; amVe0?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'chiTiet', thanhPhan,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.an ? { an: true } : {}),
  ...(o?.amVe0 ? { amVe0: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

export const tp2 = (
  id: string, dau: 1 | -1, n1: Nguon, n2: Nguon, tk: string[],
  o?: { doiUng?: ThanhPhan['doiUng'] },
): ThanhPhan[] => [
  { id, cot: 'C01', dau, nguon: n1, tk, ...(o?.doiUng ? { doiUng: o.doiUng } : {}) },
  { id: `${id}-2`, cot: 'C02', dau, nguon: n2, tk, ...(o?.doiUng ? { doiUng: o.doiUng } : {}) },
]

export const DU_NO: Nguon = { loai: 'soDu', ben: 'no', moc: 'cuoiKy' }
export const DU_CO: Nguon = { loai: 'soDu', ben: 'co', moc: 'cuoiKy' }
export const DU_NO_DN: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauNam' }
export const DU_CO_DN: Nguon = { loai: 'soDu', ben: 'co', moc: 'dauNam' }
export const DU_NO_DAU: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauKy' }
export const DU_NO_DAU_TRUOC: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauKyTruoc' }
// Sổ cái giả chưa tách đối tượng: soDuDoiTuong tạm cho kết quả bằng soDu
export const DU_DT_NO: Nguon = { loai: 'soDuDoiTuong', ben: 'no', moc: 'cuoiKy' }
export const DU_DT_CO: Nguon = { loai: 'soDuDoiTuong', ben: 'co', moc: 'cuoiKy' }
export const DU_DT_NO_DN: Nguon = { loai: 'soDuDoiTuong', ben: 'no', moc: 'dauNam' }
export const DU_DT_CO_DN: Nguon = { loai: 'soDuDoiTuong', ben: 'co', moc: 'dauNam' }
export const PS_NO: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' }
export const PS_CO: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' }
export const PS_NO_KT: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'kyTruoc' }
export const PS_CO_KT: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'kyTruoc' }
export const PS_NO_LK: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'luyKe' }
export const PS_CO_LK: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'luyKe' }

export const b01MotDong = (id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[], dt = false): ThanhPhan[] => {
  const n1: Nguon = dt ? (ben === 'no' ? DU_DT_NO : DU_DT_CO) : (ben === 'no' ? DU_NO : DU_CO)
  const n2: Nguon = dt ? (ben === 'no' ? DU_DT_NO_DN : DU_DT_CO_DN) : (ben === 'no' ? DU_NO_DN : DU_CO_DN)
  return tp2(id, dau, n1, n2, tk)
}

// TK Dư Nợ / Dư Có không tách đối tượng: C01 tính từ số dư đầu năm cộng trừ phát sinh luỹ kế để giữ dấu âm TK chi tiết (T1088)
export const b01 = (id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[], dt = false): ThanhPhan[] => {
  if (dt) return b01MotDong(id, dau, ben, tk, true)
  const tru: 1 | -1 = dau === 1 ? -1 : 1
  const no = ben === 'no'
  const duChinhDN = no ? DU_NO_DN : DU_CO_DN
  const duDoiDN = no ? DU_CO_DN : DU_NO_DN
  const psChinhLK = no ? PS_NO_LK : PS_CO_LK
  const psDoiLK = no ? PS_CO_LK : PS_NO_LK
  return [
    { id, cot: 'C01', dau, nguon: duChinhDN, tk },
    { id: `${id}-2`, cot: 'C01', dau: tru, nguon: duDoiDN, tk },
    { id: `${id}-3`, cot: 'C01', dau, nguon: psChinhLK, tk },
    { id: `${id}-4`, cot: 'C01', dau: tru, nguon: psDoiLK, tk },
    { id: `${id}-5`, cot: 'C02', dau, nguon: duChinhDN, tk },
    { id: `${id}-6`, cot: 'C02', dau: tru, nguon: duDoiDN, tk },
  ]
}

export const b01LuongTinh = (ma: string, tk: string[]): ThanhPhan[] => [
  ...b01MotDong(`${ma}-1`, 1, 'co', tk),
  ...b01MotDong(`${ma}-2`, -1, 'no', tk),
]

export const b02 = (
  id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[],
  doiUng?: ThanhPhan['doiUng'],
): ThanhPhan[] => tp2(id, dau, ben === 'no' ? PS_NO : PS_CO, ben === 'no' ? PS_NO_KT : PS_CO_KT, tk, doiUng ? { doiUng } : undefined)
