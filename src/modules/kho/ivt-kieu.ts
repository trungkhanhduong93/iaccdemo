// Kiểu dùng chung của Đồng bộ IVT ở phân hệ Kho gói Plus, Pro (T1211, QD165)
export type LoaiIvtKho = 'nm' | 'ndc' | 'ncb' | 'nsc' | 'nk' | 'tra' | 'ban' | 'xdc' | 'xcb' | 'xsc' | 'xh' | 'xk' | 'kk' | 'tt'

/** Phiếu trên IVT. cn là id cửa hàng (q1, q5, td), kho là tên kho */
export interface PhieuIvtKho { ma: string; loai: LoaiIvtKho; ngay: string; cn: string; kho: string }

/** Một nhóm loại phiếu: dữ liệu mẫu, màn đích của từng loại, cách đưa một phiếu vào sổ. Đồng bộ lại thì vaoSo thay phiếu cũ, giữ số phiếu Acc */
export interface NhomIvt {
  ds: PhieuIvtKho[]
  man: Partial<Record<LoaiIvtKho, string>>
  vaoSo: (p: PhieuIvtKho, ai: string) => void
  /** Lý do phiếu phải chờ ngoài khoá sổ, không có thì trả undefined */
  lyDoCho?: (p: PhieuIvtKho) => string | undefined
}
