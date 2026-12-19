// Màn Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp) 10.2.6 (T1100).
import type { ScreenDef } from '../types'
import { BctcTheoMau } from './BctcTheoMau'

export const B03_GIAN_TIEP: ScreenDef = {
  slug: '10-2-6',
  code: '10.2.6',
  goi: ['PR'],
  nhom: 'Báo cáo tài chính',
  ten: 'Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp)',
  kind: 'custom',
  comp: BctcTheoMau,
}
