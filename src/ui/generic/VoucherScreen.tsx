// Màn chứng từ chung: danh sách theo bố cục AMIS với cột đứng yên, bộ lọc kỳ nhanh, khung chi tiết bên dưới, thao tác hàng loạt.
import { phieuDaKhoa } from '../../app/khoa-so'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Col, ModuleDef, Row, ScreenDef, ScreenProps, VoucherCfg } from '../../modules/types'
import { duongDan, nhomDangMo, tenMan } from '../../app/registry'
import { cuaHangHienTai, donViHienTai, gtgtTyLe, loaiHinhDv, useSession } from '../../app/session'
import { coGiamThue, giamThueHang, giamThueHkd } from '../../modules/ban-hang/giam-thue'
import { dtDong } from '../../modules/ban-hang/BangHangBan'
import { kieuGhiSoDv } from '../../app/plan'
import { Icon } from '../Icon'
import { IconExcel, IconFigmaSearch, IconFigmaSliders } from '../IconFigma'
import { Note, PageHead } from '../Page'
import { ChonHaiCot, type MucHaiCot } from '../ChonHaiCot'
import { OChonMot, type MucChonMot } from '../OChonMot'
import { St, Table } from '../Table'
import { PhanTrang } from '../PhanTrang'
import { buildGroupedData } from '../virtual'
import { ChonKhoangNgay, docNgay, khoangThang, thangMacDinh, trongKhoang, type KhoangNgay } from '../ChonNgay'
import { NutDongBo, NutExcel, NutThemMoiSplit } from '../CongCuDs'
import { ThanhDongBo } from '../ThanhDongBo'
import { HopKetQuaDongBo, type KetQuaHop } from '../HopKetQuaDongBo'
import { fold, money, pad, rng } from '../format'
import { heSoZoom } from '../zoom'
import { dangLoc, dsGiaTri, khopLoc, type GiaTriLoc, type KieuLoc } from '../LocCot'
import {
  BoLoc, ChipTrangThai, NutHangLoat, NutTuyChinhCot, cotChon, dsChipTT, khopChipTT, useCauHinhLoc, useCotDs, useLocNhap, type OLocDef,
} from '../LocNangCao'
import { kkTheoDong, laKkTheoDong } from './kkTheoDong'
import { ctTtCon, dsDcCon, dsTraCon, dsTtCon, MAN_TRA_MUA, soDaTra, ttTienTheoTra, useDaXoa, xoaPhieu } from './daXoa'
import { MAN_DC, MAN_KK, TEN_DC } from '../../modules/kho/dieu-chinh'
import { DongBoThuChiFabi, NutDongBoThuChiFabi } from '../../modules/tien/DongBoThuChiFabi'
import { NutDongBoIvt } from '../../modules/mua-hang/DongBoIvt'

import { CUA_HANG, HANG, NHAN_VIEN, NVL } from '../../data/mock'
import { nhanThueDong } from '../../modules/danh-muc/thue-suat'
import { NGUON, QUY_TIEN, TT_CT, chungTu, dongCua, gioPhieu, loaiThuChiCua, nguoiTaoMau, quyCuaCq, tomTatTenHang, ttNghiepVu, type Dong } from './gen'
import { boO, nhomCua, theoLoai, TT_HD, TT_TIEN } from './nhom'
import { BangKiemKe } from './BangKiemKe'
import { BangSua } from './BangSua'
import { MAN_MNB, mnbCuaBnb } from '../../modules/ban-hang/noi-bo'
import { ChungTuForm, HachToan, LichSu, VoucherDetail, lyDoKhongXoaTheCuaPhieu, lyMacDinh, xoaTheCuaPhieu } from './ChungTuForm'
import { DanhSachButToan } from './DanhSachButToan'
import { HopInChungTu, type PhieuIn } from '../bao-cao/InChungTu'

/** Ngày tạo, người tạo (T132): phiếu lưu trong phiên có sẵn; phiếu mẫu đồng bộ từ phần mềm khác do Hệ thống tạo lúc đồng bộ,
 *  phiếu mẫu nhập tay do một nhân viên tạo, vài phút sau giờ chứng từ */
function taoCua(r: Row): { ngayTao: string; nguoiTao: string } {
  if (r._ngayTao || r._nguoiTao) return { ngayTao: String(r._ngayTao ?? ''), nguoiTao: String(r._nguoiTao ?? '') }
  const [ngay, gio = String(r.gio ?? '08:00')] = String(r.ngay ?? '').split(' ')
  const x = rng(`tao-${r.so}`)
  if (r.nguon && r.nguon !== 'tay' && r.nguon !== 'excel') return { ngayTao: `${ngay} ${gio}`, nguoiTao: 'Hệ thống' }
  const [h, m] = gio.split(':').map(Number)
  const phut = Math.min(23 * 60 + 59, (h || 8) * 60 + (m || 0) + 3 + Math.floor(x() * 40))
  return { ngayTao: `${ngay} ${pad(Math.floor(phut / 60))}:${pad(phut % 60)}`, nguoiTao: nguoiTaoMau(r.so, x) }
}

/** Phiếu tham chiếu của chứng từ (T127): phiếu thu, chi sinh từ phiếu mua, bán (trả ngay, thanh toán sau); phiếu điều chỉnh sinh từ kiểm kê;
 *  phiếu gốc của phiếu được sinh ra. Có đường dẫn thì bấm mở được */
function thamChieuCua(r: Row, standard = false): { so: string; hien?: string; to?: string }[] {
  const ct = ctTtCon(r)
  const maPos = standard && r._maHdPos ? String(r._maHdPos) : ''
  return [
    ...(ct ? [{ so: ct.so, to: `/app/tien/2-1-1/${ct.id}` }] : []),
    ...dsTtCon(r).map(c => ({ so: c.so, to: `/app/tien/2-1-1/${c.id}` })),
    ...dsDcCon(r).map(c => ({ so: c.so, to: `/app/${MAN_DC}/${c.id}` })),
    ...dsTraCon(r).map(c => ({ so: c.so, to: `/app/${MAN_TRA_MUA}/${c.id}` })),   // phiếu trả lại hàng mua của phiếu mua (T727)
    ...(r._thamChieu || maPos ? [{ so: maPos || String(r._thamChieu), ...(maPos ? { hien: `#${maPos.slice(-5)}` } : {}), to: r._thamChieuDi ? String(r._thamChieuDi) : undefined }] : []),
    ...((r._thamChieuThem as { so: string; to?: string }[] | undefined) ?? []),   // tham chiếu thêm: phiếu thu ↔ xuất kho định lượng của chứng từ bán hàng
  ]
}

