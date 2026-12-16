// Cấu hình chứng từ theo đơn vị, chọn ở Cấu hình kế toán, tab Chứng từ (PhuongXT). Chỉ có trên bản web.
// Khoá một loại chứng từ: `${phân hệ}/${màn}` và thêm `:${loại phiếu}` khi một màn có nhiều loại (vd tien/2-1-1:thu); xem khoaCt.
// File này không import registry, để ChungTuForm dùng được mà không tạo vòng import; danh sách loại chứng từ lấy từ registry ở ds-loai-ct.ts.

export interface CauHinhCt {
  chuaGhiSo: boolean   // thêm mới chứng từ gắn nhãn Chưa ghi sổ, chưa lên sổ sách nào; mặc định bỏ tích
  lyDo: boolean        // phiếu thu, chi: Lý do nghiệp vụ hiện ở đầu phiếu; mặc định bật
  kho: boolean         // bán hàng, mua hàng: Kho nhập/xuất hiện ở đầu phiếu; mặc định bật
  gomThue: boolean     // bán hàng: Đơn giá mặc định bao gồm thuế; mặc định tắt (thuế xuôi)
}

export const CAU_HINH_CT_MAC_DINH: CauHinhCt = { chuaGhiSo: false, lyDo: true, kho: true, gomThue: false }

/** Mặc định riêng theo loại chứng từ: Mua hàng nội bộ, Nhập điều chuyển thêm mới là Chưa ghi sổ (T1069) */
const MAC_DINH_RIENG: Record<string, Partial<CauHinhCt>> = { 'mua-hang/4-1-7': { chuaGhiSo: true }, 'kho/5-1-4-2': { chuaGhiSo: true } }
export const cauHinhCtMacDinh = (khoa?: string): CauHinhCt => ({ ...CAU_HINH_CT_MAC_DINH, ...(khoa ? MAC_DINH_RIENG[khoa] : undefined) })

/** Khoá một loại chứng từ: màn, kèm loại phiếu nếu màn có nhiều loại */
export const khoaCt = (mod: string, slug: string, loai?: string) => `${mod}/${slug}${loai ? ':' + loai : ''}`

type TheoDv = { donVi: string; cauHinhCt?: Record<string, Record<string, Partial<CauHinhCt>>> }

/** Cấu hình của một loại chứng từ ở đơn vị đang làm việc; chưa đặt thì lấy mặc định */
export const cauHinhCtCua = (s: TheoDv, khoa?: string): CauHinhCt => ({ ...cauHinhCtMacDinh(khoa), ...(khoa ? s.cauHinhCt?.[s.donVi]?.[khoa] : undefined) })

// ── Đánh số chứng từ ──
export type ThanhPhan = 'tt' | 'ch' | 'nam' | 'thang' | 'ngay' | 'stt' | 'ht'
/** Thứ tự gốc, dùng để xếp khi hai thành phần cùng số thứ tự hiển thị */
export const THU_TU_GOC: ThanhPhan[] = ['tt', 'ch', 'nam', 'thang', 'ngay', 'stt', 'ht']
export const TEN_THANH_PHAN: Record<ThanhPhan, string> = { tt: 'Tiền tố', ch: 'Mã cửa hàng', nam: 'Năm', thang: 'Tháng', ngay: 'Ngày', stt: 'Số thứ tự', ht: 'Hậu tố' }

export interface DanhSoCt {
  on: Record<'tt' | 'ch' | 'nam' | 'thang' | 'ngay' | 'ht', boolean>   // thành phần nào có mặt; số thứ tự luôn có
  tienTo: string
  hauTo: string
  namDang: 'YY' | 'YYYY'
  ord: Record<ThanhPhan, number>     // số thứ tự hiển thị, nhỏ hiện trước; dấu ngăn đi theo thành phần
  ngan: Record<ThanhPhan, string>    // dấu ngăn đứng sau thành phần; của thành phần cuối không hiện
  doDai: number                      // độ dài tối thiểu của số thứ tự, thiếu thì chèn 0 bên trái
  reset: 'ngay' | 'thang' | 'nam' | 'khong'   // số thứ tự về 1 theo kỳ; mặc định theo tháng
}

export const danhSoMacDinh = (tienTo: string): DanhSoCt => ({
  on: { tt: true, ch: false, nam: true, thang: true, ngay: false, ht: false }, tienTo, hauTo: '', namDang: 'YY',
  ord: { tt: 1, ch: 2, nam: 3, thang: 4, ngay: 5, stt: 6, ht: 7 },
  ngan: { tt: '', ch: '', nam: '', thang: '-', ngay: '', stt: '', ht: '' }, doDai: 5, reset: 'thang',
})

type TheoDvDs = { donVi: string; danhSoCt?: Record<string, Record<string, DanhSoCt>> }
/** Mẫu đã lưu của loại chứng từ; chưa lưu thì undefined và form giữ cách sinh số cũ */
export const danhSoDaLuu = (s: TheoDvDs, khoa: string): DanhSoCt | undefined => s.danhSoCt?.[s.donVi]?.[khoa]

/** Khoá lưu cách đánh số riêng của một cửa hàng, cùng map với cách chung (T996) */
export const khoaRieng = (khoa: string, cnId: string) => `${khoa}@${cnId}`
/** Cách đánh số dùng cho một cửa hàng: cách riêng trước, không có thì cách chung; chưa lưu gì thì undefined.
 *  khoaDs là khoá đếm số thứ tự: phiếu cùng khoaDs, cùng kỳ thì nối số (T996) */
