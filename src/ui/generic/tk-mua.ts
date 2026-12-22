// Tài khoản hạch toán của chứng từ mua hàng (4.1.1, 4.1.2): Tk thanh toán, Tk kho, Tk thuế theo từng dòng
import { CCDC_HANG, NVL } from '../../data/mock'
import { tkKhoDanhMuc } from '../../modules/ban-hang/tk-hang-ban'
import { tkCuaQuy, type Dong } from './gen'

/** Giá trị mặc định chứng từ nhập mua của cửa hàng lập phiếu. Tạm cố định, chưa có màn khai báo theo cửa hàng.
 *  tkCongNo để trống thì lấy TK công nợ của NCC trong danh mục đối tượng, danh mục chưa khai thì 331 */
export const MAC_DINH_NHAP_MUA = { tkCongNo: '', tkThue: '1331' }
const TK_CONG_NO_NCC = '331'

export type HinhThucTt = 'congno' | 'tienmat' | 'chuyenkhoan'

/** Tk thanh toán: trả ngay thì ăn theo quỹ tiền (tiền mặt, ngân hàng); chưa trả thì TK công nợ */
export function tkThanhToan(httt: HinhThucTt, quy: string, tkCongNoNcc?: string): string {
  if (httt === 'congno') return MAC_DINH_NHAP_MUA.tkCongNo || tkCongNoNcc || TK_CONG_NO_NCC
  return (quy ? tkCuaQuy(quy) : '') || (httt === 'tienmat' ? '1111' : '1121')   // phiếu mẫu chưa lưu quỹ: theo hình thức tiền mặt hay chuyển khoản
}

/** Tk cấp phiếu do user tự sửa ở đầu phiếu (T964), dùng chung mua và bán. Không sửa thì trường để undefined, nơi gọi dùng mặc định của mình
 *  (mua 331, 1111, 1121 và 1331; bán 131, 1111, 1121 và 33311) */
export function tkPhieuSua(r: Record<string, unknown> | undefined): { tt?: string; thue?: string } {
  const tuRow = (k: string) => (typeof r?.[k] === 'string' ? (r[k] as string).trim() : '')
  return { tt: tuRow('_tkTt') || undefined, thue: tuRow('_tkThue') || undefined }
}

/** Tài khoản cấp phiếu mua (T964): Tk thanh toán/công nợ và Tk thuế hiện ở đầu phiếu, user sửa được, lưu vào phiếu ở _tkTt, _tkThue.
 *  Phiếu chưa lưu hai trường này (hoặc user để trống) thì dùng mặc định theo hình thức thanh toán và giá trị mặc định cửa hàng */
export function tkPhieuMua(r: Record<string, unknown> | undefined, _httt: HinhThucTt, _quy: string, tkCongNoNcc?: string): { tt: string; thue: string } {
  const tuRow = (k: string) => (typeof r?.[k] === 'string' ? (r[k] as string).trim() : '')
  return {
    tt: tuRow('_tkTt') || MAC_DINH_NHAP_MUA.tkCongNo || tkCongNoNcc || TK_CONG_NO_NCC,   // luôn Tk công nợ; trả ngay thì phiếu chi tự sinh ghi Nợ Tk công nợ, Có quỹ tiền
    thue: tuRow('_tkThue') || MAC_DINH_NHAP_MUA.tkThue,
  }
}

/** Tk kho của dòng: theo hàng hoá trong danh mục. Hoá đơn mua không qua kho (khongKho) ghi thẳng chi phí: Tk chi phí user sửa ở dòng,
 *  trống thì theo gợi ý của lý do nghiệp vụ (tkCpGoiY), chưa có thì 6422 (T964) */
export function tkKhoCua(d: Dong, khongKho?: boolean, tkCpGoiY?: string): string {
  if (khongKho) return d.tkCp || tkCpGoiY || '6422'
  if (d.tkCp) return d.tkCp   // mặc định dòng theo cửa hàng (Giá trị mặc định)
  const tkDm = tkKhoDanhMuc(d.ma)   // Tk kho khai ở danh mục hàng hoá (1.2) được ưu tiên
  if (tkDm) return tkDm
  return (NVL as { ma: string; tkKho?: string }[]).find(h => h.ma === d.ma)?.tkKho || (CCDC_HANG.some(h => h.ma === d.ma) ? '153' : '152')
}

export interface DongButToan { no: string; co: string; dg: string; tien: number; soNo: string; soCo: string; dt?: string; thue?: boolean; giaVon?: boolean }   // giaVon: bút toán giá vốn hàng bán, lúc lập chưa có giá vốn vẫn ghi nhận với số tiền 0

/** TK công nợ ghi cho đơn vị vận chuyển khác nhà cung cấp. Tạm cố định, chờ giá trị mặc định Trum khai báo */
const TK_CO_VAN_CHUYEN = '331'

/** Bút toán sinh ra: Nợ Tk kho / Có Tk thanh toán, số tiền là tiền sau giảm giá (thành tiền trừ chiết khấu);
 *  thuế: Nợ Tk thuế / Có Tk thanh toán, số tiền là tiền thuế.
 *  Chi phí mua hàng (vận chuyển) theo dòng: Nợ Tk kho; nhà cung cấp tự vận chuyển thì Có Tk thanh toán,
 *  có đơn vị vận chuyển khác thì Có 331 ghi cho đơn vị đó.
 *  Số chứng từ: Nợ Tk kho theo số phiếu mua; khi thanh toán luôn, các bên còn lại theo số chứng từ thanh toán (soTt) */
export function butToanMua(dong: Dong[], tkTt: string, o: { khongKho?: boolean; dvVc?: string; soMua: string; soTt?: string; soChuaCo?: string; thanhToanNgay: boolean; tkThue?: string; tkCpGoiY?: string }): DongButToan[] {
  const tkThue = o.tkThue || MAC_DINH_NHAP_MUA.tkThue
  const ra: DongButToan[] = []
  const soKhac = o.thanhToanNgay ? (o.soTt || o.soChuaCo || 'Số cấp khi lưu') : o.soMua
  dong.forEach(d => {
    const ten = d.ten || d.ma || 'Hàng'
    const tien = (d.tien || 0) - (d.ck || 0)
    if (tien > 0) ra.push({ no: tkKhoCua(d, o.khongKho, o.tkCpGoiY), co: tkTt, dg: ten, tien, soNo: o.soMua, soCo: soKhac })
    if ((d.thue || 0) > 0) ra.push({ no: tkThue, co: tkTt, dg: ten, tien: d.thue, soNo: soKhac, soCo: soKhac, thue: true })
    if ((d.cpMua || 0) > 0) {
      const khac = Boolean(o.dvVc)
      ra.push({
        no: tkKhoCua(d, o.khongKho, o.tkCpGoiY), co: khac ? TK_CO_VAN_CHUYEN : tkTt, dg: ten, tien: d.cpMua!,
        soNo: o.soMua, soCo: khac ? o.soMua : soKhac, ...(khac ? { dt: o.dvVc } : {}),
      })
    }
  })
  return ra
}

/** Số chứng từ của một bên bút toán khi chứng từ thanh toán ngay (phiếu thu, chi sinh đồng thời): tài khoản hoặc đối ứng thuộc 111, 112 lấy số phiếu thu, chi;
 *  riêng tài khoản kho (15x) có đối ứng 111, 112 giữ số chứng từ mua, bán */
export function soChungTuTt(tk: string, doiUng: string, soGoc: string, soTt?: string): string {
  return soTt && (/^11[12]/.test(tk) || /^11[12]/.test(doiUng)) && !/^15/.test(tk) ? soTt : soGoc
}