/** Ô cột Tham chiếu một dòng: 1 mã mở tab mới; từ 2 mã bấm mở popup chọn mã (T270) */
function OThamChieu({ ds }: { ds: { so: string; hien?: string; to?: string }[] }) {
  const [mo, setMo] = useState(false)
  const [toaDo, setToaDo] = useState<{ top: number; left: number } | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mo) return
    const down = (e: MouseEvent) => {
      const t = e.target as Node
      if (popRef.current?.contains(t) || btnRef.current?.contains(t)) return
      setMo(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setMo(false)
        btnRef.current?.focus()
      }
    }
    const cuon = () => setMo(false)
    document.addEventListener('mousedown', down, true)
    document.addEventListener('keydown', key, true)
    window.addEventListener('scroll', cuon, true)
    return () => {
      document.removeEventListener('mousedown', down, true)
      document.removeEventListener('keydown', key, true)
      window.removeEventListener('scroll', cuon, true)
    }
  }, [mo])

  useLayoutEffect(() => {
    if (!mo || !btnRef.current || !popRef.current) return
    const a = btnRef.current.getBoundingClientRect()
    const p = popRef.current
    const z = heSoZoom()
    const aLeft = a.left / z, aBottom = a.bottom / z, aTop = a.top / z
    const winW = window.innerWidth / z, winH = window.innerHeight / z
    const w = p.offsetWidth, h = p.offsetHeight
    const duoi = winH - aBottom
    const len = duoi < h + 10 && aTop > duoi
    const left = Math.max(8, Math.min(aLeft, winW - w - 8))
    const top = len ? Math.max(8, aTop - h - 4) : aBottom + 4
    setToaDo({ top: Math.round(top), left: Math.round(left) })
  }, [mo])

  if (!ds.length) return null

  if (ds.length === 1) {
    const x = ds[0]
    return (
      <span className="ds-tc" title={x.so}>
        {x.to ? (
          <a
            className="ds-link-so"
            href={`#${x.to}`}
            target="_blank"
            rel="noopener"
            onClick={e => e.stopPropagation()}
          >
            {x.hien ?? x.so}
          </a>
        ) : (
          <span className="code">{x.hien ?? x.so}</span>
        )}
      </span>
    )
  }

  const chuoi = ds.map(x => x.hien ?? x.so).join(', ')
  const chuoiDu = ds.map(x => x.so).join(', ')

  const moPopup = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (mo) {
      setMo(false)
      return
    }
    const a = btnRef.current?.getBoundingClientRect()
    if (a) {
      const z = heSoZoom()
      const aLeft = a.left / z, aBottom = a.bottom / z, winW = window.innerWidth / z
      const left = Math.max(8, Math.min(aLeft, winW - 180))
      setToaDo({ top: Math.round(aBottom + 4), left: Math.round(left) })
    }
    setMo(true)
  }

  return (
    <span className="ds-tc" title={chuoiDu}>
      <button
        ref={btnRef}
        type="button"
        className="ds-tc-btn"
        onClick={moPopup}
      >
        {chuoi}
      </button>
      {mo && toaDo && createPortal(
        <div
          ref={popRef}
          className="ds-tc-pop"
          style={{ top: `${toaDo.top}px`, left: `${toaDo.left}px` }}
          onClick={e => e.stopPropagation()}
        >
          <div className="ds-tc-pop-hdr">Phiếu tham chiếu</div>
          <div className="ds-tc-pop-body">
            {ds.map((x, i) => (
              x.to ? (
                <a
                  key={i}
                  className="ds-tc-item"
                  title={x.so}
                  href={`#${x.to}`}
                  target="_blank"
                  rel="noopener"
                  onClick={e => {
                    e.stopPropagation()
                    setMo(false)
                  }}
                >
                  {x.hien ?? x.so}
                </a>
              ) : (
                <div key={i} className="ds-tc-item ds-tc-item-plain" title={x.so}>
                  <span className="code">{x.hien ?? x.so}</span>
                </div>
              )
            ))}
          </div>
        </div>,
        document.body
      )}
    </span>
  )
}

const COT_CO_DINH = new Set(['chk', 'stt', 'ngay', 'so'])
/** Cột lọc bằng cách chọn trong danh sách giá trị */
const COT_CHON = new Set(['tenLoai', 'nguon', 'ttTien', 'ttHd', 'kho', 'lyDo'])

// Re-export để các màn khác (như ban-hang/ChungTuBanHang.tsx) tiếp tục sử dụng
export { ChungTuForm, VoucherDetail, HachToan, LichSu }

/** Giá trị các ô lọc ngoài và trong Bộ lọc nâng cao. Chuỗi rỗng là tất cả */
// Ô chọn nhiều (nguồn, loại, lý do, kho, hàng, nhóm hàng) giữ mảng, mảng rỗng là không lọc; đối tượng, trạng thái chọn 1 (T510)
export interface GtLoc { thoiGian: KhoangNgay; tim: string; doiTuong: string; nguon: string[]; loai: string[]; lyDo: string[]; quy: string[]; ttTien: string; ttHd: string; kho: string[]; hang: string[]; nhomHang: string[]; soHd: string; kyHieuHd: string; hangHoa: string }
export const locMacDinh = (): GtLoc => ({ thoiGian: thangMacDinh(), tim: '', doiTuong: '', nguon: [], loai: [], lyDo: [], quy: [], ttTien: '', ttHd: '', kho: [], hang: [], nhomHang: [], soHd: '', kyHieuHd: '', hangHoa: '' })

const MAC_DINH: VoucherCfg ={ prefix: 'CT', doiTuong: 'none', dienGiai: ['Chứng từ'], tien: [1_000_000, 20_000_000] }

/** Chứng từ bán hàng có thuế khi GTGT theo % doanh thu: hiện Giảm thuế GTGT thay Thuế suất, Tiền thuế (T450) */
export const giamGtgtCua = (mod: ModuleDef, cfg: VoucherCfg, s: Parameters<typeof gtgtTyLe>[0]) => nhomCua(mod.key, cfg) === 'ban' && cfg.thue !== 0 && gtgtTyLe(s)

/** Giảm thuế GTGT của phiếu cộng theo từng dòng chi tiết, cùng cách form chứng từ tính (T780, T885) */
export const giamThueTheoDong = (ds: Dong[], dongPos?: boolean) => ds.reduce((a, d) => a + giamThueHang(dongPos ? dtDong(d) : (d.tien || 0) - (d.ck || 0), d.ma), 0)

export function useDongChungTu(sc: ScreenDef, mod: ModuleDef): { cfg: VoucherCfg; rows: Row[] } {
  const cfg = sc.voucher ?? { ...MAC_DINH, dienGiai: [tenMan(sc)] }
  const { s } = useSession()
  // phieuThem đọc phiên (vd phiếu thu chi đồng bộ từ FABi theo công tắc, map PTTT, T264) nên tính lại khi các trường đó đổi
  const tatCa = useMemo(() => [...(cfg.phieuThem?.(s) ?? []), ...(cfg.rowsMau ? cfg.rowsMau() : cfg.loai ? gopLoai(cfg, sc.code ?? sc.slug) : chungTu(cfg, sc.code ?? sc.slug))], [sc, s.goi, s.donVi, s.dongBoThuChi, s.mapPttt, s.cheDo])   // eslint-disable-line react-hooks/exhaustive-deps   // rowsMau: phiếu mẫu riêng (T126); phieuThem: phiếu mẫu cố định (T168)
  const { ban, laDaXoa, phieuMoi, apSua } = useDaXoa(`${mod.key}/${sc.slug}`)
  // Chứng từ bán hàng khi GTGT theo % doanh thu (T450): không tiền thuế, tổng tiền = tiền hàng − Giảm thuế GTGT
  const giam = giamGtgtCua(mod, cfg, s)
  // Hàng bán trả lại (T885): số tổng lấy từ dòng chi tiết của chính phiếu để danh sách, form web, điện thoại cùng một số
  const theoDong = sc.code === '3.1.4'
  const dongCt = (r: Row) => (r._dong as Dong[] | undefined) ?? dongCua(cfg, `${sc.code ?? sc.slug}-${r.id}`)
  // Bản Pro: Kê khai mua vào, bán ra lấy từ chứng từ gốc, mỗi dòng hàng có thuế một dòng; phiếu kê khai sinh từ phiếu chi vẫn giữ
  const kkPro = s.goi === 'PR' && laKkTheoDong(mod.key, sc.code)
  const nguonRows = useMemo(() => kkPro ? [...phieuMoi, ...kkTheoDong(sc.code!, gtgtTyLe(s)).filter(r => !phieuMoi.some(p => p.id === r.id))] : [...phieuMoi, ...tatCa], [tatCa, ban, kkPro])   // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(() => nguonRows.filter(r => !laDaXoa(r.id)).map(apSua)
    .map(r => {
      if (!giam) return r
      if (!theoDong) return { ...r, thue: 0, giamThue: giamThueHkd(r.tien || 0), tong: (r.tien || 0) - giamThueHkd(r.tien || 0) }
      const ds = dongCt(r)
      const g = giamThueTheoDong(ds, cfg.dongPos)
      return { ...r, thue: 0, giamThue: g, tong: ds.reduce((a, d) => a + (cfg.dongPos ? dtDong(d) : (d.tien || 0) - (d.ck || 0)), 0) - g }
    }), [nguonRows, ban, giam])   // eslint-disable-line react-hooks/exhaustive-deps
  return { cfg, rows }
}

export function VoucherScreen({ sc, mod }: ScreenProps) {
  const { id } = useParams()
  const loc = useLocation()
  const { cfg, rows } = useDongChungTu(sc, mod)
  const { s } = useSession()

  if (id !== undefined) {
    const row = id === 'moi' ? undefined : rows.find(r => r.id === id)
    return <ChungTuForm key={loc.key + loc.search} sc={sc} mod={mod} cfg={cfg} row={row} rows={rows} hdDienTu={cfg.hdDienTu} />
  }

  // Lọc mở từ đường dẫn (?lyDo=, ?thang=) đọc lúc dựng danh sách: đổi hai tham số này khi đang ở danh sách thì dựng lại để lọc đúng (T483)
  const q = new URLSearchParams(loc.search)
  if (sc.code === '10.1.1' && s.goi === 'PR') return <DanhSachButToan sc={sc} mod={mod} />   // Pro: danh sách bút toán Nợ/Có của mọi chứng từ
  return <VoucherList key={`${q.get('lyDo') ?? ''}|${q.get('thang') ?? ''}`} sc={sc} mod={mod} cfg={cfg} rows={rows} />
}

