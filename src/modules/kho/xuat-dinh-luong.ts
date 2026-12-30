// Dữ liệu Xuất kho bán hàng (T849): sinh phiếu từ chứng từ Bán hàng POS (FABi),
// kéo nguyên vật liệu theo công thức chế biến và giá vốn bình quân.
// File dữ liệu: không import index.ts (BAY.md, vòng import)
import { useMemo, useSyncExternalStore } from 'react'
import { CUA_HANG, DAILY, LY_DO, cnTen } from '../../data/mock'
import { posXuatKho, theoDoiTonKho, xuatTheoDinhLuong } from '../ban-hang/xuat-kho-ban'
import { dmy, pad } from '../../ui/format'
import { docNgay } from '../../ui/ChonNgay'
import { MAN_BAN, donPosCua, dongCuaPhieu, mauTay, soXb, theoDon } from '../ban-hang/ChungTuBanHang'
import { soFabi } from '../ban-hang/so-fabi'
import { canXdlBanTay, taoXdlBanTay } from '../ban-hang/xdl-ban-tay'
import { apKhoPhieu, ctTtCon, dsTtCon, useBanPhieu } from '../../ui/generic/daXoa'
import { useSession, type Session } from '../../app/session'
import type { Dong } from '../../ui/generic/gen'
import type { Row } from '../types'
import { CONG_THUC_CB, hangCua, tron3 } from './san-xuat'
import { giaVonBq, useGiaVonBq } from './tinh-gia-von/giaVonBq'
import { congViecCuaKho } from './cong-viec-cua-kho'
import { tkChiPhiCuaLy } from '../tien/dinh-khoan-pro'
import { tkKhoBan } from '../ban-hang/tk-hang-ban'

export interface DongNvlXdl {
  ma: string
  ten: string
  dvt: string
  dinhLuong: number
  sl: number
  gia: number
  tien: number
  lyDo?: LyDoXdl   // chỉ lý do 5 (thiếu giá vốn): vẫn trừ NVL
}

/** Lý do món không xuất kho bán hàng được (T907): 1 chưa có công thức, 2 chưa khớp mã hàng, 3 thiếu ĐVT, 4 công thức ngừng áp dụng, 5 thiếu giá vốn */
export interface LyDoXdl { loai: 1 | 2 | 3 | 4 | 5; text: string }

export interface DongMonXdl {
  ma: string
  ten: string
  dvt: string
  sl: number
  gia: number        // đơn giá bán trên phiếu POS
  tien: number       // thành tiền bán
  maCt?: string      // mã công thức chế biến đã dùng
  ctId?: string      // id công thức để mở màn Công thức chế biến (T908)
  maFabi?: string    // mã món FABi khi khác mã danh mục
  lyDo?: LyDoXdl     // món không trừ được NVL
  choBoSung?: boolean   // đã có công thức nhưng chưa xuất bổ sung (T935)
  coCongThuc: boolean
  tienVon: number
  nvl: DongNvlXdl[]
}

export interface PhieuXdl {
  id: string
  so: string
  ngay: string
  date: Date
  thang: number
  cn: string
  ghiChu: string
  posSo: string
  posId: string
  maHd: string
  soDon: string
  kenh: string
  ngayTao: string
  nguoiTao: string
  nguon: 'Bán hàng POS' | 'Xuất bán hàng'   // phiếu bán hàng thủ công sau này ghi "Xuất bán hàng" (T915)
  tong: number
  dong: DongMonXdl[]
  lichSu: LsXdl[]    // lịch sử xuất bổ sung, tạo lại (T935)
  btId?: string      // chứng từ bán hàng lập tay sinh phiếu này (id ở màn Bán hàng)
  dsThu?: { id: string; so: string }[]   // phiếu thu của chứng từ bán hàng lập tay đã thu tiền, tham chiếu hai chiều
  chuaTao?: boolean  // chứng từ bán hàng lập tay chưa tạo xuất kho bán hàng: không hiện ở danh sách, chỉ tính vào món thiếu
}

export interface LsXdl { t: string; nguoi: string; nd: string }

/** Dữ liệu mẫu (T907): FABi gửi mã món riêng chưa khớp danh mục hàng, để thấy lý do "chưa khớp mã hàng" */
const MA_FABI: Record<string, string> = { GOI01: 'GOICUON-TT' }

