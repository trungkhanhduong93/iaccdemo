// Dòng tài khoản chi tiết của Bảng cân đối số phát sinh (T1125): số lấy từ sổ cái, dòng tổng hợp bằng tổng các dòng dưới nó.
import type { Row } from '../types'
import type { CheDo } from '../../app/che-do'
import { KHACH, NCC } from '../../data/mock'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { boTuChuyen, soCai, tkTheoCheDo } from '../tong-hop/so-cai'

// Sổ cái mẫu còn ghi thẳng vào tài khoản tổng hợp: đưa về tài khoản chi tiết này, không khai thì lấy tài khoản con đầu tiên
const CHI_TIET: Record<string, string> = { '421': '4212' }

/** Tài khoản chi tiết ghi sổ theo chế độ của một tài khoản trong sổ cái mẫu */
export function tkLa(goc: string, cd: CheDo): string {
  const ds = heThongTk(cd), so = tkTheoCheDo(goc, cd).so
  let tk = ds.find(t => t.so === so)
  while (tk?.laCha) tk = ds.find(t => t.so === CHI_TIET[tk!.so]) ?? ds.find(t => t.cha === tk!.so)
  return tk?.so ?? so
}

/** Tài khoản so là chính nó hoặc nằm dưới tài khoản tổng hợp cha */
export function laThuoc(so: string, cha: string, cd: CheDo): boolean {
  if (so === cha) return true
  const tk = heThongTk(cd).find(t => t.so === so)
  return Boolean(tk?.cha && laThuoc(tk.cha, cha, cd))
}

/** Tài khoản có số trong sổ cái mẫu, kèm mọi tài khoản tổng hợp cấp trên, ghi "số - tên" (ô lọc Tài khoản của Sổ cái, T1189) */
export function dsTkCoSo(cd: CheDo = 'TT99'): string[] {
  const la = [8, 9, 10].flatMap(th => { const sd = soCai(th); return [sd.mo, sd.no, sd.co].flatMap(x => Object.keys(x).filter(t => x[t])) }).map(t => tkLa(t, cd))
  const co = new Set<string>()
  const theoSo = new Map(heThongTk(cd).map(t => [t.so, t]))
  for (const so of la) for (let t = theoSo.get(so); t; t = t.cha ? theoSo.get(t.cha) : undefined) co.add(t.so)
  return [...co].sort().map(so => `${so} - ${theoSo.get(so)!.ten}`)
}

/** Tài khoản công nợ trong sổ cái mẫu có bút toán ghi đối tượng, kèm danh sách đối tượng: 131 khách hàng, 331 nhà cung cấp (T1205) */
export const DOI_TUONG_CONG_NO = [{ tk: '131', ds: KHACH }, { tk: '331', ds: NCC }]

/** Ô lọc Tài khoản của Bảng tổng hợp phát sinh công nợ (T1205) */
export const dsTkCongNo = (cd: CheDo = 'TT99'): string[] => dsTkCoSo(cd).filter(v => DOI_TUONG_CONG_NO.some(x => laThuoc(v.split(' ')[0], x.tk, cd)))

/** Ô lọc Đối tượng của Bảng tổng hợp phát sinh công nợ: chọn tài khoản thì chỉ còn đối tượng của tài khoản đó (T1205) */
export const dsDtCongNo = (tkLoc: string[] = []): string[] =>
  DOI_TUONG_CONG_NO.filter(x => !tkLoc.length || tkLoc.some(v => v.startsWith(x.tk))).flatMap(x => x.ds.map(d => `${d.ma} - ${d.ten}`))

/** Tài khoản dùng cho Sổ chi phí sản xuất, kinh doanh, ghi ngay dưới tên sổ của mẫu S36-DN, S17-DNN (T1197) */
export const TK_SO_CHI_PHI = (cd: CheDo) => cd === 'TT133' ? ['154', '631', '642', '242', '335', '632'] : ['621', '622', '623', '627', '154', '641', '642', '242', '335', '632']

/** Ô lọc Tài khoản của Sổ chi phí sản xuất, kinh doanh: tài khoản mẫu cho dùng thuộc loại Chi phí sản xuất, kinh doanh ở Danh mục tài khoản, có phát sinh, dinhlanphuongipacc chốt 29/12/2026 (T1197).
 *  154, 242, 335 không thuộc loại này nên không có trong ô lọc, chỉ xem khi không lọc tài khoản */
export const dsTkChiPhi = (cd: CheDo = 'TT99'): string[] => {
  const loai6 = new Set(heThongTk(cd).filter(t => t.loai === 'Chi phí sản xuất, kinh doanh').map(t => t.so))
  return dsTkCoSo(cd).filter(v => { const tk = v.split(' ')[0]; return loai6.has(tk) && TK_SO_CHI_PHI(cd).some(so => laThuoc(tk, so, cd)) })
}

/** Chèn dòng tài khoản con có số dưới từng dòng tài khoản. cot: 6 mã cột theo thứ tự dư đầu Nợ, Có, phát sinh Nợ, Có, dư cuối Nợ, Có */
export function themTkChiTiet(rows: Row[], cot: string[], thang: number, cd: CheDo): Row[] {
  const ds = heThongTk(cd)
  const sd = boTuChuyen(soCai(thang), cd)
  const so = [...new Set([...Object.keys(sd.mo), ...Object.keys(sd.no), ...Object.keys(sd.co)])]
    .map(t => ({ la: tkLa(t, cd), mo: sd.mo[t] ?? 0, no: sd.no[t] ?? 0, co: sd.co[t] ?? 0, cuoi: sd.cuoi[t] ?? 0 }))
  const giaTri = (tk: string) => so.filter(x => x.la.startsWith(tk)).reduce(
    (a, x) => [Math.max(0, x.mo), Math.max(0, -x.mo), x.no, x.co, Math.max(0, x.cuoi), Math.max(0, -x.cuoi)].map((v, i) => a[i] + v),
    [0, 0, 0, 0, 0, 0])
  const con = (cha: string, cap: number): Row[] => ds.filter(t => t.cha === cha).flatMap(t => {
    const v = giaTri(t.so)
    if (!v.some(Boolean)) return []
    const duoi = con(t.so, cap + 1)
    return [{ ma: t.so, ct: t.ten, _cap: cap, _z: 1, _tk: t.so, _b: duoi.length > 0, tkLoc: `${t.so} - ${t.ten}`, ...Object.fromEntries(cot.map((k, i) => [k, v[i]])) }, ...duoi]
  })
  return rows.flatMap(r => {
    if (!r._tk) return [r]
    const duoi = con(String(r._tk), 1)
    return [{ ...r, _b: duoi.length > 0 }, ...duoi]
  })
}
