// Phiếu chi tiền mặt mẫu có hoá đơn (công tắc Có hoá đơn, tab Kê khai hoá đơn): mỗi dòng kê khai sinh một dòng ở Thuế GTGT, Kê khai mua vào (6.1.1).
// Phiếu chi lập tay trong phiên thì ChungTuForm tự sinh dòng kê khai; phiếu mẫu này đăng ký nguồn kê khai tại đây, cùng id kkmv-<id>-<thứ tự> nên không nhân đôi
import type { Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { tkTheoLyDo } from '../../ui/generic/gen'
import { apKhoPhieu } from '../../ui/generic/daXoa'
import { dkNguonKk } from '../../ui/generic/kkNguon'
import { tyLe, type DongKkHd } from '../../ui/generic/KeKhaiHoaDon'

const MAN_THU_CHI = 'tien/2-1-1'
/** [id, số, ngày, cửa hàng (id), nhà cung cấp, số HĐ, ký hiệu, lý do nghiệp vụ, [hàng hoá dịch vụ, tiền, mã loại thuế][]] */
const MAU: [string, string, string, string, string, string, string, string, [string, number, string][]][] = [
  ['hd-1', 'PC2610-0301', '06/10/2026', 'q1', 'Công ty TNHH Thực phẩm Tươi An Phú', '0004127', '1C26TAA', 'Chi phí nguyên liệu phụ', [['Dầu ăn', 2_400_000, '08'], ['Rau thơm các loại', 960_000, 'KCT']]],
  ['hd-2', 'PC2610-0302', '05/10/2026', 'q5', 'Công ty Điện lực Quận 5', '0071530', '1C26TDL', 'Thanh toán tiền điện', [['Tiền điện tháng 9', 6_850_000, '10']]],
  ['hd-3', 'PC2610-0303', '03/10/2026', 'td', 'Công ty CP Viễn thông Sài Gòn', '0020418', '1C26TVT', 'Thanh toán tiền internet', [['Cước internet tháng 10', 660_000, '10'], ['Nước đóng bình', 450_000, '05']]],
  ['hd-4', 'PC2610-0304', '02/10/2026', 'q1', 'Cơ sở in ấn Minh Phát', '0000386', '1C26TMP', 'Chi phí in ấn tài liệu', [['In thực đơn mới', 1_800_000, '08'], ['Vận chuyển, giao hàng', 200_000, '00']]],
]

function phieuMau(cheDo?: string): Row[] {
  return MAU.map(([id, so, ngay, cn, doiTuong, soHd, kyHieu, ly, ds]) => {
    const ch = CUA_HANG.find(c => c.id === cn) ?? CUA_HANG[0]
    const kk: DongKkHd[] = ds.map(([hhdv, tien, loaiThue], lk) => ({ lk, hhdv, tkThue: '1331', tien, loaiThue, thue: Math.round(tien * tyLe(loaiThue) / 100), nhom: '1', tkDu: '1111' }))
    const tien = kk.reduce((a, d) => a + d.tien, 0), thue = kk.reduce((a, d) => a + d.thue, 0)
    return {
      id, loai: 'chi', tenLoai: 'Chi tiền mặt', so, ngay, gio: '10:00', thang: Number(ngay.split('/')[1]), cn: ch.ten, doiTuong, maDt: '',
      dienGiai: kk.map(d => d.hhdv).join(', '), tien, thue, tong: tien + thue, nguon: 'tay', tt: 'ghi', _lyDo: ly, _quy: `Quỹ tiền mặt ${ch.ngan}`,
      _dong: kk.map(d => ({ ma: '', ten: d.hhdv, dvt: '', sl: 1, gia: d.tien, tien: d.tien, ts: 0, thue: 0, ly, km: '', cv: '', ...tkTheoLyDo('chi', ly, cheDo) })),
      _coHd: true, _kkHd: kk, _soHd: soHd, _kyHieuHd: kyHieu, _ngayHd: ngay, _nhanKemHd: true,
    }
  })
}
/** Phiếu chi có hoá đơn mẫu, đưa vào danh sách Thu chi gói Pro; Standard, Plus không có hoá đơn ở phiếu chi (T1181) */
export const phieuChiCoHoaDonMau = (cheDo?: string): Row[] => phieuMau(cheDo)

/** Dòng Kê khai mua vào (6.1.1) sinh từ phiếu chi có hoá đơn */
export function keKhaiCuaPhieuChi(p: Row): Row[] {
  const kk = (p._kkHd as DongKkHd[] | undefined) ?? []
  if (!p._coHd) return []
  return kk.map((d, i): Row => ({
    id: `kkmv-${p.id}-${i}`, so: String(p.so), cn: p.cn, nguon: 'HĐ', tt: 'ghi', ngay: p._ngayHd, thang: Number(String(p._ngayHd).split('/')[1]) || 10,
    doiTuong: p.doiTuong, dienGiai: `${d.hhdv} · HĐ ${p._kyHieuHd} ${p._soHd}`, tien: d.tien, thue: d.thue, tong: d.tien + d.thue,
    _dong: [{ ma: '', ten: d.hhdv, dvt: '', sl: 1, gia: d.tien, tien: d.tien, ts: tyLe(d.loaiThue), ltn: d.loaiThue, thue: d.thue }],
    _chiKeKhai: true, _soHd: p._soHd, _kyHieuHd: p._kyHieuHd, _ngayHd: p._ngayHd, _tkThue: d.tkThue, _tkDu: d.tkDu, _nhomHhdv: d.nhom,
    _thamChieu: p.so, _thamChieuDi: `/app/tien/2-1-1/${p.id}`,
  }))
}
dkNguonKk('6.1.1', () => apKhoPhieu(MAN_THU_CHI, phieuMau()).flatMap(keKhaiCuaPhieuChi))