/* ── Trạng thái giả của thao tác Tạo xuất kho bán hàng (T935): bổ sung món thiếu, tạo lại toàn bộ ──
   Dữ liệu phiếu sinh lại từ công thức mỗi lần vẽ, nên ghi nhớ riêng: món lỗi lúc đầu, món đã bổ sung, số phiếu mới sau khi tạo lại, lịch sử. */
const kho = {
  ver: 0,
  loiDau: null as Set<string> | null,     // khoá `${id}|${mã món}` món lỗi lý do 1 đến 4 lúc mở màn
  daBoSung: new Set<string>(),
  soMoi: new Map<string, string>(),
  ls: new Map<string, LsXdl[]>(),
  soTiep: 0,
  std: null as boolean | null,           // gói Standard hay Plus, Pro: đổi gói thì dữ liệu mẫu dựng lại (T1001)
  chuaXuat: null as Set<string> | null,  // posId đơn POS chưa bấm Tạo xuất kho BH (T1001)
}
const nguoiNghe = new Set<() => void>()
const phat = () => { kho.ver++; nguoiNghe.forEach(f => f()) }
const useVerXdl = () => useSyncExternalStore(f => { nguoiNghe.add(f); return () => { nguoiNghe.delete(f) } }, () => kho.ver)
const bayGio = () => { const d = new Date(); return `${dmy(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}` }
const khoa = (id: string, ma: string) => `${id}|${ma}`

export interface MonThieuXdl { ma: string; ten: string; dvt: string; cn: string[]; soPhieu: number; coCongThuc: boolean; loai: LyDoXdl['loai']; lyDo: string }

/** Hàng theo dõi tồn kho xuất thẳng theo số lượng bán, không cần công thức nên không cảnh báo thiếu */
const theoDoiTon = (ma: string) => theoDoiTonKho(ma)

/** Món chưa tạo xuất kho bán hàng (lý do 1 đến 4, cộng món vừa có công thức chờ xuất bổ sung), gộp theo mã món.
 *  Chỉ thành phẩm không theo dõi tồn kho. */
export function monThieuXdl(rows: PhieuXdl[]): MonThieuXdl[] {
  const mp = new Map<string, MonThieuXdl>()
  for (const p of rows) for (const m of p.dong) {
    if (theoDoiTon(m.ma)) continue
    if (!m.choBoSung && !(m.lyDo && m.lyDo.loai <= 4)) continue
    const o = mp.get(m.ma) ?? { ma: m.ma, ten: m.ten, dvt: m.dvt, cn: [], soPhieu: 0, coCongThuc: true, loai: m.lyDo?.loai ?? 1, lyDo: m.lyDo?.text ?? '' }
    if (!o.cn.includes(p.cn)) o.cn.push(p.cn)
    o.soPhieu++
    if (!m.choBoSung) { o.coCongThuc = false; o.loai = m.lyDo!.loai; o.lyDo = m.lyDo!.text }
    mp.set(m.ma, o)
  }
  return [...mp.values()].sort((a, b) => a.ma.localeCompare(b.ma))
}

/** Xuất bổ sung: chỉ món thiếu đã có công thức, ghi tiếp vào phiếu cũ. Trả số phiếu được bổ sung. */
export function xuatBoSungXdl(rows: PhieuXdl[], maMon: string[]): number {
  let n = 0
  for (const p of rows) {
    const them = p.dong.filter(m => m.choBoSung && maMon.includes(m.ma))
    if (!them.length) continue
    if (p.chuaTao) { if (p.btId) taoXdlBanTay(p.btId, 'Người dùng', p.ngay); n++; continue }   // chứng từ bán hàng lập tay chưa có phiếu: tạo phiếu
    them.forEach(m => kho.daBoSung.add(khoa(p.id, m.ma)))
    kho.ls.set(p.id, [...(kho.ls.get(p.id) ?? []), { t: bayGio(), nguoi: 'Người dùng', nd: `Xuất bổ sung món: ${them.map(m => m.ten).join(', ')}` }])
    n++
  }
  if (n) phat()
  return n
}

/** Lý do đơn POS chưa xuất kho bán hàng, hiện ở popup cảnh báo của danh sách Bán hàng POS (T1001) */
export function lyDoChuaXuatBh(p: PhieuXdl): string {
  const loi = p.dong.find(m => m.lyDo && m.lyDo.loai <= 4)
  return loi ? `${loi.ten}: ${loi.lyDo!.text}` : 'Chưa bấm Tạo xuất kho BH'
}

