// Engine tính công thức báo cáo gói Pro (T1056). Thiết kế: docs/thiet-ke/cong-thuc-bao-cao/THIET-KE.md mục 5, 6.
import type {
  CheDo,
  ChiTieu,
  CotBaoCao,
  DienGiai,
  KetQua,
  KyCot,
  KyTinh,
  Loi,
  MauBaoCao,
  ThanhPhan,
} from './kieu'
import { soCai, tkTheoCheDo, type BT } from '../so-cai'

export type BieuThucNode =
  | { loai: 'so'; giaTri: number }
  | { loai: 'thamChieu'; cot?: string; ma: string }
  | { loai: 'donNgoi'; toanTu: '+' | '-'; thamSo: BieuThucNode }
  | { loai: 'haiNgoi'; toanTu: '+' | '-' | '*' | '/'; trai: BieuThucNode; phai: BieuThucNode }

type Token =
  | { loai: 'so'; giaTri: number }
  | { loai: 'thamChieu'; cot?: string; ma: string }
  | { loai: 'toanTu'; kyTu: '+' | '-' | '*' | '/' }
  | { loai: 'moNgoac' }
  | { loai: 'dongNgoac' }

export type KetQuaPhanTich =
  | { ok: true; cay: BieuThucNode; thamChieu: { cot?: string; ma: string }[] }
  | { ok: false; loi: string }

/** Tách từ biểu thức công thức: chỉ nhận [mã], [Cn], [Cn:mã], số, + - * / ( ) */
function tachTu(bieuThuc: string): { ok: true; tokens: Token[] } | { ok: false; loi: string } {
  const tokens: Token[] = []
  let i = 0
  const n = bieuThuc.length

  while (i < n) {
    const ch = bieuThuc[i]
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++
      continue
    }
    if (ch === '[') {
      const dong = bieuThuc.indexOf(']', i + 1)
      if (dong === -1) return { ok: false, loi: 'thiếu dấu đóng ngoặc vuông.' }
      const noiDung = bieuThuc.slice(i + 1, dong).trim()
      if (!noiDung) return { ok: false, loi: 'mã trong ngoặc vuông bị trống.' }
      const haiCham = noiDung.indexOf(':')
      if (haiCham !== -1) {
        const cot = noiDung.slice(0, haiCham).trim()
        const ma = noiDung.slice(haiCham + 1).trim()
        if (!cot || !ma || ma.includes(':')) {
          return { ok: false, loi: 'tham chiếu trong ngoặc vuông không hợp lệ.' }
        }
        tokens.push({ loai: 'thamChieu', cot, ma })
      } else {
        tokens.push({ loai: 'thamChieu', ma: noiDung })
      }
      i = dong + 1
      continue
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let j = i
      let soCham = 0
      while (j < n && ((bieuThuc[j] >= '0' && bieuThuc[j] <= '9') || bieuThuc[j] === '.')) {
        if (bieuThuc[j] === '.') soCham++
        j++
      }
      const chuoiSo = bieuThuc.slice(i, j)
      if (soCham > 1 || chuoiSo === '.') return { ok: false, loi: 'số không hợp lệ.' }
      tokens.push({ loai: 'so', giaTri: Number(chuoiSo) })
      i = j
      continue
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ loai: 'toanTu', kyTu: ch })
      i++
      continue
    }
    if (ch === '(') {
      tokens.push({ loai: 'moNgoac' })
      i++
      continue
    }
    if (ch === ')') {
      tokens.push({ loai: 'dongNgoac' })
      i++
      continue
    }
    return { ok: false, loi: `ký tự không hợp lệ "${ch}".` }
  }

  return { ok: true, tokens }
}

