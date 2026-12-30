// Cấu hình mẫu từng sổ, báo cáo theo chế độ kế toán (kế hoạch mục 5, 7.2). Ký hiệu chưa đối chiếu văn bản gốc, chờ kế toán trưởng duyệt (T04).
import type { CheDo } from '../../app/che-do'
import type { Goi } from '../../app/plan'
import type { Kho } from '../../ui/bao-cao/ToGiay'
import { CUA_HANG, LY_CHI_PHI, LY_PHAN_BO_TEN, TK_NGAN_HANG } from '../../data/mock'
import { cuaHangHienTai, dsDonVi, loaiHinhDv, type Session } from '../../app/session'
import { DON_VI } from '../../data/mock'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { dsDtCongNo, dsTkChiPhi, dsTkCongNo, dsTkCoSo } from './tai-khoan-chi-tiet'
import { thTT58 } from './tt58'
import { DS_HANG_S2D, DS_NHOM_HANG_S2D, DS_QUY_S2E, KENH_BAN, KENH_NOI_BO } from './tt152'
import { KHOA_LOC_NGUON, khoCuaCn, nhomCuaMa, LOC_BAN, LOC_KENH, LOC_KHO_BC, LOC_KHO_BC_MOT, LOC_MUA } from './loc-nguon'
import { dsTaiSan } from '../tscd/kho-ts'
import { HANG_XNT } from '../kho/data'

export type LoaiBC = 'so' | 'bctc' | 'baocao' | 'tokhai'
export interface LocBC {
  k: string; nhan: string; kieu: 'chon' | 'chonNhieu'
  ds?: (cnId?: string, cheDo?: CheDo) => string[]   // danh sách chọn cố định theo cửa hàng trên thanh trên, không lấy từ dòng bảng (T54)
  cheDo?: CheDo[]                    // chỉ hiện ở các chế độ này; thiếu là mọi chế độ (T179)
  tatCaCh?: boolean                  // chỉ hiện khi thanh trên chọn Tất cả cửa hàng, vd ô Cửa hàng (T576)
  goi?: Goi[]                        // chỉ hiện ở các gói này; thiếu là mọi gói (ô lọc theo tài khoản chỉ gói Pro)
  batBuoc?: boolean                  // phải chọn mới dựng báo cáo, vd Hàng hoá ở Sổ chi tiết vật liệu (T1190)
  locDs?: (v: string, loc: Record<string, string[]>) => boolean   // thu hẹp danh sách chọn theo ô lọc khác, vd Hàng hoá theo Nhóm hàng hoá (T1190)
  ngoai?: boolean                    // mặc định nằm ngoài thanh lọc, kể cả khi không phải ô khai đầu tiên (Kho hàng ở 3.2.1)
}

/** Bộ lọc Quỹ tiền của sổ thu chi; cửa hàng theo thanh trên. Số liệu sổ tính lại theo lựa chọn để tồn đầu, tồn cuối đúng (T54) */
const cnCua = (id?: string) => CUA_HANG.filter(c => !id || c.id === id)
export const tenQuyTm = (ngan: string) => `Quỹ tiền mặt ${ngan}`
export const tenTkNh = (t: { so: string; nh: string }) => `${t.nh.split(',')[0]} ${t.so}`
/** Ô Tài khoản của sổ tiền: chỉ tài khoản tiền mặt (111) hoặc tiền gửi (112), gồm cả tổng hợp và chi tiết; chọn tổng hợp là lấy mọi tài khoản con (T1135, T1136) */
const locTkTien = (dau: '111' | '112'): LocBC => ({ k: 'locTk', nhan: 'Tài khoản', kieu: 'chonNhieu', cheDo: ['TT133', 'TT99'],
  ds: () => heThongTk('TT133').filter(t => t.so.startsWith(dau)).map(t => `${t.so} - ${t.ten}`) })


/** Cách tính thuế của hộ kinh doanh, quyết định bộ sổ TT152 (T179): nhóm 1 (S1a), TNCN theo % doanh thu (S2a), theo lợi nhuận (S2b đến S2e) */
export type CachHkd = 'n1' | 'doanhThu' | 'loiNhuan'
/** Phần phiên dùng để chọn báo cáo theo đơn vị đang làm việc */
export type PhienBC = Partial<Pick<Session, 'ppGtgt' | 'ppTndn' | 'ttDv' | 'donVi' | 'dvMoi' | 'goi'>>
/** Đơn vị đang làm việc là hộ kinh doanh */
export const laHkd = (s?: PhienBC) => {
  if (!s?.donVi) return false
  const dv = dsDonVi({ dvMoi: s.dvMoi, ttDv: s.ttDv }).find(d => d.id === s.donVi) ?? DON_VI[0]
  return loaiHinhDv({ ttDv: s.ttDv }, dv) === 'hkd'
}
/** Nhóm 1 dùng S1a; nhóm 3, 4 theo lợi nhuận; nhóm 2 theo lựa chọn khai ở Thông tin đơn vị (mặc định như ở đó: nhóm 1, theo doanh thu) */
export function cachHkd(s?: PhienBC): CachHkd {
  const tt = s?.donVi ? s.ttDv?.[s.donVi] : undefined
  const nhom = tt?.nhom ?? 1
  return nhom === 1 ? 'n1' : nhom >= 3 ? 'loiNhuan' : tt?.ppHkd ?? 'doanhThu'
}