/** Xuất kho bán hàng các đơn POS đã chọn (T1001): đơn có ít nhất một món xuất được thì ghi nhận; đơn mọi món đều thiếu công thức, ĐVT hay mã hàng thì giữ chưa xuất kèm lý do.
 *  Đơn đã xuất kho thì tạo lại phiếu, giữ số phiếu cũ, đếm vào da (T1009).
 *  Standard xuất hàng theo dõi tồn kho, Plus và Pro xuất thêm món có công thức chế biến (QD154). */
export function xuatKhoBh(rows: PhieuXdl[], posIds: string[]): { ok: number; da: number; loi: { so: string; lyDo: string }[] } {
  const r = { ok: 0, da: 0, loi: [] as { so: string; lyDo: string }[] }
  for (const id of posIds) {
    const p = rows.find(x => x.posId === id && !x.btId)
    if (!p) continue
    if (!kho.chuaXuat?.has(id)) {
      kho.ls.set(p.id, [...(kho.ls.get(p.id) ?? []), { t: bayGio(), nguoi: 'Người dùng', nd: `Tạo lại xuất kho bán hàng từ danh sách Bán hàng POS, giữ số phiếu ${p.so}` }])
      r.da++
      continue
    }
    if (p.dong.length && p.dong.every(m => !m.coCongThuc)) { r.loi.push({ so: p.posSo, lyDo: lyDoChuaXuatBh(p) }); continue }
    kho.chuaXuat.delete(id)
    kho.ls.set(p.id, [...(kho.ls.get(p.id) ?? []), { t: bayGio(), nguoi: 'Người dùng', nd: 'Xuất kho bán hàng từ danh sách Bán hàng POS' }])
    r.ok++
  }
  if (r.ok || r.da) phat()
  return r
}

/** Phiếu Xuất kho bán hàng thành dòng cho danh sách, xem phiếu trên điện thoại (cùng nguồn với bản web) */
export const rowTuPhieuXdl = (p: PhieuXdl): Row => ({
  id: p.id, so: p.so, ngay: p.ngay, cn: p.cn, doiTuong: p.cn, dienGiai: p.ghiChu, tong: p.tong, tt: 'ghiso', _kho: p.cn, _nguoiTao: p.nguoiTao,
  _thamChieu: p.posSo, _thamChieuDi: `/app/ban-hang/3-1-1/${p.posId}`,
  ...(p.dsThu?.length ? { _thamChieuThem: p.dsThu.map(c => ({ so: c.so, to: `/app/tien/2-1-1/${c.id}` })) } : {}),   // phiếu thu của chứng từ bán hàng
  _mon: p.dong.filter(m => m.nvl.length).map(m => ({ ma: m.ma, ten: m.ten, sl: m.sl, maCt: m.maCt, ctId: m.ctId, nvl: m.nvl })),
  _loi: p.dong.filter(m => m.lyDo).map(m => ({ ma: m.ma, ten: m.ten, sl: m.sl, lyDo: m.lyDo!.text })),
  _dong: p.dong.flatMap(m => m.nvl).map(n => ({ ma: n.ma, ten: n.ten, dvt: n.dvt, sl: n.sl, gia: n.gia, tien: n.tien, ts: 0, thue: 0 })),
})

// Món đồ uống do quầy bar pha, gói Pro xuất NVL từ kho bar (T915)
const DO_UONG = /cà phê|cafe|trà|sinh tố|nước|bia|soda|sữa|latte|cacao|matcha|đá xay|cocktail|rượu/i

/** Kho xuất (T915): Standard, Plus một kho chính theo cửa hàng; Pro tách kho bar cho đồ uống, kho bếp cho món còn lại */
export function khoXuatXdl(tenMon: string, cn: string, goi: Session['goi']): string {
  const ch = CUA_HANG.find(c => c.ten === cn)
  if (goi !== 'PR') return `Kho ${ch?.ngan ?? cn}`
  const bar = DO_UONG.test(tenMon) ? ch?.kho.find(k => k.startsWith('Kho bar')) : undefined
  return bar ?? ch?.kho[0] ?? ''
}

export const tkKhoXdl = (ma: string): string => hangCua(ma)?.tkKho || tkKhoBan(ma)
/** Tk chi phí của lý do Xuất kho bán hàng: mặc định 632, sửa ở danh mục Lý do nghiệp vụ */
export const tkCpXdl = (s: Session): string => tkChiPhiCuaLy(LY_DO.find(x => x.ma === 'XK03')!.ten, s)

