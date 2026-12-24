// Nút Đồng bộ IVT ở danh sách Mua hàng, Kiểm kê gói Standard (T1134, QD146): hộp chọn kỳ, cửa hàng như Đồng bộ thu chi; phiếu thuộc kỳ khoá sổ thì cảnh báo,
// đóng hộp vẫn còn nhãn vàng trên danh sách để mở lại
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/session'
import { CUA_HANG, daKhoaSo, khoaSoDenCua } from '../../data/mock'
import { NutDongBo } from '../../ui/CongCuDs'
import { HopDongBo } from '../../ui/HopDongBo'
import { HopKetQuaDongBo, type KetQuaHop } from '../../ui/HopKetQuaDongBo'
import { Icon } from '../../ui/Icon'
import { TEN_LOAI_IVT, dongBoIvt, locIvt, phieuIvtCho, type ManIvt, type PhieuIvt } from './dong-bo-ivt'

const CHU: Record<ManIvt, { ten: string; phu: string; luuY: string }> = {
  mua: { ten: 'mua hàng', phu: 'Chọn kỳ, loại phiếu và cửa hàng cần lấy về.', luuY: '' },
  kk: { ten: 'kiểm kê', phu: 'Chọn kỳ và cửa hàng cần lấy phiếu kiểm kê.', luuY: 'Lưu ý: Hệ thống chỉ đồng bộ số liệu kiểm kê thực tế và xử lý chênh lệch điều chỉnh tại Accounting.' },
}

function BangCho({ ds }: { ds: PhieuIvt[] }) {
  return (
    <div className="dbi-cuon" tabIndex={0} aria-label="Phiếu IVT chưa vào sổ">
      <table className="dbi-bang">
        <tbody>
          {ds.map(p => {
            const k = khoaSoDenCua(p.cn), khoa = daKhoaSo(p.ngay, p.cn)
            return (
              <tr key={p.ma}>
                <td><b>{p.ma}</b><small>{TEN_LOAI_IVT[p.loai]}, {p.ngay}</small></td>
                <td>{khoa ? `Kỳ đã khoá sổ tới ${new Date(k.nam, k.thang, 0).getDate()}/${String(k.thang).padStart(2, '0')}/${k.nam}` : 'Đã mở khoá sổ'}</td>
                <td>{khoa && <Link to="/app/he-thong/khoa-so">Mở khoá sổ</Link>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function NutDongBoIvt({ man }: { man: ManIvt }) {
  const { s } = useSession()
  const [hop, setHop] = useState(false)
  const [kq, setKq] = useState<KetQuaHop | null>(null)
  const chu = CHU[man], cho = phieuIvtCho(man)

  // vao: số phiếu vừa vào sổ; undefined khi mở lại từ nhãn vàng
  function ketQua(vao?: number): KetQuaHop {
    const con = phieuIvtCho(man)
    if (!con.length) return { loai: 'ok', tieuDe: `Đã đồng bộ ${chu.ten} từ IVT`, dong: vao ? `${vao} phiếu vào sổ.` : 'Không có phiếu mới.' }
    return {
      loai: 'motPhan', tieuDe: `Còn ${con.length} phiếu IVT chưa vào sổ`, dong: `${vao ? `${vao} phiếu đã vào sổ. ` : ''}Mở khoá sổ rồi đồng bộ lại.`,
      bang: <BangCho ds={con} />,
      nutChinh: { ten: 'Đồng bộ lại', onClick: () => setKq(ketQua(dongBoIvt(man, con, true, s.ten))) },
    }
  }

  return (
    <>
      {cho.length > 0 && (
        <button type="button" className="dbtc-cho" title="Bấm xem lý do từng phiếu" onClick={() => setKq(ketQua())}>
          <Icon n="alert" className="ic sm" /><b>{cho.length}</b> phiếu IVT chưa đồng bộ
        </button>
      )}
      <NutDongBo ten="IVT" nhan="Đồng bộ IVT" tip={`Đồng bộ ${chu.ten} từ IVT`} onDongBo={() => setHop(true)} />
      {hop && (
        <HopDongBo
          tieuDe={`Đồng bộ ${chu.ten} từ IVT`}
          phu={chu.phu}
          luuY={chu.luuY}
          nhanDs="Cửa hàng đồng bộ"
          ds={CUA_HANG.map(c => ({ ma: c.id, ten: c.ten }))}
          chonSan={CUA_HANG.map(c => c.id)}
          coLoaiPhieu={man === 'mua'}
          nhanLoaiThu="Nhập mua"
          nhanLoaiChi="Thanh toán công nợ"
          nhanLamLai="Đồng bộ lại phiếu đã có"
          ghiChuLamLai="Gồm cả phiếu đã xoá trên Accounting"
          nutChinh="Đồng bộ ngay"
          donVi="phiếu"
          onDong={() => setHop(false)}
          onDongBo={({ tu, den, chon, lamLai, loaiThu, loaiChi }) => {
            if (chon.length === 1) return   // chọn đúng 1 cửa hàng là ca lỗi giả như các hộp đồng bộ khác (T950)
            const loai = man === 'kk' ? ['kk' as const] : [...(loaiThu ? ['nm' as const] : []), ...(loaiChi ? ['tt' as const] : [])]
            const vao = dongBoIvt(man, locIvt({ tu, den, chon, loai }), lamLai, s.ten)
            setHop(false)
            setKq(ketQua(vao))
          }}
          taoKetQua={() => ({ loai: 'loi', tieuDe: 'IVT không phản hồi', dong: 'Chưa có phiếu nào được tải về. Thử lại sau ít phút.' })}
        />
      )}
      {kq && <HopKetQuaDongBo kq={kq} onDong={() => setKq(null)} />}
    </>
  )
}