export interface CauHinhBC {
  loai: LoaiBC
  kho: Kho
  cheDo?: CheDo[]                          // thông tư áp dụng; thiếu là mọi thông tư (T97)
  anTam?: CheDo[]                          // ẩn tạm ở các chế độ chưa có mẫu Trum cung cấp (T122); bỏ chế độ khỏi danh sách để hiện lại
  th?: (1 | 2 | 3 | 4)[]                   // trường hợp TT58 áp dụng; thiếu là mọi TH (T108, T171)
  hkd?: CachHkd[]                          // cách tính thuế của hộ kinh doanh TT152 áp dụng; thiếu là mọi cách (T179)
  kyHieu?: Partial<Record<CheDo, string>>   // thiếu chế độ nào thì đầu trang chế độ đó không ghi "Mẫu số"
  ten?: Partial<Record<CheDo, string>>      // tên in trên tờ theo chế độ, thiếu thì giữ tên đang có
  congCot?: string[]                        // sổ: cột cộng chuyển trang
  khoa?: boolean                            // bố cục pháp định: không cho ẩn, đổi thứ tự cột (dùng ở đợt sau)
  loc?: LocBC[]                             // bộ lọc riêng (ngoài kỳ, cửa hàng)
  nhomDuoc?: string[]                       // khoá cột được gom nhóm
  boTuSinh?: string[]                       // tên bộ lọc tự sinh từ cột không hiện, vd Đối tượng ở Chi tiết xuất kho (T214)
  anKhongPS?: boolean                       // có tuỳ chọn "Ẩn dòng không phát sinh"
  phanTrang?: number                        // báo cáo nhiều dòng: tờ trên màn hình chỉ vẽ ngần ấy dòng mỗi trang, in và xuất vẫn đủ dòng (T157)
  chiChiTiet?: boolean                      // gom nhóm chỉ xem Chi tiết, không có kiểu xem Tổng hợp vì đã có báo cáo tổng hợp riêng (T910)
}

const baoCao = (kho: Kho, opt?: { loc?: LocBC[]; nhomDuoc?: string[]; boTuSinh?: string[]; anKhongPS?: boolean; phanTrang?: number; chiChiTiet?: boolean }): CauHinhBC => ({ loai: 'baocao', kho, ...opt })

const ALL: CheDo[] = ['TT152', 'TT58', 'TT133', 'TT99']

/** Ô lọc của Bảng tổng hợp phát sinh công nợ, Thẻ chi tiết công nợ (T1205, T1206) */
const LOC_CONG_NO: LocBC[] = [
  { k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => dsTkCongNo(cd), ngoai: true },
  { k: 'dtLoc', nhan: 'Đối tượng', kieu: 'chonNhieu', ds: () => dsDtCongNo(), locDs: (v, loc) => dsDtCongNo(loc.tkLoc).includes(v), ngoai: true },
]

