// Phiếu ghi tăng tài sản cố định mẫu sinh từ TAI_SAN_MAU (T1126).
import type { Row } from '../types'
import { CUA_HANG } from '../../data/mock'
import { TAI_SAN_MAU } from '../../data/tai-san'

const tenCuaHang = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id

/** Sinh danh sách phiếu ghi tăng mẫu từ 5 tài sản trong TAI_SAN_MAU */
export function phieuTangMau(): Row[] {
  const dem = new Map<string, number>()
  return TAI_SAN_MAU.map(ts => {
    const [, mm, yyyy] = ts.ngayTang.split('/')
    const ym = `${yyyy.slice(-2)}${mm}`
    const stt = (dem.get(ym) ?? 0) + 1
    dem.set(ym, stt)
    const so = `TS${ym}-${String(stt).padStart(4, '0')}`
    return {
      id: `ts-mau-${ts.ma}`,
      so,
      ngay: ts.ngayTang,
      gio: '23:59',
      thang: Number(mm),
      doiTuong: '',
      maDt: '',
      cn: tenCuaHang(ts.ch),
      dienGiai: `Ghi tăng ${ts.ten}`,
      loai: 'tang',
      tien: ts.nguyenGia,
      thue: 0,
      tong: ts.nguyenGia,
      nguon: 'tay',
      tt: 'ghi',
      _ts: ts,
    }
  })
}
