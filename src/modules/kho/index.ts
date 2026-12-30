// Phân hệ Kho hàng: 10 phiếu kế thừa iPOS Inventory đứng đầu, sau đó tính giá vốn, kiểm kê, báo cáo kho
import { createElement } from 'react'
import type { ModuleDef, ReportCfg, ScreenDef, ScreenProps, VoucherCfg } from '../types'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { XuatNhapTon } from './XuatNhapTon'
import { bcNhaHang } from './xnt-nha-hang'
import { doiChieuDinhLuong } from './doi-chieu-dinh-luong'
import { dinhMucTon, nhapXuat, tonTucThoi } from './data'
import { TonKhoBanDau } from './TonKhoBanDau'
import { TheKho } from './TheKho'
import { SO_CHI_TIET_VAT_LIEU } from './so-chi-tiet-vat-lieu'
import { TONG_HOP_VAT_LIEU } from './tong-hop-vat-lieu'
import { MAN_KK, mauDieuChinh, mauKiemKe } from './dieu-chinh'
import { PhieuSanXuat } from './PhieuSanXuat'
import { CongThucScreen } from './CongThuc'
import { TinhGiaVon } from './tinh-gia-von/TinhGiaVon'
import { SX, cauHinhSx, phieuMauSx, type LoaiSx } from './san-xuat'
import { baoCaoKiemKe, chiTietKho, chungTuKho, tongHopKho, tongHopTra, type LoaiPhieu, type NguonPhieu } from './bao-cao'
import { PhieuDieuChuyen } from './PhieuDieuChuyen'
import { DCN, cauHinhDcn, phieuMauDcn, type LoaiDcn } from './dieu-chuyen'
import banHang from '../ban-hang'
import muaHang from '../mua-hang'
import { BNB_CFG, mauBnb, mauMnb } from '../ban-hang/noi-bo'
import { dongCua } from '../../ui/generic/gen'
import type { Goi } from '../../app/plan'

const phieu = (prefix: string, them: string, dienGiai: string[], noCo: VoucherCfg['noCo'], doiTuong: VoucherCfg['doiTuong'] = 'none', nhan?: string): Partial<ScreenDef> =>
  ({ voucher: { prefix, them, dienGiai, noCo, doiTuong, nhan, dong: 'nvl', tien: [0, 0], thue: 0, nguon: 'IVT', soTT58: 'Sổ chi tiết vật liệu, dụng cụ, hàng hoá' } })

/** Phiếu kiểm kê (T124): đầu phiếu chọn kho, bảng tồn hệ thống, tồn thực tế, chênh lệch thay số lượng, tiền */
const kiemKe = (p: Partial<ScreenDef>): Partial<ScreenDef> => {
  const v: VoucherCfg = { ...p.voucher!, kiemKe: true }
  return { voucher: { ...v, rowsMau: () => mauKiemKe(v) } }   // phiếu mẫu ghi sẵn phiếu điều chỉnh đã sinh (T126)
}
const KK = kiemKe(phieu('KK', 'Thêm phiếu kiểm kê', ['Kiểm kê cuối tháng Kho bếp Lê Lợi', 'Kiểm kê đột xuất Kho bar Thảo Điền'], [['1381', '152', 'Thiếu chờ xử lý'], ['152', '3381', 'Thừa chờ xử lý']]))

/** Màn Điều chỉnh kho (T126): phiếu xuất, nhập điều chỉnh do phiếu kiểm kê có chênh lệch sinh ra. Ngoài Excel, không mã tính năng nên gói nào cũng có */
const DIEU_CHINH: ScreenDef = {
  slug: 'dieu-chinh', ten: 'Xuất, nhập điều chỉnh', ngan: 'Điều chỉnh kho', nhom: 'Chứng từ', kind: 'voucher',
  tabCha: MAN_KK.split('/')[1],   // không còn tab riêng: là 2 tab con trong tab Kiểm kê (T167)
  voucher: {
    prefix: 'XDC', doiTuong: 'none', dong: 'nvl', tien: [0, 0], thue: 0, dienGiai: ['Điều chỉnh theo kiểm kê'], dieuChinh: true, khongThem: true,
    soTT58: 'Sổ chi tiết vật liệu, dụng cụ, hàng hoá', rowsMau: () => mauDieuChinh(KK.voucher!),
    loai: [
      { k: 'xdc', ten: 'Xuất điều chỉnh', prefix: 'XDC', icon: 'cashout', noCo: [['1381', '152', 'Hàng thiếu khi kiểm kê chờ xử lý']] },
      { k: 'ndc', ten: 'Nhập điều chỉnh', prefix: 'NDC', icon: 'filein', noCo: [['152', '3381', 'Hàng thừa khi kiểm kê chờ xử lý']] },
    ],
  },
}

