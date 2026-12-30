// Phiếu thu tự sinh khi kéo đơn POS từ FABi về (mẫu): đơn đã thanh toán tại quầy (tiền mặt, chuyển khoản, thẻ) có phiếu thu bên Thu chi,
// đơn App giao đồ ăn có phiếu thu ngân hàng khi sàn đã đối soát, chưa đối soát thì không có (T1115). Sinh cho mọi đơn trong danh sách Bán hàng POS (T1112).
// Chứng từ Bán hàng POS giữ _ctTt, phiếu thu trỏ về chứng từ qua _thamChieu và tới phiếu xuất kho định lượng qua _thamChieuThem.
import type { Row } from '../types'
import { CUA_HANG, DAILY, cnTen } from '../../data/mock'
import { dmy, pad } from '../../ui/format'
import { DS_QUY_TIEN_112 } from '../danh-muc/data'
import { posXuatKho } from '../ban-hang/xuat-kho-ban'
import { phienGiamVat } from '../ban-hang/giam-thue'
import { lanDoiDanhMuc } from '../../ui/generic/danhMucStore'
import { donChuaThu, donPosCua, dongCuaPhieu, giamThuePhieu, khachBillCua, soXb, theoDon, type XPos } from '../ban-hang/ChungTuBanHang'
import { soFabi } from '../ban-hang/so-fabi'

const TEN: Record<string, string> = { thu: 'Thu tiền mặt', bc: 'Thu ngân hàng' }
const LY_DO = 'Thu tiền bán hàng'

interface Thu { id: string; so: string; loai: string; idx: string; p: XPos }
let daTinh: Map<string, Thu> | undefined
let donPos: XPos[] | undefined
const daLap = new Map<string, { phien: unknown; lanDm: number; ds: Row[] }>()
const ngayCache = new Map<number, { ngay: string; yyMm: string; thang: number }>()
let chNgan: Map<string, string> | undefined
let quyNh01: string | undefined

const thongTinNgay = (d: Date) => {
  const k = d.getTime()
  let v = ngayCache.get(k)
  if (!v) {
    v = { ngay: dmy(d), yyMm: `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}`, thang: d.getMonth() + 1 }
    ngayCache.set(k, v)
  }
  return v
}

/** Mọi đơn POS của màn Bán hàng POS 3.1.1, cùng thứ tự với màn: chỉ số trong mảng là id chứng từ */
export const dsDonPos = (): XPos[] => donPos ??= DAILY.filter(x => x.date.getMonth() >= 8).slice().reverse().flatMap(x => theoDon(x).reverse())

function tinh(): Map<string, Thu> {
  if (daTinh) return daTinh
  const co = dsDonPos().map((p, i) => ({ p, idx: String(i) }))
    .filter(({ p }, i) => !donChuaThu(p, i) && (p.tm > 0 || p.ck > 0 || p.the > 0 || p.app > 0))   // đơn chưa thu (nháp, ghi nợ) không có phiếu thu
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
  const khoa = `${tyLe}|${coXdl}`
  const phien = phienGiamVat(), lanDm = lanDoiDanhMuc()   // đổi đơn vị, gói, mức giảm thuế, danh mục hàng thì lập lại
  const co = daLap.get(khoa)
  if (co && co.phien === phien && co.lanDm === lanDm) return co.ds.slice()
  chNgan ??= new Map(CUA_HANG.map(c => [c.ten, c.ngan]))
  quyNh01 ??= DS_QUY_TIEN_112.find(q => q.ma === 'NH01')?.ten ?? ''
  const xdlMa = new Map<string, boolean>()
  const laXdl = (ma?: string) => {
    const k = ma ?? ''
    let v = xdlMa.get(k)
    if (v === undefined) { v = posXuatKho(ma); xdlMa.set(k, v) }
    return v
  }
  const ra = [...tinh().values()].map(({ id, so, loai, idx, p }) => {
    const { ngay, yyMm, thang } = thongTinNgay(p.date)
    const tien = tyLe ? p.dt - giamThuePhieu(p) : p.dt + p.vat
    const xb = soXb(p.seed), dg = `Thu tiền bán hàng theo ${xb}`
    const dt = p.app > 0 ? khachBillCua(p, Number(idx)) : donPosCua(p).khach?.ten ?? 'Khách lẻ POS'   // đơn App: sàn trả tiền (T1115)
    const cn = cnTen(p.cn)
    const quy = loai === 'thu' ? `Quỹ tiền mặt ${chNgan!.get(cn) ?? ''}`.trim() : quyNh01!
    const row: Row = { id, so, loai, tenLoai: TEN[loai], ngay, gio: p.gio, thang, cn, doiTuong: dt, dienGiai: dg,
      tien, thue: 0, tong: tien, nguon: 'FABi', tt: 'ghi', _quy: quy, _lyDo: LY_DO, _ghiChu: dg,
      _thamChieu: xb, _maHdPos: soFabi(`fabi-${p.seed}`), _thamChieuDi: `/app/ban-hang/3-1-1/${idx}`,
      _dong: [{ ma: '', ten: dg, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly: LY_DO, dt, km: '', cv: '' }] }
    if (coXdl && dongCuaPhieu(p).some(m => laXdl(m.ma))) {
      row._thamChieuThem = [{ so: `XBH${yyMm}-${pad(Number(idx) + 1, 4)}`, to: `/app/ban-hang/5-1-2/${idx}` }]
    }
    return row
  }).reverse()
  daLap.set(khoa, { phien, lanDm, ds: ra })
  return ra.slice()
}
