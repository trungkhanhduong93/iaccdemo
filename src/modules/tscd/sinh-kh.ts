// Sinh và xoá chứng từ khấu hao tài sản cố định theo từng cửa hàng (T1128).
import type { CheDo } from '../../app/che-do'
import type { Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { TAI_SAN_MAU, khauHaoThang, type KyTs, type TaiSan } from '../../data/tai-san'
import { MAN_CTK } from '../tong-hop/ket-chuyen/sinh'
import { money } from '../../ui/format'
import { apKhoPhieu, bayGio, ghiNhatKy, thayPhieuLienKet } from '../../ui/generic/daXoa'
import type { DongLichSu } from '../../ui/mobile/MLichSu'
import { LOAI_MAU, tkCuaThe } from './loai-ts'
import { KY_BAT_DAU, KY_MAU_CUOI, LY_DO_KH, MAN_TS, datLanTinh, dsPhieuTs, lanTinh, loiTinh, loiXoa, theCuaCh, thieuThongTin } from './kho-ts'

/** Lịch sử có sẵn của thẻ mẫu: thêm mới, tính khấu hao từng tháng (T1193) */
export function lichSuMauThe(idPhieu: string): DongLichSu[] {
  if (!idPhieu.startsWith('ts-mau-')) return []
  const ma = idPhieu.slice('ts-mau-'.length)
  const ts = TAI_SAN_MAU.find(t => t.ma === ma)
  if (!ts) return []

  const kq: DongLichSu[] = []
  const den = KY_BAT_DAU.nam * 12 + KY_BAT_DAU.thang
  let cur = { ...KY_MAU_CUOI }
  while (cur.nam * 12 + cur.thang >= den) {
    const kh = khauHaoThang(ts, [], cur)
    const sau = cur.thang === 12 ? { thang: 1, nam: cur.nam + 1 } : { thang: cur.thang + 1, nam: cur.nam }
    for (const c of kh.theoCh) {
      if (c.tien <= 0) continue
      kq.push({
        luc: `02/${pad(sau.thang)}/${sau.nam} 09:20`,
        ai: 'Trần Thu Hà',
        tenViec: `Tính khấu hao tháng ${pad(cur.thang)}/${cur.nam}`,
        loai: 'ghi_so',
        duKien: [`${money(c.tien)} đ`, soPhieuKh(cur, c.ch)],
      })
    }
    cur = cur.thang === 1 ? { thang: 12, nam: cur.nam - 1 } : { thang: cur.thang - 1, nam: cur.nam }
  }

  kq.push({
    luc: `${ts.ngayTang} 23:59`,
    ai: 'Trần Thu Hà',
    tenViec: 'Thêm mới thẻ',
    loai: 'tao',
    duKien: [tenCuaHang(ts.ch), `${money(ts.nguyenGia)} đ`, `${ts.soThang} tháng`],
  })
  return kq
}

export interface KqCh {
  ch: string
  soThe: number
  tien: number
  so: string
  id: string
}

export interface KqTinh {
  k: KyTs
  tinh: KqCh[]
  thieu: { ma: string; ten: string; ch: string; thieu: string[] }[]
}

const pad = (n: number, r = 2) => String(n).padStart(r, '0')
const tienToKyCh = (k: KyTs, ch: string) => `tskh-${k.nam}-${pad(k.thang)}-${ch}-`
const tenCuaHang = (ch: string) => CUA_HANG.find(c => c.id === ch)?.ten ?? ch

function soPhieuKh(k: KyTs, ch: string): string {
  const idx = CUA_HANG.findIndex(c => c.id === ch)
  const stt = idx >= 0 ? idx + 1 : 9
  return `KH${String(k.nam).slice(-2)}${pad(k.thang)}-${pad(stt, 4)}`
}

function ngayCuoiThang(k: KyTs): string {
  const d = new Date(k.nam, k.thang, 0).getDate()
  return `${pad(d)}/${pad(k.thang)}/${k.nam}`
}

function lucBayGio(): string {
  const d = new Date()
  return `${bayGio().slice(0, 10)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function dungPhieuKh(
  k: KyTs,
  ch: string,
  du: { ts: TaiSan; tien: number }[],
  layTk: (ts: TaiSan) => { hm: string; cp: string },
): { row: Row; tongTien: number; so: string; id: string } {
  const tienTo = tienToKyCh(k, ch)
  const id = `${tienTo}1`
  const so = soPhieuKh(k, ch)
  const ngay = ngayCuoiThang(k)
  const dienGiai = `Trích khấu hao TSCĐ tháng ${pad(k.thang)}/${k.nam}`

  const nhom = new Map<string, { cp: string; hm: string; ly: string; tien: number }>()
  for (const { ts, tien } of du) {
    const tk = layTk(ts)
    const ly = ts.lyDo && ts.lyDo.trim() ? ts.lyDo.trim() : LY_DO_KH
    const key = `${tk.cp}|${tk.hm}|${ly}`
    const cu = nhom.get(key)
    if (cu) cu.tien += tien
    else nhom.set(key, { cp: tk.cp, hm: tk.hm, ly, tien })
  }

  const dongCt = [...nhom.values()].map(g => ({
    ma: '',
    ten: dienGiai,
    dvt: '',
    sl: 1,
    gia: g.tien,
    tien: g.tien,
    ts: 0,
    thue: 0,
    ly: g.ly,
    tkNo: g.cp,
    tkCo: g.hm,
  }))

  const lySet = new Set([...nhom.values()].map(g => g.ly))
  const lyChung = lySet.size === 1 ? ([...lySet][0] ?? LY_DO_KH) : 'Nghiệp vụ khác'
  const tongTien = du.reduce((s, x) => s + x.tien, 0)

  const row: Row = {
    id,
    so,
    ngay,
    gio: '23:59',
    thang: k.thang,
    doiTuong: '',
    maDt: '',
    cn: tenCuaHang(ch),
    dienGiai,
    tien: tongTien,
    thue: 0,
    tong: tongTien,
    nguon: 'tay',
    tt: 'ghi',
    _lyDo: lyChung,
    _ghiChu: dienGiai,
    _dong: dongCt,
    _kh: true,
  }
  return { row, tongTien, so, id }
}

function napChungTuMau(): void {
  const layTkMau = (ts: TaiSan) => {
    const mau = LOAI_MAU.find(l => l.ma === ts.loai)
    return {
      hm: ts.tkHm ?? mau?.tk133[1] ?? '',
      cp: ts.tkCp ?? mau?.tk133[2] ?? '',
    }
  }
  for (const k of [{ thang: 8, nam: 2026 }, { thang: 9, nam: 2026 }]) {
    for (const c of CUA_HANG) {
      const du: { ts: TaiSan; tien: number }[] = []
      for (const ts of TAI_SAN_MAU) {
        const kh = khauHaoThang(ts, [], k)
        const cuaCh = kh.theoCh.find(x => x.ch === c.id)
        if (cuaCh && cuaCh.tien > 0) du.push({ ts, tien: cuaCh.tien })
      }
      if (du.length === 0) continue
      const { row } = dungPhieuKh(k, c.id, du, layTkMau)
      thayPhieuLienKet(MAN_CTK, tienToKyCh(k, c.id), [row])
    }
  }
}

napChungTuMau()

/** Tính khấu hao tháng k cho danh sách cửa hàng chs, sinh hoặc cập nhật chứng từ khấu hao */
export function tinhKhauHao(k: KyTs, chs: string[], cheDo: CheDo, ai: string): KqTinh {
  const tinh: KqCh[] = []
  const thieu: { ma: string; ten: string; ch: string; thieu: string[] }[] = []

  for (const ch of chs) {
    if (loiTinh(k, ch)) continue
    const { du, thieu: dsThieu } = theCuaCh(k, ch)
    for (const ts of dsThieu) {
      thieu.push({ ma: ts.ma, ten: ts.ten, ch, thieu: thieuThongTin(ts) })
    }

    const tienTo = tienToKyCh(k, ch)
    if (du.length === 0) {
      thayPhieuLienKet(MAN_CTK, tienTo, [])
      datLanTinh(k, ch, null)
      continue
    }

    const { row, tongTien, so, id } = dungPhieuKh(k, ch, du, ts => tkCuaThe(ts, cheDo))
    thayPhieuLienKet(MAN_CTK, tienTo, [row])
    datLanTinh(k, ch, { ai, luc: lucBayGio(), the: du.map(x => x.ts.ma) })
    ghiNhatKy('tscd/7-1-3', id, so, ai, `Tính khấu hao tháng ${pad(k.thang)}/${k.nam} - ${tenCuaHang(ch)}`)
    const phieuTs = dsPhieuTs()
    for (const x of du) {
      const p = phieuTs.find(r => r._ts?.ma === x.ts.ma)
      if (p) {
        ghiNhatKy(MAN_TS, String(p.id), String(p.so), ai, `Tính khấu hao tháng ${pad(k.thang)}/${k.nam}, số tiền ${money(x.tien)} đ, chứng từ ${so}`, true)
      }
    }
    tinh.push({ ch, soThe: du.length, tien: tongTien, so, id })
  }

  return { k, tinh, thieu }
}

/** Đọc lại kết quả đã tính của tháng k theo từng cửa hàng mà không thay đổi dữ liệu */
export function ketQuaThang(k: KyTs): KqTinh {
  const tinh: KqCh[] = []
  const thieu: { ma: string; ten: string; ch: string; thieu: string[] }[] = []
  const phieuCtk = apKhoPhieu(MAN_CTK, [])

  for (const c of CUA_HANG) {
    const { du, thieu: dsThieu } = theCuaCh(k, c.id)
    for (const ts of dsThieu) {
      thieu.push({ ma: ts.ma, ten: ts.ten, ch: c.id, thieu: thieuThongTin(ts) })
    }

    const lt = lanTinh(k, c.id)
    if (!lt) continue
    const id = `${tienToKyCh(k, c.id)}1`
    const phieu = phieuCtk.find(r => r.id === id)
    const tien = phieu
      ? Number(phieu.tien ?? 0)
      : du.filter(x => lt.the.includes(x.ts.ma)).reduce((s, x) => s + x.tien, 0)
    tinh.push({
      ch: c.id,
      soThe: lt.the.length,
      tien,
      so: phieu ? String(phieu.so ?? '') : soPhieuKh(k, c.id),
      id,
    })
  }

  return { k, tinh, thieu }
}

/** Xoá kết quả tính khấu hao và chứng từ của tháng k cho các cửa hàng hợp lệ trong chs */
export function xoaKhauHao(k: KyTs, chs: string[], ai: string): KqCh[] {
  const daXoa: KqCh[] = []
  const phieuCtk = apKhoPhieu(MAN_CTK, [])

  for (const ch of chs) {
    if (loiXoa(k, ch)) continue
    const lt = lanTinh(k, ch)
    if (!lt) continue

    const tienTo = tienToKyCh(k, ch)
    const id = `${tienTo}1`
    const phieu = phieuCtk.find(r => r.id === id)
    const so = phieu ? String(phieu.so ?? '') : soPhieuKh(k, ch)
    const tien = phieu
      ? Number(phieu.tien ?? 0)
      : theCuaCh(k, ch).du.filter(x => lt.the.includes(x.ts.ma)).reduce((s, x) => s + x.tien, 0)

    const dsThe = [...lt.the]
    thayPhieuLienKet(MAN_CTK, tienTo, [])
    datLanTinh(k, ch, null)
    ghiNhatKy('tscd/7-1-3', id, so, ai, `Xoá khấu hao tháng ${pad(k.thang)}/${k.nam} - ${tenCuaHang(ch)}`)
    const phieuTs = dsPhieuTs()
    for (const ma of dsThe) {
      const p = phieuTs.find(r => r._ts?.ma === ma)
      if (p) {
        ghiNhatKy(MAN_TS, String(p.id), String(p.so), ai, `Xoá khấu hao tháng ${pad(k.thang)}/${k.nam}, chứng từ ${so}`, true)
      }
    }
    daXoa.push({ ch, soThe: dsThe.length, tien, so, id })
  }

  return daXoa
}
