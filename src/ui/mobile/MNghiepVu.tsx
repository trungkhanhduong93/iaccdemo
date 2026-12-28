import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useSession, goiChinhGanNhan, goiNhanApp } from '../../app/session'
import { goiMoi } from '../../app/trai-nghiem'
import { MODULES, duongDan, hienMan, hienPhanHe, moDuoc, nhanTab, phanHeKhoa, tabCua, tenPhanHe } from '../../app/registry'
import { GOI, anNgoaiGoi, minGoi, type Goi } from '../../app/plan'
import type { ModuleDef, ScreenDef } from '../../modules/types'
import { Icon } from '../Icon'
import { Pk } from '../Page'
import { coManMobile, manDauMobile, manMobile } from './manMobile'
import { MChiMayTinh } from './MChiMayTinh'

interface ChucNang {
  ten: string
  to: string
  icon: string
  code?: string
  slug?: string
  khoa?: boolean
  goiMin?: Goi
  banTay?: boolean   // mục Bán hàng lập tay: trên web là tab con của 3.1.1, nhãn gói tính theo tab đó
}

export function MNghiepVu() {
  const { s } = useSession()
  const [params] = useSearchParams()
  const [tuKhoa, setTuKhoa] = useState('')
  const modKey = params.get('m')

  // Chỉ hiện màn mà gói Free hoặc Standard mở được trên điện thoại, áp cho mọi gói (Trum chốt 13/10/2026, T194; gói Free ẩn màn ngoài gói, T299)
  // Mục Bán hàng của gói Pro là chứng từ lập tay 3.1.1?tay=1 như gói Plus, không dùng màn 3.1.7 nữa (T1172).
  // Bán nội bộ 3.1.3 chỉ gói Pro có, là mục riêng, không là tab của Bán hàng POS (T1172)
  const manMoTrenMobile = (sc: ScreenDef) =>
    hienMan(sc, s.goi, s.cheDo, s) && (anNgoaiGoi(s.goi) ? moDuoc(sc, s.goi) : (moDuoc(sc, 'S') || moDuoc(sc, 'PL') || (sc.code === '3.1.3' && moDuoc(sc, s.goi))))

  const dsPhanHe = MODULES.filter(
    m =>
      hienPhanHe(m, s.goi) &&
      m.key !== 'tien-ich' &&   // tạm ẩn Tiện ích trên điện thoại ở mọi gói, bỏ dòng này để mở lại (T1166; trước chỉ ẩn gói Plus, T1013)
      m.key !== 'trang-chu' &&
      m.key !== 'bao-cao' &&
      m.key !== 'danh-muc' &&
      m.key !== 'he-thong' &&
      m.key !== 'thao-tac-nhanh' &&
      (!anNgoaiGoi(s.goi) || !phanHeKhoa(m, s.goi)) &&
      tabCua(m).some(sc => manMoTrenMobile(sc) && (!anNgoaiGoi(s.goi) || moDuoc(sc, s.goi))) &&
      coManMobile(m, s.goi)
  )

  const modHienTai = modKey ? dsPhanHe.find(m => m.key === modKey) : null

  // Chuyển hướng thẳng nếu truy cập theo query m=... cũ
  if (modHienTai) {
    return <Navigate to={duongDan(modHienTai, manDauMobile(modHienTai, s.goi))} replace />
  }

  // Lấy các chức năng điện thoại của từng phân hệ theo kiểu danh sách gọn iOS (T353 điểm 13)
  const layCacChucNang = (m: ModuleDef): ChucNang[] => {
    // 1. Phân hệ Thu chi chỉ một mục Thu, chi tiền (T572): Chuyển quỹ đã là tab trong danh sách, số dư ban đầu khai ở Danh mục Quỹ tiền
    if (m.key === 'tien') {
      // Tách Thu chi thành 3 menu: Tiền mặt, Ngân hàng (tab Tất cả, Thu, Chi, Báo cáo), Chuyển quỹ (danh sách và Báo cáo)
      return [
        { ten: 'Tiền mặt', to: '/app/tien/2-1-1?nhom=tm', icon: 'cashin', code: '2.1.1', slug: '2-1-1' },
        { ten: 'Ngân hàng', to: '/app/tien/2-1-1?nhom=nh', icon: 'bank', code: '2.1.1', slug: '2-1-1' },
        { ten: 'Chuyển quỹ', to: '/app/tien/2-1-1?nhom=cq', icon: 'swap', code: '2.1.1', slug: '2-1-1' },
      ]
    }

    // 2. Các phân hệ khác: lấy màn điện thoại từ tabCua(m) (bỏ Báo cáo)
    const screens = tabCua(m, s.goi).filter(
      sc =>
        sc.kind !== 'quytrinh' &&
        sc.kind !== 'baocao' &&
        sc.slug !== 'bao-cao' &&
        nhanTab(sc) !== 'Báo cáo' &&
        sc.code !== '5.1.12' &&   // Tồn kho ban đầu mở từ màn Số dư ban đầu, không là mục riêng của Nghiệp vụ
        !sc.voucher?.dieuChinh &&   // Xuất, Nhập điều chỉnh là tab trong màn Kiểm kê (T588)
        manMoTrenMobile(sc) &&
        (!anNgoaiGoi(s.goi) || moDuoc(sc, s.goi)) &&
        manMobile(sc, m) !== MChiMayTinh
    )

    if (screens.length > 0) {
      // Gói Plus, Pro (T831, T1172): 3.1.1 web gộp FABi và lập tay; điện thoại thêm mục Bán hàng (chứng từ lập tay) ngay dưới Bán hàng POS
      const banTay = m.key === 'ban-hang' && (s.goi === 'PL' || s.goi === 'PR')
      const icon317 = m.screens.find(x => x.code === '3.1.7')?.icon
      return screens.flatMap(sc => [sc, ...(banTay && sc.code === '3.1.1' ? [{ ...sc, ten: 'Bán hàng', tay: true }] : [])]).map(sc => 'tay' in sc ? {
        ten: 'Bán hàng',
        to: `${duongDan(m, sc)}?tay=1`,
        icon: icon317 || sc.icon || m.icon || 'doc',
        code: sc.code,
        slug: sc.slug,
        khoa: false,
        banTay: true,
      } : {
        ten: nhanTab(sc),
        to: duongDan(m, sc),
        icon: sc.icon || m.icon || 'doc',
        code: sc.code,
        slug: sc.slug,
        khoa: !anNgoaiGoi(s.goi) && !moDuoc(sc, s.goi),
        goiMin: sc.code ? minGoi(sc.code) : undefined,
      })
    }

    // Màn đầu điện thoại nếu không có màn nào trong tabCua
    const md = manDauMobile(m, s.goi)
    return [
      {
        ten: nhanTab(md) || tenPhanHe(m, s.goi).ten,
        to: duongDan(m, md),
        icon: md.icon || m.icon || 'doc',
        code: md.code,
        slug: md.slug,
        khoa: !anNgoaiGoi(s.goi) && !moDuoc(md, s.goi),
        goiMin: md.code ? minGoi(md.code) : undefined,
      },
    ]
  }

  // Tên nhóm theo chuẩn Figma MB02
  const layTenNhom = (key: string, tenGoc: string) => {
    if (key === 'tien') return 'THU CHI'
    if (key === 'ban-hang') return 'KẾ TOÁN BÁN HÀNG'
    if (key === 'mua-hang') return 'KẾ TOÁN MUA HÀNG'
    if (key === 'kho') return 'KHO'   // nhóm Kho gồm Nhập kho, xuất, kiểm kê (T824)
    if (key === 'ccdc') return 'CHI PHÍ PHÂN BỔ'
    return tenGoc.toUpperCase()
  }

  // Danh sách phân hệ và chức năng đã lọc theo gói, chưa lọc từ khoá
  const dsNhomDayDu = dsPhanHe
    .filter(m => !anNgoaiGoi(s.goi) || !phanHeKhoa(m, s.goi))
    .map(m => ({ mod: m, items: layCacChucNang(m) }))
    .filter(g => g.items.length > 0)

  const tongSoNv = dsNhomDayDu.reduce((acc, g) => acc + g.items.length, 0)
  const tongSoNhom = dsNhomDayDu.length

  const q = tuKhoa.trim().toLowerCase()

  const dsHien = q
    ? dsNhomDayDu
        .map(g => ({
          ...g,
          items: g.items.filter(cn => cn.ten.toLowerCase().includes(q) || (cn.code && cn.code.includes(q))),
        }))
        .filter(g => g.items.length > 0)
    : dsNhomDayDu

  return (
    <div className={`m-t498-nv-trang${s.goi !== 'S' ? ' m-nen-tc' : ''}`}>
      {/* ── Header gradient xanh theo MBaoCao (T505) ── */}
      <header className="m-bc-hdr-gradient">
        <div className="m-bc-hdr-top">
          <div className="m-bc-hdr-tieu-de-hang">
            <h1 className="m-bc-hdr-tieu-de">Nghiệp vụ</h1>
            <span className="m-bc-hdr-chip-goi">
              {GOI[goiNhanApp(s)].ten.toUpperCase()}
            </span>
          </div>
          <div className="m-bc-hdr-phu">
            {`${tongSoNv} nghiệp vụ · ${tongSoNhom} nhóm`}
          </div>
        </div>

        <div className="m-bc-hdr-tim-wrap">
          <div className="m-bc-hdr-tim">
            <Icon n="search" className="m-bc-hdr-tim-ic ic sm" />
            <input
              type="text"
              className="m-bc-hdr-tim-inp"
              placeholder="Tìm nghiệp vụ, chứng từ…"
              value={tuKhoa}
              onChange={e => setTuKhoa(e.target.value)}
              aria-label="Tìm kiếm nghiệp vụ"
            />
            {tuKhoa && (
              <button
                type="button"
                className="m-bc-hdr-tim-x"
                onClick={() => setTuKhoa('')}
                aria-label="Xoá tìm kiếm"
              >
                <Icon n="x" className="ic sm" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Danh sách phân hệ dạng thẻ theo Figma MB02 ── */}
      <div className="m-t498-nv-ds">
        {dsHien.length === 0 ? (
          <div className="m-t498-nv-trong">
            Không tìm thấy nghiệp vụ phù hợp
          </div>
        ) : (
          dsHien.map(({ mod, items }) => (
            <div key={mod.key} className="m-t498-nv-nhom">
              <div className="m-t498-nv-nhom-tieu">
                {layTenNhom(mod.key, tenPhanHe(mod, s.goi).ten)}
              </div>
              <div className="m-t498-nv-card">
                {items.map((cn, idx) => (
                  <div key={cn.to} className="m-t498-nv-item-wrap">
                    <Link to={cn.to} className="m-t498-nv-item">
                      <div className="m-t498-nv-item-ic">
                        <Icon n={cn.icon} kieu="khoi" className="ic" />
                      </div>
                      <span className="m-t498-nv-item-ten">{cn.ten}</span>
                      {(() => {   // nhãn gói lúc trải nghiệm (T1146)
                        const chinh = goiChinhGanNhan(s)
                        const sc = mod.screens.find(x => cn.banTay ? x.code === '3.1.1' : x.slug === cn.slug)
                        const g = chinh && sc && goiMoi(mod, sc, chinh, cn.banTay ? 'tay' : undefined)
                        return g ? <Pk g={s.goi} /> : null
                      })()}
                      {cn.khoa && cn.goiMin && (
                        <span className="m-t498-nv-khoa">
                          <Pk g={cn.goiMin} o />
                        </span>
                      )}
                      <Icon n="chevr" className="ic sm m-t498-nv-mui" />
                    </Link>
                    {idx < items.length - 1 && <div className="m-t498-nv-divider" />}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
