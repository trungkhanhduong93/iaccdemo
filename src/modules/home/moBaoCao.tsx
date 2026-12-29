import { Link } from 'react-router-dom'
import { Icon } from '../../ui/Icon'
import { datLocDaXem } from '../../ui/bao-cao/tuyChinhBC'

/** Thẻ trang chủ Plus/Pro → báo cáo chi tiết (T981). Thẻ nào có trang chi tiết riêng thì chỉ đổi `di` ở đây */
export const MO_BAO_CAO = {
  doanhThu: { di: '/app/bao-cao/3-2-7', ten: 'Tổng hợp bán hàng' },
  nvl: { di: '/app/bao-cao/5-2-3', ten: 'Xuất nhập tồn' },
  chiPhi: { di: '/app/bao-cao/10-4-1', ten: 'Sổ chi tiết doanh thu, chi phí' },
  coCauCp: { di: '/app/bao-cao/9-2-1', ten: 'Sổ chi phí sản xuất, kinh doanh' },
  kqkd: { di: '/app/bao-cao/10-2-3', ten: 'Kết quả kinh doanh' },
  tonKho: { di: '/app/bao-cao/5-2-3', ten: 'Xuất nhập tồn' },
  tien: { di: '/app/bao-cao/2-2-8', ten: 'Tổng hợp quỹ tiền' },
  thuChi: { di: '/app/bao-cao/2-2-9', ten: 'Báo cáo dòng tiền' },
  congNo: { di: '/app/bao-cao/nhom-cong-no', ten: 'nhóm Công nợ' },
  haoHut: { di: '/app/bao-cao/5-2-15', ten: 'Báo cáo kiểm kê' },
  cuaHang: { di: '/app/tong-hop/10-3-1', ten: 'Báo cáo quản trị F&B' },
}
export type MaMoBaoCao = keyof typeof MO_BAO_CAO

/** Icon ↗ góc phải thẻ, mở báo cáo đúng tháng đang xem (đặt sẵn kỳ như trang chủ Standard, T185) */
export function NutMoBaoCao({ ma, thang, loc }: { ma: MaMoBaoCao; thang: number; loc?: Record<string, string[]> }) {
  const bc = MO_BAO_CAO[ma]
  const nhan = `Mở báo cáo ${bc.ten}`
  return (
    <Link className="dnh-mo-bc" to={bc.di} title={nhan} aria-label={nhan} onClick={() => datLocDaXem(bc.di, loc ?? {}, String(thang))}>
      <Icon n="arrow" className="ic sm" />
    </Link>
  )
}
