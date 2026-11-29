// Bán hàng nội bộ (3.1.3) ⇄ Mua hàng nội bộ (4.1.7): cấu hình phiếu, phiếu mẫu tham chiếu hai chiều, chuyển dòng hàng từ phiếu bán sang phiếu mua
import type { Row, VoucherCfg } from '../types'
import { CUA_HANG, LY_BAN_NOI_BO } from '../../data/mock'
import { chungTu, dongCua, type Dong } from '../../ui/generic/gen'
import { apKhoPhieu } from '../../ui/generic/daXoa'
import { congViecCuaKho } from '../kho/cong-viec-cua-kho'
import { dongBocThue } from './tk-hang-ban'

export const MAN_BNB = 'ban-hang/3-1-3'
export const MAN_MNB = 'mua-hang/4-1-7'

export const BNB_CFG: VoucherCfg = { prefix: 'BNB', hdDienTu: true, doiTuong: 'cn', nhan: 'Cửa hàng nhận', them: 'Thêm phiếu bán nội bộ', dong: 'nvl', tien: [0, 0], thue: 0,
  dienGiai: ['Bán nước dùng phở cho cửa hàng Nguyễn Trãi', 'Bán bán thành phẩm cho cửa hàng Thảo Điền'], noCo: [['136', '5111', 'Doanh thu nội bộ'], ['632', '152', 'Giá vốn']] }

/** Mua nội bộ chỉ do Bán nội bộ sinh ra, không thêm tay; nhập kho từ chi tiết phiếu */
export const MNB_CFG: VoucherCfg = { prefix: 'MNB', doiTuong: 'cn', nhan: 'Cửa hàng bán', them: 'Thêm phiếu mua nội bộ', dong: 'nvl', tien: [0, 0], thue: 0, khongThem: true,
  dienGiai: ['Mua nước dùng phở từ cửa hàng Lê Lợi', 'Mua bán thành phẩm từ cửa hàng Thảo Điền'], noCo: [['152', '331', 'Nhập kho hàng mua nội bộ'], ['1331', '331', 'Thuế GTGT được khấu trừ']] }   // 331 là chỗ giữ: Tk công nợ ở đầu phiếu thay vào, mặc định 336 Phải trả nội bộ

const soMnb = (so: unknown) => String(so).replace(/^BNB/, 'MNB')

/** Dòng hàng phiếu mua từ dòng phiếu bán: giá bán thành giá mua (trừ giảm giá, bóc thuế nếu đơn giá gồm thuế), kho là kho nhận */
export function dongMuaTuBan(d0: Dong, kho: string): Dong {
  const d = dongBocThue(d0)
  const tien = (d.tien || 0) - (d.giam || 0)
  return { ma: d.ma, ten: d.ten, dvt: d.dvt, sl: d.sl, gia: d.sl ? Math.round(tien / d.sl * 100) / 100 : d.gia, tien, ptCk: tien ? +((d.ck || 0) * 100 / tien).toFixed(2) : 0, ck: d.ck || 0, ts: d.ts, ltn: d.ltn, thue: d.thue || 0, kho, cv: congViecCuaKho(kho) }
}

/** Phiếu bán nội bộ mẫu: mỗi phiếu có sẵn phiếu mua nội bộ tương ứng */
export function mauBnb(): Row[] {
  return chungTu(BNB_CFG, '3.1.3').map(r => ({
    ...r, kenh: 'Nội bộ', _lyDo: LY_BAN_NOI_BO, _httt: 'congno', _khoNhan: CUA_HANG.find(c => c.ten === r.doiTuong)?.kho[0] ?? '', _cnNhan: r.doiTuong, _cnXuat: r.cn,
    _phieuMua: { id: `mnb-${r.id}`, so: soMnb(r.so) },
  }))
}

/** Phiếu mua nội bộ mẫu sinh từ phiếu bán mẫu: cùng số, ở cửa hàng nhận; phiếu bán chưa ghi sổ thì phiếu mua Chờ nhập */
export function mauMnb(): Row[] {
  return chungTu(BNB_CFG, '3.1.3').map(b => {
    const kho = CUA_HANG.find(c => c.ten === b.doiTuong)?.kho[0] ?? ''
    const dong = dongCua(BNB_CFG, `3.1.3-${b.id}`).map(d => dongMuaTuBan(d, kho))
    const tien = dong.reduce((a, d) => a + d.tien - (d.ck || 0), 0), thue = dong.reduce((a, d) => a + (d.thue || 0), 0)
    return { ...b, id: `mnb-${b.id}`, so: soMnb(b.so), cn: b.doiTuong, doiTuong: b.cn, nguon: 'tay', _httt: 'congno', tt: b.tt === 'nhap' ? 'nhap' : 'ghi', tien, thue, tong: tien + thue,
      _dong: dong, _kho: kho, _khoXuat: CUA_HANG.find(c => c.ten === b.cn)?.kho[0] ?? '', _cnXuat: b.cn, _cnNhan: b.doiTuong,
      _thamChieu: b.so, _thamChieuId: b.id, _thamChieuDi: `/app/${MAN_BNB}/${b.id}` }
  })
}

/** Phiếu mua nội bộ hiện tại của một phiếu bán nội bộ (đã áp sửa, bỏ phiếu đã xoá) */
export function mnbCuaBnb(bnb: Row | undefined): Row | undefined {
  const p = bnb?._phieuMua as { id: string } | undefined
  return p ? apKhoPhieu(MAN_MNB, mauMnb()).find(r => String(r.id) === p.id) : undefined
}
