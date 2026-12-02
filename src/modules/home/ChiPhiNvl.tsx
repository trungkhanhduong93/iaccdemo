// Chi phí NVL trong tháng gói Standard (T232, T945): mở từ thẻ Chi phí nguyên vật liệu ở trang chủ.
// Cách tính chung cả công ty, chọn ở Thông tin đơn vị (T767): kiểm kê định kỳ hoặc tổng chi phí mua hàng trong tháng.
// Xem mọi cửa hàng: bảng từng cửa hàng, bấm dòng mở hộp chi tiết cửa hàng đó (T953). Xem một cửa hàng (chọn trên thanh trên hoặc ?cn=):
// bảng mặt hàng NVL gồm mã, tên, ĐVT, số lượng tồn đầu, mua, tồn cuối, sử dụng, giá gần nhất, giá vốn (T768).
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Col, ScreenProps } from '../types'
import { cuaHangHienTai, useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { Icon } from '../../ui/Icon'
import { Note } from '../../ui/Page'
import { Table } from '../../ui/Table'
import { ThongBao } from '../../ui/ThongBao'
import { money, moneyD, pct, soLuong } from '../../ui/format'
import { useMoTuTrangChu } from '../../app/tuTrangChu'
import { NutXuatExcel } from '../../ui/CongCuDs'
import { xuatBangExcel } from '../../ui/xuatBangExcel'
import { CACH_NVL, DI_DOI_CACH_NVL, canKiemKeCuoiThang, daKhoaThang, ngayKiemKeGanNhat, nvlHangKy, nvlKy } from './chi-phi-nvl'
import { TheTongChiPhi, type OCachTinh } from './TheTongChiPhi'
import { HopChiTietChiPhi } from './HopChiTietChiPhi'

const THANG = [7, 8, 9, 10]

export function ChiPhiNvl(_: ScreenProps) {
  const moTuTrangChu = useMoTuTrangChu()   // liên kết trong màn mở kèm nút về Trang chủ (T232)
  const { s, toast } = useSession()
  const [tham, setTham] = useSearchParams()
  const thang = THANG.includes(Number(tham.get('thang'))) ? Number(tham.get('thang')) : 10
  const cnThanh = cuaHangHienTai(s)
  // cửa hàng xem: cửa hàng trên thanh trên, không có thì cửa hàng bấm từ bảng (?cn=)
  const cn = cnThanh ?? CUA_HANG.find(c => c.id === tham.get('cn'))
  const doi = (p: Record<string, string | undefined>) => {
    const n = new URLSearchParams(tham)
    Object.entries(p).forEach(([k, v]) => v === undefined ? n.delete(k) : n.set(k, v))
    setTham(n, { replace: true })
  }
  const tong = nvlKy(s, cn ? [cn.id] : [], thang)
  const kk = tong.cach === 'kk'
  const dt = tong.ds.reduce((a, x) => a + x.dt, 0)
  const khoa = daKhoaThang(thang)
  const dsHang = cn ? nvlHangKy(s, [cn.id], thang) : []
  const [boQua, setBoQua] = useState(false)
  const [moChiTiet, setMoChiTiet] = useState(false)
  const [moCn, setMoCn] = useState<string | null>(null)   // cửa hàng đang mở hộp chi tiết (T953)
  const dongMo = tong.ds.find(x => x.cn === moCn)
  const dsHangMo = dongMo ? nvlHangKy(s, [dongMo.cn], thang) : []
  const dsChuaKk = tong.ds.filter(x => x.chuaKk)
  const coCanhBao = canKiemKeCuoiThang(s, thang) && dsChuaKk.length > 0
  const ngayCuoi = `${new Date(2026, thang, 0).getDate()}/${String(thang).padStart(2, '0')}`

  const ngayKk = kk ? ngayKiemKeGanNhat(thang, cn ? [cn.id] : []) : undefined
  // ngày kiểm kê gần nhất chưa phải ngày cuối tháng (hoặc chưa có phiếu): cảnh báo chưa kiểm kê cuối kỳ, trừ tháng đã khoá sổ
  const ngayCuoiThang = new Date(2026, thang, 0).getDate()
  const chuaKkCuoiKy = (ngay?: string) => kk && !khoa && (!ngay || Number(ngay.split('/')[0]) !== ngayCuoiThang)
  const cachTinh: OCachTinh[] = kk
    ? [
        { nhan: 'Tồn đầu kỳ', so: tong.tonDau, phu: `Tồn đầu tháng ${thang}` },
        { dau: '+', nhan: 'Mua trong tháng', so: tong.mua, mau: 'cam', phu: <Link to="/app/mua-hang/4-1-1">Xem phiếu mua hàng</Link> },
        { dau: '−', nhan: 'Tồn cuối kỳ', so: tong.tonCuoi, mau: 'xam', phu: <>
          {ngayKk && <span className="nvl-kk-tin">Ngày kiểm kê gần nhất {ngayKk}</span>}
          <span className="nvl-kk-hang">
            {chuaKkCuoiKy(ngayKk) && <span className="nvl-kk-do">Chưa kiểm kê cuối kỳ</span>}
            <Link to="/app/kho/5-1-10/moi" className="btn sm pri"><Icon n="clipboard" className="ic sm" kieu="net" />Kiểm kê ngay</Link>
          </span>
        </> },
      ]
    : [
        { nhan: 'Tổng chi phí mua hàng trong tháng', phu: 'Chi phí NVL là tổng tiền các phiếu mua hàng NVL trong tháng.', vien: true, rong: true },
      ]

  const phuThe = kk && coCanhBao && boQua ? (
    <button type="button" className="nvl-chip-bao" onClick={() => setMoChiTiet(true)}>
      {dsChuaKk.length} cửa hàng chưa kiểm kê {ngayCuoi}
    </button>
  ) : undefined
  const goiY = <>Phương pháp tính chi phí NVL chung cả công ty: <b>{CACH_NVL[tong.cach].ten}</b> · {kk ? 'Tồn đầu kỳ + Mua trong tháng − Tồn cuối kỳ theo báo cáo nhập xuất tồn. Số xuất dùng NVL theo báo cáo nhập xuất tồn' : 'Chi phí NVL là tổng tiền phiếu mua hàng NVL trong tháng'}</>

  // Kiểm kê định kỳ: đủ số lượng tồn đầu, mua, tồn cuối, sử dụng; tổng chi phí mua hàng thì giá vốn là tiền mua, chỉ còn số lượng mua
  const cotSl: [keyof typeof dsHang[number], string][] = kk
    ? [['slDau', 'Tồn đầu kỳ'], ['slMua', 'Mua trong kỳ'], ['slCuoi', 'Tồn cuối kỳ'], ['slDung', 'Sử dụng trong kỳ']]
    : [['slMua', 'Mua trong kỳ']]
  const cotHang: Col[] = [
    { k: 'ma', t: 'Mã hàng', cls: 'code' }, { k: 'ten', t: 'Tên hàng' }, { k: 'dvt', t: 'ĐVT' },
    ...cotSl.map(([k, t]) => ({ k, t, num: true, r: (r: Record<string, unknown>) => soLuong(Number(r[k])) })),
    { k: 'gia', t: 'Giá gần nhất', num: true },
    { k: 'tien', t: 'Chi phí NVL', num: true },
  ]
  // Hộp chi tiết ghi rõ cột số lượng (T953)
  const TEN_SL: Record<string, string> = { slDau: 'SL tồn đầu', slMua: 'SL mua', slCuoi: 'SL tồn cuối', slDung: 'SL sử dụng' }
  const cotHop = cotHang.filter(c => kk || c.k !== 'gia').map(c => ({ ...c, t: c.k === 'gia' ? 'Giá mua gần nhất' : TEN_SL[c.k] ?? c.t }))   // hộp chỉ có cột Giá mua gần nhất khi kiểm kê định kỳ

  const cotCn: Col[] = [
    { k: 'stt', t: 'STT', c: true, w: 56, wCung: true },
    // tên cửa hàng màu liên kết cho biết bấm được; bấm lan lên dòng mở bảng mặt hàng (T491, T768)
    { k: 'ten', t: 'Cửa hàng', r: r => r.id ? (
      <span className="nvl-ten-o">
        <button type="button" className="ds-link-so nvl-ten-cn" title={`Xem chi phí NVL ${r.ten}`}>{r.ten}</button>
        {Boolean(r.chuaKk) && <span className="nvl-chip-chua">Chưa kiểm kê</span>}
      </span>
    ) : r.ten },
    // Kiểm kê định kỳ: đủ ba số của công thức; tổng chi phí mua hàng thì giá vốn chính là tiền mua, không lặp cột
    ...(kk ? [{ k: 'ngayKk', t: 'Ngày kiểm kê', w: 270, wCung: true, r: (r: Record<string, unknown>) => r.id ? (
      <span className="nvl-kk">
        <span>{String(r.ngayKk)}</span>
        {Boolean(r.canKk) && (
          <span className="nvl-kk-do">Chưa kiểm kê cuối kỳ.{' '}
            <Link to={`/app/kho/5-1-10/moi?cn=${r.id}`} className="nvl-kk-lk" onClick={e => e.stopPropagation()}>Kiểm kê ngay</Link>
          </span>
        )}
      </span>
    ) : '' }, { k: 'tonDau', t: 'Tồn đầu kỳ', num: true, w: 118, wCung: true }, { k: 'mua', t: 'Mua trong tháng', num: true, w: 140, wCung: true }, { k: 'tonCuoi', t: 'Tồn cuối kỳ', num: true, w: 118, wCung: true }] : []),
    { k: 'tien', t: 'Chi phí NVL', num: true, w: 118, wCung: true, r: r => <b>{money(Number(r.tien))}</b> },
    { k: 'dt', t: 'Doanh thu', num: true, w: 118, wCung: true },
    { k: 'tyLe', t: '% Doanh thu', num: true, w: 112, wCung: true, r: r => pct(Number(r.tyLe)) },
  ]

  // Xuất Excel bảng đang xem: mọi cửa hàng, hoặc mặt hàng của một cửa hàng
  const loiXuat = () => toast('Không xuất được file Excel')
  const xuat = () => !cn ? xuatBangExcel(`Chi phí NVL tháng ${thang}/2026`, `Tất cả cửa hàng · ${CACH_NVL[tong.cach].ten}`,
      [{ t: 'Cửa hàng', rong: 28 }, ...(kk ? [{ t: 'Ngày kiểm kê', rong: 14 }, { t: 'Tồn đầu kỳ', so: true }, { t: 'Mua trong tháng', so: true }, { t: 'Tồn cuối kỳ', so: true }] : []),
        { t: 'Chi phí NVL', so: true }, { t: 'Doanh thu', so: true }, { t: '% Doanh thu', rong: 14 }],
      tong.ds.map(d => [d.ten, ...(kk ? [ngayKiemKeGanNhat(thang, [d.cn]) ?? 'Chưa kiểm kê', d.tonDau ?? 0, d.mua, d.tonCuoi ?? 0] : []), d.tien, d.dt, pct(d.dt ? d.tien / d.dt : 0)]),
      ['Cộng', ...(kk ? ['', tong.tonDau, tong.mua, tong.tonCuoi] : []), tong.tien, dt, pct(dt ? tong.tien / dt : 0)]).catch(loiXuat)
    : xuatBangExcel(`Chi phí NVL ${cn.ten} tháng ${thang}/2026`, CACH_NVL[tong.cach].ten,
    [{ t: 'Mã hàng', rong: 12 }, { t: 'Tên hàng', rong: 30 }, { t: 'ĐVT', rong: 8 }, ...cotSl.map(([, t]) => ({ t, so: true })), { t: 'Giá gần nhất', so: true }, { t: 'Chi phí NVL', so: true }],
    dsHang.map(h => [h.ma, h.ten, h.dvt, ...cotSl.map(([k]) => Number(h[k])), h.gia, h.tien]),
    [`${dsHang.length} mặt hàng`, '', '', ...cotSl.map(() => ''), '', tong.tien]).catch(loiXuat)
  const ve = cn && !cnThanh ? <button type="button" className="cpt-ve" title="Về mọi cửa hàng" aria-label="Về mọi cửa hàng" onClick={() => doi({ cn: undefined })}><Icon n="chevl" /></button>
    : <Link to="/app/trang-chu/tong-quan" className="cpt-ve" title="Về Tổng quan" aria-label="Về Tổng quan"><Icon n="chevl" /></Link>

  return (
    <div className="page cpt-trang" onClickCapture={moTuTrangChu}>   {/* phần đầu, thẻ tổng cố định; phần dưới cuộn riêng (T263) */}
      <div className="cpt-dau">
        {ve}
        <h1>Chi phí NVL tháng {thang}/2026</h1>
        <span className="grow" />
        <Link to={DI_DOI_CACH_NVL} className="btn sm ghost">Đổi cách tính</Link>
        <NutXuatExcel onXuat={xuat} />
      </div>
      {coCanhBao && !boQua && (
        <section className="nvl-bao" role="alert">
          <Icon n="alert" className="ic" />
          <span className="nvl-bao-chu">
            <b>{dsChuaKk.length} cửa hàng chưa có phiếu kiểm kê ngày {ngayCuoi}.</b> Chi phí NVL của các cửa hàng này đang lấy tồn cuối theo báo cáo nhập xuất tồn.
          </span>
          <button type="button" className="btn sm nvl-bao-bo" onClick={() => setBoQua(true)}>Bỏ qua</button>
          <button type="button" className="btn sm pri" onClick={() => setMoChiTiet(true)}>Xem chi tiết</button>
        </section>
      )}
      <TheTongChiPhi
        nhan={`${kk ? 'Tổng chi phí NVL' : 'Tổng chi phí mua hàng'}${cn ? ` · ${cn.ten}` : ''}`}
        tien={tong.tien}
        phu={phuThe}
        gon
        goiY={goiY}
        lienKet={<Link to="/app/mua-hang/4-1-1" className="btn sm"><Icon n="bill" className="ic sm" />Xem phiếu mua hàng</Link>}
        tyLe={dt ? tong.tien / dt : 0}
        dt={dt}
        cachTinh={cachTinh}
      />
      <div className="cpt-cuon">
      {khoa && <Note kind="gray" icon="lock">Tháng {thang}/2026 đã khoá sổ: chi phí NVL giữ theo cách tính lúc khoá, không sửa được.</Note>}
      <section className="card nvl-bang">
        {cn ? <>
        <Table cols={[{ k: 'stt', t: 'STT', c: true, w: 56, wCung: true }, ...cotHang]} rows={dsHang.map((h, i) => ({ stt: i + 1, ...h }))} sum={{ ma: `${dsHang.length} mặt hàng`, tien: tong.tien }} />
        </> : <>
          <Table cols={cotCn}
            rows={tong.ds.map((x, i) => ({ stt: i + 1, id: x.cn, ten: x.ten, ngayKk: kk ? (ngayKiemKeGanNhat(thang, [x.cn]) ?? 'Chưa kiểm kê') : '', canKk: chuaKkCuoiKy(ngayKiemKeGanNhat(thang, [x.cn])), tonDau: x.tonDau, mua: x.mua, tonCuoi: x.tonCuoi, dt: x.dt, tien: x.tien, chuaKk: x.chuaKk, tyLe: x.dt ? x.tien / x.dt : 0 }))}
            sum={{ ten: 'Cộng', ...(kk ? { ngayKk: '', tonDau: tong.tonDau, mua: tong.mua, tonCuoi: tong.tonCuoi } : {}), dt, tien: tong.tien, tyLe: dt ? tong.tien / dt : 0 }}
            onRow={r => setMoCn(String(r.id))} />
        </>}
      </section>
      </div>
      {dongMo && (
        <HopChiTietChiPhi
          tieuDe={`Chi phí NVL tháng ${String(thang).padStart(2, '0')}/2026`}
          phu={dongMo.ten}
          cotTong={['tien']}
          cols={cotHop}
          rows={dsHangMo.map(h => ({ ...h }))}
          onXuat={ds => xuatBangExcel(`Chi phí NVL ${dongMo.ten} tháng ${thang}/2026`, CACH_NVL[tong.cach].ten,
            [{ t: '#', so: true }, { t: 'Mã hàng', rong: 12 }, { t: 'Tên hàng', rong: 30 }, { t: 'ĐVT', rong: 8 }, ...cotSl.map(([k]) => ({ t: TEN_SL[k], so: true })), ...(kk ? [{ t: 'Giá mua gần nhất', so: true }] : []), { t: 'Chi phí NVL', so: true }],
            ds.map((h, i) => [i + 1, String(h.ma), String(h.ten), String(h.dvt), ...cotSl.map(([k]) => Number(h[k])), ...(kk ? [Number(h.gia)] : []), Number(h.tien)]),
            ['', 'Cộng', '', '', ...cotSl.map(() => ''), ...(kk ? [''] : []), ds.reduce((a, h) => a + Number(h.tien), 0)]).catch(loiXuat)}
          onDong={() => setMoCn(null)}
        />
      )}
      {moChiTiet && coCanhBao && (
        <ThongBao
          loai="canhBao"
          tieuDe={`Cửa hàng chưa kiểm kê ngày ${ngayCuoi}`}
          moTa="Kiểm kê thực tế ngày cuối tháng để tồn cuối khớp hàng còn trong kho."
          nutPhu="Đóng"
          onDong={() => setMoChiTiet(false)}
        >
          <div className="nvl-hop-ds">
            {dsChuaKk.map(c => (
              <div key={c.cn} className="nvl-hop-dong">
                <div className="nvl-hop-ten">
                  <b>{c.ten}</b>
                  <span>Tồn cuối theo NXT {moneyD(c.tonCuoi ?? 0)}</span>
                </div>
                <Link to="/app/kho/5-1-10/moi" className="btn sm pri" onClick={() => setMoChiTiet(false)}>
                  Kiểm kê ngày {ngayCuoi}
                </Link>
              </div>
            ))}
          </div>
        </ThongBao>
      )}
    </div>
  )
}
