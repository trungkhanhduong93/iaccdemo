// Khoá sổ gói Pro (T478, QD160): trạng thái, chữ, bước kiểm tra dùng chung cho màn web (KhoaSoPro.tsx) và điện thoại (MKhoaSo.tsx).
// Mốc khoá lưu theo từng cặp cửa hàng, phân hệ. Cách khoá chỉ quyết định mỗi lần khoá bao nhiêu cặp, nên đổi cách khoá giữ nguyên tháng đã khoá.
import { useEffect, useState } from 'react'
import { cachKhoaCua, quyenKhoaSoCua, type CachKhoa } from '../../app/khoa-so'
import { useSession } from '../../app/session'
import {
  CUA_HANG, HANG, KHOA_SO_PH, KY_MO, LICH_SU_KHOA_SO, PHAN_HE_KHOA, ghiLichSuKhoa, khoaSoPhanHe, kyTruoc,
  type CuaHang, type KyKhoa, type LichSuKhoaSo, type PhanHeKhoa,
} from '../../data/mock'
import { demPhieu } from '../../ui/generic/daXoa'
import { moneyD } from '../../ui/format'
import { tinhToanTongQuan } from '../home/chiSo'
import { soLieuKiemKe } from '../home/khoStandard'
import { tonQuyTheoSo } from '../home/LichSuQuy'
import { giaVonBq } from '../kho/tinh-gia-von/giaVonBq'
import { lanTinh, theCuaCh } from '../tscd/kho-ts'
import { MAN_CTK } from './ket-chuyen/sinh'
import { nhanKy, thangCuaNam } from './KhoaSoStandard'

export type PhKhoa = (typeof PHAN_HE_KHOA)[number]
export const DS_PH: PhKhoa[] = [...PHAN_HE_KHOA]
export const soKy = (k: KyKhoa) => k.nam * 100 + k.thang
export const TEN_CACH: Record<CachKhoa, string> = { ch: 'theo cửa hàng', mst: 'theo MST', 'ph-mst': 'theo phân hệ, toàn bộ MST', 'ph-ch': 'theo phân hệ, từng cửa hàng' }
export const GIOI_THIEU: Record<CachKhoa, string> = {
  ch: 'Khoá một cửa hàng thì chọn cửa hàng đó; khoá, mở khoá nhiều cửa hàng cùng lúc thì dùng Khoá sổ hàng loạt, Mở khoá hàng loạt.',
  mst: 'Mỗi lần khoá áp dụng cho mọi cửa hàng của MST.',
  'ph-mst': 'Chọn phân hệ cần khoá, áp dụng cho mọi cửa hàng của MST. Tổng hợp khoá sau cùng.',
  'ph-ch': 'Chọn cửa hàng và phân hệ cần khoá. Tổng hợp khoá sau cùng.',
}
export const theoPh = (c: CachKhoa) => c === 'ph-mst' || c === 'ph-ch'
export const theoCh = (c: CachKhoa) => c === 'ch' || c === 'ph-ch'
const MST = 'Toàn bộ MST'
export const tenChs = (chs: CuaHang[]) => chs.length === CUA_HANG.length ? MST : chs.map(c => c.ten).join(', ')
export const tenPhs = (phs: PhKhoa[]) => phs.length === DS_PH.length ? 'Tất cả' : phs.map(p => p.ten).join('; ')
export const phamVi = (cach: CachKhoa, chs: CuaHang[], phs: PhKhoa[]) =>
  `${tenChs(chs)}${theoPh(cach) ? `, ${phs.length === DS_PH.length ? 'tất cả phân hệ' : `phân hệ ${tenPhs(phs)}`}` : ''}`

const moc = (c: CuaHang, p: PhKhoa) => soKy(KHOA_SO_PH[c.id][p.k])
const caps = (chs: CuaHang[], phs: PhKhoa[]) => chs.flatMap(c => phs.map(p => moc(c, p)))

export type TtPro = 'khoa' | 'mo' | 'phan' | 'chua'
export interface DongKhoa { k: KyKhoa; tt: TtPro; chu: string; mau: string; nguoi?: LichSuKhoaSo; moDuoc: boolean; cho: PhKhoa[] }

/** Phân hệ phải khoá trước khi khoá Tổng hợp: chưa khoá tới tháng k và không nằm trong lần khoá này */
export const thieuTruocTh = (chs: CuaHang[], phs: PhKhoa[], k: KyKhoa) =>
  phs.some(p => p.k === 'th') ? DS_PH.filter(p => !phs.includes(p) && chs.some(c => moc(c, p) < soKy(k))) : []
/** Mở khoá phân hệ khác thì Tổng hợp từ tháng đó mở theo */
export const keoTheoTh = (chs: CuaHang[], phs: PhKhoa[], k: KyKhoa) =>
  phs.length > 0 && !phs.some(p => p.k === 'th') && chs.some(c => moc(c, DS_PH[DS_PH.length - 1]) >= soKy(k))

