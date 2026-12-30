// Phiếu kho IVT về Accounting gói Plus, Pro (T1211): nhập, xuất, điều chuyển, sơ chế, sản xuất, kiểm kê
import type { Row } from '../types'
import { CUA_HANG, NCC, NHAN_VIEN, NVL } from '../../data/mock'
import { rng } from '../../ui/format'
import { tongDong, type Dong } from '../../ui/generic/gen'
import { ghiNhatKy, laDaXoa, napPhieu, phieuPhien, soKeTiep, suaPhieu } from '../../ui/generic/daXoa'
import { DCN, dongDcn, dongNhapDc } from './dieu-chuyen'
import { MAN_DC, MAN_KK, phieuDieuChinh, type LoaiDc } from './dieu-chinh'
import { SX, dongNhapTuXuat, dongXuatSc, keoNvlCb, tienToSx, type DongSx, type LoaiSx } from './san-xuat'
import type { LoaiIvtKho, NhomIvt, PhieuIvtKho } from './ivt-kieu'

const MAN: Partial<Record<LoaiIvtKho, string>> = {
  nk: 'kho/5-1-1',
  xh: 'kho/5-1-2-3',
  xk: 'kho/5-1-2-4',
  xdc: DCN.xdc.man,
  ndc: DCN.ndc.man,
  xsc: SX.xsc.man,
  nsc: SX.nsc.man,
  xcb: SX.xcb.man,
  ncb: SX.ncb.man,
  kk: MAN_KK,
}

const TEN_LOAI: Partial<Record<LoaiIvtKho, string>> = {
  nk: 'Nhập khác',
  xh: 'Xuất huỷ',
  xk: 'Xuất khác',
  xdc: DCN.xdc.ten,
  ndc: DCN.ndc.ten,
  xsc: SX.xsc.ten,
  nsc: SX.nsc.ten,
  xcb: SX.xcb.ten,
  ncb: SX.ncb.ten,
  kk: 'Kiểm kê',
}

const TIEN_TO: Partial<Record<LoaiIvtKho, string>> = {
  nk: 'NK',
  xh: 'XH',
  xk: 'XK',
  xdc: DCN.xdc.prefix,
  ndc: DCN.ndc.prefix,
  kk: 'KK',
}

const NGAY_MAU = ['04/10/2026', '05/10/2026', '06/10/2026']
const nhieu = (loai: LoaiIvtKho, prefix: string, lechCh = 0): PhieuIvtKho[] =>
  NGAY_MAU.map((ngay, i) => {
    const c = CUA_HANG[(i + lechCh) % CUA_HANG.length]
    return { ma: `${prefix}-040${i + 1}`, loai, ngay, cn: c.id, kho: c.kho[0] }
  })

// NDC nhận từ XDC ở cửa hàng khác (q1 -> q5 -> td -> q1); sơ chế, sản xuất diễn ra tại cùng cửa hàng
const DS_KHO: PhieuIvtKho[] = [
  ...nhieu('ndc', 'NDC', 1),
  ...nhieu('ncb', 'NCB'),
  ...nhieu('nsc', 'NSC'),
  ...nhieu('nk', 'NK'),
  ...nhieu('xdc', 'XDC'),
  ...nhieu('xcb', 'XCB'),
  ...nhieu('xsc', 'XSC'),
  ...nhieu('xh', 'XH'),
  ...nhieu('xk', 'XK'),
  ...nhieu('kk', 'KK'),
]

/** Dòng kiểm kê: chỉ số NVL, tồn hệ thống, tồn thực tế */
const DONG_KK: Record<string, [number, number, number][]> = {
  'KK-0401': [[0, 18, 16], [1, 25, 24], [2, 40, 40]],   // thiếu
  'KK-0402': [[3, 12, 11], [5, 8, 9], [7, 15, 15]],     // vừa thiếu vừa thừa
  'KK-0403': [[0, 10, 10], [2, 32, 32], [4, 45, 45]],   // khớp
}

const CAP_DOI: Partial<Record<LoaiIvtKho, { doi: LoaiIvtKho; nhap: boolean; tu: string; sang: string }>> = {
  xdc: { doi: 'ndc', nhap: false, tu: 'XDC-', sang: 'NDC-' },
  ndc: { doi: 'xdc', nhap: true, tu: 'NDC-', sang: 'XDC-' },
  xsc: { doi: 'nsc', nhap: false, tu: 'XSC-', sang: 'NSC-' },
  nsc: { doi: 'xsc', nhap: true, tu: 'NSC-', sang: 'XSC-' },
  xcb: { doi: 'ncb', nhap: false, tu: 'XCB-', sang: 'NCB-' },
  ncb: { doi: 'xcb', nhap: true, tu: 'NCB-', sang: 'XCB-' },
}

const phieuHienCo = (man: string, id: string) => (laDaXoa(man, id) ? undefined : phieuPhien(man, id))

function dongNvl(p: PhieuIvtKho): Dong[] {
  const r = rng(`${p.ma}-dong`), dau = Math.floor(r() * NVL.length)
  return [0, 1, 2].slice(0, 1 + Math.floor(r() * 3)).map(i => {
    const h = NVL[(dau + i * 3) % NVL.length], sl = 3 + Math.floor(r() * 12)
    return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl, gia: h.gia, tien: sl * h.gia, ts: 0, thue: 0, kho: p.kho }
  })
}