export const CAU_HINH_BC: Record<string, CauHinhBC> = {
  '2.2.1': { loai: 'so', kho: 'doc', kyHieu: { TT133: 'S04a-DNN', TT99: 'S07-DN' }, congCot: ['no', 'co'],
    // Xem tất cả cửa hàng thì có ô Cửa hàng ghi đủ tên gốc, thay ô tự sinh từ cột Cửa hàng (tên ngắn, mất khi chọn 1 quỹ) (T576)
    loc: [{ k: 'cuaHang', nhan: 'Cửa hàng', kieu: 'chonNhieu', ds: () => CUA_HANG.map(c => c.ten), tatCaCh: true },
      { k: 'locQuy', nhan: 'Quỹ tiền', kieu: 'chon', ds: id => cnCua(id).map(c => tenQuyTm(c.ngan)) },
      locTkTien('111')],
    boTuSinh: ['Cửa hàng', 'Tài khoản'] },   // không tự sinh ô Tài khoản từ cột TK đối ứng
  '2.2.2': { loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => dsTkCoSo(cd) }], kyHieu: { TT133: 'S19-DNN', TT99: 'S38-DN' }, ten: { TT133: 'Sổ chi tiết các tài khoản', TT99: 'Sổ chi tiết các tài khoản' }, congCot: ['no', 'co'] },
  '2.2.3': { loai: 'so', kho: 'doc', kyHieu: { TT133: 'S05-DNN', TT99: 'S08-DN' }, ten: { TT133: 'Sổ tiền gửi ngân hàng', TT99: 'Sổ tiền gửi ngân hàng' }, congCot: ['no', 'co'],
    loc: [{ k: 'locQuy', nhan: 'Quỹ tiền', kieu: 'chon', ds: () => TK_NGAN_HANG.map(tenTkNh) }, locTkTien('112')],
    boTuSinh: ['Tài khoản'] },
  '2.2.4': { loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu' }], kyHieu: { TT133: 'S03a-DNN', TT99: 'S03a-DN' }, ten: { TT133: 'Sổ nhật ký chung', TT99: 'Sổ nhật ký chung' }, congCot: ['no', 'co'] },
  '2.2.5': { loai: 'so', kho: 'ngang', anTam: ['TT133', 'TT99'], kyHieu: { TT58: 'S4a-DNSN', TT133: 'S12-DNN', TT99: 'S31-DN' }, anKhongPS: true,
    loc: [{ k: 'ten', nhan: 'Đối tượng', kieu: 'chonNhieu' }] },
  '2.2.6': { loai: 'so', kho: 'ngang', anTam: ALL, kyHieu: { TT133: 'S15-DNN', TT99: 'S34-DN' }, congCot: ['no', 'co'] },
  '2.2.7': { loai: 'so', kho: 'doc', cheDo: ['TT58', 'TT152'], th: [2, 4], hkd: ['loiNhuan'], kyHieu: { TT152: 'S2e-HKD', TT58: 'S2d-DNSN' },
    congCot: ['thu', 'chi'],
    loc: [{ k: 'quy', nhan: 'Quỹ', kieu: 'chonNhieu', cheDo: ['TT152'], ds: () => DS_QUY_S2E }] },   // S2e-HKD lọc theo quỹ (T179)
  '2.2.8': baoCao('doc', {
    loc: [{ k: 'locQuy', nhan: 'Quỹ tiền', kieu: 'chon', ds: () => [...CUA_HANG.map(c => tenQuyTm(c.ngan)), ...TK_NGAN_HANG.map(tenTkNh)] }],
  }),
  '2.2.9': baoCao('doc'),
  ...Object.fromEntries(([['2.2.10', 'S03a2', 'Sổ nhật ký chi tiền'], ['2.2.11', 'S03a1', 'Sổ nhật ký thu tiền']] as const).map(([ma, mau, ten]): [string, CauHinhBC] => [ma, {
    loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, kyHieu: { TT133: `${mau}-DNN`, TT99: `${mau}-DN` }, ten: { TT133: ten, TT99: ten }, congCot: ['tien', 'du*'],
    loc: [{ k: 'cuaHang', nhan: 'Cửa hàng', kieu: 'chonNhieu', ds: () => CUA_HANG.map(c => c.ten), tatCaCh: true }, locTkTien('111')],
    boTuSinh: ['Cửa hàng', 'Tài khoản'] }])),
  '3.2.1': baoCao('ngang', { loc: [{ k: 'nhom', nhan: 'Nhóm món', kieu: 'chon' }, { k: 'kho', nhan: 'Kho hàng', kieu: 'chonNhieu', ds: khoCuaCn, ngoai: true }],
    nhomDuoc: ['nhom'], boTuSinh: ['Tài khoản'], anKhongPS: true }),   // TK kho chỉ để xem, không sinh ô lọc
  '3.2.2': baoCao('ngang'),
  '3.2.3': baoCao('ngang', { anKhongPS: true }),
  '3.2.4': baoCao('ngang', { loc: [{ k: 'doiTuong', nhan: 'Đối tượng', kieu: 'chon' }], nhomDuoc: ['doiTuong', 'ngay'], anKhongPS: true }),
  '3.2.5': { loai: 'so', kho: 'ngang', anTam: ['TT133', 'TT99'], th: [1, 2, 3], kyHieu: { TT152: 'S2a-HKD', TT58: 'S1-DNSN', TT133: 'S16-DNN', TT99: 'S35-DN' }, ten: { TT152: 'Sổ doanh thu bán hàng hoá, dịch vụ', TT58: 'Sổ doanh thu bán hàng hoá, dịch vụ', TT133: 'Sổ chi tiết bán hàng', TT99: 'Sổ chi tiết bán hàng' }, congCot: ['dt', 'vat', 'tong'],
    loc: [{ k: 'kenh', nhan: 'Kênh bán', kieu: 'chonNhieu', cheDo: ['TT152'], ds: () => [...KENH_BAN, KENH_NOI_BO] }] },   // S1a, S2a, S2b-HKD lọc theo kênh bán như iFaster (T179)
  // Bán hàng theo ngày, tổng hợp, chi tiết bán hàng (T157)
  // Bộ lọc hàng hoá, nhóm hàng hoá, khách hàng lọc dòng món trước khi cộng (T207)
  '3.2.6': baoCao('doc', { loc: LOC_BAN, anKhongPS: true }),
  '3.2.7': baoCao('ngang', { loc: LOC_BAN, nhomDuoc: ['nhom'], anKhongPS: true }),
  '3.2.8': baoCao('ngang', { loc: LOC_BAN, nhomDuoc: ['kenh', 'ngay', 'so', 'ten'], anKhongPS: true, phanTrang: 100 }),
  '3.2.9': baoCao('ngang', { loc: [{ k: 'ten', nhan: 'Khách hàng', kieu: 'chonNhieu' }], anKhongPS: true }),   // Công nợ khách hàng theo iFaster (T185)
  '3.2.10': baoCao('ngang', { loc: [{ k: 'cuaHang', nhan: 'Cửa hàng', kieu: 'chon', ds: () => CUA_HANG.map(c => c.ten) },   // xem từng cửa hàng một (T1119)
    { ...LOC_KENH, ds: () => ['Tại quán', 'Mang về'] }], anKhongPS: true }),   // không có đơn qua sàn (T1117)
  // Bộ lọc kho, hàng hoá, nhóm hàng hoá, nhà cung cấp lọc phiếu, dòng hàng trước khi cộng (T207)
  '4.2.1': baoCao('ngang', { loc: [...LOC_MUA, { k: 'nguon', nhan: 'Nguồn', kieu: 'chon' }], nhomDuoc: ['doiTuong', 'ngay'], anKhongPS: true }),
  '4.2.2': baoCao('ngang', { loc: LOC_MUA, anKhongPS: true }),   // thêm Thành tiền, Chiết khấu, Tiền trước thuế nên in khổ ngang (T200)
  '4.2.3': baoCao('ngang', { loc: [{ k: 'ten', nhan: 'Nhà cung cấp', kieu: 'chonNhieu' }], anKhongPS: true }),   // Công nợ nhà cung cấp theo iFaster (T185)
  '4.2.4': baoCao('doc', { anKhongPS: true }),
  '4.2.5': baoCao('ngang', { loc: [{ k: 'doiTuong', nhan: 'Nhà cung cấp', kieu: 'chon' }, { k: 'ten', nhan: 'Mặt hàng', kieu: 'chonNhieu' }], nhomDuoc: ['doiTuong', 'ten', 'ngay'], anKhongPS: true }),
  '4.2.7': baoCao('ngang', {   // Bảng kê mua hàng theo hàng hoá (T200)
    loc: LOC_MUA,
    nhomDuoc: ['doiTuong', 'ten', 'ngay'], anKhongPS: true, phanTrang: 100,
    chiChiTiet: true,   // tổng hợp theo hàng hoá xem ở 4.2.8 (T910)
  }),
  '4.2.6': baoCao('ngang', { loc: LOC_MUA, nhomDuoc: ['ngay'], anKhongPS: true }),
  '4.2.8': baoCao('ngang', { loc: LOC_MUA, anKhongPS: true }),   // Tổng hợp mua hàng theo hàng hoá (T910)
  '5.2.1': baoCao('doc', { anKhongPS: true }),   // thẻ kho, xuất nhập tồn là báo cáo quản trị kho kiểu iPOS Inventory, mọi thông tư, không ký hiệu mẫu, Trum chốt 11/10/2026 (T157)
  // Tab Chứng từ kho: bộ lọc nâng cao theo các cột của danh sách; Cửa hàng, Đối tượng, Hàng hoá do khung lọc tự sinh từ cột, giá trị lấy từ các dòng đang xem
  'chung.tu.kho': baoCao('ngang', { loc: [
    ...LOC_KHO_BC.filter(l => l.k === KHOA_LOC_NGUON.nhom),   // Nhóm hàng hoá: lọc dòng hàng ở nguồn (dongKho) theo nhóm của mã hàng
    { k: 'loai', nhan: 'Loại chứng từ', kieu: 'chonNhieu' }, { k: 'so', nhan: 'Số phiếu', kieu: 'chonNhieu' }, { k: 'nx', nhan: 'Loại NX', kieu: 'chonNhieu' },
    { k: 'dvt', nhan: 'ĐVT', kieu: 'chonNhieu' }, { k: 'tkKho', nhan: 'Tk kho', kieu: 'chonNhieu', goi: ['PR'] },
    { k: 'cv', nhan: 'Công việc', kieu: 'chonNhieu', goi: ['PR'] }, { k: 'tp', nhan: 'Thành phẩm', kieu: 'chonNhieu', goi: ['PR'] },
  ], anKhongPS: true }),
  '5.2.2': baoCao('ngang', { loc: [{ k: 'kho', nhan: 'Kho', kieu: 'chon', ds: khoCuaCn }, { k: 'loai', nhan: 'Loại phiếu', kieu: 'chon' }], nhomDuoc: ['kho', 'loai', 'ngay'], anKhongPS: true }),
  '5.2.3': baoCao('ngang', { loc: LOC_KHO_BC_MOT, anKhongPS: true }),   // lọc kho chọn một theo cửa hàng (T999)
  '5.2.17': baoCao('ngang', { loc: LOC_KHO_BC_MOT, anKhongPS: true }),   // Xuất nhập tồn nhà hàng (T1196)
  '5.2.4': baoCao('doc', { loc: [{ k: 'kho', nhan: 'Kho', kieu: 'chon', ds: khoCuaCn }], nhomDuoc: ['kho'], anKhongPS: true }),
  '5.2.5': baoCao('ngang', { loc: LOC_KHO_BC, nhomDuoc: ['kho'], anKhongPS: true }),   // T1201
  '5.2.6': baoCao('ngang', { anKhongPS: true }),
  '5.2.7': baoCao('ngang', { anKhongPS: true }),
  '5.2.8': { loai: 'so', kho: 'ngang', th: [2, 4], hkd: ['loiNhuan'], kyHieu: { TT152: 'S2d-HKD', TT58: 'S2c-DNSN', TT133: 'S06-DNN', TT99: 'S10-DN' }, ten: Object.fromEntries((['TT152', 'TT133', 'TT99'] as const).map(c => [c, 'Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá'])),
    congCot: ['nhapSl', 'nhapTien', 'xuatSl', 'xuatTien'],
    boTuSinh: ['Tài khoản', 'Đối tượng'],   // lọc theo TK kho, đối tượng làm sai tồn sau từng dòng
    loc: [   // S2d-HKD là sổ một mặt hàng: chọn một hàng hoá, một nhóm hàng hoá (T179)
      { k: 'hang', nhan: 'Hàng hoá', kieu: 'chon', cheDo: ['TT152'], ds: () => DS_HANG_S2D },
      { k: 'nhomHang', nhan: 'Nhóm hàng hoá', kieu: 'chon', cheDo: ['TT152'], ds: () => DS_NHOM_HANG_S2D },
      // S10-DN, S06-DNN: bắt buộc chọn một hàng hoá; nhóm hàng hoá thu hẹp danh sách hàng (T1190)
      { k: KHOA_LOC_NGUON.hang, nhan: 'Hàng hoá', kieu: 'chon', cheDo: ['TT133', 'TT99'], batBuoc: true, ds: () => HANG_XNT.map(h => h.ten),
        locDs: (v, loc) => { const nhom = loc[KHOA_LOC_NGUON.nhom] ?? []; return !nhom.length || nhom.includes(nhomCuaMa(HANG_XNT.find(h => h.ten === v)?.ma ?? '')) } },
      { k: KHOA_LOC_NGUON.kho, nhan: 'Kho', kieu: 'chonNhieu', cheDo: ['TT133', 'TT99'], ds: khoCuaCn, ngoai: true },
      { k: KHOA_LOC_NGUON.nhom, nhan: 'Nhóm hàng hoá', kieu: 'chonNhieu', cheDo: ['TT133', 'TT99'], ds: () => [...new Set(HANG_XNT.map(h => h.nhom))], ngoai: true },
    ] },
  // S11-DN, S07-DNN: chỉ quản lý tiền, lọc theo tài khoản kho, kho, hàng hoá, nhóm hàng hoá (T1191)
  '5.2.16': { loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], kyHieu: { TT133: 'S07-DNN', TT99: 'S11-DN' }, ten: { TT133: 'Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá', TT99: 'Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá' },
    congCot: ['gt0', 'gtn', 'gtx', 'gt1'], anKhongPS: true, boTuSinh: ['Tài khoản', 'Tk kho'],   // cột Tk kho không sinh thêm ô lọc
    loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => heThongTk(cd ?? 'TT99').filter(t => /^15[2356]/.test(t.so)).map(t => `${t.so} - ${t.ten}`) }, ...LOC_KHO_BC] },
  // Tổng hợp, chi tiết nhập kho, xuất kho, hàng trả lại (T157)
  // Bộ lọc kho, hàng hoá, nhóm hàng hoá lọc dòng hàng trước khi cộng (T207)
  '5.2.9': baoCao('ngang', { loc: LOC_KHO_BC, anKhongPS: true }),
  '5.2.10': baoCao('ngang', { loc: [...LOC_KHO_BC, { k: 'loai', nhan: 'Loại phiếu', kieu: 'chon' }], nhomDuoc: ['kho', 'loai', 'ngay'], anKhongPS: true, phanTrang: 100 }),
  '5.2.11': baoCao('ngang', { loc: LOC_KHO_BC, anKhongPS: true }),
  '5.2.12': baoCao('ngang', { loc: [...LOC_KHO_BC, { k: 'loai', nhan: 'Loại phiếu', kieu: 'chon' }], nhomDuoc: ['kho', 'loai', 'ngay'], boTuSinh: ['Đối tượng'], anKhongPS: true, phanTrang: 100 }),
  '5.2.13': baoCao('doc', { loc: [{ k: 'loai', nhan: 'Loại', kieu: 'chon' }], nhomDuoc: ['loai'], anKhongPS: true }),
  '5.2.15': baoCao('doc', { loc: LOC_KHO_BC, nhomDuoc: ['kho'], anKhongPS: true }),   // Báo cáo kiểm kê (T244)
  '5.2.14': baoCao('ngang', { loc: [{ k: 'kho', nhan: 'Kho', kieu: 'chon', ds: khoCuaCn }, { k: 'loai', nhan: 'Loại phiếu', kieu: 'chon' }], nhomDuoc: ['kho', 'loai', 'ngay'], anKhongPS: true, phanTrang: 100 }),
  '6.2.1': baoCao('ngang', { loc: [{ k: 'doiTuong', nhan: 'Người bán', kieu: 'chon' }], nhomDuoc: ['doiTuong', 'ngay'], anKhongPS: true }),
  '6.2.2': baoCao('ngang', { nhomDuoc: ['ngay'], anKhongPS: true }),
  '6.2.3': { loai: 'tokhai', kho: 'doc', anTam: ALL, khoa: true },
  '6.2.4': { loai: 'so', kho: 'doc', anTam: ['TT152', 'TT133', 'TT99'], th: [3, 4], kyHieu: { TT58: 'S3b-DNSN', TT133: 'S25-DNN', TT99: 'S61-DN' } },
  '6.2.5': { loai: 'so', kho: 'doc', cheDo: ['TT152', 'TT58'], kyHieu: { TT152: 'S3a-HKD', TT58: 'S4c-DNSN' } },
  '7.2.1': { loai: 'so', kho: 'ngang', anTam: ['TT152'], kyHieu: { TT58: 'S4b-DNSN', TT133: 'S09-DNN', TT99: 'S21-DN' }, anKhongPS: true },
  '7.2.2': baoCao('ngang', { anKhongPS: true }),
  '7.2.3': { loai: 'so', kho: 'doc', anTam: ['TT152', 'TT58'], kyHieu: { TT133: 'S11-DNN', TT99: 'S23-DN' }, loc: [{ k: 'ts', nhan: 'Tài sản', kieu: 'chon', ds: () => dsTaiSan().map(t => `${t.ma} - ${t.ten}`) }] },
  '7.2.4': { loai: 'so', kho: 'ngang', anTam: ['TT152', 'TT58'], kyHieu: { TT133: 'S10-DNN', TT99: 'S22-DN' } },
  '7.2.5': baoCao('ngang'),
  '8.2.1': baoCao('ngang', { anKhongPS: true }),
  '8.2.2': baoCao('ngang', { anKhongPS: true }),
  '8.2.3': baoCao('ngang', { anKhongPS: true }),
  '8.2.4': baoCao('ngang', { anKhongPS: true }),
  '9.2.1': { loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => dsTkChiPhi(cd) }], kyHieu: { TT133: 'S17-DNN', TT99: 'S36-DN' }, ten: { TT133: 'Sổ chi phí sản xuất, kinh doanh', TT99: 'Sổ chi phí sản xuất, kinh doanh' }, congCot: ['tong', 'km_*'] },   // T1197
  '9.2.2': { loai: 'so', kho: 'ngang', anTam: ALL, kyHieu: { TT133: 'S18-DNN', TT99: 'S37-DN' } },
  '10.2.1': { loai: 'bctc', kho: 'ngang', anTam: ['TT152', 'TT58'], khoa: true, loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu' }], kyHieu: { TT133: 'F01-DNN', TT99: 'S06-DN' }, ten: { TT133: 'Bảng cân đối tài khoản', TT99: 'Bảng cân đối số phát sinh' } },
  '10.2.2': { loai: 'bctc', kho: 'doc', anTam: ['TT152'], khoa: true, th: [2, 4], kyHieu: { TT58: 'B01-DNSN', TT133: 'B01a-DNN', TT99: 'B01-DN' } },
  '10.2.3': { loai: 'bctc', kho: 'doc', khoa: true, th: [2, 4], kyHieu: { TT58: 'B02-DNSN', TT133: 'B02-DNN', TT99: 'B02-DN' } },
  '10.2.4': { loai: 'bctc', kho: 'doc', anTam: ['TT152', 'TT58'], khoa: true, kyHieu: { TT133: 'B03-DNN', TT99: 'B03-DN' }, ten: { TT133: 'Báo cáo lưu chuyển tiền tệ (phương pháp trực tiếp)', TT99: 'Báo cáo lưu chuyển tiền tệ (phương pháp trực tiếp)' } },
  '10.2.5': { loai: 'bctc', kho: 'doc', anTam: ['TT152', 'TT58'], khoa: true, kyHieu: { TT133: 'B09-DNN', TT99: 'B09-DN' } },
  '10.2.6': { loai: 'bctc', kho: 'doc', anTam: ['TT152', 'TT58'], khoa: true, kyHieu: { TT133: 'B03-DNN', TT99: 'B03-DN' }, ten: { TT133: 'Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp)', TT99: 'Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp)' } },
  '10.3.1': baoCao('ngang', { anKhongPS: true }),
  '10.4.1': { loai: 'so', kho: 'ngang', cheDo: ['TT58', 'TT152'], th: [2, 4], hkd: ['loiNhuan'], kyHieu: { TT152: 'S2c-HKD', TT58: 'S2b-DNSN' } },
  '10.4.2': { loai: 'so', kho: 'doc', anTam: ['TT152', 'TT133', 'TT99'], kyHieu: { TT58: 'S4d-DNSN', TT133: 'S23-DNN', TT99: 'S51-DN' } },
  '10.4.3': baoCao('doc', {
    loc: [
      { k: 'lyDo', nhan: 'Lý do nghiệp vụ', kieu: 'chonNhieu', ds: () => [...LY_CHI_PHI, ...LY_PHAN_BO_TEN] },   // T221; lý do là chi phí (T231), lý do phân bổ nhiều kỳ (T700)
    ],
    nhomDuoc: ['lyDo'],
    anKhongPS: true,
  }),
  // Bảng kê chi phí phân bổ nhiều kỳ: lọc theo kỳ và loại thẻ (T934)
  '10.4.4': baoCao('ngang', { loc: [{ k: 'loai', nhan: 'Loại thẻ', kieu: 'chonNhieu', ds: () => ['Chi phí trả trước', 'Công cụ dụng cụ', 'Tài sản cố định'] }], nhomDuoc: ['loai'] }),
  '10.4.5': { loai: 'so', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => dsTkCoSo(cd) }], kyHieu: { TT133: 'S03b-DNN', TT99: 'S03b-DN' }, ten: { TT133: 'Sổ cái', TT99: 'Sổ cái' }, congCot: ['no', 'co'] },
  // Không có mẫu trong thông tư nên không ghi ký hiệu (T1198)
  '10.4.6': { loai: 'baocao', kho: 'doc', cheDo: ['TT133', 'TT99'], khoa: true, loc: [{ k: 'tkLoc', nhan: 'Tài khoản', kieu: 'chonNhieu', ds: (_, cd) => dsTkCoSo(cd) }] },
  // Lọc theo tài khoản, đối tượng; ô Cửa hàng khung lọc tự thêm khi thanh trên xem tất cả cửa hàng; cột Mã, Tên là đối tượng nên không tự sinh ô Hàng hoá (T1205)
  '10.4.7': { loai: 'baocao', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, anKhongPS: true, boTuSinh: ['Hàng hoá'], loc: LOC_CONG_NO },
  '10.4.8': { loai: 'baocao', kho: 'ngang', cheDo: ['TT133', 'TT99'], khoa: true, loc: LOC_CONG_NO },   // T1206
}

