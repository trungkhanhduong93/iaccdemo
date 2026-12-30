// Quyền Thiết lập công thức báo cáo gói Pro (T1058, QD164): không có quyền thì mở công thức ở chế độ chỉ xem.
import { ROLE } from '../../../data/mock'
import type { Session } from '../../../app/session'

/** Dòng quyền ở màn Chức vụ và phân quyền, phân hệ Kế toán tổng hợp */
export const MAN_CONG_THUC = 'cong-thuc-bao-cao'

export const duocSuaCongThuc = (s: Session, vaiTro: string = ROLE[s.role]): boolean =>
  s.goi === 'PR' && (s.quyenCongThuc?.[vaiTro] ?? vaiTro === ROLE.ktt)