/** Sản xuất theo iPOS Inventory (T152): bốn tab phiếu xuất, nhập sơ chế và chế biến, hai màn công thức.
 *  Phiếu nhập không có mã Excel riêng, mở theo gói của phiếu xuất cùng loại */
const phieuSx = (loai: LoaiSx, ten: string, icon: string): Partial<ScreenDef> => ({ ten, icon, kind: 'custom', comp: PhieuSanXuat, voucher: cauHinhSx(loai) })
const NHAP_SC: ScreenDef = { slug: '5-1-6-2', can: ['5.1.6'], ngan: 'Nhập sơ chế', nhom: 'Chứng từ', ...phieuSx('nsc', 'Nhập sơ chế', 'chef'), kind: 'custom' }
const NHAP_CB: ScreenDef = { slug: '5-1-3-2', can: ['5.1.3'], ngan: 'Nhập sản phẩm', nhom: 'Chứng từ', ...phieuSx('ncb', 'Nhập sản phẩm', 'flask'), kind: 'custom' }
/** Thứ tự tab như IVT: Xuất sơ chế, Nhập sơ chế, Xuất chế biến, Nhập chế biến, Công thức sơ chế, Công thức chế biến; đứng ở chỗ Công thức chế biến cũ */
/** Hai phiếu sản xuất hiện thêm ở tab phân hệ Giá thành (mã Excel 5.1.3 nên gói, quyền như Kho): Xuất sản xuất, Nhập kho sản phẩm */
export const PHIEU_SX_GIA_THANH: ScreenDef[] = [
  { slug: '5-1-3', code: '5.1.3', nhom: 'Chứng từ', ngan: 'Xuất sản xuất', ...phieuSx('xcb', 'Xuất sản xuất', 'flask'), kind: 'custom' },
  NHAP_CB,
]
const SAN_XUAT = ['5-1-6', '5-1-6-2', '5-1-3', '5-1-3-2', '5-1-5', '9-1-3']
const xepSanXuat = (ds: ScreenDef[]) => {
  const i = ds.findIndex(x => x.slug === '9-1-3')
  const gom = [...ds, NHAP_SC, NHAP_CB]
  const sx = SAN_XUAT.map(sl => gom.find(x => x.slug === sl)).filter((x): x is ScreenDef => Boolean(x))
  const con = ds.filter(x => !SAN_XUAT.includes(x.slug))
  return [...con.slice(0, i), ...sx, ...con.slice(i)]
}

/** Điều chuyển theo iPOS Inventory (T155): tab Điều chuyển cũ tách thành Xuất điều chuyển (mã Excel 5.1.4), Nhập điều chuyển, Chuyển kho.
 *  Hai tab sau không có mã Excel riêng, mở theo gói của 5.1.4, đứng liền sau Xuất điều chuyển */
const phieuDcn = (loai: LoaiDcn, icon: string): Partial<ScreenDef> => ({ ten: DCN[loai].ten, icon, kind: 'custom', comp: PhieuDieuChuyen, voucher: cauHinhDcn(loai) })
const NHAP_DC: ScreenDef = { slug: '5-1-4-2', can: ['5.1.4'], ngan: 'Nhập điều chuyển', nhom: 'Chứng từ', ...phieuDcn('ndc', 'filein'), kind: 'custom' }   // tách tab riêng Xuất, Nhập điều chuyển ở mọi gói
const CHUYEN_KHO: ScreenDef = { slug: '5-1-4-3', can: ['5.1.4'], ngan: 'Xuất chuyển kho', nhom: 'Chứng từ', ...phieuDcn('ck', 'swap'), kind: 'custom' }
const sauDieuChuyen = (ds: ScreenDef[]) => { const i = ds.findIndex(x => x.slug === '5-1-4'); return [...ds.slice(0, i + 1), NHAP_DC, CHUYEN_KHO, ...ds.slice(i + 1)] }

