// Màn Số dư ban đầu (10.1.3, T141): lưới thẻ theo loại số dư, bảng số dư chi tiết có dòng tổng.
// Loại số dư theo gói và chế độ: gói Free chỉ số dư tiền (mở ở Thu chi); TT58, TT152 khai tiền, công nợ, tồn kho, không có tài khoản;
// TT133, TT99 thêm số dư tài khoản và cột Số hiệu TK, Dư Nợ, Dư Có.
import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CSSProperties, ReactNode } from 'react'
import type { Col, Row, ScreenProps } from '../types'
import { kieuGhiSo } from '../../app/plan'
import { cuaHangHienTai, donViHienTai, dsCuaHang, ngaySoDuBanDau, useSession, type CnThem, type Session } from '../../app/session'
import { Icon } from '../../ui/Icon'
import { DaiCanhBao } from '../../ui/DaiCanhBao'
import { chiTietTheoTk, heThongTk, locTkChiTiet } from '../danh-muc/he-thong-tk'
import { Table } from '../../ui/Table'
import { buildGroupedData } from '../../ui/virtual'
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
const COT_CO_DINH = new Set(['stt', 'cn', 'tk', 'ma'])   // mọi tab số dư: STT, Cửa hàng rồi mới tới Số hiệu TK, mã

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

export function luaChon(tab: TabKey, quyThem: Row[] = [], cheDo?: Session['cheDo'], goi = ''): Row[] {
  if (tab === 'tien') return [...QUY, ...quyThem]
  if (tab === 'kh') return KHACH.filter(x => x.ma !== 'KL').map(x => ({ ma: x.ma, ct: x.ten, tk: '131', ten: TEN_TK['131'] }))
  if (tab === 'ncc') return NCC.map(x => ({ ma: x.ma, ct: x.ten, tk: '331', ten: TEN_TK['331'] }))
  if (tab === 'kho') return NVL.map(x => ({ ma: x.ma, ct: x.ten, dvt: x.dvt, kho: 'Kho tổng', tk: '152', ten: TEN_TK['152'], sl: 0 }))
  // tài khoản loại 5 đến 9 (doanh thu, chi phí, xác định kết quả) không có số dư cuối kỳ nên không khai số dư ban đầu
  // lấy từ danh mục hệ thống tài khoản của chế độ đang chọn; bản Pro chỉ chọn tài khoản chi tiết, không có tài khoản con (QD119)
  if (cheDo) return locTkChiTiet(heThongTk(cheDo), goi).filter(t => !/^[5-9]/.test(t.so)).map(t => ({ ma: t.so, tk: t.so, ten: t.ten }))
  return Object.keys(TEN_TK).filter(tk => !/^[5-9]/.test(tk)).map(tk => ({ ma: tk, tk, ten: TEN_TK[tk] }))
}
const khoa = (r: Row) => r.loai === 'tk' ? r.tk : r.ma

