// Màn Số dư ban đầu (10.1.3, T141): lưới thẻ theo loại số dư, bảng số dư chi tiết có dòng tổng.
// Loại số dư theo gói và chế độ: gói Free chỉ số dư tiền (mở ở Thu chi); TT58, TT152 khai tiền, công nợ, tồn kho, không có tài khoản;
// TT133, TT99 thêm số dư tài khoản và cột Số hiệu TK, Dư Nợ, Dư Có.
import { useMemo, useState, type ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CSSProperties, ReactNode } from 'react'
import type { Col, Row, ScreenProps } from '../types'
import { kieuGhiSo } from '../../app/plan'
import { ngaySoDuBanDau, useSession, type CnThem, type Session } from '../../app/session'
import { Icon } from '../../ui/Icon'
import { DaiCanhBao } from '../../ui/DaiCanhBao'
import { chiTietTheoTk } from '../danh-muc/he-thong-tk'
import { Table } from '../../ui/Table'
import { fold, k, money } from '../../ui/format'
import { BoLoc, NutTuyChinhCot, useCauHinhLoc, useCotDs, useLocNhap, type OLocDef } from '../../ui/LocNangCao'
import { NutExcel } from '../../ui/CongCuDs'
import { IconFigmaSearch } from '../../ui/IconFigma'
import { Select } from '../../ui/Dropdown'
import { ThongBao } from '../../ui/ThongBao'
import { CONG_VIEC, CUA_HANG, DON_VI, HANG, KHACH, KHO, NCC, NVL } from '../../data/mock'
import { TonKhoBanDau } from '../kho/TonKhoBanDau'
import { dsTonDau, useTonDau } from '../kho/ton-dau'
import { TEN_TK, soCai } from './so-cai'
const COT_CO_DINH = new Set(['tk', 'ma'])

export type TabKey = 'tk' | 'tien' | 'kh' | 'ncc' | 'kho'

function tach(tong: number, tyLe: number[]) {
  let con = tong
  return tyLe.map((tl, i) => {
    if (i === tyLe.length - 1) return con
    const v = k(tong * tl)
    con -= v
    return v
  })
}

/** Quỹ tiền theo danh mục quỹ tiền 1.12 */
export const QUY: Row[] = [
  ...CUA_HANG.map((c, i) => ({ ma: `TM0${i + 1}`, ct: `Quỹ tiền mặt ${c.ngan}`, kieu: 'Tiền mặt', cn: c.ten, tk: '1111' })),
  { ma: 'NH01', ct: 'Vietcombank, chi nhánh Sài Gòn', kieu: 'Ngân hàng', cn: 'Tất cả', tk: '1121' },
  { ma: 'NH02', ct: 'Techcombank, nhận tiền QR', kieu: 'Ngân hàng', cn: 'Tất cả', tk: '1121' },
]

let soDuMau: Record<string, number> | null = null
/** Số dư ban đầu một quỹ: số đã lưu (Danh mục Quỹ tiền gói Free, màn Số dư ban đầu), không có thì số dư mẫu của đơn vị mẫu, đơn vị mới là 0 (T245) */
export function soDuQuyBanDau(s: Pick<Session, 'donVi' | 'soDuQuy'>, ma: string): number {
  const luu = s.soDuQuy?.[s.donVi]?.[ma]
  if (luu) return luu.no - luu.co
  if (!DON_VI.some(d => d.id === s.donVi)) return 0
  const mau = soDuMau ??= Object.fromEntries(soDuRows().filter(r => r.loai === 'tien').map(r => [r.ma, Number(r.du) || 0]))
  return mau[ma] ?? 0
}
/** Ghi số dư ban đầu một quỹ vào phiên, cùng chỗ với màn Số dư ban đầu (T245); chia: phần của từng cửa hàng và các cửa hàng sửa tay (T750) */
export const datSoDuQuy = (s: Pick<Session, 'donVi' | 'soDuQuy'>, ma: string, du: number, chia?: { cn: Record<string, number>; sua: string[] } | null): Pick<Session, 'soDuQuy'> =>
  ({ soDuQuy: { ...s.soDuQuy, [s.donVi]: { ...s.soDuQuy?.[s.donVi], [ma]: { no: Math.max(0, du), co: Math.max(0, -du), ...(chia ?? {}) } } } })
/** Đối tượng chọn được ở dòng thêm mới theo loại số dư; khoá trùng là ma (tài khoản là tk) */
/** Quỹ tiền mặt của cửa hàng lên sổ thêm từ FABi (T142) */
export const quyCua = (c: CnThem): Row => ({ ma: `TM-${c.id.toUpperCase()}`, ct: `Quỹ tiền mặt ${c.ten.replace(/^Phố Mây /, '')}`, kieu: 'Tiền mặt', cn: c.ten, tk: '1111' })

export function luaChon(tab: TabKey, quyThem: Row[] = []): Row[] {
  if (tab === 'tien') return [...QUY, ...quyThem]
  if (tab === 'kh') return KHACH.filter(x => x.ma !== 'KL').map(x => ({ ma: x.ma, ct: x.ten, tk: '131', ten: TEN_TK['131'] }))
  if (tab === 'ncc') return NCC.map(x => ({ ma: x.ma, ct: x.ten, tk: '331', ten: TEN_TK['331'] }))
  if (tab === 'kho') return NVL.map(x => ({ ma: x.ma, ct: x.ten, dvt: x.dvt, kho: 'Kho tổng', tk: '152', ten: TEN_TK['152'], sl: 0 }))
  // tài khoản loại 5 đến 9 (doanh thu, chi phí, xác định kết quả) không có số dư cuối kỳ nên không khai số dư ban đầu
  return Object.keys(TEN_TK).filter(tk => !/^[5-9]/.test(tk)).map(tk => ({ ma: tk, tk, ten: TEN_TK[tk] }))
}
const khoa = (r: Row) => r.loai === 'tk' ? r.tk : r.ma