/** Phân tích biểu thức thành cây cú pháp và danh sách tham chiếu */
export function phanTichBieuThuc(bieuThuc: string | undefined): KetQuaPhanTich {
  const chuoi = bieuThuc?.trim() ?? ''
  if (!chuoi) return { ok: false, loi: 'thiếu biểu thức.' }

  const kqTu = tachTu(chuoi)
  if (!kqTu.ok) return kqTu
  const tokens = kqTu.tokens
  if (tokens.length === 0) return { ok: false, loi: 'thiếu biểu thức.' }

  let pos = 0
  const thamChieu: { cot?: string; ma: string }[] = []

  const docCongTru = (): BieuThucNode | string => {
    let trai = docNhanChia()
    if (typeof trai === 'string') return trai
    while (pos < tokens.length) {
      const tk = tokens[pos]
      if (tk.loai === 'toanTu' && (tk.kyTu === '+' || tk.kyTu === '-')) {
        pos++
        const phai = docNhanChia()
        if (typeof phai === 'string') return phai
        trai = { loai: 'haiNgoi', toanTu: tk.kyTu, trai, phai }
      } else {
        break
      }
    }
    return trai
  }

  const docNhanChia = (): BieuThucNode | string => {
    let trai = docDonNgoi()
    if (typeof trai === 'string') return trai
    while (pos < tokens.length) {
      const tk = tokens[pos]
      if (tk.loai === 'toanTu' && (tk.kyTu === '*' || tk.kyTu === '/')) {
        pos++
        const phai = docDonNgoi()
        if (typeof phai === 'string') return phai
        trai = { loai: 'haiNgoi', toanTu: tk.kyTu, trai, phai }
      } else {
        break
      }
    }
    return trai
  }

  const docDonNgoi = (): BieuThucNode | string => {
    const tk = tokens[pos]
    if (tk?.loai === 'toanTu' && (tk.kyTu === '+' || tk.kyTu === '-')) {
      pos++
      const thamSo = docDonNgoi()
      if (typeof thamSo === 'string') return thamSo
      return { loai: 'donNgoi', toanTu: tk.kyTu, thamSo }
    }
    return docNguyenTu()
  }

  const docNguyenTu = (): BieuThucNode | string => {
    if (pos >= tokens.length) return 'biểu thức sai cú pháp.'
    const tk = tokens[pos]
    if (tk.loai === 'so') {
      pos++
      return { loai: 'so', giaTri: tk.giaTri }
    }
    if (tk.loai === 'thamChieu') {
      pos++
      thamChieu.push({ cot: tk.cot, ma: tk.ma })
      return { loai: 'thamChieu', cot: tk.cot, ma: tk.ma }
    }
    if (tk.loai === 'moNgoac') {
      pos++
      if (pos < tokens.length && tokens[pos].loai === 'dongNgoac') {
        return 'ngoặc tròn bị trống.'
      }
      const benTrong = docCongTru()
      if (typeof benTrong === 'string') return benTrong
      const sau = tokens[pos]
      if (!sau || sau.loai !== 'dongNgoac') return 'thiếu dấu đóng ngoặc.'
      pos++
      return benTrong
    }
    if (tk.loai === 'dongNgoac') return 'thừa dấu đóng ngoặc.'
    return 'biểu thức sai cú pháp.'
  }

  const cay = docCongTru()
  if (typeof cay === 'string') return { ok: false, loi: cay }
  if (pos < tokens.length) {
    return {
      ok: false,
      loi: tokens[pos].loai === 'dongNgoac' ? 'thừa dấu đóng ngoặc.' : 'biểu thức sai cú pháp.',
    }
  }
  return { ok: true, cay, thamChieu }
}

/** Tìm thứ tự tô pô hoặc trả về vòng tham chiếu đầu tiên */
export function sapXepToPo(
  nut: { id: string; nhan: string; phuThuoc: string[] }[],
): { ok: true; thuTu: string[] } | { ok: false; dongId: string; chuoi: string[] } {
  const byId = new Map(nut.map(n => [n.id, n]))
  const mau = new Map<string, 0 | 1 | 2>()
  const nganXep: string[] = []
  const thuTu: string[] = []

  const duyet = (id: string): { dongId: string; chuoi: string[] } | null => {
    mau.set(id, 1)
    const item = byId.get(id)!
    nganXep.push(item.nhan)

    for (const keId of item.phuThuoc) {
      const ke = byId.get(keId)
      if (!ke) continue
      const trangThai = mau.get(keId) ?? 0
      if (trangThai === 1) {
        const idx = nganXep.indexOf(ke.nhan)
        const chuoi = idx !== -1 ? [...nganXep.slice(idx), ke.nhan] : [...nganXep, ke.nhan]
        return { dongId: id, chuoi }
      }
      if (trangThai === 0) {
        const vong = duyet(keId)
        if (vong) return vong
      }
    }

    nganXep.pop()
    mau.set(id, 2)
    thuTu.push(id)
    return null
  }

  for (const n of nut) {
    if ((mau.get(n.id) ?? 0) === 0) {
      const vong = duyet(n.id)
      if (vong) return { ok: false, dongId: vong.dongId, chuoi: vong.chuoi }
    }
  }

  return { ok: true, thuTu }
}