/** Dòng số dư mẫu lấy từ số dư đầu kỳ sổ cái: tài khoản, tiền theo quỹ (danh mục quỹ tiền 1.12), công nợ, tồn kho */
export function soDuRows(): Row[] {
  const m = soCai(8).mo
  const du = (tk: string, ct: string, v: number, them: Row = {}) => ({ tk, ten: TEN_TK[tk], ct, no: Math.max(0, v), co: Math.max(0, -v), du: v, ...them })
  // mỗi tài khoản chia đều cho các cửa hàng mẫu (tổng các cửa hàng bằng số dư tài khoản), công nợ gán lần lượt từng cửa hàng
  const chia = CUA_HANG.map((_, i, a) => i === a.length - 1 ? 1 : 1 / a.length)
  const tkRows = Object.keys(m).flatMap(tk => tach(m[tk], chia).map((v, i) => ({ loai: 'tk', ...du(tk, '', v, { cn: CUA_HANG[i].ten }) })))
  const tm = tach(m['1111'] ?? 0, CUA_HANG.map((_, i, a) => i === a.length - 1 ? 1 : 1 / a.length))
  const nh = tach(m['1121'] ?? 0, [0.7, 0.3])
  const soTien = [...tm, ...nh]
  const tien = QUY.map((q, i) => ({ loai: 'tien', ...du(q.tk, q.ct, soTien[i], q) }))
  const khach3 = KHACH.filter(x => x.ma !== 'KL').slice(0, 3)
  const kh = tach(m['131'] ?? 0, [0.45, 0.35, 0.2]).map((v, i) => ({ loai: 'kh', ...du('131', khach3[i].ten, v, { ma: khach3[i].ma, cn: CUA_HANG[i % CUA_HANG.length].ten }) }))
  const ncc3 = NCC.slice(0, 3)
  const ncc = tach(m['331'] ?? 0, [0.5, 0.3, 0.2]).map((v, i) => ({ loai: 'ncc', ...du('331', ncc3[i].ten, v, { ma: ncc3[i].ma, cn: CUA_HANG[i % CUA_HANG.length].ten }) }))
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
  const [dongMoi, setDongMoi] = useState<number | null>(null)   // dòng vừa bấm Thêm mới: cuộn tới và đưa con trỏ vào ô đầu
  const [capNhat, setCapNhat] = useState<{ tk: string; no: number; co: number; hienNo: number; hienCo: number }[] | null>(null)
  const hoiCapNhatTk = () => {
    const goc = tab === 'kh' ? '131' : '331'
    const nhom = new Map<string, Tong>()
    for (const r of all) if (r.loai === tab && r.tk) { const x = nhom.get(String(r.tk)) ?? { no: 0, co: 0 }; x.no += Number(r.no) || 0; x.co += Number(r.co) || 0; nhom.set(String(r.tk), x) }
    for (const r of all) if (r.loai === 'tk' && String(r.tk).startsWith(goc) && !nhom.has(String(r.tk))) nhom.set(String(r.tk), { no: 0, co: 0 })   // tài khoản còn số dư nhưng hết chi tiết
    const ds = [...nhom.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tk, v]) => {
      const dong = all.filter(r => r.loai === 'tk' && r.tk === tk)   // số dư tài khoản có thể chia nhiều cửa hàng: cộng lại
      return { tk, no: v.no, co: v.co, hienNo: dong.reduce((a, r) => a + (Number(r.no) || 0), 0), hienCo: dong.reduce((a, r) => a + (Number(r.co) || 0), 0) }
    }).filter(x => x.no !== x.hienNo || x.co !== x.hienCo)
    if (ds.length) setCapNhat(ds)
  }
  const capNhatTk = () => {
    if (!capNhat) return
    setAll(d => {
      let id = Math.max(0, ...d.map(r => r.id))
      let kq = [...d]
      for (const x of capNhat) {
        // tính lại từng cửa hàng: dòng tài khoản của cửa hàng nào lấy tổng công nợ của cửa hàng đó, cửa hàng hết công nợ thì về 0
        const theoCn = new Map<string, Tong>()
        for (const r of d) if (r.loai === tab && String(r.tk) === x.tk) { const c = String(r.cn ?? ''), t = theoCn.get(c) ?? { no: 0, co: 0 }; t.no += Number(r.no) || 0; t.co += Number(r.co) || 0; theoCn.set(c, t) }
        kq = kq.map(r => r.loai === 'tk' && r.tk === x.tk ? { ...r, no: 0, co: 0, du: 0 } : r)
        for (const [cn, t] of theoCn) {
          const p = { no: t.no, co: t.co, du: t.no - t.co }, i = kq.findIndex(r => r.loai === 'tk' && r.tk === x.tk && String(r.cn ?? '') === cn)
          if (i >= 0) kq[i] = { ...kq[i], ...p }
          else kq.push({ id: ++id, loai: 'tk', tk: x.tk, ten: TEN_TK[x.tk] ?? '', ...(cn ? { cn } : {}), ...p })
        }
        if (!theoCn.size && !kq.some(r => r.loai === 'tk' && r.tk === x.tk)) kq.push({ id: ++id, loai: 'tk', tk: x.tk, ten: TEN_TK[x.tk] ?? '', no: 0, co: 0, du: 0 })
      }
      return kq
    })
    toast('Đã cập nhật số dư công nợ sang số dư tài khoản')
    setCapNhat(null)
  }
  const suaDong = (id: number, p: Row) => setAll(ds => ds.map(r => r.id === id ? { ...r, ...p } : r))
  const soTien = (v: string) => {
    const n = Number(v.replace(/\D/g, '')) || 0
    return n && (v.includes('-') || (v.includes('(') && v.includes(')'))) ? -n : n
  }
  const datSo = (r: Row, k: 'du' | 'no' | 'co', v: number) => {
    if (k === 'du') return suaDong(r.id, { du: v, no: Math.max(0, v), co: Math.max(0, -v) })
    const no = k === 'no' ? v : Number(r.no) || 0, co = k === 'co' ? v : Number(r.co) || 0
    suaDong(r.id, { no, co, du: no - co })
  }
  const loai = loaiTheo(s.goi, noCo)
  const [nhomDong, setNhomDong] = useState<Map<string, boolean>>(new Map())
  const cnChon = cuaHangHienTai(s)   // chọn một cửa hàng ở thanh trên cùng thì chỉ hiện số dư của cửa hàng đó; Tất cả thì hiện mọi cửa hàng kèm cột Cửa hàng, như danh sách chứng từ
  const dsCh = dsCuaHang(s)
  const [chon, setTab] = useState<TabKey>(cnMoi.length ? 'tien' : loai[0])
  const tab = loai.includes(chon) ? chon : loai[0]
  const ngaySoDu = ngaySoDuBanDau(s)   // năm đầu: ngày bắt đầu làm việc; các năm sau: ngày bắt đầu năm tài chính
  const loc0 = useLocNhap(() => ({ tim: '', chieu: '', kieu: '', cn: '', tk: '', kho: '' }))   // giá trị lọc chỉ áp khi bấm Lọc
  const { nhap: nhapLoc, ap: apDung, dat } = loc0
  const q = apDung.tim
  const themDong = () => {
    const id = Math.max(0, ...all.map(r => r.id)) + 1
    const cnMoi = cnChon?.ten ?? dsCh[0]?.ten
    setAll(ds => [...ds, { id, loai: tab, moi: true, ngay: ngaySoDu, cn: cnMoi, no: 0, co: 0, du: 0 }])
    loc0.xoaHet()
    if (cnMoi) setNhomDong(m => { const n = new Map(m); n.delete(cnMoi); return n })   // nhóm cửa hàng đang thu gọn thì mở ra để thấy dòng mới
    setDongMoi(id)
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
      && (!cnChon || !r.cn || r.cn === cnChon.ten || r.cn === 'Tất cả')   // một cửa hàng: chỉ số dư của cửa hàng đó (quỹ dùng chung vẫn hiện)
      && (!q || fold(Object.values(r).join(' ')).includes(fold(q)))
      && (!apDung.chieu || (apDung.chieu === 'no' ? du(r) > 0 : du(r) < 0))
      && (!apDung.kieu || r.kieu === apDung.kieu) && (!apDung.cn || r.cn === apDung.cn) && (!apDung.tk || r.tk === apDung.tk) && (!apDung.kho || r.kho === apDung.kho))
    // Số dư tài khoản xếp theo mã tài khoản; dòng vừa thêm (chưa chọn tài khoản) nằm cuối
    // dòng vừa thêm đứng yên ở cuối kể cả sau khi Lưu, thoát màn hình rồi vào lại mới xếp đúng theo số hiệu, để dễ kiểm soát
    return tab === 'tk' ? [...ds].sort((a, b) => a.moi || b.moi ? (a.moi ? 1 : 0) - (b.moi ? 1 : 0) : String(a.tk ?? '').localeCompare(String(b.tk ?? '')) || String(a.cn ?? '').localeCompare(String(b.cn ?? ''))) : ds
  }, [cardRows, tab, cnChon?.id, q, apDung.chieu, apDung.kieu, apDung.cn, apDung.tk, apDung.kho, ngaySoDu])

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
    const tkTong: Record<string, Tong> = {}   // số dư tài khoản chia nhiều cửa hàng: đối chiếu theo tổng các cửa hàng
    for (const r of tkRows) { const x = tkTong[String(r.tk)] ??= { no: 0, co: 0 }; x.no += Number(r.no) || 0; x.co += Number(r.co) || 0 }
    for (const [tk, so] of Object.entries(tkTong)) {
      if (!coDoiChieu(tk)) continue
      const m = moTaLech(tk, so, ct[tk] ?? TONG0)
      if (m) dong[tk] = m
    }
    const nhom: string[] = []
    for (const [p, ten] of NHOM_TK) {
      const rs = tkRows.filter(r => String(r.tk).startsWith(p))
      const tks = new Set(rs.map(r => String(r.tk)))
      if (tks.size === 1 && tks.has(p)) continue   // chỉ có chính tài khoản đó: đã đối chiếu ở dòng
      const so = tong(rs.map(r => ({ no: Number(r.no) || 0, co: Number(r.co) || 0 })))
      const chiTiet = tong(Object.entries(ct).filter(([tk]) => tk.startsWith(p)).map(([, v]) => v))
      const m = moTaLech(p, so, chiTiet)
      if (m) nhom.push(`TK ${p} (tổng hợp) so với ${ten}: ${m}`)
    }
    return { dong, nhom }
  }, [all, tonKho])
  // Số dư Nợ phải bằng số dư Có: kiểm toàn đơn vị và từng cửa hàng, tính trên mọi dòng (không phụ thuộc bộ lọc)
  const canDoi = useMemo(() => {
    const theoCn = new Map<string, Tong>(), tong: Tong = { no: 0, co: 0 }
    for (const r of all) {
      if (r.loai !== 'tk' || !r.tk || (r.ngay ?? ngaySoDu) !== ngaySoDu) continue
      const no = Number(r.no) || 0, co = Number(r.co) || 0, c = String(r.cn ?? ''), x = theoCn.get(c) ?? { no: 0, co: 0 }
      x.no += no; x.co += co; theoCn.set(c, x); tong.no += no; tong.co += co
    }
    return { tong, lech: tong.no !== tong.co, cn: [...theoCn].filter(([c, x]) => c && x.no !== x.co) }
  }, [all, ngaySoDu])
  const [moCt, setMoCt] = useState<{ tk: string; cn: string } | null>(null)   // tài khoản và cửa hàng đang xem số dư chi tiết
  const [moCanDoi, setMoCanDoi] = useState(false)   // hộp các cửa hàng có số dư Nợ Có lệch
  const [tkKhoLoc, setTkKhoLoc] = useState('')   // tài khoản kho lọc sẵn ở tab Tồn kho ban đầu khi đi từ Chi tiết

  const cols = useMemo((): Col[] => {
    const oSo = (k: 'du' | 'no' | 'co') => (r: Row) => r.id == null ? money(Number(r[k]) || 0) : (
      <input className="inp sdb-so" inputMode="numeric" value={Number(r[k]) ? money(Number(r[k])) : ''} placeholder="0"
        onChange={(e: ChangeEvent<HTMLInputElement>) => datSo(r, k, soTien(e.target.value))} />
    )
    const tien = (t: string): Col[] => noCo
      ? [{ k: 'no', t: 'Dư Nợ', num: true, w: 150, r: oSo('no') }, { k: 'co', t: 'Dư Có', num: true, w: 150, r: oSo('co') }]
      : [{ k: 'du', t, num: true, w: 170, r: oSo('du') }]
    const tk: Col[] = noCo ? [{ k: 'tk', t: 'Số hiệu TK', cls: 'code' }] : []
    // Xem tất cả cửa hàng thì thêm cột Cửa hàng; dòng mới chưa chọn đối tượng chọn được cửa hàng
    const stt: Col[] = [{ k: 'stt', t: 'STT', w: 56, c: true }]
    const cnCot: Col[] = cnChon ? [] : [{ k: 'cn', t: 'Cửa hàng', cls: 'dim', w: 190, r: r => r.moi && !khoa(r)
      ? <Select className="inp sdb-chon" value={String(r.cn ?? '')} aria-label="Cửa hàng" onChange={e => suaDong(r.id, { cn: e.target.value })} ds={dsCh.map(c => ({ v: c.ten, t: c.ten }))} />
      : r.cn }]
    // Dòng mới chưa chọn đối tượng: ô tên là ô chọn, chỉ liệt kê đối tượng chưa có số dư
    const oTen = (k: string): Col['r'] => r => {
      if (!r.moi || khoa(r)) return r[k]
      const daCo = new Set(all.filter(x => x.loai === tab && khoa(x) && x.cn === r.cn).map(khoa))   // mỗi cửa hàng khai riêng
      const con = luaChon(tab, quyThem, s.cheDo, s.goi).filter(x => !daCo.has(x.ma))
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
      const m = r.id == null ? undefined : doiChieu.dong[String(r.tk)]   // cảnh báo ngay tại dòng tài khoản không khớp chi tiết (đối chiếu theo tổng các cửa hàng)
      return m ? <div className="sdb-lech" style={{ color: 'var(--red)', fontSize: 12, marginTop: 2 }}>⚠ Không khớp chi tiết: {m}</div> : null
    }
    const oTenTk: Col['r'] = r => <>{(oTen('ten') as (x: Row) => ReactNode)(r)}{canhBao(r)}</>
    const chiTiet: Col = { k: 'chiTiet', t: 'Chi tiết', w: 96, c: true, r: r => r.id == null || !r.tk || !(coChiTiet(String(r.tk)) || /^(111|112)/.test(String(r.tk))) ? null : (
      <button type="button" className="btn ghost sm" onClick={() => {
        const tk = String(r.tk)
        // 111x/112x sang tab Số dư quỹ tiền, 131/331 sang tab công nợ khách hàng/nhà cung cấp, lọc đúng tài khoản; tài khoản khác vẫn mở bảng chi tiết
        const dich: TabKey | null = /^(111|112)/.test(tk) ? 'tien' : tk === '131' ? 'kh' : tk === '331' ? 'ncc' : /^15[2356]$/.test(tk) ? 'kho' : null
        if (!dich || !loai.includes(dich)) return setMoCt({ tk, cn: String(r.cn ?? '') })   // tài khoản còn lại mở bảng số dư chi tiết của cửa hàng đó
        setTab(dich); loc0.xoaHet()
        if (dich === 'kho') setTkKhoLoc(tk); else loc0.datVaAp('tk', tk)
      }}>Chi tiết</button>
    ) }
    if (tab === 'tk') return [...stt, ...cnCot, { k: 'tk', t: 'Số hiệu TK', cls: 'code' }, { k: 'ten', t: 'Tên tài khoản', r: oTenTk }, ...tien(''), chiTiet, xoa]

    if (tab === 'tien') return [...stt, ...cnCot, { k: 'ma', t: 'Mã quỹ', cls: 'code' }, { k: 'ct', t: 'Tên quỹ', r: oTen('ct') }, { k: 'kieu', t: 'Loại' }, ...tk, ...tien('Số dư')]   // đủ mọi quỹ, không xoá dòng (T160)
    if (tab === 'kho') return [{ k: 'kho', t: 'Kho' }, { k: 'ma', t: 'Mã hàng', cls: 'code' }, { k: 'ct', t: 'Tên hàng', r: oTen('ct') }, { k: 'dvt', t: 'ĐVT' }, { k: 'sl', t: 'Số lượng', num: true, w: 110, r: oSl }, ...tk, ...tien('Giá trị tồn'), xoa]
    return [...stt, ...cnCot, { k: 'ma', t: 'Mã', cls: 'code' }, { k: 'ct', t: tab === 'kh' ? 'Khách hàng' : 'Nhà cung cấp', r: oTen('ct') }, ...tk, ...tien(tab === 'kh' ? 'Còn phải thu' : 'Còn phải trả'), xoa]
  }, [tab, noCo, all, doiChieu, loai.join(), cnChon?.id])   // eslint-disable-line react-hooks/exhaustive-deps

  const coDinh = COT_CO_DINH
  const cot = useCotDs(`/tong-hop/10-1-3/${tab}`, cols, coDinh)   // mỗi tab một khoá: cột và độ rộng khác nhau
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
  // Bấm Lọc thì áp bộ lọc và xếp lại các dòng vừa thêm (đã chọn đối tượng) vào đúng vị trí
  const locVaXep = () => { loc0.loc(); setAll(ds => ds.some(r => r.moi && khoa(r)) ? ds.map(r => r.moi && khoa(r) ? { ...r, moi: false } : r) : ds) }
  const oLoc: OLocDef[] = [
    { k: 'ngay', ten: 'Ngày số dư', o: <input className="ds-o-inp" value={ngaySoDu} readOnly aria-label="Ngày số dư" title="Ngày bắt đầu làm việc (năm đầu) hoặc ngày bắt đầu năm tài chính" style={{ width: 110, cursor: 'default' }} /> },
    { k: 'tim', ten: 'Tìm kiếm', coGiaTri: Boolean(nhapLoc.tim.trim()), o: <input className="ds-o-inp" value={nhapLoc.tim} placeholder="Tìm theo mã, tên" aria-label="Tìm kiếm"
      onChange={e => dat('tim', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') locVaXep() }} /> },
    ...(tab === 'tien' ? [oChon('kieu', 'Loại quỹ')] : []),
    ...(!cnChon && tab !== 'kho' ? [oChon('cn', 'Cửa hàng')] : []),   // Tất cả cửa hàng thì lọc được từng cửa hàng ở mọi tab số dư
    ...(tab === 'tien' || tab === 'kh' || tab === 'ncc' || tab === 'kho' ? [oChon('tk', 'Tài khoản')] : []),
    ...(tab === 'kho' ? [oChon('kho', 'Kho')] : []),
    ...(tab === 'kho' ? [] : [{ k: 'chieu', ten: 'Chiều số dư', coGiaTri: Boolean(nhapLoc.chieu), o: <Select className="ds-o-sel" value={nhapLoc.chieu} aria-label="Chiều số dư" onChange={e => dat('chieu', e.target.value)}>
      <option value="">Tất cả</option><option value="no">Dư Nợ</option><option value="co">Dư Có</option></Select> }]),
  ]
  const [cauHinhLoc, datCauHinhLoc] = useCauHinhLoc(`/tong-hop/10-1-3/v3/${tab}`, oLoc.map(x => x.k), ['ngay', 'tim'])

  // Xem tất cả cửa hàng: gom sẵn theo từng cửa hàng (theo thứ tự cửa hàng), mỗi nhóm có tổng và đóng mở được
  const doiNhom = (id: string) => setNhomDong(m => new Map(m).set(id, m.has(id) ? !m.get(id) : false))
  const dsBang = useMemo(() => {
    const thuTuCn = (c: unknown) => { const i = dsCh.findIndex(x => x.ten === c); return i < 0 ? 99 : i }
    const xep = cnChon || tab === 'kho' ? rows : [...rows].sort((a, b) => thuTuCn(a.cn) - thuTuCn(b.cn))   // sắp ổn định: trong cửa hàng giữ thứ tự cũ
    const coStt = xep.map((r, i) => ({ ...r, stt: i + 1 }))
    return cnChon || tab === 'kho' ? coStt : buildGroupedData(coStt, ['cn'], ['no', 'co', 'du'], { cn: 'Cửa hàng' }, nhomDong)
  }, [rows, cnChon?.id, tab, nhomDong, dsCh.map(c => c.id).join()])   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (dongMoi == null) return
    const t = window.setTimeout(() => {
      const tr = document.querySelector<HTMLElement>('tr.sdb-dong-moi')
      tr?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      tr?.querySelector<HTMLElement>('button.sel, input')?.focus({ preventScroll: true })
      setDongMoi(null)
    }, 60)
    return () => window.clearTimeout(t)
  }, [dongMoi])

  const sum = useMemo(() => {
    const no = rows.reduce((a, r) => a + (Number(r.no) || 0), 0)
    const co = rows.reduce((a, r) => a + (Number(r.co) || 0), 0)
    const dau = cols.find(c => c.k !== 'stt' && c.k !== 'cn')?.k ?? cols[0].k
    return noCo ? { [dau]: 'Tổng cộng', no, co } : { [dau]: 'Tổng cộng', du: no - co }
  }, [rows, cols, noCo])

  const dai = theData.length > 1 && (
    <div className="td-chips" role="tablist" style={{ margin: '0 0 8px' }}>
      {theData.map(t => (
        <button key={t.k} type="button" role="tab" aria-selected={t.k === tab} className={`td-chip${t.k === tab ? ' on' : ''}`} style={{ paddingRight: 12 }}
          onClick={() => { setTab(t.k); setTkKhoLoc(''); loc0.xoaHet() }}>{t.ten}</button>
      ))}
    </div>
  )
  // Tab Tồn kho ban đầu chính là màn Tồn kho ban đầu trong menu nghiệp vụ Kho
  if (tab === 'kho') return <TonKhoBanDau key={tkKhoLoc} sc={sc} mod={mod} nhung dauTrang={dai} tkKhoLoc={tkKhoLoc} />
  return (
    <div className="page page-voucher">
      <section className="card voucher-top">
        <div className="ds-toolbar-figma">
          <BoLoc ds={oLoc} cauHinh={cauHinhLoc} datCauHinh={datCauHinhLoc} dangLoc={loc0.dangLoc} khacNhap={loc0.khacNhap}
            onLoc={locVaXep} onXoaHet={loc0.xoaHet} chiNutPheu
            ngoaiRieng={{
              tim: (
                <div key="tim" className="ds-tim-figma">
                  <IconFigmaSearch size={16} />
                  <input value={nhapLoc.tim} placeholder="Tìm theo mã, tên" aria-label="Tìm kiếm"
                    onChange={e => dat('tim', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') locVaXep() }} />
                </div>
              ),
            }} />
          <div className="ds-toolbar-phai">
            {tab !== 'tien' && <button type="button" className="btn" onClick={themDong}><Icon n="plus" className="ic sm" />Thêm mới</button>}
            <button type="button" className="btn pri" onClick={luuSoDu}>Lưu</button>
          </div>
        </div>
        {tab === 'tk' && canDoi.lech && (
          <DaiCanhBao cb={{ so: Math.max(1, canDoi.cn.length), noiDung: (
            <span><b>Bảng số dư không cân đối Nợ Có tại đơn vị {donViHienTai(s).ten}:</b> tổng dư Nợ {money(canDoi.tong.no)} ≠ tổng dư Có {money(canDoi.tong.co)} (lệch {money(Math.abs(canDoi.tong.no - canDoi.tong.co))}).{' '}
              <button type="button" className="btn ghost sm" style={{ color: 'var(--blue)', fontWeight: 600, padding: '0 4px', height: 'auto' }} onClick={() => setMoCanDoi(true)}>Chi tiết</button></span>
          ) }} />
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '0 0 12px' }}>
          {theData.length > 1 ? (
            dai
          ) : <span />}
          <div className="ds-toolbar-phai">
            <NutExcel onNhap={() => toast('Nhập số dư từ Excel')} onXuat={() => toast(`Đã xuất ${rows.length} dòng ra Excel`)} />
            <NutTuyChinhCot cols={cot.colsDu} an={cot.an} coDinh={coDinh} macDinh={cot.macDinh} dongBang={cot.dongBang} onLuu={cot.luu} onDoRongTuDong={cot.datDoRongTuDong} />
          </div>
        </div>
        {rows.length ? <Table cols={cot.colsHien} rows={dsBang} rowCls={r => r.id != null && r.id === dongMoi ? 'sdb-dong-moi' : ''} sum={sum} onToggleGroup={doiNhom} nhanDem="dòng" doRong={cot.doRong} /> : (
          cardRows.length ? <div className="empty"><b>Không có dòng khớp bộ lọc</b><button type="button" className="btn sm" style={{ marginTop: 10 }} onClick={() => loc0.xoaHet()}>Xoá bộ lọc</button></div>
            : <div className="empty"><b>Chưa có dữ liệu</b></div>
        )}
      </section>
      {moCanDoi && (
        <ThongBao loai="canhBao" nhan="Số dư tài khoản" tieuDe="Cảnh báo không cân đối số dư tài khoản tại các cửa hàng" nutPhu={null} nut={{ ten: 'Đóng', onClick: () => setMoCanDoi(false) }} onDong={() => setMoCanDoi(false)}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr>{['Cửa hàng', 'Tổng dư Nợ', 'Tổng dư Có', 'Lệch'].map((t, i) => <th key={t} style={{ textAlign: i ? 'right' : 'left', padding: '6px 8px', fontWeight: 600, borderBottom: '1px solid var(--line)' }}>{t}</th>)}</tr></thead>
            <tbody>
              {canDoi.cn.length === 0 && <tr><td colSpan={4} style={{ padding: '6px 8px' }} className="muted">Từng cửa hàng đều cân, lệch nằm ở các dòng chưa gắn cửa hàng</td></tr>}
              {canDoi.cn.map(([c, x]) => (
                <tr key={c}>
                  <td style={{ padding: '5px 8px', borderBottom: '1px solid var(--line-2)' }}>{c}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)' }}>{money(x.no)}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)' }}>{money(x.co)}</td>
                  <td style={{ padding: '5px 8px', textAlign: 'right', borderBottom: '1px solid var(--line-2)', color: 'var(--red)' }}>{money(Math.abs(x.no - x.co))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ThongBao>
      )}
      {moCt && <ChiTietSoDu tk={moCt.tk} cn={moCt.cn} tinhChat={heThongTk(s.cheDo).find(t => t.so === moCt.tk)?.tinhChat ?? 'Lưỡng tính'} all={all} setAll={setAll} onDong={() => setMoCt(null)} />}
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

/** Bảng số dư chi tiết chung của một tài khoản (công việc, thành phẩm, hàng hoá, đối tượng) cho từng cửa hàng.
 *  Cột hiện theo cách tài khoản theo dõi chi tiết; Dư Nợ, Dư Có hiện theo tính chất tài khoản. Khai thẳng trên bảng rồi bấm Lưu. */
function ChiTietSoDu({ tk, cn, tinhChat, all, setAll, onDong }: { tk: string; cn: string; tinhChat: string; all: Row[]; setAll: (f: (d: Row[]) => Row[]) => void; onDong: () => void }) {
  const { toast } = useSession()
  const c = chiTietTheoTk(tk)
  const coNo = tinhChat !== 'Dư Có', coCo = tinhChat !== 'Dư Nợ'   // lưỡng tính hiện cả hai cột
  const doiTuong = (tk.startsWith('131') ? KHACH.filter(x => x.ma !== 'KL') : NCC).map(x => ({ v: x.ma, t: `${x.ma} · ${x.ten}` }))
  const hangHoa = [...NVL, ...HANG].map(x => ({ v: x.ma, t: `${x.ma} · ${x.ten}` }))
  const choCv = CONG_VIEC.map(x => ({ v: x.ma, t: `${x.ma} · ${x.ten}` }))
  const choTp = THANH_PHAM.map(x => ({ v: x.ma, t: `${x.ma} · ${x.ten}` }))
  const cung = (r: Row) => r.tk === tk && String(r.cn ?? '') === cn
  // Các cột chi tiết của tài khoản; chọn thẳng từ danh mục ở từng ô trên lưới
  const nguon = [
    ...(c.dt ? [{ k: 'dt', nhan: 'đối tượng', ds: doiTuong }] : []), ...(c.cv ? [{ k: 'cv', nhan: 'công việc', ds: choCv }] : []),
    ...(c.vt ? [{ k: 'hh', nhan: 'hàng hoá', ds: hangHoa }] : []), ...(c.tp ? [{ k: 'tp', nhan: 'thành phẩm', ds: choTp }] : []),
  ]
  const [dong, setDong] = useState<Row[]>(() => all.filter(r => r.loai === 'ct' && cung(r)).map((r, i) => ({ ...r, id: i + 1 })))
  const sua = (id: number, p: Row) => setDong(ds => ds.map(r => r.id === id ? { ...r, ...p } : r))
  const [dongMoi, setDongMoi] = useState<number | null>(null)
  const them = () => { setTim(''); const id = Math.max(0, ...dong.map(r => Number(r.id))) + 1; setDong(ds => [...ds, { id, no: 0, co: 0 }]); setDongMoi(id) }
  useEffect(() => {
    if (dongMoi == null) return
    const tr = document.querySelector<HTMLElement>(`tr[data-dong-moi="${dongMoi}"]`)
    tr?.scrollIntoView({ block: 'nearest' })
    tr?.querySelector<HTMLElement>('button.sel, input')?.focus({ preventScroll: true })
    setDongMoi(null)
  }, [dongMoi])
  const tuSo = (v: string) => {
    const n = Number(v.replace(/\D/g, '')) || 0
    return n && (v.includes('-') || (v.includes('(') && v.includes(')'))) ? -n : n
  }
  // Ô tìm kiếm lọc các dòng; tổng cộng, STT tính trên các dòng đang hiện
  const [tim, setTim] = useState('')
  const nhanCho: Record<string, Map<string, string>> = { dt: new Map(doiTuong.map(x => [x.v, x.t])), cv: new Map(choCv.map(x => [x.v, x.t])), hh: new Map(hangHoa.map(x => [x.v, x.t])), tp: new Map(choTp.map(x => [x.v, x.t])) }
  const giaTri = (r: Row, k: string) => nhanCho[k] ? nhanCho[k].get(String(r[k] ?? '')) ?? '' : String(r[k] ?? '')
  const hien = dong.filter(r => !tim.trim() || fold(nguon.map(n => giaTri(r, n.k)).join(' ')).includes(fold(tim.trim())))
  const no = hien.reduce((a, r) => a + (Number(r.no) || 0), 0), co = hien.reduce((a, r) => a + (Number(r.co) || 0), 0)
  const noTat = dong.reduce((a, r) => a + (Number(r.no) || 0), 0), coTat = dong.reduce((a, r) => a + (Number(r.co) || 0), 0)   // đối chiếu luôn tính đủ mọi dòng
  const soTk = all.filter(r => r.loai === 'tk' && cung(r)).reduce<Tong>((a, r) => ({ no: a.no + (Number(r.no) || 0), co: a.co + (Number(r.co) || 0) }), { no: 0, co: 0 })
  const lech = moTaLech(tk, soTk, { no: noTat, co: coTat })
  const luu = () => {
    const giu = dong.filter(r => r.dt || r.cv || r.hh || r.tp || Number(r.no) || Number(r.co))
    setAll(d => {
      let id = Math.max(0, ...d.map(r => Number(r.id)))
      return [...d.filter(r => !(r.loai === 'ct' && cung(r))), ...giu.map(r => ({ ...r, id: ++id, loai: 'ct', tk, ...(cn ? { cn } : {}), du: (Number(r.no) || 0) - (Number(r.co) || 0) }))]
    })
    toast(`Đã lưu số dư chi tiết TK ${tk}`)
    onDong()
  }
  const chon = (r: Row, k: string, ds: { v: string; t: string }[], nhan: string) =>
    <Select className="inp sm" value={String(r[k] ?? '')} aria-label={nhan} onChange={e => sua(Number(r.id), { [k]: e.target.value })} ds={[{ v: '', t: `Chọn ${nhan.toLowerCase()}` }, ...ds]} />
  const so = (r: Row, k: 'no' | 'co', nhan: string) =>
    <input className="inp sm td-o-so" inputMode="numeric" aria-label={nhan} placeholder="0" value={Number(r[k]) ? money(Number(r[k])) : ''}
      onChange={e => sua(Number(r.id), { [k]: tuSo(e.target.value) })} />
  const nTien = (coNo ? 1 : 0) + (coCo ? 1 : 0), soCot = 3 + nguon.length + nTien   // STT, Tài khoản, các cột chi tiết, cột tiền, nút xoá
  const rongTien = 170
  return (
    <div className="td-phu td-phu-tl sdb-ct-hop" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div className="td-hop-tl" style={{ flex: 'none', width: '67vw', height: '85vh', minWidth: 760, maxWidth: '100%', maxHeight: '100%' }} role="dialog" aria-modal="true" aria-label={`Số dư chi tiết TK ${tk}`}>
        <div className="td-dau">
          <div className="td-dau-chu"><b className="td-tieu-de lon">Số dư chi tiết TK {tk} · {TEN_TK[tk] ?? ''}</b><span>{cn ? `${cn} · ` : ''}{tinhChat}</span></div>
          <button type="button" className="td-nut-dong" aria-label="Đóng" onClick={onDong}><Icon n="x" className="ic sm" /></button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 16px' }}>
          <div className="ds-tim-figma">
            <IconFigmaSearch size={16} />
            <input value={tim} placeholder="Tìm theo tên, mã" aria-label="Tìm kiếm" onChange={e => setTim(e.target.value)} />
          </div>
          <NutExcel onNhap={() => toast(`Nhập số dư chi tiết TK ${tk} từ Excel`)} onXuat={() => toast(`Đã xuất ${hien.length} dòng số dư chi tiết TK ${tk} ra Excel`)} />
        </div>
        <div className="td-tl-cuon">
          <table className="td-tl-bang" style={{ minWidth: 0 }}>
            <thead>
              <tr>
                <th style={{ width: 56 }}>STT</th>
                <th style={{ width: 110 }}>Tài khoản</th>
                {c.dt && <th>Đối tượng</th>}
                {c.cv && <th>Công việc</th>}
                {c.vt && <th>Hàng hoá</th>}
                {c.tp && <th>Thành phẩm</th>}
                {coNo && <th style={{ width: rongTien }}>Dư Nợ</th>}
                {coCo && <th style={{ width: rongTien }}>Dư Có</th>}
                <th style={{ width: 52 }} />
              </tr>
            </thead>
            <tbody>
              {hien.length === 0 && <tr><td colSpan={soCot} className="c muted" style={{ height: 64 }}>{dong.length ? 'Không có dòng khớp bộ lọc' : 'Chưa có số dư chi tiết, bấm Thêm dòng để khai'}</td></tr>}
              {hien.map((r, i) => (
                <tr key={String(r.id)} data-dong-moi={String(r.id)}>
                  <td className="c muted">{i + 1}</td>
                  <td className="td-mau-body">{tk}</td>   {/* mã tài khoản cố định, không sửa ở đây */}
                  {c.dt && <td>{chon(r, 'dt', doiTuong, 'Đối tượng')}</td>}
                  {c.cv && <td>{chon(r, 'cv', choCv, 'Công việc')}</td>}
                  {c.vt && <td>{chon(r, 'hh', hangHoa, 'Hàng hoá')}</td>}
                  {c.tp && <td>{chon(r, 'tp', choTp, 'Thành phẩm')}</td>}
                  {coNo && <td>{so(r, 'no', 'Dư Nợ')}</td>}
                  {coCo && <td>{so(r, 'co', 'Dư Có')}</td>}
                  <td className="c"><button type="button" className="btn ghost sm" title="Xoá dòng" onClick={() => setDong(ds => ds.filter(x => x.id !== r.id))}><Icon n="trash" className="ic sm" /></button></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ fontWeight: 700 }}>
                <td colSpan={2 + nguon.length}>Tổng cộng ({hien.length}{hien.length !== dong.length ? `/${dong.length}` : ''} dòng)</td>
                {coNo && <td className="num">{money(no)}</td>}
                {coCo && <td className="num">{money(co)}</td>}
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="td-chan">
          <span>
            <button type="button" className="btn sm" onClick={them}><Icon n="plus" className="ic sm" />Thêm dòng</button>
            <span style={{ marginLeft: 12, color: lech ? 'var(--red)' : 'var(--green)' }}>{lech ? `Không khớp số dư tài khoản: ${lech}` : `Khớp số dư tài khoản ${tk}`}</span>
          </span>
          <div className="td-chan-nut">
            <button type="button" className="btn td-nut" onClick={onDong}>Đóng</button>
            <button type="button" className="btn pri td-nut" onClick={luu}>Lưu</button>
          </div>
        </div>
      </div>
    </div>
  )
}