/** Các tháng còn khoá được, mới nhất trước; các tháng đang khoá mở lại được (tối đa 12) */
export function kyKhoaDuoc(chs: CuaHang[], phs: PhKhoa[]): KyKhoa[] {
  const ds = caps(chs, phs), ra: KyKhoa[] = []
  if (ds.length) for (let k = kyTruoc(KY_MO); soKy(k) > Math.min(...ds); k = kyTruoc(k)) ra.push(k)
  return ra
}
export function kyMoDuoc(chs: CuaHang[], phs: PhKhoa[]): KyKhoa[] {
  const ds = caps(chs, phs), ra: KyKhoa[] = []
  if (ds.length) for (let k = { nam: Math.floor(Math.max(...ds) / 100), thang: Math.max(...ds) % 100 }; ra.length < 12; k = kyTruoc(k)) ra.push(k)
  return ra
}
/** Các tháng trước tháng k còn chưa khoá, khoá tháng k thì khoá luôn */
export function thangTruocChuaKhoa(chs: CuaHang[], phs: PhKhoa[], k: KyKhoa): KyKhoa[] {
  const ra = kyKhoaDuoc(chs, phs).filter(x => soKy(x) < soKy(k))
  return ra.reverse()
}
/** Phân hệ của lần khoá: bỏ phân hệ mọi cửa hàng đã khoá tới tháng k */
export const phCanKhoa = (chs: CuaHang[], phs: PhKhoa[], k: KyKhoa) => phs.filter(p => chs.some(c => moc(c, p) < soKy(k)))

function lanKhoa(chs: CuaHang[], phs: PhKhoa[], k: KyKhoa) {
  return LICH_SU_KHOA_SO.find(x => x.ky === nhanKy(k) && x.viec === 'Khoá sổ'
    && (!x.ch || x.ch === 'Tất cả cửa hàng' || chs.some(c => x.ch === c.ten || x.ch!.split(', ').includes(c.ngan)))
    && (!x.ph || phs.some(p => x.ph!.split('; ').includes(p.ten))))
}

export function useKhoaSoPro() {
  const { s, set, toast } = useSession()
  const [, veLai] = useState(0)
  const [nam, setNam] = useState(KY_MO.nam)
  const [chId, setChId] = useState(() => (CUA_HANG.find(c => c.id === s.cuaHang) ?? CUA_HANG[0]).id)
  const [ph, setPh] = useState<PhanHeKhoa | 'all'>('all')
  const [loc, setLoc] = useState('all')
  useEffect(() => {
    const on = () => veLai(x => x + 1)
    window.addEventListener('iacc-khoa-so', on)
    return () => window.removeEventListener('iacc-khoa-so', on)
  }, [])
  const cach = cachKhoaCua(s), quyen = quyenKhoaSoCua(s)
  const chs = theoCh(cach) ? CUA_HANG.filter(c => c.id === chId) : CUA_HANG
  const phs = theoPh(cach) && ph !== 'all' ? DS_PH.filter(p => p.k === ph) : DS_PH
  const ds = caps(chs, phs), min = Math.min(...ds), max = Math.max(...ds)
  const dong: DongKhoa[] = thangCuaNam(nam).map(k => {
    const n = soKy(k)
    const tt: TtPro = n <= min ? 'khoa' : n === soKy(KY_MO) ? 'mo' : n <= max ? 'phan' : 'chua'
    const nPh = theoPh(cach) && ph === 'all' ? DS_PH.filter(p => chs.every(c => moc(c, p) >= n)).length : 0
    return {
      k, tt,
      chu: tt === 'khoa' ? 'Đã khoá' : tt === 'mo' ? 'Đang mở' : tt === 'chua' ? 'Chưa khoá' : nPh ? `Đã khoá ${nPh}/${DS_PH.length} phân hệ` : 'Khoá một phần',
      mau: tt === 'khoa' ? 'ok' : tt === 'mo' ? 'info' : tt === 'phan' || soKy(kyTruoc(k)) === max ? 'warn' : '',
      nguoi: tt === 'khoa' ? lanKhoa(chs, phs, k) : undefined,
      moDuoc: n === min && min === max,
      cho: thieuTruocTh(chs, phs, k),
    }
  })
  const laChua = (d: DongKhoa) => d.tt === 'chua' || d.tt === 'phan'
  const chips = [
    { k: 'all', ten: 'Tất cả', mau: 'var(--blue)', so: dong.length },
    { k: 'chua', ten: 'Chưa khoá sổ', mau: 'var(--amber)', so: dong.filter(laChua).length },
    { k: 'khoa', ten: 'Đã khoá sổ', mau: 'var(--green)', so: dong.filter(d => d.tt === 'khoa').length },
  ]
  return {
    s, toast, cach, quyen, nam, setNam, chId, setChId, ph, setPh, loc, setLoc, chs, phs, chips, laChua,
    hien: dong.filter(d => loc === 'all' || (loc === 'chua' ? laChua(d) : d.tt === 'khoa')),
    khoa: (c: CuaHang[], p: PhKhoa[], k: KyKhoa) => khoaSoPhanHe(c.map(x => x.id), p.map(x => x.k), k, false, 'Khoá sổ', s.ten),
    moKhoa: (c: CuaHang[], p: PhKhoa[], k: KyKhoa, lyDo: string) => khoaSoPhanHe(c.map(x => x.id), p.map(x => x.k), k, true, `Mở khoá, lý do: ${lyDo}`, s.ten),
    doiCach: (moi: CachKhoa) => {
      if (moi === cach) return
      set({ cachKhoa: { ...s.cachKhoa, [s.donVi]: moi } })
      setPh('all')
      ghiLichSuKhoa([{ ky: '—', ch: 'Tất cả cửa hàng', viec: `Đổi cách khoá: ${TEN_CACH[cach]} sang ${TEN_CACH[moi]}` }], s.ten)
      toast(`Đã đổi sang khoá ${TEN_CACH[moi]}`)
    },
  }
}
export type KhoaSoPro = ReturnType<typeof useKhoaSoPro>

