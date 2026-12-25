// Lõi dữ liệu mẫu và công thức tính khấu hao tài sản cố định (T1126).

export type KyTs = { thang: number; nam: number }

export interface TaiSan {
  ma: string
  ten: string
  loai: string
  dvt: string
  soLuong: number
  ngayTang: string
  ngayKh: string
  nguyenGia: number
  soThang: number
  ch: string
  tkNg?: string
  tkHm?: string
  tkCp?: string
  haoMonDau?: number   // tài sản dùng từ trước: phần đã hao mòn khi nhập thẻ
  lyDo?: string
  soHieu?: string
  nguoiDung?: string
  boPhan?: string
  ngayMua?: string
  hoaDon?: string
  dienGiai?: string
  nuocSx?: string
  namSx?: string
}

export type BienDong =
  | { kieu: 'dg'; ma: string; so: string; ngay: string; conLaiMoi: number; soThangMoi: number }
  | { kieu: 'dc'; ma: string; so: string; ngay: string; chMoi: string }
  | { kieu: 'ngung'; ma: string; so: string; ngay: string; ngayLai?: string }
  | { kieu: 'tl'; ma: string; so: string; ngay: string }

export interface KhThang {
  ma: string
  tien: number
  theoCh: { ch: string; tien: number }[]
}

export const TAI_SAN_MAU: TaiSan[] = [
  {
    ma: 'TS001',
    ten: 'Hệ thống bếp công nghiệp Lê Lợi',
    loai: 'MMTB',
    dvt: 'bộ',
    soLuong: 1,
    ngayTang: '01/06/2025',
    ngayKh: '01/06/2025',
    nguyenGia: 486_000_000,
    soThang: 48,
    ch: 'q1',
  },
  {
    ma: 'TS002',
    ten: 'Tủ đông 1.500 lít',
    loai: 'MMTB',
    dvt: 'cái',
    soLuong: 1,
    ngayTang: '11/04/2024',
    ngayKh: '11/04/2024',
    nguyenGia: 90_500_000,
    soThang: 36,
    ch: 'q1',
  },
  {
    ma: 'TS003',
    ten: 'Máy pha cà phê La Marzocco',
    loai: 'MMTB',
    dvt: 'cái',
    soLuong: 1,
    ngayTang: '01/08/2025',
    ngayKh: '01/08/2025',
    nguyenGia: 267_000_000,
    soThang: 36,
    ch: 'q5',
  },
  {
    ma: 'TS004',
    ten: 'Hệ thống điều hoà Thảo Điền',
    loai: 'MMTB',
    dvt: 'hệ thống',
    soLuong: 1,
    ngayTang: '03/06/2026',
    ngayKh: '03/06/2026',
    nguyenGia: 216_000_000,
    soThang: 60,
    ch: 'td',
  },
  {
    ma: 'TS005',
    ten: 'Xe tải giao hàng 1,5 tấn',
    loai: 'PTVT',
    dvt: 'chiếc',
    soLuong: 1,
    ngayTang: '08/04/2025',
    ngayKh: '08/04/2025',
    nguyenGia: 546_800_000,
    soThang: 72,
    ch: 'td',
  },
]

interface Ngay {
  d: number
  m: number
  y: number
}

interface SuKienNgay {
  ngaySo: number
  thuTu: number
  loai: 'dc' | 'dg' | 'ngung' | 'lai' | 'tl'
  chMoi?: string
  conLaiMoi?: number
  soThangMoi?: number
}

interface TrangThaiChay {
  nguyenGia: number
  gia: number
  soThang: number
  haoMon: number
  conLai: number
  ch: string
  dangNgung: boolean
  daTl: boolean
}

function parseNgay(s: string): Ngay {
  const parts = s.split('/')
  return {
    d: Number(parts[0]),
    m: Number(parts[1]),
    y: Number(parts[2]),
  }
}

function ngayThanhSo(n: Ngay): number {
  return n.y * 10000 + n.m * 100 + n.d
}

function soNgayTrongThang(m: number, y: number): number {
  return new Date(y, m, 0).getDate()
}

function kyThanhSo(k: KyTs): number {
  return k.nam * 12 + k.thang
}

function kyTruoc(k: KyTs): KyTs {
  if (k.thang === 1) return { thang: 12, nam: k.nam - 1 }
  return { thang: k.thang - 1, nam: k.nam }
}

function kyTiep(k: KyTs): KyTs {
  if (k.thang === 12) return { thang: 1, nam: k.nam + 1 }
  return { thang: k.thang + 1, nam: k.nam }
}

function fmtKy(k: KyTs): string {
  const mm = k.thang < 10 ? `0${k.thang}` : `${k.thang}`
  return `${mm}/${k.nam}`
}

