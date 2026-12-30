// Màn hình Gói thuê bao (T119), bán theo cửa hàng (T1143, QD148): danh sách cửa hàng, mua hàng, gia hạn, thay đổi gói, training
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { ScreenProps } from '../types'
import { useSession, donViHienTai, dsDonVi, cheDoHienTai, cuaHangThueBao, dungThuDv, ngayLamViecDv, goiGoc, traiNghiemGoi } from '../../app/session'
import { chuyenCuaHang, ctThuCong, cuaHangChuaDung, cuaHangCuaDv, thongTinCh } from '../onboarding/cua-hang-fabi'
import { dongBoDoiTuongCuaHang } from '../danh-muc/doi-tuong-cua-hang'
import { GOIS, GOI, type Goi } from '../../app/plan'
import { UU_DAI_TU, GOI_CU_MAU, NHAC_TRUOC, TEN_DAY_DU, congNgay, conNgay, hanDoiGoi, hanMoi, quyDoi, maDon, noiDungCK, tinhDon, dangCho, donDangCho, TONG_DAI, vnd, THANG_TANG, type SoNam, type DonTB, type GoiTraPhi, type ThueBao } from '../../app/thue-bao'
import { chuDonCho, thueBaoDv, xetGoi } from '../../app/trai-nghiem'
import { kichHoatDon } from './don-cho'
import { Icon } from '../../ui/Icon'
import { Logo } from '../../ui/Logo'
import { Pk } from '../../ui/Page'
import { useLaMobile } from '../../ui/mobile/useLaMobile'
import { SK_QUAY_LAI } from '../../ui/mobile/quayLai'
import { CacGoi, DonHang, Dong, ThanhToanTiep, Training, type HoaDon, type MaDaAp, XacNhanThanhToan, type DonXong } from './DonThueBao'

const SO_DONG = 5, SO_THE = 3   // số cửa hàng hiện trước nút Xem tất cả: bảng trên web, thẻ trên điện thoại
type Loc = 'all' | 'hd' | 'thu' | 'ngung' | 'sap'
const TT_DON = { cho: ['Chờ thanh toán', 'warn'], tra: ['Chờ kích hoạt', 'info'], huy: ['Đã huỷ', ''], xong: ['Đã thanh toán', 'ok'] } as const
const chuCon = (con: number) => con ? `Còn ${con} ngày` : 'Hết hạn hôm nay'
const TT = { hd: ['Đang hoạt động', 'ok'], thu: ['Đang dùng thử', 'info'], ngung: ['Ngừng hoạt động', 'err'] } as const
/** cu có giá trị là đơn đổi xuống gói Plus cho cửa hàng còn hạn; caDv là đơn nâng cấp cả đơn vị; them là đơn cho cửa hàng chưa thuộc MST nào */
type Man = { v: 'ds' } | { v: 'goi'; them?: boolean } | { v: 'don'; goi: GoiTraPhi; cu?: GoiTraPhi; them?: boolean; caDv?: boolean } | { v: 'them' } | { v: 'train' } | { v: 'tra' } | { v: 'xong'; don: DonXong }