/** Phần đầu báo cáo mới (T576, thử ở Sổ quỹ rồi áp mọi sổ, báo cáo): đường dẫn Báo cáo / nhóm, tên báo cáo kèm sao ghim,
 *  dòng thông số lọc, nút Xuất, Tuỳ chỉnh, In cùng hàng tên; thanh lọc khung riêng có ô Tìm, ô Cửa hàng khi xem tất cả cửa hàng.
 *  Báo cáo nào cần giữ đầu cũ thì thêm mã vào DAU_BC_CU */
const DAU_BC_CU = new Set<string>()
/** Tên nhóm báo cáo theo chế độ: TT99, TT133 gọi là Báo cáo tài chính; hộ kinh doanh, siêu nhỏ giữ tên sổ sách (T1125) */
export function tenNhomSoSach(cheDo: CheDo, ngan = false): string {
  const bctc = cheDo === 'TT99' || cheDo === 'TT133'
  if (ngan) return `${bctc ? 'Báo cáo tài chính' : 'Sổ sách'} ${cheDo}`
  return bctc ? `Báo cáo tài chính ${cheDo}` : `Sổ sách kế toán theo ${cheDo}`
}

/** Báo cáo nằm ở nhóm "Sổ sách kế toán theo <chế độ>" của Trung tâm báo cáo: có ký hiệu mẫu; TT99 để Sổ quỹ, Sổ ngân hàng ở nhóm phân hệ; Sổ nhật ký chung ở nhóm Tổng hợp (T1183), Sổ cái ở nhóm Sổ chi tiết (T1189), Sổ nhật ký thu tiền, chi tiền ở nhóm Thu chi (T1188), Sổ chi tiết vật liệu ở nhóm Kho (T1190) */
export const laSoSach = (code: string | undefined, cd: CheDo, s?: Session) => Boolean(kyHieuBC(code, cd, s)) && !((cd === 'TT99' || cd === 'TT133') && GIU_SO_TT.includes(code ?? '')) && !(cd === 'TT99' && ['2.2.1', '2.2.3'].includes(code ?? ''))
export const laDauBcMoi = (slug?: string) => Boolean(slug && !DAU_BC_CU.has(slug.replace(/-/g, '.')))
/** Khoá ô lọc Cửa hàng chung (T576): ghi tên gốc cửa hàng, chỉ có khi thanh trên xem tất cả cửa hàng */
export const K_CUA_HANG = 'cuaHang'
/** Cửa hàng chọn ở ô lọc Cửa hàng; chọn đủ mọi cửa hàng thì như xem tất cả (trả rỗng), không cộng từng cửa hàng */
export const chonCuaHang = (loc: Record<string, string[]>) => { const v = loc[K_CUA_HANG] ?? []; return v.length >= CUA_HANG.length ? [] : v }
/** Báo cáo chỉ xem một cửa hàng: ô Cửa hàng khai kiểu chọn một (T1119) */
export const motCuaHang = (slug?: string) => Boolean(CAU_HINH_BC[slug?.replace(/-/g, '.') ?? '']?.loc?.some(l => l.k === K_CUA_HANG && l.kieu === 'chon'))
/** Phiên dùng để tính báo cáo chỉ xem một cửa hàng: theo ô Cửa hàng, để trống thì theo thanh trên, thanh trên xem tất cả thì cửa hàng đầu tiên. Báo cáo khác giữ nguyên phiên (T1119) */
export const phienMotCh = (s: Session, slug: string | undefined, loc: Record<string, string[]>): Session => {
  if (!motCuaHang(slug)) return s
  const { id } = CUA_HANG.find(c => c.ten === loc[K_CUA_HANG]?.[0]) ?? cuaHangHienTai(s) ?? CUA_HANG[0]
  return id === s.cuaHang ? s : { ...s, cuaHang: id }
}