function dongXuatTheoMau(p: PhieuIvtKho): Dong[] | DongSx[] {
  if (p.loai === 'xdc') return dongNvl(p).map(d => dongDcn(d.ma, d.sl))
  if (p.loai === 'xsc') {
    if (p.ma.endsWith('0401')) return [dongXuatSc('NVL013', 20, NCC[0].ten), dongXuatSc('NVL016', 10, NCC[0].ten)]
    if (p.ma.endsWith('0402')) return [dongXuatSc('NVL016', 12, NCC[0].ten)]
    return [dongXuatSc('NVL019', 25, NCC[0].ten)]
  }
  if (p.ma.endsWith('0401')) return keoNvlCb('BTP01', 120)
  if (p.ma.endsWith('0402')) return keoNvlCb('BTP02', 80)
  return keoNvlCb('BTP03', 30)
}

function tienToCua(loai: LoaiIvtKho, ngay: string) {
  if (loai === 'xsc' || loai === 'nsc' || loai === 'xcb' || loai === 'ncb') return tienToSx(loai)
  const [, m, y] = ngay.split('/')
  return `${TIEN_TO[loai]}${y.slice(2)}${m}-`
}

function vaoSo(p: PhieuIvtKho, ai: string) {
  const man = MAN[p.loai]
  if (!man) return
  const id = `ivt-${p.ma}`, [, m] = p.ngay.split('/')
  const so = String(phieuPhien(man, id)?.so ?? soKeTiep(man, tienToCua(p.loai, p.ngay)))
  const ch = CUA_HANG.find(c => c.id === p.cn)!
  const dg = `${TEN_LOAI[p.loai]} IVT ${p.ma}`
  const chung: Row = { id, so, ngay: p.ngay, thang: Number(m), cn: ch.ten, dienGiai: dg, _ghiChu: dg, nguon: 'IVT', tt: 'ghi' }
  const nap = (r: Row, manNap = man) => {
    napPhieu(manNap, r, ai)
    ghiNhatKy(manNap, String(r.id), String(r.so), ai, `Đồng bộ từ IVT, phiếu ${p.ma}`)
  }

  if (p.loai === 'nk' || p.loai === 'xh' || p.loai === 'xk') {
    const dong = dongNvl(p)
    const nv = p.loai === 'xk' ? NHAN_VIEN[Math.floor(rng(p.ma)() * NHAN_VIEN.length)] : undefined
    nap({ ...chung, ...tongDong(dong), doiTuong: nv?.ten ?? '', maDt: nv?.ma ?? '', _dong: dong, _kho: p.kho })
    return
  }

  if (p.loai === 'kk') {
    const dong: Dong[] = DONG_KK[p.ma].map(([i, tonHt, tonTt]) => {
      const h = NVL[i]
      return { ma: h.ma, ten: h.ten, dvt: h.dvt, sl: tonTt, gia: h.gia, tien: tonTt * h.gia, ts: 0, thue: 0, tonHt, tonTt, ghiChu: '' }
    })
    const dc = (['xdc', 'ndc'] as LoaiDc[]).flatMap(l => phieuDieuChinh({ id, so, ngay: p.ngay, cn: ch.ten, kho: p.kho }, dong, l, `${id}-${l}`) ?? [])
    dc.forEach(x => nap(x, MAN_DC))
    nap({ ...chung, ...tongDong(dong), doiTuong: '', maDt: '', _dong: dong, _kho: p.kho, _dsDc: dc.map(x => ({ id: x.id, so: x.so, loai: x.loai })) })
    return
  }

  const cap = CAP_DOI[p.loai]!
  const manDoi = MAN[cap.doi]!, maDoi = p.ma.replace(cap.tu, cap.sang), idDoi = `ivt-${maDoi}`
  const doi = phieuHienCo(manDoi, idDoi)
  const pDoi = DS_KHO.find(x => x.ma === maDoi)!, chDoi = CUA_HANG.find(c => c.id === pDoi.cn)!
  const laDc = p.loai === 'xdc' || p.loai === 'ndc'

  if (!cap.nhap) {
    const dong = dongXuatTheoMau(p)
    const lienKet = doi ? { ttSx: 'da', _phieuNhap: { id: idDoi, so: String(doi.so) } } : { ttSx: 'cho', _phieuNhap: undefined }
    const rieng = laDc ? { doiTuong: chDoi.ten, _cnNhan: chDoi.ten, _khoNhan: pDoi.kho } : { doiTuong: '' }
    nap({ ...chung, ...tongDong(dong), ...rieng, ...lienKet, _dong: dong, _kho: p.kho })
    // Nếu phiếu nhập đã về trước đó thì nối tham chiếu ngược về phiếu xuất này
    if (doi) suaPhieu(manDoi, idDoi, { _thamChieu: so, _thamChieuId: id, _thamChieuDi: `/app/${man}/${id}` })
    return
  }

  const pxMau: Row = doi ?? { _dong: dongXuatTheoMau(pDoi) }
  const dong = laDc ? dongNhapDc(pxMau) : dongNhapTuXuat(p.loai as LoaiSx, pxMau)
  const thamChieu = doi
    ? { _thamChieu: String(doi.so), _thamChieuId: idDoi, _thamChieuDi: `/app/${manDoi}/${idDoi}` }
    : { _thamChieu: undefined, _thamChieuId: undefined, _thamChieuDi: undefined }
  const rieng = laDc ? { doiTuong: chDoi.ten, _cnXuat: chDoi.ten, _khoXuat: pDoi.kho } : { doiTuong: '' }
  nap({ ...chung, ...tongDong(dong), ...rieng, ...thamChieu, ttSx: 'da', _dong: dong, _kho: p.kho })
  if (doi) suaPhieu(manDoi, idDoi, { ttSx: 'da', _phieuNhap: { id, so } })
}

export const NHOM_KHO: NhomIvt = {
  ds: DS_KHO,
  man: MAN,
  vaoSo,
}
