// Bộ kiểm lỗi mẫu công thức báo cáo (T1056). Thiết kế: docs/thiet-ke/cong-thuc-bao-cao/THIET-KE.md mục 8.4.
import type { CheDo, ChiTieu, CotBaoCao, KyTinh, Loi, MauBaoCao, ThanhPhan } from './kieu'
import { heThongTk } from '../../danh-muc/he-thong-tk'
import { soCai, tkTheoCheDo } from '../so-cai'
import { loiCot } from './cot'
import { phanTichBieuThuc, phanTichBieuThucCot, sapXepToPo, tinhBaoCao } from './tinh'

function nhanDong(d: ChiTieu): string {
  return d.ma || d.ten || d.id
}

function nhanCot(c: CotBaoCao): string {
  return c.kyHieu || c.ten || c.id
}

function khoaNguon(tp: ThanhPhan): string {
  const n = tp.nguon
  if (n.loai === 'giaTri') return 'giaTri'
  const moc = n.loai === 'phatSinh' ? n.khoang : n.moc
  const du = tp.doiUng ? `${tp.doiUng.kieu}:${[...tp.doiUng.tk].sort().join(',')}` : ''
  const loc = tp.loc ? JSON.stringify(tp.loc) : ''
  return `${n.loai}|${n.ben}|${moc}|${du}|${loc}`
}

function timTkTrung(ds1: string[], ds2: string[]): string | null {
  for (const a of ds1) {
    const ta = a.trim()
    if (!ta) continue
    for (const b of ds2) {
      const tb = b.trim()
      if (!tb) continue
      if (ta.startsWith(tb) || tb.startsWith(ta)) return ta.length >= tb.length ? ta : tb
    }
  }
  return null
}

function laBaoCaoB01(mau: MauBaoCao): boolean {
  return mau.ma.endsWith(':B01') || Boolean(mau.kyHieu?.toUpperCase().startsWith('B01'))
}

