// Tách khỏi ChungTuBanHang: file đó gọi registry, màn khởi tạo gọi vào là thành vòng import, BAN_TAY rỗng (T1212)
import { rng } from '../../ui/format'

export const KT_FABI = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
/** Số hoá đơn FABi 12 ký tự, cố định theo hạt giống */
export function soFabi(seed: string) {
  const r = rng(seed)
  return Array.from({ length: 12 }, () => KT_FABI[Math.floor(r() * KT_FABI.length)]).join('')
}
