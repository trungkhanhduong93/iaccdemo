// Cấu hình cột báo cáo (T1055 mục 8.7): cột mặc định KN KT DN LK CK, cột tính C01 đến C99.
// Chữ ký đã chốt cho màn T1057, T1059.
import type { CotBaoCao } from './kieu'
import { HAM_CT, phanTichBieuThucCot, tachTuCot, timCotTheoMa, tinhCayCot } from './tinh'

/** Năm cột mặc định của phần mềm, mã cố định. Bản sao dùng làm khung cho mọi báo cáo */
export const COT_MAC_DINH: readonly CotBaoCao[] = [
  { id: 'KN', ma: 'KN', ten: 'Kỳ này', kieu: 'ky', ky: 'kyNay', dinhDang: 'so', hien: true },
  { id: 'KT', ma: 'KT', ten: 'Kỳ trước', kieu: 'ky', ky: 'kyTruoc', dinhDang: 'so', hien: false },
  { id: 'DN', ma: 'DN', ten: 'Đầu năm', kieu: 'ky', ky: 'dauNam', dinhDang: 'so', hien: false },
  { id: 'LK', ma: 'LK', ten: 'Luỹ kế từ đầu năm', kieu: 'ky', ky: 'luyKe', dinhDang: 'so', hien: false },
  { id: 'CK', ma: 'CK', ten: 'Cùng kỳ năm trước', kieu: 'ky', ky: 'cungKyNamTruoc', dinhDang: 'so', hien: false },
]

/** Tên hàm dùng được trong công thức cột, theo thứ tự hiện trên thanh chip */
export const HAM_COT: readonly string[] = ['IF', 'AND', 'OR', 'ABS', 'ROUND', 'MIN', 'MAX']

export interface DongBangHam { cachViet: string; yNghia: string; viDu: string }
/** Bảng hàm mở từ nút "Xem bảng hàm" */
export const BANG_HAM: readonly DongBangHam[] = [
  { cachViet: '+  −  ×  ÷', yNghia: 'Cộng, trừ, nhân, chia. Chia cho 0 ra 0.', viDu: 'KN - KT' },
  { cachViet: '( )', yNghia: 'Tính phần trong ngoặc trước', viDu: '(KN - KT) / KT' },
  { cachViet: '=  <>  >  <  >=  <=', yNghia: 'So sánh, dùng làm điều kiện cho IF, AND, OR', viDu: 'KT <> 0' },
  { cachViet: 'IF(điều kiện; đúng; sai)', yNghia: 'Điều kiện đúng lấy phần thứ hai, sai lấy phần thứ ba', viDu: 'IF(KT <> 0; C01 / KT; 0)' },
  { cachViet: 'AND(đk1; đk2; …)', yNghia: 'Đúng khi mọi điều kiện đều đúng', viDu: 'IF(AND(KN > 0; KT > 0); C01; 0)' },
  { cachViet: 'OR(đk1; đk2; …)', yNghia: 'Đúng khi có ít nhất một điều kiện đúng', viDu: 'IF(OR(KN = 0; KT = 0); 0; C01)' },
  { cachViet: 'ABS(số)', yNghia: 'Bỏ dấu âm', viDu: 'ABS(KN - KT)' },
  { cachViet: 'ROUND(số; số lẻ)', yNghia: 'Làm tròn tới số chữ số lẻ', viDu: 'ROUND(KN / 1000; 0)' },
  { cachViet: 'MIN(a; b; …)', yNghia: 'Lấy số nhỏ nhất', viDu: 'MIN(KN; KT)' },
  { cachViet: 'MAX(a; b; …)', yNghia: 'Lấy số lớn nhất', viDu: 'MAX(C01; 0)' },
]

/** Mã cột tính trống nhỏ nhất C01 đến C99; đủ 99 cột thì null */
export function maCotMoi(ds: readonly CotBaoCao[]): string | null {
  for (let n = 1; n <= 99; n++) {
    const ma = 'C' + String(n).padStart(2, '0')
    if (!ds.some(c => c.ma === ma)) return ma
  }
  return null
}

/** Cột lên báo cáo: cột mặc định trước, cột tính sau, giữ thứ tự trong ds, chỉ cột hien */
export function cotHien(ds: readonly CotBaoCao[]): CotBaoCao[] {
  return [...ds.filter(c => c.kieu === 'ky'), ...ds.filter(c => c.kieu === 'phepTinh')].filter(c => c.hien)
}

class LoiPhanTichCot extends Error {
  daBao: boolean
  laVong: boolean
  constructor(message: string, opts?: { daBao?: boolean; laVong?: boolean }) {
    super(message)
    this.daBao = Boolean(opts?.daBao)
    this.laVong = Boolean(opts?.laVong)
  }
}

