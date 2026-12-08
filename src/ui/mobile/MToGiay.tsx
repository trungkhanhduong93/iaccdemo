import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import type { Col, Row, ScreenProps } from '../../modules/types'
import { cuaHangHienTai, useSession } from '../../app/session'
import { CUA_HANG, KHO, kqkd } from '../../data/mock'
import { HANG_XNT, theKho, xnt } from '../../modules/kho/data'
import { Icon } from '../Icon'
import { RptTable } from '../generic/ReportScreen'
import { useTrangThaiLoc } from '../bao-cao/tuyChinhBC'
import { layKhuonDong, MBaoCaoDong, type LoaiKhuonDong } from './MBaoCaoDong'
import { MBaoCaoDau } from './MBaoCaoDau'
import { MBaoCaoLoc, MChuaTaiBaoCao } from './MBaoCaoLoc'
import { docNgay } from '../ChonNgay'
import { dinhDangKyMobile, ngayCuoiThang, useKhoangNgayMobile } from './kyBaoCaoMobile'
import { cotMobile, useBangMauA } from './bangMauA'
import { tinhPhanTrang, ThanhPhanTrangM } from './phanTrangM'
import { dongKqkd, truoc } from '../../modules/tong-hop/BaoCaoTaiChinh'
import { dongB02, type DongB02 } from '../../modules/bao-cao/tt58'
import { CAU_HINH_BC } from '../../modules/bao-cao/danh-sach'

const RONG_MAY_TINH = 900

const COLS_523: Col[] = [
  { k: 'ma', t: 'Mã', cls: 'code' },
  { k: 'ten', t: 'Tên nguyên vật liệu, hàng hoá' },
  { k: 'dvt', t: 'ĐVT', c: true },
  { k: 'sl0', t: 'SL', num: true, nhom: 'Đầu kỳ' },
  { k: 'gt0', t: 'Giá trị', num: true, nhom: 'Đầu kỳ' },
  { k: 'sln', t: 'SL', num: true, nhom: 'Nhập trong kỳ' },
  { k: 'gtn', t: 'Giá trị', num: true, nhom: 'Nhập trong kỳ' },
  { k: 'slx', t: 'SL', num: true, nhom: 'Xuất trong kỳ' },
  { k: 'gtx', t: 'Giá trị', num: true, nhom: 'Xuất trong kỳ' },
  { k: 'sl1', t: 'SL', num: true, nhom: 'Cuối kỳ' },
  { k: 'gt1', t: 'Giá trị', num: true, nhom: 'Cuối kỳ' },
]

const COLS_523_STANDARD: Col[] = [
  { k: 'ma', t: 'Mã', cls: 'code' },
  { k: 'ten', t: 'Tên nguyên vật liệu, hàng hoá' },
  { k: 'dvt', t: 'ĐVT', c: true },
  { k: 'sl0', t: 'SL', num: true, nhom: 'Đầu kỳ' },
  { k: 'sln', t: 'SL', num: true, nhom: 'Nhập trong kỳ' },
  { k: 'slx', t: 'SL', num: true, nhom: 'Xuất trong kỳ' },
  { k: 'sl1', t: 'SL', num: true, nhom: 'Cuối kỳ' },
]

const COLS_1023: Col[] = [
  { k: 'ct', t: 'Chỉ tiêu' },
  { k: 'v', t: 'Số tiền', num: true },
]

