// Thuê bao bán theo cửa hàng: giá, voucher, hạn (T1143, QD148). Dữ liệu giả, chưa có máy chủ.
import { HOM_NAY } from '../data/mock'
import type { Goi } from './plan'

export type GoiTraPhi = 'PL' | 'PR'
/** [giá gốc, giá ưu đãi] mỗi cửa hàng mỗi năm */
export const GIA: Record<GoiTraPhi, [number, number]> = { PL: [2_400_000, 1_800_000], PR: [4_200_000, 3_000_000] }
export const UU_DAI_TU = 4           // 3 cửa hàng đầu của đơn vị giá gốc, từ cửa hàng thứ 4 giá ưu đãi (QD166)
/** Tiền thuê bao một năm của n cửa hàng mua cùng lúc ở đơn vị chưa có cửa hàng nào còn hạn */
export const tienNam = (goi: GoiTraPhi, n: number) => { const uu = Math.max(0, n - UU_DAI_TU + 1); return (n - uu) * GIA[goi][0] + uu * GIA[goi][1] }
export const PHI_NGAY = 1_500_000    // triển khai ban đầu, bắt buộc ở lần mua đầu
export const PHI_BUOI = 1_000_000    // một buổi training
export const NHAC_TRUOC = 30         // ngày
export const SO_NGAY_DUNG_THU = 15   // mỗi MST một lần, chung cho Plus và Pro (QD165)
export const TONG_DAI = '1900 4766'

/** Việc làm khi đơn được kích hoạt: gói, hạn mới từng cửa hàng, cửa hàng đưa vào đơn vị (tu: đơn vị đang giữ) */
export interface KqDon { goi: GoiTraPhi; han: Record<string, string>; them?: { id: string; ten: string; khuVuc: string; tu?: string }[] }
/** tt: cho là chờ thanh toán, tra là đã trả chờ kích hoạt, huy là đã huỷ, không có là xong. loai hotro: đơn phí hỗ trợ thêm, không tính là đã mua gói (QD165) */
export interface DonTB { ngay: string; nd: string; tien: number; ma?: string; loai?: 'hotro'; tt?: 'cho' | 'tra' | 'huy'; kq?: KqDon }
export const dangCho = (d: DonTB) => d.tt === 'cho' || d.tt === 'tra'
/** Đơn đang chờ của đơn vị, mỗi đơn vị nhiều nhất một đơn, giữ tới khi khách huỷ (QD165) */
export const donDangCho = (tb?: ThueBao) => tb?.don.find(dangCho)
/** han: mã cửa hàng (hoặc 'moiN' là suất chưa gắn cửa hàng) → ngày hết hạn dd/mm/yyyy */
/** thu: phiên cũ còn lưu, không dùng để tính hạn. Dùng thử là hạn chung của cả MST (dungThuDv, thuGoi), cửa hàng chỉ có hạn thuê bao (T1169) */
export interface ThueBao { han: Record<string, string>; don: DonTB[]; thu?: Record<string, string>; goi?: Goi }

export const vnd = (n: number) => n.toLocaleString('vi-VN') + ' đ'

export const sangNgay = (s: string) => { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d) }
export const chuoiNgay = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
export const congNgay = (n: number) => chuoiNgay(new Date(HOM_NAY.getFullYear(), HOM_NAY.getMonth(), HOM_NAY.getDate() + n))
export const conNgay = (han: string) => Math.round((+sangNgay(han) - +HOM_NAY) / 86_400_000)
/** Thời hạn bán được (năm) và số tháng tặng thêm */
export type SoNam = 1 | 2 | 3
export const THANG_TANG: Record<SoNam, number> = { 1: 0, 2: 3, 3: 6 }
/** Gia hạn: còn hạn thì cộng tiếp vào hạn cũ, hết hạn thì tính từ hôm nay (không ân hạn) */
export function hanMoi(han?: string, nam: SoNam = 1) {
  const goc = han && conNgay(han) >= 0 ? sangNgay(han) : HOM_NAY
  return chuoiNgay(new Date(goc.getFullYear() + nam, goc.getMonth() + THANG_TANG[nam], goc.getDate()))
}

/** Hạn thuê bao của một cửa hàng và nhãn cảnh báo, chung cho Danh mục cửa hàng web và điện thoại. null: đơn vị chưa mua gói (đang dùng thử) */
export function hanCuaHang(tb: ThueBao, id: string): { han: string; nhan?: string; het: boolean } | null {
  const han = tb.han[id]
  if (!han) return null
  const con = conNgay(han)
  return con < 0 ? { han, het: true, nhan: 'Đã hết hạn' } : { han, het: false, nhan: con <= NHAC_TRUOC ? `Còn ${con} ngày` : undefined }
}