/** Báo cáo nhập, xuất, hàng trả ngoài Excel (T157): đọc phiếu của các màn chứng từ lúc vẽ báo cáo; mọi gói, mọi thông tư (T185).
 *  Nhập, xuất điều chuyển đọc phiếu mẫu của màn điều chuyển, bỏ phiếu đã huỷ; chuyển kho không vào báo cáo nhập, xuất (T155).
 *  Mã trên đường dẫn 5-2-9 tới 5-2-14 là khoá cấu hình mẫu trong bao-cao/danh-sach.ts */
const phieuCua = (m: ModuleDef, ma: string, loai: string): NguonPhieu => {
  const sc = m.screens.find(x => x.code === ma)!
  return { loai, cfg: sc.voucher!, seed: ma, di: `${m.key}/${sc.slug}` }
}
const phieuDc = (loai: LoaiDcn): NguonPhieu => ({ loai: DCN[loai].ten, cfg: cauHinhDcn(loai), seed: DCN[loai].man, di: DCN[loai].man, ds: () => phieuMauDcn(loai) })
/** Loại phiếu nhập và gói có loại đó (T1028): báo cáo nhập chỉ lên cột, số của loại gói đang dùng lập được */
const LOAI_NHAP: LoaiPhieu[] = [
  ['Nhập mua', ['S', 'PL', 'PR']], ['Nhập mua sơ chế', ['PR']], ['Mua nội bộ', ['PR']], ['Nhập kho', ['PL', 'PR']],
  ['Nhập sơ chế', ['PR']], ['Nhập sản phẩm', ['PR']], ['Nhập điều chuyển', ['PL', 'PR']], ['Nhập điều chỉnh', ['S', 'PL', 'PR']], ['Khách trả lại', ['PL', 'PR']],
]
const phieuSxKho = (loai: LoaiSx): NguonPhieu => ({ loai: SX[loai].ten, cfg: cauHinhSx(loai), seed: SX[loai].man, di: SX[loai].man, ds: () => phieuMauSx(loai) })
const NHAP = (goi?: Goi) => [phieuCua(muaHang, '4.1.1', 'Nhập mua'), phieuCua(muaHang, '4.1.3', 'Nhập mua sơ chế'),
  { ...phieuCua(muaHang, '4.1.7', 'Mua nội bộ'), ds: mauMnb }, phieuCua(kho, '5.1.1', 'Nhập kho'), phieuSxKho('nsc'), phieuSxKho('ncb'), phieuDc('ndc'),
  { loai: 'Nhập điều chỉnh', cfg: DIEU_CHINH.voucher!, seed: 'ndc', di: 'kho/dieu-chinh', ds: () => mauDieuChinh(KK.voucher!).filter(r => r.loai === 'ndc') },
  phieuCua(banHang, '3.1.4', 'Khách trả lại')]
  .filter(n => !goi || LOAI_NHAP.some(([l, g]) => l === n.loai && g!.includes(goi)))
const nx = (ds: NguonPhieu[], k: 'Nhập' | 'Xuất') => ds.map(x => ({ ...x, nx: k }))
const XUAT = () => [phieuCua(banHang, '5.1.2', 'Bán hàng POS'),   // Xuất kho bán hàng đã sang Bán hàng (T887)
  phieuCua(kho, '5.1.2-2', 'Xuất bán hàng'), phieuCua(kho, '5.1.2-3', 'Xuất huỷ'),
  phieuCua(kho, '5.1.2-4', 'Xuất khác'), phieuDc('xdc'), phieuCua(muaHang, '4.1.4', 'Trả nhà cung cấp')]
const TRA = () => [phieuCua(banHang, '3.1.4', 'Khách trả lại'), phieuCua(muaHang, '4.1.4', 'Trả nhà cung cấp')]
/** Xuất nhập tồn nhà hàng 5.2.17 (T1196): mọi loại phiếu xuất của gói, thêm bán nội bộ, sơ chế, sản xuất, điều chỉnh so với Tổng hợp xuất kho 5.2.11.
 *  Chuyển kho không vào báo cáo nhập, xuất (T155). Thêm loại phiếu xuất mới thì thêm ở đây, loại nhập thì ở LOAI_NHAP */
