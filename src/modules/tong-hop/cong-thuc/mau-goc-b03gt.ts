// B03 lưu chuyển tiền tệ phương pháp gián tiếp, TT99 (B03-DN) và TT133 (B03-DNN) (T1099).
import type { MauBaoCao } from './kieu'
import { COT_B03, td } from './mau-goc-chung'

/** Mục II, III giống phương pháp trực tiếp: lấy dòng từ mẫu trực tiếp truyền vào. */
export function taoB03GianTiep(cheDo: 'TT99' | 'TT133', b03TrucTiep: MauBaoCao): MauBaoCao {
  return {
    ma: `${cheDo}:B03GT`,
    ten: 'Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp)',
    kyHieu: b03TrucTiep.kyHieu,
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_B03,
    dong: [td('I', 'I. Lưu chuyển tiền từ hoạt động kinh doanh')],
  }
}
