// Đăng ký nguồn kê khai thêm cho Thuế GTGT bản Pro (6.1.1, 6.1.2). File không import gì để các màn nguồn nạp được mà không vòng
import type { Row } from '../../modules/types'

export const nguonThem = new Map<string, (tyLe: boolean) => Row[]>()
/** Màn có chứng từ gốc tự đăng ký hàm trả các dòng kê khai của mình */
export const dkNguonKk = (code: string, f: (tyLe: boolean) => Row[]) => { nguonThem.set(code, f) }
