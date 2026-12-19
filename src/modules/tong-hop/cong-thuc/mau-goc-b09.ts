// B09 thuyết minh BCTC phần số liệu, TT99 (B09-DN) và TT133 (B09-DNN) (T1099).
import type { CotBaoCao, MauBaoCao } from './kieu'
import { td } from './mau-goc-chung'

/** C01: số cuối kỳ (dòng số dư) hoặc năm nay (dòng phát sinh); C02: đầu năm hoặc năm trước. */
const COT_B09: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Cuối kỳ / Năm nay', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Đầu năm / Năm trước', kieu: 'dong', dinhDang: 'so', hien: true },
]

export function taoB09(cheDo: 'TT99' | 'TT133'): MauBaoCao {
  return {
    ma: `${cheDo}:B09`,
    ten: 'Bản thuyết minh báo cáo tài chính',
    kyHieu: cheDo === 'TT99' ? 'B09-DN' : 'B09-DNN',
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_B09,
    dong: [td('V', 'Thông tin bổ sung cho các khoản mục trình bày trong báo cáo tài chính')],
  }
}
