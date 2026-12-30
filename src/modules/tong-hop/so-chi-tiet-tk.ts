// Sổ chi tiết các tài khoản 2.2.2, mẫu S38-DN (TT99), S19-DNN (TT133) (T1201): như Sổ cái 10.4.5, thêm số dư sau từng dòng.
// Dòng lấy nguyên từ Sổ cái nên số dư, phát sinh khớp Sổ cái, Sổ nhật ký chung.
import type { Col, ReportCfg, Row } from '../types'
import { SO_CAI_NKC, soCaiTrongKhoang } from './so-cai-nkc'

const cols: Col[] = [
  { k: 'ngay', t: 'Ngày, tháng ghi sổ', c: true, w: 92, kyHieu: 'A' },
  { k: 'so', t: 'Số hiệu', nhom: 'Chứng từ', cls: 'code', w: 120, kyHieu: 'B' },
  { k: 'ngayCt', t: 'Ngày, tháng', nhom: 'Chứng từ', c: true, w: 92, kyHieu: 'C' },
  { k: 'dg', t: 'Diễn giải', kyHieu: 'D' },
  { k: 'tkDu', t: 'TK đối ứng', c: true, w: 80, kyHieu: 'E' },
  { k: 'no', t: 'Nợ', nhom: 'Số phát sinh', num: true, w: 120, kyHieu: '1' },
  { k: 'co', t: 'Có', nhom: 'Số phát sinh', num: true, w: 120, kyHieu: '2' },
  { k: 'duNo', t: 'Nợ', nhom: 'Số dư', num: true, w: 120, kyHieu: '3' },
  { k: 'duCo', t: 'Có', nhom: 'Số dư', num: true, w: 120, kyHieu: '4' },
]

/** Sổ cái thành sổ chi tiết: số dư đầu, cuối kỳ chuyển sang cột Số dư, mỗi dòng phát sinh ghi số dư sau dòng đó */
function themSoDu(soCai: Row[]): Row[] {
  let du = 0
  return soCai.map(r => {
    if (r._moSo || r._dong === 'cong') return r
    const ps = Number(r.no ?? 0) - Number(r.co ?? 0)
    du = r._dong ? ps : du + ps
    return { ...r, ...(r._dong ? { no: undefined, co: undefined } : {}), duNo: Math.max(0, du), duCo: Math.max(0, -du) }
  })
}

/** Thu hẹp sổ về khoảng ngày trong tháng ở điện thoại: trả số dư đầu về cột Nợ, Có rồi tính lại như Sổ cái */
export const soChiTietTrongKhoang = (ds: Row[], viTri: (ngay: string) => -1 | 0 | 1): Row[] =>
  themSoDu(soCaiTrongKhoang(ds.map(r => r._dong === 'dau' ? { ...r, no: r.duNo, co: r.duCo } : r), viTri))

export const SO_CHI_TIET_TK: ReportCfg = { ...SO_CAI_NKC, phuDe: undefined, cols, rows: (...p) => themSoDu(SO_CAI_NKC.rows!(...p)) }
