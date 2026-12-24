// Kho trạng thái tài sản cố định đọc chung từ phiếu 7.1.2 và dữ liệu mẫu (T1126).
import { useMemo, useSyncExternalStore } from 'react'
import type { Row } from '../types'
import { loiBienDong, type BienDong, type KyTs, type TaiSan } from '../../data/tai-san'
import { apKhoPhieu, useBanPhieu } from '../../ui/generic/daXoa'
import { phieuTangMau } from './phieu-mau'

export const MAN_TS = 'tscd/7-1-2'

let kyDaTinh: KyTs = { thang: 9, nam: 2026 }
const ngheKy = new Set<() => void>()

/** Danh sách phiếu TSCĐ hiện hành (đã gộp thêm, sửa, xoá trong phiên) */
export function dsPhieuTs(): Row[] {
  return apKhoPhieu(MAN_TS, phieuTangMau())
}

/** Danh sách tài sản cố định trích từ các phiếu có trường _ts */
export function dsTaiSan(): TaiSan[] {
  const ds: TaiSan[] = []
  for (const r of dsPhieuTs()) {
    if (r._ts) ds.push(r._ts)
  }
  return ds
}

/** Danh sách biến động tài sản trích từ các phiếu có trường _bd */
export function dsBienDong(): BienDong[] {
  const ds: BienDong[] = []
  for (const r of dsPhieuTs()) {
    if (r._bd) ds.push(r._bd)
  }
  return ds
}

/** Tháng đã tính khấu hao gần nhất (mặc định 09/2026) */
export function thangDaTinh(): KyTs {
  return kyDaTinh
}

/** Cập nhật tháng đã tính khấu hao gần nhất và báo các component đang nghe vẽ lại */
export function datThangDaTinh(k: KyTs): void {
  kyDaTinh = k
  for (const f of ngheKy) f()
}

/** Kiểm tra điều kiện chặn khi lập biến động cho tài sản tại ngày DD/MM/YYYY */
export function kiemBienDong(ma: string, ngay: string): string | undefined {
  const ts = dsTaiSan().find(x => x.ma === ma)
  if (!ts) return `Không tìm thấy tài sản ${ma}.`
  return loiBienDong(ts, dsBienDong(), ngay, kyDaTinh)
}

/** Hook đọc danh sách tài sản, biến động và tháng đã tính, tự vẽ lại khi phiếu hoặc kỳ tính đổi */
export function useTaiSan() {
  const ban = useBanPhieu()
  const daTinh = useSyncExternalStore(
    f => { ngheKy.add(f); return () => { ngheKy.delete(f) } },
    () => kyDaTinh,
  )
  return useMemo(() => ({
    taiSan: dsTaiSan(),
    bienDong: dsBienDong(),
    daTinh,
  }), [ban, daTinh])
}