/** Báo cáo còn giữ (T171,PhuongXT chốt 13/10/2026): mọi gói chỉ còn Sổ quỹ tiền mặt, Sổ ngân hàng;
 *  chế độ TT58 thêm bộ sổ S1 đến S4d-DNSN và báo cáo tài chính B01, B02-DNSN. Báo cáo khác ẩn ở mọi gói, cấu hình vẫn giữ để mở lại */
const GIU_MOI_CHE_DO = ['2.2.1', '2.2.3']
/** Báo cáo lấy theo danh sách iFaster, mở mọi gói, mọi chế độ, PhuongXT chốt 13/10/2026 (T185): quỹ tiền,
 *  công nợ nhà cung cấp 4.2.3, khách hàng 3.2.9, quản trị, kho, mua hàng, bán hàng. Sổ công nợ 2.2.5 bỏ (PhuongXT: thay bằng Công nợ nhà cung cấp, Công nợ khách hàng theo iFaster); TT58 vẫn giữ S4a-DNSN. Không lọc theo anTam, cheDo, trường hợp thuế; muốn ẩn ở gói nào thì bỏ mã khỏi đây hoặc lọc thêm */
export const MO_IFASTER = ['2.2.8', '2.2.9', '4.2.3', '3.2.9', '4.2.7', '10.2.3', '10.4.3', '10.4.4', '5.2.3', '5.2.17', '5.2.11', '5.2.12', '5.2.9', '5.2.10', '4.2.2', '4.2.8', '4.2.1', '4.2.6', '3.2.7', '3.2.10', '3.2.8', '3.2.6',
  '5.2.1', '5.2.15',   // Thẻ kho mở lại mọi gói để bấm hàng hoá ở Xuất nhập tồn mở thẻ kho, PhuongXT chốt 14/10/2026 (T211); Báo cáo kiểm kê mọi gói (T244)
  '3.2.1', '3.2.3', '5.2.5']   // gói Plus theo roadmap: Báo cáo bán hàng, Báo cáo doanh thu, Đối chiếu xuất kho với định lượng, PhuongXT 04/11/2026 (T721); Đối soát với POS 3.2.2 ẩn mọi gói, Trum 25/12/2026 (T1140)