const XUAT_NHA_HANG = (goi: Goi): NguonPhieu[] => [
  ...XUAT().filter(n => goi === 'PR' || n.loai !== 'Xuất bán hàng'),
  ...(goi === 'PR' ? [{ ...phieuCua(banHang, '3.1.3', 'Bán nội bộ'), ds: () => mauBnb().map(r => ({ ...r, _dong: dongCua(BNB_CFG, `3.1.3-${r.id}`) })) }, phieuSxKho('xsc'), phieuSxKho('xcb')] : []),
  { loai: 'Xuất điều chỉnh', cfg: DIEU_CHINH.voucher!, seed: 'xdc', di: 'kho/dieu-chinh', ds: () => mauDieuChinh(KK.voucher!).filter(r => r.loai === 'xdc') },
]
const nguonNhaHang = (goi: Goi) => ({ nhap: { nguon: NHAP(goi).map(n => n.loai === 'Khách trả lại' ? { ...n, loai: 'Hàng bán trả lại' } : n), chinh: 'Nhập mua' }, xuat: { nguon: XUAT_NHA_HANG(goi), chinh: 'Bán hàng POS' } })
const XuatNhapTonNhaHang = (p: ScreenProps) => createElement(XuatNhapTon, { ...p, layNguon: nguonNhaHang })
const baoCaoMoi = (slug: string, ten: string, report: Omit<ReportCfg, 'kieu'>): ScreenDef =>
  ({ code: slug.replace(/-/g, '.'), slug, ten, nhom: 'Sổ sách, báo cáo', kind: 'report', report: { kieu: 'bangke', theoCn: true, ...report } })
const BAO_CAO_MOI = [
  baoCaoMoi('5-2-9', 'Tổng hợp nhập kho', tongHopKho(NHAP, LOAI_NHAP, '5-2-10')), baoCaoMoi('5-2-10', 'Chi tiết nhập kho', chiTietKho(NHAP)),
  baoCaoMoi('5-2-11', 'Tổng hợp xuất kho', tongHopKho(XUAT, ['Bán hàng POS', 'Xuất bán hàng', 'Xuất huỷ', 'Xuất khác', 'Xuất điều chuyển', 'Trả nhà cung cấp'].map((l): LoaiPhieu => [l]), '5-2-12')), baoCaoMoi('5-2-12', 'Chi tiết xuất kho', chiTietKho(XUAT)),
  baoCaoMoi('5-2-13', 'Tổng hợp hàng trả lại', tongHopTra(TRA)), baoCaoMoi('5-2-14', 'Chi tiết hàng trả lại', chiTietKho(TRA)),
  baoCaoMoi('5-2-15', 'Báo cáo kiểm kê', baoCaoKiemKe(() => KK.voucher!)),   // thừa, thiếu theo mặt hàng, kho từ phiếu kiểm kê (T244)
]

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '5.1.2': 'Xuất kho bán hàng', '5.1.2-2': 'Xuất bán hàng', '5.1.2-3': 'Xuất huỷ', '5.1.2-4': 'Xuất khác', '5.1.1': 'Nhập kho', '5.1.4': 'Xuất điều chuyển', '5-1-4-3': 'Xuất chuyển kho', '9.1.3': 'Công thức chế biến', '5.1.3': 'Xuất sản xuất', '5.1.5': 'Công thức sơ chế', '5.1.6': 'Xuất sơ chế', '5.1.7': 'Tính giá vốn', '5.1.8': 'Giá thành đơn giản', '5.1.10': 'Kiểm kê', '5.1.11': 'Bổ sung giá nhập', '5.1.12': 'Tồn kho ban đầu', '5.1.13': 'Định mức tồn' }

/** Gói Plus bỏ ở Kho (T721, T850, T888): Xuất bán hàng đã có ở Bán hàng; Xuất chuyển kho (Plus dùng Xuất, Nhập điều chuyển, QD112);
 *  Công thức chế biến đã ở Danh mục; Tính giá thành đơn giản. Chỉ còn gói Pro, gói Standard vốn không có */
const CHI_GOI_PRO = ['5.1.2-2', '5-1-4-3', '9.1.3', '5.1.8']
const chiGoiPro = (ds: ScreenDef[]) => ds.map(sc => CHI_GOI_PRO.includes(sc.code ?? sc.slug) ? { ...sc, goi: ['PR' as const] } : sc)

