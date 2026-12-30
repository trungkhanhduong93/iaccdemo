// Phiếu mua, trả nhà cung cấp, xuất bán hàng và thanh toán công nợ IVT về Accounting gói Plus, Pro (T1211)
import type { Row } from '../types'
import { CUA_HANG, HANG, KHACH, LY_BAN_HANG, LY_DO, NCC, NVL } from '../../data/mock'
import { DS_QUY_TIEN_112 } from '../danh-muc/data'
import { dongTuHang } from '../ban-hang/BangHangBan'
import { DI_XDL, taoXdlBanTay } from '../ban-hang/xdl-ban-tay'
import { taoDanhMucThieu } from '../mua-hang/dong-bo-ivt'
import { tongDong, type Dong } from '../../ui/generic/gen'
import { apKhoPhieu, ghiNhatKy, napPhieu, phieuPhien, soKeTiep, suaPhieu, type PhieuTt } from '../../ui/generic/daXoa'
import type { LoaiIvtKho, NhomIvt, PhieuIvtKho } from './ivt-kieu'

const MAN_MUA = 'mua-hang/4-1-1'
const MAN_TRA = 'mua-hang/4-1-4'
const MAN_BAN = 'ban-hang/3-1-1'
const MAN_THU_CHI = 'tien/2-1-1'
const LY_CHI_NO = LY_DO.find(x => x.ma === 'CHI02')?.ten ?? 'Thanh toán công nợ nhà cung cấp'

const TEN_LOAI: Partial<Record<LoaiIvtKho, string>> = {
  nm: 'Nhập mua', tra: 'Trả nhà cung cấp', ban: 'Xuất bán hàng', tt: 'Thanh toán công nợ',
}
const TIEN_TO: Partial<Record<LoaiIvtKho, string>> = { nm: 'MH', tra: 'TLM', ban: 'BH' }

const phieuMau = (loai: LoaiIvtKho, ma: string, ngay: string, cnIdx: number): PhieuIvtKho => {
  const ch = CUA_HANG[cnIdx]
  return { ma, loai, ngay, cn: ch.id, kho: ch.kho[0] }
}

const DS_TIEN: PhieuIvtKho[] = [
  phieuMau('nm', 'NM-0401', '04/10/2026', 0),
  phieuMau('nm', 'NM-0402', '05/10/2026', 1),
  phieuMau('nm', 'NM-0403', '06/10/2026', 2),
  phieuMau('nm', 'NM-0404', '28/08/2026', 0),   // nằm trong kỳ đã khoá sổ (08/2026)
  phieuMau('tra', 'TRA-0401', '04/10/2026', 0),
  phieuMau('tra', 'TRA-0402', '05/10/2026', 1),
  phieuMau('tra', 'TRA-0403', '06/10/2026', 2),
  phieuMau('ban', 'BAN-0401', '04/10/2026', 0),
  phieuMau('ban', 'BAN-0402', '05/10/2026', 1),
  phieuMau('ban', 'BAN-0403', '06/10/2026', 2),
  phieuMau('tt', 'TT-0401', '04/10/2026', 0),    // q1: trả 1.000.000 cho NM-0401 bằng tiền mặt
  phieuMau('tt', 'TT-0402', '05/10/2026', 1),    // q5: trả hết NM-0402 bằng ngân hàng
  phieuMau('tt', 'TT-0403', '06/10/2026', 0),    // q1: trả NM-0404 (chờ nếu NM-0404 chưa về)
]

const HANG_MUA: Record<string, { ncc: number; ds: [number, number][] }> = {
  'NM-0401': { ncc: 0, ds: [[0, 6], [1, 10]] },
  'NM-0402': { ncc: 1, ds: [[2, 25], [3, 8]] },
  'NM-0403': { ncc: 2, ds: [[7, 6], [8, 12]] },
  'NM-0404': { ncc: 3, ds: [[10, 5]] },
  'TRA-0401': { ncc: 0, ds: [[0, 2]] },
  'TRA-0402': { ncc: 1, ds: [[3, 3]] },
  'TRA-0403': { ncc: 2, ds: [[7, 2]] },
}