/** Kiểm tra lỗi nặng (cấm lưu) và cảnh báo (cho phép lưu) cho mẫu báo cáo */
export function kiemMau(mau: MauBaoCao, ky: KyTinh, cheDo: CheDo): Loi[] {
  const loi: Loi[] = []

  // 1. Mã trùng ở hai dòng
  const dongTheoMa = new Map<string, ChiTieu>()
  const maDaTrung = new Set<string>()
  for (const d of mau.dong) {
    const ma = d.ma?.trim()
    if (!ma) continue
    if (dongTheoMa.has(ma)) {
      loi.push({ muc: 'nang', dongId: d.id, thongBao: `Mã chỉ tiêu ${ma} bị trùng.` })
      maDaTrung.add(ma)
    } else {
      dongTheoMa.set(ma, d)
    }
  }

  const cotTheoRef = new Map<string, CotBaoCao>()
  for (const c of mau.cot) {
    const maKey = c.ma?.toUpperCase()
    if (maKey && !cotTheoRef.has(maKey)) cotTheoRef.set(maKey, c)
  }
  for (const c of mau.cot) {
    const idKey = c.id.toUpperCase()
    if (!cotTheoRef.has(idKey)) cotTheoRef.set(idKey, c)
    const khKey = c.kyHieu?.toUpperCase()
    if (khKey && !cotTheoRef.has(khKey)) cotTheoRef.set(khKey, c)
  }

  // 2. Cú pháp biểu thức & mã không tồn tại (dòng tổng)
  const nutDong: { id: string; nhan: string; phuThuoc: string[] }[] = []
  const conTrucTiep = new Map<string, string[]>()

  for (const d of mau.dong) {
    if (d.kieu !== 'tong') continue
    const kq = phanTichBieuThuc(d.bieuThuc)
    if (!kq.ok) {
      loi.push({ muc: 'nang', dongId: d.id, thongBao: `Dòng ${nhanDong(d)}: ${kq.loi}` })
      continue
    }

    const daNhac = new Set<string>()
    const phuThuoc: string[] = []
    for (const tc of kq.thamChieu) {
      if (tc.cot) {
        const key = `${tc.cot}:${tc.ma}`
        if (!daNhac.has(key)) {
          daNhac.add(key)
          loi.push({
            muc: 'nang',
            dongId: d.id,
            thongBao: `Dòng ${nhanDong(d)} nhắc mã ${key}, báo cáo không có mã này.`,
          })
        }
        continue
      }
      const target = dongTheoMa.get(tc.ma)
      if (!target) {
        if (!daNhac.has(tc.ma)) {
          daNhac.add(tc.ma)
          loi.push({
            muc: 'nang',
            dongId: d.id,
            thongBao: `Dòng ${nhanDong(d)} nhắc mã ${tc.ma}, báo cáo không có mã này.`,
          })
        }
      } else {
        phuThuoc.push(target.id)
      }
    }
    conTrucTiep.set(d.id, phuThuoc)
    nutDong.push({ id: d.id, nhan: nhanDong(d), phuThuoc })
  }

  // 3. Kiểm tra mọi cột phép tính (cả cột ẩn, vì cột hiện có thể dùng nó) bằng loiCot & kiểm mã dòng trong [cot:ma]
  const nutCot: { id: string; nhan: string; phuThuoc: string[] }[] = []
  for (const c of mau.cot) {
    if (c.kieu !== 'phepTinh') continue
    const loiC = loiCot(mau.cot, c)
    if (loiC) {
      loi.push({ muc: 'nang', thongBao: `Cột ${c.ma || nhanCot(c)}: ${loiC}` })
    }
    const kq = phanTichBieuThucCot(c.bieuThuc)
    if (!kq.ok) continue
    const phuThuoc: string[] = []
    for (const tc of kq.thamChieu) {
      if (tc.cot) {
        const cotDich = cotTheoRef.get(tc.cot.toUpperCase())
        if (cotDich) phuThuoc.push(cotDich.id)
        if (!dongTheoMa.has(tc.ma)) {
          loi.push({ muc: 'nang', thongBao: `Cột ${c.ma || nhanCot(c)} nhắc mã ${tc.ma}, báo cáo không có mã này.` })
        }
      } else {
        const cotDich = cotTheoRef.get(tc.ma.toUpperCase())
        if (cotDich) phuThuoc.push(cotDich.id)
      }
    }
    nutCot.push({ id: c.id, nhan: c.ma || nhanCot(c), phuThuoc })
  }

  // 4. Tham chiếu vòng
  const kqToPoDong = sapXepToPo(nutDong)
  if (!kqToPoDong.ok) {
    loi.push({
      muc: 'nang',
      dongId: kqToPoDong.dongId,
      thongBao: `Vòng tính: ${kqToPoDong.chuoi.join(' → ')}.`,
    })
  }
  const kqToPoCot = sapXepToPo(nutCot)

  // 5. Dòng chi tiết có thành phần chưa chọn tài khoản, cột số không có & tài khoản không có trong hệ thống TK
  const maCotDong = new Set(mau.cot.filter(c => c.kieu === 'dong').map(c => c.ma))
  const dsTkCongTy = heThongTk(cheDo)
  const kiemTkTonTai = (tk: string): boolean => dsTkCongTy.some(t => t.so.startsWith(tk))

  for (const d of mau.dong) {
    if (d.kieu !== 'chiTiet') continue
    const dsTp = d.thanhPhan ?? []
    if (dsTp.length === 0) {
      loi.push({
        muc: 'nhe',
        dongId: d.id,
        thongBao: `Dòng ${nhanDong(d)} chưa có thành phần.`,
      })
      continue
    }
    let daBaoThieuTk = false
    let daBaoTrongGiaTri = false
    const tkLaDaBao = new Set<string>()

    for (const tp of dsTp) {
      if (!tp.cot || !maCotDong.has(tp.cot)) {
        loi.push({
          muc: 'nang',
          dongId: d.id,
          thongBao: `Dòng ${nhanDong(d)}: thành phần ghi vào cột ${tp.cot || 'trống'} không có trong báo cáo`,
        })
      }
      if (tp.nguon.loai === 'giaTri') {
        if ((tp.giaTri === undefined || tp.giaTri === null || Number.isNaN(tp.giaTri)) && !daBaoTrongGiaTri) {
          daBaoTrongGiaTri = true
          loi.push({
            muc: 'nhe',
            dongId: d.id,
            thongBao: `Dòng ${nhanDong(d)} có thành phần giá trị gõ vào chưa nhập số.`,
          })
        }
        continue
      }
      const dsMa = tp.tk.map(s => s.trim()).filter(Boolean)
      if (dsMa.length === 0 && !daBaoThieuTk) {
        daBaoThieuTk = true
        loi.push({
          muc: 'nang',
          dongId: d.id,
          thongBao: `Dòng ${nhanDong(d)} có thành phần chưa chọn tài khoản.`,
        })
      }
      for (const ma of [...dsMa, ...(tp.doiUng?.tk.map(s => s.trim()).filter(Boolean) ?? [])]) {
        if (!tkLaDaBao.has(ma) && !kiemTkTonTai(ma)) {
          tkLaDaBao.add(ma)
          loi.push({
            muc: 'nhe',
            dongId: d.id,
            thongBao: `Dòng ${nhanDong(d)}: tài khoản ${ma} không có trong hệ thống tài khoản của công ty.`,
          })
        }
      }
    }
  }

  // 6. Cảnh báo cộng trùng: một TK cùng nguồn nằm ở hai dòng chi tiết cùng cộng vào một dòng tổng
  if (kqToPoDong.ok) {
    const dongTheoId = new Map(mau.dong.map(d => [d.id, d]))
    const chiTietCon = new Map<string, Set<string>>()
    const daCanhBaoTrung = new Set<string>()

    for (const tongId of kqToPoDong.thuTu) {
      const tap = new Set<string>()
      for (const conId of conTrucTiep.get(tongId) ?? []) {
        const con = dongTheoId.get(conId)
        if (!con) continue
        if (con.kieu === 'chiTiet') {
          tap.add(con.id)
        } else if (con.kieu === 'tong') {
          for (const ctId of chiTietCon.get(con.id) ?? []) tap.add(ctId)
        }
      }
      chiTietCon.set(tongId, tap)

      const dsChiTiet = [...tap].map(id => dongTheoId.get(id)!).filter(Boolean)
      const tongDong = dongTheoId.get(tongId)!
      for (let i = 0; i < dsChiTiet.length; i++) {
        for (let j = i + 1; j < dsChiTiet.length; j++) {
          const d1 = dsChiTiet[i]
          const d2 = dsChiTiet[j]
          const [idA, idB] = d1.id < d2.id ? [d1.id, d2.id] : [d2.id, d1.id]
          for (const tp1 of d1.thanhPhan ?? []) {
            if (tp1.nguon.loai === 'giaTri') continue
            const k1 = khoaNguon(tp1)
            for (const tp2 of d2.thanhPhan ?? []) {
              if (tp2.nguon.loai === 'giaTri' || khoaNguon(tp2) !== k1) continue
              const tkTrung = timTkTrung(tp1.tk, tp2.tk)
              if (!tkTrung) continue
              const khoa = `${idA}|${idB}|${k1}|${tkTrung}`
              if (daCanhBaoTrung.has(khoa)) continue
              daCanhBaoTrung.add(khoa)
              loi.push({
                muc: 'nhe',
                dongId: tongDong.id,
                thongBao: `Tài khoản ${tkTrung} cùng nguồn nằm ở dòng ${nhanDong(d1)} và ${nhanDong(d2)} cùng cộng vào dòng ${nhanDong(tongDong)}.`,
              })
            }
          }
        }
      }
    }
  }

  // 7. Cảnh báo riêng B01: TK có số dư cuối kỳ chưa nằm trong chỉ tiêu nào & lệch Tổng tài sản / Nguồn vốn
  const namDen = ky.den.getFullYear()
  const thangDen = ky.den.getMonth() + 1
  if (laBaoCaoB01(mau) && namDen === 2026 && thangDen >= 8 && thangDen <= 10) {
    const cuoi = soCai(thangDen).cuoi
    const tatCaDauSo = mau.dong
      .filter(d => d.kieu === 'chiTiet' && !d.an)
      .flatMap(d => (d.thanhPhan ?? []).flatMap(tp => tp.tk.map(s => s.trim()).filter(Boolean)))

    for (const [khoa, bal] of Object.entries(cuoi)) {
      if (bal === 0) continue
      const tkHienThi = tkTheoCheDo(khoa, cheDo).so
      if (!tatCaDauSo.some(p => tkHienThi.startsWith(p))) {
        loi.push({
          muc: 'nhe',
          thongBao: `Tài khoản ${tkHienThi} có số dư cuối kỳ nhưng chưa nằm trong chỉ tiêu nào của B01.`,
        })
      }
    }

    if (kqToPoDong.ok && kqToPoCot.ok && !maDaTrung.size) {
      const maTs = cheDo === 'TT99' ? '280' : '200'
      const maNv = cheDo === 'TT99' ? '440' : '500'
      const dongTs = mau.dong.find(d => d.ma === maTs)
      const dongNv = mau.dong.find(d => d.ma === maNv)
      const cotChinh = mau.cot.find(c => c.kieu === 'dong') ?? mau.cot.find(c => c.hien)
      if (dongTs && dongNv && cotChinh) {
        const kqTinh = tinhBaoCao(mau, ky, cheDo)
        const ts = kqTinh.giaTri[dongTs.id]?.[cotChinh.id]
        const nv = kqTinh.giaTri[dongNv.id]?.[cotChinh.id]
        if (ts !== null && ts !== undefined && nv !== null && nv !== undefined) {
          const lech = ts - nv
          if (Math.round(lech) !== 0) {
            loi.push({
              muc: 'nhe',
              thongBao: `B01 kỳ chạy thử có Tổng tài sản khác Tổng nguồn vốn, lệch ${lech.toLocaleString('vi-VN')} đ.`,
            })
          }
        }
      }
    }
  }

  return loi
}
