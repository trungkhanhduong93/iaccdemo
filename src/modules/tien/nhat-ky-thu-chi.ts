// Sổ nhật ký thu tiền 2.2.11 (S03a1-DN, S03a1-DNN), Sổ nhật ký chi tiền 2.2.10 (S03a2-DN, S03a2-DNN) (T1188): mỗi phiếu tiền mặt một dòng.
// Sổ thu ghi Nợ TK tiền mặt, ghi Có các TK đối ứng; sổ chi ngược lại. Mỗi TK đối ứng có phát sinh một cột riêng,
// không dùng hai cột Tài khoản khác của mẫu, dinhlanphuongipacc chốt 28/12/2026.
// Số liệu lấy cùng nguồn Sổ quỹ tiền mặt 2.2.1 nên dòng cộng khớp cột Thu, cột Chi của sổ quỹ.
import type { Col, ReportCfg, Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { tenQuyTm } from '../bao-cao/danh-sach'
import { cuaHangXem } from '../tong-hop/nhat-ky-chung'
import { tkTheoCheDo } from '../tong-hop/so-cai'
import { tkQuyCua } from './dinh-khoan-pro'
import { soQuyCn, tachDongHachToan } from './SoQuy'

/** Số hiệu tài khoản chọn ở ô lọc Tài khoản */
const tkChon = (loc?: Record<string, string[]>) => (loc?.locTk ?? []).map(v => v.split(' ')[0])

/** Khoá các cột TK đối ứng có trong sổ (du1121, du152...), theo thứ tự số hiệu */
const cotDu = (ds: Row[]) => [...new Set(ds.flatMap(r => Object.keys(r).filter(k => /^du\d/.test(k))))].sort()

/** Sổ nhật ký thu tiền (thu) hoặc chi tiền (chi) */
function nhatKyTien(loai: 'thu' | 'chi'): ReportCfg {
  const ben = loai === 'thu' ? 'no' : 'co'   // cột của sổ quỹ: Thu là no, Chi là co
  const [benTien, benDu] = loai === 'thu' ? ['Nợ', 'Có'] : ['Có', 'Nợ']
  return {
    kieu: 'bangke', theoCn: true, tuGopCh: true,
    colsTheo: (cheDo, ds, loc): Col[] => [
      { k: 'ngay', t: 'Ngày, tháng ghi sổ', c: true, w: 92, kyHieu: 'A' },
      { k: 'so', t: 'Số hiệu', nhom: 'Chứng từ', c: true, w: 120, kyHieu: 'B' },
      { k: 'ngayCt', t: 'Ngày tháng', nhom: 'Chứng từ', c: true, w: 92, kyHieu: 'C' },
      { k: 'dg', t: 'Diễn giải', kyHieu: 'D' },
      { k: 'tien', t: `Ghi ${benTien} TK ${tkChon(loc).join(', ') || '111'}`, num: true, w: 115, kyHieu: '1' },
      ...cotDu(ds).map((k, i): Col => ({ k, t: tkTheoCheDo(k.slice(2), cheDo).so, nhom: `Ghi ${benDu} các TK`, num: true, w: 105, kyHieu: String(i + 2) })),
    ],
    rows: (thang, cn, loc) => {
      const ch = cuaHangXem(cn, loc), tk = tkChon(loc)
      // Chọn tài khoản tổng hợp 111 là lấy mọi tài khoản con, như Sổ quỹ tiền mặt
      const dsCh = CUA_HANG.filter(c => (!ch.length || ch.includes(c.ten)) && (!tk.length || tk.some(t => tkQuyCua(tenQuyTm(c.ngan)).startsWith(t))))
      const ds = dsCh.flatMap(c => soQuyCn(c.id, thang).rows.filter(r => r[ben]).map((r): Row => ({
        ngay: r.ngay, so: r[loai], ngayCt: r.ngay, tien: r[ben],
        dg: dsCh.length > 1 ? `${r.dg}, ${c.ngan}` : r.dg,   // số phiếu đánh riêng từng cửa hàng nên ghi thêm tên để phân biệt
        ...Object.fromEntries(tachDongHachToan([r]).map(x => [`du${x.tk}`, x[ben]])),   // thu bán hàng có hai TK: doanh thu, thuế GTGT
        cuaHang: c.ten, locTk: loc?.locTk?.[0],   // giá trị đang lọc, để khung lọc chung giữ dòng lại
      }))).sort((a, b) => String(a.ngay).localeCompare(String(b.ngay)))
      return [...ds, { dg: 'Cộng phát sinh trong kỳ', ...Object.fromEntries(['tien', ...cotDu(ds)].map(k => [k, ds.reduce((a, r) => a + Number(r[k] ?? 0), 0)])), _t: 1 }]
    },
  }
}

export const NHAT_KY_THU_TIEN = nhatKyTien('thu')
export const NHAT_KY_CHI_TIEN = nhatKyTien('chi')