const HANG_BAN: Record<string, { kh: number; mon: string; sl: number }> = {
  'BAN-0401': { kh: 0, mon: 'PHO01', sl: 4 },
  'BAN-0402': { kh: 1, mon: 'PHO02', sl: 3 },
  'BAN-0403': { kh: 2, mon: 'BUN01', sl: 5 },
}

const THONG_TIN_TT: Record<string, { mua: string; tien?: number; nganHang?: boolean }> = {
  'TT-0401': { mua: 'NM-0401', tien: 1_000_000 },
  'TT-0402': { mua: 'NM-0402', nganHang: true },
  'TT-0403': { mua: 'NM-0404' },
}

const dongNvl = (ds: [number, number][], kho: string): Dong[] =>
  ds.map(([i, sl]) => {
    const h = NVL[i], tien = sl * h.gia
    return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl, gia: h.gia, tien, ts: h.ts, thue: Math.round(tien * h.ts / 100), kho }
  })

const phieuMuaCua = (maMua: string) => apKhoPhieu(MAN_MUA, []).find(r => String(r.id) === `ivt-${maMua}`)

const quyTienMat = (tenCn: string) =>
  DS_QUY_TIEN_112.find(q => q.loai === 'Tiền mặt' && q.cn === tenCn)?.ten ?? `Quỹ tiền mặt ${tenCn}`

const quyNganHang = () =>
  DS_QUY_TIEN_112.find(q => q.loai === 'Ngân hàng')?.ten ?? 'Vietcombank, chi nhánh Sài Gòn'

/** Mã phiếu mua mà phiếu thanh toán đang chờ nếu chưa có trên Accounting */
export const maMuaChoCuaTt = (maTt: string) => THONG_TIN_TT[maTt]?.mua

function lyDoCho(p: PhieuIvtKho): string | undefined {
  if (p.loai !== 'tt') return undefined
  const maMua = THONG_TIN_TT[p.ma]?.mua
  if (maMua && !phieuMuaCua(maMua)) return `Phiếu mua ${maMua} chưa đồng bộ`
  return undefined
}

