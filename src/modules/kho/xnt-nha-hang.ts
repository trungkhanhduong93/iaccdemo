// Báo cáo xuất nhập tồn nhà hàng 5.2.17 (T1196): như Xuất nhập tồn 5.2.3, tách cột nhập, cột xuất theo từng loại phiếu.
// Tổng nhập, tổng xuất lấy từ xnt() nên từng mặt hàng khớp 5.2.3; thêm hàng sơ chế, bán thành phẩm có phiếu trong kỳ. File dữ liệu: không import index.ts nào
import type { Col, ReportCfg, Row } from '../types'
import type { Goi } from '../../app/plan'
import { CUA_HANG, HANG_SX } from '../../data/mock'
import { money, soLuong } from '../../ui/format'
import { docLocNguon, khoCuaCn, quaLocDong } from '../bao-cao/loc-nguon'
import { tkKhoBan } from '../ban-hang/tk-hang-ban'
import { slTheoLoai, type NguonPhieu } from './bao-cao'
import { xnt } from './data'

/** Nguồn phiếu của một chiều. Loại chính nhận phần còn lại sau khi trừ các loại khác, vì số liệu mẫu của xnt() không cộng từ phiếu */
export interface ChieuKho { nguon: NguonPhieu[]; chinh: string }
export interface NguonXnt { nhap: ChieuKho; xuat: ChieuKho }
type DongXnt = ReturnType<typeof xnt>[number] & { _sx?: boolean }

const khoa = (chieu: 'n' | 'x', i: number) => ({ sl: `sl_${chieu}${i}`, gt: `gt_${chieu}${i}` })
const dsLoai = (c: ChieuKho) => [...new Set(c.nguon.map(n => n.loai))]
const tron3 = (n: number) => Math.round(n * 1000) / 1000

/** Hàng sơ chế, bán thành phẩm có phiếu trong kỳ: 5.2.3 không có nhóm này, nhập xuất cộng thẳng từ phiếu, tồn đầu vừa đủ để không âm.
 *  _sx: chưa có thẻ kho nên màn không gắn liên kết */
function hangSxCoPhieu(nguon: NguonXnt, thang: number, kho: string): DongXnt[] {
  const cong = (c: ChieuKho) => { const m = slTheoLoai(c.nguon, thang, kho); return (ma: string) => tron3(dsLoai(c).reduce((a, l) => a + (m.get(`${ma}|${l}`) ?? 0), 0)) }
  const nhap = cong(nguon.nhap), xuat = cong(nguon.xuat)
  return HANG_SX.map(h => {
    const sln = nhap(h.ma), slx = xuat(h.ma), sl0 = Math.ceil(Math.max(0, slx - sln)), sl1 = tron3(sl0 + sln - slx)
    const gt = (sl: number) => Math.round(sl * h.gia), gt0 = gt(sl0), gtn = gt(sln), gtx = gt(slx)
    return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl0, gt0, sln, gtn, slx, gtx, sl1, gt1: gt0 + gtn - gtx, _sx: true }
  }).filter(h => h.sln || h.slx)
}

/** Ghi số lượng, giá trị từng loại phiếu vào dòng hàng; cộng các loại luôn bằng tổng của chiều đó */
function tachTheoLoai(ds: DongXnt[], nguon: NguonXnt, thang: number, kho: string): Row[] {
  const chieu = (['n', 'x'] as const).map(c => {
    const cf = c === 'n' ? nguon.nhap : nguon.xuat
    return { c, cf, loai: dsLoai(cf), sl: slTheoLoai(cf.nguon, thang, kho) }
  })
  return ds.map(h => {
    const dong: Row = { ...h, khoTk: tkKhoBan(h.ma) }
    for (const { c, cf, loai, sl } of chieu) {
      const tongSl = c === 'n' ? h.sln : h.slx, tongGt = c === 'n' ? h.gtn : h.gtx
      const gia = tongSl ? tongGt / tongSl : 0
      // Phiếu mẫu cộng lại quá 70% tổng thì co đều, để loại nào có phiếu cũng còn số và loại chính không về 0
      const slKhac = loai.reduce((a, l) => a + (l === cf.chinh ? 0 : sl.get(`${h.ma}|${l}`) ?? 0), 0)
      const co = !h._sx && slKhac > tongSl * 0.7 ? tongSl * 0.7 / slKhac : 1
      let conSl = tongSl, conGt = tongGt
      loai.forEach((l, i) => {
        if (l === cf.chinh) return
        const goc = sl.get(`${h.ma}|${l}`) ?? 0
        const v = Math.min(conSl, co === 1 ? tron3(goc) : Math.ceil(goc * co)), k = khoa(c, i), gt = Math.round(v * gia)
        dong[k.sl] = v; dong[k.gt] = gt
        conSl = tron3(conSl - v); conGt -= gt
      })
      const k = khoa(c, loai.indexOf(cf.chinh))
      dong[k.sl] = conSl; dong[k.gt] = conGt
    }
    return dong
  })
}

