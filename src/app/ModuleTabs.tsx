// Thanh tab ngang của phân hệ: Quy trình, các màn chứng từ, danh mục, chức năng, Báo cáo. Tab không đủ chỗ dồn vào "Khác".
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useSession, goiChinhGanNhan, type Session } from './session'
import { goiMoi } from './trai-nghiem'
import { duongDan, hienMan, laBaoCao, maKhoa, moDuoc, nhanTab, nhomDangMo, tabCua } from './registry'
import { GOI, minGoi } from './plan'
import type { ModuleDef, ScreenDef } from '../modules/types'
import { Icon, ONen } from '../ui/Icon'
import { Pk } from '../ui/Page'
import { Dropdown, MenuItem } from '../ui/Dropdown'
import { laTuTrangChu } from './tuTrangChu'
import { baoCaoCuaPhanHe } from '../modules/bao-cao/cuaPhanHe'
import { NutHuongDan, coHuongDanNhanh } from '../ui/HuongDanNhanh'
import { DongBoThuChiFabi } from '../modules/tien/DongBoThuChiFabi'
import { DongBoIvtKho } from '../modules/kho/DongBoIvtKho'

const KHAC = 110  // chỗ cho nút "Khác" kèm số tab bên trong

/** Các tab của phân hệ theo gói đang dùng, Báo cáo đứng cuối. Thanh tab và menu phụ ở thanh bên dùng chung (T1149) */
export function tabThanh(mod: ModuleDef, s: Session): ScreenDef[] {
  const tabs = tabCua(mod, s.goi).filter(sc => !sc.tabCha && !sc.tabChaGoi?.[s.goi] && !sc.anTab?.includes(s.goi) && hienMan(sc, s.goi, s.cheDo, s))
  // Màn chia nhóm loại phiếu (Thu chi: Tiền mặt, Ngân hàng, Chuyển quỹ, T386) thành mỗi nhóm một tab, cùng màn, khác ?nhom=
  const tachNhom = (ds: ScreenDef[]) => ds.flatMap(sc => sc.voucher?.nhomLoai?.map(n => ({ ...sc, slug: `${sc.slug}?nhom=${n.k}`, ngan: n.ten, ten: n.ten }))
    ?? (sc.chiaTab?.goi.includes(s.goi) ? sc.chiaTab.ds.map(n => ({ ...sc, slug: `${sc.slug}?${sc.chiaTab!.q}=${n.k}`, ngan: n.ten, ten: n.ten, nganGoi: undefined })) : [sc]))
  return [...tachNhom(tabs.filter(t => t.kind !== 'baocao')), ...tabs.filter(t => t.kind === 'baocao')]
}