/** Tab Chứng từ kho (đứng sau Quy trình): danh sách mọi chứng từ sinh luồng nhập, xuất kho của mã hàng theo dõi tồn kho, gộp từ các nguồn nhập, xuất */
const CT_KHO: ScreenDef = { slug: 'chung-tu-kho', ten: 'Chứng từ kho tổng hợp', ngan: 'Chứng từ kho', nhom: 'Chứng từ', kind: 'report', tab: true, icon: 'list', goi: ['PL', 'PR'],   // Standard không có (T989)
  report: { kieu: 'bangke', theoCn: true, ...chungTuKho(goi => [...nx(NHAP(goi), 'Nhập'), ...nx([...XUAT(), ...(goi === 'PR' ? [phieuSxKho('xsc'), phieuSxKho('xcb')] : [])], 'Xuất')]) } }

/** Tab Kho ẩn khỏi thanh tab, đường dẫn vẫn mở được (báo cáo, sơ đồ quy trình còn trỏ tới).
 *  Bỏ hẳn: Xuất bán hàng, Công thức sơ chế, Công thức chế biến, Bổ sung giá nhập, Giá thành đơn giản, Định mức tồn.
 *  Ẩn ở Standard, Plus (đã mở ở Pro, T1211): Xuất, Nhập sơ chế; Xuất, Nhập chế biến.
 *  Ẩn tạm chờ làm logic: Xuất chuyển kho */
const AN_TAB = ['5.1.2-2', '5.1.5', '9.1.3', '5.1.11', '5.1.8', '5.1.13', '5-1-4-3']
const AN_TAB_SX = ['5.1.6', '5-1-6-2', '5.1.3', '5-1-3-2']
const anTabKho = (ds: ScreenDef[]) => ds.map(sc => {
  const k = sc.code ?? sc.slug
  if (AN_TAB.includes(k) || AN_TAB.includes(sc.slug)) return { ...sc, anTab: ['S' as const, 'PL' as const, 'PR' as const] }
  if (AN_TAB_SX.includes(k) || AN_TAB_SX.includes(sc.slug)) return { ...sc, anTab: ['S' as const, 'PL' as const] }
  return sc
})

const sauKiemKe = (ds: ScreenDef[]) => { const i = ds.findIndex(x => x.slug === '5-1-10'); return [...ds.slice(0, i + 1), DIEU_CHINH, ...ds.slice(i + 1)] }

/** Thứ tự tab Kho: Quy trình, Nhập kho, Nhập điều chuyển, Xuất điều chuyển, Xuất sơ chế, Nhập sơ chế, Xuất sản xuất, Nhập sản phẩm (Pro), Xuất huỷ, Xuất khác, Kiểm kê, Chứng từ kho, Tính giá vốn, Tồn kho ban đầu, Báo cáo */
const THU_TU_TAB = ['quy-trinh', '5-1-1', '5-1-4-2', '5-1-4', '5-1-6', '5-1-6-2', '5-1-3', '5-1-3-2', '5-1-2-3', '5-1-2-4', '5-1-10', 'chung-tu-kho', '5-1-7', '5-1-12']

