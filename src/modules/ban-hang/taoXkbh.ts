// Tách logic Tạo xuất kho bán hàng dùng chung cho web và mobile (T1027)
import { useEffect, useRef, useState } from 'react'
import type { Row } from '../types'
import { useSession } from '../../app/session'
import { CUA_HANG, cnTen } from '../../data/mock'
import { docNgay } from '../../ui/ChonNgay'
import { lyDoChuaXuatBh, xuatKhoBh, type PhieuXdl } from '../kho/xuat-dinh-luong'

export type TtXkbh = { k: number; n: number; chay: boolean; boQua: number; lai: number; loi: { so: string; lyDo: string }[]; ch?: { ten: string; n: number }[] }

// Trạng thái xuất kho bán hàng của đơn POS: da, chua (kèm lý do), khong là đơn không có hàng cần xuất kho (T1001)
export function trangThaiXuatPos(dsXdl: PhieuXdl[]): Map<string, { tt: 'chua' | 'da'; lyDo: string }> {
  return new Map(
    dsXdl.filter(p => !p.btId).map(p => [
      p.posId,
      p.chuaTao ? { tt: 'chua' as const, lyDo: lyDoChuaXuatBh(p) } : { tt: 'da' as const, lyDo: '' },
    ]),
  )
}

export function useTaoXkbh(rows: Row[], dsXdl: PhieuXdl[], cnCua: (r: Row) => string): { ttKho: TtXkbh | null; setTtKho: (v: TtXkbh | null) => void; hoiLai: { ids: string[]; soLai: number } | null; setHoiLai: (v: { ids: string[]; soLai: number } | null) => void; taoXkbh: (ids: string[], dongY?: boolean, theoCh?: boolean) => void } {
  const { toast } = useSession()
  const [ttKho, setTtKho] = useState<TtXkbh | null>(null)
  const [hoiLai, setHoiLai] = useState<{ ids: string[]; soLai: number } | null>(null)   // chứng từ đã xuất kho trong các dòng tích: hỏi trước khi tạo lại (T1009)
  const timerKho = useRef<ReturnType<typeof setInterval> | null>(null)
  const xongKho = useRef(false)
  const dsXdlRef = useRef(dsXdl)
  dsXdlRef.current = dsXdl
  const dungTimerKho = () => {
    if (timerKho.current !== null) { clearInterval(timerKho.current); timerKho.current = null }
  }
  useEffect(() => dungTimerKho, [])
  // Tạo xuất kho bán hàng với modal tiến trình đếm từng hoá đơn (T1007, T1014)
  // Chứng từ đã xuất kho thì tạo lại phiếu giữ số cũ, hỏi trước khi chạy từ danh sách chưa xuất; chứng từ không phát sinh thì bỏ qua (T1009)
  const taoXkbh = (ids: string[], dongY = false, theoCh = false) => {
    const theoId = new Map(rows.map(r => [String(r.id), r]))
    const canTao0 = ids.filter(id => ['chua', 'da'].includes(String(theoId.get(id)?._xuatTt)))
    const lai = canTao0.filter(id => theoId.get(id)?._xuatTt === 'da').length
    const boQua = ids.length - canTao0.length
    if (!canTao0.length) {
      toast('Không có chứng từ phát sinh xuất kho bán hàng trong khoảng đã chọn')
      return
    }
    if (lai && !dongY) { setHoiLai({ ids, soLai: lai }); return }
    const thuTuCn = new Map(CUA_HANG.map((c, i) => [c.id, i]))
    const canTao = theoCh
      ? [...canTao0].sort((a, b) => {
          const ra = theoId.get(a)!, rb = theoId.get(b)!
          const ca = thuTuCn.get(cnCua(ra)) ?? 999
          const cb = thuTuCn.get(cnCua(rb)) ?? 999
          if (ca !== cb) return ca - cb
          return docNgay(String(ra.ngay).split(' ')[0]).getTime() - docNgay(String(rb.ngay).split(' ')[0]).getTime()
        })
      : canTao0
    const ch = theoCh
      ? (() => {
          const dem = new Map<string, number>()
          for (const id of canTao) {
            const r = theoId.get(id)!
            const ten = cnTen(cnCua(r)) || String(r.cn ?? '')
            dem.set(ten, (dem.get(ten) ?? 0) + 1)
          }
          return [...dem].map(([ten, so]) => ({ ten, n: so }))
        })()
      : undefined
    dungTimerKho()
    xongKho.current = false
    const n = canTao.length
    let k = 0
    setTtKho({ k: 0, n, chay: true, boQua, lai, loi: [], ch })
    timerKho.current = setInterval(() => {
      k += 1
      if (k < n) { setTtKho(prev => (prev ? { ...prev, k } : prev)); return }
      dungTimerKho()
      if (xongKho.current) return
      xongKho.current = true
      const kq = xuatKhoBh(dsXdlRef.current, canTao)
      setTtKho(prev => (prev ? { ...prev, k: n, chay: false, loi: kq.loi } : prev))
    }, 300)
  }
  return { ttKho, setTtKho, hoiLai, setHoiLai, taoXkbh }
}