export const MToGiay: FC<ScreenProps> = ({ sc, mod }) => {
  const Comp = sc.comp
  const { s } = useSession()
  const [params] = useSearchParams()

  const [phongTo, setPhongTo] = useState(false)
  const [kieuXem, setKieuXem] = useState<'dong' | 'bang' | 'in'>('dong')
  const [q, setQ] = useState('')
  const [trangBang, setTrangBang] = useState(1)
  const bangWrapRef = useRef<HTMLDivElement>(null)

  // Về trang 1 khi đổi tham số hoặc kiểu xem (T273)
  useEffect(() => {
    setTrangBang(1)
  }, [params, sc.slug, kieuXem, q])

  const khungRef = useRef<HTMLDivElement>(null)
  const noiDungRef = useRef<HTMLDivElement>(null)
  const [heSo, setHeSo] = useState(1)
  const [rongThuc, setRongThuc] = useState(RONG_MAY_TINH)
  const [chieuCaoScale, setChieuCaoScale] = useState<number | undefined>(undefined)

  const code = (sc.code || '').replace(/-/g, '.')
  const slug = (sc.slug || '').replace(/-/g, '.')
  const is521 = code === '5.2.1' || slug === '5.2.1'
  const is523 = code === '5.2.3' || slug === '5.2.3'
  const is1023 = code === '10.2.3' || slug === '10.2.3'
  // 10.2.3 trên điện thoại: áp dụng dạng dòng đồng bộ với bản web (T353)
  const isDong1023 = is1023
  const isApDungDong = is521 || is523 || isDong1023

  const khuon: LoaiKhuonDong | undefined = useMemo(() => {
    if (is521) return 'chi-tiet-ngay'
    if (is523) return 'tong-hop-doi-tuong'
    if (isDong1023) return 'chi-tieu-phan-cap'
    return layKhuonDong(sc)
  }, [is521, is523, isDong1023, sc])

  const path = useLocation().pathname
  const { loc: locStore, daXem } = useTrangThaiLoc(path)
  const [hienTim, setHienTim] = useState(false)
  // Mở báo cáo thì bật bộ lọc trước, bấm Áp dụng mới tải số liệu (T626)
  const [moLoc, setMoLoc] = useState(true)
  const [daTai, setDaTai] = useState(false)
  useEffect(() => {
    setMoLoc(true)
    setDaTai(false)
  }, [path])
  const cn = cuaHangHienTai(s)
  const knMobile = useKhoangNgayMobile(path, daXem?.ky)
  const tenKy = useMemo(() => {
    return dinhDangKyMobile(knMobile.tu, knMobile.den, daXem?.ky || params.get('ky') || '9')
  }, [knMobile, daXem, params])
  const tenCn = cn ? (cn.ngan ?? cn.ten) : 'Tất cả'
  // Gói Free mỗi cửa hàng một kho: lọc Kho đi theo cửa hàng đang chọn (T412)
  const dsKhoCuaHang = useMemo(() => cn ? cn.kho : CUA_HANG.flatMap(c => c.kho), [cn])

  // Dữ liệu dạng dòng cho 3 màn đặc biệt
  const { rowsDong, colsDong } = useMemo(() => {
    if (!isApDungDong) return { rowsDong: [] as Row[], colsDong: [] as Col[] }

    const kyStr = params.get('ky') || daXem?.ky || '9'
    const kyNum = Number(kyStr) || 9
    const locKho = locStore?.locKho ?? []

    if (is521) {
      const locKhoList = (locStore?.locKho?.length ? locStore.locKho : (locStore?.kho?.length ? locStore.kho : []))
      const khoStr = params.get('kho') || (locKhoList.length === 1 ? locKhoList[0] : (dsKhoCuaHang[0] || KHO[1]))
      const hangLoc = HANG_XNT.find(h => h.ten === locStore?.hang?.[0] || h.ma === locStore?.hang?.[0])
      const maStr = params.get('ma') || hangLoc?.ma || HANG_XNT[0].ma
      const the = theKho(kyNum, khoStr, maStr)

      const tuDate = docNgay(knMobile.tu)
      const denDate = docNgay(knMobile.den)
      const tuTime = tuDate.getTime()
      const denTime = denDate.getTime()

      let tonDau = the.rows[0]?.ton ?? 0
      const chiTiet = the.rows.filter(r => !r._b && !r._t)
      for (const r of chiTiet) {
        const d = docNgay(String(r.ngay).split(' ')[0])
        if (!isNaN(d.getTime()) && d.getTime() < tuTime) {
          tonDau += (Number(r.nhap) || 0) - (Number(r.xuat) || 0)
        }
      }

      let runningTon = tonDau
      let tongNhap = 0
      let tongXuat = 0
      const rowsTrongKy: Row[] = []
      for (const r of chiTiet) {
        const d = docNgay(String(r.ngay).split(' ')[0])
        const t = d.getTime()
        if (isNaN(t) || (t >= tuTime && t <= denTime)) {
          const nh = Number(r.nhap) || 0
          const xu = Number(r.xuat) || 0
          tongNhap += nh
          tongXuat += xu
          runningTon += nh - xu
          rowsTrongKy.push({ ...r, ton: runningTon })
        }
      }

      const rowsLoc = [
        { ...the.rows[0], ton: tonDau },
        ...rowsTrongKy,
        { dg: 'Cộng phát sinh', nhap: tongNhap, xuat: tongXuat, _t: 1 },
        { dg: 'Tồn cuối kỳ', ton: runningTon, _t: 1, _z: 1 },
      ]
      return { rowsDong: rowsLoc, colsDong: the.cols }
    }

    if (is523) {
      const locKhoList = (locStore?.locKho?.length ? locStore.locKho : (locStore?.kho?.length ? locStore.kho : []))
      const dsKho = params.get('kho') ? [params.get('kho')!] : (locKhoList.length > 0 ? locKhoList : dsKhoCuaHang)
      let rawXnt = xnt(kyNum, dsKho, dsKhoCuaHang)
      if (locStore?.hang?.length) {
        rawXnt = rawXnt.filter(h => locStore.hang.includes(String(h.ten || h.ma)))
      }
      if (locStore?.nhomHang?.length) {
        rawXnt = rawXnt.filter(h => locStore.nhomHang.includes(String((h as any).nhom || '')))
      }
      const sumGt0 = rawXnt.reduce((a, x) => a + (Number(x.gt0) || 0), 0)
      const sumGtn = rawXnt.reduce((a, x) => a + (Number(x.gtn) || 0), 0)
      const sumGtx = rawXnt.reduce((a, x) => a + (Number(x.gtx) || 0), 0)
      const sumGt1 = rawXnt.reduce((a, x) => a + (Number(x.gt1) || 0), 0)
      const khoGui = params.get('kho') || (locKhoList.length === 1 ? locKhoList[0] : (dsKhoCuaHang[0] || 'Kho bếp Lê Lợi'))
      const isStandard = s.goi === 'S'
      const rows: Row[] = isStandard
        ? rawXnt.map(x => ({
            ...x,
            gt0: undefined, gtn: undefined, gtx: undefined, gt1: undefined,
            _kho: khoGui,
            _ky: kyStr,
          }))
        : [
            ...rawXnt.map(x => ({ ...x, _kho: khoGui, _ky: kyStr })),
            { ten: 'Tổng cộng', gt0: sumGt0, gtn: sumGtn, gtx: sumGtx, gt1: sumGt1, _t: 1 },
          ]
      return { rowsDong: rows, colsDong: isStandard ? COLS_523_STANDARD : COLS_523 }
    }

    if (isDong1023) {
      if (s.cheDo === 'TT58' && s.goi !== 'S') {   // gói Standard xem bản lãi lỗ đơn giản như web (T632, T648)
        const rows = dongB02(kyNum).map((r: DongB02) => ({
          ...r,
          v: r.nay,
          cu: r.truoc,
          _b: r._t || r.ct.startsWith('I') || r.ct.startsWith('II') || r.ct.startsWith('III'),
        }))
        return { rowsDong: rows, colsDong: [] }
      }
      const nay: Row[] = dongKqkd(s.cheDo, kyNum, s.goi, s)
      const cu: Row[] = dongKqkd(s.cheDo, Number(truoc(String(kyNum))), s.goi, s)
      const khoa = (x: Row) => x._k ?? x.ct
      const cuTheo = new Map(cu.map(x => [khoa(x), x.v]))
      const rows = nay
        .map((x): Row => ({ ...x, cu: cuTheo.get(khoa(x)) }))
        .filter(x => !x._con || x.v || x.cu)
      return { rowsDong: rows, colsDong: [] }
    }

    return { rowsDong: [], colsDong: [] }
  }, [isApDungDong, is521, is523, isDong1023, params, daXem, locStore, dsKhoCuaHang, s.cheDo, s.goi, s, knMobile])

  const chipsKhac = useMemo(() => {
    const res: { k?: string; nhan?: string; giaTri: string }[] = []
    if (is523) {
      const locKhoList = (locStore?.locKho?.length ? locStore.locKho : (locStore?.kho?.length ? locStore.kho : []))
      const giaTri = params.get('kho') || (locKhoList.length ? locKhoList.join(', ') : (cn ? (cn.ngan ?? cn.ten) : 'Tất cả'))
      // T1035: chip Kho chỉ hiện khi đã chọn khác "Tất cả"
      if (giaTri !== 'Tất cả') res.push({ k: 'kho', nhan: 'Kho', giaTri })
    } else if (is521) {
      const locKhoList = (locStore?.locKho?.length ? locStore.locKho : (locStore?.kho?.length ? locStore.kho : []))
      res.push({
        k: 'kho',
        nhan: 'Kho',
        giaTri: params.get('kho') || (locKhoList.length === 1 ? locKhoList[0] : (dsKhoCuaHang[0] || KHO[1])),
      })
      const hangChon = HANG_XNT.find(h => h.ten === locStore?.hang?.[0] || h.ma === locStore?.hang?.[0] || h.ma === params.get('ma'))
      if (hangChon) res.push({ k: 'hang', nhan: 'Hàng', giaTri: hangChon.ten })
    }
    // T1029: 10.2.3 so với tháng liền trước (QD131)
    const thangKy = is1023 ? /^Tháng (\d+)\/(\d+)$/.exec(tenKy) : null
    if (thangKy) {
      const t = Number(thangKy[1]), n = Number(thangKy[2])
      res.push({ k: 'soVoi', nhan: 'So với', giaTri: t > 1 ? `Tháng ${t - 1}/${n}` : `Tháng 12/${n - 1}` })
    }
    for (const [k, v] of Object.entries(locStore || {})) {
      if (k === 'ky' || k === 'cuaHang' || k === 'kho' || k === 'locKho' || (is521 && k === 'hang')) continue
      if (Array.isArray(v) && v.length > 0 && !v.every(x => x === 'Tất cả')) {
        res.push({ k, nhan: CAU_HINH_BC[code]?.loc?.find(l => l.k === k)?.nhan ?? k, giaTri: v.join(', ') })
      }
    }
    return res
  }, [is523, is521, is1023, tenKy, locStore, params, cn, dsKhoCuaHang, code])

  const soLuongLoc = useMemo(() => {
    let c = 0
    if (s.cuaHang && s.cuaHang !== 'all') c++
    const thangNum = Number(daXem?.ky || params.get('ky')) || 9
    const tuMacDinh = `2026-${String(thangNum).padStart(2, '0')}-01`
    const denMacDinh = `2026-${String(thangNum).padStart(2, '0')}-${String(ngayCuoiThang(2026, thangNum)).padStart(2, '0')}`
    if (knMobile.tu !== tuMacDinh || knMobile.den !== denMacDinh) {
      c++
    } else if (daXem?.ky && daXem.ky !== '9') {
      c++
    }
    for (const [k, v] of Object.entries(locStore || {})) {
      if (k === 'ky' || k === 'cuaHang') continue
      if (Array.isArray(v) && v.length > 0) c++
    }
    return c
  }, [locStore, s.cuaHang, knMobile, daXem, params])

  useLayoutEffect(() => {
    if (phongTo) {
      setHeSo(1)
      setChieuCaoScale(undefined)
      return
    }

    const tinhToan = () => {
      if (!khungRef.current || !noiDungRef.current) return
      const rongKhung = khungRef.current.clientWidth
      if (rongKhung > 0) {
        let w = RONG_MAY_TINH
        const tables = noiDungRef.current.querySelectorAll('table')
        tables.forEach(t => {
          const offPhai = (t as HTMLElement).offsetLeft + (t as HTMLElement).offsetWidth
          if (offPhai > w) w = offPhai
          if (t.scrollWidth > w) w = t.scrollWidth
        })
        const scale = Math.max(0.1, (rongKhung - 4) / w)
        setRongThuc(w)
        setHeSo(scale)
        const cao = noiDungRef.current.offsetHeight || noiDungRef.current.scrollHeight
        setChieuCaoScale(Math.ceil(cao * scale))
      } else {
        setHeSo(1)
        setChieuCaoScale(undefined)
      }
    }

    tinhToan()
    const timer = setTimeout(tinhToan, 150)
    window.addEventListener('resize', tinhToan)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', tinhToan)
    }
  }, [phongTo, sc.slug, kieuXem, daTai])

  const colsBang = useMemo(() => {
    const isStandard = s.goi === 'S'
    const raw: Col[] = is523
      ? (isStandard ? COLS_523_STANDARD : COLS_523)
      : isDong1023
      ? COLS_1023
      : (colsDong.length ? colsDong : COLS_523)
    return cotMobile(raw)
  }, [is523, isDong1023, colsDong, s.goi])

  const rowsDongLoc = useMemo(() => {
    if (!q.trim()) return rowsDong
    const qFold = q.trim().toLowerCase()
    return rowsDong.filter(r => {
      const ten = String(r.ten || r.tenHang || r.doiTuong || r.ma || r.code || r.ct || '')
      return ten.toLowerCase().includes(qFold)
    })
  }, [rowsDong, q])

  // Phân trang 100 dòng cho bảng (T273)
  const pt = useMemo(() => {
    return tinhPhanTrang(rowsDongLoc, trangBang, 100)
  }, [rowsDongLoc, trangBang])

  const doiTrangBang = (trangMoi: number) => {
    setTrangBang(trangMoi)
    if (bangWrapRef.current) {
      bangWrapRef.current.scrollTop = 0
    }
  }

  const coCuonNgang = useBangMauA(bangWrapRef, [kieuXem, pt.rowsHienThi, daTai])

  if (!Comp) return null

  const onChamGiay = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement
    // Bỏ qua tương tác với các công cụ chọn kỳ, bộ lọc, form điều khiển
    if (
      el.closest(
        'button, input, select, textarea, a, .pop, .dropdown, .thanh-loc, .bc-thanh-cong-cu, .kn-pop, .bc-loc-pop'
      )
    ) {
      return
    }
    setPhongTo(p => !p)
  }

  // Màn hình 5.2.1, 5.2.3, 10.2.3: mặc định dạng dòng, có chip Bảng và nút "Xem mẫu in"
  if (isApDungDong && khuon) {
    return (
      <div className="m-to-giay-wrap m-so-bc-figma">
        <MBaoCaoDau
          sc={sc}
          mod={mod}
          tieuDeKhac={is1023 ? 'Kết quả kinh doanh' : undefined}
          hienTim={hienTim}
          onToggleTim={() => setHienTim(v => !v)}
          q={q}
          onDoiQ={setQ}
          timPlaceholder={kieuXem === 'bang' ? 'Nhập từ khoá' : 'Nhập mã, tên'}
          soLuongLoc={soLuongLoc}
          onMoLoc={() => setMoLoc(true)}
          tenKy={tenKy}
          tenCn={tenCn}
          chipsKhac={chipsKhac}
          extraRight={
            <div className="m-so-dong-kieu-wrap">
              <button
                type="button"
                className={`m-so-dong-chip ${kieuXem === 'dong' ? 'm-so-dong-chip-on' : ''}`}
                onClick={() => setKieuXem('dong')}
              >
                Dạng dòng
              </button>
              <button
                type="button"
                className={`m-so-dong-chip ${kieuXem === 'bang' ? 'm-so-dong-chip-on' : ''}`}
                onClick={() => setKieuXem('bang')}
              >
                Bảng
              </button>
            </div>
          }
        />

        {!daTai ? (
          <MChuaTaiBaoCao onMoLoc={() => setMoLoc(true)} />
        ) : kieuXem === 'in' ? (
          <div
            ref={khungRef}
            className={`m-to-giay ${phongTo ? 'phong-to' : 'thu-nho'}`}
            onClick={onChamGiay}
            style={!phongTo && chieuCaoScale ? { height: chieuCaoScale } : undefined}
          >
            <div
              ref={noiDungRef}
              className="m-to-giay-noi-dung"
              style={
                !phongTo
                  ? {
                      width: rongThuc,
                      minWidth: rongThuc,
                      transform: `scale(${heSo})`,
                      transformOrigin: 'top left',
                    }
                  : {
                      width: rongThuc,
                      minWidth: rongThuc,
                    }
              }
            >
              <Comp sc={sc} mod={mod} />
            </div>
          </div>
        ) : kieuXem === 'bang' ? (
          <div className="m-sbc-the-bang">
            <div ref={bangWrapRef} className={`m-sbc-bang-wrap ${coCuonNgang || pt.canPhanTrang ? 'co-goi' : ''}`}>
              <RptTable cols={colsBang} rows={pt.rowsHienThi} />
            </div>
            {coCuonNgang && (
              <div className="m-sbc-goi">
                <span>Vuốt ngang xem thêm cột</span>
              </div>
            )}
            {pt.canPhanTrang && (
              <ThanhPhanTrangM
                trang={pt.trangHt}
                soTrang={pt.soTrang}
                batDau={pt.batDau}
                ketThuc={pt.ketThuc}
                tongDong={pt.tongDong}
                onDoiTrang={doiTrangBang}
              />
            )}
          </div>
        ) : (
          <div className="m-so-dong" style={{ padding: '0 0 40px 0' }}>
            <MBaoCaoDong
              maBc={sc.code ?? sc.slug}
              khuon={khuon}
              cols={colsDong}
              rows={rowsDong}
              q={q}
            />
          </div>
        )}
        {moLoc && (
          <MBaoCaoLoc
            mo={moLoc}
            onDong={() => setMoLoc(false)}
            onApDung={() => setDaTai(true)}
            path={path}
            sc={sc}
          />
        )}
      </div>
    )
  }

  // Màn MToGiay khác giữ nguyên
  return (
    <div className="m-to-giay-wrap m-so-bc-figma">
      <MBaoCaoDau
        sc={sc}
        mod={mod}
        tieuDeKhac={is1023 ? 'Kết quả kinh doanh' : undefined}
        hienTim={hienTim}
        onToggleTim={() => setHienTim(v => !v)}
        q={q}
        onDoiQ={setQ}
        soLuongLoc={soLuongLoc}
        onMoLoc={() => setMoLoc(true)}
        tenKy={tenKy}
        tenCn={tenCn}
        chipsKhac={chipsKhac}
      />
      {!daTai ? (
        <MChuaTaiBaoCao onMoLoc={() => setMoLoc(true)} />
      ) : (
      <div
        ref={khungRef}
        className={`m-to-giay ${phongTo ? 'phong-to' : 'thu-nho'}`}
        onClick={onChamGiay}
        style={!phongTo && chieuCaoScale ? { height: chieuCaoScale } : undefined}
      >
        <div
          ref={noiDungRef}
          className="m-to-giay-noi-dung"
          style={
            !phongTo
              ? {
                  width: rongThuc,
                  minWidth: rongThuc,
                  transform: `scale(${heSo})`,
                  transformOrigin: 'top left',
                }
              : {
                  width: rongThuc,
                  minWidth: rongThuc,
                }
          }
        >
          <Comp sc={sc} mod={mod} />
        </div>
      </div>
      )}
      {moLoc && (
        <MBaoCaoLoc
          mo={moLoc}
          onDong={() => setMoLoc(false)}
          onApDung={() => setDaTai(true)}
          path={path}
          sc={sc}
        />
      )}
    </div>
  )
}
