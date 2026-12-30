// Nút Đồng bộ IVT và nhãn phiếu chờ trên thanh tab phân hệ Kho gói Plus, Pro (T1211.3)
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { NutDongBo } from '../../ui/CongCuDs'
import { HopDongBo } from '../../ui/HopDongBo'
import { HopKetQuaDongBo, type KetQuaHop } from '../../ui/HopKetQuaDongBo'
import type { MucHaiCot } from '../../ui/ChonHaiCot'
import { Icon } from '../../ui/Icon'
import type { LoaiIvtKho } from './ivt-kieu'
import { LOAI_IVT_KHO, dongBoIvtKho, phieuIvtKhoCho, type PhieuChoIvt } from './dong-bo-ivt-kho'

const TEN_LOAI = Object.fromEntries(LOAI_IVT_KHO.map(x => [x.v, x.t])) as Record<LoaiIvtKho, string>
const ngayDate = (n: string) => { const [d, m, y] = n.split('/').map(Number); return new Date(y, m - 1, d) }

function BangCho({ ds }: { ds: PhieuChoIvt[] }) {
  const { s } = useSession()
  const linkKhoaSo = s.goi === 'PR' ? '/app/tong-hop/10-1-6' : '/app/he-thong/khoa-so'
  return (
    <div className="dbi-cuon" tabIndex={0} aria-label="Phiếu IVT chưa vào sổ">
      <table className="dbi-bang">
        <tbody>
          {ds.map(p => (
            <tr key={p.ma}>
              <td><b>{p.ma}</b><small>{TEN_LOAI[p.loai]}, {p.ngay}</small></td>
              <td>{p.lyDo}</td>
              <td>{p.khoaSo && <Link to={linkKhoaSo}>Mở khoá sổ</Link>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function DongBoIvtKho() {
  const { s } = useSession()
  const [hop, setHop] = useState(false)
  const [kq, setKq] = useState<KetQuaHop | null>(null)
  const cho = phieuIvtKhoCho(s.goi)

  const loaiCt: MucHaiCot[] = LOAI_IVT_KHO.map(x => ({
    v: x.v,
    t: x.t,
    phu: x.phu,
    ...(x.pro && s.goi !== 'PR' ? { khoa: 'Pro' } : {}),
  }))

  // vao: số phiếu vừa vào sổ; undefined khi mở lại từ nhãn vàng
  function ketQua(vao?: number, dsCho: PhieuChoIvt[] = phieuIvtKhoCho(s.goi)): KetQuaHop {
    if (!dsCho.length) {
      return {
        loai: 'ok',
        tieuDe: 'Đã đồng bộ chứng từ từ IVT',
        dong: vao ? `${vao} phiếu đã vào sổ.` : 'Không có phiếu mới.',
      }
    }
    const dongVao = vao !== undefined ? (vao ? `${vao} phiếu đã vào sổ. ` : 'Không có phiếu mới vào sổ. ') : ''
    return {
      loai: 'motPhan',
      tieuDe: `Còn ${dsCho.length} phiếu IVT chưa vào sổ`,
      dong: `${dongVao}Xử lý lý do bên dưới rồi đồng bộ lại.`,
      bang: <BangCho ds={dsCho} />,
      nutChinh: {
        ten: 'Đồng bộ lại',
        onClick: () => {
          const con = phieuIvtKhoCho(s.goi)
          if (!con.length) { setKq(ketQua(0, [])); return }
          const ngay = con.map(p => ngayDate(p.ngay).getTime())
          const { da, cho: sau } = dongBoIvtKho(
            {
              tu: new Date(Math.min(...ngay)),
              den: new Date(Math.max(...ngay)),
              chon: [...new Set(con.map(p => p.cn))],
              loai: [...new Set(con.map(p => p.loai))],
            },
            true,
            s.ten,
            s.goi,
          )
          setKq(ketQua(da.length, sau))
        },
      },
    }
  }

  return (
    <div className="dbtc-tab">
      {cho.length > 0 && (
        <button type="button" className="dbtc-cho" title="Bấm xem lý do từng phiếu" onClick={() => setKq(ketQua())}>
          <Icon n="alert" className="ic sm" /><b>{cho.length}</b> phiếu IVT chưa đồng bộ
        </button>
      )}
      <NutDongBo ten="IVT" nhan="Đồng bộ IVT" tip="Đồng bộ chứng từ kho từ IVT" onDongBo={() => setHop(true)} />
      {hop && (
        <HopDongBo
          key={s.goi}
          tieuDe="Đồng bộ chứng từ từ IVT"
          phu="Chọn kỳ, loại chứng từ và cửa hàng cần lấy từ iPOS Inventory."
          loaiCt={loaiCt}
          nhanDs="Cửa hàng đồng bộ"
          ds={CUA_HANG.map(c => ({ ma: c.id, ten: c.ten }))}
          chonSan={CUA_HANG.map(c => c.id)}
          nhanLamLai="Đồng bộ lại phiếu đã có"
          ghiChuLamLai="Gồm cả phiếu đã xoá trên Accounting"
          nutChinh="Đồng bộ ngay"
          donVi="phiếu"
          onDong={() => setHop(false)}
          onDongBo={({ tu, den, chon, loaiCt: loai, lamLai }) => {
            if (chon.length === 1) return   // chọn đúng 1 cửa hàng là ca lỗi giả (T950)
            const { da, cho: sau } = dongBoIvtKho({ tu, den, chon, loai: loai ?? [] }, lamLai, s.ten, s.goi)
            setHop(false)
            setKq(ketQua(da.length, sau))
          }}
          taoKetQua={() => ({
            loai: 'loi',
            tieuDe: 'IVT không phản hồi',
            dong: 'Chưa có phiếu nào được tải về. Thử lại sau ít phút.',
          })}
        />
      )}
      {kq && <HopKetQuaDongBo kq={kq} onDong={() => setKq(null)} />}
    </div>
  )
}