const kho: ModuleDef = {
  key: 'kho', ten: 'Kho hàng', ngan: 'Kho', icon: 'box', mod: 4,
  mota: 'Nhập, xuất, điều chuyển, kiểm kê kho; giá vốn, thẻ kho, tồn kho',
  quyTrinh,
  // Gói Plus xếp theo luồng: Nhập kho, Điều chuyển, Xuất huỷ, Xuất khác, Kiểm kê, Tính giá vốn, Tồn kho ban đầu (T721, T888)
  xepTab: { PL: THU_TU_TAB, PR: THU_TU_TAB },
  // Màn Điều chỉnh kho đứng ngay sau Kiểm kê (T126); nhóm sản xuất xếp theo IVT (T152); ba tab điều chuyển liền nhau (T155)
  screens: anTabKho(chiGoiPro([CT_KHO, ...sauKiemKe(xepSanXuat(sauDieuChuyen(tuExcel(4, {
    '5.1.2-2': phieu('XBH', 'Thêm phiếu xuất bán hàng', ['Xuất bán nguyên liệu cho đối tác', 'Xuất bán set quà Trung thu'], [['632', '156', 'Giá vốn hàng bán']], 'kh', 'Khách hàng'),
    '5.1.2-3': phieu('XH', 'Thêm phiếu xuất huỷ', ['Huỷ rau héo cuối ngày', 'Huỷ thịt quá hạn bảo quản', 'Huỷ bánh phở hỏng'], [['632', '152', 'Hao hụt, huỷ hàng hỏng']]),
    '5.1.2-4': phieu('XK', 'Thêm phiếu xuất khác', ['Xuất dùng cho bữa ăn nhân viên', 'Xuất làm món thử cho thực đơn mới'], [['6421', '152', 'Xuất dùng nội bộ']], 'nv', 'Người nhận'),
    // Nhập kho (T818): phiếu nhập kho thêm tay, nguồn Thủ công. Hàng thừa khi kiểm kê nhập bằng phiếu Nhập điều chỉnh ở tab Kiểm kê
    '5.1.1': { ten: 'Nhập kho', voucher: { ...phieu('NK', 'Thêm phiếu nhập kho', ['Nhập bán thành phẩm nước dùng', 'Nhập bán thành phẩm sốt ướp', 'Nhập lại nguyên liệu sơ chế dùng không hết'], [['152', '154', 'Nhập kho bán thành phẩm']]).voucher!, nguon: 'tay' } },
    '5.1.4': phieuDcn('xdc', 'dieuchuyen'),   // tab Xuất điều chuyển riêng, Nhập điều chuyển một tab khác
    '9.1.3': { kind: 'custom', comp: CongThucScreen, icon: 'book' },
    '5.1.3': phieuSx('xcb', 'Xuất sản xuất', 'flask'),
    '5.1.5': { kind: 'custom', comp: CongThucScreen, icon: 'book' },
    '5.1.6': phieuSx('xsc', 'Xuất sơ chế', 'chef'),
    '5.1.7': { kind: 'custom', comp: TinhGiaVon },
    '5.1.8': { tool: { nut: 'Tính giá thành tháng 9/2026', mota: 'Giá thành món theo công thức chế biến và giá xuất kho bình quân. Dùng cho chuỗi có một cấp chế biến.', caiDat: [['Kỳ tính', 'Tháng 9/2026'], ['Đối tượng', 'Món bán trên FABi']] } },
    '5.1.10': KK,
    '5.1.11': { voucher: { prefix: 'BSG', doiTuong: 'ncc', nhan: 'Nhà cung cấp', them: 'Thêm phiếu bổ sung giá', dong: 'nvl', tien: [0, 0], thue: 0, dienGiai: ['Bổ sung giá cho phiếu nhập chưa có giá'], noCo: [['152', '331', 'Bổ sung giá nhập']] } },
    '5.1.12': { kind: 'custom', comp: TonKhoBanDau },   // sửa ngay trên bảng, không panel thêm, sửa (T736)
    '5.1.13': { kind: 'catalog', catalog: dinhMucTon },
    '5.2.1': { kind: 'custom', comp: TheKho },   // đọc mặt hàng, kho, kỳ trên đường dẫn khi mở từ xuất nhập tồn (T157)
    '5.2.2': { report: { kieu: 'bangke', ...nhapXuat } },
    '5.2.3': { kind: 'custom', comp: XuatNhapTon },
    '5.2.4': { report: { kieu: 'bangke', ...tonTucThoi } },
    '5.2.5': { report: doiChieuDinhLuong(nguonNhaHang, () => KK.voucher!) },
    '5.2.6': { report: { kieu: 'dinhmuc' } },
    '5.2.7': { report: { kieu: 'dinhmuc' } },
    '5.2.8': { report: SO_CHI_TIET_VAT_LIEU },   // TT58, TT152 vẽ mẫu riêng ở renderReport
    '5.2.16': { report: TONG_HOP_VAT_LIEU },
    '5.2.17': { kind: 'custom', comp: XuatNhapTonNhaHang, report: bcNhaHang(nguonNhaHang) },   // report: bản điện thoại
  }, NGAN).filter(sc => sc.code !== '5.1.2')))), ...BAO_CAO_MOI])),   // Xuất kho bán hàng 5.1.2 ở Bán hàng (T887)
}
export default kho
