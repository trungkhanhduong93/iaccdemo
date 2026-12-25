// Báo cáo bán hàng theo món và báo cáo doanh thu theo ngày, tính từ DAILY tháng 9/2026
import type { Col, Row } from '../types'
import { CUA_HANG, HANG, daysOf } from '../../data/mock'
import { dm, dauThap } from '../../ui/format'
import { giamThuePhieu } from './ChungTuBanHang'
import { dongBan, tienDong } from './bao-cao'
import { giaVonBq, tienVon } from '../kho/tinh-gia-von/giaVonBq'


const COT_CONG = ['sl', 'thanh', 'giam', 'ck', 'phiDv', 'dtTt', 'thue', 'giamThue', 'tong', 'tienVon', 'lg'] as const
/** Đơn giá vốn = tiền vốn / số lượng; lãi gộp = doanh thu trước thuế − tiền vốn. Chưa tính giá vốn thì coi là 0 */
const chotVon = (r: Row): Row => ({ ...r, gia: r.sl ? Math.round(r.tienVon / r.sl) : 0, tl: (r.dtTt ? r.lg / r.dtTt * 100 : 0).toFixed(1).replace('.', dauThap()) + '%' })

export const baoCaoBanHang = {
  cols: [{ k: 'ma', t: 'Mã món', cls: 'code' }, { k: 'ten', t: 'Tên món' }, { k: 'nhom', t: 'Nhóm' },
    { k: 'cn', t: 'Cửa hàng', tachDong: true }, { k: 'kho', t: 'Kho hàng', tachDong: true }, { k: 'tkKho', t: 'TK kho', c: true, tachDong: true },
    { k: 'sl', t: 'Số lượng', num: true }, { k: 'thanh', t: 'Thành tiền', num: true }, { k: 'giam', t: 'Giảm giá', num: true },
    { k: 'ck', t: 'Chiết khấu', num: true }, { k: 'phiDv', t: 'Phí dịch vụ', num: true }, { k: 'dtTt', t: 'Doanh thu trước thuế', num: true },
    { k: 'thue', t: 'Tiền thuế', num: true }, { k: 'giamThue', t: 'Giảm thuế GTGT', num: true }, { k: 'tong', t: 'Tổng tiền sau thuế', num: true },
    // khoá 'gia' để bảng không cộng đơn giá
    { k: 'gia', t: 'Giá vốn', num: true }, { k: 'tienVon', t: 'Tiền vốn', num: true }, { k: 'lg', t: 'Lãi gộp', num: true },
    { k: 'tl', t: 'Tỷ lệ lãi gộp', num: true }] as Col[],
  // Cộng từ dòng món của chứng từ Bán hàng POS; giá vốn theo đơn giá bình quân của Tính giá vốn (5.1.7)
  rows: (thang: number, cn?: string, _loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const nhom = new Map<string, Row>()
    const cong = (g: Row, x: Row) => { for (const k of COT_CONG) if (x[k] !== undefined) g[k] = (g[k] ?? 0) + x[k] }
    for (const d of dongBan(thang, cn)) {
      const khoa = `${d.cn}|${d.ma}`
      let g = nhom.get(khoa)
      if (!g) {
        // Đồ uống, bia xuất từ kho bar nếu cửa hàng có, còn lại từ kho bếp; đồ uống, bia là hàng hoá 1561, món chế biến 1551 (theo Nhóm hàng hoá)
        const doUong = d.nhom === 'Đồ uống' || d.nhom === 'Bia, rượu'
        const ch = CUA_HANG.find(c => c.ten === d.cn)
        g = { ma: d.ma, ten: d.ten, nhom: d.nhom, cn: d.cn, kho: (doUong && ch?.kho.find(k => k.startsWith('Kho bar'))) || ch?.kho[0], tkKho: doUong ? '1561' : '1551' }
        nhom.set(khoa, g)
      }
      const t = tienDong(d, tyLe)
      const von = tienVon(giaVonBq(d.ma, d.ngay), d.sl) ?? 0
      cong(g, { ...t, sl: d.sl, tienVon: von, lg: t.dtTt - von })
    }
    const thuTu = HANG.map(h => h.ma)
    const rows = [...nhom.values()].map(chotVon).sort((a, b) => CUA_HANG.findIndex(c => c.ten === a.cn) - CUA_HANG.findIndex(c => c.ten === b.cn) || thuTu.indexOf(a.ma) - thuTu.indexOf(b.ma))
    const tong: Row = { ten: 'Tổng cộng', _t: 1 }
    for (const r of rows) cong(tong, r)
    return [...rows, tong]
  },
}

export const baoCaoDoanhThu = {
  cols: [{ k: 'ngay', t: 'Ngày', w: 70 }, ...CUA_HANG.map(c => ({ k: c.id, t: c.ngan, num: true })), { k: 'dt', t: 'Doanh thu chưa thuế', num: true },
    { k: 'vat', t: 'Thuế GTGT', num: true }, { k: 'giamThue', t: 'Giảm thuế GTGT', num: true }, { k: 'don', t: 'Số đơn', num: true }] as Col[],
  rows: (thang: number, _cn?: string, _loc?: Record<string, string[]>, tyLe?: boolean): Row[] => {
    const ds = daysOf(thang, 2026)
    const ngay = [...new Set(ds.map(x => +x.date))]
    const rows: Row[] = ngay.map(d => {
      const n = ds.filter(x => +x.date === d)
      const r: Row = { ngay: dm(new Date(d)), dt: 0, vat: 0, giamThue: 0, don: 0 }
      for (const x of n) { r[x.cn] = x.dt; r.dt += x.dt; r.vat += tyLe ? 0 : x.vat; r.giamThue += tyLe ? giamThuePhieu(x) : 0; r.don += x.don }   // T450, T780
      return r
    })
    const s = (k: string) => rows.reduce((a, r) => a + (r[k] ?? 0), 0)
    return [...rows, { ngay: 'Cộng', ...Object.fromEntries(CUA_HANG.map(c => [c.id, s(c.id)])), dt: s('dt'), vat: s('vat'), giamThue: s('giamThue'), don: s('don'), _t: 1 }]
  },
}