function thuTuSuKien(loai: SuKienNgay['loai']): number {
  if (loai === 'lai') return 1
  if (loai === 'dc') return 2
  if (loai === 'dg') return 3
  if (loai === 'ngung') return 4
  return 5
}

function taoSuKien(ma: string, bd: BienDong[]): SuKienNgay[] {
  const ds: SuKienNgay[] = []
  for (const b of bd) {
    if (b.ma !== ma) continue
    const ngaySo = ngayThanhSo(parseNgay(b.ngay))
    if (b.kieu === 'dc') {
      ds.push({ ngaySo, thuTu: thuTuSuKien('dc'), loai: 'dc', chMoi: b.chMoi })
    } else if (b.kieu === 'dg') {
      ds.push({
        ngaySo,
        thuTu: thuTuSuKien('dg'),
        loai: 'dg',
        conLaiMoi: b.conLaiMoi,
        soThangMoi: b.soThangMoi,
      })
    } else if (b.kieu === 'ngung') {
      ds.push({ ngaySo, thuTu: thuTuSuKien('ngung'), loai: 'ngung' })
      if (b.ngayLai && b.ngayLai.trim() !== '') {
        ds.push({
          ngaySo: ngayThanhSo(parseNgay(b.ngayLai)),
          thuTu: thuTuSuKien('lai'),
          loai: 'lai',
        })
      }
    } else if (b.kieu === 'tl') {
      ds.push({ ngaySo, thuTu: thuTuSuKien('tl'), loai: 'tl' })
    }
  }
  ds.sort((a, b) => a.ngaySo - b.ngaySo || a.thuTu - b.thuTu)
  return ds
}

function apSuKienDauNgay(st: TrangThaiChay, sk: SuKienNgay): void {
  if (sk.loai === 'lai') {
    st.dangNgung = false
  } else if (sk.loai === 'dc' && sk.chMoi !== undefined) {
    st.ch = sk.chMoi
  } else if (sk.loai === 'dg' && sk.conLaiMoi !== undefined && sk.soThangMoi !== undefined) {
    st.nguyenGia = st.nguyenGia + (sk.conLaiMoi - st.conLai)
    st.conLai = sk.conLaiMoi
    st.gia = sk.conLaiMoi
    st.soThang = sk.soThangMoi
  } else if (sk.loai === 'ngung') {
    st.dangNgung = true
  }
}