/** Dòng số dư mẫu lấy từ số dư đầu kỳ sổ cái: tài khoản, tiền theo quỹ (danh mục quỹ tiền 1.12), công nợ, tồn kho */
export function soDuRows(): Row[] {
  const m = soCai(8).mo
  const du = (tk: string, ct: string, v: number, them: Row = {}) => ({ tk, ten: TEN_TK[tk], ct, no: Math.max(0, v), co: Math.max(0, -v), du: v, ...them })
  const tkRows = Object.keys(m).map(tk => ({ loai: 'tk', ...du(tk, '', m[tk]) }))
  const tm = tach(m['1111'] ?? 0, CUA_HANG.map((_, i, a) => i === a.length - 1 ? 1 : 1 / a.length))
  const nh = tach(m['1121'] ?? 0, [0.7, 0.3])
  const soTien = [...tm, ...nh]
  const tien = QUY.map((q, i) => ({ loai: 'tien', ...du(q.tk, q.ct, soTien[i], q) }))
  const khach3 = KHACH.filter(x => x.ma !== 'KL').slice(0, 3)
  const kh = tach(m['131'] ?? 0, [0.45, 0.35, 0.2]).map((v, i) => ({ loai: 'kh', ...du('131', khach3[i].ten, v, { ma: khach3[i].ma }) }))
  const ncc3 = NCC.slice(0, 3)
  const ncc = tach(m['331'] ?? 0, [0.5, 0.3, 0.2]).map((v, i) => ({ loai: 'ncc', ...du('331', ncc3[i].ten, v, { ma: ncc3[i].ma }) }))
  const nvl4 = NVL.slice(0, 4)
  const kho = tach(m['152'] ?? 0, [0.45, 0.25, 0.15, 0.15]).map((v, i) => ({
    loai: 'kho', ...du('152', nvl4[i].ten, v, { ma: nvl4[i].ma, kho: 'Kho tổng', dvt: nvl4[i].dvt, sl: Math.round(v / nvl4[i].gia) }),
  }))
  return [...tkRows, ...tien, ...kh, ...ncc, ...kho]
}

export const THES: { k: TabKey; ten: string; icon: string }[] = [
  { k: 'tk', ten: 'Số dư tài khoản', icon: 'book' },
  { k: 'tien', ten: 'Số dư tiền', icon: 'wallet' },
  { k: 'kh', ten: 'Công nợ khách hàng', icon: 'users' },
  { k: 'ncc', ten: 'Công nợ nhà cung cấp', icon: 'truck' },
  { k: 'kho', ten: 'Tồn kho ban đầu', icon: 'box' },
]

/** Loại số dư khai được: gói Free chỉ tiền; chế độ Nợ/Có thêm số dư tài khoản */
export function loaiTheo(goi: string, noCo: boolean): TabKey[] {
  if (goi === 'S') return ['tien']
  return noCo ? ['tk', 'tien', 'kh', 'ncc', 'kho'] : ['tien', 'kh', 'ncc', 'kho']
}

// ── Đối chiếu số dư tài khoản với số dư chi tiết (quỹ tiền, công nợ, tồn kho, công việc/thành phẩm) ──
interface Tong { no: number; co: number }
const TONG0: Tong = { no: 0, co: 0 }
/** Tài khoản đang theo dõi chi tiết (đối tượng, công việc, thành phẩm, vật tư hàng hoá) trong danh mục tài khoản */
const coChiTiet = (tk: string) => { const c = chiTietTheoTk(tk); return c.dt || c.cv || c.tp || c.vt }
/** Tài khoản có số dư chi tiết để đối chiếu: tiền mặt, tiền gửi và các tài khoản theo dõi chi tiết */
const coDoiChieu = (tk: string) => /^(111|112)/.test(tk) || coChiTiet(tk)
const laCongNo = (tk: string) => /^(131|331)/.test(tk)   // có thể dư cả Nợ lẫn Có: so Nợ với Nợ, Có với Có
const NHOM_TK: [string, string][] = [['111', 'quỹ tiền mặt'], ['112', 'quỹ ngân hàng'], ['131', 'công nợ khách hàng'], ['331', 'công nợ nhà cung cấp'],
  ['152', 'tồn kho'], ['153', 'tồn kho'], ['154', 'công việc, thành phẩm'], ['155', 'tồn kho'], ['156', 'tồn kho']]
const nhanCo = (tk: string) => tk.startsWith('131') ? 'khách đặt cọc' : 'ứng trước nhà cung cấp'
/** Lệch giữa số dư tài khoản (so) và tổng chi tiết (ct): chuỗi mô tả, null khi khớp */
function moTaLech(tk: string, so: Tong, ct: Tong): string | null {
  if (laCongNo(tk)) {
    const p: string[] = []
    if (so.no !== ct.no) p.push(`Dư Nợ ${money(so.no)} ≠ tổng nợ chi tiết ${money(ct.no)}`)
    if (so.co !== ct.co) p.push(`Dư Có ${money(so.co)} ≠ ${nhanCo(tk)} ${money(ct.co)}`)
    return p.length ? p.join('; ') : null
  }
  const a = so.no - so.co, b = ct.no - ct.co
  return a === b ? null : `Số dư ${money(a)} ≠ tổng chi tiết ${money(b)}`
}
/** Thành phẩm để khai số dư 154: hàng hoá loại thành phẩm và bán thành phẩm */
const THANH_PHAM = [...HANG.map(h => ({ ma: h.ma, ten: h.ten })), ...NVL.filter(x => x.nhom === 'Bán thành phẩm').map(x => ({ ma: x.ma, ten: x.ten }))]