function vaoSo(p: PhieuIvtKho, ai: string) {
  const id = `ivt-${p.ma}`, [, m, y] = p.ngay.split('/')
  const ch = CUA_HANG.find(c => c.id === p.cn)!
  const dg = `${TEN_LOAI[p.loai] ?? ''} IVT ${p.ma}`
  const nap = (manNap: string, r: Row) => {
    napPhieu(manNap, r, ai)
    ghiNhatKy(manNap, String(r.id), String(r.so), ai, `Đồng bộ từ IVT, phiếu ${p.ma}`)
  }

  if (p.loai === 'nm' || p.loai === 'tra') {
    const man = p.loai === 'nm' ? MAN_MUA : MAN_TRA
    const so = String(phieuPhien(man, id)?.so ?? soKeTiep(man, `${TIEN_TO[p.loai]}${y.slice(2)}${m}-`))
    const mau = HANG_MUA[p.ma], ncc = NCC[mau.ncc], dong = dongNvl(mau.ds, p.kho)
    taoDanhMucThieu(ncc, dong)
    nap(man, {
      id, so, ngay: p.ngay, thang: Number(m), cn: ch.ten, dienGiai: dg, _ghiChu: dg, nguon: 'IVT', tt: 'ghi',
      ...tongDong(dong), doiTuong: ncc.ten, maDt: ncc.ma, _dong: dong, _kho: p.kho, _httt: 'congno',
    })
    return
  }

  if (p.loai === 'ban') {
    const mau = HANG_BAN[p.ma], h = HANG.find(x => x.ma === mau.mon)!, kh = KHACH[mau.kh]
    const dong = [dongTuHang(h, mau.sl)]
    const dt = dong.reduce((a, d) => a + (Number(d.tien) || 0), 0)
    const thue = dong.reduce((a, d) => a + (Number(d.thue) || 0), 0)
    const tong = dt + thue
    const so = String(phieuPhien(MAN_BAN, id)?.so ?? soKeTiep(MAN_BAN, `${TIEN_TO.ban}${y.slice(2)}${m}-`))
    const idThu = `${id}-tt`
    const soThu = String(phieuPhien(MAN_THU_CHI, idThu)?.so ?? soKeTiep(MAN_THU_CHI, `PT${y.slice(2)}${m}-`))

    nap(MAN_BAN, {
      id, so, ngay: p.ngay, thang: Number(m), cn: ch.ten, doiTuong: kh.ten, maDt: kh.ma, dienGiai: dg, _ghiChu: dg,
      nguon: 'IVT', tt: 'ghi', kenh: 'Tại quán', _lyDo: LY_BAN_HANG, _kho: p.kho, _httt: 'tienmat', _pttt: 'Tiền mặt',
      tien: dt, thue, tong, _dong: dong, _ctTt: { id: idThu, so: soThu, loai: 'thu' },
    })

    const xdlCu = apKhoPhieu(MAN_BAN, []).find(r => String(r.id) === id)?._xdlSo as string | undefined
    const dgThu = `Thu tiền bán hàng theo ${so}`
    const lyThu = 'Thu tiền bán hàng'
    nap(MAN_THU_CHI, {
      id: idThu, so: soThu, cn: ch.ten, nguon: 'IVT', tt: 'ghi', loai: 'thu', tenLoai: 'Thu tiền mặt',
      ngay: p.ngay, thang: Number(m), doiTuong: kh.ten, maDt: kh.ma, dienGiai: dgThu, tien: tong, thue: 0, tong,
      _quy: quyTienMat(ch.ten), _lyDo: lyThu, _ghiChu: dgThu, _thamChieu: so, _thamChieuDi: `/app/${MAN_BAN}/${id}`,
      ...(xdlCu ? { _thamChieuThem: [{ so: xdlCu, to: `${DI_XDL}/bt-${id}` }] } : {}),
      _dong: [{ ma: '', ten: dgThu, dvt: '', sl: 1, gia: tong, tien: tong, ts: 0, thue: 0, ly: lyThu, dt: kh.ten, km: '', cv: '' }],
    })

    if (!xdlCu) {
      // Giới hạn bản mẫu: tính NVL của Xuất kho bán hàng theo công thức trên Accounting; phần mềm thật lấy NVL theo phiếu IVT
      taoXdlBanTay(id, ai, p.ngay, [{ id: idThu }])
    }
    return
  }

  if (p.loai === 'tt') {
    const tt = THONG_TIN_TT[p.ma], pm = phieuMuaCua(tt.mua)
    if (!pm) return
    const loai = tt.nganHang ? 'unc' : 'chi'
    const tenLoai = loai === 'unc' ? 'Chi ngân hàng' : 'Chi tiền mặt'
    const prefix = loai === 'unc' ? 'BN' : 'PC'
    const so = String(phieuPhien(MAN_THU_CHI, id)?.so ?? soKeTiep(MAN_THU_CHI, `${prefix}${y.slice(2)}${m}-`))
    const tien = tt.tien ?? (Number(pm.tong) || 0)
    const dgChi = `Thanh toán công nợ cho ${pm.so} (${p.ma})`
    const quy = tt.nganHang ? quyNganHang() : quyTienMat(ch.ten)

    nap(MAN_THU_CHI, {
      id, so, cn: ch.ten, nguon: 'IVT', tt: 'ghi', loai, tenLoai, ngay: p.ngay, thang: Number(m),
      doiTuong: String(pm.doiTuong ?? ''), maDt: String(pm.maDt ?? ''), dienGiai: dgChi, tien, thue: 0, tong: tien,
      _quy: quy, _lyDo: LY_CHI_NO, _ghiChu: dgChi, _thamChieu: String(pm.so), _thamChieuDi: `/app/${MAN_MUA}/${pm.id}`,
      _dong: [{ ma: '', ten: dgChi, dvt: '', sl: 1, gia: tien, tien, ts: 0, thue: 0, ly: LY_CHI_NO, dt: pm.doiTuong, km: '', cv: '' }],
    })
    const khac = ((pm._dsTt as PhieuTt[] | undefined) ?? []).filter(c => c.id !== id)
    suaPhieu(MAN_MUA, String(pm.id), { _dsTt: [...khac, { id, so, loai, tien }] })
  }
}

export const NHOM_TIEN: NhomIvt = {
  ds: DS_TIEN,
  man: { nm: MAN_MUA, tra: MAN_TRA, ban: MAN_BAN, tt: MAN_THU_CHI },
  vaoSo,
  lyDoCho,
}
