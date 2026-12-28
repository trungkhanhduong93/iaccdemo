// Bút toán theo từng dòng hàng cho tab Hạch toán trên điện thoại, gói Pro (T1172).
// Tài khoản lấy cùng nguồn với form web và Danh sách bút toán 10.1.1; mỗi cặp Nợ, Có ghi kèm tên hàng hoá của dòng.
import type { ModuleDef, Row, ScreenDef, VoucherCfg } from '../../modules/types'
import { gtgtTyLe, type Session } from '../../app/session'
import { kieuGhiSoDv } from '../../app/plan'
import { NVL } from '../../data/mock'
import { butToanBan, tkHangBan } from '../../modules/ban-hang/tk-hang-ban'
import { tkChiPhiCuaLy } from '../../modules/tien/dinh-khoan-pro'
import { butToanXdl, type PhieuXdl } from '../../modules/kho/xuat-dinh-luong'
import type { Dong } from '../generic/gen'
import { layButToan } from '../generic/ChungTuForm'
import { tkCnMuaMd, tkCongNoBanTay } from '../generic/DanhSachButToan'
import { butToanMua, tkKhoCua, tkPhieuMua, tkPhieuSua } from '../generic/tk-mua'
import { heThongTk } from '../../modules/danh-muc/he-thong-tk'
import { tenTk } from './butToan'
import type { CapButToan } from './MButToan'

const XUAT_KHAC = ['5.1.2-3', '5.1.2-4']   // Xuất huỷ, Xuất khác: Tk đối ứng theo lý do như form web
const NHAP_KHO = '5.1.1'

/** Số và tên tài khoản theo chế độ; bảng tên của sổ cái thiếu thì lấy ở hệ thống tài khoản */
const tkCua = (so: string, cheDo: Session['cheDo']) => {
  const t = tenTk(so, cheDo)
  return { so: t.so, ten: t.ten || (heThongTk(cheDo).find(x => x.so === t.so)?.ten ?? '') }
}

export interface DauVaoCap {
  s: Session
  mod: ModuleDef
  sc: ScreenDef
  cfg: VoucherCfg
  row: Row
  dong: Dong[]
}

