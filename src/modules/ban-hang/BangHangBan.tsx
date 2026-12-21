// Bảng hàng bán gõ tay của chứng từ Bán hàng gói Plus (T753): cùng cột như chi tiết Bán hàng POS, thêm ô gõ
import { dsHangBan } from './hang-ban'
import { useCatalogVersion } from '../../ui/generic/danhMucStore'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Dong } from '../../ui/generic/gen'
import { DS_LOAI_THUE_DONG, maThueDong, suaThueDong } from '../danh-muc/thue-suat'
import { Select } from '../../ui/Dropdown'
import { HANG } from '../../data/mock'
import { ChonDanhMuc } from '../../ui/ChonDanhMuc'
import { OSoGo } from '../../ui/OSoGo'
import { Icon } from '../../ui/Icon'
import { dauThap, money } from '../../ui/format'
import { ThemHangLoat } from '../../ui/generic/ThemHangLoat'
import { ThKeo, type DoRong } from '../../ui/Table'
import { giaVonBq, tienVon, useGiaVonBq } from '../kho/tinh-gia-von/giaVonBq'
import { dongBocThue, tkHangBan, tkKhoBan } from './tk-hang-ban'
import { dsChiTiet } from '../tien/dinh-khoan-pro'
import { loaiHangBan } from './xuat-kho-ban'
import { thueTachRa, tronVnd } from '../../app/lam-tron-so'

const tron = (v: number) => tronVnd(v)
const phanTram = (v: number) => (v ? `${v}%` : '0%')

/** Doanh thu tính thuế của dòng = thành tiền − giảm giá − chiết khấu + phí dịch vụ, như Bán hàng POS */
const tienSauKhoan = (d: Dong) => (d.tien || 0) - (d.giam || 0) - (d.ck || 0) + (d.phiDv || 0)
/** Đơn giá gồm thuế: thành tiền, giảm giá, chiết khấu, phí dịch vụ đã gồm thuế; doanh thu tính thuế = số đó trừ tiền thuế tách ra */
export const dtDong = (d: Dong) => (d.giaGomThue && d.ts ? tienSauKhoan(d) - thueTachRa(tienSauKhoan(d), d.ts) : tienSauKhoan(d))

/** Tính lại một dòng: giảm giá tính trên thành tiền, chiết khấu trên tiền sau giảm giá, phí dịch vụ trên tiền sau chiết khấu */
export function tinhDong(d: Dong, sua: Partial<Dong> = {}): Dong {
  const x = { ...d, ...sua }
  // Gõ thẳng Thành tiền (hoá đơn bán dịch vụ không có số lượng, đơn giá): đơn giá tính ngược theo số lượng; không đổi số lượng, đơn giá thì giữ thành tiền đã gõ
  const goTien = sua.tien !== undefined
  const tien = goTien ? sua.tien! : !Object.keys(sua).length || 'sl' in sua || 'gia' in sua || d.tien === undefined ? tron((x.sl || 0) * (x.gia || 0)) : d.tien
  if (goTien && x.sl) x.gia = Math.round(tien / x.sl * 100) / 100
  // Chỉ tính lại khoản có căn cứ đổi; đổi thuế suất, tên hàng thì giữ nguyên số tiền giảm giá, CK, phí dịch vụ (khỏi lệch vì % đã làm tròn)
  const doiGiam = 'sl' in sua || 'gia' in sua || goTien || 'pt' in sua || 'giam' in sua
  const doiCk = doiGiam || 'ptCk' in sua || 'ck' in sua
  const doiPhi = doiCk || 'ptPhiDv' in sua || 'phiDv' in sua
  const giam = sua.giam !== undefined ? sua.giam : doiGiam || d.giam === undefined ? tron(tien * (x.pt || 0) / 100) : d.giam
  const sauGiam = tien - giam
  const ck = sua.ck !== undefined ? sua.ck : doiCk || d.ck === undefined ? tron(sauGiam * (x.ptCk || 0) / 100) : d.ck
  const sauCk = sauGiam - ck
  const phiDv = sua.phiDv !== undefined ? sua.phiDv : doiPhi || d.phiDv === undefined ? tron(sauCk * (x.ptPhiDv || 0) / 100) : d.phiDv
  // gõ thẳng số tiền thì % tính ngược lại cho khớp
  const pt = sua.giam !== undefined ? (tien ? +(giam * 100 / tien).toFixed(2) : 0) : x.pt || 0
  const ptCk = sua.ck !== undefined ? (sauGiam ? +(ck * 100 / sauGiam).toFixed(2) : 0) : x.ptCk || 0
  const ptPhiDv = sua.phiDv !== undefined ? (sauCk ? +(phiDv * 100 / sauCk).toFixed(2) : 0) : x.ptPhiDv || 0
  const kq = { ...x, tien, giam, ck, phiDv, pt, ptCk, ptPhiDv }
  return { ...kq, thue: kq.giaGomThue ? thueTachRa(tienSauKhoan(kq), x.ts || 0) : tron(dtDong(kq) * (x.ts || 0) / 100) }
}

