// Kiểu dữ liệu công thức báo cáo gói Pro (T1056). Thiết kế: docs/thiet-ke/cong-thuc-bao-cao/THIET-KE.md mục 4.
// File này là hợp đồng chung của tinh.ts, kiem.ts, mau-goc.ts, luu.ts và màn cấu hình: đổi tên ở đây thì đổi mọi nơi.
import type { CheDo } from '../../../app/che-do'

/** 'TT99:B01', 'TT133:B02'; báo cáo tự tạo: 'tu-tao:<id>' */
export type MaMau = string

export type Nguon =
  | { loai: 'soDu'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' }
  | { loai: 'soDuDoiTuong'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' }
  | { loai: 'phatSinh'; ben: 'no' | 'co'; khoang: 'trongKy' | 'luyKe' | 'kyTruoc' | 'cungKyNamTruoc' }

export interface ThanhPhan {
  id: string
  dau: 1 | -1
  nguon: Nguon
  /** Đầu số tài khoản theo chế độ đang dùng, khớp mọi TK con: ['131'], ['111', '112'] */
  tk: string[]
  /** Chỉ lấy, hoặc trừ, bút toán đối ứng với các TK này */
  doiUng?: { kieu: 'chi' | 'tru'; tk: string[] }
  /** Lọc theo danh mục tài khoản theo dõi: khoá là nhãn danh mục (vd 'Quỹ'), giá trị là danh sách mã */
  locDm?: Record<string, string[]>
  /** Tính riêng từng TK con, chỉ cộng phần dương */
  tungTkCon?: boolean
}

export interface ChiTieu {
  /** Khoá ổn định: mã chỉ tiêu với dòng pháp định, 'c-<ngẫu nhiên>' với dòng thêm */
  id: string
  ma?: string
  ten: string
  cap: 0 | 1 | 2 | 3
  kieu: 'tieuDe' | 'chiTiet' | 'tong' | 'nhapTay'
  thanhPhan?: ThanhPhan[]
  /** kieu = 'tong': '[110]+[120]-[130]' */
  bieuThuc?: string
  /** kieu = 'nhapTay': khoá là kỳ 'yyyy-mm' */
  nhapTay?: Record<string, number>
  amVe0?: boolean
  dam?: boolean
  an?: boolean
  anKhiNop?: boolean
  phapDinh?: boolean
  chaId?: string
  drill?: string
}

export type KyCot = 'kyNay' | 'kyTruoc' | 'cungKyNamTruoc' | 'dauNam' | 'luyKe' | { thang: number }

export interface CotBaoCao {
  id: string
  /** Mã dùng trong công thức cột: KN, KT, DN, LK, CK (cột mặc định) hoặc C01 đến C99 (cột tính) */
  ma: string
  ten: string
  kyHieu?: string
  kieu: 'ky' | 'phepTinh'
  ky?: KyCot
  /** kieu = 'phepTinh': 'KN - KT', 'IF(KT <> 0; C01 / KT; 0)'. Hàm IF AND OR ABS ROUND MIN MAX, so sánh = <> > < >= <= */
  bieuThuc?: string
  dinhDang?: 'so' | 'phanTram'
  /** Cột đang hiện trên báo cáo (T1055 mục 8.7) */
  hien: boolean
  /** kieu = 'phepTinh': dòng tổng = cộng số của cột ở các dòng con. Không bật cùng dinhDang 'phanTram' */
  congDon?: boolean
}

export interface MauBaoCao {
  ma: MaMau
  ten: string
  kyHieu?: string
  loai: 'bctc' | 'tuTao'
  phienBanGoc: number
  cot: CotBaoCao[]
  dong: ChiTieu[]
}

/** Trường của dòng pháp định công ty được đè */
export type TruongDe = Pick<ChiTieu, 'kieu' | 'thanhPhan' | 'bieuThuc' | 'nhapTay' | 'amVe0'>

export interface BanGhiDe {
  maMau: MaMau
  donVi: string
  phienBanGoc: number
  sua: Record<string, Partial<TruongDe>>
  them: ChiTieu[]
  /** Bộ cột công ty cấu hình cho mẫu này; không có thì dùng cột của mẫu gốc */
  cot?: CotBaoCao[]
  suaLuc: string
  suaBoi: string
}

export interface PhienBan {
  id: string
  maMau: MaMau
  donVi: string
  luc: string
  boi: string
  ghiChu?: string
  soDongDoi: number
  noiDung: BanGhiDe | MauBaoCao
}

/** Kỳ tính: tháng của năm; dữ liệu giả có tháng 8, 9, 10/2026 */
export interface KyTinh { thang: number; nam: number }

export interface Loi {
  muc: 'nang' | 'nhe'
  dongId?: string
  thongBao: string
}

/** Một dòng của hộp "Vì sao ra số này" */
export interface DienGiai { thanhPhanId: string; tk: string; giaTri: number }

export interface KetQua {
  /** giaTri[dongId][cotId]; null là ô trống (dòng tiêu đề, chia cho 0, chưa có dữ liệu) */
  giaTri: Record<string, Record<string, number | null>>
  dienGiai: Record<string, Record<string, DienGiai[]>>
  loi: Loi[]
}

// Chữ ký hàm chốt cho các file cùng thư mục:
// tinh.ts:     export function tinhBaoCao(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): KetQua
// kiem.ts:     export function kiemMau(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): Loi[]
// mau-goc.ts:  export const MAU_GOC: Record<MaMau, MauBaoCao>
// luu.ts:      export function gopMau(goc: MauBaoCao, de: BanGhiDe | null): MauBaoCao
//              export function docBanGhiDe(donVi: string, ma: MaMau): BanGhiDe | null
//              export function luuBanGhiDe(de: BanGhiDe): void   (kèm ghi PhienBan, giữ 30 bản)
//              export function docPhienBan(donVi: string, ma: MaMau): PhienBan[]
export type { CheDo }