export function khoaDanhSo(s: TheoDvDs, khoa: string, cnId: string): { ds: DanhSoCt; khoaDs: string; rieng: boolean } | undefined {
  const rieng = cnId ? s.danhSoCt?.[s.donVi]?.[khoaRieng(khoa, cnId)] : undefined
  const ds = rieng ?? s.danhSoCt?.[s.donVi]?.[khoa]
  if (!ds) return undefined
  return { ds, khoaDs: `${rieng ? khoaRieng(khoa, cnId) : khoa}|${ds.on.ch ? cnId : ''}`, rieng: Boolean(rieng) }
}

/** Số liệu mẫu (T996): số phiếu một cửa hàng đã cấp trong kỳ trước phiên này, cố định theo loại và cửa hàng */
export function daCapMau(khoa: string, cnId: string): number {
  let h = 7
  for (const c of `${khoa}@${cnId}`) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return 8 + h % 37
}
/** Cửa hàng chung dãy số khoaDs; loại chưa lưu cách nào thì mọi cửa hàng chung một dãy */
export const cungDaySo = (s: TheoDvDs, khoa: string, khoaDs: string, cnIds: string[]) =>
  cnIds.filter(id => (khoaDanhSo(s, khoa, id)?.khoaDs ?? `${khoa}|`) === khoaDs)

/** Thành phần có mặt, xếp theo số thứ tự hiển thị rồi theo thứ tự gốc */
export function dsThanhPhan(c: DanhSoCt): ThanhPhan[] {
  return THU_TU_GOC.filter(m => m === 'stt' || c.on[m]).sort((a, b) => (c.ord[a] - c.ord[b]) || (THU_TU_GOC.indexOf(a) - THU_TU_GOC.indexOf(b)))
}

/** Sau khi lưu: thành phần có mặt đánh lại từ 1 theo thứ tự tăng dần, thành phần tắt xếp sau */
export function chuanHoaDanhSo(c: DanhSoCt): DanhSoCt {
  const act = dsThanhPhan(c)
  const ord = { ...c.ord }
  act.forEach((m, i) => { ord[m] = i + 1 })
  THU_TU_GOC.filter(m => !act.includes(m)).forEach((m, i) => { ord[m] = act.length + i + 1 })
  return { ...c, ord }
}

export interface DoanSo { m: ThanhPhan | 'sep'; t: string }

/** Số chứng từ ghép thành các đoạn (để tô màu ở ví dụ): thành phần kèm dấu ngăn đứng sau, dấu của thành phần cuối bỏ */
export function ghepDanhSo(c: DanhSoCt, ngay: Date, maCh: string, stt: number): DoanSo[] {
  const y = String(ngay.getFullYear())
  const gt: Record<Exclude<ThanhPhan, 'stt'>, string> = {
    tt: c.tienTo, ch: maCh, nam: c.namDang === 'YYYY' ? y : y.slice(2),
    thang: String(ngay.getMonth() + 1).padStart(2, '0'), ngay: String(ngay.getDate()).padStart(2, '0'), ht: c.hauTo,
  }
  const ds = dsThanhPhan(c).filter(m => m === 'stt' || gt[m])
  const out: DoanSo[] = []
  ds.forEach((m, i) => {
    out.push({ m, t: m === 'stt' ? String(stt).padStart(Math.min(Math.max(c.doDai, 1), 10), '0') : gt[m] })
    if (i < ds.length - 1 && c.ngan[m]) out.push({ m: 'sep', t: c.ngan[m] })
  })
  return out
}
export const soDanhSo = (c: DanhSoCt, ngay: Date, maCh: string, stt: number) => ghepDanhSo(c, ngay, maCh, stt).map(p => p.t).join('')

export const DS_RESET: { v: DanhSoCt['reset']; t: string }[] = [{ v: 'ngay', t: 'Theo ngày' }, { v: 'thang', t: 'Theo tháng' }, { v: 'nam', t: 'Theo năm' }, { v: 'khong', t: 'Không bao giờ' }]
export const DS_NGAN: { v: string; t: string }[] = [{ v: '', t: 'Không' }, { v: '-', t: 'Gạch ngang ( - )' }, { v: '/', t: 'Gạch chéo ( / )' }, { v: '.', t: 'Dấu chấm ( . )' }, { v: '_', t: 'Gạch dưới ( _ )' }]

/** Chứng từ cũ cùng kỳ với ngày đang lập (cùng ngày, tháng, năm tuỳ cách về 1), ngayCu dạng dd/mm/yyyy */
export function cungKyDanhSo(reset: DanhSoCt['reset'], ngayCu: string, ngay: Date): boolean {
  const [d, m, y] = ngayCu.split('/').map(Number)
  if (reset === 'khong') return true
  if (y !== ngay.getFullYear()) return false
  if (reset === 'nam') return true
  if (m !== ngay.getMonth() + 1) return false
  return reset === 'thang' || d === ngay.getDate()
}

/** Chứng từ hệ thống tự sinh khi chạy nghiệp vụ cuối kỳ: chỉ cấu hình cách đánh số */
export const CT_TU_DONG: { k: string; ten: string; tt: string }[] = [
  { k: 'tu-dong/ket-chuyen', ten: 'Kết chuyển cuối kỳ', tt: 'KC' },
  { k: 'tu-dong/phan-bo-gia-thanh', ten: 'Phân bổ chi phí tính giá thành', tt: 'PBGT' },
  { k: 'tu-dong/phan-bo-tra-truoc', ten: 'Phân bổ chi phí trả trước', tt: 'PBCP' },
  { k: 'tu-dong/khau-hao', ten: 'Khấu hao TSCĐ', tt: 'KHTS' },
]
