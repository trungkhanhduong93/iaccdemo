// Cuối kỳ: kiểm tra số liệu. Khoá sổ ở KhoaSoPro.tsx, KhoaSoStandard.tsx.
import { Link } from 'react-router-dom'
import type { ScreenProps } from '../types'
import { tenMan } from '../../app/registry'
import { useSession } from '../../app/session'
import { KY_KHOA_SO } from '../../data/mock'
import { Icon } from '../../ui/Icon'
import { Card, PageHead } from '../../ui/Page'
import { St } from '../../ui/Table'

export const KIEM: [string, string, string, string][] = [
  ['ok', 'Doanh thu FABi khớp sổ', 'Đủ 30/30 ngày, 3 cửa hàng', '/app/ban-hang/3-1-1'],
  ['ok', 'Hoá đơn bán ra khớp doanh thu', '90 hoá đơn tổng hợp, lệch 0 đ', '/app/thue/6-2-2'],
  ['warn', 'Tồn kho âm', '2 mặt hàng tại Kho bếp Lê Lợi, cần nhập bổ sung phiếu mua ngày 28/09', '/app/kho/5-2-4'],
  ['ok', 'Chứng từ chưa ghi sổ', '0 chứng từ', '/app/tong-hop/10-1-1'],
  ['err', 'Hoá đơn đầu vào chưa hạch toán', '5 hoá đơn tháng 9, tổng 18.420.000 đ', '/app/tien-ich/11-4'],
  ['ok', 'Tài sản bằng nguồn vốn', 'Bảng cân đối kế toán cân', '/app/tong-hop/10-2-2'],
  ['ok', 'Tiền mặt không âm', '3 quỹ tiền mặt, ngày nào cũng dương', '/app/tien/2-2-1'],
]

export function KiemTraCuoiKy({ sc, mod }: ScreenProps) {
  const { toast } = useSession()
  return (
    <div className="page">
      <PageHead crumb={[mod.ten, sc.nhom ?? '']} title={tenMan(sc)} code={sc.code} meta={<span className="chip">Kỳ {KY_KHOA_SO.thang}/{KY_KHOA_SO.nam}</span>}>
        <button className="btn pri" onClick={() => toast('Đã kiểm tra lại 7 mục')}><Icon n="refresh" className="ic sm" />Kiểm tra lại</button>
      </PageHead>
      <Card title="Kết quả kiểm tra" sub="Lúc 07/10/2026 09:30 · 5 đạt, 1 cảnh báo, 1 lỗi" pad={false}>
        {KIEM.map(([k, b, sub, to]) => (
          <div className="task" key={b}>
            <span className={`task-ic ${k}`}><Icon n={k === 'ok' ? 'check' : 'alert'} /></span>
            <span className="task-b"><b>{b}</b><span>{sub}</span></span>
            <St k={k}>{k === 'ok' ? 'Đạt' : k === 'warn' ? 'Cảnh báo' : 'Cần xử lý'}</St>
            <Link className="btn sm" to={to}>Xem</Link>
          </div>
        ))}
      </Card>
    </div>
  )
}
