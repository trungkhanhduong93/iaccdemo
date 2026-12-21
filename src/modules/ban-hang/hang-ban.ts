// Hàng chọn được ở phiếu bán (T1109): mọi hàng đang hoạt động của danh mục Hàng hoá (1.2), trừ nguyên vật liệu, công cụ dụng cụ.
// Đọc lúc vẽ màn, không gọi khi nạp module (registry nạp mọi phân hệ)
import { MODULES } from '../../app/registry'
import type { Row } from '../types'
import { CCDC_HANG, HANG, NVL } from '../../data/mock'
import { apGhiDe, getAllCatalogRows } from '../../ui/generic/danhMucStore'

export type HangBan = (typeof HANG)[number]

const NGOAI_BAN = new Set([...NVL, ...CCDC_HANG].map(h => h.ma))

/** Mọi dòng của danh mục Hàng hoá đúng như màn danh mục đang hiện: dòng mẫu (nhiều hơn HANG, tài khoản theo nhóm) cộng dòng thêm, sửa trong phiên */
export function dsDanhMucHang(): Row[] {
  const man = MODULES.flatMap(m => m.screens).find(x => x.code === '1.2')?.catalog
  const mau = apGhiDe('1.2', man?.rows('TT133', 0) ?? [])
  const coSan = new Set([...mau.map(r => String(r.ma)), ...NGOAI_BAN, ...HANG.map(h => h.ma)])
  const them = getAllCatalogRows('1.2').filter(r => !coSan.has(String(r.ma)))
  return [...mau, ...them]
}

export function dsHangBan(): HangBan[] {
  return dsDanhMucHang()
    .filter(r => r.ma && String(r._tt ?? 1) !== '0' && !NGOAI_BAN.has(String(r.ma)) && !/nguyên vật liệu|công cụ dụng cụ/i.test(String(r.loai ?? '')))
    .map(r => ({
      ma: String(r.ma), ten: String(r.ten ?? ''), nhom: String(r.nhom ?? ''), dvt: String(r.dvt ?? '').replace(/^\S+ - /, ''),
      gia: Number(r.gia) || 0, tonKho: Boolean(Number(r.tonKho)),
      // Thuế suất KCT, để trống thì undefined: dòng lấy thuế suất mặc định của cửa hàng
      ts: (r.ts === '' || r.ts === undefined || Number.isNaN(parseFloat(String(r.ts))) ? undefined : parseFloat(String(r.ts))) as number,
    }))
}
