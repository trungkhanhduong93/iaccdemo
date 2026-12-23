// Kiểu dữ liệu công thức báo cáo gói Pro (T1056). Thiết kế: docs/thiet-ke/cong-thuc-bao-cao/THIET-KE.md mục 4.
// File này là hợp đồng chung của tinh.ts, kiem.ts, mau-goc.ts, luu.ts và màn cấu hình: đổi tên ở đây thì đổi mọi nơi.
import type { CheDo } from '../../../app/che-do'

/** 'TT99:B01', 'TT133:B02'; báo cáo tự tạo: 'tu-tao:<id>' */
export type MaMau = string

export type Nguon =
  | { loai: 'soDu'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' | 'dauKyTruoc' | 'cuoiKyTruoc' }
  | { loai: 'soDuDoiTuong'; ben: 'no' | 'co'; moc: 'dauNam' | 'dauKy' | 'cuoiKy' }
  | { loai: 'phatSinh'; ben: 'no' | 'co'; khoang: 'trongKy' | 'luyKe' | 'kyTruoc' | 'cungKyNamTruoc' }
  /** Số gõ thẳng vào ThanhPhan.giaTri, không lấy từ tài khoản (T1077) */
  | { loai: 'giaTri' }

/** Khoá cột lọc ở lưới thành phần (T1077). Danh sách cột, tên, nhóm: cot-loc.ts */
export type KhoaLoc =
  | 'ctu' | 'dt' | 'ndt' | 'ldt' | 'cv' | 'ncv' | 'mcp' | 'nmcp' | 'dv' | 'hh' | 'nhh'
  | 'sp' | 'kho' | 'quy' | 'nh' | 'nt' | 'kmdt' | 'thue' | 'lts' | 'nv' | 'ld'

/** pd = phủ định: loại trừ các mã này thay vì chỉ lấy */
export interface LocThanhPhan { ma: string[]; pd?: boolean }

export interface ThanhPhan {
  id: string
  /** Mã cột số 'C01'..'C99' mà thành phần này ghi vào */
  cot: string
  dau: 1 | -1
  nguon: Nguon
  /** Đầu số tài khoản theo chế độ đang dùng, khớp mọi TK con: ['131'], ['111', '112'] */
  tk: string[]
  /** Chỉ lấy, hoặc trừ, bút toán đối ứng với các TK này */
  doiUng?: { kieu: 'chi' | 'tru'; tk: string[] }
  /** Lọc theo cột của lưới thành phần (T1077) */
  loc?: Partial<Record<KhoaLoc, LocThanhPhan>>
  /** nguon.loai = 'giaTri': số gõ vào */
  giaTri?: number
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
  /** kieu = 'nhapTay': khoá ngoài mã cột 'C01', khoá trong kỳ 'yyyy-mm' */
  nhapTay?: Record<string, Record<string, number>>
  amVe0?: boolean
  dam?: boolean
  an?: boolean
  /** kieu = 'chiTiet': tách dòng theo mã của cột lọc này khi hiện báo cáo (Field nhóm, Bảng nhóm, QD143) */
  nhom?: KhoaLoc
  phapDinh?: boolean
  chaId?: string
  drill?: string
}

export interface CotBaoCao {
  id: string
  /** Mã dùng trong công thức cột: C01 đến C99 (BCTC, tự tạo) hoặc mã cột báo cáo thường */
  ma: string
  ten: string
  kyHieu?: string
  kieu: 'dong' | 'phepTinh' | 'ky'
  /** kieu = 'phepTinh': 'C01 - C02', 'IF(C02 <> 0; C01 / C02; 0)'. Hàm IF AND OR ABS ROUND MIN MAX, so sánh = <> > < >= <= */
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

/** Trường của dòng pháp định công ty được đè. Mã, tên mở từ T1118 */
export type TruongDe = Pick<ChiTieu, 'ma' | 'ten' | 'kieu' | 'thanhPhan' | 'bieuThuc' | 'nhapTay' | 'amVe0' | 'dam' | 'an' | 'nhom'>

export interface BanGhiDe {
  maMau: MaMau
  donVi: string
  phienBanGoc: number
  sua: Record<string, Partial<TruongDe>>
  them: ChiTieu[]
  /** id dòng mẫu công ty đã xoá (T1118) */
  xoa?: string[]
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

/** Kỳ tính dạng khoảng ngày; dữ liệu giả có tháng 8, 9, 10/2026 */
export interface KyTinh { tu: Date; den: Date }

export interface Loi {
  muc: 'nang' | 'nhe'
  dongId?: string
  thongBao: string
}

/** Một dòng của hộp "Vì sao ra số này" */
export interface DienGiai { thanhPhanId: string; tk: string; giaTri: number }

/** Một dòng con của chỉ tiêu có `nhom` (QD143) */
export interface DongTach {
  /** Mã trong danh mục nhóm; '' là phần bút toán không có mã */
  ma: string
  /** Tên trong danh mục, không có tên thì là mã; phần không có mã thì là tên chỉ tiêu */
  ten: string
  /** Khoá là id cột, cùng khoá với giaTri[dongId] */
  giaTri: Record<string, number | null>
}

export interface KetQua {
  /** giaTri[dongId][cotId]; null là ô trống (dòng tiêu đề, chia cho 0, chưa có dữ liệu) */
  giaTri: Record<string, Record<string, number | null>>
  dienGiai: Record<string, Record<string, DienGiai[]>>
  loi: Loi[]
  /** Thành phần có lọc theo cột chưa có dữ liệu mẫu (tinh: false): không cộng, ghi chú dưới báo cáo */
  chuaTinh: { dongId: string; thanhPhanId: string; cot: KhoaLoc[] }[]
  /** tach[dongId]: dòng con của chỉ tiêu có `nhom`, đã xếp thứ tự. Không có khoá thì dòng hiện như thường */
  tach: Record<string, DongTach[]>
}

// Chữ ký hàm chốt cho các file cùng thư mục:
// tinh.ts:     export function tinhBaoCao(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): KetQua
// dong-hien.ts: export function dongHienBaoCao(mau: MauBaoCao, kq: KetQua): DongHien[]
// kiem.ts:     export function kiemMau(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): Loi[]
// mau-goc.ts:  export const MAU_GOC: Record<MaMau, MauBaoCao>
// luu.ts:      export function gopMau(goc: MauBaoCao, de: BanGhiDe | null): MauBaoCao
//              export function docBanGhiDe(donVi: string, ma: MaMau): BanGhiDe | null
//              export function luuBanGhiDe(de: BanGhiDe): void   (kèm ghi PhienBan, giữ 30 bản)
//              export function docPhienBan(donVi: string, ma: MaMau): PhienBan[]
export type { CheDo }