/** Lý do thu, chi của phiếu: phiếu đã lưu lý do thì lấy, chưa thì đoán theo diễn giải như form; chuyển quỹ không có (T96).
 *  Danh sách Thu chi và Chi phí hoạt động trang chủ dùng chung để lọc theo lý do khớp nhau (T483) */
export function lyDoThuChi(cfg: VoucherCfg, r: Row): string {
  const loaiK = cfg.loai?.find(x => x.k === r.loai)?.k ?? cfg.loai?.[0]?.k
  const cfgDong = theoLoai(cfg, loaiK)
  const oLy = boO(nhomCua('tien', cfgDong, loaiK), cfgDong).a.find(o => o.k === 'ly')
  return !oLy ? '' : r._lyDo ? String(r._lyDo) : lyMacDinh(oLy.ds ?? [], String(r.dienGiai ?? ''))
}

/** Màn nhiều loại phiếu: mỗi loại lấy 9 phiếu gần nhất rồi xếp chung theo ngày */
export function gopLoai(cfg: VoucherCfg, seed: string): Row[] {
  const ngay = (r: Row) => String(r.ngay).split(' ')[0].split('/').reverse().join('')
  return cfg.loai!.flatMap(v => chungTu(theoLoai(cfg, v.k), `${seed}-${v.k}`).slice(0, 9)
    .map((r): Row => ({ ...r, id: `${v.k}-${r.id}`, loai: v.k, tenLoai: v.ten })))
    .sort((a, b) => ngay(b).localeCompare(ngay(a)) || String(b.so).localeCompare(String(a.so)))
    .map((r, i) => ({ ...r, tt: i < 3 ? 'nhap' : i === 5 ? 'loi' : 'ghi' }))
}

