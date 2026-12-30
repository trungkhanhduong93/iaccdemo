// Gói, chế độ kế toán và danh sách 120 tính năng.
// features.json sinh từ Excel bằng tools/xuat_tinh_nang.py — đừng sửa tay.
import data from './features.json'

export type Goi = 'S' | 'PL' | 'PR'
export const GOIS: Goi[] = ['S', 'PL', 'PR']
/** Gói nên gợi ý theo loại hình đơn vị: hộ kinh doanh Plus, doanh nghiệp Pro (QD165) */
export const goiKhuyenDung = (loai: 'hkd' | 'dn'): Goi => loai === 'hkd' ? 'PL' : 'PR'
/** Gói đang mở bán. Gói khác thì đơn vị ở Standard thấy nhãn Sắp ra mắt, không mua, không dùng thử được (T663, QD165). Mở bán thêm gói thì thêm vào đây.
 *  Đọc qua dangMoBan ở session.tsx để bảng Trạng thái thử đổi được */
export const GOI_MO: Goi[] = ['S', 'PL']
/** Đơn vị mới luôn bắt đầu ở Standard, kể cả khi đã mở bán gói khác (QD165) */
export const GOI_KHOI_TAO: Goi[] = ['S']

export interface Feature {
  c: string      // mã STT trong Excel, vd 3.1.1
  m: number      // vị trí phân hệ trong MODS
  n: string      // tên tính năng
  grp: string    // nhóm con: Chứng từ, Sổ sách, báo cáo...
  g: Goi[]       // các gói có tính năng
  gd: number     // giai đoạn phát hành
  ivt: number    // 1 = kế thừa iPOS Inventory
}

export const MODS: string[] = data.mods

/**
 * Đổi chuỗi ký tự ghép gói từ Excel (vd "SMA", "FSMA", "MA", "A") sang mảng mã gói nội bộ.
 * Lý do: features.json sinh từ Excel mang mã 1 ký tự (F, S, M, A),
 * nhưng app đã chuẩn hoá mã nội bộ thành PL (Plus) và PR (Pro).
 */
export function doiGoiTuExcel(gStr: string): Goi[] {
  const ds: Goi[] = []
  for (const ch of gStr) {
    if (ch === 'F' && !ds.includes('S')) ds.push('S')
    else if (ch === 'S' && !ds.includes('PL')) ds.push('PL')
    else if ((ch === 'M' || ch === 'A') && !ds.includes('PR')) ds.push('PR')
  }
  return ds
}

/** Bổ sung theo sheet Roadmap khi Excel chưa sinh lại features.json: mã tính năng -> các gói có tính năng.
 *  Trum gộp vào Excel và chạy lại tools/xuat_tinh_nang.py rồi thì xoá dòng tương ứng (việc T26). */