export function GoiThueBao({ sc }: ScreenProps) {
  const { s: phien, set, toast } = useSession()
  // đang trải nghiệm gói khác thì màn này vẫn theo gói đang dùng thật
  const goc = goiGoc(phien)
  const s = goc ? { ...phien, goi: goc.goi, cheDo: goc.cheDo } : phien
  const dv = donViHienTai(s)
  const thu = dungThuDv(s)
  const [thamSo, setThamSo] = useSearchParams()
  // ?them=1&ch=<id>: cửa hàng đang ở đơn vị khác, chọn chuyển sang đây ở Quản lý đơn vị; mua xong mới rời đơn vị cũ (T1171)
  const chChuyen = thamSo.get('ch')
  const dvCuaCh = chChuyen ? dsDonVi(s).find(d => d.id !== s.donVi && cuaHangCuaDv(s, d.id).some(c => c.id === chChuyen && !ctThuCong(s, c, d.id))) : undefined
  const roiTu = (id: string) => id === chChuyen ? dvCuaCh?.id : undefined
  const cuaHang = cuaHangThueBao(s).filter(c => !roiTu(c.id))
  const { daMua, tungMua, tb, canGiaHan } = thueBaoDv(s)
  const cho = donDangCho(s.thueBao?.[s.donVi])
  const free = s.goi === 'S'

  // dùng thử là hạn chung của cả MST; cửa hàng chỉ có hạn thuê bao đã mua (T1169)
  const conThu = !free && !!thu
  const dong = cuaHang.map(c => {
    const han = free ? undefined : tb.han[c.id]
    const con = han ? conNgay(han) : -1
    const tt: keyof typeof TT = conThu ? 'thu' : free || con >= 0 ? 'hd' : 'ngung'
    const mua = !!han && !conThu   // đã trả tiền: tích vào là gia hạn
    return { ...c, han, con, tt, mua, sap: mua && con >= 0 && con <= NHAC_TRUOC }
  })
  const conHan = dong.filter(d => d.mua && d.con >= 0)
  // nút chọn nhanh: mọi cửa hàng tới hạn thuê bao
  const toiHan = dong.filter(d => d.han && d.con <= NHAC_TRUOC)

  // dải cảnh báo đầu danh sách (T1153): cửa hàng đã mua hết hạn, sắp hết hạn
  const canhBaoHan = ([[dong.filter(d => d.mua && d.con < 0), 'đã hết hạn'], [dong.filter(d => d.sap), 'sắp hết hạn']] as const).filter(([ds]) => ds.length)
  const [manMo, setMan] = useState<Man>({ v: 'ds' })
  const man: Man = manMo.v === 'tra' && !cho ? { v: 'ds' } : manMo   // đơn chờ không còn thì về danh sách
  const nav = useNavigate()
  // bấm Gia hạn ở Trang chủ (?giahan): tích sẵn cửa hàng tới hạn, hiện đủ danh sách để chọn (T1153)
  const moGiaHan = thamSo.has('giahan')
  const moTra = thamSo.has('tra')   // bấm Thanh toán tiếp ở Trang chủ: mở thẳng bước thanh toán đơn đang chờ
  const [chon, setChon] = useState<string[]>(() => moGiaHan ? canGiaHan.map(c => c.id) : [])
  // điện thoại, bấm Gia hạn: chọn cửa hàng dạng thẻ; bấm Quản lý cửa hàng thì về danh sách đầy đủ như web
  const laMobile = useLaMobile()
  const [dayDu, setDayDu] = useState(false)
  const [tuDs, setTuDs] = useState(false)   // điện thoại: gói được chọn ngay ở màn chính, không qua bước chọn ba gói
  const [loc, setLoc] = useState<Loc>('all')
  const [het, setHet] = useState(moGiaHan)   // đã bấm Xem tất cả
  const muaSan = thamSo.get('mua') as Goi | null
  const doiSan = thamSo.get('doi') as Goi | null
  const moThem = thamSo.has('them')
  const [xem, setXem] = useState<Goi | null>(null)
  const [hoi, setHoi] = useState(false)
  const [ngay, setNgay] = useState(1)
  const [buoi, setBuoi] = useState(0)
  const [nam, setNam] = useState<SoNam>(1)
  const [ma, setMa] = useState<MaDaAp>({ v1: '', v2: '' })
  const hdMacDinh: HoaDon = { mst: dv.mst, ten: dv.ten, diaChi: dv.diaChi, nguoiMua: s.ten, email: s.email, sdt: '', cccd: '' }
  const [hd, setHd] = useState(hdMacDinh)
  const [xemHan, setXemHan] = useState(false)
  const [chonThem, setChonThem] = useState<string[]>([])
  const [hoiHuy, setHoiHuy] = useState(false)
  const [canhBao, setCanhBao] = useState<GoiTraPhi | null>(null)   // gói sẽ mua, chờ người dùng đồng ý quy đổi, cộng ngày

  // cửa hàng chưa thuộc MST nào: chưa từng dùng, hoặc đã gỡ khỏi đơn vị cũ (kèm gói và hạn cũ nếu có mua)
  const chuaGan = [...(dvCuaCh ? cuaHangCuaDv(s, dvCuaCh.id).filter(c => roiTu(c.id)) : []), ...cuaHangChuaDung(s)].map(c => {
    const [dvCu, tbCu] = roiTu(c.id) ? [dvCuaCh!.id, thueBaoDv({ ...s, donVi: dvCuaCh!.id, goi: dvCuaCh!.goi, traiNghiem: undefined }).tb] : Object.entries(s.thueBao ?? {}).find(([id, t]) => id !== s.donVi && t.han[c.id]) ?? []
    const mau = GOI_CU_MAU[c.id]
    const goiCu = tbCu ? tbCu.goi ?? dsDonVi(s).find(d => d.id === dvCu)?.goi : mau?.goi
    const han = tbCu ? tbCu.han[c.id] : mau && congNgay(mau.ngay)
    const cu = goiCu && goiCu !== 'S' ? goiCu : undefined
    const con = cu && han ? Math.max(0, conNgay(han)) : 0   // ngày còn lại mang sang được
    return { ...c, cu, han: cu ? han : undefined, con }
  })
  const themChon = chuaGan.filter(c => chonThem.includes(c.id))
  // khoá nút theo luật chung, kèm lý do (QD165). Ở Standard: mua hàng khoá khi cả Plus và Pro đều chưa mua được
  const khoaCho = cho ? chuDonCho(cho) : ''
  const khoaMua = free ? xetGoi(s, 'PL').khoa && xetGoi(s, 'PR').khoa : xetGoi(s, s.goi).khoa
  const tenThem = free ? 'Thêm cửa hàng' : 'Mua thêm cửa hàng'

  const locDong: Record<Loc, (d: typeof dong[number]) => boolean> = {
    all: () => true, hd: d => d.tt === 'hd', thu: d => d.tt === 'thu', ngung: d => d.tt === 'ngung', sap: d => d.sap,
  }
  const boLoc = ([['all', 'Tất cả'], ['hd', 'Đang hoạt động'], ['thu', 'Đang dùng thử'], ['ngung', 'Ngừng hoạt động'], ['sap', 'Sắp hết hạn']] as [Loc, string][])
    .filter(([k]) => k === 'all' || dong.some(locDong[k]))
  const loc2 = dong.filter(locDong[loc])
  const hien = het ? loc2 : loc2.slice(0, SO_DONG)
  const daChon = dong.filter(d => chon.includes(d.id))
  const soGiaHan = daChon.filter(d => d.mua).length
  const soMua = daChon.length - soGiaHan
  const nhanNut = soGiaHan && soMua ? 'Mua hàng và Gia hạn' : soGiaHan ? 'Gia hạn' : 'Mua hàng'

  const xoaThamSo = (xoaGiaHan?: boolean) => {
    const xoa = xoaGiaHan ? ['mua', 'doi', 'them', 'ch', 'tra', 'giahan'] : ['mua', 'doi', 'them', 'ch', 'tra']
    if (!xoa.some(k => thamSo.has(k))) return
    const p = new URLSearchParams(thamSo)
    for (const k of xoa) p.delete(k)
    setThamSo(p, { replace: true })
  }
  const moDs = (xoaGiaHan?: boolean) => { setMan({ v: 'ds' }); setXem(null); xoaThamSo(xoaGiaHan) }
  const moDon = (goi: GoiTraPhi, cu?: GoiTraPhi, them?: boolean, caDv?: boolean) => {
    setNgay(1); setBuoi(0); setNam(1); setMa({ v1: '', v2: '' }); setHd(hdMacDinh); setXemHan(false)
    setMan({ v: 'don', goi, cu, them, caDv })
  }
  useEffect(() => {
    if (moTra) { if (cho?.tt === 'cho') setMan({ v: 'tra' }); return }
    // gói đang bị khoá thì ở lại danh sách, thẻ gói và dải đơn chờ ghi lý do
    if ((muaSan && xetGoi(s, muaSan).khoa) || (doiSan && xetGoi(s, doiSan).khoa) || (moGiaHan && khoaCho)) return
    if ((muaSan === 'PL' || muaSan === 'PR') && (!daMua || GOIS.indexOf(muaSan) > GOIS.indexOf(s.goi))) {
      moDon(muaSan, undefined, undefined, true)
    } else if ((doiSan === 'S' || doiSan === 'PL' || doiSan === 'PR') && doiSan !== s.goi) {
      setXem(doiSan); setMan({ v: 'goi' })
    } else if (moThem) {
      setChonThem(chChuyen ? [chChuyen] : []); setMan({ v: 'them' })
    } else if (moGiaHan) {
      setMan({ v: 'ds' }); setChon(canGiaHan.map(c => c.id)); setHet(true)
    }
  }, [muaSan, doiSan, moThem, moGiaHan, moTra])
  // điện thoại không có nút Danh sách cửa hàng: mũi tên đầu màn hình lùi từng bước. Trả false thì rời màn
  const luiBuoc = (): boolean => {
    if (man.v === 'xong') { xongViec(true); return true }
    if (man.v === 'ds') { if (!(moGiaHan && dayDu)) return false; setDayDu(false); return true }
    if (man.v === 'don') {
      if (muaSan) return false
      if (man.them) { setMan(free ? { v: 'goi', them: true } : { v: 'them' }); return true }
      if ((man.cu || man.caDv) && xem) { setMan({ v: 'goi' }); return true }
    }
    if (man.v === 'goi') {
      if (man.them) { setMan({ v: 'them' }); return true }
      if (doiSan) return false
      if (xem && !free && !tuDs) { setXem(null); return true }
    }
    if ((man.v === 'them' && moThem) || (man.v === 'tra' && moTra)) return false
    moDs()
    return true
  }
  useEffect(() => {
    if (!laMobile) return
    const nghe = (e: Event) => { if (!document.querySelector('.tbao-tr2, .tbao-tr3') && luiBuoc()) e.preventDefault() }
    window.addEventListener(SK_QUAY_LAI, nghe)
    return () => window.removeEventListener(SK_QUAY_LAI, nghe)
  })
  useEffect(() => { if (laMobile) document.querySelector('.m-than')?.scrollTo(0, 0) }, [man.v, dayDu, !!xem])
  const xongViec = (xoaGiaHan?: boolean) => { setChon([]); setChonThem([]); moDs(xoaGiaHan) }
  const luuTb = (moi: ThueBao) => ({ ...s.thueBao, [s.donVi]: moi })
  // bấm Thanh toán: đơn nằm chờ tới khi trả tiền hoặc khách huỷ, mỗi đơn vị một đơn chờ (QD165)
  const taoDon = (don: DonTB) => set({ thueBao: luuTb({ ...tb, don: [{ ...don, tt: 'cho' }, ...tb.don.filter(d => !dangCho(d))] }) })
  const huyDon = () => {
    set({ thueBao: luuTb({ ...tb, don: tb.don.map(d => dangCho(d) ? { ...d, tt: 'huy' as const } : d) }) })
    setHoiHuy(false)
    toast(`Đã huỷ đơn ${cho?.ma}`)
    xongViec(true)
  }
  const donHoTro = (n: number, tien: number): DonTB => ({ ngay: congNgay(0), nd: `Hỗ trợ thêm ${n} buổi`, tien, ma: maDon(dv.mst), loai: 'hotro' })
  const hoanTat = (don: DonTB, xacNhan?: Partial<DonXong>) => {
    set(kichHoatDon(phien, don))
    const ghi = don.loai === 'hotro' ? 'iPOS sẽ gọi lại để chốt giờ học.' : undefined
    // điện thoại hiện màn xác nhận; tham số giữ tới lúc rời màn, xoá sớm thì MGoiThueBao chuyển về thẻ gói
    if (laMobile) return setMan({ v: 'xong', don: { nd: don.nd, tien: don.tien, ck: noiDungCK(dv.mst), ghi, ...xacNhan } })
    toast('Thanh toán thành công (giả lập)', { phu: ghi ?? don.nd })
    xongViec(true)
  }

  const chonGoi = (g: Goi) => {
    setXem(g)
    if (man.v === 'goi' && man.them) {
      if (g !== 'S') muaThem(g)
      return
    }
    if (free && g !== 'S') moDon(g, undefined, undefined, true)
  }
  const xacNhanDoi = () => {
    const g = xem!
    if (g === 'S' || xetGoi(s, g).khoa) return
    if (!daMua || GOIS.indexOf(g) > GOIS.indexOf(s.goi)) {
      moDon(g, undefined, undefined, true)
    } else if (conHan.length) {
      moDon(g, s.goi as GoiTraPhi)
    } else {
      toast('Không còn cửa hàng nào còn hạn để quy đổi')
    }
  }

  // cửa hàng còn hạn gói cũ thì hỏi trước khi mua
  const muaThem = (goi: GoiTraPhi) => {
    if (themChon.some(c => c.con > 0)) setCanhBao(goi)
    else moDon(goi, undefined, true, free || !daMua)   // một MST một gói: đang Standard thì mua cho cả đơn vị
  }
  // Standard miễn phí: đưa cửa hàng vào đơn vị, không lập đơn
  const themMienPhi = () => {
    let p: Parameters<typeof chuyenCuaHang>[0] = { cnThem: s.cnThem, cnBo: s.cnBo }
    for (const c of themChon) p = chuyenCuaHang(p, c, roiTu(c.id), s.donVi, ngayLamViecDv(s, s.donVi))
    set(p)
    dongBoDoiTuongCuaHang(themChon.map(({ id, ten }) => ({ id, ten })))   // có mã đối tượng để ghi công nợ nội bộ
    toast(`Đã thêm ${themChon.length} cửa hàng vào ${dv.ten}`)
    xongViec()
  }

  // ---- đơn hàng
  let manDon = null
  if (man.v === 'don') {
    const { goi, cu, them: muaMoi, caDv } = man
    const doi = !!cu && !caDv
    const soDoi = conHan.length
    // Mỗi cửa hàng một dòng để đồng bộ sang Hermes theo cửa hàng (T1143)
    const cacDong = doi ? conHan : caDv ? [...dong, ...(muaMoi ? themChon : [])] : muaMoi ? themChon : daChon
    const trongDon = cacDong.length
    const them = doi ? 0 : caDv ? trongDon - conHan.length : muaMoi ? trongDon : daChon.filter(d => !(d.mua && d.con >= 0)).length
    // thứ tự cửa hàng của đơn vị: cửa hàng còn hạn và cửa hàng trong đơn theo danh sách, cửa hàng thêm mới xếp cuối. Từ cửa hàng thứ 4 giá ưu đãi (QD166)
    const idDon = new Set(cacDong.map(d => d.id))
    const xep = [...dong.filter(d => idDon.has(d.id) || (d.mua && d.con >= 0)), ...(muaMoi ? themChon : [])]
    // gia hạn không xét thứ tự: đơn vị có từ 4 cửa hàng đang còn hạn thì mọi cửa hàng gia hạn được giá ưu đãi, ít hơn thì giá gốc
    const giaHan = new Set(!doi && !caDv && !muaMoi ? daChon.filter(d => d.mua).map(d => d.id) : [])
    const giaHanUu = giaHan.size > 0 && conHan.length >= UU_DAI_TU
    const uuDai = new Set([...xep.slice(UU_DAI_TU - 1).map(d => d.id).filter(id => !giaHan.has(id)), ...(giaHanUu ? giaHan : [])])
    const r = tinhDon({
      goi, co: conHan.length, don: trongDon, them, uu: cacDong.filter(d => uuDai.has(d.id)).length, lanDau: !tungMua,
      ngay, buoi, coBuoi: doi || (!!caDv && tungMua), nam, ...ma,
    })
    const thoiHan = `${nam} năm${THANG_TANG[nam] ? ` + ${THANG_TANG[nam]} tháng` : ''}`
    const hanSauDoi = doi
      ? conHan.map(d => {
          const moiDoi = quyDoi(d.con, cu, goi, uuDai.has(d.id))
          return { id: d.id, ten: d.ten, goiCu: cu as GoiTraPhi | undefined, con: d.con, moiDoi, hanSau: hanDoiGoi(moiDoi, nam) }
        })
      : [
          ...(caDv ? dong.map(d => {
            const goiCu = d.mua && d.con >= 0 && s.goi !== 'S' ? s.goi as GoiTraPhi : undefined
            const moiDoi = goiCu ? quyDoi(d.con, goiCu, goi, uuDai.has(d.id)) : 0
            return { id: d.id, ten: d.ten, goiCu, con: goiCu ? d.con : 0, moiDoi, hanSau: goiCu ? hanDoiGoi(moiDoi, nam) : hanMoi(conThu ? thu.goi === goi ? thu.den : undefined : d.han, nam) }   // mua đúng gói đang thử thì cộng ngày thử còn lại
          }) : []),
          ...(muaMoi ? themChon.map(d => {
            const moiDoi = d.cu && d.con ? quyDoi(d.con, d.cu, goi, uuDai.has(d.id)) : 0
            return { id: d.id, ten: d.ten, goiCu: d.cu, con: d.con, moiDoi, hanSau: hanDoiGoi(moiDoi, nam) }
          }) : []),
        ]
    const mang = hanSauDoi.filter(d => d.con > 0 && d.goiCu)   // cửa hàng có ngày cũ mang sang
    const coHetHan = !free && !conThu && dong.some(d => d.con < 0)

    const donMoi = (): DonTB => {
      const han: Record<string, string> = {}
      if (doi || caDv || muaMoi) for (const d of hanSauDoi) han[d.id] = d.hanSau
      else for (const d of daChon) han[d.id] = hanMoi(d.han, nam)
      const nd = doi ? `Đổi sang ${TEN_DAY_DU[goi]}, ${r.don} cửa hàng`
        : caDv ? `${s.goi !== 'S' && daMua ? 'Nâng cấp sang' : 'Mua mới'} ${TEN_DAY_DU[goi]}, ${r.don} cửa hàng`
        : muaMoi ? `Mua thêm ${r.don} cửa hàng ${TEN_DAY_DU[goi]}`
        : `${soGiaHan && soMua ? 'Mua hàng và gia hạn' : soGiaHan ? 'Gia hạn' : 'Mua mới'} ${r.don} cửa hàng ${TEN_DAY_DU[goi]}`
      return { ngay: congNgay(0), nd: nam > 1 ? `${nd}, ${nam} năm` : nd, tien: r.tra, ma: maDon(dv.mst),
        kq: { goi, han, ...(muaMoi && { them: themChon.map(c => ({ id: c.id, ten: c.ten, khuVuc: c.khuVuc, tu: roiTu(c.id) })) }) } }
    }
    const xong = () => {
      const don = donMoi()
      hoanTat(don, { thoiHan, email: hd.khongLay ? '' : hd.email, ds: cacDong.map(d => ({ id: d.id, ten: d.ten, han: don.kq!.han[d.id] })) })
    }

    manDon = (
      <div className="tbao-luong">
        <div className="row tbao-dau">
          {!laMobile && <button type="button" className="btn sm" onClick={() => moDs()}>← Danh sách cửa hàng</button>}
          {!laMobile && muaMoi && <button type="button" className="btn sm" onClick={() => setMan({ v: 'them' })}>Chọn lại cửa hàng</button>}
          {!laMobile && (free || doi || (!!caDv && !muaMoi && !free)) && <button type="button" className="btn sm" onClick={() => setMan({ v: 'goi', them: muaMoi })}>{free ? 'Chọn gói khác' : 'Xem lại 3 gói'}</button>}
        </div>
        <DonHang r={r} goi={goi} lanDau={!tungMua} ngay={ngay} setNgay={setNgay} buoi={buoi} setBuoi={setBuoi} ma={ma} setMa={setMa}
          hd={hd} setHd={setHd} nam={nam} setNam={setNam} khoaTra={!r.don} noiDung={noiDungCK(dv.mst)} onTao={() => taoDon(donMoi())} onXong={xong}
          dong={cacDong.map(d => (
            <tr key={d.id}>
              <td>{d.ten}</td>
              <td>{giaHan.has(d.id) ? 'Gia hạn' : 'Mua mới'}</td>
              <td>{GOI[goi].ten}</td>
              <td>{thoiHan}</td>
              <td className="num">{uuDai.has(d.id) ? <><b className="tbao-gia-uu">{vnd(r.giaUu)}</b><s className="tbao-goc">{vnd(r.goc)}</s></> : vnd(r.goc)}</td><td className="num">{vnd(uuDai.has(d.id) ? r.giaUu : r.goc)}</td>
            </tr>
          ))}
          chanTrai={!laMobile && mang.length > 0 && <button type="button" className="tbao-lk tbao-link" aria-expanded={xemHan}
            onClick={() => { setXemHan(!xemHan); setTimeout(() => document.getElementById('tbao-bang-han')?.scrollIntoView({ block: 'center' })) }}>{xemHan ? 'Ẩn bảng thời hạn mới' : 'Xem bảng thời hạn mới các cửa hàng'}</button>}
          duoiTong={(caDv || r.uu > 0 || doi || mang.length > 0) && <>
            {conThu && caDv && <p className="muted tbao-quydoi">{thu.goi === goi ? `Hạn mới đã cộng ${thu.con} ngày dùng thử còn lại.` : 'Hạn tính từ ngày mua, không cộng ngày dùng thử còn lại.'}</p>}
            {caDv && <p className="muted tbao-quydoi">Đơn tính cho cả {cacDong.length} cửa hàng của đơn vị{coHetHan ? ', kể cả cửa hàng đã hết hạn' : ''}.</p>}
            {r.uu > 0 && <p className="tbao-quydoi tbao-loi-uu">{r.uu} cửa hàng được giá ưu đãi ({giaHanUu ? `đơn vị có ${conHan.length} cửa hàng đang còn hạn` : `từ cửa hàng thứ ${UU_DAI_TU}`}), giảm {vnd(r.uu * (r.goc - r.giaUu))} so với giá gốc.</p>}
            {(doi || mang.length > 0) && <><p className="muted tbao-quydoi">
              {doi ? `Số ngày của gói ${TEN_DAY_DU[cu]} còn lại của ${soDoi}` : `Số ngày còn lại của ${mang.length}`} cửa hàng ({mang.reduce((t, d) => t + d.con, 0).toLocaleString('vi-VN')} ngày) được quy đổi thành {mang.reduce((t, d) => t + d.moiDoi, 0).toLocaleString('vi-VN')} ngày của gói {TEN_DAY_DU[goi]}.
            </p>
            {laMobile && <button type="button" className="tbao-lk tbao-link tbao-han-nut" aria-expanded={xemHan} onClick={() => setXemHan(!xemHan)}>{xemHan ? 'Ẩn thời hạn mới' : 'Xem thời hạn mới các cửa hàng'}</button>}
            {xemHan && laMobile && <ul className="tbao-ls-the">{hanSauDoi.map(d => <li key={d.id}>
              <span>{d.ten}{d.con > 0 && <small>Còn {d.con} ngày{d.goiCu && ` ${GOI[d.goiCu].ten}`}, quy đổi {d.moiDoi} ngày {GOI[goi].ten}</small>}</span><b>{d.hanSau}</b>
            </li>)}</ul>}
            {xemHan && !laMobile && (
              <div className="tbao-cuon" id="tbao-bang-han">
                <table className="tbl">
                  <thead><tr><th>Cửa hàng</th><th className="num">Còn lại {doi ? `gói ${GOI[cu].ten}` : 'gói cũ'}</th><th className="num">Quy đổi sang gói {GOI[goi].ten}</th><th>Hạn mới</th></tr></thead>
                  <tbody>{hanSauDoi.map(d => <tr key={d.id}><td>{d.ten}</td><td className="num">{d.con} ngày{!doi && d.con > 0 && d.goiCu && ` ${GOI[d.goiCu].ten}`}</td><td className="num">{d.moiDoi} ngày</td><td><b>{d.hanSau}</b></td></tr>)}</tbody>
                </table>
              </div>
            )}</>}
          </>} />
      </div>
    )
  }

  const theGiaHan = laMobile && moGiaHan && daMua && !free && !dayDu
  const dsThe = dong.filter(d => d.mua).sort((a, b) => a.con - b.con)
  const chonThe = dsThe.filter(d => chon.includes(d.id))

  // thẻ cửa hàng trên điện thoại, dùng ở màn gia hạn và màn Gói thuê bao
  // Standard: cửa hàng thêm sau lúc khởi tạo nằm đầu danh sách, có nút mở chi tiết ở danh mục Cửa hàng
  const chMoi = (id: string) => free && !!s.cnThem?.[s.donVi]?.some(c => c.id === id && !c.banDau)
  const theCuaHang = (d: typeof dong[number], coTich: boolean) => {
    const c = coTich && chon.includes(d.id)
    const { diaChi } = thongTinCh(d.id)
    const nhan = free ? 'Vô thời hạn' : !d.han ? TT[d.tt][0] : d.con < 0 ? 'Đã hết hạn' : chuCon(d.con)
    const mau = free ? 'ok' : !d.han ? TT[d.tt][1] : d.con < 0 ? 'err' : d.con <= NHAC_TRUOC ? 'warn' : 'ok'
    const nd = <span className="tbao-gh-nd">
      <b>{d.ten}{chMoi(d.id) && <span className="chip info tbao-moi">Mới</span>}</b>
      {diaChi && <small>{diaChi}</small>}
      <span className="tbao-gh-han">
        <span className={`chip ${mau}`}>{nhan}</span>
        {!free && d.han && <small>Hạn dùng {d.han}</small>}
        {chMoi(d.id) && <button type="button" className="tbao-lk tbao-link tbao-kt" onClick={() => nav(`/app/danh-muc/cua-hang?mo=${d.id}`)}>Kiểm tra cấu hình chi tiết</button>}
      </span>
    </span>
    return coTich ? (
      <label key={d.id} className={`tbao-gh-the${c ? ' on' : ''}`}>
        <input type="checkbox" checked={c} onChange={() => setChon(c ? chon.filter(x => x !== d.id) : [...chon, d.id])} />
        {nd}
      </label>
    ) : <div key={d.id} className="tbao-gh-the tinh">{nd}</div>
  }
  const dongXep = free ? [...dong].sort((a, b) => Number(chMoi(b.id)) - Number(chMoi(a.id))) : [...dong].sort((a, b) => a.con - b.con)
  const dongHien = het ? dongXep : dongXep.slice(0, SO_THE)
  // chọn gói ở phần giới thiệu ba gói: như web, đang dùng Standard thì ra đơn hàng, gói khác thì xem ghi chú rồi xác nhận
  const chonGoiMobile = (g: Goi) => {
    if (free && g !== 'S') moDon(g, undefined, undefined, true)
    else { setXem(g); setTuDs(true); setMan({ v: 'goi' }) }
  }
  const nutThem = {
    mienPhi: !themChon.length || themChon.some(c => c.con > 0),
    mua: () => { if (s.goi === 'S') { setXem(null); setMan({ v: 'goi', them: true }) } else muaThem(s.goi) },
  }

  // ---- ghi chú khi đổi gói
  const ghiChu = !free && xem && xem !== 'S' && (
    <div className="note" role="status"><span>
      <b>{GOIS.indexOf(xem) > GOIS.indexOf(s.goi) ? 'Chuyển lên' : 'Chuyển sang'} {TEN_DAY_DU[xem]}</b><br />
      {xem === 'PL' ? <>
        Gói Plus chỉ dành cho hộ kinh doanh áp dụng Thông tư 152/2025/TT-BTC hoặc doanh nghiệp siêu nhỏ áp dụng Thông tư 58/2026/TT-BTC.<br />
        {conThu ? 'Hạn tính từ ngày mua, không cộng ngày dùng thử còn lại.' : 'Thời gian còn lại của gói Pro được quy đổi thành ngày sử dụng gói Plus.'}<br />
        Nếu đơn vị đáp ứng điều kiện trên, vui lòng bấm <b>Xác nhận thay đổi</b>.
      </> : <>
        Gói Pro dành cho doanh nghiệp làm kế toán theo Thông tư 133/2016/TT-BTC hoặc Thông tư 99/2025/TT-BTC; chế độ kế toán mới áp dụng theo mốc đầu năm.<br />
        {conThu ? 'Hạn tính từ ngày mua, không cộng ngày dùng thử còn lại.' : 'Thời gian còn lại của gói Plus được quy đổi thành ngày sử dụng gói Pro.'}<br />
        Nếu đơn vị đã sẵn sàng, vui lòng bấm <b>Xác nhận thay đổi</b>.
      </>}
    </span></div>
  )

  // ---- tải màn, lỗi tải: bật từ bảng Trạng thái thử
  const tai = phien.thuMan?.taiGoi
  if (tai) return (
    <div className="page gtb-page ht-trang tbao" aria-busy={tai === 'tai'}>
      <h1 className="sr-only">{sc.ten || 'Gói thuê bao'}</h1>
      {tai === 'tai' ? <div role="status" className="tbao-cho"><p className="tbao-dang-tai"><i aria-hidden="true" />Đang tải thông tin gói thuê bao</p>{[0, 1, 2].map(i => <div key={i} className="card" />)}</div>
        : <section className="card tbao-loi-tai" role="alert"><Icon n="alert" /><b>Chưa tải được thông tin gói thuê bao</b>
          <span className="muted">Kiểm tra kết nối mạng rồi thử lại.</span>
          <button type="button" className="btn acc" onClick={() => {
            set({ thuMan: { ...phien.thuMan, taiGoi: 'tai' } })
            setTimeout(() => set({ thuMan: { ...phien.thuMan, taiGoi: undefined } }), 800)
          }}>Thử lại</button></section>}
    </div>
  )

  return (
    <div className={`page gtb-page ht-trang tbao${(theGiaHan && man.v === 'ds') || (laMobile && (man.v === 'them' || (man.v === 'goi' && !!ghiChu && !man.them))) ? ' tbao-gh' : ''}`}>
      <h1 className="sr-only">{sc.ten || 'Gói thuê bao'}</h1>
      {goc && man.v !== 'don' && <div className="note" role="status"><span>Bạn đang trải nghiệm gói {TEN_DAY_DU[phien.goi]}. Màn này vẫn theo gói đang dùng.{' '}
        <button type="button" className="tbao-lk tbao-link" onClick={() => set(traiNghiemGoi(phien, goc.goi))}>Quay về gói {GOI[goc.goi].ten}</button></span></div>}

      {cho && (man.v === 'ds' || man.v === 'goi' || man.v === 'them') && <div className="note warn tbao-don-cho" role="status">
        <span><Icon n={cho.tt === 'tra' ? 'clock' : 'receipt'} className="ic sm" />{chuDonCho(cho)}.</span>
        {cho.tt === 'cho' && <span className="tbao-nut">
          <button type="button" className="btn sm" onClick={() => setHoiHuy(true)}>Huỷ đơn</button>
          <button type="button" className="btn sm acc" onClick={() => setMan({ v: 'tra' })}>Thanh toán tiếp</button>
        </span>}
      </div>}
      {man.v === 'tra' && cho && <ThanhToanTiep don={cho} noiDung={noiDungCK(dv.mst)} onDong={laMobile ? undefined : () => moDs()} onHuy={() => setHoiHuy(true)} onXong={() => hoanTat(cho)} />}
      {man.v === 'train' && (
        <Training hdDau={hdMacDinh} onDong={laMobile ? undefined : () => moDs()}
          onTao={(n, tien) => taoDon(donHoTro(n, tien))} onXong={(n, tien) => hoanTat(donHoTro(n, tien))} />
      )}
      {manDon}
      {man.v === 'xong' && <XacNhanThanhToan don={man.don} onGoi={() => xongViec(true)} onTrangChu={() => nav('/app/trang-chu/tong-quan', { replace: true })} />}
      {man.v === 'goi' && laMobile && ghiChu && !man.them && <>
        <section className="card tbao-the tbao-doi">
          <b>Xác nhận thay đổi dịch vụ</b>
          <div className="tn-nc-goi">
            <div><small>Gói đang dùng</small><b>{TEN_DAY_DU[s.goi]}</b></div>
            <Icon n="chevr" />
            <div className="moi"><small>Gói dịch vụ mới</small><b>{TEN_DAY_DU[xem!]}</b></div>
          </div>
          {ghiChu}
        </section>
        <div className="tbao-gh-chan"><button type="button" className="btn acc" onClick={xacNhanDoi}>Xác nhận thay đổi</button></div>
      </>}
      {man.v === 'goi' && !(laMobile && ghiChu && !man.them) && <>
        <div className="tbao-dau-goi">{!laMobile && <button type="button" className="btn sm" onClick={() => man.them ? setMan({ v: 'them' }) : moDs()}>← {man.them ? 'Chọn cửa hàng' : 'Danh sách cửa hàng'}</button>}
          {!free && <h2>Lựa chọn gói thuê bao mới</h2>}</div>
        {free && <p className="tbao-nhac">Chọn gói cho cả <b>{dong.length + themChon.length} cửa hàng</b> (gồm {dong.length} cửa hàng hiện tại và {themChon.length} cửa hàng thêm mới).</p>}
        <CacGoi dangDung={s.goi} chon={xem} onChon={chonGoi} anTieuDe={!free} />
        {ghiChu && <div className="tbao-day">{ghiChu}
          {!man.them && <button type="button" className="btn acc" onClick={xacNhanDoi}>Xác nhận thay đổi</button>}</div>}
      </>}

      {man.v === 'them' && laMobile && <>
        <div className="tbao-gh-dau">
          <b>{tenThem}</b>
          {chuaGan.length > 1 && <button type="button" className="tbao-lk tbao-link" onClick={() => setChonThem(themChon.length === chuaGan.length ? [] : chuaGan.map(c => c.id))}>{themChon.length === chuaGan.length ? 'Bỏ chọn' : 'Chọn tất cả'}</button>}
        </div>
        <p className="muted tbao-them-phu">{chuaGan.length ? 'Các cửa hàng chưa thuộc mã số thuế nào.' : 'Không còn cửa hàng nào chưa thuộc mã số thuế.'}</p>
        <div className="tbao-gh-ds">{chuaGan.map(d => {
          const c = chonThem.includes(d.id)
          return (
            <label key={d.id} className={`tbao-gh-the${c ? ' on' : ''}`}>
              <input type="checkbox" checked={c} onChange={() => setChonThem(c ? chonThem.filter(x => x !== d.id) : [...chonThem, d.id])} />
              <span className="tbao-gh-nd">
                <b>{d.ten}</b>
                <small>Mã điểm {d.posId ?? d.id}{d.cu && ` · ${TEN_DAY_DU[d.cu]}`}</small>
                <span className="tbao-gh-han">
                  <span className={`chip ${!d.han ? '' : d.con > 0 ? 'ok' : 'err'}`}>{!d.han ? 'Chưa dùng gói nào' : d.con > 0 ? `Còn ${d.con} ngày` : 'Đã hết hạn'}</span>
                  {d.han && <small>Hạn dùng {d.han}</small>}
                </span>
              </span>
            </label>
          )
        })}</div>
        {free && themChon.some(c => c.con > 0) && <div className="note tbao-them-luu" role="status"><span>
          {themChon.filter(c => c.con > 0).map(c => `${c.ten} còn ${c.con} ngày gói ${GOI[c.cu!].ten}`).join(', ')}. Thêm vào gói Standard thì không dùng được số ngày này.
          <button type="button" className="tbao-lk tbao-link" onClick={nutThem.mua}>Mua gói trả phí để giữ số ngày</button>
        </span></div>}
        {chuaGan.length > 0 && <div className="tbao-gh-chan">
          <span>Đã chọn <b>{themChon.length}</b> cửa hàng</span>
          {free ? <button type="button" className="btn acc" disabled={!themChon.length} onClick={themMienPhi}>Thêm</button>
            : <button type="button" className="btn acc" disabled={!themChon.length || !!khoaMua} title={khoaMua || undefined} onClick={nutThem.mua}>Mua hàng</button>}
        </div>}
      </>}

      {man.v === 'them' && !laMobile && <>
        <div><button type="button" className="btn sm" onClick={() => moDs()}>← Danh sách cửa hàng</button></div>
        <section className="card tbao-the">
          <b><Icon n="store" className="ic sm" /> {tenThem}: cửa hàng chưa thuộc mã số thuế nào</b>
          {chuaGan.length === 0 ? <p className="muted">Không còn cửa hàng nào chưa thuộc mã số thuế.</p> : <div className="tbao-cuon">
            <table className="tbl">
              <thead><tr>
                <th className="chk"><input type="checkbox" aria-label="Chọn tất cả cửa hàng chưa thuộc mã số thuế" checked={themChon.length === chuaGan.length}
                  onChange={e => setChonThem(e.target.checked ? chuaGan.map(c => c.id) : [])} /></th>
                <th>Mã điểm</th><th>Tên cửa hàng</th><th>Gói dịch vụ</th><th>Ngày hết hạn</th>
              </tr></thead>
              <tbody>
                {chuaGan.map(d => {
                  const c = chonThem.includes(d.id)
                  return (
                    <tr key={d.id}>
                      <td className="chk"><input type="checkbox" aria-label={`Chọn ${d.ten}`} checked={c} onChange={() => setChonThem(c ? chonThem.filter(x => x !== d.id) : [...chonThem, d.id])} /></td>
                      <td>{d.posId ?? d.id}</td>
                      <td>{d.ten}</td>
                      <td>{d.cu ? TEN_DAY_DU[d.cu] : <span className="muted">Chưa dùng</span>}</td>
                      <td>{d.han ? <>{d.han} {d.con > 0 ? <span className="muted">(còn {d.con} ngày)</span> : <span className="chip err">Đã hết hạn</span>}</> : <span className="muted">–</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>}
          {chuaGan.length > 0 && <div className="row tbao-dau tbao-mua">
            <span className="muted">{themChon.length ? `Đã chọn ${themChon.length} cửa hàng` : 'Tích cửa hàng cần mua'}{free && themChon.some(c => c.con > 0) && '. Cửa hàng còn hạn gói trả phí thì chọn Mua hàng để giữ số ngày còn lại.'}</span>
            <div className="tbao-nut tbao-phai">
              {free && <button type="button" className="btn" disabled={nutThem.mienPhi} onClick={themMienPhi}>Thêm vào gói Standard</button>}
              <button type="button" className={`btn${themChon.length ? ' acc' : ''}`} disabled={!themChon.length || !!khoaMua} title={khoaMua || undefined} onClick={nutThem.mua}>Mua hàng</button>
            </div>
            {khoaMua && <small className="tbao-ly-do">{khoaMua}.</small>}
          </div>}
        </section>
      </>}

      {man.v === 'ds' && theGiaHan && <>
        <div className="tbao-gh-dau">
          <b>Chọn cửa hàng cần gia hạn</b>
          <button type="button" className="tbao-lk tbao-link" onClick={() => setDayDu(true)}>Quản lý cửa hàng</button>
        </div>
        <div className="tbao-gh-ds" data-hd="hanCuaHang">{dsThe.map(d => theCuaHang(d, true))}</div>
        <div className="tbao-gh-chan" data-hd="giaHan">
          <span>Đã chọn <b>{chonThe.length}</b> cửa hàng</span>
          <button type="button" className="btn acc" disabled={!chonThe.length || !!khoaMua} title={khoaMua || undefined} onClick={() => { setChon(chonThe.map(d => d.id)); moDon(s.goi as GoiTraPhi) }}>Gia hạn</button>
        </div>
      </>}

      {man.v === 'ds' && !theGiaHan && laMobile && <>
        <section className="card tbao-ct" data-hd="hienTai">
          <div className="tbao-ct-logo"><Logo cao={30} /><Pk g={s.goi} /></div>
          <b className="tbao-ct-ten">{dv.ten}</b>
          <dl>
            <div><dt>Mã số thuế</dt><dd>{dv.mst || '–'}</dd></div>
            <div><dt>Chế độ kế toán</dt><dd>{cheDoHienTai(s).soHieu}</dd></div>
            <div><dt>Số cửa hàng</dt><dd>{dong.length}</dd></div>
            {thu && <div><dt>Dùng thử</dt><dd>{chuCon(thu.con)}, đến {thu.den}</dd></div>}
          </dl>
          <div className="tbao-ct-nut">
            {!free && <button type="button" disabled={!!khoaCho} onClick={() => setHoi(true)}><Icon n="swap" /><span>Thay đổi dịch vụ</span></button>}
            <button type="button" disabled={!free && !!khoaCho} onClick={() => { setChonThem([]); setMan({ v: 'them' }) }}><Icon n="store" /><span>{tenThem}</span></button>
            <button type="button" disabled={!!khoaCho} onClick={() => setMan({ v: 'train' })}><Icon n="book" /><span>Mua phí hỗ trợ thêm</span></button>
          </div>
        </section>

        <section className="tbao-ch">
          <div className="tbao-gh-dau">
            <b>Danh sách cửa hàng ({dong.length})</b>
            {daMua && toiHan.length > 0 && <button type="button" className="tbao-lk tbao-link" onClick={() => { setChon(toiHan.map(d => d.id)); if (toiHan.length > SO_THE) setHet(true) }}>Chọn {toiHan.length} cần gia hạn</button>}
          </div>
          <div className="tbao-gh-ds" data-hd="hanCuaHang">{dongHien.map(d => theCuaHang(d, daMua))}</div>
          {dong.length > SO_THE && <button type="button" className="btn tbao-ch-them" aria-expanded={het} onClick={() => setHet(!het)}>{het ? 'Thu gọn' : `Xem tất cả ${dong.length} cửa hàng`}</button>}
          {!free && <div className="tbao-gh-chan" data-hd="giaHan">
            {daMua ? <>
              <span>Đã chọn <b>{daChon.length}</b> cửa hàng</span>
              <button type="button" className="btn acc" disabled={!daChon.length || !!khoaMua} title={khoaMua || undefined} onClick={() => moDon(s.goi as GoiTraPhi)}>{daChon.length ? nhanNut : 'Gia hạn'}</button>
            </> : <button type="button" className="btn acc" disabled={!!khoaMua} onClick={() => moDon(s.goi as GoiTraPhi, undefined, undefined, true)}>Mua {GOI[s.goi].ten} cho {dong.length} cửa hàng</button>}
          </div>}
        </section>

        <div data-hd={free ? 'giaHan' : undefined}><CacGoi dangDung={s.goi} chon={null} onChon={chonGoiMobile} /></div>

        {!free && tb.don.length > 0 && <details className="card tbao-the tbao-ls">
          <summary><b><Icon n="receipt" className="ic sm" /> Lịch sử đơn hàng</b><span className="muted">{tb.don.length} đơn</span></summary>
          <ul className="tbao-ls-the">{tb.don.map((d, i) => <li key={i}><span>{d.nd}<small>{d.ngay} · {TT_DON[d.tt ?? 'xong'][0]}</small></span><b>{d.tien.toLocaleString('vi-VN')} đ</b></li>)}</ul>
        </details>}
        <a className="btn tbao-goi-dien" href="tel:19004766"><Icon n="help" className="ic sm" /> Cần hỗ trợ, gọi 1900 4766</a>
      </>}

      {man.v === 'ds' && !theGiaHan && !laMobile && <>
        <section className="card tbao-hien" data-hd="hienTai">
          <div className="tbao-hien-chu">
            <h2 className="tbao-hien-ten"><Logo cao={28} /><Pk g={s.goi} /><span>· {dv.ten}</span></h2>
            <span className="muted">MST {dv.mst} · {cheDoHienTai(s).soHieu} · {dong.length} cửa hàng{thu && ` · dùng thử ${chuCon(thu.con).toLowerCase()} (đến ${thu.den})`}</span>
          </div>
          <div className="tbao-nut">
            {!free && <button type="button" className="btn" disabled={!!khoaCho} title={khoaCho || undefined} onClick={() => setHoi(true)}><Icon n="swap" className="ic sm" /> Thay đổi gói dịch vụ</button>}
            <button type="button" className="btn" disabled={!free && !!khoaCho} title={free ? undefined : khoaCho || undefined} onClick={() => { setChonThem([]); setMan({ v: 'them' }) }}><Icon n="store" className="ic sm" /> {tenThem}</button>
            <button type="button" className="btn" disabled={!!khoaCho} title={khoaCho || undefined} onClick={() => setMan({ v: 'train' })}><Icon n="book" className="ic sm" /> Mua phí hỗ trợ thêm</button>
          </div>
        </section>

        <section className="card tbao-the" data-hd="hanCuaHang">
          <div className="row tbao-dau">
            <b><Icon n="store" className="ic sm" /> Danh sách cửa hàng</b>
            <div className="seg tbao-phai">
              {boLoc.map(([k, t]) => <button type="button" key={k} className={loc === k ? 'on' : ''} onClick={() => { setLoc(k); setHet(false) }}>{t} {dong.filter(locDong[k]).length}</button>)}
            </div>
          </div>
          {canhBaoHan.length > 0 && <p className="tbao-canh" role="status">
            <Icon n="alert" className="ic sm" />
            <span>{canhBaoHan.map(([ds, t], i) => <span key={t}>{i > 0 && ', '}<b>{ds.length}</b> cửa hàng {t}</span>)}.</span>
          </p>}
          <div className="tbao-cuon">
            <table className="tbl">
              <thead><tr>
                {daMua && <th className="chk"><input type="checkbox" aria-label="Chọn tất cả cửa hàng đang hiện" checked={hien.length > 0 && hien.every(d => chon.includes(d.id))}
                  onChange={e => setChon(e.target.checked ? [...new Set([...chon, ...hien.map(d => d.id)])] : chon.filter(x => !hien.some(d => d.id === x)))} /></th>}
                <th className="tbao-hep">Mã cửa hàng</th><th>POS ID</th><th className="tbao-ten">Cửa hàng</th><th>Địa chỉ</th><th>Trạng thái</th><th className="tbao-hep">Tình trạng</th><th>Hạn dùng</th>
              </tr></thead>
              <tbody>
                {hien.map(d => {
                  const c = chon.includes(d.id)
                  const tt = thongTinCh(d.id)
                  return (
                    <tr key={d.id}>
                      {daMua && <td className="chk"><input type="checkbox" aria-label={`Chọn ${d.ten}`} checked={c} onChange={() => setChon(c ? chon.filter(x => x !== d.id) : [...chon, d.id])} /></td>}
                      <td className="code">{tt.ma}</td>
                      <td className="code">{tt.posId}</td>
                      <td>{d.ten}</td>
                      <td className="tbao-dia-chi">{tt.diaChi || <span className="muted">–</span>}</td>
                      <td><span className={`chip ${TT[d.tt][1]}`}>{TT[d.tt][0]}</span></td>
                      <td>{free ? 'Vô thời hạn' : !d.han ? <span className="muted">–</span> : d.con < 0 ? <span className="chip err">Đã hết hạn</span>
                        : <span className={d.con <= NHAC_TRUOC ? 'chip warn' : ''}>{chuCon(d.con)}</span>}</td>
                      <td>{d.han ?? <span className="muted">–</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="row tbao-dau">
            <span className="muted">Đang hiện {hien.length}/{loc2.length} cửa hàng</span>
            {loc2.length > SO_DONG && <button type="button" className="btn sm tbao-phai" aria-expanded={het} onClick={() => setHet(!het)}>{het ? 'Thu gọn' : `Xem tất cả ${loc2.length} cửa hàng`}</button>}
          </div>
          <div className="row tbao-dau tbao-mua" data-hd="giaHan">
            {!daMua ? (
              free ? <span className="muted">Chọn gói bên dưới để nâng cấp cả đơn vị ({dong.length} cửa hàng)</span> : <>
                <span className="muted">Mua thuê bao áp dụng cho cả {dong.length} cửa hàng của đơn vị</span>
                <div className="tbao-nut tbao-phai">
                  <button type="button" className="btn acc" disabled={!!khoaMua} title={khoaMua || undefined} onClick={() => moDon(s.goi as GoiTraPhi, undefined, undefined, true)}>Mua {GOI[s.goi].ten} cho cả đơn vị ({dong.length} cửa hàng)</button>
                </div>
              </>
            ) : <>
              <span className="muted">{khoaMua ? `${khoaMua}.` : chon.length ? `Đã chọn ${chon.length} cửa hàng` : 'Tích cửa hàng để mua hoặc gia hạn'}</span>
              <div className="tbao-nut tbao-phai">
                {toiHan.length > 0 && <button type="button" className="btn" onClick={() => { setChon(toiHan.map(d => d.id)); setLoc('all'); setHet(true) }}><Icon n="clock" className="ic sm" /> Chọn {toiHan.length} cửa hàng cần gia hạn</button>}
                <button type="button" className={`btn${chon.length ? ' acc' : ''}`} disabled={!chon.length || !!khoaMua} title={khoaMua || undefined} onClick={() => moDon(s.goi as GoiTraPhi)}>{nhanNut}</button>
              </div>
            </>}
          </div>
        </section>

        {free && <CacGoi dangDung="S" chon={xem} onChon={chonGoi} />}

        {!free && tb.don.length > 0 && (
          <details className="card tbao-the tbao-ls">
            <summary>
              <b><Icon n="receipt" className="ic sm" /> Lịch sử đơn hàng</b>
              <span className="muted">{tb.don.length} đơn · gần nhất {tb.don[0].ngay}, {tb.don[0].tien.toLocaleString('vi-VN')} đ</span>
            </summary>
            <div className="tbao-cuon">
              <table className="tbl">
                <thead><tr><th>Ngày</th><th>Nội dung</th><th className="num">Số tiền</th><th>Trạng thái</th></tr></thead>
                <tbody>
                  {tb.don.map((d, i) => <tr key={i}><td>{d.ngay}</td><td>{d.nd}</td><td className="num">{d.tien.toLocaleString('vi-VN')} đ</td><td><span className={`chip ${TT_DON[d.tt ?? 'xong'][1]}`}>{TT_DON[d.tt ?? 'xong'][0]}</span></td></tr>)}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </>}

      {hoiHuy && cho && (
        <div className="tn-nen" onClick={() => setHoiHuy(false)}>
          <div className="card tn-hop tn-nc" role="dialog" aria-modal="true" aria-labelledby="tbao-huy-td" onClick={e => e.stopPropagation()}>
            <div className="tn-nc-dau"><span className="tn-nc-ic"><Icon n="receipt" /></span><h3 id="tbao-huy-td">Huỷ đơn {cho.ma}?</h3></div>
            <p>{cho.nd}, {vnd(cho.tien)}.</p>
            <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Nếu bạn đã chuyển khoản thì đừng vội huỷ. Gọi {TONG_DAI} để được hỗ trợ.</span></p>
            <div className="tn-nut">
              <button type="button" className="btn" onClick={() => setHoiHuy(false)}>Không</button>
              <button type="button" className="btn acc" onClick={huyDon}>Huỷ đơn</button>
            </div>
          </div>
        </div>
      )}

      {canhBao && (
        <div className="gtb-overlay" onClick={() => setCanhBao(null)}>
          <div className="card gtb-dialog" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="gtb-dialog-header"><h3 style={{ margin: 0, fontSize: 17 }}>{tenThem}</h3></div>
            <div className="gtb-dialog-body tbao-hoi">
              {themChon.filter(c => c.cu && c.con > 0).map(c => c.cu === canhBao
                ? <p key={c.id}>Hạn dùng còn lại của cửa hàng <b>{c.ten}</b> ({c.con} ngày) sẽ được tiếp tục cộng vào để sử dụng tiếp.</p>
                : <p key={c.id}>Cửa hàng <b>{c.ten}</b> đang thuộc gói {TEN_DAY_DU[c.cu!]}. Bạn có muốn mua và quy đổi số ngày còn lại ({c.con} ngày) sang gói {TEN_DAY_DU[canhBao]} của <b>{dv.ten}</b> không?</p>)}
            </div>
            <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={() => setCanhBao(null)}>Không tiếp tục</button>
              <button type="button" className="btn acc" onClick={() => { moDon(canhBao, undefined, true, !daMua); setCanhBao(null) }}>Tiếp tục</button>
            </div>
          </div>
        </div>
      )}

      {hoi && (
        <div className="tn-nen" onClick={() => setHoi(false)}>
          <div className="card tn-hop tn-nc" role="dialog" aria-modal="true" aria-labelledby="tbao-doi-td" onClick={e => e.stopPropagation()}>
            <div className="tn-nc-dau"><span className="tn-nc-ic"><Icon n="swap" /></span><h3 id="tbao-doi-td">Thay đổi gói dịch vụ?</h3></div>
            <div className="tn-nc-goi">
              <div><small>Gói đang dùng</small><b>{TEN_DAY_DU[s.goi]}</b></div>
              <Icon n="chevr" />
              <div className="moi"><small>Gói dịch vụ mới</small><b>Chọn ở bước sau</b></div>
            </div>
            <p>Sau khi thay đổi dịch vụ, toàn bộ cửa hàng của <b>{dv.ten}</b>{dv.mst && ` (MST ${dv.mst})`} sẽ chuyển từ gói <b>{TEN_DAY_DU[s.goi]}</b> sang gói dịch vụ mới.</p>
            <p>Bạn có thể phải cài đặt lại một số dữ liệu cho phù hợp.</p>
            <p className="tn-nc-luu"><Icon n="alert" className="ic sm" /><span>Bạn cần gia hạn thuê bao theo gói mới để được hỗ trợ.</span></p>
            <div className="tn-nut">
              <button type="button" className="btn" onClick={() => setHoi(false)}>Không tiếp tục</button>
              <button type="button" className="btn acc" onClick={() => { setHoi(false); setXem(null); setTuDs(false); setMan({ v: 'goi' }) }}>Tiếp tục</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