/** Hoá đơn điều chỉnh (T787): mỗi dòng theo đúng chiều tăng (dau 1) hoặc giảm (dau -1). Người dùng gõ số dương hoặc âm ở
 *  số lượng, đơn giá, ô tiền đều được. Dòng nào thành tiền sai chiều: vừa gõ đơn giá thì đổi dấu số lượng, còn lại đổi dấu đơn giá,
 *  để dấu trừ chỉ nằm ở một trong hai ô (số lượng âm thì đơn giá dương và ngược lại). Ô tiền gõ thẳng sai chiều thì đổi dấu ô đó */
export function theoChieu(ds: Dong[], dau: 1 | -1, cu: Dong[] = []): Dong[] {
  const sai = (v?: number) => (v || 0) * dau < 0
  return ds.map((d0, i) => {
    let d = d0
    const goGia = cu[i] !== undefined && cu[i].gia !== d0.gia && cu[i].sl === d0.sl
    if (sai(d.tien)) d = goGia ? tinhDong(d, { sl: -(d.sl || 0) }) : tinhDong(d, { gia: -(d.gia || 0) })
    for (const k of ['giam', 'ck', 'phiDv'] as const) if (sai(d[k])) d = tinhDong(d, { [k]: -(d[k] || 0) })
    return sai(d.phiVc) ? { ...d, phiVc: -(d.phiVc || 0) } : d
  })
}

/** Dòng mới từ một mặt hàng trong danh mục */
export function dongTuHang(h: (typeof HANG)[number], sl = 1, tsMacDinh?: number, md?: Partial<Dong>): Dong {
  return tinhDong({ ma: h.ma, ten: h.ten, dvt: h.dvt, sl, gia: h.gia, tien: 0, ts: h.ts ?? tsMacDinh, thue: 0, pt: 0, giam: 0, ptCk: 0, ck: 0, ptPhiDv: 0, phiDv: 0, ...md })
}

type KieuAp = 'pt' | 'tien'
type Khoan = 'ck' | 'phiDv'

/** Áp chiết khấu hoặc phí dịch vụ cả bill xuống mọi dòng: % áp nguyên; số tiền chia theo tiền làm căn cứ của dòng, dòng cuối nhận phần lẻ */
function apKhoan(dong: Dong[], k: Khoan, kieu: KieuAp, gt: number): Dong[] {
  if (kieu === 'pt') return dong.map(d => tinhDong(d, k === 'ck' ? { ptCk: gt } : { ptPhiDv: gt }))
  const can = (d: Dong) => (d.tien || 0) - (d.giam || 0) - (k === 'phiDv' ? d.ck || 0 : 0)
  const tong = dong.reduce((a, d) => a + Math.max(can(d), 0), 0)
  const tran = k === 'ck' ? Math.min(gt, tong) : gt
  const cuoi = dong.reduce((j, d, i) => (can(d) > 0 ? i : j), -1)
  let daChia = 0
  return dong.map((d, i) => {
    const c = Math.max(can(d), 0)
    const v = tong <= 0 || c <= 0 ? 0 : i === cuoi ? tran - daChia : tron(tran * c / tong)
    daChia += v
    return tinhDong(d, k === 'ck' ? { ck: v } : { phiDv: v })
  })
}