export function VoucherList({ sc, mod, cfg, rows: rowsGoc, extra, title }: ScreenProps & { cfg: VoucherCfg; rows: Row[]; extra?: React.ReactNode; title?: string }) {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const [thamSo] = useSearchParams()
  const locKhoiTao = useCallback(() => {
    const md = locMacDinh()
    const thangUrl = thamSo.get('thang')
    if (thangUrl) {
      const [namStr, thangStr] = thangUrl.split('-')
      const nam = Number(namStr)
      const th = Number(thangStr)
      if (nam && th >= 1 && th <= 12) {
        md.thoiGian = khoangThang(th, nam)
      }
    }
    const lyDoUrl = thamSo.get('lyDo')
    if (lyDoUrl) {
      md.lyDo = [lyDoUrl]
    }
    return md
  }, [thamSo])
  const loc0 = useLocNhap(locKhoiTao, `ds:${duongDan(mod, sc)}|${thamSo.get('thang') ?? ''}|${thamSo.get('lyDo') ?? ''}|${thamSo.get('nhom') ?? ''}`)   // nhớ kỳ, bộ lọc khi mở phiếu rồi đóng
  const [chipTT, setChipTT] = useState('all')
  // Điều chỉnh kho (T126): hai tab nhỏ Xuất điều chỉnh, Nhập điều chỉnh, mỗi tab một loại phiếu
  const [tabLoai, setTabLoai] = useState(() => cfg.loai?.find(l => l.k === thamSo.get('loai'))?.k ?? cfg.loai?.[0]?.k ?? '')   // ?loai= mở đúng tab con, vd từ sơ đồ (T128)
  // Thu chi (T386): tab Tiền mặt, Ngân hàng, Chuyển quỹ trên thanh tab phân hệ, cùng màn, nhóm loại phiếu theo ?nhom=
  const nhomChon = nhomDangMo(sc, thamSo)
  const tabCq = mod.key === 'tien' && nhomChon?.k === 'cq'   // tab Chuyển quỹ (T919, T925)
  const loaiNhom = nhomChon ? cfg.loai?.filter(l => nhomChon.loai.includes(l.k)) : cfg.loai
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [moHangLoat, setMoHangLoat] = useState(false)
  const [phieuIn, setPhieuIn] = useState<PhieuIn[] | null>(null)
  const [activeId, setActiveId] = useState<string>(rowsGoc[0]?.id ?? '')
  const [dangDongBo, setDangDongBo] = useState(false)
  const [ketQuaDongBo, setKetQuaDongBo] = useState<KetQuaHop | null>(null)
  useEffect(() => { setDangDongBo(false); setKetQuaDongBo(null) }, [sc])

  const ghi = kieuGhiSoDv(s, mod.key) !== 'khong'   // gói Standard, Plus hộ kinh doanh không ghi sổ (QD81)
  const cnChon = cuaHangHienTai(s)
  const nhom = nhomCua(mod.key, cfg)
  // Kê khai thuế mua vào (6.1.1), bán ra (6.1.2): thêm số hoá đơn, ký hiệu, ngày hoá đơn, tiền trước thuế, thuế suất (và Nhóm HHDV mua vào ở mua vào)
  const laKkThue = mod.key === 'thue' && (sc.code === '6.1.1' || sc.code === '6.1.2')
  const kkMua = sc.code === '6.1.1'
  const bo = boO(nhom, cfg)
  const path = duongDan(mod, sc)
  // Mua, bán (T92): thêm thông tin hoá đơn, hạn thanh toán, đã trả, còn nợ cho các cột mặc định ẩn.
  // T94: kho, mã hàng trên dòng để lọc; gói dưới Pro một kho ở đầu phiếu (cột Kho), gói Pro kho trên từng dòng
  const coKhoDs = bo.kho === 'dong'
  const khoDong = false   // Pro dùng chung kho đầu phiếu của Plus (T953)
  const laNk = ['5.1.1', '5.1.2-3', '5.1.2-4'].includes(sc.code ?? '')   // phiếu nhập khác (T737, T738), xuất huỷ (T741), xuất khác (T745): kho ở đầu phiếu, Ghi chú, không thuế
  const locKhoHang = Boolean(cfg.kiemKe || cfg.dieuChinh || laNk)   // có lọc Kho, Hàng hoá, Nhóm hàng hoá
  // Thu chi (T96): lý do thu, chi của phiếu; phiếu chưa lưu lý do thì đoán theo diễn giải như form, chuyển quỹ không có
  // Phiếu kiểm kê (T124): kho kiểm kê và số mặt hàng của phiếu
  // Kiểm kê, điều chỉnh kho (T387): mã hàng trên dòng để lọc Hàng hoá, Nhóm hàng hoá
  // Nhập khác (T738): kho nhập ở đầu phiếu (T737); phiếu mẫu chưa có thì lấy kho trên dòng, không có thì kho mặc định như form
  const rows0 = useMemo(() => cfg.dieuChinh || cfg.kiemKe || laNk ? rowsGoc.map((r): Row => {
    const dsDong = (r._dong as Dong[] | undefined) ?? dongCua(cfg, `${sc.code ?? sc.slug}-${r.id}`)
    const dsKhoCn = CUA_HANG.find(c => c.ten === r.cn)?.kho ?? []
    const khoPhieu = String(r._kho ?? (laNk ? dsDong.find(d => d.kho)?.kho ?? dsKhoCn[0] ?? '' : ''))
    return { ...r, kho: khoPhieu, _khoDs: khoPhieu ? [khoPhieu] : [], _maHang: dsDong.map(d => d.ma).filter(Boolean), ...(cfg.kiemKe ? { soMat: dsDong.length } : {}) }
  }) : cfg.ctk ? rowsGoc.map((r): Row => ({ ...r, lyDo: String(r._lyDo ?? '') })) : mod.key === 'tien' ? rowsGoc.map((r): Row => {
    const isCq = loaiThuChiCua(cfg, String(r.id ?? '')) === 'cq' || r.loai === 'cq'
    const cq = isCq ? quyCuaCq(r) : null
    // Quỹ tiền của phiếu để lọc: chuyển quỹ gồm cả Từ quỹ, Đến quỹ; phiếu mẫu chưa lưu quỹ thì suy theo loại phiếu như form
    const loaiTc = loaiThuChiCua(cfg, String(r.id ?? ''))
    const ch = CUA_HANG.find(c => c.ten === r.cn)
    const quyMd = loaiTc === 'thu' || loaiTc === 'chi' ? `Quỹ tiền mặt ${ch?.ngan ?? CUA_HANG[0].ngan}` : QUY_TIEN[CUA_HANG.length]
    return {
      ...r,
      _quyDs: cq ? [cq.tu, cq.den] : [String(r._quy || quyMd)],
      lyDo: lyDoThuChi(cfg, r),
      ...(cq ? { _tuQuyHien: cq.tu, _denQuyHien: cq.den } : {}),   // T919
    }
  }) : laKkThue ? rowsGoc.map((r): Row => {
    const nv = ttNghiepVu(r)
    const d0 = (r._dong as Dong[] | undefined)?.[0]
    const tien = Number(r.tien) || 0, thue = Number(r.thue) || 0
    return {
      ...r,
      soHd: String(r._soHd ?? nv.soHd), kyHieuHd: String(r._kyHieuHd ?? nv.kyHieuHd), ngayHd: String(r._ngayHd ?? r.ngay ?? ''),
      tsHien: d0?.ltn ? nhanThueDong(d0 as Dong & { ltn: string }) : tien > 0 ? `${Math.round(thue / tien * 100)}%` : '—',
      nhomHhdv: String(r._nhomHhdv ?? '1'),
    }
  }) : nhom !== 'mua' && nhom !== 'ban' ? rowsGoc : rowsGoc.map((r): Row => {
    const dsDong = (r._dong as Dong[] | undefined) ?? dongCua(theoLoai(cfg, r.loai), `${sc.code ?? sc.slug}-${r.id}`)
    const dsKhoCn = CUA_HANG.find(c => c.ten === r.cn)?.kho ?? []
    const khoDau = String(r._kho ?? dsKhoCn[0] ?? '')
    const khoMd = dsKhoCn.length === 1 ? dsKhoCn[0] : 'Kho tổng'
    const _khoDs = !coKhoDs ? [] : khoDong ? [...new Set(dsDong.map(d => d.kho || khoMd))] : [khoDau]
    const nv = ttNghiepVu(r)
    const coHd = r._nhanKemHd !== undefined ? Boolean(r._nhanKemHd) : nv.ttHd === 'da'
    const daTra = soDaTra(r)
    return {
      ...r,
      kyHieuHd: coHd ? String(r._kyHieuHd ?? nv.kyHieuHd) : '', soHd: coHd ? String(r._soHd ?? nv.soHd) : '', ngayHd: coHd ? String(r._ngayHd ?? nv.ngayHd) : '',
      hanTt: String(r._hanTt ?? nv.hanTt), daTra, conNo: Math.max(0, (Number(r.tong) || 0) - daTra),
      kho: coKhoDs && !khoDong ? khoDau : '', _khoDs, ...(cfg.khongKho ? { lyDo: String(r._lyDo ?? '') } : {}),   // Hoá đơn mua hàng có Lý do nghiệp vụ (T821) _maHang: dsDong.map(d => d.ma).filter(Boolean),
      tenHang: tomTatTenHang(dsDong.map(d => d.ten)), _tenHangDu: [...new Set(dsDong.map(d => d.ten).filter(Boolean))].join(', '),   // T286
    }
  }), [rowsGoc, nhom, cfg, sc, coKhoDs, khoDong, mod.key, laNk])
  // Cột Tham chiếu (T127): chữ để lọc, tìm theo cột
  // Nhập kho (T818): cột Người thực hiện lấy nhân viên thực hiện đã lưu trên phiếu, phiếu mẫu lấy người tạo như form
  const rows = useMemo(() => rows0.map((r): Row => ({ ...r, thamChieu: thamChieuCua(r, s.goi === 'S').map(x => x.so).join(', '), ...taoCua(r), ...(laNk && r._nhanVien ? { nguoiTao: String(r._nhanVien) } : {}) })), [rows0, laNk, s.goi])

  const [trang, setTrang] = useState(1)
  const [coTrang, setCoTrang] = useState(20)
  useEffect(() => { setTrang(1) }, [nhomChon?.k])   // đổi tab Tiền mặt, Ngân hàng, Chuyển quỹ thì về trang 1 (T386)

  // Lọc từng cột trên hàng lọc dưới tiêu đề bảng: phễu điều kiện theo kiểu cột, so theo chữ hiện trong ô
  const [locCot, setLocCot] = useState<Record<string, GiaTriLoc>>({})
  // Cột chữ lọc kiểu chọn có danh sách giá trị như iFaster (T466); cột có giá trị số lọc kiểu số
  const cotSo = useMemo(() => {
    const m = new Map<string, boolean>()
    return (k: string) => { if (!m.has(k)) m.set(k, typeof rows.find(r => r[k] !== undefined && r[k] !== '' && r[k] !== null)?.[k] === 'number'); return m.get(k)! }
  }, [rows])
  const kieuCot = (k: string): KieuLoc =>
    k === 'ngay' ? 'ngay' : COT_CHON.has(k) ? 'chon' : k === 'tong' || k === 'thue' || k === 'giamThue' || k === 'daTra' || k === 'conNo' || cotSo(k) ? 'so' : 'chon'
  const chuCot = (k: string, r: Row): string => {
    if (k === 'nguon') return (NGUON[r.nguon] ?? NGUON.tay)[1]
    if (k === 'tt') return ghi ? (TT_CT[r.tt]?.[1] ?? 'Chưa ghi') : 'Đã ghi sổ'
    if ((k === 'ttTien' || k === 'ttHd') && (nhom === 'mua' || nhom === 'ban')) {
      const nv = ttNghiepVu(r)
      return (k === 'ttTien' ? TT_TIEN : TT_HD)[nhom][k === 'ttTien' ? ttTienTheoTra(r) : nv.ttHd]?.[1] ?? ''
    }
    const v = r[k]
    return typeof v === 'number' ? `${money(v)} ${v}` : String(v ?? '')
  }

  // Giá trị để chọn cho các cột kiểu chọn, lấy từ chính các phiếu của màn, chỉ tính khi mở ô lọc (T466)
  const layLuaChon = (k: string) => dsGiaTri(rows, r => chuCot(k, r))

  // Ô lọc ngoài và trong Bộ lọc nâng cao: giá trị nháp, bấm Lọc mới áp dụng (T41)
  const { nhap, dat } = loc0
  const muaBan = nhom === 'mua' || nhom === 'ban'
  const dsDoiTuong = useMemo(() => [...new Set(rows.map(r => String(r.doiTuong ?? '')).filter(Boolean))].sort(), [rows])
  const dsNguon = useMemo(() => [...new Set(rows.map(r => String(r.nguon ?? 'tay')))], [rows])
  // Lọc kho, hàng hoá cho mua, bán (T94): lựa chọn lấy từ chính các phiếu của màn
  const dsKhoLoc = useMemo(() => [...new Set(rows.flatMap(r => (r._khoDs as string[] | undefined) ?? []))].sort(), [rows])
  const dsHangLoc = useMemo(() => {
    const ten = new Map([...HANG, ...NVL].map(h => [h.ma, h.ten]))
    return [...new Set(rows.flatMap(r => (r._maHang as string[] | undefined) ?? []))].sort().map((m): MucHaiCot => ({ v: m, t: ten.get(m) ?? m, ma: m }))
  }, [rows])
  // Nhóm hàng hoá theo danh mục hàng hoá, nguyên vật liệu, chỉ các nhóm có trên phiếu (T387)
  const nhomCuaMa = useMemo(() => new Map<string, string>([...HANG, ...NVL].map(h => [h.ma, h.nhom])), [])
  const dsNhomHangLoc = useMemo(() => [...new Set(dsHangLoc.map(h => nhomCuaMa.get(h.v)).filter((x): x is string => Boolean(x)))].sort(), [dsHangLoc, nhomCuaMa])
  const apLoc = () => { loc0.loc(); setTrang(1) }
  const chonO = (k: 'nguon' | 'loai' | 'lyDo' | 'quy' | 'kho' | 'hang' | 'nhomHang', ten: string, ds: MucHaiCot[]) => (
    <ChonHaiCot chip ds={ds} value={nhap[k]} onChange={v => dat(k, v)} nhan={ten} goiY={`Chọn ${ten.toLowerCase()}`} btnClass="ds-o-sel" />
  )
  const chonMot = (k: 'doiTuong' | 'ttTien' | 'ttHd', ten: string, ds: MucChonMot[]) => (
    <OChonMot ds={ds} value={nhap[k]} onChange={v => dat(k, v)} nhan={ten} goiY={`Chọn ${ten.toLowerCase()}`} />
  )
  // Lọc Lý do nghiệp vụ ở danh sách Thu, chi tiền (T283): lựa chọn lấy từ lý do của chính các phiếu; chuyển quỹ không có lý do
  const dsLyDo = useMemo(() => mod.key === 'tien' || cfg.khongKho || cfg.ctk ? [...new Set(rows.map(r => String(r.lyDo ?? '')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi')) : [], [rows, mod.key, cfg.khongKho])
  const coLyDo = dsLyDo.length > 0
  const oLoc: OLocDef[] = [
    { k: 'thoiGian', ten: 'Thời gian', o: <ChonKhoangNgay value={nhap.thoiGian} onChange={k => dat('thoiGian', k)} /> },
    {
      k: 'tim', ten: 'Tìm kiếm', o: <input className="ds-o-inp" value={nhap.tim} placeholder="Số, tên, diễn giải" title="Tìm theo số chứng từ, đối tượng, diễn giải" aria-label="Tìm kiếm"
        onChange={e => dat('tim', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') apLoc() }} />,
    },
    ...(cfg.doiTuong !== 'none' && dsDoiTuong.length ? [{ k: 'doiTuong', ten: cfg.nhan ?? 'Đối tượng', coGiaTri: Boolean(nhap.doiTuong), o: chonMot('doiTuong', cfg.nhan ?? 'Đối tượng', dsDoiTuong.map(v => ({ v, t: v }))) }] : []),
    // Kê khai thuế (Thuế GTGT): lọc theo số hoá đơn, ký hiệu, hàng hoá
    ...(laKkThue ? [
      { k: 'soHd', ten: 'Số hoá đơn', coGiaTri: Boolean(nhap.soHd ?? ''), o: <input className="ds-o-inp" value={nhap.soHd ?? ''} placeholder="Nhập số hoá đơn" aria-label="Số hoá đơn" onChange={e => dat('soHd', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') apLoc() }} /> },
      { k: 'kyHieuHd', ten: 'Ký hiệu HĐ', coGiaTri: Boolean(nhap.kyHieuHd ?? ''), o: <input className="ds-o-inp" value={nhap.kyHieuHd ?? ''} placeholder="Nhập ký hiệu hoá đơn" aria-label="Ký hiệu hoá đơn" onChange={e => dat('kyHieuHd', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') apLoc() }} /> },
      { k: 'hangHoa', ten: 'Hàng hoá', coGiaTri: Boolean(nhap.hangHoa ?? ''), o: <input className="ds-o-inp" value={nhap.hangHoa ?? ''} placeholder="Tên hoặc mã hàng hoá" aria-label="Hàng hoá" onChange={e => dat('hangHoa', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') apLoc() }} /> },
    ] : []),
    { k: 'nguon', ten: 'Nguồn', coGiaTri: nhap.nguon.length > 0, o: chonO('nguon', 'Nguồn', dsNguon.map(v => ({ v, t: (NGUON[v] ?? NGUON.tay)[1] }))) },
    // Kiểm kê, điều chỉnh kho, nhập khác lọc theo kho của phiếu (T130, T738)
    ...(locKhoHang && dsKhoLoc.length ? [{ k: 'kho', ten: 'Kho', coGiaTri: nhap.kho.length > 0, o: chonO('kho', 'Kho', dsKhoLoc.map(v => ({ v }))) }] : []),
    // Kiểm kê, điều chỉnh kho, nhập khác lọc theo hàng hoá, nhóm hàng hoá trên dòng phiếu (T387, T738)
    ...(locKhoHang && dsHangLoc.length ? [{ k: 'hang', ten: 'Hàng hoá', coGiaTri: nhap.hang.length > 0, o: chonO('hang', 'Hàng hoá', dsHangLoc) }] : []),
    ...(locKhoHang && dsNhomHangLoc.length ? [{ k: 'nhomHang', ten: 'Nhóm hàng hoá', coGiaTri: nhap.nhomHang.length > 0, o: chonO('nhomHang', 'Nhóm hàng hoá', dsNhomHangLoc.map(v => ({ v }))) }] : []),
    ...(coLyDo ? [{ k: 'lyDo', ten: 'Lý do nghiệp vụ', coGiaTri: nhap.lyDo.length > 0, o: chonO('lyDo', 'Lý do nghiệp vụ', dsLyDo.map(v => ({ v }))) }] : []),
    // Thu, chi tiền, chuyển quỹ lọc theo Quỹ tiền của phiếu
    ...(mod.key === 'tien' ? [{ k: 'quy', ten: 'Quỹ tiền', coGiaTri: nhap.quy.length > 0, o: chonO('quy', 'Quỹ tiền', QUY_TIEN.map(v => ({ v }))) }] : []),
    ...(cfg.loai && !cfg.dieuChinh ? [{ k: 'loai', ten: 'Loại phiếu', coGiaTri: nhap.loai.length > 0, o: chonO('loai', 'Loại phiếu', (loaiNhom ?? cfg.loai).map(v => ({ v: v.k, t: v.ten }))) }] : []),
    ...(muaBan ? [
      { k: 'ttTien', ten: nhom === 'mua' ? 'TT thanh toán' : 'TT thu tiền', coGiaTri: Boolean(nhap.ttTien), o: chonMot('ttTien', 'Trạng thái thanh toán', Object.entries(TT_TIEN[nhom as 'mua' | 'ban']).map(([v, x]) => ({ v, t: x[1] }))) },
      // danh sách mua bỏ trạng thái nhận hoá đơn, bán giữ xuất hoá đơn (T162)
      ...(nhom === 'ban' ? [{ k: 'ttHd', ten: 'Xuất hoá đơn', coGiaTri: Boolean(nhap.ttHd), o: chonMot('ttHd', 'Trạng thái hoá đơn', Object.entries(TT_HD.ban).map(([v, x]) => ({ v, t: x[1] }))) }] : []),
      ...(dsKhoLoc.length ? [{ k: 'kho', ten: 'Kho', coGiaTri: nhap.kho.length > 0, o: chonO('kho', 'Kho', dsKhoLoc.map(v => ({ v }))) }] : []),
      ...(dsHangLoc.length ? [{ k: 'hang', ten: 'Hàng hoá', coGiaTri: nhap.hang.length > 0, o: chonO('hang', 'Hàng hoá', dsHangLoc) }] : []),
    ] : []),
  ]
  const [cauHinhLoc, datCauHinhLoc] = useCauHinhLoc(path, oLoc.map(o => o.k), ['thoiGian', 'tim'])   // T504: mặc định chỉ Thời gian, Tìm kiếm ra ngoài như thanh Figma

  // Lọc theo các ô đã áp dụng, cửa hàng trên thanh trên, hàng lọc từng cột; chip trạng thái lọc sau cùng để đếm số trên chip
  const ap = loc0.ap
  const truocLoai = rows.filter(r => {
    if (!trongKhoang(docNgay(String(r.ngay).split(' ')[0]), ap.thoiGian)) return false
    if (cnChon && r.cn !== cnChon.ten) return false
    if (ap.tim.trim() && !fold(`${r.so} ${r.doiTuong ?? ''} ${r.dienGiai ?? ''} ${r._tenHangDu ?? ''}`).includes(fold(ap.tim.trim()))) return false
    if (ap.doiTuong && r.doiTuong !== ap.doiTuong) return false
    if ((ap.soHd ?? '').trim() && !fold(String(r.soHd ?? '')).includes(fold((ap.soHd ?? '').trim()))) return false
    if ((ap.kyHieuHd ?? '').trim() && !fold(String(r.kyHieuHd ?? '')).includes(fold((ap.kyHieuHd ?? '').trim()))) return false
    if ((ap.hangHoa ?? '').trim() && !fold(`${r.dienGiai ?? ''} ${r.tenHang ?? ''} ${((r._dong as Dong[] | undefined) ?? []).map(d => `${d.ma} ${d.ten}`).join(' ')}`).includes(fold((ap.hangHoa ?? '').trim()))) return false
    if (ap.nguon.length && !ap.nguon.includes(String(r.nguon ?? 'tay'))) return false
    // loại đã lọc không thuộc tab đang mở thì bỏ qua (T386)
    const loaiLoc = nhomChon ? ap.loai.filter(l => nhomChon.loai.includes(l)) : ap.loai
    if (loaiLoc.length && !loaiLoc.includes(String(r.loai))) return false
    if (ap.lyDo.length && !ap.lyDo.includes(String(r.lyDo ?? ''))) return false
    if (ap.quy.length && !((r._quyDs as string[] | undefined) ?? []).some(q => ap.quy.includes(q))) return false
    if (muaBan && (ap.ttTien || ap.ttHd)) {
      const nv = ttNghiepVu(r)
      if (ap.ttTien && ttTienTheoTra(r) !== ap.ttTien) return false
      if (ap.ttHd && nv.ttHd !== ap.ttHd) return false
    }
    if (ap.kho.length && !((r._khoDs as string[] | undefined) ?? []).some(k => ap.kho.includes(k))) return false
    if (ap.hang.length && !((r._maHang as string[] | undefined) ?? []).some(m => ap.hang.includes(m))) return false
    if (ap.nhomHang.length && !((r._maHang as string[] | undefined) ?? []).some(m => ap.nhomHang.includes(nhomCuaMa.get(m) ?? ''))) return false   // T387
    for (const [k, g] of Object.entries(locCot)) {
      if (dangLoc(g) && !khopLoc(kieuCot(k), g, chuCot(k, r), typeof r[k] === 'number' ? r[k] : undefined, k === 'ngay' ? docNgay(String(r.ngay).split(' ')[0]) : undefined)) return false
    }
    return true
  })
  // Điều chỉnh kho: tab con lọc theo loại sau các bộ lọc khác, số trên tab đếm theo danh sách đang lọc (T126)
  const truocTT = cfg.dieuChinh ? truocLoai.filter(r => r.loai === tabLoai) : nhomChon ? truocLoai.filter(r => nhomChon.loai.includes(r.loai)) : truocLoai
  const chips = dsChipTT(truocTT, ghi)
  const list = truocTT.filter(r => khopChipTT(chipTT, r.tt, ghi))
  const selectedRows = useMemo(() => list.filter(r => selectedIds.has(r.id)), [list, selectedIds])

  const tong = list.reduce((a, r) => a + r.tong, 0)
  // Cột số được cộng ở dòng tổng; mua, bán thêm Đã trả, Còn phải trả (T93)
  const cotCong = cfg.kiemKe ? ['soMat'] : laKkThue ? ['tien', 'thue', 'tong'] : cfg.dieuChinh && s.goi === 'S' ? [] : nhom === 'mua' || nhom === 'ban' ? ['tong', 'thue', 'giamThue', 'daTra', 'conNo'] : ['tong', 'thue']
  const congCot = (ds: Row[]) => Object.fromEntries(cotCong.map(k => [k, ds.reduce((a, r) => a + (Number(r[k]) || 0), 0)]))
  // Phiếu đem in: màn nhiều loại phiếu thì lấy loại và cấu hình theo loại của dòng
  const phieuCua = (r: Row): PhieuIn => ({ sc, row: r, cfg: theoLoai(cfg, r.loai), loai: cfg.loai?.find(x => x.k === r.loai) })

  // Phân trang
  const soTrang = Math.max(1, Math.ceil(list.length / coTrang))
  const trangHienTai = Math.min(trang, soTrang)
  const pagedRows = useMemo(() => {
    const batDau = (trangHienTai - 1) * coTrang
    return list.slice(batDau, batDau + coTrang).map((r, i): Row => ({ ...r, stt: batDau + i + 1 }))
  }, [list, trangHienTai, coTrang])



  // Định nghĩa các cột (Cột Ngày, Số chứng từ đứng yên bên trái; Cột Chức năng đứng yên bên phải)
  const cols: Col[] = [
    cotChon(list, selectedIds, setSelectedIds, () => setMoHangLoat(true)),
    { k: 'stt', t: '#', w: 44, c: true, dinh: 'trai' },   // cột số thứ tự gọn, tiêu đề "#" (T505)
    {
      k: 'ngay',
      t: 'Ngày',
      w: 136,
      dinh: 'trai',
      r: (r: Row) => {
        const dStr = String(r.ngay ?? '')
        const ngayPart = dStr.split(' ')[0]
        // Chứng từ chỉ hiện ngày, không hiện giờ phút; riêng phiếu kiểm kê hiện cả giờ phút (T823)
        if (!cfg.kiemKe) return <span className="ds-time">{ngayPart}</span>
        const gioPart = r.gio ?? (r.so ? gioPhieu(String(r.so)) : '08:00')
        const full = dStr.includes(':') ? dStr : `${ngayPart} ${gioPart}`
        return <span className="ds-time" title={full}>{full}</span>
      },
    },
    {
      k: 'so',
      t: 'Số chứng từ',
      cls: 'code',
      w: 140,
      dinh: 'trai',
      r: (r: Row) => (
        <button
          type="button"
          className="ds-link-so"
          title={String(r.so ?? '')}
          onClick={e => {
            e.stopPropagation()
            nav((r._kkTheoDong || r._chiKeKhai) && r._thamChieuDi ? String(r._thamChieuDi) : `${path}/${r.id}`)   // Pro: dòng kê khai mở chứng từ gốc
          }}
        >
          {r.so}
        </button>
      ),
    },
    ...(cfg.loai && !cfg.dieuChinh ? [{ k: 'tenLoai', t: 'Loại', w: 130 } as Col] : []),   // điều chỉnh kho: loại đã là tab (T126)
    // Mua, bán (T286): Diễn giải là tên hàng trong phiếu, diễn giải đầu phiếu đổi tên Ghi chú
    ...(muaBan ? [{ k: 'tenHang', t: 'Diễn giải', w: 260, r: (r: Row) => <span title={String(r._tenHangDu ?? '')}>{r.tenHang}</span> } as Col] : []),
    { k: 'dienGiai', t: cfg.kiemKe || cfg.dieuChinh || muaBan || laNk ? 'Ghi chú' : 'Diễn giải' },   // phiếu kiểm kê, nhập khác ghi Ghi chú như đầu phiếu (T124, T740)
    ...(tabCq ? [
      { k: '_tuQuyHien', t: 'Từ quỹ', w: 190 } as Col,
      { k: '_denQuyHien', t: 'Đến quỹ', w: 190 } as Col,
    ] : []),   // T919: cột Từ quỹ, Đến quỹ cho tab Chuyển quỹ
    ...((mod.key === 'tien' && !tabCq) || cfg.khongKho || cfg.ctk ? [{ k: 'lyDo', t: 'Lý do', w: 170 } as Col] : []),   // tab Chuyển quỹ không có Lý do (T925)   // Hoá đơn mua hàng cũng có cột Lý do (T821)   // T96; tên cột ngắn Lý do (T168)
    ...(cfg.doiTuong !== 'none' && !laNk ? [{ k: 'doiTuong', t: cfg.nhan ?? 'Đối tượng' } as Col] : []),
    // Đang chọn một cửa hàng trên thanh trên thì cột cửa hàng thừa
    ...(cnChon ? [] : [{ k: 'cn', t: 'Cửa hàng', cls: 'dim', w: 130 } as Col]),
    // Mua hàng gói dưới Pro: kho nhập ở đầu phiếu (T94); gói Pro kho trên từng dòng nên không có cột
    ...(nhom === 'mua' && coKhoDs && !khoDong ? [{ k: 'kho', t: 'Kho', w: 150 } as Col] : []),
    // Trạng thái thanh toán & hoá đơn cho nhóm mua / bán
    ...(nhom === 'mua' || nhom === 'ban' ? [
      {
        k: 'ttTien',
        t: nhom === 'mua' ? 'TT thanh toán' : 'TT thu tiền',
        w: 135,
        r: (r: Row) => {
          // Trạng thái theo số đã trả, đã thu, kể cả phiếu thu, chi lập sau (T91)
          const [cls, nhan] = TT_TIEN[nhom as 'mua' | 'ban'][ttTienTheoTra(r)] ?? ['dim', '—']
          return <St k={cls}>{nhan}</St>
        },
      } as Col,
      // Danh sách mua bỏ cột nhận hoá đơn, bán giữ xuất hoá đơn (T162)
      ...(nhom === 'mua' ? [] : [{
        k: 'ttHd',
        t: 'Xuất hoá đơn',
        w: 130,
        r: (r: Row) => {
          const nv = ttNghiepVu(r)
          const [cls, nhan] = TT_HD[nhom as 'mua' | 'ban'][nv.ttHd] ?? ['dim', '—']
          return <St k={cls}>{nhan}</St>
        },
      } as Col]),
      // Cột mặc định ẩn, bật ở Tuỳ chỉnh cột (T92)
      { k: 'kyHieuHd', t: 'Ký hiệu HĐ', cls: 'code', w: 110, an: true } as Col,
      { k: 'soHd', t: 'Số hoá đơn', cls: 'code', w: 110, an: true } as Col,
      { k: 'ngayHd', t: 'Ngày hoá đơn', w: 115, an: true } as Col,
      ...(s.goi === 'PR' ? [{ k: 'hanTt', t: 'Hạn thanh toán', w: 125, an: true } as Col] : []),
      { k: 'daTra', t: nhom === 'mua' ? 'Đã trả' : 'Đã thu', num: true, w: 120, an: true } as Col,
      { k: 'conNo', t: nhom === 'mua' ? 'Còn phải trả' : 'Còn phải thu', num: true, w: 125, an: true } as Col,
    ] : []),
    // Phiếu kiểm kê không có tiền: thay Tiền thuế, Tổng tiền bằng Kho, Số mặt hàng (T124)
    ...(cfg.kiemKe ? [{ k: 'kho', t: 'Kho', w: 180 } as Col, { k: 'soMat', t: 'Số mặt hàng', num: true, w: 120 } as Col] : []),
    ...(cfg.dieuChinh ? [{ k: 'kho', t: 'Kho', w: 180 } as Col] : []),   // T126
    ...(laKkThue ? [
      { k: 'soHd', t: 'Số hoá đơn', cls: 'code', w: 110 } as Col,
      { k: 'kyHieuHd', t: 'Ký hiệu HĐ', cls: 'code', w: 110 } as Col,
      { k: 'ngayHd', t: 'Ngày hoá đơn', w: 115 } as Col,
      { k: 'tien', t: kkMua ? 'Tiền trước thuế' : 'Doanh thu trước thuế', num: true, w: 140 } as Col,
      { k: 'tsHien', t: 'Thuế suất', c: true, w: 90 } as Col,
    ] : []),
    ...(!cfg.kiemKe && !cfg.dieuChinh && !laNk && (cfg.thue !== undefined || cfg.dong === 'hang') && !(giamGtgtCua(mod, cfg, s) && !coGiamThue(s.goi)) ? [giamGtgtCua(mod, cfg, s) ? { k: 'giamThue', t: 'Giảm thuế GTGT', num: true, w: 130 } as Col : { k: 'thue', t: 'Tiền thuế', num: true, w: 120 } as Col] : []),
    ...(laKkThue && kkMua ? [{ k: 'nhomHhdv', t: 'Nhóm HHDV mua vào', c: true, w: 130 } as Col] : []),
    // Tham chiếu (T127, T270): các phiếu liên quan, một dòng, mở tab mới hoặc mở popup chọn mã; tab Chuyển quỹ không có (T925)
    ...(tabCq ? [] : [{
      k: 'thamChieu', t: 'Tham chiếu', w: 150,
      r: (r: Row) => <OThamChieu ds={thamChieuCua(r, s.goi === 'S')} />,
    } as Col]),
    // Ngày tạo, người tạo (T132)
    { k: 'ngayTao', t: 'Ngày tạo', w: 140 },
    { k: 'nguoiTao', t: sc.code === '5.1.1' ? 'Người thực hiện' : 'Người tạo', w: 150 },   // Nhập kho (T818)
    ...(tabCq ? [] : [{   // tab Chuyển quỹ không có Nguồn (T925)
      k: 'nguon',
      t: 'Nguồn',
      w: 90,
      r: (r: Row) => {
        const [c, t] = NGUON[r.nguon] ?? NGUON.tay
        return <span className={`src ${c}`}>{t}</span>
      },
    } as Col]),
    // Tổng tiền là cột cuối; không còn cột Chức năng, xem phiếu bằng đúp chuột hoặc khung chi tiết (T48)
    ...(cfg.kiemKe || (cfg.dieuChinh && s.goi === 'S') ? [] : [{ k: 'tong', t: 'Tổng tiền', num: true, w: 120, dinh: 'phai' } as Col]),   // điều chỉnh kho gói Standard không hiện giá trị (T131); cố định bên phải khi cuộn ngang (T239)
  ]

  // Thứ tự, ẩn hiện, độ rộng cột lưu theo màn (T41)
  const cot = useCotDs(path, cols, COT_CO_DINH)

  // Gom nhóm danh sách chứng từ theo cột (T50 học từ LedgerStudio)
  const [nhomCols, setNhomCols] = useState<string[]>([])
  const [expandMap, setExpandMap] = useState<Map<string, boolean>>(() => new Map())

  const dsCotGomNhom = useMemo(() => {
    const bo = new Set(['chk', 'stt', 'so', 'dienGiai', 'tenHang', 'thue', 'giamThue', 'tong', 'action'])
    return new Set(cot.colsDu.filter(c => !bo.has(c.k)).map(c => c.k))
  }, [cot.colsDu])

  const tenCotMap = useMemo(() => {
    return Object.fromEntries(cot.colsDu.map(c => [c.k, c.t || c.k]))
  }, [cot.colsDu])

  const activeRow = list.find(r => r.id === activeId) ?? list[0]

  const displayRows = useMemo(() => {
    if (nhomCols.length === 0) return pagedRows
    return buildGroupedData(list, nhomCols, cotCong, tenCotMap, expandMap)
  }, [list, pagedRows, nhomCols, tenCotMap, expandMap])

  const handleToggleGroup = (id: string) => {
    const cur = expandMap.has(id) ? expandMap.get(id) : true
    expandMap.set(id, !cur)
    setExpandMap(new Map(expandMap))
  }

  // Phím Enter trên dòng đang chọn mở form chứng từ (T74)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const tag = (e.target as HTMLElement)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        if (activeRow) {
          e.preventDefault()
          nav(`${path}/${activeRow.id}`)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeRow, path, nav])

  // Excel, Tuỳ chỉnh cột, Thao tác hàng loạt: ở hàng trạng thái; Kê khai thuế đặt lên hàng lọc (thay nút Thêm mới)
  const congCuNut = (
    <>
          {/* FABi chỉ đẩy phiếu thu, chi: tab Chuyển quỹ không có nút Đồng bộ lại (T899) */}
          {mod.key === 'tien' && nhomChon?.k !== 'cq' && <NutDongBoThuChiFabi />}
          {s.goi === 'S' && (sc.code === '4.1.1' || cfg.kiemKe) && <NutDongBoIvt man={cfg.kiemKe ? 'kk' : 'mua'} />}
          <NutExcel
            label={<IconExcel />}
            onNhap={() => toast('Nhập chứng từ từ file Excel')}
            onXuat={() => toast(`Đã xuất ${list.length} chứng từ ra Excel`)}
          />
          <NutTuyChinhCot
            icon={<IconFigmaSliders />}
            cols={cot.colsDu}
            an={cot.an}
            coDinh={COT_CO_DINH}
            macDinh={cot.macDinh}
            dongBang={cot.dongBang}
            gom={{ duoc: dsCotGomNhom, ds: nhomCols, dat: setNhomCols }}
            onLuu={cot.luu}
            onDoRongTuDong={cot.datDoRongTuDong}
          />
          <NutHangLoat
            selectedRows={selectedRows}
            ghi={ghi}
            daKhoa={r => phieuDaKhoa(mod.key, r, cfg.khongXuatKho)}
            onBoChon={() => setSelectedIds(new Set())}
            onXoa={ids => {
              const idsXoa = ids.filter(id => !rows.find(r => String(r.id) === id)?._kh)
              if (!idsXoa.length) return
              xoaPhieu(`${mod.key}/${sc.slug}`, idsXoa.map(id => ({ id, so: String(rows.find(r => String(r.id) === id)?.so ?? '') })), s.ten)
              xoaTheCuaPhieu(idsXoa.map(id => rows.find(r => String(r.id) === id)), s.ten)
              if (cfg.prefix === 'BNB') xoaPhieu(MAN_MNB, idsXoa.flatMap(id => { const p = rows.find(r => String(r.id) === id)?._phieuMua as { id: string; so: string } | undefined; return p ? [p] : [] }), s.ten)   // xoá phiếu bán nội bộ thì xoá luôn phiếu mua nội bộ đang Chờ nhập
              if (cfg.kiemKe) xoaPhieu(MAN_DC, idsXoa.flatMap(id => dsDcCon(rows.find(r => String(r.id) === id)).map(c => ({ id: c.id, so: c.so }))), s.ten)
            }}
            open={moHangLoat}
            onOpenChange={setMoHangLoat}
            onIn={() => setPhieuIn(selectedRows.map(phieuCua))}
            khongXoa={cfg.dieuChinh}
            khoaXoa={mod.key === 'tien' ? { la: r => Boolean(lyDoKhongXoaTheCuaPhieu(r)), ly: 'có thẻ chi phí thuộc kỳ đã khoá sổ' }
              : cfg.prefix === 'MNB' ? { la: () => true, ly: 'phiếu mua nội bộ do phiếu bán nội bộ sinh ra, không sửa, không xoá' }
                : cfg.prefix === 'BNB' ? { la: r => Boolean(r._phieuMua) && mnbCuaBnb(r)?.tt !== 'nhap', ly: 'phiếu mua nội bộ tương ứng đã nhập kho' }
                  : cfg.ctk ? { la: r => Boolean(r._kh), ly: 'khấu hao do Tính khấu hao sinh ra' } : undefined}
          />
    </>
  )

  return (
    <div className="page page-voucher">
      <h1 className="sr-only">{title ?? tenMan(sc)}</h1>

      {extra}

      <div className="voucher-split">
        <section className="card voucher-top">
          {/* Thanh công cụ theo Figma Thu chi (T496) */}
          <div className="ds-toolbar-figma">
            <BoLoc
              ds={oLoc}
              cauHinh={cauHinhLoc}
              datCauHinh={datCauHinhLoc}
              dangLoc={loc0.dangLoc}
              khacNhap={loc0.khacNhap}
              onLoc={apLoc}
              onXoaHet={loc0.xoaNhap}
              chiNutPheu
              ngoaiRieng={{
                tim: (
                  <div key="tim" className="ds-tim-figma">
                    <IconFigmaSearch size={16} />
                    <input
                      value={nhap.tim}
                      placeholder="Số, tên, diễn giải"
                      title="Tìm theo số chứng từ, đối tượng, diễn giải"
                      aria-label="Tìm kiếm"
                      onChange={e => dat('tim', e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') apLoc()
                      }}
                    />
                  </div>
                ),
              }}
            />

            <div className="ds-toolbar-phai">
              {/* Bán hàng: chỉ Bán hàng POS (màn riêng) có Đồng bộ lại; Hoá đơn bán hàng, Bán nội bộ, Hàng bán trả lại không có; Kê khai mua vào, bán ra lấy từ chứng từ gốc nên không có */}
              {cfg.nguon && cfg.nguon !== 'tay' && cfg.nguon !== 'excel' && !cfg.kiemKe && mod.key !== 'ban-hang' && !laKkThue && (
                dangDongBo ? (
                  <button type="button" className="btn pri sm ds-nut-dong-bo" disabled>
                    <Icon n="refresh" className="ic sm hdb-spin" />
                    <span>Đang đồng bộ…</span>
                  </button>
                ) : (
                  <NutDongBo ten={NGUON[cfg.nguon][1]} onDongBo={() => setDangDongBo(true)} />
                )
              )}
              {laKkThue ? congCuNut : !cfg.khongThem && (() => {
                const dsLoai = nhomChon ? loaiNhom : cfg.loai
                return (
                  <NutThemMoiSplit
                    toMoi={dsLoai?.[0] ? `${path}/moi?loai=${dsLoai[0].k}` : `${path}/moi`}
                    loai={dsLoai}
                    tenLoai={nhomChon?.k === 'tm' ? { thu: 'Thu tiền', chi: 'Chi tiền' } : undefined}
                  />
                )
              })()}
            </div>
          </div>

          {/* Hàng trạng thái (Đã ghi sổ, Chưa ghi sổ...) giữ nguyên như iaccdemo */}
          <div className="ds-hang-trang-thai">
              {cfg.kiemKe && (
                <div className="seg dc-tabs" role="tablist" aria-label="Kiểm kê, điều chỉnh kho">
                  <button type="button" role="tab" aria-selected className="on">Kiểm kê</button>
                  {(Object.keys(TEN_DC) as (keyof typeof TEN_DC)[]).map(k => (
                    <button key={k} type="button" role="tab" aria-selected={false} onClick={() => nav(`/app/${MAN_DC}?loai=${k}`)}>{TEN_DC[k]}</button>
                  ))}
                </div>
              )}
              {cfg.dieuChinh && cfg.loai && (
                <div className="seg dc-tabs" role="tablist" aria-label="Kiểm kê, điều chỉnh kho">
                  <button type="button" role="tab" aria-selected={false} onClick={() => nav(`/app/${MAN_KK}`)}>Kiểm kê</button>
                  {cfg.loai.map(l => (
                    <button key={l.k} type="button" role="tab" aria-selected={tabLoai === l.k} className={tabLoai === l.k ? 'on' : ''}
                      onClick={() => { setTabLoai(l.k); setTrang(1); setActiveId(String(rows.find(r => r.loai === l.k)?.id ?? '')) }}>
                      {l.ten}
                    </button>
                  ))}
                </div>
              )}
              {ghi && !cfg.dieuChinh && (
                <ChipTrangThai ds={chips} chon={chipTT} onChon={k => { setChipTT(k); setTrang(1) }} />
              )}
              {/* Gói Pro: nhãn phiếu thu chi chưa đồng bộ nằm cùng chỗ với Bán hàng POS (T1182) */}
              {mod.key === 'tien' && s.goi === 'PR' && nhomChon?.k !== 'cq' && <DongBoThuChiFabi />}
              {/* Excel, Tuỳ chỉnh cột, Thao tác hàng loạt nằm dưới nút Thêm mới (T510) */}
              {!laKkThue && <div className="ds-toolbar-phai ds-cong-cu-h2">{congCuNut}</div>}
            </div>

          {dangDongBo && cfg.nguon && (
            <ThanhDongBo
              ten={NGUON[cfg.nguon][1]}
              onXong={() => {
                const nguonTen = NGUON[cfg.nguon!][1]
                setDangDongBo(false)
                setKetQuaDongBo({
                  loai: 'ok',
                  tieuDe: `Đã đồng bộ từ ${nguonTen}`,
                  dong: `Đã đồng bộ 14 chứng từ mới từ ${nguonTen}`,
                })
              }}
              onHuy={() => setDangDongBo(false)}
            />
          )}

          {/* Bảng danh sách chứng từ */}
          {list.length ? (
            <>
              <Table
                cols={cot.colsHien}
                rows={displayRows}
                motDong
                keDoc
                doRong={cot.doRong}
                onToggleGroup={handleToggleGroup}
                loc={{ gt: locCot, dat: (k, g) => { setLocCot(x => ({ ...x, [k]: g })); setTrang(1) }, bo: new Set(['chk', 'stt', 'action']),
                  kieu: c => kieuCot(c.k), layLuaChon }}
                onRow={r => setActiveId(r.id)}
                rowCls={r => [
                  r.id === activeId ? 'dang-chon' : '',
                  r.tt === 'nhap' && ghi ? 'chua-ghi' : '',
                  r.tt === 'loi' && ghi ? 'bad' : '',
                ].filter(Boolean).join(' ')}
                sum={{
                  stt: String(nhomCols.length > 0 ? list.length : pagedRows.length),   // cột # hẹp, chỉ ghi số dòng (T505)
                  ...congCot(nhomCols.length > 0 ? list : pagedRows),
                }}
              />
              <PhanTrang
                tong={list.length}
                tongCong={congCot(list)}
                trang={trangHienTai}
                coTrang={coTrang}
                onTrang={setTrang}
                onCoTrang={ct => { setCoTrang(ct); setTrang(1) }}
              />
            </>
          ) : (
            <div className="empty" style={{ margin: 'auto' }}>
              <b>Không có chứng từ khớp bộ lọc</b>
              <button
                type="button"
                className="btn sm"
                style={{ marginTop: 10 }}
                onClick={() => { loc0.xoaHet(); setChipTT('all'); setLocCot({}); setTrang(1) }}
              >
                Xoá bộ lọc
              </button>
            </div>
          )}
          <div className="ct-panel" style={{ display: 'none' }} aria-hidden="true" />
        </section>
      </div>
      {phieuIn && <HopInChungTu ds={phieuIn} onDong={() => setPhieuIn(null)} />}
      {ketQuaDongBo && <HopKetQuaDongBo kq={ketQuaDongBo} onDong={() => setKetQuaDongBo(null)} />}
    </div>
  )
}
