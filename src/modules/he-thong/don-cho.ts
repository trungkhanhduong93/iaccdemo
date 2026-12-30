// Kích hoạt đơn thuê bao (T1213, QD167): đổi gói, hạn, đưa cửa hàng vào đơn vị. Dùng ở màn Gói thuê bao và bảng Trạng thái thử.
import { boThu, goiGoc, ngayLamViecDv, type Session } from '../../app/session'
import { dangCho, type DonTB } from '../../app/thue-bao'
import { thueBaoDv } from '../../app/trai-nghiem'
import { dongBoDoiTuongCuaHang } from '../danh-muc/doi-tuong-cua-hang'
import { chuyenCuaHang } from '../onboarding/cua-hang-fabi'

/** Phần phiên cần đổi khi đơn đã trả tiền và được kích hoạt. Đơn mới thay đơn đang chờ của đơn vị.
 *  Cửa hàng mua thêm có mã đối tượng ở Danh mục đối tượng để ghi công nợ nội bộ */
export function kichHoatDon(phien: Session, don: DonTB): Partial<Session> {
  const goc = goiGoc(phien)
  const s = goc ? { ...phien, goi: goc.goi, cheDo: goc.cheDo } : phien
  const { tb } = thueBaoDv(s)
  const { kq, tt: _, ...xong } = don
  const dsDon = [xong, ...tb.don.filter(d => !dangCho(d))]
  if (!kq) return { thueBao: { ...s.thueBao, [s.donVi]: { ...tb, don: dsDon } } }
  const thueBao = { ...s.thueBao, [s.donVi]: { goi: kq.goi, han: { ...tb.han, ...kq.han }, don: dsDon } }
  let gan: Parameters<typeof chuyenCuaHang>[0] = { cnThem: s.cnThem, cnBo: s.cnBo }
  for (const c of kq.them ?? []) {
    gan = chuyenCuaHang(gan, c, c.tu, s.donVi, ngayLamViecDv(s, s.donVi))
    // hạn đã chuyển sang đơn vị này thì xoá ở đơn vị cũ
    for (const [id, t] of Object.entries(thueBao)) if (id !== s.donVi && t.han[c.id]) {
      const { [c.id]: _h, ...hanCon } = t.han
      thueBao[id] = { ...t, han: hanCon }
    }
  }
  if (kq.them?.length) dongBoDoiTuongCuaHang(kq.them.map(({ id, ten }) => ({ id, ten })))
  const cheDo = kq.goi === s.goi ? s.cheDo : goc && kq.goi === phien.goi ? phien.cheDo : undefined
  return { traiNghiem: undefined, goi: kq.goi, ...(cheDo && { cheDo }), thueBao, ...boThu(s), ...(kq.them?.length && gan) }
}
