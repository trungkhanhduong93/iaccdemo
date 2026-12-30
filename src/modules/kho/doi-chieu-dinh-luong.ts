// Đối chiếu xuất kho với định lượng 5.2.5 (T1201, QD161): thực tế xuất = tồn đầu + nhập - xuất ngoài bán hàng - tồn kiểm kê cuối kỳ.
// Tồn đầu, nhập, tồn kiểm kê khớp Báo cáo kiểm kê 5.2.15. Phiếu điều chỉnh sinh từ kiểm kê không tính. File dữ liệu: không import index.ts nào
import type { Col, ReportCfg, Row, VoucherCfg } from '../types'
import type { Goi } from '../../app/plan'
import { CUA_HANG } from '../../data/mock'
import { money, soLuong } from '../../ui/format'
import { chonCuaHang } from '../bao-cao/danh-sach'
import { docLocNguon } from '../bao-cao/loc-nguon'
import type { NguonPhieu } from './bao-cao'
import { mauKk } from './dieu-chinh'
import { tachXuat, type NguonXnt } from './xnt-nha-hang'

/** Loại phiếu xuất tính là bán hàng, xuất theo định lượng của món hoặc theo số lượng bán */
const LOAI_BAN = ['Bán hàng POS', 'Xuất bán hàng', 'Bán nội bộ']
const LOAI_DC = ['Nhập điều chỉnh', 'Xuất điều chỉnh']
const CHUA_KK = 'Chưa kiểm kê'

const lech = (x: Row) => Number(x.cl) > 0 ? '+' : ''
const cot = (k: string, t: string, w: number): Col => ({ k, t, num: true, w, wCung: true, r: x => typeof x[k] === 'number' ? soLuong(x[k]) : x[k] ?? '' })
const cols: Col[] = [
  { k: 'ma', t: 'Mã NVL', cls: 'code', w: 80 }, { k: 'ten', t: 'Tên nguyên vật liệu' }, { k: 'dvt', t: 'ĐVT', c: true, w: 50 }, { k: 'kho', t: 'Kho', w: 140 },
  cot('ton0', 'Tồn đầu', 70), cot('nhap', 'Nhập trong kỳ', 75), cot('xuatKhac', 'Xuất ngoài bán hàng', 80), cot('tonKk', 'Tồn kiểm kê cuối kỳ', 90),
  cot('tt', 'Thực tế xuất', 75), cot('dm', 'Theo định lượng', 80),
  { ...cot('cl', 'Chênh lệch', 80), r: x => typeof x.cl === 'number' ? `${lech(x)}${soLuong(x.cl)}` : '' },
  { k: 'pct', t: 'Tỷ lệ', num: true, w: 65, wCung: true },
  { k: 'gt', t: 'Giá trị chênh lệch', num: true, w: 105, wCung: true, r: x => typeof x.gt === 'number' ? `${lech({ cl: x.gt })}${money(x.gt)}` : '' },
]

/** Chênh lệch kiểm kê (thực tế trừ hệ thống) của từng mặt hàng ở một kho, khoá mã hàng; mặt hàng không có trong phiếu kiểm kê thì không có khoá */
function lechKiemKe(cfgKk: VoucherCfg, thang: number, kho: string): Map<string, number> {
  const kq = new Map<string, number>()
  for (const { r, dong } of mauKk(cfgKk)) {
    const khoKk = String(r._kho || CUA_HANG.find(c => c.ten === r.cn)?.kho[0] || '')
    if (Number(r.thang) !== thang || khoKk !== kho) continue
    for (const d of dong) kq.set(d.ma, (kq.get(d.ma) ?? 0) + (d.tonTt ?? 0) - (d.tonHt ?? 0))
  }
  return kq
}

const tron3 = (n: number) => Math.round(n * 1000) / 1000

export const doiChieuDinhLuong = (layNguon: (goi: Goi) => NguonXnt, cfgKk: () => VoucherCfg): ReportCfg => ({
  kieu: 'bangke', theoCn: true, tuGopCh: true, cols,
  rows: (thang, cn, loc, _tyLe, goi = 'PR') => {
    const bo = (ds: NguonPhieu[]) => ds.filter(n => !LOAI_DC.includes(n.loai))
    const goc = layNguon(goi), nguon: NguonXnt = { nhap: { ...goc.nhap, nguon: bo(goc.nhap.nguon) }, xuat: { ...goc.xuat, nguon: bo(goc.xuat.nguon) } }
    const ch = cn ? [cn] : chonCuaHang(loc ?? {}), locKho = docLocNguon(loc).kho
    const dsKho = CUA_HANG.filter(c => !ch.length || ch.includes(c.ten)).flatMap(c => c.kho).filter(k => !locKho.length || locKho.includes(k))
    const ds = dsKho.flatMap(kho => {
      const kk = lechKiemKe(cfgKk(), thang, kho)
      return tachXuat(nguon, thang, kho, loc).map(({ h, theoLoai }): Row => {
        const dm = tron3(LOAI_BAN.reduce((a, l) => a + (theoLoai.get(l) ?? 0), 0)), xuatKhac = tron3(h.slx - dm)
        const dong = { ma: h.ma, ten: h.ten, dvt: h.dvt, kho, ton0: h.sl0, nhap: h.sln, xuatKhac, dm }
        if (!kk.has(h.ma)) return { ...dong, tonKk: CHUA_KK }
        const tonKk = tron3(h.sl1 + kk.get(h.ma)!), tt = tron3(h.sl0 + h.sln - xuatKhac - tonKk), cl = tron3(tt - dm)
        return { ...dong, tonKk, tt, cl, pct: dm ? `${(cl / dm * 100).toFixed(1).replace('.', ',')}%` : '', gt: Math.round(cl * (h.slx ? h.gtx / h.slx : 0)) }
      })
    })
    return [...ds, { ten: 'Tổng cộng', gt: ds.reduce((a, x) => a + (x.gt ?? 0), 0), _t: 1 }]
  },
})