/** Bút toán phiếu Xuất kho bán hàng, gói Pro: mỗi dòng NVL một cặp Nợ Tk chi phí, Có Tk kho theo tiền vốn. Dùng chung cho tab Hạch toán và danh sách bút toán 10.1.1 */
export function butToanXdl(s: Session) {
  const no = tkCpXdl(s)
  // Tra danh mục mỗi mã một lần: 10.1.1 dựng hàng nghìn phiếu một lượt
  const nho = (f: (k: string) => string) => { const da = new Map<string, string>(); return (k: string) => da.get(k) ?? da.set(k, f(k)).get(k)! }
  const tkKho = nho(tkKhoXdl), congViec = nho(congViecCuaKho)
  return (p: PhieuXdl) => p.dong.flatMap(m => {
    const cv = m.nvl.length ? congViec(khoXuatXdl(m.ten, p.cn, s.goi)) : ''
    return m.nvl.filter(n => n.tien > 0).map(n => ({
      dg: `${m.maCt ? 'Giá vốn xuất bán theo định lượng' : 'Giá vốn hàng bán'} - ${n.ten}`,
      no, co: tkKho(n.ma), tien: n.tien, cv, tp: m.ma, vt: n.ma,
    }))
  })
}

/** Phiếu bị xoá và tạo lại: phiếu trong phạm vi có chứa một trong các món đã chọn */
export const phieuTaoLaiXdl = (rows: PhieuXdl[], maMon: string[], tatCa = false) => (tatCa ? rows : rows.filter(p => p.dong.some(m => maMon.includes(m.ma)))).filter(p => !p.chuaTao)

/** Tạo lại toàn bộ: xoá phiếu cũ, tạo phiếu mới cùng đơn POS, số phiếu cấp lại. Trả số phiếu tạo lại. */
export function taoLaiXdl(rows: PhieuXdl[], maMon: string[], tatCa = false): number {
  const ds = phieuTaoLaiXdl(rows, maMon, tatCa)
  for (const p of ds) {
    const so = `XBH${String(p.date.getFullYear()).slice(2)}${pad(p.date.getMonth() + 1)}-${pad(kho.soTiep++, 4)}`
    kho.soMoi.set(p.id, so)
    p.dong.filter(m => m.choBoSung).forEach(m => kho.daBoSung.add(khoa(p.id, m.ma)))
    kho.ls.set(p.id, [{ t: bayGio(), nguoi: 'Hệ thống', nd: `Tạo mới xuất kho bán hàng do tạo lại toàn bộ, thay phiếu ${p.so}` }])
  }
  if (ds.length) phat()
  return ds.length
}

/** Tính một món bán ra NVL theo công thức chế biến: dùng cho đơn POS và chứng từ bán hàng lập tay */
/** Hàng theo dõi tồn kho xuất thẳng theo số lượng bán, không qua công thức chế biến (T1001, QD154).
 *  Plus, Pro có cột Giá vốn: tháng chưa tính giá vốn thì ghi 0 kèm lý do, không lấy giá bán thay */
function monTon(m: { ma: string; ten: string; dvt: string; sl: number; gia: number; tien: number }, date: Date, std: boolean): DongMonXdl {
  const gia = giaVonBq(m.ma, date) ?? (std ? hangCua(m.ma)?.gia : 0) ?? 0
  const tien = Math.round(gia * m.sl)
  const nvl: DongNvlXdl = { ma: m.ma, ten: m.ten, dvt: m.dvt, dinhLuong: 1, sl: m.sl, gia, tien, lyDo: gia ? undefined : { loai: 5, text: 'Hàng chưa có giá vốn, tiền vốn tạm ghi 0' } }
  return { ma: m.ma, ten: m.ten, dvt: m.dvt, sl: m.sl, gia: m.gia, tien: m.tien, coCongThuc: true, tienVon: tien, nvl: [nvl] }
}