/** Nhóm báo cáo Công nợ riêng, đứng sau nhóm Mua hàng: công nợ nhà cung cấp, khách hàng rời nhóm phân hệ, PhuongXT chốt 14/10/2026 (T217) */
export const NHOM_CONG_NO = { key: 'cong-no', ten: 'Công nợ', ngan: 'Công nợ', icon: 'users', mota: 'Công nợ nhà cung cấp, công nợ khách hàng, tổng hợp phát sinh, thẻ chi tiết công nợ', sau: 'mua-hang', ma: ['4.2.3', '3.2.9', '10.4.7', '10.4.8'] }
/** Nhóm báo cáo Sổ chi tiết, đứng ngay trên nhóm Tổng hợp (T1189) */
export const NHOM_SO_CHI_TIET = { key: 'so-chi-tiet', ten: 'Sổ chi tiết', ngan: 'Sổ chi tiết', icon: 'doc', mota: 'Sổ cái, sổ chi tiết, tổng hợp chữ T theo tài khoản', ma: ['10.4.5', '2.2.2', '10.4.6'] }
/** Nhóm báo cáo (khoá phân hệ) ẩn hẳn theo gói ở màn Báo cáo và tab Báo cáo của phân hệ: gói Free ẩn Kê khai thuế (T218); nhóm Bán hàng mở lại 19/10/2026 (T452) */
export const AN_NHOM_BC: Partial<Record<Goi, string[]>> = { S: ['thue'] }
/** Báo cáo đứng đầu nhóm phân hệ ở màn Báo cáo, theo thứ tự khai; báo cáo khác giữ thứ tự màn: Kho đưa Xuất nhập tồn lên trước Thẻ kho, PhuongXT chốt 14/10/2026 (T219) */
export const DAU_NHOM_BC: Record<string, string[]> = { kho: ['5.2.3', '5.2.17'] }
/** Báo cáo chỉ mở từ báo cáo khác, không hiện ở danh sách báo cáo, menu, tìm kiếm: Chi tiết mua hàng 4.2.1 mở khi bấm nhà cung cấp ở Tổng hợp mua hàng, PhuongXT 13/10/2026 (T200) */
export const CHI_MO_TU_BC = ['4.2.1']
/** Báo cáo chỉ mở từ báo cáo khác theo gói: gói Free ẩn Thẻ kho 5.2.1 khỏi danh sách, vẫn bấm hàng ở Xuất nhập tồn mở được, PhuongXT 20/10/2026 (T506) */
export const CHI_MO_TU_BC_GOI: Partial<Record<Goi, string[]>> = { S: ['5.2.1'] }
/** Báo cáo ẩn hẳn theo gói: gói Free ẩn Tổng hợp xuất kho 5.2.11, Chi tiết xuất kho 5.2.12, PhuongXT 20/10/2026 (T506) */
export const AN_BC_GOI: Partial<Record<Goi, string[]>> = { S: ['5.2.11', '5.2.12'] }
const GIU_TT58 = ['2.2.5', '2.2.7', '3.2.5', '5.2.8', '6.2.4', '6.2.5', '7.2.1', '10.2.2', '10.2.3', '10.4.1', '10.4.2']
/** Bộ BCTC theo TT99, TT133: 10.2.1..10.2.6 (T1100) */
const GIU_BCTC_TT = ['10.2.1', '10.2.2', '10.2.3', '10.2.4', '10.2.5', '10.2.6']
/** Bộ sổ báo cáo TSCĐ theo TT99, TT133: 7.2.1..7.2.5 (T1131) */
const GIU_TSCD_TT = ['7.2.1', '7.2.2', '7.2.3', '7.2.4', '7.2.5']
/** Sổ kế toán theo TT99, TT133 (T1183, T1189, T1188, T1190): Sổ nhật ký chung, Sổ cái, Sổ nhật ký thu tiền, chi tiền, Sổ chi tiết vật liệu, Bảng tổng hợp chi tiết vật liệu (T1191), Sổ chi phí sản xuất, kinh doanh (T1197), Bảng tổng hợp chữ T (T1198), Bảng tổng hợp phát sinh công nợ (T1205), Thẻ chi tiết công nợ (T1206) */
const GIU_SO_TT = ['2.2.4', '10.4.5', '2.2.2', '8.2.1', '2.2.10', '2.2.11', '5.2.8', '5.2.16', '9.2.1', '10.4.6', '10.4.7', '10.4.8']
/** Hộ kinh doanh TT152 (T179): S1a, S2a, S2b-HKD (3.2.5), S2c (10.4.1), S2d (5.2.8), S2e (2.2.7); doanh nghiệp gói Standard chạy TT58 nên không có các sổ này (T632) */
const GIU_TT152_HKD = ['2.2.7', '3.2.5', '5.2.8', '10.4.1']
export const giuBC = (code: string | undefined, cheDo: CheDo, hkd = false) =>
  !!code && (GIU_MOI_CHE_DO.includes(code) || MO_IFASTER.includes(code) || ((cheDo === 'TT99' || cheDo === 'TT133') && (GIU_BCTC_TT.includes(code) || GIU_TSCD_TT.includes(code) || GIU_SO_TT.includes(code))) || (cheDo === 'TT58' && GIU_TT58.includes(code)) || (cheDo === 'TT152' && hkd && GIU_TT152_HKD.includes(code)))