function tinhMotThang(
  st: TrangThaiChay,
  suKien: SuKienNgay[],
  idxRef: { idx: number },
  ngayKhSo: number,
  thang: number,
  nam: number,
  denNgay: number,
): { tien: number; theoCh: { ch: string; tien: number }[] } {
  const soNgayThang = soNgayTrongThang(thang, nam)
  const gioiHan = Math.min(denNgay, soNgayThang)

  interface NgayHoatDong {
    gia: number
    soThang: number
    ch: string
  }

  const ngayHd: NgayHoatDong[] = []
  let coTlTrongThang = false
  let coNgungTrongThang = false

  let tongThang = 0
  const mapCh = new Map<string, number>()

  // Trích cho các ngày đã gom vào ngayHd. Gọi trước khi đánh giá lại giữa tháng, để còn lại cũ đã trừ phần các ngày trước đó
  const chot = (hetThang: boolean) => {
    // Gom các ngày có cùng cặp (gia, soThang) thành từng khối, rồi tách theo cửa hàng để tổng khối không đổi khi điều chuyển.
    interface DoanCh {
      ch: string
      days: number
    }
    interface KhoiMuc {
      gia: number
      soThang: number
      tongNgay: number
      doan: DoanCh[]
    }

    const khoi: KhoiMuc[] = []
    for (const item of ngayHd) {
      const cuoi = khoi[khoi.length - 1]
      if (!cuoi || cuoi.gia !== item.gia || cuoi.soThang !== item.soThang) {
        khoi.push({
          gia: item.gia,
          soThang: item.soThang,
          tongNgay: 1,
          doan: [{ ch: item.ch, days: 1 }],
        })
      } else {
        cuoi.tongNgay++
        const doanCuoi = cuoi.doan[cuoi.doan.length - 1]
        if (doanCuoi.ch === item.ch) {
          doanCuoi.days++
        } else {
          cuoi.doan.push({ ch: item.ch, days: 1 })
        }
      }
    }

    for (let ki = 0; ki < khoi.length; ki++) {
      const k = khoi[ki]
      if (st.conLai <= 0) break

      const raw =
        k.tongNgay === soNgayThang
          ? k.gia / k.soThang
          : (k.gia * k.tongNgay) / (k.soThang * soNgayThang)
      let tongKhoi = Math.min(st.conLai, Math.round(raw))

      const laKhoiCuoiThangDu = ki === khoi.length - 1 && hetThang
      if (
        laKhoiCuoiThangDu &&
        !coTlTrongThang &&
        !coNgungTrongThang &&
        st.conLai - tongKhoi > 0 &&
        st.conLai - tongKhoi < k.soThang
      ) {
        tongKhoi = st.conLai
      }

      let daChia = 0
      for (let di = 0; di < k.doan.length; di++) {
        const d = k.doan[di]
        const tienDoan =
          di === k.doan.length - 1
            ? tongKhoi - daChia
            : Math.min(tongKhoi - daChia, Math.round((k.gia * d.days) / (k.soThang * soNgayThang)))
        daChia += tienDoan
        if (tienDoan > 0) {
          mapCh.set(d.ch, (mapCh.get(d.ch) ?? 0) + tienDoan)
        }
      }

      st.haoMon += tongKhoi
      st.conLai -= tongKhoi
      tongThang += tongKhoi
    }
    ngayHd.length = 0
  }

  for (let d = 1; d <= gioiHan; d++) {
    const ngaySo = nam * 10000 + thang * 100 + d

    while (idxRef.idx < suKien.length && suKien[idxRef.idx].ngaySo < ngaySo) {
      const sk = suKien[idxRef.idx]
      if (sk.loai === 'tl') st.daTl = true
      else apSuKienDauNgay(st, sk)
      idxRef.idx++
    }

    let coTlHomNay = false
    while (idxRef.idx < suKien.length && suKien[idxRef.idx].ngaySo === ngaySo) {
      const sk = suKien[idxRef.idx]
      if (sk.loai === 'tl') {
        coTlHomNay = true
        coTlTrongThang = true
      } else {
        if (sk.loai === 'dg') chot(false)
        apSuKienDauNgay(st, sk)
      }
      idxRef.idx++
    }

    const daBatDau = ngaySo >= ngayKhSo
    if (daBatDau && !st.daTl && st.dangNgung) {
      coNgungTrongThang = true
    }

    if (daBatDau && !st.daTl && !st.dangNgung && st.conLai > 0 && st.gia > 0 && st.soThang > 0) {
      ngayHd.push({ gia: st.gia, soThang: st.soThang, ch: st.ch })
    }

    if (coTlHomNay) {
      st.daTl = true
    }
  }

  chot(gioiHan === soNgayThang)

  const theoCh: { ch: string; tien: number }[] = []
  for (const [ch, tien] of mapCh.entries()) {
    theoCh.push({ ch, tien })
  }

  return { tien: tongThang, theoCh }
}

function chayDenNgay(
  ts: TaiSan,
  bd: BienDong[],
  den: Ngay,
): { st: TrangThaiChay; thangCuoi: { tien: number; theoCh: { ch: string; tien: number }[] } } {
  const ngayKh = parseNgay(ts.ngayKh)
  const ngayKhSo = ngayThanhSo(ngayKh)
  const denSo = ngayThanhSo(den)

  const st: TrangThaiChay = {
    nguyenGia: ts.nguyenGia,
    gia: ts.nguyenGia,
    soThang: ts.soThang,
    haoMon: 0,
    conLai: ts.nguyenGia,
    ch: ts.ch,
    dangNgung: false,
    daTl: false,
  }

  const suKien = taoSuKien(ts.ma, bd)
  const idxRef = { idx: 0 }

  let kyBatDau: KyTs = { thang: ngayKh.m, nam: ngayKh.y }
  if (suKien.length > 0) {
    const skDau = suKien[0].ngaySo
    const skNam = Math.floor(skDau / 10000)
    const skThang = Math.floor((skDau % 10000) / 100)
    const kySk: KyTs = { thang: skThang, nam: skNam }
    if (kyThanhSo(kySk) < kyThanhSo(kyBatDau)) {
      kyBatDau = kySk
    }
  }

  const kyDich: KyTs = { thang: den.m, nam: den.y }
  if (denSo < ngayKhSo && kyThanhSo(kyDich) < kyThanhSo(kyBatDau)) {
    return { st, thangCuoi: { tien: 0, theoCh: [] } }
  }

  let cur = kyBatDau
  let thangCuoi: { tien: number; theoCh: { ch: string; tien: number }[] } = { tien: 0, theoCh: [] }

  while (kyThanhSo(cur) <= kyThanhSo(kyDich)) {
    const laThangDich = cur.thang === kyDich.thang && cur.nam === kyDich.nam
    const limit = laThangDich ? den.d : soNgayTrongThang(cur.thang, cur.nam)
    thangCuoi = tinhMotThang(st, suKien, idxRef, ngayKhSo, cur.thang, cur.nam, limit)
    cur = kyTiep(cur)
  }

  return { st, thangCuoi }
}

