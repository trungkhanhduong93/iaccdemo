// Thanh trên: đơn vị kế toán, cửa hàng làm việc, nút "Trải nghiệm gói" đổi gói, tài khoản. Vai trò lấy theo tài khoản đăng nhập.
// Tìm nhanh nằm ở sidebar; kỳ chọn ở bộ lọc từng màn.
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { donViHienTai, dsCuaHang, dsDonVi, dungThuDv, loaiHinhDv, useSession, cheDoHienTai, denBoMst, goiGoc, traiNghiemGoi } from './session'
import { cheDoCuaGoi } from './che-do'
import { GOI, GOIS, demTheoGoi, goiKhuyenDung } from './plan'
import { BAN_DEV } from './ban-dev'
import { BangThu } from './BangThu'
import { NHAC_DUNG_THU } from './trai-nghiem'
import { NutThanhTren } from './thong-bao/ThanhTren'
import { ROLE } from '../data/mock'
import { Icon } from '../ui/Icon'
import { FigmaStoreIcon } from '../ui/FigmaIcon'
import { Pk } from '../ui/Page'
import { Dropdown, MenuHead, MenuItem, MenuSep } from '../ui/Dropdown'
import { useThemDonVi } from '../modules/onboarding/OnboardFabi'


export function Topbar({ onSearch }: { onSearch?: () => void }) {
  const { s, set } = useSession()
  const nav = useNavigate()
  const coDaiDuoi = useLocation().pathname === '/app/trang-chu/tong-quan'   // Trang chủ đã có nút Quay về ở dải trải nghiệm
  const dv = donViHienTai(s)
  const dt = dungThuDv(s)
  const themDv = useThemDonVi()
  const goc = goiGoc(s)
  const goiThat = goc?.goi ?? s.goi
  const loai = loaiHinhDv(s, dv)
  const goiCao = GOIS.slice(GOIS.indexOf(goiThat) + 1).filter(g => g !== 'PR' || loai === 'dn')   // không mời Pro với hộ kinh doanh (QD165)
  const goiGoiY = goiKhuyenDung(loai)
  const [bangThu, setBangThu] = useState(false)
  const dsCn = dsCuaHang(s)
  const cn = dsCn.find(c => c.id === s.cuaHang)
  const ten = s.ten.split(' ').slice(-2).map(x => x[0]).join('')

  return (
    <header className="topbar">
      <Dropdown btnClass="dv-btn" title="Đổi đơn vị kế toán" width={410} label={<>
        <span className="dv-av">{dv.viettat}</span>
        <span style={{ minWidth: 0 }}><small>{dv.mst
          ? `${loaiHinhDv(s, dv) === 'hkd' ? 'Hộ kinh doanh' : 'Công ty'} · MST ${dv.mst} · ${cheDoHienTai(s).ngan}`
          // chưa có MST: nhãn cam Bổ sung MST mở hộp Thông tin kê khai ở màn Kê khai thuế (gói có màn này), gói khác mở Thông tin đơn vị; kèm tên thông tư, loại hình (file "Chỉnh text Onboarding.xlsx", 29/10/2026)
          : <><span className="dv-bo-mst" role="link" tabIndex={0} title="Khai mã số thuế của đơn vị"
              onClick={e => { e.stopPropagation(); nav(denBoMst(s.goi)) }}
              onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); nav(denBoMst(s.goi)) } }}><Icon n="info" className="ic sm" />Bổ sung MST</span>
            {` · ${cheDoHienTai(s).ngan.replace(/^TT\s*/, 'Thông tư ')} · ${loaiHinhDv(s, dv) === 'hkd' ? 'Hộ kinh doanh' : 'Công ty'}`}</>}
        </small><b>{dv.ten}</b></span>
        <Icon n="chevd" className="ic sm" />
      </>}>
        {dong => <>
          <MenuHead right={<small className="mh-n">{dsDonVi(s).length} đơn vị</small>}>Đơn vị kế toán</MenuHead>
          {dsDonVi(s).map(d => (
            <MenuItem key={d.id} on={d.id === s.donVi} icon={<span className="dv-av">{d.viettat}</span>}
              desc={<>{d.mst ? `MST ${d.mst}` : 'Chưa khai MST'} · {d.goi !== 'PR' && loaiHinhDv(s, d) === 'hkd' ? 'TT152' : cheDoCuaGoi(d.goi).ngan} · {d.diem} điểm bán</>} right={<Pk g={d.goi} />}
              onClick={() => { set({ donVi: d.id, goi: d.goi, cuaHang: 'all' }); dong(); nav('/app') }}>{d.ten}</MenuItem>
          ))}
          <MenuSep />
          <MenuItem icon="plus" onClick={() => { dong(); themDv() }} desc="Kết nối cửa hàng FABi chưa dùng kế toán">Thêm đơn vị kế toán</MenuItem>
          <MenuItem icon="doc" to="/don-vi">Quản lý đơn vị kế toán</MenuItem>{/* trang của tài khoản FABi (T906) */}
        </>}
      </Dropdown>

      <div className="tb-sep" />

      <Dropdown btnClass="cn-btn" align="start" width={300} title="Chọn cửa hàng làm việc. Chứng từ thêm mới lập cho cửa hàng này"
        label={<><FigmaStoreIcon size={20} /><span className="cn-t"><small>Cửa hàng</small><b>{cn ? cn.ten : 'Tất cả cửa hàng'}</b></span><Icon n="chevd" className="ic sm" /></>}>
        {dong => <>
          <MenuHead right={<small className="mh-n">{dsCn.length} cửa hàng</small>}>Cửa hàng làm việc</MenuHead>
          <MenuItem on={!cn} icon="layers" desc="Chỉ xem gộp, chưa lập chứng từ" onClick={() => { set({ cuaHang: 'all' }); dong() }}>Tất cả cửa hàng</MenuItem>
          <MenuSep />
          {dsCn.map(c => (
            <MenuItem key={c.id} on={c.id === s.cuaHang} icon="cuahang" onClick={() => { set({ cuaHang: c.id }); dong() }}>{c.ten}</MenuItem>
          ))}
          <MenuSep />
          <MenuItem icon="edit" to="/app/danh-muc/cua-hang">Danh mục cửa hàng</MenuItem>
        </>}
      </Dropdown>

      <span className="grow" />

      {onSearch && (
        <button
          type="button"
          className="topbar-tim-btn"
          onClick={onSearch}
          title="Tìm màn hình, chứng từ, báo cáo (Ctrl K)"
        >
          <Icon n="search" className="ic sm" />
          <span>Tìm kiếm…</span>
          <span className="kbd">Ctrl K</span>
        </button>
      )}

      {/* đơn vị đang dùng thử: còn bao nhiêu ngày, bấm mở Gói thuê bao để mua (T158, QD165) */}
      {dt && <button type="button" className={`tb-dung-thu${dt.con <= NHAC_DUNG_THU ? ' gan-het' : ''}`} title={`Dùng thử đến ${dt.den}. Bấm để chọn gói`} onClick={() => nav('/app/he-thong/goi-thue-bao')}>
        <Icon n="clock" className="ic sm" /><span>Dùng thử · {dt.con ? <>còn <b>{dt.con}</b> ngày</> : <b>hết hạn hôm nay</b>}</span></button>}
      {goc && !coDaiDuoi && <button type="button" className="tb-dung-thu" title={`Đang trải nghiệm gói ${GOI[s.goi].ten}`} onClick={() => set(traiNghiemGoi(s, goc.goi))}>
        <Icon n="swap" className="ic sm" /><span>Quay về gói <b>{GOI[goc.goi].ten}</b></span></button>}
      {/* chỉ gợi ý gói cao hơn gói đang dùng thật; về gói thật bằng nút Quay về (T1143) */}
      {/* chỉ còn một gói cao hơn thì bấm là vào luôn, không sổ danh sách; đang trải nghiệm gói đó thì ẩn (T1164) */}
      {goiCao.length === 1 && !goc && <button type="button" className="demo" title={`Bấm để trải nghiệm giao diện gói ${GOI[goiCao[0]].ten}`} onClick={() => set(traiNghiemGoi(s, goiCao[0]))}>
        <Icon n="sparkle" className="ic sm" /><span>Trải nghiệm</span><Pk g={goiCao[0]} /></button>}
      {goiCao.length > 1 && <Dropdown btnClass="demo" align="end" width={330} title="Bấm để trải nghiệm giao diện các gói khác"
        label={<><Icon n="sparkle" className="ic sm" /><span>Trải nghiệm gói</span><Pk g={goc ? s.goi : goiGoiY} /><Icon n="chevd" className="ic sm" /></>}>
        {dong => <>
          <MenuHead right={<span className="chip warn">Bản mẫu</span>}>Trải nghiệm gói</MenuHead>
          {goiCao.map(g => {
            const n = demTheoGoi(g)
            return (
              <MenuItem key={g} on={s.goi === g} icon={<span className={`mi-goi ${GOI[g].cls}`}>{g}</span>}
                desc={<>{cheDoCuaGoi(g).ngan} · {n.co}/{n.tong} tính năng</>} onClick={() => { set(traiNghiemGoi(s, g)); dong() }}>{GOI[g].ten}</MenuItem>
            )
          })}
        </>}
      </Dropdown>}

      {/* Hỗ trợ, tải ứng dụng, ngôn ngữ, chuông mở khung thông báo; mọi gói đều có (T803, QD108) */}
      <NutThanhTren />
      <Dropdown btnClass="avatar" align="end" width={290} title={s.ten} label={ten}>
        {dong => <>
          <div className="mi-user">
            <span className="avatar">{ten}</span>
            <span className="mi-t"><b>{s.ten}</b><small>{s.email}</small></span>
          </div>
          <div className="mi-user-goi"><span className="chip">{ROLE[s.role]}</span><Pk g={s.goi} /><span className="muted">{dv.viettat} · {cheDoHienTai(s).ngan}</span></div>
          <MenuSep />
          <MenuItem icon="layers" to="/app/he-thong/goi-thue-bao">Gói thuê bao</MenuItem>
          <MenuItem icon="swap" to="/chon-don-vi">Đổi đơn vị kế toán</MenuItem>
          <MenuItem icon="doc" to="/don-vi" right={<small className="mh-n">{dsDonVi(s).length} đơn vị</small>}>Quản lý đơn vị kế toán</MenuItem>
          {s.goi !== 'S' && <MenuItem icon="users" to="/app/he-thong/nguoi-dung">Người sử dụng</MenuItem>}   {/* gói Standard mới không có Người dùng (T472) */}
          <MenuItem icon="cog" to="/app/he-thong/cau-hinh">Cấu hình kế toán</MenuItem>
          {BAN_DEV && <MenuItem icon="edit" onClick={() => { dong(); setBangThu(true) }} desc="Chỉ có ở bản dev">Trạng thái thử</MenuItem>}
          <MenuSep />
          <MenuItem icon="logout" danger onClick={() => { dong(); set({ loggedIn: false }); nav('/dang-nhap') }}>Đăng xuất</MenuItem>
        </>}
      </Dropdown>
      {bangThu && <BangThu onDong={() => setBangThu(false)} />}
    </header>
  )
}