/** Doanh nghiệp gói Free (TT58 trường hợp 1) chỉ có sổ doanh thu S1-DNSN; các sổ khác của bộ TT58 ẩn (T632).
 *  Báo cáo kết quả kinh doanh 10.2.3 vẫn mở, bản lãi lỗ đơn giản không ký hiệu mẫu nên nằm ở nhóm Tổng hợp, không vào nhóm sổ TT58 */
export const anSoTT58GoiStandard = (code: string | undefined, goi: string) =>
  goi === 'S' && !!code && GIU_TT58.includes(code) && !MO_IFASTER.includes(code) && code !== '3.2.5'

/** Ký hiệu mẫu theo chế độ; Sổ doanh thu 3.2.5 đổi mẫu theo trường hợp thuế: TT58 S1, S2a, S3a-DNSN; hộ kinh doanh TT152 S1a, S2a, S2b-HKD (T179) */
export function kyHieuBC(code: string | undefined, cheDo: CheDo, s?: PhienBC): string | undefined {
  if (code === '3.2.5' && cheDo === 'TT58') {
    const th = thTT58(s?.ppGtgt, s?.ppTndn)
    return th === 1 ? 'S1-DNSN' : th === 2 ? 'S2a-DNSN' : 'S3a-DNSN'
  }
  if (code === '10.2.3' && s?.goi === 'S') return undefined   // gói Free xem bản lãi lỗ đơn giản, không theo B02-DNSN (T632)
  if (code === '3.2.5' && cheDo === 'TT152') {
    const c = cachHkd(s)
    return c === 'n1' ? 'S1a-HKD' : c === 'doanhThu' ? 'S2a-HKD' : 'S2b-HKD'
  }
  return code ? CAU_HINH_BC[code]?.kyHieu?.[cheDo] : undefined
}