/** Các cặp bút toán của một chứng từ; gói không ghi sổ Nợ, Có thì rỗng */
export function capPhieu({ s, mod, sc, cfg, row, dong }: DauVaoCap): CapButToan[] {
  if (kieuGhiSoDv(s) !== 'noco' || cfg.dieuChuyen === 'ck' || cfg.dieuChinh) return []
  const cap = (no: string, co: string, dg: string, tien: number, hang?: string): CapButToan =>
    ({ no: tkCua(no, s.cheDo), co: tkCua(co, s.cheDo), dg, tien, hang: hang || undefined })
  const tenHang = (d: Dong) => d.ten || d.ma || ''

  // Kiểm kê: thiếu Nợ 1381, Có kho; thừa Nợ kho, Có 3381, theo số lượng chênh và đơn giá như phiếu điều chỉnh
  if (cfg.kiemKe) {
    const [thieu, thua] = cfg.noCo ?? []
    return dong.flatMap(d => {
      const lech = (d.tonTt ?? 0) - (d.tonHt ?? 0)
      const mau = lech < 0 ? thieu : lech > 0 ? thua : undefined
      if (!mau) return []
      const kho = (tk: string) => (tk === '152' ? tkKhoCua(d) : tk)
      const tien = Math.round(Math.abs(lech) * (NVL.find(h => h.ma === d.ma)?.gia ?? d.gia ?? 0))
      return [cap(kho(mau[0]), kho(mau[1]), mau[2], tien, tenHang(d))]
    })
  }

  // Dòng tự ghi Nợ, Có (chứng từ tổng hợp): theo đúng dòng, không có hàng hoá thì ghi diễn giải của dòng
  const rieng = dong.filter(d => d.tkNo && d.tkCo)
  if (rieng.length) return rieng.map(d => cap(String(d.tkNo), String(d.tkCo), String(d.ten || d.ghiChu || row.dienGiai || ''), Number(d.tien) || 0))

  const cn = String(row.cn ?? '')
  const laMua = mod.key === 'mua-hang'
  const httt = (row._httt as 'congno' | 'tienmat' | 'chuyenkhoan' | undefined) ?? 'congno'
  const tkMua = laMua ? tkPhieuMua(row, httt, String(row._quy ?? ''), tkCnMuaMd(s, row, sc.code, cfg.prefix)) : undefined

  if (tkMua && (cfg.prefix === 'MH' || cfg.prefix === 'MDV')) {
    const tkCpGoiY = cfg.khongKho ? tkChiPhiCuaLy(String(row._lyDo ?? ''), s) : undefined
    return dong.flatMap(d => {
      const tienHang = (d.tien || 0) - (d.ck || 0) > 0
      return butToanMua([d], tkMua.tt, { khongKho: cfg.khongKho, dvVc: String(row._dvVc ?? ''), soMua: '', thanhToanNgay: false, tkThue: tkMua.thue, tkCpGoiY })
        .map((b, i) => cap(b.no, b.co,
          b.thue ? 'Thuế GTGT được khấu trừ' : i > 0 || !tienHang ? 'Chi phí mua hàng' : cfg.khongKho ? 'Chi phí mua ngoài' : 'Giá trị hàng nhập kho',
          b.tien, tenHang(d)))
    })
  }

  // Bán hàng POS, Bán hàng, Hoá đơn bán hàng, Bán nội bộ, Hàng bán trả lại
  const laBnb = cfg.prefix === 'BNB'
  if (mod.key === 'ban-hang' && sc.code !== '5.1.2' && (row._posBan || cfg.dongPos || laBnb || sc.code === '3.1.1')) {
    const traLai = sc.code === '3.1.4'
    const sua = tkPhieuSua(row)
    const tkCn = tkCongNoBanTay(s, row, cfg.prefix, sua.tt)
    return dong.flatMap(d => {
      const tk = tkHangBan(d.ma, d)
      const am = (d.tien || 0) < 0, nguoc = traLai || am   // dòng ghi âm: hoá đơn điều chỉnh giảm, huỷ bán (T1179)
      return butToanBan([laBnb && d.tkCo ? { ...d, tkDt: d.tkCo } : d], {
        tkCn, tkThue: sua.thue || '33311', soCt: '', traLai, coThue: !gtgtTyLe(s), ngay: String(row.ngay ?? ''),
        khongXuatKho: cfg.khongXuatKho || Boolean(row._posBan), giaVonMoiDong: laBnb,
      }).map(b => {
        const dg = b.thue ? (nguoc ? 'Giảm thuế GTGT đầu ra' : 'Thuế GTGT đầu ra')
          : b.giaVon ? `${nguoc ? 'Giảm giá vốn hàng bán' : 'Giá vốn hàng bán'}${b.tien ? '' : ' (chưa tính giá vốn)'}`
          : b.dg.endsWith('(phí dịch vụ)') ? 'Phí dịch vụ'
          : (nguoc ? b.co : b.no) === tk.giam && d.giam ? 'Giảm giá'
          : (nguoc ? b.co : b.no) === tk.ck && d.ck ? 'Chiết khấu'
          : traLai ? 'Hàng bán trả lại' : am ? 'Giảm doanh thu bán hàng' : 'Doanh thu bán hàng'
        return cap(b.no, b.co, dg, b.tien, tenHang(d))
      })
    })
  }

  // Nhập kho, Xuất huỷ, Xuất khác, Nhập, Xuất điều chuyển: mỗi dòng một cặp theo tiền vốn, Tk kho theo hàng hoá như form web
  const laXuat = XUAT_KHAC.includes(sc.code ?? '')
  const laNhap = sc.code === NHAP_KHO || cfg.dieuChuyen === 'ndc'
  if (laXuat || laNhap || cfg.dieuChuyen === 'xdc') {
    const mau = cfg.noCo?.[0]
    return dong.filter(d => (d.tien || 0) > 0).map(d => {
      const du = d.tkDu || (laXuat ? tkChiPhiCuaLy(String(row._lyDo ?? ''), s) : mau?.[laNhap ? 1 : 0]) || ''
      const kho = tkKhoCua(d)
      return cap(laNhap ? kho : du, laNhap ? du : kho, mau?.[2] ?? String(sc.ten ?? ''), d.tien || 0, tenHang(d))
    })
  }

  // Còn lại: áp mẫu định khoản của loại phiếu lên từng dòng
  const sua = tkMua ?? tkPhieuSua(row)
  return dong.flatMap(d => layButToan(cfg, (d.tien || 0) - (d.ck || 0), d.thue || 0, String(row.doiTuong ?? ''), cn, s.cheDo, tkMua ? '331' : undefined, sua.thue, sua.tt)
    .map(b => cap(b.no, b.co, b.dg, b.tien, d.ma ? tenHang(d) : undefined)))
}

/** Phiếu Xuất kho bán hàng: mỗi nguyên vật liệu một cặp giá vốn, cùng nguồn với tab Hạch toán trên web */
export function capXdl(s: Session, phieu: PhieuXdl | undefined): CapButToan[] {
  if (!phieu || kieuGhiSoDv(s) !== 'noco') return []
  return butToanXdl(s)(phieu).map(b => {
    const [dg, ...ten] = b.dg.split(' - ')
    return { no: tkCua(b.no, s.cheDo), co: tkCua(b.co, s.cheDo), dg, tien: b.tien, hang: ten.join(' - ') }
  })
}