/** Lỗi của một cột, '' là đúng. Gồm: cú pháp, mã không có, vòng, cột được dùng đang lỗi, % mà cộng dồn */
export function loiCot(ds: readonly CotBaoCao[], cot: CotBaoCao): string {
  if (cot.kieu !== 'phepTinh') return ''
  const xem = (cotRef: string | undefined, ma: string, chain: string[]): number => {
    const key = (cotRef ?? ma).toUpperCase()
    const c = timCotTheoMa(ds, key)
    if (!c) throw new LoiPhanTichCot(`Không có cột mã ${key}`)
    if (chain.includes(c.id)) {
      throw new LoiPhanTichCot(`Công thức vòng lại chính nó qua cột ${c.ma}`, { laVong: true })
    }
    if (c.kieu === 'phepTinh') {
      const kq = phanTichBieuThucCot(c.bieuThuc)
      if (!kq.ok) {
        throw new LoiPhanTichCot(`Cột ${c.ma} đang lỗi, sửa cột đó trước`, { daBao: true })
      }
      try {
        tinhCayCot(kq.cay, (cr, m) => xem(cr, m, [...chain, c.id]))
      } catch (e) {
        if (e instanceof LoiPhanTichCot && (e.daBao || e.laVong)) throw e
        throw new LoiPhanTichCot(`Cột ${c.ma} đang lỗi, sửa cột đó trước`, { daBao: true })
      }
    }
    return 1
  }

  const kq = phanTichBieuThucCot(cot.bieuThuc)
  if (!kq.ok) return kq.loi
  try {
    tinhCayCot(kq.cay, (cr, m) => xem(cr, m, [cot.id]))
  } catch (e) {
    return e instanceof Error ? e.message : String(e)
  }
  if (cot.congDon && cot.dinhDang === 'phanTram') {
    return 'Tỷ lệ % không cộng dồn được'
  }
  return ''
}

const KY_HIEU_DOC: Record<string, string> = { '*': '×', '/': '÷', '-': '−', '+': '+' }

/** Đọc công thức bằng tên cột: 'KN - KT' thành 'Kỳ này − Kỳ trước' */
export function docCongThuc(ds: readonly CotBaoCao[], bieuThuc: string): string {
  const chuoi = bieuThuc.trim()
  if (!chuoi) return bieuThuc
  const kq = tachTuCot(chuoi)
  if (!kq.ok) return bieuThuc
  const phan = kq.tokens.map(tk => {
    switch (tk.loai) {
      case 'so':
        return String(tk.giaTri)
      case 'dinhDanh': {
        const up = tk.ten.toUpperCase()
        if (HAM_CT[up]) return up
        return timCotTheoMa(ds, up)?.ten || up
      }
      case 'thamChieu': {
        const ref = tk.cot ?? tk.ma
        const ten = timCotTheoMa(ds, ref)?.ten || ref
        return tk.cot ? `${ten}:${tk.ma}` : ten
      }
      case 'toanTu':
        return KY_HIEU_DOC[tk.kyTu]
      case 'soSanh':
        return tk.op
      case 'moNgoac':
        return '('
      case 'dongNgoac':
        return ')'
      case 'chamPhay':
        return ';'
    }
  })
  return phan
    .join(' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .replace(/ ;/g, ';')
    .replace(/\b([A-Z]+) \(/g, (m, k: string) => (HAM_CT[k] ? k + '(' : m))
}

/** Các cột có công thức nhắc tới mã này, để chặn xoá */
export function cotDangDung(ds: readonly CotBaoCao[], ma: string): CotBaoCao[] {
  const key = ma.trim().toUpperCase()
  if (!key || HAM_CT[key]) return []
  return ds.filter(c => {
    if (c.kieu !== 'phepTinh' || c.ma.toUpperCase() === key) return false
    const kq = tachTuCot(c.bieuThuc ?? '')
    if (!kq.ok) return false
    return kq.tokens.some(
      tk =>
        (tk.loai === 'dinhDanh' && !HAM_CT[tk.ten.toUpperCase()] && tk.ten.toUpperCase() === key) ||
        (tk.loai === 'thamChieu' && (tk.cot ?? tk.ma).toUpperCase() === key),
    )
  })
}

function boDau(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
}

/** Gợi ý mã cột khi gõ: khớp đầu mã hoặc tên cột, không phân biệt dấu */
export function goiYMa(ds: readonly CotBaoCao[], chuoi: string): CotBaoCao[] {
  const q = boDau(chuoi).toLowerCase().trim()
  if (!q) return []
  return ds.filter(c => c.ma.toLowerCase().startsWith(q) || boDau(c.ten).toLowerCase().includes(q))
}