/** S2b-HKD (hộ kinh doanh tính thuế theo lợi nhuận) chỉ có ở gói Standard như RoadMap; gói Free không hiện Sổ doanh thu 3.2.5 (T179) */
export const anSoHkdGoiStandard = (code: string | undefined, goi: string, s?: PhienBC) => code === '3.2.5' && goi === 'S' && cachHkd(s) === 'loiNhuan'

/** Tên in trên tờ theo chế độ; S1a-HKD (hộ kinh doanh nhóm 1) in Sổ chi tiết doanh thu như iFaster (T179) */
export function tenBC(code: string | undefined, cheDo: CheDo, s?: PhienBC): string | undefined {
  if (code === '3.2.5' && cheDo === 'TT152' && cachHkd(s) === 'n1') return 'Sổ chi tiết doanh thu bán hàng hoá, dịch vụ'
  return code ? CAU_HINH_BC[code]?.ten?.[cheDo] : undefined
}

/** Tên ngắn trên điện thoại (T566): S1a-HKD rút ngắn thành "Sổ doanh thu bán hàng" để vừa 1 dòng */
export function tenBCNgan(code: string | undefined, cheDo: CheDo, s?: PhienBC): string | undefined {
  if (code === '3.2.5' && cheDo === 'TT152' && cachHkd(s) === 'n1') return 'Sổ doanh thu bán hàng'
  return tenBC(code, cheDo, s)
}

export const cauHinhBC = (code?: string) => code ? CAU_HINH_BC[code] : undefined