function monXdl(m: { ma: string; ten: string; dvt: string; sl: number; gia: number; tien: number }, date: Date, cn: string): DongMonXdl {
  const maFabi = MA_FABI[m.ma]
  const chung = { ma: m.ma, ten: m.ten, dvt: m.dvt, sl: m.sl, gia: m.gia, tien: m.tien, maFabi }
  const loi = (lyDo: LyDoXdl, ct?: { ma: string; id: string }): DongMonXdl => ({ ...chung, maCt: ct?.ma, ctId: ct?.id, lyDo, coCongThuc: false, tienVon: 0, nvl: [] })
  if (maFabi && !hangCua(maFabi)) return loi({ loai: 2, text: 'Món trên FABi chưa khớp mã hàng trong danh mục' })
  const dsCt = CONG_THUC_CB.filter(c => c.spMa === m.ma && c.nvl.length)
  if (!dsCt.length) return loi({ loai: 1, text: 'Chưa có công thức chế biến' })
  const ct = dsCt.find(c => c.tt === 'on' && docNgay(c.ngay) <= date && (!c.cuaHang.length || c.cuaHang.includes(cn)))
  if (!ct) {
    const c = dsCt[0]
    return loi({ loai: 4, text: c.tt !== 'on' ? `Công thức ${c.ma} đang ngừng áp dụng`
      : docNgay(c.ngay) > date ? `Công thức ${c.ma} áp dụng từ ${c.ngay}` : `Công thức ${c.ma} không áp dụng cho cửa hàng này` }, c)
  }
  if (ct.dvt && ct.dvt !== m.dvt) return loi({ loai: 3, text: `Công thức chỉ có ĐVT ${ct.dvt}, chưa có ${m.dvt}` }, ct)

  const nvl: DongNvlXdl[] = ct.nvl.map(n => {
    const h = hangCua(n.ma)
    const sl = tron3(n.sl * m.sl)
    const gia = giaVonBq(n.ma, date) ?? h?.gia ?? 0
    return {
      ma: n.ma,
      ten: h?.ten ?? n.ma,
      dvt: n.dvt || h?.dvt || '',
      dinhLuong: n.sl,
      sl,
      gia,
      tien: Math.round(gia * sl),
      lyDo: gia ? undefined : { loai: 5, text: 'NVL chưa có giá vốn, tiền vốn tạm ghi 0' },
    }
  })
  return { ...chung, maCt: ct.ma, ctId: ct.id, coCongThuc: true, tienVon: nvl.reduce((sum, item) => sum + item.tien, 0), nvl }
}