/** Số lượng xuất từng loại phiếu của mỗi mặt hàng có thẻ kho ở một kho, đã lọc hàng hoá, nhóm hàng hoá (T1201) */
export function tachXuat(nguon: NguonXnt, thang: number, kho: string, loc?: Record<string, string[]>) {
  const f = { ...docLocNguon(loc), kho: [] }
  const ds = xnt(thang, kho).filter(h => quaLocDong(f, h)), loai = dsLoai(nguon.xuat)
  return tachTheoLoai(ds, nguon, thang, kho).map((r, i) => ({ h: ds[i], theoLoai: new Map(loai.map((l, j): [string, number] => [l, r[khoa('x', j).sl] ?? 0])) }))
}

/** Cột số lượng; hàng sơ chế có số lẻ (3,68 kg) nên không làm tròn như tiền; dòng tổng làm tròn cho vừa bản in */
const cotSl = (k: string, t: string, nhom: string): Col => ({ k, t, num: true, nhom, r: x => !x[k] ? '' : x._t || Number.isInteger(x[k]) ? money(x[k]) : soLuong(x[k]) })

/** Cột của một chiều: loại có phát sinh trong kỳ mới có cột.
 *  Giá trị từng loại mặc định ẩn để bản in A4 không tràn chữ, bật ở Tuỳ chỉnh cột */
function cotTheoLoai(nguon: NguonXnt, chieu: 'n' | 'x', rows: Row[]): Col[] {
  const nhom = chieu === 'n' ? 'Nhập trong kỳ' : 'Xuất trong kỳ'
  return dsLoai(chieu === 'n' ? nguon.nhap : nguon.xuat).flatMap((l, i): Col[] => {
    const k = khoa(chieu, i)
    return rows.some(r => r[k.sl]) ? [cotSl(k.sl, l, nhom), { k: k.gt, t: `${l} (giá trị)`, num: true, nhom, an: true }] : []
  })
}

/** Dòng của báo cáo ở một kho, đã lọc hàng hoá, nhóm hàng hoá; dòng cuối là tổng cộng */
export function dongNhaHang(nguon: NguonXnt, thang: number, kho: string, loc?: Record<string, string[]>): Row[] {
  const f = { ...docLocNguon(loc), kho: [] }
  const ds = tachTheoLoai([...xnt(thang, kho), ...hangSxCoPhieu(nguon, thang, kho)].filter(h => quaLocDong(f, h)), nguon, thang, kho)
  const khoaSo = Object.keys(ds[0] ?? {}).filter(k => /^(sl|gt)/.test(k))
  return [...ds, { ten: 'Tổng cộng', ...Object.fromEntries(khoaSo.map(k => [k, tron3(ds.reduce((a, x) => a + x[k], 0))])), _t: 1 }]
}

/** Tk kho lấy ở danh mục hàng hoá, chỉ gói Pro có vì gói khác không dùng tài khoản.
 *  Khoá khoTk, không phải tkKho: chiaCot() chừa cột tkKho rộng hơn, bản in 31 cột bị chật */
export const cotNhaHang = (nguon: NguonXnt, rows: Row[], goi: Goi): Col[] => [
  { k: 'ma', t: 'Mã', cls: 'code', w: 90 }, { k: 'ten', t: 'Tên nguyên vật liệu, hàng hoá' }, { k: 'dvt', t: 'ĐVT', c: true, w: 60 },
  ...(goi === 'PR' ? [{ k: 'khoTk', t: 'Tk kho', c: true, w: 75 }] : []),
  cotSl('sl0', 'SL', 'Đầu kỳ'), { k: 'gt0', t: 'Giá trị', num: true, nhom: 'Đầu kỳ' },
  ...cotTheoLoai(nguon, 'n', rows), cotSl('sln', 'Tổng SL', 'Nhập trong kỳ'), { k: 'gtn', t: 'Tổng giá trị', num: true, nhom: 'Nhập trong kỳ' },
  ...cotTheoLoai(nguon, 'x', rows), cotSl('slx', 'Tổng SL', 'Xuất trong kỳ'), { k: 'gtx', t: 'Tổng giá trị', num: true, nhom: 'Xuất trong kỳ' },
  cotSl('sl1', 'SL', 'Cuối kỳ'), { k: 'gt1', t: 'Giá trị', num: true, nhom: 'Cuối kỳ' },
]

/** Kho đang xem: kho ở ô lọc, chưa chọn thì kho đầu của cửa hàng trên thanh trên (T998) */
export const khoXemNhaHang = (loc: Record<string, string[]> | undefined, cnId?: string) => docLocNguon(loc).kho[0] ?? khoCuaCn(cnId)[0] ?? ''

/** Bản điện thoại: bảng vuốt ngang ở MSoBaoCao; web vẽ ở XuatNhapTon.tsx. _goi ở dòng tổng để dựng cột đúng gói */
export const bcNhaHang = (layNguon: (goi: Goi) => NguonXnt): ReportCfg => ({
  kieu: 'bangke', theoCn: true, tuGopCh: true,
  rows: (thang, cn, loc, _tyLe, goi = 'PR') => dongNhaHang(layNguon(goi), thang, khoXemNhaHang(loc, CUA_HANG.find(c => c.ten === cn)?.id), loc).map(x => x._t ? { ...x, _goi: goi } : x),
  colsTheo: (_cd, rows) => { const goi: Goi = rows.find(x => x._t)?._goi ?? 'PR'; return cotNhaHang(layNguon(goi), rows, goi) },
})
