// Lõi đồng bộ IVT cho phân hệ Kho gói Plus, Pro (T1211): gộp nhóm phiếu tiền/mua/bán và nhóm phiếu kho
import type { Goi } from '../../app/plan'
import type { PhanHeKhoa } from '../../data/mock'
import { daKhoaSoPh, khoaSoDenPh } from '../../app/khoa-so'
import { goiHienTaiNgoai } from '../../app/session'
import { laDaXoa, phieuPhien } from '../../ui/generic/daXoa'
import type { LoaiIvtKho, NhomIvt, PhieuIvtKho } from './ivt-kieu'
import { NHOM_KHO } from './ivt-phieu-kho'
import { NHOM_TIEN, maMuaChoCuaTt } from './ivt-phieu-tien'

export interface LocIvtKho { tu: Date; den: Date; chon: string[]; loai: string[] }
export type PhieuChoIvt = PhieuIvtKho & { lyDo: string; khoaSo: boolean }

/** 14 loại chứng từ IVT theo đúng thứ tự bảng thiết kế */
export const LOAI_IVT_KHO: { v: LoaiIvtKho; t: string; phu: string; pro?: boolean }[] = [
  { v: 'nm', t: 'Nhập mua', phu: 'Về: Mua hàng' },
  { v: 'ndc', t: 'Nhập điều chuyển', phu: 'Về: Nhập điều chuyển' },
  { v: 'ncb', t: 'Nhập chế biến', phu: 'Về: Nhập sản phẩm', pro: true },
  { v: 'nsc', t: 'Nhập sơ chế', phu: 'Về: Nhập sơ chế', pro: true },
  { v: 'nk', t: 'Nhập khác', phu: 'Về: Nhập kho' },
  { v: 'tra', t: 'Trả nhà cung cấp', phu: 'Về: Trả lại hàng mua' },
  { v: 'ban', t: 'Xuất bán hàng', phu: 'Về: Bán hàng, Xuất kho bán hàng' },
  { v: 'xdc', t: 'Xuất điều chuyển', phu: 'Về: Xuất điều chuyển' },
  { v: 'xcb', t: 'Xuất chế biến', phu: 'Về: Xuất sản xuất', pro: true },
  { v: 'xsc', t: 'Xuất sơ chế', phu: 'Về: Xuất sơ chế', pro: true },
  { v: 'xh', t: 'Xuất huỷ', phu: 'Về: Xuất huỷ' },
  { v: 'xk', t: 'Xuất khác', phu: 'Về: Xuất khác' },
  { v: 'kk', t: 'Kiểm kê', phu: 'Về: Kiểm kê' },
  { v: 'tt', t: 'Thanh toán công nợ', phu: 'Về: Chi tiền mặt, Chi ngân hàng' },
]

const LOAI_PRO = new Set<LoaiIvtKho>(LOAI_IVT_KHO.filter(x => x.pro).map(x => x.v))
/** Thứ tự xử lý: nhập mua trước, xuất trước nhập cùng cặp, thanh toán công nợ sau cùng */
const THU_TU_XU_LY: LoaiIvtKho[] = ['nm', 'xdc', 'xcb', 'xsc', 'ban', 'xh', 'xk', 'tra', 'ndc', 'ncb', 'nsc', 'nk', 'kk', 'tt']

const phanHeKhoa = (loai: LoaiIvtKho): readonly PhanHeKhoa[] => {
  if (loai === 'nm' || loai === 'tra') return ['mb', 'kho']
  if (loai === 'ban') return ['mb', 'kho', 'tien']
  if (loai === 'tt') return ['tien']
  return ['kho']
}

const ngaySo = (n: string) => {
  const [d, m, y] = n.split('/').map(Number)
  return new Date(y, m - 1, d).getTime()
}
const dauNgay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

const tatCaNhom = (): NhomIvt[] => [NHOM_TIEN, NHOM_KHO]
const tatCaPhieu = (): { p: PhieuIvtKho; nhom: NhomIvt }[] =>
  tatCaNhom().flatMap(nhom => nhom.ds.map(p => ({ p, nhom })))

const dangCho = new Map<string, 'khoa' | 'lyDo'>()

const lyDoKhoaSo = (p: PhieuIvtKho) => {
  const k = khoaSoDenPh(p.cn, phanHeKhoa(p.loai))
  const cuoi = new Date(k.nam, k.thang, 0).getDate()
  return `Kỳ đã khoá sổ tới ${String(cuoi).padStart(2, '0')}/${String(k.thang).padStart(2, '0')}/${k.nam}`
}

/** Danh sách phiếu IVT đang chờ đồng bộ, tính lại lý do tại thời điểm gọi */
export function phieuIvtKhoCho(goi: Goi = goiHienTaiNgoai()): PhieuChoIvt[] {
  const ra: PhieuChoIvt[] = []
  for (const { p, nhom } of tatCaPhieu()) {
    if (!dangCho.has(p.ma)) continue
    if (goi !== 'PR' && LOAI_PRO.has(p.loai)) continue
    if (daKhoaSoPh(p.ngay, p.cn, phanHeKhoa(p.loai))) {
      ra.push({ ...p, lyDo: lyDoKhoaSo(p), khoaSo: true })
      continue
    }
    const ly = nhom.lyDoCho?.(p)
    if (ly) {
      ra.push({ ...p, lyDo: ly, khoaSo: false })
      continue
    }
    const maMua = p.loai === 'tt' && dangCho.get(p.ma) === 'lyDo' ? maMuaChoCuaTt(p.ma) : undefined
    ra.push({ ...p, lyDo: maMua ? `Phiếu mua ${maMua} đã về` : 'Đã mở khoá sổ', khoaSo: false })
  }
  return ra
}

/** Đồng bộ các loại phiếu IVT về Accounting theo bộ lọc, trả danh sách phiếu vừa vào sổ và phiếu đang chờ */
export function dongBoIvtKho(
  loc: LocIvtKho,
  lamLai: boolean,
  ai: string,
  goi: Goi = goiHienTaiNgoai(),
): { da: PhieuIvtKho[]; cho: PhieuChoIvt[] } {
  const tu = dauNgay(loc.tu), den = dauNgay(loc.den)
  const loaiHopLe = new Set(loc.loai.filter(l => goi === 'PR' || !LOAI_PRO.has(l as LoaiIvtKho)))
  const chon = tatCaPhieu()
    .filter(({ p }) => loaiHopLe.has(p.loai) && loc.chon.includes(p.cn) && ngaySo(p.ngay) >= tu && ngaySo(p.ngay) <= den)
    .sort((a, b) => THU_TU_XU_LY.indexOf(a.p.loai) - THU_TU_XU_LY.indexOf(b.p.loai))

  const da: PhieuIvtKho[] = []
  for (const { p, nhom } of chon) {
    const man = nhom.man[p.loai]
    if (!man) continue
    const id = `ivt-${p.ma}`, daCo = Boolean(phieuPhien(man, id)), daXoa = laDaXoa(man, id)
    if (daCo && !lamLai) continue
    if (daKhoaSoPh(p.ngay, p.cn, phanHeKhoa(p.loai))) {
      if (!daCo || daXoa) dangCho.set(p.ma, 'khoa')
      continue
    }
    if (nhom.lyDoCho?.(p)) {
      if (!daCo || daXoa) dangCho.set(p.ma, 'lyDo')
      continue
    }
    nhom.vaoSo(p, ai)
    dangCho.delete(p.ma)
    da.push(p)
  }
  return { da, cho: phieuIvtKhoCho(goi) }
}