function OApKhoan({ ten, kieu, gt, onDoi, chiPt }: { ten: string; kieu: KieuAp; gt: number; onDoi: (k: KieuAp, v: number) => void; chiPt?: boolean }) {
  return (
    <div className="ct-ap-o">
      <span>{ten}</span>
      {!chiPt && <div className="ct-ap-kieu" role="group" aria-label={`Cách nhập ${ten.toLowerCase()}`}>
        <button type="button" className={kieu === 'pt' ? 'on' : ''} aria-pressed={kieu === 'pt'} title={`${ten} theo %`} aria-label={`${ten} theo %`} onClick={() => kieu !== 'pt' && onDoi('pt', 0)}>%</button>
        <button type="button" className={kieu === 'tien' ? 'on' : ''} aria-pressed={kieu === 'tien'} title={`${ten} theo số tiền`} aria-label={`${ten} theo số tiền`} onClick={() => kieu !== 'tien' && onDoi('tien', 0)}>đ</button>
      </div>}
      <OSoGo key={kieu} val={gt} onChange={v => onDoi(kieu, v)} hien={kieu === 'pt' ? v => String(v).replace('.', dauThap()) : money}
        thapPhan={kieu === 'pt'} max={kieu === 'pt' ? 100 : undefined} className={`inp sm num ${kieu === 'pt' ? 'ct-ap-pt' : 'ct-ap-tien'}${chiPt ? ' ct-ap-nho' : ''}`} />
      <span className="ct-ap-dv">{kieu === 'pt' ? '%' : 'đ'}</span>
    </div>
  )
}

/** Ô Chiết khấu, Phí dịch vụ, Thuế GTGT cho cả bill trên thanh tab, áp xuống mọi dòng; như phiếu mua hàng (T492), thêm Phí dịch vụ (T753) */
export function ApDauBangBan({ dong, onChange, an, coThue, gomThue, onGomThue, khongPhi }: { dong: Dong[]; onChange: (d: Dong[]) => void; an?: boolean; coThue: boolean; gomThue?: boolean; onGomThue?: (v: boolean) => void; khongPhi?: boolean }) {
  const [ck, setCk] = useState<{ kieu: KieuAp; gt: number }>({ kieu: 'pt', gt: 0 })
  const [phi, setPhi] = useState<{ kieu: KieuAp; gt: number }>({ kieu: 'pt', gt: 0 })
  const [tsDau, setTsDau] = useState<string | null>(null)
  const soDong = useRef(dong.length)
  const tsChung = dong.length && dong.every(d => maThueDong(d) === maThueDong(dong[0])) ? maThueDong(dong[0]) : ''
  const apHet = (ds: Dong[], c = ck, p = phi) => {
    let kq = ds
    if (c.gt) kq = apKhoan(kq, 'ck', c.kieu, c.gt)
    if (p.gt) kq = apKhoan(kq, 'phiDv', p.kieu, p.gt)
    return kq
  }
  const doiCk = (kieu: KieuAp, v: number) => {
    const c = { kieu, gt: kieu === 'pt' ? Math.min(Math.max(v, 0), 100) : Math.max(v, 0) }
    setCk(c)
    // Xoá về 0 cũng áp xuống mọi dòng (apHet bỏ qua khoản bằng 0), để % CK từng dòng về 0 theo
    onChange(phi.gt ? apKhoan(apKhoan(dong, 'ck', c.kieu, c.gt), 'phiDv', phi.kieu, phi.gt) : apKhoan(dong, 'ck', c.kieu, c.gt))
  }
  const doiPhi = (kieu: KieuAp, v: number) => {
    const p = { kieu, gt: kieu === 'pt' ? Math.min(Math.max(v, 0), 100) : Math.max(v, 0) }
    setPhi(p)
    onChange(apKhoan(dong, 'phiDv', p.kieu, p.gt))
  }
  const apThue = (v: string) => {
    if (v === '') return
    setTsDau(v)
    onChange(dong.map(d => tinhDong(d, suaThueDong(v))))
  }
  // Thêm, xoá dòng hoặc đổi thành tiền, giảm giá: dòng mới lấy thuế suất đầu bảng, áp lại chiết khấu, phí dịch vụ cả bill cho tổng vẫn đúng
  const khoa = dong.map(d => `${d.tien || 0}-${d.giam || 0}`).join(',')
  useEffect(() => {
    const truoc = soDong.current
    soDong.current = dong.length
    const moi = apHet(tsDau === null || dong.length <= truoc ? dong : dong.map((d, i) => (i < truoc ? d : tinhDong(d, suaThueDong(tsDau)))))
    if (moi.some((d, i) => d.ck !== dong[i].ck || d.phiDv !== dong[i].phiDv || d.ts !== dong[i].ts || d.thue !== dong[i].thue)) onChange(moi)
  }, [khoa])   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="ct-ap-dau" hidden={an}>
      {onGomThue && <label className="ct-ap-o"><input type="checkbox" className="bat-tat" checked={Boolean(gomThue)} onChange={e => onGomThue(e.target.checked)} /><span>Đơn giá bao gồm thuế</span></label>}
      <OApKhoan ten="Chiết khấu" kieu={ck.kieu} gt={ck.gt} onDoi={doiCk} />
      {!khongPhi && <OApKhoan ten="Phí dịch vụ" kieu="pt" gt={phi.gt} onDoi={doiPhi} chiPt />}   {/* hoá đơn bán hàng không có phí dịch vụ */}
      {coThue && (
        <div className="ct-ap-o">
          <span>Thuế GTGT</span>
          <Select tim className="inp sm ct-ap-ts" value={tsChung} aria-label="Thuế GTGT áp cho mọi dòng" onChange={e => apThue(e.target.value)}
            ds={[...(tsChung === '' ? [{ v: '', t: 'Nhiều mức' }] : []), ...DS_LOAI_THUE_DONG]} />
        </div>
      )}
    </div>
  )
}