function tinhCay(
  cay: BieuThucNode,
  traGiaTri: (cot: string | undefined, ma: string) => number | null,
  nullLaKhongTrongCongTru: boolean,
): number | null {
  switch (cay.loai) {
    case 'so':
      return cay.giaTri
    case 'thamChieu':
      return traGiaTri(cay.cot, cay.ma)
    case 'donNgoi': {
      const v = tinhCay(cay.thamSo, traGiaTri, nullLaKhongTrongCongTru)
      if (v === null) return null
      return cay.toanTu === '-' ? -v : v
    }
    case 'haiNgoi': {
      const a = tinhCay(cay.trai, traGiaTri, nullLaKhongTrongCongTru)
      const b = tinhCay(cay.phai, traGiaTri, nullLaKhongTrongCongTru)
      if (cay.toanTu === '+' || cay.toanTu === '-') {
        if (nullLaKhongTrongCongTru) {
          if (a === null && b === null) return null
          const va = a ?? 0
          const vb = b ?? 0
          return cay.toanTu === '+' ? va + vb : va - vb
        }
        if (a === null || b === null) return null
        return cay.toanTu === '+' ? a + b : a - b
      }
      if (a === null || b === null) return null
      if (cay.toanTu === '*') return a * b
      if (b === 0) return null
      return a / b
    }
  }
}

type KhungCot =
  | { loai: 'dauNam' }
  | { loai: 'khoang'; tuThang: number; denThang: number }

function thangHopLe(nam: number, thang: number): boolean {
  return nam === 2026 && thang >= 8 && thang <= 10
}

function tinhKhungCot(kyCot: KyCot, ky: KyTinh): KhungCot | null {
  if (typeof kyCot === 'object') {
    return thangHopLe(ky.nam, kyCot.thang) ? { loai: 'khoang', tuThang: kyCot.thang, denThang: kyCot.thang } : null
  }
  switch (kyCot) {
    case 'dauNam':
      return thangHopLe(ky.nam, ky.thang) ? { loai: 'dauNam' } : null
    case 'kyNay':
      return thangHopLe(ky.nam, ky.thang) ? { loai: 'khoang', tuThang: ky.thang, denThang: ky.thang } : null
    case 'kyTruoc': {
      if (!thangHopLe(ky.nam, ky.thang)) return null
      const truoc = ky.thang - 1
      return thangHopLe(ky.nam, truoc) ? { loai: 'khoang', tuThang: truoc, denThang: truoc } : null
    }
    case 'luyKe':
      return thangHopLe(ky.nam, ky.thang) ? { loai: 'khoang', tuThang: 8, denThang: ky.thang } : null
    case 'cungKyNamTruoc':
      return null
  }
}

function khopDauSo(tkHienThi: string, dauSoList: string[]): boolean {
  return dauSoList.some(d => d.length > 0 && tkHienThi.startsWith(d))
}

function laySoDuMap(moc: 'dauNam' | 'dauKy' | 'cuoiKy', khung: KhungCot): Record<string, number> {
  if (khung.loai === 'dauNam' || moc === 'dauNam') return soCai(8).mo
  if (moc === 'dauKy') return soCai(khung.tuThang).mo
  return soCai(khung.denThang).cuoi
}