export function ModuleTabs({ mod }: { mod: ModuleDef }) {
  const { s } = useSession()
  const loc = useLocation()
  const [thamSo] = useSearchParams()
  const tabs = useMemo(() => tabThanh(mod, s), [mod, s.goi, s.cheDo, s.ppGtgt, s.ppTndn])
  const giua = tabs.filter(t => t.kind !== 'baocao')
  const bc = tabs.find(t => t.kind === 'baocao')
  const slug = loc.pathname.split('/')[3]
  const cur = mod.screens.find(sc => sc.slug === slug)
  const ngoai = !cur && mod.key !== 'bao-cao' && baoCaoCuaPhanHe(mod, s).some(x => x.slug === slug)   // báo cáo phân hệ khác mở trong phân hệ (T385)
  const nhom = nhomDangMo(cur, thamSo)
  const active = mod.key === 'bao-cao' ? 'tat-ca' : ((cur && laBaoCao(cur)) || ngoai ? 'bao-cao' : cur?.tabCha ?? cur?.tabChaGoi?.[s.goi] ?? (nhom ? `${slug}?nhom=${nhom.k}` : cur?.chiaTab?.goi.includes(s.goi) ? `${slug}?${cur.chiaTab.q}=${cur.chiaTab.ds.some(n => n.k === thamSo.get(cur.chiaTab!.q)) ? thamSo.get(cur.chiaTab.q) : cur.chiaTab.macDinh}` : slug))

  const wrap = useRef<HTMLDivElement>(null)
  const meas = useRef<HTMLDivElement>(null)
  const [do_, setDo] = useState<{ w: number[]; W: number } | null>(null)   // bề rộng từng tab và bề rộng thanh

  useLayoutEffect(() => {
    const el = wrap.current, m = meas.current
    if (!el || !m) return
    const tinh = () => setDo({ w: [...m.children].map(c => (c as HTMLElement).offsetWidth), W: el.clientWidth })
    tinh()
    const ro = new ResizeObserver(tinh)
    ro.observe(el)
    document.fonts?.ready.then(tinh)
    return () => ro.disconnect()
  }, [tabs, s.goi, goiChinhGanNhan(s)])

  // Mở từ trang chủ gói Free: nút về Trang chủ đứng đầu thanh tab (T232)
  const ve = mod.key !== 'trang-chu' && laTuTrangChu(loc.state)
    ? <Link to="/app/trang-chu/tong-quan" className="mtabs-ve" title="Về trang chủ"><Icon n="chevl" className="ic sm" />Trang chủ</Link> : null
  // Phân hệ Báo cáo chỉ có 1 tab "Tất cả báo cáo": ẩn thanh tab (T58); nút về Trang chủ của báo cáo nằm ở thanh chọn báo cáo
  if (mod.key === 'bao-cao' && tabs.length <= 1) return null

  // Không đủ chỗ: giữ tab đang mở, lấy thêm các tab đầu tới khi hết chỗ, còn lại dồn vào "Khác"
  let hien = giua
  if (do_ && do_.w.length === giua.length + (bc ? 1 : 0)) {
    const wG = do_.w.slice(0, giua.length)
    const cho = do_.W - (bc ? do_.w[giua.length] : 0)
    if (wG.reduce((a, x) => a + x, 0) > cho) {
      const ia = giua.findIndex(t => t.slug === active)
      const chon = new Set<number>(ia >= 0 ? [ia] : [])
      let dung = ia >= 0 ? wG[ia] : 0
      for (let i = 0; i < giua.length; i++) {
        if (i === ia) continue
        if (dung + wG[i] > cho - KHAC) break
        dung += wG[i]
        chon.add(i)
      }
      hien = giua.filter((_, i) => chon.has(i))
    }
  }
  const khac = giua.filter(t => !hien.includes(t))

  const chinh = goiChinhGanNhan(s)
  const nhanMoi = (sc: ScreenDef) => { const g = chinh && goiMoi(mod, sc, chinh); return g ? <Pk g={s.goi} /> : null }   // nhãn theo gói đang trải nghiệm, không trộn Plus với Pro   // nhãn gói lúc trải nghiệm (T1146)

  const tab = (sc: ScreenDef) => {
    const ok = moDuoc(sc, s.goi)
    const ma = maKhoa(sc)
    return (
      <Link key={sc.slug} to={duongDan(mod, sc)} className={`${sc.slug === active ? 'on' : ''} ${ok ? '' : 'lock'}`}
        title={ok ? undefined : `Có ở gói ${GOI[minGoi(ma!)].ten}`}>
        {sc.kind === 'quytrinh' && <Icon n="flow" className="ic sm" />}
        {nhanTab(sc, s.goi)}
        {!ok && ma && <Pk g={minGoi(ma)} o />}
        {nhanMoi(sc)}
      </Link>
    )
  }

  return (
    <div className={`mtabs${ve ? ' co-ve' : ''}${coHuongDanNhanh(mod) ? ' co-hdn' : ''}`} aria-label={`Màn hình ${mod.ten}`}>
      {ve}
      <div className="mtabs-in" ref={wrap}>
        {hien.map(tab)}
        {khac.length > 0 && (
          <Dropdown btnClass="mtabs-more" popClass="pop-khac" align="end" keep label={<>Khác<span className="mtabs-n">{khac.length}</span><Icon n="chevd" className="ic sm" /></>}>
            {khac.map(sc => {
              const ok = moDuoc(sc, s.goi)
              const ma = maKhoa(sc)
              const iconName = sc.icon ?? (sc.kind === 'voucher' ? 'doc' : sc.kind === 'catalog' ? 'folder' : sc.kind === 'tool' ? 'play' : mod.icon)
              return (
                <MenuItem key={sc.slug} to={duongDan(mod, sc)} icon={<ONen n={iconName} kieu="nhat" co="sm" />}
                  lock={!ok} right={!ok && ma ? <Pk g={minGoi(ma)} o /> : nhanMoi(sc) ?? undefined}>{nhanTab(sc, s.goi)}</MenuItem>
              )
            })}
          </Dropdown>
        )}
        {bc && tab(bc)}
      </div>
      {mod.key === 'tien' && s.goi !== 'PR' && <DongBoThuChiFabi />}   {/* đồng bộ thu chi FABi cho cả phân hệ, không riêng tab nào (T691); gói Pro nằm ở hàng trạng thái của danh sách (T1182) */}
      {mod.key === 'kho' && s.goi !== 'S' && <DongBoIvtKho />}
      <NutHuongDan mod={mod} />   {/* nút la bàn Hướng dẫn nhanh cuối thanh tab (T673) */}
      <div className="mtabs-phai" id="mtabs-phai" />
      <div className="mtabs-meas" ref={meas} aria-hidden>
        {[...giua, ...(bc ? [bc] : [])].map(sc => {
          const ma = maKhoa(sc)
          return (
            <span key={sc.slug}>{sc.kind === 'quytrinh' && <Icon n="flow" className="ic sm" />}{nhanTab(sc, s.goi)}{!moDuoc(sc, s.goi) && ma && <Pk g={minGoi(ma)} o />}{nhanMoi(sc)}</span>
          )
        })}
      </div>
    </div>
  )
}

/** Đưa nút, bộ lọc của màn lên bên phải thanh tab cho đỡ tốn chỗ, vd chọn tháng năm ở Tổng quan gói Free (T250) */
export function LenThanhTab({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => { setEl(document.getElementById('mtabs-phai')) }, [])
  return el ? createPortal(children, el) : null
}
