// Danh sách loại chứng từ cho Cấu hình kế toán, tab Chứng từ: lấy thẳng từ các màn chứng từ trong registry,
// nên thêm hoặc bỏ một màn chứng từ thì danh sách này đi theo. Chỉ màn Hệ thống dùng file này (import registry ở đây, không ở cau-hinh-ct.ts, để khỏi vòng import).
import { MODULES, tenMan } from './registry'
import { CT_TU_DONG, khoaCt } from './cau-hinh-ct'

export interface LoaiCt {
  k: string           // khoá lưu cấu hình, khớp khoaCt ở form chứng từ
  ten: string
  tt: string          // tiền tố mặc định
  kenh?: 'tm' | 'nh'  // phiếu thu, chi tách tiền mặt, ngân hàng
  ly?: boolean        // có tuỳ chọn Lý do nghiệp vụ hiện ở đầu phiếu
  kho?: string        // có tuỳ chọn Kho hiện ở đầu phiếu, giá trị là nhãn Kho nhập hoặc Kho xuất
  thue?: boolean      // có tuỳ chọn Đơn giá mặc định bao gồm thuế
  auto?: boolean      // chứng từ hệ thống tự sinh, chỉ cấu hình cách đánh số
}
export interface NhomCt { nhom: string; ds: LoaiCt[] }

// Phiếu thu, chi ở màn 2.1.1: ghi rõ tiền mặt hay ngân hàng
const TIEN: Record<string, { ten: string; kenh?: 'tm' | 'nh'; ly?: boolean }> = {
  thu: { ten: 'Phiếu thu tiền mặt', kenh: 'tm', ly: true }, chi: { ten: 'Phiếu chi tiền mặt', kenh: 'tm', ly: true },
  bc: { ten: 'Phiếu thu ngân hàng', kenh: 'nh', ly: true }, unc: { ten: 'Phiếu chi ngân hàng', kenh: 'nh', ly: true }, cq: { ten: 'Chuyển quỹ' },
}
const THU_TU_TIEN = ['thu', 'bc', 'chi', 'unc', 'cq']

// Chứng từ không theo quy tắc đánh số nên không có ở danh sách này (T1069), tra theo tiền tố
const KHONG_DANH_SO = ['DCCN', 'BSHD', 'BSG', 'DCTS', 'NKH', 'TLTS', 'DCCC', 'GGCC', 'KKCC', 'NVK']
// Tên ở danh sách này khác tên nút trên màn (T1069), tra theo tiền tố
const TEN_DANH_SO: Record<string, string> = { TS: 'Thẻ tài sản cố định', TCP: 'Thẻ chi phí phân bổ' }

export function dsLoaiCt(): NhomCt[] {
  const nhoms: NhomCt[] = []
  for (const m of MODULES) {
    const ds: LoaiCt[] = []
    for (const sc of m.screens) {
      const v = sc.voucher
      if (sc.kind !== 'voucher' || !v) continue
      if (v.loai?.length) {
        const loai = m.key === 'tien' ? [...v.loai].sort((a, b) => THU_TU_TIEN.indexOf(a.k) - THU_TU_TIEN.indexOf(b.k)) : v.loai
        for (const l of loai) {
          const t = m.key === 'tien' ? TIEN[l.k] : undefined
          ds.push({ k: khoaCt(m.key, sc.slug, l.k), ten: t?.ten ?? l.ten, tt: l.prefix || v.prefix, kenh: t?.kenh, ly: t?.ly })
        }
        continue
      }
      ds.push({
        k: khoaCt(m.key, sc.slug), ten: tenMan(sc), tt: v.prefix,
        // Khớp điều kiện form chứng từ thật sự áp dụng: kho đầu phiếu ở bán hàng và mua hàng (MH, MSC); đơn giá gồm thuế ở bán hàng nhập tay
        kho: m.key === 'ban-hang' && !v.khongXuatKho ? 'Kho xuất' : m.key === 'mua-hang' && (v.prefix === 'MH' || v.prefix === 'MSC') ? 'Kho nhập' : undefined,
        thue: m.key === 'ban-hang' && (Boolean(v.dongPos) || sc.code === '3.1.7'),   // Bán hàng 3.1.7 là chứng từ bán hàng lập tay gói Pro
      })
    }
    const giu = ds.filter(x => !KHONG_DANH_SO.includes(x.tt)).map(x => ({ ...x, ten: TEN_DANH_SO[x.tt] ?? x.ten }))
    // Thẻ dư đầu kỳ lập ở màn Chi phí chờ phân bổ, không phải màn chứng từ nên thêm tay
    if (m.key === 'ccdc') giu.push({ k: 'ccdc/the-dau-ky', ten: 'Thẻ chi phí phân bổ đầu kỳ', tt: 'TDK' })
    // Xuất, Nhập điều chuyển là màn tự viết, không phải màn chứng từ chung, nên cũng thêm tay
    if (m.key === 'kho') giu.push({ k: 'kho/5-1-4', ten: 'Xuất điều chuyển', tt: 'XNB' }, { k: 'kho/5-1-4-2', ten: 'Nhập điều chuyển', tt: 'NNB' })
    if (giu.length) nhoms.push({ nhom: m.ten, ds: giu })
  }
  nhoms.push({ nhom: 'Chứng từ tự động', ds: CT_TU_DONG.map(x => ({ k: x.k, ten: x.ten, tt: x.tt, auto: true })) })
  return nhoms
}