/** Thêm hạn mẫu cho cửa hàng mẫu T1169 chưa có hạn: bt đã hết hạn, tb sắp hết hạn, pn còn hạn dài */
export function themHanMau(tb: ThueBao, mau: { id: string }[]): ThueBao {
  const NGAY: Record<string, number> = { bt: -3, tb: 25, pn: 285 }
  return { ...tb, han: { ...Object.fromEntries(mau.filter(c => c.id in NGAY).map(c => [c.id, congNgay(NGAY[c.id])])), ...tb.han } }
}

/** Dữ liệu mẫu cho đơn vị đã mua: cửa hàng đầu đã hết hạn, cửa hàng thứ hai sắp hết hạn */
export function thueBaoMau(cuaHang: { id: string }[], goi: GoiTraPhi): ThueBao {
  const han = Object.fromEntries(cuaHang.map((c, i) => [c.id, congNgay([-15, 14][i] ?? 285)]))
  const n = Object.keys(han).length
  return { han, don: [{ ngay: congNgay(-80), nd: `Mua mới ${n} cửa hàng`, tien: tienNam(goi, n) + PHI_NGAY }] }
}

export interface Voucher { loai: 1 | 2; kieu: 'pt' | 'tien'; muc: number; ten: string }
/** loai 1: thuê bao, 2: triển khai và training. Mã mẫu để thử */
export const VOUCHER: Record<string, Voucher> = {
  TB10: { loai: 1, kieu: 'pt', muc: 10, ten: 'giảm 10% thuê bao' },
  TB500: { loai: 1, kieu: 'tien', muc: 500_000, ten: 'giảm 500.000 đ thuê bao' },
  TK20: { loai: 2, kieu: 'pt', muc: 20, ten: 'giảm 20% phí triển khai' },
  TK500: { loai: 2, kieu: 'tien', muc: 500_000, ten: 'giảm 500.000 đ phí triển khai' },
}
const soGiam = (tam: number, ma: string, loai: 1 | 2) => {
  const v = VOUCHER[ma]
  if (!v || v.loai !== loai) return 0
  return Math.min(tam, v.kieu === 'pt' ? Math.round(tam * v.muc / 100) : v.muc)
}

export interface DauVaoDon {
  goi: GoiTraPhi
  co: number      // cửa hàng đang còn hạn
  don: number     // cửa hàng trong đơn (gia hạn + mua mới); 0 là chỉ đặt training
  them: number    // trong đó bao nhiêu cửa hàng chưa còn hạn (mua mới, mua lại)
  uu: number      // trong đó bao nhiêu cửa hàng được giá ưu đãi (QD166)
  lanDau: boolean // lần mua đầu của MST: bắt buộc triển khai ban đầu
  ngay: number
  buoi: number
  coBuoi?: boolean  // đơn đổi gói luôn cho chọn buổi triển khai thêm
  v1: string      // mã voucher thuê bao đã áp
  v2: string      // mã voucher triển khai đã áp
  nam?: SoNam     // thời hạn thuê bao, mặc định 1 năm
}
export function tinhDon({ goi, co, don, them, uu, lanDau, ngay, buoi, coBuoi, v1, v2, nam = 1 }: DauVaoDon) {
  const tong = co + them
  const [goc, giaUu] = GIA[goi].map(g => g * nam)   // giá mỗi cửa hàng cho cả thời hạn
  const tam = (don - uu) * goc + uu * giaUu
  const giam = soGiam(tam, v1, 1)
  const soNgay = lanDau && don ? Math.max(1, ngay) : 0
  const moiTraining = !!coBuoi || !don || tong >= 2   // mua 1 cửa hàng đầu tiên thì chỉ có triển khai ban đầu
  const soBuoi = moiTraining ? buoi : 0
  const phi = soNgay * PHI_NGAY + soBuoi * PHI_BUOI
  const giam2 = soGiam(phi, v2, 2)
  return { don, uu, goc, giaUu, tam, giam, soNgay, soBuoi, moiTraining, phi, giam2, tra: tam - giam + phi - giam2 }
}

/** Đổi gói Plus, Pro: số ngày còn lại của gói cũ quy đổi theo giá sang ngày của gói mới. uu: cửa hàng được giá ưu đãi */
export const quyDoi = (ngay: number, cu: GoiTraPhi, moi: GoiTraPhi, uu: boolean) => Math.round(ngay * GIA[cu][uu ? 1 : 0] / GIA[moi][uu ? 1 : 0])
/** Hạn mới sau đổi gói: hôm nay + ngày quy đổi + 1 năm mua trong đơn */
export const hanDoiGoi = (ngay: number, nam: SoNam = 1) => hanMoi(congNgay(ngay), nam)