export function khauHaoThang(ts: TaiSan, bd: BienDong[], k: KyTs): KhThang {
  const ngayKh = parseNgay(ts.ngayKh)
  if (kyThanhSo(k) < kyThanhSo({ thang: ngayKh.m, nam: ngayKh.y })) {
    return { ma: ts.ma, tien: 0, theoCh: [] }
  }
  const cuoiThang: Ngay = { d: soNgayTrongThang(k.thang, k.nam), m: k.thang, y: k.nam }
  const { thangCuoi } = chayDenNgay(ts, bd, cuoiThang)
  return { ma: ts.ma, tien: thangCuoi.tien, theoCh: thangCuoi.theoCh }
}

export function tinhTrang(
  ts: TaiSan,
  bd: BienDong[],
  ngay: string,
): { nguyenGia: number; haoMon: number; conLai: number; ch: string; tt: 'dang' | 'ngung' | 'het' | 'tl' } {
  const d = parseNgay(ngay)
  const { st } = chayDenNgay(ts, bd, d)
  let tt: 'dang' | 'ngung' | 'het' | 'tl' = 'dang'
  if (st.daTl) tt = 'tl'
  else if (st.conLai <= 0) tt = 'het'
  else if (st.dangNgung) tt = 'ngung'

  return {
    nguyenGia: st.nguyenGia,
    haoMon: st.haoMon,
    conLai: st.conLai,
    ch: st.ch,
    tt,
  }
}

export function soThangConLai(ts: TaiSan, bd: BienDong[], ngay: string): number {
  const d = parseNgay(ngay)
  const { st } = chayDenNgay(ts, bd, d)
  if (st.daTl || st.conLai <= 0 || st.gia <= 0 || st.soThang <= 0) return 0
  const mucThang = st.gia / st.soThang
  const tyLe = Math.round((st.conLai / mucThang) * 100) / 100
  return Math.ceil(tyLe)
}

export function loiBienDong(ts: TaiSan, bd: BienDong[], ngay: string, daTinh: KyTs): string | undefined {
  const d = parseNgay(ngay)
  const kyT: KyTs = { thang: d.m, nam: d.y }

  if (kyThanhSo(daTinh) > 0 && kyThanhSo(kyT) <= kyThanhSo(daTinh)) {
    return `Tháng ${fmtKy(kyT)} đã tính khấu hao, xoá khấu hao tháng đó trước.`
  }

  const truoc = kyTruoc(kyT)
  if (kyThanhSo(truoc) > kyThanhSo(daTinh)) {
    return `Chưa tính khấu hao tháng ${fmtKy(truoc)}, tính xong mới lập được phiếu.`
  }

  const bdTs = bd.filter((b) => b.ma === ts.ma)
  const daTl = bdTs.find((b) => b.kieu === 'tl')
  if (daTl) {
    return `Tài sản ${ts.ma} đã thanh lý ngày ${daTl.ngay}.`
  }

  const ngaySo = ngayThanhSo(d)
  const phieuSau = bdTs
    .filter((b) => ngayThanhSo(parseNgay(b.ngay)) > ngaySo)
    .sort((a, b) => ngayThanhSo(parseNgay(a.ngay)) - ngayThanhSo(parseNgay(b.ngay)))
  if (phieuSau.length > 0) {
    const p = phieuSau[0]
    return `Tài sản ${ts.ma} có phiếu ${p.so} ngày ${p.ngay}, sau ngày đang nhập.`
  }

  return undefined
}

export function loiTinhKhauHao(k: KyTs, daTinh: KyTs): string | undefined {
  if (kyThanhSo(daTinh) > 0 && kyThanhSo(k) <= kyThanhSo(daTinh)) {
    return `Tháng ${fmtKy(k)} đã tính khấu hao, xoá khấu hao tháng đó trước.`
  }
  const truoc = kyTruoc(k)
  if (kyThanhSo(daTinh) > 0 && kyThanhSo(truoc) > kyThanhSo(daTinh)) {
    return `Tính khấu hao tháng ${fmtKy(truoc)} trước.`
  }
  return undefined
}

export function loiXoaKhauHao(k: KyTs, daTinh: KyTs): string | undefined {
  if (kyThanhSo(daTinh) <= 0 || kyThanhSo(k) > kyThanhSo(daTinh)) {
    return `Tháng ${fmtKy(k)} chưa tính khấu hao.`
  }
  if (kyThanhSo(k) < kyThanhSo(daTinh)) {
    return `Xoá khấu hao tháng ${fmtKy(daTinh)} trước.`
  }
  return undefined
}