/** Sinh danh sách phiếu Xuất kho bán hàng từ Bán hàng POS */
export function useDsPhieuXdl(): PhieuXdl[] {
  const verGiaVon = useGiaVonBq()   // tự động vẽ lại khi vừa tính giá vốn xong (5.1.7)
  const verXdl = useVerXdl()        // vẽ lại khi bổ sung hoặc tạo lại (T935)
  const verBan = useBanPhieu()      // vẽ lại khi chứng từ bán hàng lập tay lưu, sửa, xoá
  const goi = useSession().s.goi
  const plus = ['PL', 'PR'].includes(goi)
  const std = goi === 'S'   // Pro dùng chung màn Bán hàng lập tay của Plus (T953)

  return useMemo(() => {
    const posList = DAILY.filter(x => x.date.getMonth() >= 8).slice().reverse().flatMap(x => theoDon(x).reverse())

    const goc = posList.map((p, idx): PhieuXdl => {
      const posId = String(idx)
      const posSo = soXb(p.seed)   // tham chiếu ghi số chứng từ XB của phiếu bán (T897)
      const yy = String(p.date.getFullYear()).slice(2)
      const mm = pad(p.date.getMonth() + 1)
      const so = `XBH${yy}${mm}-${pad(idx + 1, 4)}`

      const cn = cnTen(p.cn)
      const dong: DongMonXdl[] = std
        ? dongCuaPhieu(p).filter(m => theoDoiTon(m.ma)).map(m => monTon(m, p.date, std))   // Standard: hàng theo dõi tồn kho (T1001)
        : dongCuaPhieu(p).filter(m => posXuatKho(m.ma)).map(m => theoDoiTon(m.ma) ? monTon(m, p.date, std) : monXdl(m, p.date, cn))   // Plus, Pro: thêm thành phẩm có công thức (QD154)

      const tong = dong.reduce((sum, m) => sum + m.tienVon, 0)

      return {
        id: posId,
        so,
        ngay: dmy(p.date),
        date: p.date,
        thang: p.date.getMonth() + 1,
        cn,
        ghiChu: dong.every(m => theoDoiTon(m.ma)) ? 'Xuất kho hàng bán thẳng' : 'Xuất kho theo định lượng món bán',
        posSo,
        posId,
        maHd: soFabi(`fabi-${p.seed}`),   // cùng mã hoá đơn với phiếu Bán hàng POS (QD114)
        soDon: donPosCua(p).soDon,
        kenh: p.kenh,
        ngayTao: `${dmy(p.date)} 23:30`,
        nguoiTao: 'Hệ thống',
        nguon: 'Bán hàng POS',
        tong,
        dong,
        lichSu: [],
      }
    })

    // Chụp danh sách món lỗi lúc đầu, rồi áp trạng thái bổ sung, tạo lại
    if (kho.std !== std) { kho.std = std; kho.loiDau = null; kho.chuaXuat = null; kho.daBoSung.clear() }
    if (!kho.chuaXuat) kho.chuaXuat = new Set(goc.filter((p, i) => i >= 3 && p.dong.length).slice(0, 5).map(p => p.id))   // mẫu: 5 đơn gần nhất chưa bấm Xuất kho BH
    const chuaXuat = kho.chuaXuat
    if (!kho.loiDau) {
      kho.loiDau = new Set(goc.flatMap(p => p.dong.filter(m => m.lyDo && m.lyDo.loai <= 4).map(m => khoa(p.id, m.ma))))
      kho.soTiep = goc.length + 1
    }
    const loiDau = kho.loiDau
    const pos = goc.map(p => {
      const dong = p.dong.map(m => {
        const k = khoa(p.id, m.ma)
        if (!loiDau.has(k) || kho.daBoSung.has(k) || !m.coCongThuc) return m
        return { ...m, coCongThuc: false, tienVon: 0, nvl: [], choBoSung: true, lyDo: { loai: 1 as const, text: 'Đã có công thức, chờ xuất bổ sung' } }
      })
      const cho = chuaXuat.has(p.id)
      return {
        ...p, dong, chuaTao: cho || undefined,   // đơn chưa xuất kho BH: chưa có phiếu, không hiện ở danh sách Xuất kho bán hàng
        so: cho ? '' : kho.soMoi.get(p.id) ?? p.so,
        tong: dong.reduce((sum, m) => sum + m.tienVon, 0),
        lichSu: [{ t: p.ngayTao, nguoi: p.nguoiTao, nd: `Tạo mới phiếu xuất kho bán hàng từ ${p.posSo}` }, ...(kho.ls.get(p.id) ?? [])],
      }
    })
    if (!plus) return pos.filter(p => p.dong.length)   // phiếu bán không có hàng cần xuất kho thì không sinh xuất kho bán hàng

    // Chứng từ bán hàng lập tay: có số phiếu (_xdlSo) là đã xuất định lượng, chưa có thì chỉ tính vào món thiếu
    const tay = apKhoPhieu(MAN_BAN, mauTay()).filter(canXdlBanTay).map((r): PhieuXdl => {
      const ngay = String(r.ngay).split(' ')[0], date = docNgay(ngay), cn = cnTen(String(r.cn))
      const co = Boolean(r._xdlSo)
      const dong = ((r._dong as Dong[] | undefined) ?? []).filter(d => d.ma && xuatTheoDinhLuong(d.ma)).map(d => {
        const m = monXdl(d, date, cn)
        return co || !m.coCongThuc ? m : { ...m, coCongThuc: false, tienVon: 0, nvl: [], choBoSung: true, lyDo: { loai: 1 as const, text: 'Chưa tạo xuất kho bán hàng' } }
      })
      return {
        id: `bt-${r.id}`, so: String(r._xdlSo ?? ''), ngay, date, thang: date.getMonth() + 1, cn, ghiChu: 'Xuất kho theo định lượng món bán',
        posSo: String(r.so), posId: String(r.id), maHd: '', soDon: '', kenh: String(r.kenh ?? ''),
        ngayTao: String(r._xdlNgay ?? r._ngayTao ?? ngay), nguoiTao: String(r._xdlNguoi ?? 'Người dùng'), nguon: 'Xuất bán hàng',
        tong: dong.reduce((sum, m) => sum + m.tienVon, 0), dong, btId: String(r.id), chuaTao: !co, dsThu: [ctTtCon(r), ...dsTtCon(r)].flatMap(c => (c ? [{ id: c.id, so: c.so }] : [])),
        lichSu: [{ t: String(r._xdlNgay ?? r._ngayTao ?? ngay), nguoi: String(r._xdlNguoi ?? 'Người dùng'), nd: `Tạo mới phiếu xuất kho bán hàng từ ${r.so}` }],
      }
    })
    return [...tay, ...pos].filter(p => p.dong.length)
  }, [verGiaVon, verXdl, verBan, plus, std])
}