/** Cột bật tắt được ở Tuỳ chỉnh giao diện, như bảng Hàng bán Bán hàng POS (T758) */
export const COT_BHB: [string, string][] = [
  ['ma', 'Mã hàng'], ['dvt', 'ĐVT'], ['sl', 'Số lượng'], ['gia', 'Đơn giá'], ['thanh', 'Thành tiền'], ['pt', '% Giảm giá'], ['giam', 'Tiền giảm giá'],
  ['ptCk', '% CK'], ['ck', 'Tiền CK'], ['ptPhiDv', '% Phí dịch vụ'], ['phiDv', 'Phí dịch vụ'], ['giamThue', 'Giảm thuế GTGT'], ['phiVc', 'Phí vận chuyển'],
  ['dtTruocThue', 'Doanh thu tính thuế'], ['ts', 'Thuế suất'], ['thue', 'Tiền thuế'], ['tongTien', 'Tổng tiền'], ['giaVon', 'Giá vốn'], ['tienVon', 'Tiền vốn'], ['tonKho', 'Theo dõi tồn kho'],
]

export function BangHangBan({ dong, onChange, cheDo, tyLe, giamThue, an = [], choAm, ngay, chiDongCo, tsMacDinh, coTk, traLai, doRong, macDinh, coKho, dsKho = [], khoMacDinh, gomThue, hienGiaTruocThue, goTien, chonTp }: {
  chonTp?: boolean                       // hoá đơn bán hàng: Thành phẩm chọn từ danh mục (không bắt buộc chọn hàng hoá), không lấy theo mã hàng
  dong: Dong[]
  goTien?: boolean                       // hoá đơn bán hàng: ô Thành tiền gõ được (bán dịch vụ không có số lượng, đơn giá)
  hienGiaTruocThue?: boolean             // đơn giá gồm thuế và xuất HĐĐT: thêm cột Đơn giá trước thuế, là đơn giá lên hoá đơn
  gomThue?: boolean                      // đơn giá bao gồm thuế: dòng thêm mới theo cờ này
  coKho?: boolean                        // Kho xuất hiển thị ở đầu phiếu đang tắt: mỗi dòng chọn kho riêng, cột Kho đứng trước Hàng hoá
  dsKho?: string[]
  khoMacDinh?: string
  macDinh?: { ma?: string; dong: Partial<Dong> }   // giá trị mặc định dòng mới theo cửa hàng (gói Pro)
  doRong?: DoRong                        // kéo mép phải tiêu đề để giãn cột, nhớ trên máy (T618)
  coTk?: boolean                         // hiện cột tài khoản theo danh mục hàng hoá (gói ghi sổ Nợ/Có, công tắc Hiện cột tài khoản đang bật)
  traLai?: boolean                       // hàng bán trả lại: cột Tk Hbtl, Tk Gvhb, Tk g.giá, Tk c.khấu thay cho Tk dthu
  chiDongCo?: boolean                    // hàng bán trả lại lập từ chứng từ bán (T815): không thêm hàng, chỉ sửa số lượng (tối đa slMax của dòng), xoá dòng
  ngay?: string                          // ngày chứng từ: lấy đơn giá vốn bình quân của tháng đó; tháng chưa tính giá vốn thì cột trống
  choAm?: boolean                        // hoá đơn điều chỉnh (T787): gõ được số âm ở số lượng, đơn giá, các ô tiền
  onChange?: (d: Dong[]) => void
  cheDo: 'sua' | 'xem'
  tyLe: boolean                          // GTGT theo % doanh thu: bỏ Thuế suất, Tiền thuế; hiện Giảm thuế GTGT
  giamThue?: (dt: number, ma?: string) => number   // T754: theo % GTGT và ô Giảm thuế theo quy định của hàng
  an?: string[]                          // mã cột ẩn qua Tuỳ chỉnh giao diện (T758)
  tsMacDinh?: number                     // thuế suất mặc định theo cửa hàng khi hàng chưa có thuế suất (T962)
}) {
  const sua = cheDo === 'sua' && Boolean(onChange)
  const dat = (i: number, p: Partial<Dong>) => onChange?.(dong.map((d, j) => (j === i ? tinhDong(d, p) : d)))
  const chonHang = (i: number, ma: string) => {
    const h = dsHangBan().find(x => x.ma === ma)
    if (!h) { dat(i, { ma }); return }
    dat(i, { ma: h.ma, ten: h.ten, dvt: h.dvt, gia: h.gia, ts: h.ts ?? tsMacDinh })
  }
  const them = () => onChange?.([...dong, dongTuHang(dsHangBan().find(h => h.ma === macDinh?.ma) ?? HANG[0], 1, tsMacDinh, { kho: khoMacDinh, giaGomThue: gomThue, ...macDinh?.dong })])
  // Thêm hàng loạt như phiếu mua hàng (T790): tích nhiều hàng, mỗi hàng một dòng số lượng 1, giá bán theo danh mục
  const [moHangLoat, setMoHangLoat] = useState(false)
  const themHangLoat = (ma: string[]) => onChange?.([...dong, ...ma.flatMap(m => { const h = dsHangBan().find(x => x.ma === m); return h ? [dongTuHang(h, 1, tsMacDinh, { kho: khoMacDinh, giaGomThue: gomThue, ...macDinh?.dong })] : [] })])
  const xoa = (i: number) => onChange?.(dong.filter((_, j) => j !== i))
  const tonKho = (ma: string) => Boolean(dsHangBan().find(h => h.ma === ma)?.tonKho)
  const gt = (d: Dong) => (tyLe && giamThue ? giamThue(dtDong(d), d.ma) : 0)
  useGiaVonBq()
  useCatalogVersion()   // danh mục hàng hoá đổi thì vẽ lại ô chọn (T1109)
  const gv = (d: Dong) => (ngay ? giaVonBq(d.ma, ngay) : undefined)
  const tv = (d: Dong) => tienVon(gv(d), d.sl)
  const soTrong = (v?: number) => (v === undefined ? '' : money(v))

  const o = (v: number, f: (x: number) => void, laPt = false, laSl = false, toiDa?: number) => sua && (!chiDongCo || laSl)
    ? <OSoGo val={v} onChange={f} hien={laPt ? String : money} max={laPt ? 100 : toiDa} am={choAm && !laPt} />
    : <span className="num">{laPt ? phanTram(v) : money(v)}</span>
  const tongDong = (d: Dong) => dtDong(d) + (tyLe ? -gt(d) : d.thue || 0)
  const tong = (f: (d: Dong) => number) => dong.reduce((a, d) => a + f(d), 0)
  const hien = (k: string) => !an.includes(k)
  const cot: { k: string; t: string; w: number; o: (d: Dong, i: number) => ReactNode; tong?: (d: Dong) => number }[] = ([
    ...(coKho ? [{ k: 'kho', t: traLai ? 'Kho nhập' : 'Kho xuất', w: 140, o: (d: Dong, i: number) => sua
      ? <ChonDanhMuc dm="kho" nhan="kho" chiMa className="inp sm" trong="Chọn kho" value={d.kho ?? ''} onChange={v => onChange?.(dong.map((x, j) => (j === i ? { ...x, kho: v } : x)))} ds={dsKho.map(k => ({ v: k, t: k }))} />
      : d.kho ?? '' }] : []),
    { k: 'ma', t: 'Mã hàng', w: 110, o: (d: Dong, i: number) => sua && !chiDongCo ? (
      <ChonDanhMuc dm="hang" nhan="hàng hoá" coMa chiMa className="inp sm" trong="Chọn" value={d.ma}
        onChange={v => chonHang(i, v)} ds={dsHangBan().map(h => ({ v: h.ma, t: `${h.ma} - ${h.ten}` }))} />
    ) : d.ma },
    { k: 'dvt', t: 'ĐVT', w: 65, o: (d: Dong) => d.dvt },
    { k: 'sl', t: 'Số lượng', w: 85, o: (d: Dong, i: number) => o(d.sl, sl => dat(i, { sl }), false, true, chiDongCo ? d.slMax : undefined), tong: (d: Dong) => d.sl || 0 },
    { k: 'gia', t: 'Đơn giá', w: 105, o: (d: Dong, i: number) => o(d.gia, gia => dat(i, { gia })) },
    ...(hienGiaTruocThue ? [{ k: 'giaTruocThue', t: 'Đơn giá trước thuế', w: 130, o: (d: Dong) => <span className="num">{money(dongBocThue(d).gia)}</span> }] : []),
    { k: 'thanh', t: 'Thành tiền', w: 115, o: (d: Dong, i: number) => (goTien ? o(d.tien || 0, tien => dat(i, { tien })) : money(d.tien)), tong: (d: Dong) => d.tien || 0 },
    { k: 'pt', t: '% Giảm giá', w: 90, o: (d: Dong, i: number) => o(d.pt || 0, pt => dat(i, { pt }), true) },
    { k: 'giam', t: 'Tiền giảm giá', w: 110, o: (d: Dong, i: number) => o(d.giam || 0, giam => dat(i, { giam })), tong: (d: Dong) => d.giam || 0 },
    { k: 'ptCk', t: '% CK', w: 70, o: (d: Dong, i: number) => o(d.ptCk || 0, ptCk => dat(i, { ptCk }), true) },
    { k: 'ck', t: 'Tiền CK', w: 105, o: (d: Dong, i: number) => o(d.ck || 0, ck => dat(i, { ck })), tong: (d: Dong) => d.ck || 0 },
    { k: 'ptPhiDv', t: '% Phí dịch vụ', w: 105, o: (d: Dong, i: number) => o(d.ptPhiDv || 0, ptPhiDv => dat(i, { ptPhiDv }), true) },
    { k: 'phiDv', t: 'Phí dịch vụ', w: 105, o: (d: Dong, i: number) => o(d.phiDv || 0, phiDv => dat(i, { phiDv })), tong: (d: Dong) => d.phiDv || 0 },
    ...(tyLe ? [{ k: 'giamThue', t: 'Giảm thuế GTGT', w: 120, o: (d: Dong) => money(gt(d)), tong: gt }] : []),
    { k: 'phiVc', t: 'Phí vận chuyển', w: 120, o: (d: Dong, i: number) => o(d.phiVc || 0, phiVc => onChange?.(dong.map((x, j) => (j === i ? { ...x, phiVc } : x)))), tong: (d: Dong) => d.phiVc || 0 },
    { k: 'dtTruocThue', t: 'Doanh thu tính thuế', w: 140, o: (d: Dong) => money(dtDong(d)), tong: dtDong },
    ...(tyLe ? [] : [
      // Thuế suất đầu bảng áp mặc định cho mọi dòng, từng dòng chọn lại được
      { k: 'ts', t: 'Thuế suất', w: 110, o: (d: Dong, i: number) => sua && !chiDongCo
        ? <Select tim className="inp sm" value={maThueDong(d)} aria-label="Thuế suất của dòng" onChange={e => dat(i, suaThueDong(e.target.value))} ds={DS_LOAI_THUE_DONG} />
        : `${d.ts}%` },
      { k: 'thue', t: 'Tiền thuế', w: 105, o: (d: Dong) => money(d.thue), tong: (d: Dong) => d.thue || 0 },
    ]),
    // Tổng tiền của dòng = doanh thu tính thuế + tiền thuế (đơn giá gồm thuế thì bằng số khách trả); không gồm phí vận chuyển
    { k: 'tongTien', t: 'Tổng tiền', w: 115, o: (d: Dong) => money(tongDong(d)), tong: tongDong },
    // Giá vốn bình quân áp từ Tính giá vốn (5.1.7), chỉ xem
    { k: 'giaVon', t: 'Giá vốn', w: 105, o: (d: Dong) => soTrong(gv(d)) },
    { k: 'tienVon', t: 'Tiền vốn', w: 115, o: (d: Dong) => soTrong(tv(d)), tong: (d: Dong) => tv(d) ?? 0 },
    { k: 'tonKho', t: 'Theo dõi tồn kho', w: 110, o: (d: Dong) => <input type="checkbox" className="o-tich-xem" checked={tonKho(d.ma)} readOnly tabIndex={-1} aria-label="Theo dõi tồn kho" /> },
    // Gói Pro: Công việc, Thành phẩm của dòng, mặc định theo Giá trị mặc định của cửa hàng
    ...(coTk ? [
      { k: 'cv', t: 'Công việc', w: 150, o: (d: Dong, i: number) => (sua
        ? <ChonDanhMuc dm="congviec" nhan="công việc" coMa chiMa className="inp sm" trong="—" khongThem value={d.cv ?? ''} onChange={v => onChange?.(dong.map((x, j) => (j === i ? { ...x, cv: v } : x)))} ds={dsChiTiet('cv')} />
        : d.cv || '—') },
      // Thành phẩm = mã hàng hoá bán ra, tự lấy theo dòng
      { k: 'tp', t: 'Thành phẩm', w: 150, o: (d: Dong, i: number) => (!chonTp ? d.ma || '—' : sua
        ? <ChonDanhMuc dm="hang" nhan="thành phẩm" coMa chiMa className="inp sm" trong="—" khongThem value={d.tp ?? ''} onChange={v => onChange?.(dong.map((x, j) => (j === i ? { ...x, tp: v } : x)))}
          ds={dsChiTiet('vt').filter(m => loaiHangBan(m.v) === 'Thành phẩm')} />
        : d.tp || '—') },
    ] : []),
    // Tài khoản theo danh mục hàng hoá, chỉ xem. Chứng từ bán: Tk dthu; hàng bán trả lại: Tk Hbtl, Tk Gvhb, Tk g.giá, Tk c.khấu
    ...(coTk ? (traLai
      ? [
        { k: 'tkHbtl', t: 'Tk Hbtl', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).hbtl },
        { k: 'tkGvhb', t: 'Tk Gvhb', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).gv },
        { k: 'tkGg', t: 'Tk g.giá', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).giam },
        { k: 'tkCk', t: 'Tk c.khấu', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).ck },
      ]
      : [
        { k: 'tkDt', t: 'Tk dthu', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).dt },
        { k: 'tkGg', t: 'Tk g.giá', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).giam },
        { k: 'tkCk', t: 'Tk c.khấu', w: 90, o: (d: Dong) => tkHangBan(d.ma, d).ck },
        { k: 'tkGvhb', t: 'Tk Gvhb', w: 85, o: (d: Dong) => tkHangBan(d.ma, d).gv },
      ]) : []),
    // Tk kho: hoá đơn bán hàng (goTien) không xuất kho nên không có
    ...(coTk && !goTien ? [{ k: 'tkKho', t: 'Tk kho', w: 85, o: (d: Dong) => tkKhoBan(d.ma) }] : []),
  ]).filter(c => hien(c.k))

  return (
    <div className="bang-sua-wrap bhb">
      <div className="tbl-wrap" style={{ overflowX: 'auto' }}>
        <table className="tbl bang-sua">
          <thead>
            <tr>
              <th className="dim" style={{ width: 36 }}>#</th>
              {cot.filter(c => c.k === 'ma').map(c => <ThKeo key={c.k} k={c.k} w={c.w} doRong={doRong}>{c.t}</ThKeo>)}
              <ThKeo k="ten" minW={180} doRong={doRong}>Hàng hoá</ThKeo>
              {cot.filter(c => c.k !== 'ma').map(c => <ThKeo key={c.k} k={c.k} w={c.w} className={c.k === 'tonKho' ? 'c' : c.k === 'dvt' ? undefined : 'num'} doRong={doRong}>{c.t}</ThKeo>)}
              {sua && <th style={{ width: 44 }} />}
            </tr>
          </thead>
          <tbody>
            {dong.map((d, i) => (
              <tr key={i}>
                <td className="dim c">{i + 1}</td>
                {cot.filter(c => c.k === 'ma').map(c => <td key={c.k} data-o={`${i}:${c.k}`} className="code">{c.o(d, i)}</td>)}
                <td>{sua && !chiDongCo ? <input className="inp sm" value={d.ten} placeholder="Tên hàng" onChange={e => dat(i, { ten: e.target.value })} /> : d.ten}</td>
                {cot.filter(c => c.k !== 'ma').map(c => <td key={c.k} data-o={`${i}:${c.k}`} className={c.k === 'tonKho' ? 'c' : c.k === 'dvt' ? undefined : 'num'}>{c.o(d, i)}</td>)}
                {sua && (
                  <td className="c">
                    <button type="button" className="icon-btn sm" title="Xoá dòng" onClick={() => xoa(i)}><Icon n="trash" className="ic sm" /></button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="sum">
              <td colSpan={1 + (hien('ma') ? 1 : 0) + 1}>Tổng cộng ({dong.length} dòng)</td>
              {cot.filter(c => c.k !== 'ma').map(c => <td key={c.k} className="num">{c.tong ? money(tong(c.tong)) : null}</td>)}
              {sua && <td />}
            </tr>
          </tfoot>
        </table>
      </div>
      {sua && (
        <div className="row" style={{ padding: '8px 12px', gap: 10 }}>
          {!chiDongCo && <button type="button" className="btn sm ghost" onClick={them}><Icon n="plus" className="ic sm" />Thêm dòng</button>}
          {!chiDongCo && <button type="button" className="btn sm ghost" onClick={() => setMoHangLoat(true)}><Icon n="plus" className="ic sm" />Thêm hàng loạt</button>}
          {moHangLoat && (
            <ThemHangLoat ds={dsHangBan().map(h => ({ ma: h.ma, ten: h.ten, dvt: h.dvt, nhom: h.nhom, loai: 'Hàng hoá' }))} daCo={dong.map(d => d.ma ?? '')}
              onDong={() => setMoHangLoat(false)} onXacNhan={ds => themHangLoat(ds.map(h => h.ma))} />
          )}
          {dong.length > 0 && (
            <button type="button" className="btn sm ghost" onClick={() => onChange?.([])} style={{ color: 'var(--red)' }}>
              <Icon n="trash" className="ic sm" />Xoá hết
            </button>
          )}
        </div>
      )}
    </div>
  )
}