const THEO_ROADMAP: Record<string, Goi[]> = {
  '1.12': ['S', 'PL', 'PR'],    // Danh mục quỹ tiền mở cho gói Standard, theo Roadmap 08/10/2026
  '2.2.3': ['S', 'PL', 'PR'],   // Sổ ngân hàng mở cho gói Standard, PhuongXT chốt 08/10/2026
  'X2': ['S', 'PL', 'PR'],      // Nhật ký thao tác mở cho gói Standard, Trum chốt 30/10/2026 (T689)
  '7.2.1': ['PL', 'PR'],             // Mở báo cáo TSCĐ cho Plus (S4b-DNSN, TT58) và Pro
  '7.2.2': ['PR'],             // Mở báo cáo TSCĐ cho Pro, Trum chốt 09/10/2026 (T47 câu 11)
  // Gói Free: Bán hàng chỉ có Bán hàng POS 3.1.1; ẩn Tổng hợp (giữ Báo cáo kết quả kinh doanh 10.2.3, xem ở phân hệ Báo cáo);
  // Kho chỉ còn Kiểm kê 5.1.10 và Báo cáo xuất nhập tồn 5.2.3; mở Mua hàng. PhuongXT chốt 09/10/2026 (T52)
  '5.2.4': ['PL', 'PR'],
  '5.1.2': ['S', 'PL', 'PR'],   // Xuất kho bán hàng mở cho cả 3 gói: Standard xuất hàng theo dõi tồn kho, Plus và Pro xuất món có công thức chế biến (T1001)
  '4.1.1': ['S', 'PL', 'PR'],
  '4.1.2': ['PL', 'PR'],   // Hoá đơn mua hàng (mua hàng không qua kho) mở gói Plus, Pro, dinhlanphuongipacc 13/11/2026 (T821)
  '4.2.1': ['S', 'PL', 'PR'],    // Chi tiết mua hàng mở cho gói Standard, PhuongXT chốt (T63)
  '4.2.2': ['PL', 'PR'],    // Tổng hợp mua hàng mở cho gói Standard (T63); gói Standard ẩn tạm, PhuongXT chốt 15/10/2026 (T251)
  // Bộ báo cáo hộ kinh doanh theo iFaster, Trum chốt 10/10/2026 (T97)
  '3.2.5': ['S', 'PL', 'PR'],
  '2.2.5': ['S', 'PL', 'PR'],
  '5.2.1': ['S', 'PL', 'PR'],   // Thẻ kho mở cho gói Standard để bấm hàng hoá ở Xuất nhập tồn mở thẻ kho, PhuongXT chốt 14/10/2026 (T211)
  '10.1.3': ['PL', 'PR'],   // Số dư ban đầu mở cho Plus: tiền, công nợ, tồn kho, PhuongXT chốt 11/10/2026 (T141)
  // Gói Plus theo tab Tính năng của roadmap, PhuongXT 04/11/2026 (T721): hoá đơn bán hàng, hoá đơn điện tử, hoá đơn điều chỉnh,
  // điều chuyển kho, đồng bộ kho, hoá đơn đầu vào. Hoá đơn bán hàng ẩn lại ở gói Plus, chỉ gói Pro, PhuongXT 04/11/2026
  '3.1.2': ['PR'],
  '3.1.5': ['PL', 'PR'],
  '3.1.6': ['PL', 'PR'],
  '5.1.4': ['PL', 'PR'],
  '11.3': ['PL', 'PR'],
  '11.4': ['PL', 'PR'],
}

