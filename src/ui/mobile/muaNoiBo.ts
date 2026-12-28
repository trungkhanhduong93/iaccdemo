// Bán nội bộ lưu trên điện thoại thì sinh phiếu Mua nội bộ ở cửa hàng nhận, cùng quy tắc với form web (`ndMua` trong ChungTuForm.tsx) (T1186)
import type { Row } from '../../modules/types'
import type { Session } from '../../app/session'
import { kieuGhiSoDv } from '../../app/plan'
import { cauHinhCtCua, khoaCt } from '../../app/cau-hinh-ct'
import { MAN_BNB, MAN_MNB, dongMuaTuBan, mnbCuaBnb } from '../../modules/ban-hang/noi-bo'
import type { Dong } from '../generic/gen'
import { ghiNhatKy, soKeTiep, suaPhieu, themPhieu } from '../generic/daXoa'

/** Phần của phiếu bán chép sang phiếu mua */
export interface NguonMnb {
  id: string; so: string; ngay: string; cnXuat: string; cnNhan: string; khoXuat: string; khoNhan: string
  dienGiai: string; nguoi: string; diaChi: string; mst: string; dong: Dong[]
  hd: { coHd: boolean; so: string; kyHieu: string; ngay: string }
}

/** row là phiếu bán trước khi sửa, thêm mới thì bỏ trống. Phiếu mua còn Chờ nhập thì đổi theo, đã nhập kho thì giữ nguyên.
 *  Trả số phiếu mua vừa sinh, không sinh thì rỗng */
export function sinhMuaNoiBo(s: Session, ban: NguonMnb, row?: Row): string {
  const pm = row?._phieuMua as { id: string; so: string } | undefined
  const dong = ban.dong.filter(d => Number(d.sl) > 0).map(d => dongMuaTuBan(d, ban.khoNhan))
  const tien = dong.reduce((a, d) => a + d.tien - (d.ck || 0), 0), thue = dong.reduce((a, d) => a + (d.thue || 0), 0)
  const nd = {
    ngay: ban.ngay, thang: Number(ban.ngay.split('/')[1]) || 10, cn: ban.cnNhan, doiTuong: ban.cnXuat, dienGiai: ban.dienGiai, tien, thue, tong: tien + thue,
    _dong: dong, _kho: ban.khoNhan, _khoXuat: ban.khoXuat, _cnXuat: ban.cnXuat, _cnNhan: ban.cnNhan, _ghiChu: ban.dienGiai, _nguoiGiao: ban.nguoi, _diaChi: ban.diaChi, _mst: ban.mst,
    _nhanKemHd: ban.hd.coHd, _soHd: ban.hd.so, _kyHieuHd: ban.hd.kyHieu, _ngayHd: ban.hd.ngay,
    _thamChieu: ban.so, _thamChieuId: ban.id, _thamChieuDi: `/app/${MAN_BNB}/${ban.id}`, _httt: 'congno',
  }
  if (pm) {
    if (mnbCuaBnb(row)?.tt === 'nhap') suaPhieu(MAN_MNB, pm.id, nd)
    return ''
  }
  const id = `${ban.id}-mnb`, so = soKeTiep(MAN_MNB, 'MNB2610-')
  const chuaGhi = kieuGhiSoDv(s) !== 'khong' && cauHinhCtCua(s, khoaCt('mua-hang', '4-1-7')).chuaGhiSo   // bật Chưa ghi sổ khi thêm mới thì phiếu mua Chờ nhập, không bật thì nhập kho luôn
  themPhieu(MAN_MNB, { id, so, nguon: 'tay', tt: chuaGhi ? 'nhap' : 'ghi', ...nd }, s.ten)
  ghiNhatKy(MAN_MNB, id, so, s.ten, `Sinh từ phiếu bán nội bộ ${ban.so}`)
  suaPhieu(MAN_BNB, ban.id, { _phieuMua: { id, so } })
  return so
}
