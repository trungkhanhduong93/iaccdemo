// Thuế GTGT bản Pro: danh sách Kê khai mua vào (6.1.1), bán ra (6.1.2) lấy từ chứng từ gốc có hoá đơn,
// mỗi dòng hàng có thuế là một dòng kê khai (chứng từ mua 3 hàng có thuế thì hiện 3 dòng, cùng số chứng từ gốc)
import type { Row } from '../../modules/types'
import { timMan } from '../../app/registry'
import { apKhoPhieu } from './daXoa'
import { theoLoai } from './nhom'
import { nguonThem } from './kkNguon'
import { maThueDong } from '../../modules/danh-muc/thue-suat'
import { chungTu, dongCua, ttNghiepVu, type Dong } from './gen'

const NGUON_KK: Record<string, { mod: string; slug: string }[]> = {
  '6.1.1': [{ mod: 'mua-hang', slug: '4-1-2' }, { mod: 'mua-hang', slug: '4-1-1' }],   // Hoá đơn mua hàng, Phiếu mua hàng
  '6.1.2': [{ mod: 'ban-hang', slug: '3-1-2' }],   // Hoá đơn bán hàng
}

/** Chứng từ gốc đã có hoá đơn thành các dòng kê khai: mỗi dòng hàng có thuế một dòng, số chứng từ là số chứng từ gốc */
export function dongKkTuChungTu(r: Row, ds: Dong[], goc: { mod: string; slug: string }, tienDong: (d: Dong) => number = d => (d.tien || 0) - (d.ck || 0)): Row[] {
  const ngay = String(r.ngay ?? '').split(' ')[0]
  const nv = ttNghiepVu(r)
  const hd = (r._hd ?? r._hdPos) as { mau?: string; kyHieu?: string; so?: string; ngay?: string } | undefined
  // Hàng KCT, thuế suất 0% vẫn kê khai; chỉ loại hàng Không kê khai, tính nộp (KKKNT) và dòng chưa có loại thuế
  const coKk = (d: Dong) => { const m = maThueDong(d); return m !== '' && m !== 'KKKNT' }
  return ds.filter(coKk).map((d0, i) => {
    const d = { ...d0, ltn: maThueDong(d0), thue: d0.thue || 0 }   // gắn mã loại thuế để cột Thuế suất hiện KCT, 0%, 8%
    const tien = tienDong(d)
    return {
      id: `kk-${r.id}-${i}`, so: String(r.so), cn: r.cn, nguon: 'HĐ', tt: 'ghi', ngay, thang: Number(ngay.split('/')[1]) || 10,
      doiTuong: r.doiTuong, dienGiai: d.ten || String(r.dienGiai ?? ''), tien, thue: d.thue, tong: tien + d.thue,
      _dong: [d], _kkTheoDong: true,
      _soHd: r._soHd ?? hd?.so ?? nv.soHd, _kyHieuHd: r._kyHieuHd ?? (hd ? `${hd.mau ?? ''}${hd.kyHieu ?? ''}` : nv.kyHieuHd), _ngayHd: r._ngayHd ?? hd?.ngay ?? ngay,
      _thamChieu: String(r.so), _thamChieuDi: `/app/${goc.mod}/${goc.slug}/${r.id}`,
    }
  })
}

export const laKkTheoDong = (modKey: string, code?: string) => modKey === 'thue' && Boolean(code && NGUON_KK[code])

export function kkTheoDong(code: string, tyLe = false): Row[] {
  const them = nguonThem.get(code)?.(tyLe) ?? []
  const tu = NGUON_KK[code].flatMap(n => {
    const { sc } = timMan(n.mod, n.slug)
    const cfg = sc?.voucher
    if (!sc || !cfg) return []
    const ma = sc.code ?? sc.slug
    const goc = cfg.rowsMau ? cfg.rowsMau() : chungTu(cfg, ma)
    return apKhoPhieu(`${n.mod}/${n.slug}`, goc).flatMap((r): Row[] => {
      if (r.tt === 'nhap') return []   // phiếu nháp chưa ghi sổ thì chưa kê khai
      const nv = ttNghiepVu(r)
      // Phiếu mua có số hoá đơn, ký hiệu, ngày hoá đơn đầy đủ mới kê khai; như cột Số hoá đơn ở danh sách
      if (!(r._nhanKemHd !== undefined ? Boolean(r._nhanKemHd) : r._hd ? true : nv.ttHd === 'da')) return []
      return dongKkTuChungTu(r, (r._dong as Dong[] | undefined) ?? dongCua(theoLoai(cfg, r.loai as string | undefined), `${ma}-${r.id}`), n)
    })
  })
  return [...tu, ...them]
}
