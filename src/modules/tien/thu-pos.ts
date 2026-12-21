// Phiếu thu tự sinh khi kéo đơn POS từ FABi về (mẫu): đơn đã thanh toán tại quầy (tiền mặt, chuyển khoản, thẻ) có phiếu thu bên Thu chi,
// đơn App giao đồ ăn chưa thu (nền tảng đối soát sau) nên không có. Chỉ sinh cho vài ngày cuối của dữ liệu mẫu để danh sách Thu chi không quá dài.
// Chứng từ Bán hàng POS giữ _ctTt, phiếu thu trỏ về chứng từ qua _thamChieu và tới phiếu xuất kho định lượng qua _thamChieuThem.
import type { Row } from '../types'
import { CUA_HANG, DAILY, cnTen } from '../../data/mock'
import { dmy, pad } from '../../ui/format'
import { DS_QUY_TIEN_112 } from '../danh-muc/data'
import { xuatTheoDinhLuong } from '../ban-hang/xuat-kho-ban'
import { donChuaThu, donPosCua, dongCuaPhieu, giamThuePhieu, soFabi, soXb, theoDon, type XPos } from '../ban-hang/ChungTuBanHang'

/** Số ngày cuối của dữ liệu mẫu có phiếu thu tự sinh */
const SO_NGAY_CO_PHIEU_THU = 1
const TEN: Record<string, string> = { thu: 'Thu tiền mặt', bc: 'Thu ngân hàng' }

interface Thu { id: string; so: string; loai: string; idx: string; p: XPos }
let daTinh: Map<string, Thu> | undefined

function tinh(): Map<string, Thu> {
  if (daTinh) return daTinh
  const ds = DAILY.filter(x => x.date.getMonth() >= 8).slice().reverse().flatMap(x => theoDon(x).reverse())   // cùng thứ tự với màn Bán hàng POS: chỉ số là id chứng từ
  const cuoi = DAILY.reduce((a, x) => (x.date > a ? x.date : a), DAILY[0].date)
  const tu = new Date(cuoi.getFullYear(), cuoi.getMonth(), cuoi.getDate() - (SO_NGAY_CO_PHIEU_THU - 1))
  const co = ds.map((p, i) => ({ p, idx: String(i) }))
    .filter(({ p }, i) => !donChuaThu(p, i) && p.date >= tu && (p.tm > 0 || p.ck > 0 || p.the > 0))   // đơn chưa thu (nháp, app, ghi nợ) không có phiếu thu
    .sort((a, b) => a.p.date.getTime() - b.p.date.getTime() || a.p.gio.localeCompare(b.p.gio) || a.p.seed.localeCompare(b.p.seed))
  const dem = new Map<string, number>()
  const ra = new Map<string, Thu>()
  co.forEach(({ p, idx }) => {
    const loai = p.tm > 0 ? 'thu' : 'bc'
    const tienTo = `${loai === 'thu' ? 'PT' : 'BC'}${String(p.date.getFullYear()).slice(2)}${pad(p.date.getMonth() + 1)}-`
    const k = (dem.get(tienTo) ?? 3000) + 1   // từ 3001 để khỏi trùng phiếu thu mẫu khác
    dem.set(tienTo, k)
    ra.set(idx, { id: `tt-pos-${idx}`, so: `${tienTo}${pad(k, 4)}`, loai, idx, p })
  })
  return daTinh = ra
}

/** Phiếu thu của chứng từ Bán hàng POS theo id chứng từ; không có là đơn chưa thu */
export const thuPosCua = (idx: string): { id: string; so: string; loai: string } | undefined => {
  const t = tinh().get(idx)
  return t && { id: t.id, so: t.so, loai: t.loai }
}

/** Phiếu thu mẫu bên Thu chi */
export function phieuThuPos(tyLe: boolean, coXdl = true): Row[] {   // Standard đánh số phiếu xuất kho theo cách khác nên không tham chiếu sang
  return [...tinh().values()].map(({ id, so, loai, idx, p }) => {
    const ngay = dmy(p.date), tien = tyLe ? p.dt - giamThuePhieu(p) : p.dt + p.vat
    const dg = `Thu tiền bán hàng theo ${soXb(p.seed)}`, ly = 'Thu tiền bán hàng'
    const dt = donPosCua(p).khach?.ten ?? 'Khách lẻ POS'
    const ch = CUA_HANG.find(c => cnTen(p.cn) === c.ten)
    const xdl = coXdl && dongCuaPhieu(p).some(m => xuatTheoDinhLuong(m.ma))
      ? [{ so: `XBH${String(p.date.getFullYear()).slice(2)}${pad(p.date.getMonth() + 1)}-${pad(Number(idx) + 1, 4)}`, to: `/app/ban-hang/5-1-2/${idx}` }] : []
    const quy = loai === 'thu' ? `Quỹ tiền mặt ${ch?.ngan ?? ''}`.trim() : (DS_QUY_TIEN_112.find(q => q.ma === 'NH01')?.ten ?? '')
    return { id, so, loai, tenLoai: TEN[loai], ngay, gio: p.gio, thang: p.date.getMonth() + 1, cn: cnTen(p.cn), doiTuong: dt, dienGiai: dg,
      tien, thue: 0, tong: tien, nguon: 'FABi', tt: 'ghi', _quy: quy, _lyDo: ly, _ghiChu: dg,
      _thamChieu: soXb(p.seed), _maHdPos: soFabi(`fabi-${p.seed}`), _thamChieuDi: `/app/ban-hang/3-1-1/${idx}`, ...(xdl.length ? { _thamChieuThem: xdl } : {}),
      _dong: [{ ma: '', ten: dg, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly, dt, km: '', cv: '' }] } as Row
  }).reverse()
}