export const CAU_HOI: [string, string][] = [
  ['Mua lần đầu thì trả những gì?', `Phí thuê bao 1, 2 hoặc 3 năm cho từng cửa hàng (mua 2 năm được tặng ${THANG_TANG[2]} tháng, mua 3 năm được tặng ${THANG_TANG[3]} tháng) và phí triển khai ban đầu ${vnd(PHI_NGAY)} mỗi ngày (bắt buộc, tối thiểu 1 ngày).`],
  ['Khi nào được ưu đãi đơn vị?', `Từ cửa hàng thứ ${UU_DAI_TU} của đơn vị, tính cả cửa hàng đang còn hạn và cửa hàng mua trong đơn. ${UU_DAI_TU - 1} cửa hàng đầu tính giá gốc. Khi gia hạn, đơn vị có từ ${UU_DAI_TU} cửa hàng đang còn hạn thì mọi cửa hàng gia hạn được giá ưu đãi.`],
  ['Dùng thử thế nào?', `Mỗi mã số thuế được dùng thử Plus hoặc Pro một lần, ${SO_NGAY_DUNG_THU} ngày. Hết thời gian dùng thử mà chưa mua, đơn vị tự về gói Standard, dữ liệu được giữ nguyên. Mua đúng gói đang thử thì hạn mới cộng thêm số ngày thử còn lại, mua gói khác thì tính từ ngày mua.`],
  ['Mua thêm cho cửa hàng khác sau này thế nào?', 'Khi đã dùng gói trả phí, tích cửa hàng trong danh sách hoặc vào mục Mua thêm cửa hàng để mua. Cửa hàng mua thêm chỉ vào đơn vị sau khi trả tiền xong. Mỗi cửa hàng có hạn riêng, còn hạn gói cũ thì được cộng hoặc quy đổi số ngày còn lại.'],
  ['Cần thêm buổi triển khai hoặc hỗ trợ?', `Chọn thêm buổi trong đơn hàng, hoặc bấm "Mua phí hỗ trợ thêm". Giá ${vnd(PHI_BUOI)} mỗi buổi.`],
  ['Đang dùng Plus muốn lên Pro, hoặc ngược lại?', 'Mua thuê bao gói mới theo năm. Số ngày còn lại của gói cũ được quy đổi sang ngày của gói mới. Đơn tính cho mọi cửa hàng của đơn vị, kể cả cửa hàng đã hết hạn. Cửa hàng không dùng nữa thì ngừng hoạt động ở Danh mục Cửa hàng trước khi mua.'],
  ['Muốn chuyển về Standard?', `Vui lòng gọi ${TONG_DAI} để được hỗ trợ.`],
  ['Hết hạn thì sao?', `Phần mềm nhắc trước ${NHAC_TRUOC} ngày, không có ân hạn. Hết hạn thì cửa hàng vẫn ở gói đang dùng nhưng chỉ xem được số liệu, gia hạn xong mới lập tiếp chứng từ. Đơn vị không tự về gói Standard.`],
]

/** Dữ liệu mẫu cho cửa hàng chưa thuộc MST nào nhưng từng mua thuê bao ở đơn vị cũ: gói cũ, số ngày còn lại (âm là đã hết hạn) */
export const GOI_CU_MAU: Record<string, { goi: GoiTraPhi; ngay: number }> = {
  gv: { goi: 'PL', ngay: 120 }, hk: { goi: 'PR', ngay: 200 }, cg: { goi: 'PL', ngay: -20 },
}

/** Tài khoản thật nhận tiền thuê bao. bin: mã ngân hàng trong VietQR (970407 là Techcombank) */
export const TK_NHAN = { nganHang: 'Techcombank chi nhánh Đông Đô, Hà Nội', bin: '970407', chuTk: 'Công ty Cổ phần iPOS.vn', soTk: '11722990944013' }
/** Nội dung chuyển khoản, không dấu, trùng với nội dung nằm trong mã QR. Mã đơn mẫu: 4 số cuối MST và ngày */
export const maDon = (mst: string) => `DH${mst.slice(-4)}${congNgay(0).replace(/(\d\d)\/(\d\d)\/\d\d(\d\d)/, '$1$2$3')}`
export const noiDungCK = (mst: string) => `Thanh toan don hang ${maDon(mst)}`

export const TEN_DAY_DU: Record<Goi, string> = { S: 'iPOS Accounting Standard', PL: 'iPOS Accounting Plus', PR: 'iPOS Accounting Pro' }
export const LINK_SO_SANH = 'https://iposvni.gitbook.io/accounting/tra-cuu/so-sanh-goi'
/** Web mở trang này, điện thoại hiện CAU_HOI ngay trong màn */
export const LINK_CAU_HOI = 'https://iposvni.gitbook.io/accounting/cau-hoi-thuong-gap/goi-tai-khoan'