export interface BuocKhoa { xong: boolean; ten: string; phu: string; to: string }
/** Bước kiểm tra trước khi khoá của các phân hệ sắp khoá. Bước chưa xong chỉ cảnh báo, vẫn khoá được */
export function dsBuocKhoa(q: KhoaSoPro, chs: CuaHang[], phs: PhKhoa[], ky: KyKhoa): BuocKhoa[] {
  const ids = chs.map(c => c.id), { s } = q
  const buoc: Record<PhanHeKhoa, () => BuocKhoa[]> = {
    tien: () => {
      const phieuCho: number = 3   // dữ liệu mẫu như màn gói Standard: phiếu thu, chi FABi chưa map phương thức thanh toán
      return [
        { xong: true, ten: 'Đối chiếu tồn quỹ cuối tháng', phu: `Tồn quỹ ${moneyD(tonQuyTheoSo(ky.thang, ids).reduce((a, r) => a + r.cuoi, 0))}`, to: `/app/trang-chu/lich-su-quy?quy=tat-ca&thang=${ky.thang}` },
        { xong: phieuCho === 0, ten: 'Phiếu thu, chi FABi chờ xử lý', phu: phieuCho ? `Còn ${phieuCho} phiếu chờ gán phương thức thanh toán` : 'Không còn phiếu chờ gán phương thức thanh toán', to: '/app/danh-muc/1-12?tich=1' },
      ]
    },
    mb: () => [{ xong: true, ten: 'Chứng từ bán hàng, mua hàng chưa ghi sổ', phu: 'Không còn phiếu nào', to: '/app/ban-hang/3-1-2' }],   // dữ liệu mẫu
    kho: () => {
      const kk = soLieuKiemKe(ky.thang, new Set(chs.map(c => c.ten)))
      const chuaGv = HANG.filter(h => giaVonBq(h.ma, `01/${ky.thang}/${ky.nam}`) === undefined).length
      return [
        { xong: !kk.chuaKiem.length, ten: 'Kiểm kê cuối tháng', phu: kk.chuaKiem.length ? `Chưa kiểm kê: ${kk.chuaKiem.join(', ')}` : `Đã kiểm kê, lệch ${kk.thieu + kk.thua} mặt hàng`, to: '/app/kho/5-1-10' },
        { xong: !chuaGv, ten: 'Tính giá vốn', phu: chuaGv ? `Còn ${chuaGv} mặt hàng chưa có giá vốn` : 'Đã tính', to: '/app/kho/5-1-7' },
      ]
    },
    ts: () => {
      const pb = tinhToanTongQuan(ky.thang === KY_MO.thang ? 'thang-nay' : 'thang-truoc', ids, s.cheDo, ky.thang).cpPhanBo
      const chuaKh = chs.filter(c => !lanTinh(ky, c.id) && theCuaCh(ky, c.id).du.length > 0)
      return [
        { xong: true, ten: 'Phân bổ chi phí trong tháng', phu: `Đã phân bổ ${moneyD(pb)}`, to: '/app/ccdc/8-1-1' },
        { xong: !chuaKh.length, ten: 'Tính khấu hao', phu: chuaKh.length ? `Chưa tính: ${chuaKh.map(c => c.ten).join(', ')}` : 'Đã tính', to: '/app/tscd/7-1-3' },
      ]
    },
    thue: () => [{ xong: true, ten: 'Tờ khai thuế GTGT', phu: 'Đã lập', to: '/app/thue/6-2-3' }],   // dữ liệu mẫu
    th: () => {
      const daKc = demPhieu(MAN_CTK, r => Boolean(r._kc) && String(r.ngay).endsWith(`/${String(ky.thang).padStart(2, '0')}/${ky.nam}`)) > 0
      return [{ xong: daKc, ten: 'Kết chuyển cuối kỳ', phu: daKc ? 'Đã chạy' : 'Chưa chạy', to: '/app/tong-hop/10-1-5' }]
    },
  }
  return phs.flatMap(p => buoc[p.k]())
}
export const lichSuPro = () => LICH_SU_KHOA_SO.map(x => ({ ...x, ch: !x.ch || x.ch === 'Tất cả cửa hàng' ? MST : x.ch, ph: x.ph ?? 'Tất cả' }))