export function SoDuBanDau({ sc, mod }: ScreenProps) {
  const { s, set, toast } = useSession()   // toast báo đã xoá dòng, đã lưu
  const noCo = kieuGhiSo(s.cheDo) === 'noco'
  // Số dư khai trực tiếp trên bảng: Thêm mới chèn dòng trống chọn đối tượng, ô số tiền gõ thẳng, xoá dòng có hỏi lại (T141)
  const [q0] = useSearchParams()
  const cnThem = s.cnThem?.[s.donVi] ?? []
  const quyThem = cnThem.map(quyCua)
  // Mở từ Thêm cửa hàng từ FABi (?cnMoi=id,id): chèn sẵn dòng quỹ tiền mặt của cửa hàng mới để gõ số dư (T142)
  const cnMoi = (q0.get('cnMoi') ?? '').split(',').filter(Boolean)
  // Tab tiền hiện đủ mọi quỹ của đơn vị, quỹ nào có số dư thì gõ rồi Lưu (T160): đơn vị mẫu có quỹ mẫu kèm số dư mẫu;
  // đơn vị mới (dùng thử, thêm đơn vị) có quỹ tiền mặt của cửa hàng đã lên sổ và các tài khoản ngân hàng, số dư 0
  const coSan = DON_VI.some(d => d.id === s.donVi)
  const [all, setAll] = useState<Row[]>(() => {
    const ds = soDuRows()
    const mau = coSan ? ds.filter(r => r.loai === 'tien') : []
    const quy: Row[] = [...cnThem.filter(c => !mau.some(r => r.ma === quyCua(c).ma)).map(c => ({ loai: 'tien', ...quyCua(c), ten: TEN_TK['1111'], no: 0, co: 0, du: 0 })),
      ...(coSan ? [] : QUY.filter(q => q.kieu === 'Ngân hàng').map(q => ({ loai: 'tien', ...q, ten: TEN_TK[q.tk], no: 0, co: 0, du: 0 })))]
    const luu = s.soDuQuy?.[s.donVi] ?? {}
    const tien = [...mau, ...quy].map(r => luu[r.ma] ? { ...r, ...luu[r.ma], du: luu[r.ma].no - luu[r.ma].co } : r)
    return [...ds.filter(r => r.loai !== 'tien'), ...tien].map((r, i) => ({ ...r, id: i + 1 }))
  })
  const luuSoDu = () => {
    const quy = Object.fromEntries(all.filter(r => r.loai === 'tien').map(r => [r.ma, { no: Number(r.no) || 0, co: Number(r.co) || 0 }]))
    set({ soDuQuy: { ...s.soDuQuy, [s.donVi]: quy } })
    toast('Đã lưu số dư ban đầu')
    if (noCo && (tab === 'kh' || tab === 'ncc')) hoiCapNhatTk()
  }
  // Công nợ có thể gồm nhiều tài khoản (131, 1388, 331...): tổng hợp theo tài khoản rồi hỏi có cập nhật sang bảng Số dư tài khoản không
  const [capNhat, setCapNhat] = useState<{ tk: string; no: number; co: number; hienNo: number; hienCo: number }[] | null>(null)
  const hoiCapNhatTk = () => {
    const goc = tab === 'kh' ? '131' : '331'
    const nhom = new Map<string, Tong>()
    for (const r of all) if (r.loai === tab && r.tk) { const x = nhom.get(String(r.tk)) ?? { no: 0, co: 0 }; x.no += Number(r.no) || 0; x.co += Number(r.co) || 0; nhom.set(String(r.tk), x) }
    for (const r of all) if (r.loai === 'tk' && String(r.tk).startsWith(goc) && !nhom.has(String(r.tk))) nhom.set(String(r.tk), { no: 0, co: 0 })   // tài khoản còn số dư nhưng hết chi tiết
    const ds = [...nhom.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tk, v]) => {
      const dong = all.find(r => r.loai === 'tk' && r.tk === tk)
      return { tk, no: v.no, co: v.co, hienNo: Number(dong?.no) || 0, hienCo: Number(dong?.co) || 0 }
    }).filter(x => x.no !== x.hienNo || x.co !== x.hienCo)
    if (ds.length) setCapNhat(ds)
  }
  const capNhatTk = () => {
    if (!capNhat) return
    setAll(d => {
      let id = Math.max(0, ...d.map(r => r.id))
      let kq = [...d]
      for (const x of capNhat) {
        const p = { no: x.no, co: x.co, du: x.no - x.co }
        kq = kq.some(r => r.loai === 'tk' && r.tk === x.tk)
          ? kq.map(r => r.loai === 'tk' && r.tk === x.tk ? { ...r, ...p } : r)
          : [...kq, { id: ++id, loai: 'tk', tk: x.tk, ten: TEN_TK[x.tk] ?? '', ...p }]
      }
      return kq
    })
    toast('Đã cập nhật số dư công nợ sang số dư tài khoản')
    setCapNhat(null)
  }
  const suaDong = (id: number, p: Row) => setAll(ds => ds.map(r => r.id === id ? { ...r, ...p } : r))
  const soTien = (v: string) => Number(v.replace(/[^\d-]/g, '')) || 0
  const datSo = (r: Row, k: 'du' | 'no' | 'co', v: number) => {
    if (k === 'du') return suaDong(r.id, { du: v, no: Math.max(0, v), co: Math.max(0, -v) })
    const no = k === 'no' ? v : Number(r.no) || 0, co = k === 'co' ? v : Number(r.co) || 0
    suaDong(r.id, { no, co, du: no - co })
  }
  const loai = loaiTheo(s.goi, noCo)
  const [chon, setTab] = useState<TabKey>(cnMoi.length ? 'tien' : loai[0])
  const tab = loai.includes(chon) ? chon : loai[0]
  const ngaySoDu = ngaySoDuBanDau(s)   // năm đầu: ngày bắt đầu làm việc; các năm sau: ngày bắt đầu năm tài chính
  const loc0 = useLocNhap(() => ({ tim: '', chieu: '', kieu: '', cn: '', tk: '', kho: '' }))   // giá trị lọc chỉ áp khi bấm Lọc
  const { nhap: nhapLoc, ap: apDung, dat } = loc0
  const q = apDung.tim
  const themDong = () => {
    const id = Math.max(0, ...all.map(r => r.id)) + 1
    setAll(ds => [...ds, { id, loai: tab, moi: true, ngay: ngaySoDu, no: 0, co: 0, du: 0 }])
    loc0.xoaHet()
  }

  const theData = useMemo(() => THES.filter(t => loai.includes(t.k)).map(t => {
    const ds = all.filter(r => r.loai === t.k)
    const no = ds.reduce((a, r) => a + (Number(r.no) || 0), 0)
    const co = ds.reduce((a, r) => a + (Number(r.co) || 0), 0)
    return { ...t, rows: ds, phu: noCo ? `${ds.length} dòng · dư Nợ ${money(no)} đ, dư Có ${money(co)} đ` : `${ds.length} dòng · ${money(no - co)} đ` }
  }), [all, loai.join(), noCo])   // eslint-disable-line react-hooks/exhaustive-deps

  const curThe = theData.find(t => t.k === tab) ?? theData[0]
  const cardRows = curThe.rows
  const rows = useMemo(() => {
    const du = (r: Row) => Number(r.du ?? (Number(r.no) || 0) - (Number(r.co) || 0))
    const ds = cardRows.filter(r => (r.ngay ?? ngaySoDu) === ngaySoDu   // chỉ hiện số dư của ngày số dư đang xem
      && (!q || fold(Object.values(r).join(' ')).includes(fold(q)))
      && (!apDung.chieu || (apDung.chieu === 'no' ? du(r) > 0 : du(r) < 0))
      && (!apDung.kieu || r.kieu === apDung.kieu) && (!apDung.cn || r.cn === apDung.cn) && (!apDung.tk || r.tk === apDung.tk) && (!apDung.kho || r.kho === apDung.kho))
    // Số dư tài khoản xếp theo mã tài khoản; dòng vừa thêm (chưa chọn tài khoản) nằm cuối
    return tab === 'tk' ? [...ds].sort((a, b) => (a.moi && !a.tk ? 1 : 0) - (b.moi && !b.tk ? 1 : 0) || String(a.tk ?? '').localeCompare(String(b.tk ?? ''))) : ds
  }, [cardRows, tab, q, apDung.chieu, apDung.kieu, apDung.cn, apDung.tk, apDung.kho, ngaySoDu])

  // Đối chiếu từng tài khoản và từng nhóm tài khoản tổng hợp với số dư chi tiết ở các tab còn lại
  const phienBanTonDau = useTonDau()
  const tonKho = useMemo(() => KHO.flatMap(kho => dsTonDau(kho).filter(d => d.co && d.tien != null).map(d => ({
    tk: String((NVL.find(x => x.ma === d.ma) as { tkKho?: string } | undefined)?.tkKho || (HANG.find(x => x.ma === d.ma) as { tkKho?: string } | undefined)?.tkKho || '152'),
    kho, ma: d.ma, ten: d.ten, dvt: d.dvt, sl: d.sl, tien: d.tien ?? 0,
  }))), [phienBanTonDau])
  const doiChieu = useMemo(() => {
    const ct: Record<string, Tong> = {}
    for (const r of tonKho) { const x = ct[r.tk] ??= { no: 0, co: 0 }; x.no += r.tien }
    for (const r of all) if (r.loai !== 'tk' && r.loai !== 'kho' && r.tk) { const x = ct[String(r.tk)] ??= { no: 0, co: 0 }; x.no += Number(r.no) || 0; x.co += Number(r.co) || 0 }
    const tkRows = all.filter(r => r.loai === 'tk' && r.tk)
    const tong = (ds: Tong[]) => ds.reduce((a, x) => ({ no: a.no + x.no, co: a.co + x.co }), { ...TONG0 })
    const dong: Record<string, string> = {}
    for (const r of tkRows) {
      const tk = String(r.tk)
      if (!coDoiChieu(tk)) continue
      const m = moTaLech(tk, { no: Number(r.no) || 0, co: Number(r.co) || 0 }, ct[tk] ?? TONG0)
      if (m) dong[tk] = m
    }
    const nhom: string[] = []
    for (const [p, ten] of NHOM_TK) {
      const rs = tkRows.filter(r => String(r.tk).startsWith(p))
      if (rs.length === 1 && String(rs[0].tk) === p) continue   // chỉ có chính tài khoản đó: đã đối chiếu ở dòng
      const so = tong(rs.map(r => ({ no: Number(r.no) || 0, co: Number(r.co) || 0 })))
      const chiTiet = tong(Object.entries(ct).filter(([tk]) => tk.startsWith(p)).map(([, v]) => v))
      const m = moTaLech(p, so, chiTiet)
      if (m) nhom.push(`TK ${p} (tổng hợp) so với ${ten}: ${m}`)
    }
    return { dong, nhom }
  }, [all, tonKho])
  const soLech = Object.keys(doiChieu.dong).length + doiChieu.nhom.length
  const [moCt, setMoCt] = useState<string | null>(null)   // tài khoản đang xem chi tiết

  const cols = useMemo((): Col[] => {
    const oSo = (k: 'du' | 'no' | 'co') => (r: Row) => r.id == null ? money(Number(r[k]) || 0) : (
      <input className="inp sdb-so" inputMode="numeric" value={Number(r[k]) ? money(Number(r[k])) : ''} placeholder="0"
        onChange={(e: ChangeEvent<HTMLInputElement>) => datSo(r, k, soTien(e.target.value))} />
    )
    const tien = (t: string): Col[] => noCo
      ? [{ k: 'no', t: 'Dư Nợ', num: true, w: 150, r: oSo('no') }, { k: 'co', t: 'Dư Có', num: true, w: 150, r: oSo('co') }]
      : [{ k: 'du', t, num: true, w: 170, r: oSo('du') }]
    const tk: Col[] = noCo ? [{ k: 'tk', t: 'Số hiệu TK', cls: 'code' }] : []
    // Dòng mới chưa chọn đối tượng: ô tên là ô chọn, chỉ liệt kê đối tượng chưa có số dư
    const oTen = (k: string): Col['r'] => r => {
      if (!r.moi || khoa(r)) return r[k]
      const daCo = new Set(all.filter(x => x.loai === tab && khoa(x)).map(khoa))
      const con = luaChon(tab, quyThem).filter(x => !daCo.has(x.ma))
      return con.length
        ? <Select className="inp sdb-chon" value="" onChange={e => { const x = con.find(o => o.ma === e.target.value); if (x) suaDong(r.id, x) }}>
            <option value="">Chọn {tab === 'tien' ? 'quỹ' : tab === 'tk' ? 'tài khoản' : tab === 'kho' ? 'hàng' : 'đối tượng'}</option>
            {con.map(o => <option key={o.ma} value={o.ma}>{tab === 'tk' ? `${o.tk} · ${o.ten}` : `${o.ma} · ${o.ct}`}</option>)}
          </Select>
        : <span className="muted">Đã khai hết, thêm mới ở danh mục</span>
    }
    const xoa: Col = { k: 'xoa', t: '', w: 44, c: true, r: r => r.id == null ? null : (
      <button type="button" className="btn ghost sm sdb-xoa" title="Xoá dòng" onClick={() => { setAll(ds => ds.filter(x => x.id !== r.id)); toast('Đã xoá dòng số dư') }}><Icon n="trash" className="ic sm" /></button>
    ) }
    const oSl: Col['r'] = r => r.id == null ? r.sl : (
      <input className="inp sdb-so" inputMode="numeric" value={Number(r.sl) ? money(Number(r.sl)) : ''} placeholder="0" onChange={(e: ChangeEvent<HTMLInputElement>) => suaDong(r.id, { sl: soTien(e.target.value) })} />
    )
    const canhBao = (r: Row): ReactNode => {
      const m = r.id == null ? undefined : doiChieu.dong[String(r.tk)]
      return m ? <div className="sdb-lech" style={{ color: 'var(--red)', fontSize: 12, marginTop: 2 }}>⚠ Không khớp chi tiết: {m}</div> : null
    }
    const oTenTk: Col['r'] = r => <>{(oTen('ten') as (x: Row) => ReactNode)(r)}{canhBao(r)}</>
    const chiTiet: Col = { k: 'chiTiet', t: 'Chi tiết', w: 96, c: true, r: r => r.id == null || !r.tk || !(coChiTiet(String(r.tk)) || /^(111|112)/.test(String(r.tk))) ? null : (
      <button type="button" className="btn ghost sm" onClick={() => setMoCt(String(r.tk))}>Chi tiết</button>
    ) }
    if (tab === 'tk') return [{ k: 'tk', t: 'Số hiệu TK', cls: 'code' }, { k: 'ten', t: 'Tên tài khoản', r: oTenTk }, ...tien(''), chiTiet, xoa]

    if (tab === 'tien') return [{ k: 'ma', t: 'Mã quỹ', cls: 'code' }, { k: 'ct', t: 'Tên quỹ', r: oTen('ct') }, { k: 'kieu', t: 'Loại' }, { k: 'cn', t: 'Cửa hàng', cls: 'dim' }, ...tk, ...tien('Số dư')]   // đủ mọi quỹ, không xoá dòng (T160)
    if (tab === 'kho') return [{ k: 'kho', t: 'Kho' }, { k: 'ma', t: 'Mã hàng', cls: 'code' }, { k: 'ct', t: 'Tên hàng', r: oTen('ct') }, { k: 'dvt', t: 'ĐVT' }, { k: 'sl', t: 'Số lượng', num: true, w: 110, r: oSl }, ...tk, ...tien('Giá trị tồn'), xoa]
    return [{ k: 'ma', t: 'Mã', cls: 'code' }, { k: 'ct', t: tab === 'kh' ? 'Khách hàng' : 'Nhà cung cấp', r: oTen('ct') }, ...tk, ...tien(tab === 'kh' ? 'Còn phải thu' : 'Còn phải trả'), xoa]
  }, [tab, noCo, all, doiChieu])   // eslint-disable-line react-hooks/exhaustive-deps

  const cot = useCotDs('/tong-hop/10-1-3', cols, COT_CO_DINH)
  // Bộ lọc nâng cao theo từng tab: mỗi loại số dư có các ô tìm riêng (loại quỹ, cửa hàng, tài khoản, kho...)
  const oChon = (k: 'kieu' | 'cn' | 'tk' | 'kho', ten: string): OLocDef => ({
    k, ten, coGiaTri: Boolean(nhapLoc[k]),
    o: (
      <Select className="ds-o-sel" value={nhapLoc[k]} aria-label={ten} onChange={e => dat(k, e.target.value)}>
        <option value="">Tất cả</option>
        {[...new Set(cardRows.map(r => String(r[k] ?? '')).filter(Boolean))].sort().map(v => <option key={v} value={v}>{k === 'tk' && TEN_TK[v] ? `${v} · ${TEN_TK[v]}` : v}</option>)}
      </Select>
    ),
  })
  const oLoc: OLocDef[] = [
    { k: 'ngay', ten: 'Ngày số dư', o: <input className="ds-o-inp" value={ngaySoDu} readOnly aria-label="Ngày số dư" title="Ngày bắt đầu làm việc (năm đầu) hoặc ngày bắt đầu năm tài chính" style={{ width: 110, cursor: 'default' }} /> },
    { k: 'tim', ten: 'Tìm kiếm', coGiaTri: Boolean(nhapLoc.tim.trim()), o: <input className="ds-o-inp" value={nhapLoc.tim} placeholder="Tìm theo mã, tên" aria-label="Tìm kiếm"
      onChange={e => dat('tim', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') loc0.loc() }} /> },
    ...(tab === 'tien' ? [oChon('kieu', 'Loại quỹ'), oChon('cn', 'Cửa hàng')] : []),
    ...(tab === 'kh' || tab === 'ncc' || tab === 'kho' ? [oChon('tk', 'Tài khoản')] : []),
    ...(tab === 'kho' ? [oChon('kho', 'Kho')] : []),
    ...(tab === 'kho' ? [] : [{ k: 'chieu', ten: 'Chiều số dư', coGiaTri: Boolean(nhapLoc.chieu), o: <Select className="ds-o-sel" value={nhapLoc.chieu} aria-label="Chiều số dư" onChange={e => dat('chieu', e.target.value)}>
      <option value="">Tất cả</option><option value="no">Dư Nợ</option><option value="co">Dư Có</option></Select> }]),
  ]
  const [cauHinhLoc, datCauHinhLoc] = useCauHinhLoc(`/tong-hop/10-1-3/v3/${tab}`, oLoc.map(x => x.k), ['ngay', 'tim'])

  const sum = useMemo(() => {
    const no = rows.reduce((a, r) => a + (Number(r.no) || 0), 0)
    const co = rows.reduce((a, r) => a + (Number(r.co) || 0), 0)
    const dau = cols[0].k
    return noCo ? { [dau]: 'Tổng cộng', no, co } : { [dau]: 'Tổng cộng', du: no - co }
  }, [rows, cols, noCo])

  const dai = theData.length > 1 && (
    <div className="td-chips" role="tablist" style={{ margin: '0 0 8px' }}>
      {theData.map(t => (
        <button key={t.k} type="button" role="tab" aria-selected={t.k === tab} className={`td-chip${t.k === tab ? ' on' : ''}`} style={{ paddingRight: 12 }}
          onClick={() => { setTab(t.k); loc0.xoaHet() }}>{t.ten}</button>
      ))}
    </div>
  )
  // Tab Tồn kho ban đầu chính là màn Tồn kho ban đầu trong menu nghiệp vụ Kho
  if (tab === 'kho') return <TonKhoBanDau sc={sc} mod={mod} nhung dauTrang={dai} />
  return (
    <div className="page page-voucher">
      <section className="card voucher-top">
        <div className="ds-toolbar-figma">
          <BoLoc ds={oLoc} cauHinh={cauHinhLoc} datCauHinh={datCauHinhLoc} dangLoc={loc0.dangLoc} khacNhap={loc0.khacNhap}
            onLoc={loc0.loc} onXoaHet={loc0.xoaHet} chiNutPheu
            ngoaiRieng={{
              tim: (
                <div key="tim" className="ds-tim-figma">
                  <IconFigmaSearch size={16} />
                  <input value={nhapLoc.tim} placeholder="Tìm theo mã, tên" aria-label="Tìm kiếm"
                    onChange={e => dat('tim', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') loc0.loc() }} />
                </div>
              ),
            }} />
          <div className="ds-toolbar-phai">
            {tab !== 'tien' && <button type="button" className="btn" onClick={themDong}><Icon n="plus" className="ic sm" />Thêm mới</button>}
            <button type="button" className="btn pri" onClick={luuSoDu}><Icon n="check" className="ic sm" />Lưu</button>
          </div>
        </div>
        {tab === 'tk' && soLech > 0 && (
          <DaiCanhBao cb={{ so: soLech, noiDung: (
            <span><b>Số dư tài khoản chưa khớp số dư chi tiết ({soLech} chỗ lệch).</b> Dòng tài khoản lệch có cảnh báo đỏ.
              {doiChieu.nhom.map(m => <span key={m} style={{ display: 'block' }}>⚠ {m}</span>)}</span>
          ) }} />
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '0 0 12px' }}>
          {theData.length > 1 ? (
            dai
          ) : <span />}
          <div className="ds-toolbar-phai">
            <NutExcel onNhap={() => toast('Nhập số dư từ Excel')} onXuat={() => toast(`Đã xuất ${rows.length} dòng ra Excel`)} />
            <NutTuyChinhCot cols={cot.colsDu} an={cot.an} coDinh={COT_CO_DINH} macDinh={cot.macDinh} dongBang={cot.dongBang} onLuu={cot.luu} onDoRongTuDong={cot.datDoRongTuDong} />
          </div>
        </div>
        {rows.length ? <Table cols={cot.colsHien} rows={rows} sum={sum} doRong={cot.doRong} /> : (
          cardRows.length ? <div className="empty"><b>Không có dòng khớp bộ lọc</b><button type="button" className="btn sm" style={{ marginTop: 10 }} onClick={() => loc0.xoaHet()}>Xoá bộ lọc</button></div>
            : <div className="empty"><b>Chưa có dữ liệu</b></div>
        )}
      </section>
      {moCt && <ChiTietSoDu tk={moCt} all={all} setAll={setAll} tonKho={tonKho} lech={doiChieu.dong[moCt]} onDong={() => setMoCt(null)} />}
      {capNhat && (
        <ThongBao loai="hoi" nhan="Đã lưu số dư công nợ" tieuDe="Cập nhật số dư công nợ sang bảng số dư tài khoản?"
          moTa={`Số dư công nợ ${tab === 'kh' ? 'khách hàng' : 'nhà cung cấp'} có thể gồm nhiều tài khoản. Tổng theo từng tài khoản đang khác bảng Số dư tài khoản.`}
          nut={{ ten: 'Cập nhật số dư tài khoản', onClick: capNhatTk }} nutPhu="Để sau" onDong={() => setCapNhat(null)}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Tài khoản', 'Tổng dư Nợ', 'Tổng dư Có', 'Số dư TK hiện tại'].map((t, i) => (
                  <th key={t} style={{ textAlign: i ? 'right' : 'left', padding: '6px 8px', fontWeight: 600, borderBottom: '1px solid var(--line)' }}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {capNhat.map(x => (
                <tr key={x.tk}>
                  <td style={{ padding: '5px 8px', borderBottom: '1px solid var(--line-2)' }}><b>{x.tk}</b> {TEN_TK[x.tk] ?? ''}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)' }}>{money(x.no)}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)' }}>{money(x.co)}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)', color: 'var(--red)' }}>Nợ {money(x.hienNo)} · Có {money(x.hienCo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ThongBao>
      )}
    </div>
  )
}

/** Hộp xem số dư chi tiết của một tài khoản: công nợ theo đối tượng, tồn kho theo hàng, công việc và thành phẩm */
function ChiTietSoDu({ tk, all, setAll, tonKho, lech, onDong }: { tk: string; all: Row[]; setAll: (f: (d: Row[]) => Row[]) => void; tonKho: { tk: string; kho: string; ma: string; ten: string; dvt: string; sl: number | null; tien: number }[]; lech?: string; onDong: () => void }) {
  const c = chiTietTheoTk(tk)
  const kieu = /^(111|112)/.test(tk) ? 'tien' : c.dt ? (tk.startsWith('131') ? 'kh' : 'ncc') : c.vt ? 'kho' : 'ct'
  // Tồn kho lấy từ màn Tồn kho ban đầu (menu Kho), mỗi dòng là một mặt hàng ở một kho
  const ds: Row[] = kieu === 'kho'
    ? tonKho.filter(x => x.tk === tk).map((x, i) => ({ id: i, kho: x.kho, ma: x.ma, ct: x.ten, dvt: x.dvt, sl: x.sl, du: x.tien, no: x.tien, co: 0 }))
    : all.filter(r => r.loai === kieu && (kieu === 'tien' ? String(r.tk).startsWith(tk) : String(r.tk) === tk))
  const no = ds.reduce((a, r) => a + (Number(r.no) || 0), 0), co = ds.reduce((a, r) => a + (Number(r.co) || 0), 0)
  const so = (v: unknown) => (Number(v) ? money(Number(v)) : '0')
  const sua = (id: number, p: Row) => setAll(d => d.map(r => r.id === id ? { ...r, ...p } : r))
  const them = () => setAll(d => [...d, { id: Math.max(0, ...d.map(r => r.id)) + 1, loai: 'ct', tk, no: 0, co: 0, du: 0 }])
  const tuSo = (v: string) => Number(v.replace(/[^\d-]/g, '')) || 0
  const tieuDe = kieu === 'tien' ? 'Số dư quỹ tiền' : kieu === 'kh' ? 'Số dư công nợ khách hàng' : kieu === 'ncc' ? 'Số dư công nợ nhà cung cấp' : kieu === 'kho' ? 'Tồn kho đầu kỳ' : 'Số dư theo công việc, thành phẩm'
  const th: CSSProperties = { textAlign: 'left', padding: '6px 8px', fontWeight: 600, borderBottom: '1px solid var(--line)' }
  const td: CSSProperties = { padding: '5px 8px', borderBottom: '1px solid var(--line-2)' }
  const r2: CSSProperties = { ...td, textAlign: 'right' }
  const thr: CSSProperties = { ...th, textAlign: 'right' }
  return (
    <ThongBao loai="thongTin" nhan={`Tài khoản ${tk}`} tieuDe={`${tieuDe}, TK ${tk}`} nutPhu={null} nut={{ ten: 'Đóng', onClick: onDong }} onDong={onDong}>
      <div style={{ maxHeight: '55vh', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            {kieu === 'tien'
              ? <tr><th style={th}>Mã quỹ</th><th style={th}>Tên quỹ</th><th style={th}>Loại</th><th style={th}>Cửa hàng</th><th style={thr}>Số dư</th></tr>
              : kieu === 'kho'
              ? <tr><th style={th}>Kho</th><th style={th}>Mã hàng</th><th style={th}>Tên hàng</th><th style={th}>ĐVT</th><th style={thr}>Số lượng</th><th style={thr}>Giá trị</th></tr>
              : kieu === 'ct'
                ? <tr><th style={th}>Công việc</th><th style={th}>Thành phẩm</th><th style={thr}>Dư Nợ</th><th style={thr}>Dư Có</th><th style={th} /></tr>
                : <tr><th style={th}>Mã</th><th style={th}>{kieu === 'kh' ? 'Khách hàng' : 'Nhà cung cấp'}</th><th style={thr}>Dư Nợ</th><th style={thr}>Dư Có</th></tr>}
          </thead>
          <tbody>
            {ds.length === 0 && <tr><td style={{ ...td, color: 'var(--muted)' }} colSpan={5}>Chưa có số dư chi tiết cho tài khoản này</td></tr>}
            {ds.map(r => kieu === 'tien'
              ? <tr key={r.id}><td style={td}>{r.ma}</td><td style={td}>{r.ct}</td><td style={td}>{r.kieu}</td><td style={td}>{r.cn}</td><td style={r2}>{so(r.du)}</td></tr>
              : kieu === 'kho'
              ? <tr key={r.id}><td style={td}>{r.kho}</td><td style={td}>{r.ma}</td><td style={td}>{r.ct}</td><td style={td}>{r.dvt}</td><td style={r2}>{so(r.sl)}</td><td style={r2}>{so(r.du)}</td></tr>
              : kieu === 'ct'
                ? <tr key={r.id}>
                    <td style={td}><select className="inp" value={String(r.cv ?? '')} onChange={e => sua(r.id, { cv: e.target.value })}><option value="">Chọn công việc</option>{CONG_VIEC.map(x => <option key={x.ma} value={x.ma}>{x.ma} · {x.ten}</option>)}</select></td>
                    <td style={td}><select className="inp" value={String(r.tpMa ?? '')} onChange={e => sua(r.id, { tpMa: e.target.value })}><option value="">Chọn thành phẩm</option>{THANH_PHAM.map(x => <option key={x.ma} value={x.ma}>{x.ma} · {x.ten}</option>)}</select></td>
                    <td style={r2}><input className="inp sdb-so" inputMode="numeric" value={Number(r.no) ? money(Number(r.no)) : ''} placeholder="0" onChange={e => { const v = tuSo(e.target.value); sua(r.id, { no: v, du: v - (Number(r.co) || 0) }) }} /></td>
                    <td style={r2}><input className="inp sdb-so" inputMode="numeric" value={Number(r.co) ? money(Number(r.co)) : ''} placeholder="0" onChange={e => { const v = tuSo(e.target.value); sua(r.id, { co: v, du: (Number(r.no) || 0) - v }) }} /></td>
                    <td style={td}><button type="button" className="btn ghost sm" title="Xoá dòng" onClick={() => setAll(d => d.filter(x => x.id !== r.id))}><Icon n="trash" className="ic sm" /></button></td>
                  </tr>
                : <tr key={r.id}><td style={td}>{r.ma}</td><td style={td}>{r.ct}</td><td style={r2}>{so(r.no)}</td><td style={r2}>{so(r.co)}</td></tr>)}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 700 }}>
              {kieu === 'tien' ? <><td style={td} colSpan={4}>Tổng cộng</td><td style={r2}>{so(no - co)}</td></>
                : kieu === 'kho' ? <><td style={td} colSpan={5}>Tổng cộng</td><td style={r2}>{so(no - co)}</td></>
                : kieu === 'ct' ? <><td style={td} colSpan={2}>Tổng cộng</td><td style={r2}>{so(no)}</td><td style={r2}>{so(co)}</td><td style={td} /></>
                  : <><td style={td} colSpan={2}>Tổng cộng</td><td style={r2}>{so(no)}</td><td style={r2}>{so(co)}</td></>}
            </tr>
          </tfoot>
        </table>
        {kieu === 'ct' && <button type="button" className="btn sm" style={{ marginTop: 10 }} onClick={them}><Icon n="plus" className="ic sm" />Thêm dòng</button>}
        {kieu === 'tien' && <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>Khai báo ở tab Số dư tiền.</div>}
        {kieu === 'kho' && <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>Lấy từ Tồn kho ban đầu (menu Kho). Khai báo ở tab Tồn kho ban đầu.</div>}
        {(kieu === 'kh' || kieu === 'ncc') && <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>Khai báo ở tab Công nợ {kieu === 'kh' ? 'khách hàng' : 'nhà cung cấp'}.</div>}
        {lech
          ? <div style={{ marginTop: 10, color: 'var(--red)', fontSize: 13 }}>⚠ Không khớp số dư tài khoản: {lech}</div>
          : <div style={{ marginTop: 10, color: 'var(--green)', fontSize: 13 }}>Khớp số dư tài khoản {tk}</div>}
      </div>
    </ThongBao>
  )
}