function tinhThanhPhan(
  tp: ThanhPhan,
  khung: KhungCot,
  cheDo: CheDo,
): { giaTri: number | null; chiTietTk: DienGiai[] } {
  const theoTk = new Map<string, number>()

  if (tp.nguon.loai === 'soDu' || tp.nguon.loai === 'soDuDoiTuong') {
    // soDuDoiTuong tạm bằng soDu vì sổ cái giả không có đối tượng
    const map = laySoDuMap(tp.nguon.moc, khung)
    for (const [khoa, bal] of Object.entries(map)) {
      const tkHienThi = tkTheoCheDo(khoa, cheDo).so
      if (!khopDauSo(tkHienThi, tp.tk)) continue
      const giaTri = tp.nguon.ben === 'no' ? bal : -bal
      theoTk.set(tkHienThi, (theoTk.get(tkHienThi) ?? 0) + giaTri)
    }
  } else {
    const khoang = tp.nguon.khoang
    let tu = 0
    let den = -1
    if (khoang === 'cungKyNamTruoc') {
      return { giaTri: null, chiTietTk: [] }
    }
    if (khung.loai === 'dauNam') {
      return { giaTri: 0, chiTietTk: [] }
    }
    if (khoang === 'trongKy') {
      tu = khung.tuThang
      den = khung.denThang
    } else if (khoang === 'luyKe') {
      tu = 8
      den = khung.denThang
    } else if (khoang === 'kyTruoc') {
      const truoc = khung.tuThang - 1
      if (truoc < 8 || truoc > 10) return { giaTri: null, chiTietTk: [] }
      tu = truoc
      den = truoc
    }

    for (let m = tu; m <= den; m++) {
      const sc = soCai(m)
      if (!tp.doiUng) {
        const map = tp.nguon.ben === 'no' ? sc.no : sc.co
        for (const [khoa, ps] of Object.entries(map)) {
          const tkHienThi = tkTheoCheDo(khoa, cheDo).so
          if (!khopDauSo(tkHienThi, tp.tk)) continue
          theoTk.set(tkHienThi, (theoTk.get(tkHienThi) ?? 0) + ps)
        }
      } else {
        for (const bt of sc.bt as BT[]) {
          const chinhKhoa = tp.nguon.ben === 'no' ? bt[0] : bt[1]
          const doiUngKhoa = tp.nguon.ben === 'no' ? bt[1] : bt[0]
          const chinhTk = tkTheoCheDo(chinhKhoa, cheDo).so
          if (!khopDauSo(chinhTk, tp.tk)) continue
          const doiUngTk = tkTheoCheDo(doiUngKhoa, cheDo).so
          const khopDoiUng = khopDauSo(doiUngTk, tp.doiUng.tk)
          const dat = tp.doiUng.kieu === 'chi' ? khopDoiUng : !khopDoiUng
          if (dat) theoTk.set(chinhTk, (theoTk.get(chinhTk) ?? 0) + bt[2])
        }
      }
    }
  }

  let tong = 0
  const chiTietTk: DienGiai[] = []
  for (const [tk, valGoc] of theoTk.entries()) {
    const val = tp.tungTkCon ? Math.max(0, valGoc) : valGoc
    const coDau = tp.dau * val
    tong += coDau
    if (coDau !== 0) chiTietTk.push({ thanhPhanId: tp.id, tk, giaTri: coDau })
  }

  return { giaTri: tong, chiTietTk }
}

