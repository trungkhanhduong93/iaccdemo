// Đổi nhóm hàng hoá làm đổi tài khoản của hàng (T1108, gói Pro): tìm chứng từ đã ghi vào tài khoản cũ.
// Chưa có backend nên phát sinh đọc từ phiếu mẫu của các màn chứng từ. Chỉ gọi lúc bấm Lưu, không gọi khi nạp module (registry nạp mọi phân hệ)
import { MODULES, tenMan } from '../../app/registry'
import { daKhoaSoPh } from '../../app/khoa-so'
import { phieuPosKeToan } from '../ban-hang/ChungTuBanHang'
import { theoDoiTonKho } from '../ban-hang/xuat-kho-ban'
import { chungTu, dongCua, type Dong } from '../../ui/generic/gen'

const BAN = ['3.1.1', '3.1.7', '3.1.2', '3.1.3']
const BAN_CO_VON = BAN.filter(m => m !== '3.1.1')   // Bán hàng POS không ghi giá vốn, kho (QD154)
const TRA_BAN = ['3.1.4']
const XUAT = ['5.1.2', '5.1.2-2', '5.1.2-3', '5.1.2-4', '4.1.4']
const NHAP = ['4.1.1', '4.1.3', '5.1.1']

/** Tài khoản của hàng hoá: tên gọi trong thông báo và các màn chứng từ có ghi vào tài khoản đó */
const TK_HANG: { k: string; ten: string; man: string[] }[] = [
  { k: 'tkKho', ten: 'kho', man: [...NHAP, ...XUAT, ...BAN_CO_VON, ...TRA_BAN] },
  { k: 'tkDt', ten: 'doanh thu', man: BAN },
  { k: 'tkGv', ten: 'giá vốn', man: [...XUAT.filter(m => m !== '4.1.4'), ...BAN_CO_VON, ...TRA_BAN] },
  { k: 'tkTraLai', ten: 'hàng bán trả lại', man: TRA_BAN },
  { k: 'tkGiamGia', ten: 'giảm giá', man: BAN },
  { k: 'tkChietKhau', ten: 'chiết khấu', man: BAN },
]

/** Các ô ghi đè lên dòng hàng khi đổi nhóm */
export const O_DOI_THEO_NHOM = ['nhom', ...TK_HANG.map(x => x.k)]

const soNgay = (ngay: string) => ngay.split(' ')[0].split('/').reverse().join('')

/** Ngày, cửa hàng của các phiếu có dòng là mặt hàng `ma` ở màn `man` */
function phieuCoHang(man: string, ma: string): { ngay: string; cn: string; loai: string }[] {
  const sc = MODULES.flatMap(m => m.screens).find(x => x.code === man)
  // Bán hàng POS là màn tự viết, không có cấu hình chứng từ: đọc phiếu dạng kế toán của màn đó
  if (man === '3.1.1') return phieuPosKeToan(false)
    .filter(r => (r._dong as Dong[]).some(d => d.ma === ma))
    .map(r => ({ ngay: String(r.ngay), cn: String(r.cn ?? ''), loai: String(r.tenLoai) }))
  const cfg = sc?.voucher
  if (!sc || !cfg) return []
  // Hàng theo dõi tồn kho bán ở POS: kho, giá vốn ghi ở phiếu Xuất kho bán hàng của đơn đó (QD154)
  const tuPos = man === '5.1.2' && theoDoiTonKho(ma) ? phieuCoHang('3.1.1', ma).map(x => ({ ...x, loai: tenMan(sc) })) : []
  return [...tuPos, ...(cfg.rowsMau?.() ?? chungTu(cfg, man))
    .filter(r => ((r._dong as Dong[] | undefined) ?? dongCua(cfg, `${man}-${r.id}`)).some(d => d.ma === ma))
    .map(r => ({ ngay: String(r.ngay), cn: String(r.cn ?? ''), loai: tenMan(sc) }))]
}

/** Tài khoản bị đổi đã có phát sinh: câu cảnh báo nêu tài khoản, mặt hàng, loại chứng từ, ngày phát sinh xa nhất; có phiếu nằm trong kỳ đã khoá sổ không.
 *  Không đổi tài khoản nào đã phát sinh thì null */
export function phatSinhTkDoi(cu: Record<string, any>, moi: Record<string, any>): { cau: string; khoa: boolean } | null {
  const ma = String(cu.ma ?? '')
  const daDoc = new Map<string, { ngay: string; cn: string; loai: string }[]>()
  const doc = (man: string) => daDoc.get(man) ?? daDoc.set(man, phieuCoHang(man, ma)).get(man)!
  const doi = TK_HANG.filter(t => cu[t.k] && String(cu[t.k]) !== String(moi[t.k] ?? ''))
    .map(t => ({ ten: t.ten, ds: t.man.flatMap(doc) })).filter(t => t.ds.length > 0)
  if (doi.length === 0) return null
  const ds = doi.flatMap(t => t.ds)
  const tuNgay = ds.reduce((a, x) => (soNgay(x.ngay) < soNgay(a) ? x.ngay : a), ds[0].ngay).split(' ')[0]
  const tk = doi.map((t, i) => `${i ? 't' : 'T'}ài khoản ${t.ten}`).join(', ')
  const loai = [...new Set(ds.map(x => x.loai))].join(', ')
  return {
    cau: `${tk} của mặt hàng ${ma} - ${String(cu.ten ?? '')} đã phát sinh trên chứng từ ${loai} từ ngày ${tuNgay}. Hệ thống sẽ cập nhật các tài khoản mới vào chứng từ đã phát sinh.`,
    khoa: ds.some(x => daKhoaSoPh(x.ngay, x.cn, ['mb', 'kho'])),
  }
}