/** Màn bổ sung theo thông tư chưa có trong Excel (T47, kế hoạch mục 7.3). Trum cập nhật Excel và chạy lại tools/xuat_tinh_nang.py có đủ mã thì xoá dòng tương ứng ở đây */
const BO_SUNG: (Omit<Feature, 'g'> & { g: Goi[] })[] = [
  { c: '2.2.6', m: 1, n: 'Sổ chi tiết tiền vay', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },
  { c: '2.2.7', m: 1, n: 'Sổ chi tiết tiền', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },
  { c: '2.2.8', m: 1, n: 'Tổng hợp quỹ tiền', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // gói Standard ẩn tạm (T251)
  { c: '2.2.9', m: 1, n: 'Báo cáo dòng tiền', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // gói Standard ẩn tạm (T251)
  { c: '2.2.11', m: 1, n: 'Sổ nhật ký thu tiền', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // TT99 và TT133, đứng trước sổ chi (T1188)
  { c: '2.2.10', m: 1, n: 'Sổ nhật ký chi tiền', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // TT99 và TT133 (T1188)
  { c: '3.2.5', m: 2, n: 'Sổ doanh thu bán hàng', grp: 'Sổ sách, báo cáo', g: ['S', 'PL', 'PR'], gd: 2, ivt: 0 },
  { c: '3.1.7', m: 2, n: 'Bán hàng', grp: 'Chứng từ', g: ['PR'], gd: 2, ivt: 0 },   // bán hàng lập tay ngoài POS, từ gói Pro, PhuongXT thêm (T52)
  { c: '4.1.7', m: 3, n: 'Mua hàng nội bộ', grp: 'Chứng từ', g: ['PR'], gd: 2, ivt: 0 },   // tự sinh từ Bán hàng nội bộ 3.1.3, gói Pro
  { c: '4.2.3', m: 3, n: 'Sổ công nợ nhà cung cấp', grp: 'Sổ sách, báo cáo', g: ['S', 'PL', 'PR'], gd: 2, ivt: 0 },   // PhuongXT thêm cho gói Standard (T52)
  { c: '4.2.4', m: 3, n: 'Tổng hợp nhập', grp: 'Sổ sách, báo cáo', g: ['S', 'PL', 'PR'], gd: 2, ivt: 0 },   // PhuongXT thêm (T63)
  { c: '4.2.5', m: 3, n: 'Chi tiết nhập', grp: 'Sổ sách, báo cáo', g: ['S', 'PL', 'PR'], gd: 2, ivt: 0 },   // PhuongXT thêm (T63)
  { c: '4.2.6', m: 3, n: 'Mua hàng theo ngày', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // gói Standard ẩn tạm (T251)
  { c: '5.2.8', m: 4, n: 'Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // gói Standard bỏ (T52)
  { c: '5.2.16', m: 4, n: 'Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // TT99 và TT133 (T1191)
  { c: '5.2.17', m: 4, n: 'Báo cáo xuất nhập tồn nhà hàng', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // như 5.2.3, tách cột theo loại phiếu nhập, xuất (T1196)
  { c: '6.2.4', m: 5, n: 'Sổ theo dõi nghĩa vụ thuế GTGT', grp: 'Báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },
  { c: '6.2.5', m: 5, n: 'Sổ theo dõi nghĩa vụ thuế khác', grp: 'Báo cáo', g: ['S', 'PL', 'PR'], gd: 2, ivt: 0 },
  { c: '7.2.3', m: 6, n: 'Thẻ tài sản cố định', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },
  { c: '7.2.4', m: 6, n: 'Sổ theo dõi TSCĐ, CCDC tại nơi sử dụng', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },
  { c: '7.2.5', m: 6, n: 'Bảng tính và phân bổ khấu hao', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },
  { c: '10.4.1', m: 9, n: 'Sổ chi tiết doanh thu, chi phí', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },
  { c: '10.4.2', m: 9, n: 'Sổ theo dõi vốn chủ sở hữu', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },
  { c: '10.4.3', m: 9, n: 'Sổ chi phí', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // gói Standard ẩn tạm (T251)
  { c: '10.4.4', m: 9, n: 'Bảng kê chi phí phân bổ nhiều kỳ', grp: 'Sổ sách, báo cáo', g: ['PL', 'PR'], gd: 2, ivt: 0 },   // mỗi dòng chi tiết thẻ một hàng, lọc kỳ và loại thẻ (T934)
  { c: '10.4.5', m: 9, n: 'Sổ cái', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // hình thức Nhật ký chung, TT99 và TT133 (T1189)
  { c: '10.4.6', m: 9, n: 'Bảng tổng hợp chữ T tài khoản', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // TT99 và TT133 (T1198)
  { c: '10.4.7', m: 9, n: 'Bảng tổng hợp phát sinh công nợ', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // nhóm báo cáo Công nợ, TT99 và TT133 (T1205)
  { c: '10.4.8', m: 9, n: 'Thẻ chi tiết công nợ', grp: 'Sổ sách, báo cáo', g: ['PR'], gd: 2, ivt: 0 },   // nhóm báo cáo Công nợ, TT99 và TT133 (T1206)
]

const CHEN_SAU: Record<string, string[]> = {
  '2.2.3': ['2.2.11', '2.2.10'],
  '2.2.5': ['2.2.6', '2.2.7', '2.2.8', '2.2.9'],
  '3.1.1': ['3.1.7'],
  '3.2.4': ['3.2.5'],
  '4.1.3': ['4.1.7'],
  '4.2.2': ['4.2.3', '4.2.4', '4.2.5', '4.2.6'],
  '5.2.7': ['5.2.8', '5.2.16', '5.2.17'],
  '6.2.3': ['6.2.4', '6.2.5'],
  '7.2.2': ['7.2.3', '7.2.4', '7.2.5'],
  '10.3.1': ['10.4.1', '10.4.2', '10.4.3', '10.4.4', '10.4.5', '10.4.6', '10.4.7', '10.4.8'],
}

/** Màn bỏ hẳn ở mọi gói dù có trong Excel. Trum cập nhật Excel bỏ mã rồi thì xoá dòng ở đây */
const DA_BO = new Set([
  '5.2.2',            // Tổng hợp nhập xuất tồn tạm bỏ, trùng Báo cáo xuất nhập tồn 5.2.3, Trum chốt 22/10/2026 (T624)
  '11.1', '11.2',     // Tiện ích Đồng bộ bán hàng, Xuất kho theo định lượng: bỏ ở mọi gói, PhuongXT chốt 10/10/2026 (T100)
])

/** Đổi tên tính năng khi Excel chưa cập nhật. Trum sửa tên trong Excel rồi thì xoá dòng ở đây */
const DOI_TEN: Record<string, string> = {
  '2.2.2': 'Sổ chi tiết các tài khoản',                  // mẫu S38-DN, S19-DNN (T1201)
  '9.2.1': 'Sổ chi phí sản xuất, kinh doanh',            // mẫu S36-DN, S17-DNN (T1197)
  '5.1.10': 'Kiểm kê số lượng',                       // PhuongXT chốt 26/10/2026 (T663)
  '8.1.1': 'Quản lý chi phí phân bổ nhiều kỳ',        // PhuongXT chốt 26/10/2026 (T663)
}

function gopFeatures(): Feature[] {
  const boSungChuaCo = BO_SUNG.filter(b => !data.feats.some(f => f.c === b.c))
  const chenMap = new Map<string, Feature[]>()
  for (const [sauMa, dsMa] of Object.entries(CHEN_SAU)) {
    const items = boSungChuaCo.filter(b => dsMa.includes(b.c))
    if (items.length > 0) chenMap.set(sauMa, items)
  }
  const ds: Feature[] = []
  const daChen = new Set<string>()
  for (const f of data.feats) {
    if (DA_BO.has(f.c)) continue
    const g = THEO_ROADMAP[f.c] ?? doiGoiTuExcel(f.g)
    ds.push({ ...f, g, n: DOI_TEN[f.c] ?? f.n })
    const them = chenMap.get(f.c)
    if (them) {
      for (const b of them) {
        const bg = THEO_ROADMAP[b.c] ?? b.g
        ds.push({ ...b, g: bg })
        daChen.add(b.c)
      }
    }
  }
  for (const b of boSungChuaCo) {
    if (!daChen.has(b.c)) {
      const bg = THEO_ROADMAP[b.c] ?? b.g
      ds.push({ ...b, g: bg })
    }
  }
  return ds
}

export const FEATURES: Feature[] = gopFeatures()
export const FEATURE: Record<string, Feature> = Object.fromEntries(FEATURES.map(f => [f.c, f]))

import { CHE_DO, CHE_DO_MAC_DINH, type CheDo } from './che-do'

export const GOI: Record<Goi, { ten: string; cls: string; mota: string }> = {
  S: { ten: 'Standard', cls: 'st', mota: 'Hộ kinh doanh, cửa hàng nhỏ, không giới hạn cửa hàng, mỗi cửa hàng một kho' },
  PL: { ten: 'Plus', cls: 'md', mota: 'Hộ kinh doanh, DN siêu nhỏ, không dùng tài khoản' },
  PR: { ten: 'Pro', cls: 'ad', mota: 'Doanh nghiệp' },
}

/** Giá gói theo cửa hàng, chỉ bán theo năm (T1143, QD148). Cách tính ở thue-bao.ts */
export const GIA_GOI_NAM: Record<Goi, { gia: string; chuKy: string; ghiChu: string }> = {
  S: { gia: '0 đ', chuKy: '/ trọn đời', ghiChu: 'Miễn phí vĩnh viễn' },
  PL: { gia: '2.400.000 đ', chuKy: '/ cửa hàng / năm', ghiChu: 'Từ cửa hàng thứ 4: 1.800.000 đ mỗi cửa hàng' },
  PR: { gia: '4.200.000 đ', chuKy: '/ cửa hàng / năm', ghiChu: 'Từ cửa hàng thứ 4: 3.000.000 đ mỗi cửa hàng' },
}

/** Điểm nổi bật theo từng gói cho F&B */
export const DIEM_NOI_BAT: Record<Goi, { tieuDe: string; ds: string[] }> = {
  S: {
    tieuDe: 'Hộ kinh doanh & Quán ăn nhỏ',
    ds: [
      'Sổ sách & báo cáo HKD theo TT152/2025',   // khởi tạo thêm mẫu sổ theo nhóm, nhóm 3, 4 ẩn dòng này (T663)
      'Sổ sách & báo cáo DNSN theo TT58 (S1-DNSN)',   // khởi tạo chỉ hiện với doanh nghiệp (T663)
      'Quản lý lãi lỗ đơn giản (doanh thu tự động đồng bộ từ POS FABi)',
      'Quản lý thu chi (tiện ích đồng bộ thu chi tự động từ POS FABi)',
      'Quản lý mua hàng và công nợ nhà cung cấp',
      'Quản lý hao hụt kiểm kê hàng bán thẳng',
      'Kê khai thuế',   // khởi tạo ẩn dòng này khi loại hình, nhóm, cách tính thuế chưa kê khai được ở gói (T663)
      'Miễn phí 100% trọn đời, không giới hạn cửa hàng',
    ],
  },
  PL: {
    tieuDe: 'Hộ kinh doanh, DN siêu nhỏ',
    ds: [
      'Sổ sách, báo cáo đầy đủ theo TT152/2025/TT-BTC hoặc TT58/2026/TT-BTC',
      'Kế toán tiền',
      'Kế toán bán hàng, công nợ phải thu',
      'Kế toán mua hàng, công nợ phải trả',
      'Kế toán kho hàng, công thức định lượng',
      'Kế toán chi phí',
      'Quản lý hoá đơn điện tử',
      'Kê khai thuế',
    ],
  },
  PR: {
    tieuDe: 'Doanh nghiệp',
    ds: [
      'Sổ sách kế toán theo TT133/2016/TT-BTC hoặc TT99/2025/TT-BTC',
      'Kế toán tiền',
      'Kế toán bán hàng, công nợ phải thu',
      'Kế toán mua hàng, công nợ phải trả',
      'Kế toán kho, công thức định lượng',
      'Kế toán giá thành',
      'Kế toán chi phí trả trước',
      'Kế toán tài sản cố định',
      'Kế toán thuế',
      'Kế toán tổng hợp',
      'Quản lý hoá đơn điện tử',
    ],
  },
}

export const CHE_DO_GOI: Record<Goi, string[]> = {
  S: ['TT152/2025/TT-BTC', 'TT58/2026/TT-BTC'],
  PL: ['TT152/2025/TT-BTC', 'TT58/2026/TT-BTC'],
  PR: ['TT133/2016/TT-BTC', 'TT99/2025/TT-BTC'],
}

// Dòng tính năng trên thẻ gói (T1143). Sổ sách, thông tư đã nằm ở khung Chế độ kế toán nên không nhắc lại
export const TINH_NANG: Record<Goi, string[]> = {
  S: ['Quản lý lãi lỗ đơn giản', 'Quản lý thu chi', 'Quản lý mua hàng và công nợ nhà cung cấp', 'Quản lý chi phí phân bổ', 'Kiểm kê hàng hóa', 'Kê khai thuế (phương pháp thuế theo % doanh thu)', 'Miễn phí 100% trọn đời, không giới hạn cửa hàng'],
  PL: DIEM_NOI_BAT.PL.ds.filter(d => !d.startsWith('Sổ sách')),
  PR: DIEM_NOI_BAT.PR.ds.filter(d => !d.startsWith('Sổ sách')),
}

/** Gói thấp nhất có tính năng. */
export function minGoi(code: string): Goi {
  const f = FEATURE[code]
  return (f ? (GOIS.find(g => f.g.includes(g)) ?? 'PR') : 'S') as Goi
}

/** Tính năng có trong gói không. Mã không có trong Excel (màn hệ thống) thì luôn dùng được. */
export function coTrongGoi(code: string | undefined, goi: Goi): boolean {
  if (!code) return true
  const f = FEATURE[code]
  return !f || f.g.includes(goi)
}

/** Cần một trong các mã để mở. */
export function coMotTrong(codes: string[], goi: Goi): boolean {
  return codes.some(c => coTrongGoi(c, goi))
}

export function demTheoGoi(goi: Goi, mod?: number) {
  const fs = FEATURES.filter(f => mod === undefined || f.m === mod)
  return { co: fs.filter(f => f.g.includes(goi)).length, tong: fs.length }
}

/** Gói Free ẩn hẳn tính năng ngoài gói thay vì hiện mờ có khoá (QD22). Gói Plus cũng ẩn hẳn, không hiện màn, ghi chú gói Pro, PhuongXT 04/11/2026 (T721) */
export const anNgoaiGoi = (goi: Goi) => goi !== 'PR'

/** Kiểu ghi sổ theo gói hoặc chế độ kế toán. */
export function kieuGhiSo(x: Goi | CheDo): 'khong' | 'so' | 'noco' {
  if (x in CHE_DO) return CHE_DO[x as CheDo].kieuGhiSo
  return CHE_DO[CHE_DO_MAC_DINH[x as Goi]].kieuGhiSo
}

/** Kiểu ghi sổ của đơn vị đang làm việc (QD81, sửa T825): chỉ gói Pro có ghi sổ (Nợ/Có theo chế độ kế toán);
 *  gói Standard, Plus không ghi sổ, lưu phiếu là xong, kể cả doanh nghiệp chạy TT58. Trum chốt 13/11/2026 */
export function kieuGhiSoDv(s: { goi: Goi; cheDo: CheDo }, _modKey?: string): ReturnType<typeof kieuGhiSo> {
  return s.goi === 'PR' ? kieuGhiSo(s.cheDo) : 'khong'
}

/** Màn thu chi gói Plus giống gói Standard, chỉ thêm tab Đính kèm, PhuongXT 04/11/2026 (T733) */
export const tcNhuStandard = (goi: Goi) => goi === 'S' || goi === 'PL'