/** Tính bảng giá trị và diễn giải cho một mẫu báo cáo tại kỳ và chế độ chọn */
export function tinhBaoCao(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): KetQua {
  const giaTri: Record<string, Record<string, number | null>> = {}
  const dienGiai: Record<string, Record<string, DienGiai[]>> = {}
  const loi: Loi[] = []

  const dongTheoId = new Map(mau.dong.map(d => [d.id, d]))
  const dongTheoMa = new Map<string, ChiTieu>()
  for (const d of mau.dong) {
    if (d.ma && !dongTheoMa.has(d.ma)) dongTheoMa.set(d.ma, d)
  }

  const parsedDong = new Map<string, KetQuaPhanTich>()
  const nutDong = mau.dong
    .filter(d => d.kieu === 'tong')
    .map(d => {
      const kq = phanTichBieuThuc(d.bieuThuc)
      parsedDong.set(d.id, kq)
      const phuThuoc = kq.ok
        ? kq.thamChieu
            .filter(tc => !tc.cot)
            .map(tc => dongTheoMa.get(tc.ma)?.id)
            .filter((id): id is string => Boolean(id))
        : []
      return { id: d.id, nhan: d.ma || d.ten || d.id, phuThuoc }
    })

  const kqToPoDong = sapXepToPo(nutDong)
  if (!kqToPoDong.ok) {
    loi.push({
      muc: 'nang',
      dongId: kqToPoDong.dongId,
      thongBao: `Vòng tính: ${kqToPoDong.chuoi.join(' → ')}.`,
    })
    return { giaTri, dienGiai, loi }
  }

  for (const d of mau.dong) {
    giaTri[d.id] = {}
    dienGiai[d.id] = {}
  }

  // 1. Tính từng cột kiểu 'ky'
  for (const cot of mau.cot) {
    if (cot.kieu !== 'ky') continue
    const khung = cot.ky ? tinhKhungCot(cot.ky, ky) : null

    if (!khung) {
      for (const d of mau.dong) {
        giaTri[d.id][cot.id] = null
        dienGiai[d.id][cot.id] = []
      }
      continue
    }

    for (const d of mau.dong) {
      if (d.kieu === 'tieuDe') {
        giaTri[d.id][cot.id] = null
        dienGiai[d.id][cot.id] = []
      } else if (d.kieu === 'chiTiet') {
        const dsTp = d.thanhPhan ?? []
        const giai: DienGiai[] = []
        let tong = 0
        let coDuLieu = dsTp.length === 0
        for (const tp of dsTp) {
          const kqTp = tinhThanhPhan(tp, khung, cheDo)
          if (kqTp.giaTri !== null) {
            coDuLieu = true
            tong += kqTp.giaTri
            giai.push(...kqTp.chiTietTk)
          }
        }
        let v: number | null = coDuLieu ? tong : null
        if (d.amVe0 && v !== null && v < 0) v = 0
        giaTri[d.id][cot.id] = v
        dienGiai[d.id][cot.id] = giai
      } else if (d.kieu === 'nhapTay') {
        const thangCuoi = khung.loai === 'dauNam' ? 8 : khung.denThang
        const khoaKy = `${ky.nam}-${String(thangCuoi).padStart(2, '0')}`
        let v: number | null = d.nhapTay?.[khoaKy] ?? null
        if (d.amVe0 && v !== null && v < 0) v = 0
        giaTri[d.id][cot.id] = v
        dienGiai[d.id][cot.id] = []
      }
    }

    // Dòng tổng tính theo thứ tự tô pô
    for (const dongId of kqToPoDong.thuTu) {
      const d = dongTheoId.get(dongId)!
      const kq = parsedDong.get(dongId)
      let v: number | null = null
      if (kq?.ok) {
        v = tinhCay(
          kq.cay,
          (cotRef, ma) => {
            if (cotRef) return null
            const target = dongTheoMa.get(ma)
            if (!target) return null
            return giaTri[target.id]?.[cot.id] ?? null
          },
          true,
        )
      }
      if (d.amVe0 && v !== null && v < 0) v = 0
      giaTri[d.id][cot.id] = v
      dienGiai[d.id][cot.id] = []
    }
  }

  // 2. Tính các cột kiểu 'phepTinh' sau khi xong mọi cột kỳ
  const cotTheoRef = new Map<string, CotBaoCao>()
  for (const c of mau.cot) {
    if (c.kyHieu && !cotTheoRef.has(c.kyHieu)) cotTheoRef.set(c.kyHieu, c)
    if (!cotTheoRef.has(c.id)) cotTheoRef.set(c.id, c)
  }

  const parsedCot = new Map<string, KetQuaPhanTich>()
  const nutCot = mau.cot
    .filter(c => c.kieu === 'phepTinh')
    .map(c => {
      const kq = phanTichBieuThuc(c.bieuThuc)
      parsedCot.set(c.id, kq)
      const phuThuoc = kq.ok
        ? kq.thamChieu
            .map(tc => cotTheoRef.get(tc.cot ?? tc.ma)?.id)
            .filter((id): id is string => Boolean(id))
        : []
      return { id: c.id, nhan: c.kyHieu || c.ten || c.id, phuThuoc }
    })

  const kqToPoCot = sapXepToPo(nutCot)
  if (!kqToPoCot.ok) {
    loi.push({
      muc: 'nang',
      thongBao: `Vòng tính cột: ${kqToPoCot.chuoi.join(' → ')}.`,
    })
    return { giaTri, dienGiai, loi }
  }

  const cotTheoId = new Map(mau.cot.map(c => [c.id, c]))
  for (const cotId of kqToPoCot.thuTu) {
    const cot = cotTheoId.get(cotId)!
    const kq = parsedCot.get(cotId)
    for (const d of mau.dong) {
      dienGiai[d.id][cot.id] = []
      if (d.kieu === 'tieuDe' || !kq?.ok) {
        giaTri[d.id][cot.id] = null
        continue
      }
      giaTri[d.id][cot.id] = tinhCay(
        kq.cay,
        (cotRef, ma) => {
          if (cotRef) {
            const c = cotTheoRef.get(cotRef)
            const targetDong = dongTheoMa.get(ma)
            if (!c || !targetDong) return null
            return giaTri[targetDong.id]?.[c.id] ?? null
          }
          const c = cotTheoRef.get(ma)
          if (!c) return null
          return giaTri[d.id]?.[c.id] ?? null
        },
        false,
      )
    }
  }

  return { giaTri, dienGiai, loi }
}
