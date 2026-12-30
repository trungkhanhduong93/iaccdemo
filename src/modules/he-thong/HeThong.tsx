// Hệ thống: người dùng, phân quyền, gói thuê bao, cấu hình, thông tin đơn vị
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Col, Row, ScreenDef, ScreenProps } from '../types'
import { MODULES, duongDan, hienMan, laBaoCao } from '../../app/registry'
import { donViHienTai, dsCuaHang, dsDonVi, gtgtTyLe, loaiHinhDv, useSession, cheDoHienTai, namTaiChinh, ngayDauNam, ngayLamViec, type PpGtgt, type PpTndn, type Session } from '../../app/session'
import { ChonKenh, KENH_ONLINE, KENH_SAN, NHOM_HKD, type LoaiHinh, type PpHkd } from '../onboarding/OnboardFabi'
import { FEATURE, FEATURES, GOI, GOIS, MODS, coTrongGoi, demTheoGoi, kieuGhiSo, type Goi } from '../../app/plan'
import { ThongBao } from '../../ui/ThongBao'
import { CHE_DO, CHE_DO_HOP_LE, cheDoCuaGoi, type CheDo } from '../../app/che-do'
import { CUA_HANG, NGUOI_DUNG, type Role } from '../../data/mock'
import { quyenKhoaSoCua } from '../../app/khoa-so'
import { MAN_CONG_THUC, duocSuaCongThuc } from '../tong-hop/cong-thuc/quyen'
import { Icon } from '../../ui/Icon'
import { Card, Note, PageHead, Pk } from '../../ui/Page'
import { St, Table } from '../../ui/Table'
import { Select } from '../../ui/Dropdown'
import { BoLoc, NutTuyChinhCot, useCauHinhLoc, useCotDs, useLocNhap, type OLocDef } from '../../ui/LocNangCao'
import { IconFigmaSearch } from '../../ui/IconFigma'
import { fold } from '../../ui/format'
import { ONgay } from '../../ui/ChonNgay'
import { thTT58, moTaBoSoTT58 } from '../bao-cao/tt58'
import { CatalogPanel } from '../../ui/generic/CatalogScreen'
import type { CauHinhDM } from '../danh-muc/truong-dm'
import type { KieuSo } from '../../ui/format'
import { LAM_TRON_MAC_DINH, O_LAM_TRON, type LamTronSo } from '../../app/lam-tron-so'
import { CauHinhChungTu } from './CauHinhChungTu'
import { heThongTk } from '../danh-muc/he-thong-tk'
import { ChonNhieu } from '../danh-muc/QuyDoiDvt'

// Tài khoản chi phí giá thành mặc định khi đơn vị chưa lưu cấu hình (đã lưu rỗng thì giữ rỗng)
const TK_CHI_PHI_GT_MAC_DINH = '621,622,627'
const TK_TINH_GT_MAC_DINH = '154'
import { dsLoaiCt } from '../../app/ds-loai-ct'
import { CauHinhBaoCao } from './cong-thuc-bao-cao/CauHinhBaoCao'
import { DS_TIEN_TE, TIEN_TE_MAC_DINH } from '../danh-muc/tien-te'
import { TheHddt, cauHinhHddt, loiHddt, type CauHinhHddt } from '../ban-hang/hddt'
import { CACH_NVL, DS_CACH_NVL, cachNvlHienTai, datCachNvl, type CachNvl } from '../home/chi-phi-nvl'
import { NGHI_QUYET_GIAM_VAT, cauHinhGiamVat, coCauHinhGiamVat, coGiamThue, type CauHinhGiamVat, type DongGiamVat } from '../ban-hang/giam-thue'
import { traCuuMstDm } from '../danh-muc/tra-mst'

export const VAI_TRO = ['Chủ doanh nghiệp', 'Kế toán trưởng', 'Kế toán viên', 'Quản lý cửa hàng', 'Thủ kho']
const PHAM_VI_DS = ['Tất cả cửa hàng', ...CUA_HANG.map(c => c.ten)]

export const CAU_HINH_NGUOI_DUNG: CauHinhDM = {
  ten: 'Người sử dụng',
  anPhuDeMoi: true,
  haiCot: true,
  khoi: [
    {
      ten: 'Thông tin chung',
      truong: [
        { k: 'ten', nhan: 'Họ tên', kieu: 'chu', caHang: true, batBuoc: true },
        { k: 'email', nhan: 'Email', kieu: 'chu', batBuoc: true },
        { k: 'sdt', nhan: 'Số điện thoại', kieu: 'chu' },
      ],
    },
    {
      ten: 'Phân quyền',
      truong: [
        { k: 'vaiTro', nhan: 'Chức vụ', kieu: 'chon', ds: VAI_TRO, batBuoc: true },
        {
          k: 'pham',
          nhan: 'Cửa hàng',
          kieu: 'chonHaiCot',
          ds: CUA_HANG.map(c => c.ten),
          maDs: (t: string) => CUA_HANG.find(c => c.ten === t)?.posId ?? '',
          goiY: 'Tất cả cửa hàng',
          caHang: true,
        },
      ],
    },
    {
      ten: 'Trạng thái',
      truong: [
        { k: '_tt', nhan: 'Đang sử dụng', kieu: 'tich' },
        { k: 'xacThuc', nhan: 'Xác thực', kieu: 'tich' },
        {
          k: 'dongY',
          nhan: 'Đồng ý chia sẻ thông tin cá nhân',
          kieu: 'tich',
          batBuoc: true,
        },
      ],
    },
    {
      ten: 'Thông tin hệ thống',
      chiKhiXem: true,
      truong: [
        { k: 'lan', nhan: 'Đăng nhập gần nhất', kieu: 'chu', chiDoc: true },
      ],
    },
  ],
  moi: () => ({
    _tt: 1,
    xacThuc: false,
    lan: 'Chưa đăng nhập',
    vaiTro: 'Kế toán viên',
    pham: '',
    dongY: false,
  }),
}

function gioHienTai(): string {
  const d = new Date()
  const ngay = String(d.getDate()).padStart(2, '0')
  const thang = String(d.getMonth() + 1).padStart(2, '0')
  const nam = d.getFullYear()
  const gio = String(d.getHours()).padStart(2, '0')
  const phut = String(d.getMinutes()).padStart(2, '0')
  return `${ngay}/${thang}/${nam} ${gio}:${phut}`
}

const COT_CO_DINH = new Set(['x'])

export function NguoiDung({ sc }: ScreenProps) {
  const { s, toast } = useSession()
  const [rows, setRows] = useState<Row[]>(() => [...NGUOI_DUNG])
  const [editUser, setEditUser] = useState<Row | null>(null)

  const colsGoc: Col[] = useMemo(() => [
    {
      k: 'ten',
      t: 'Họ tên',
      r: r => (
        <span className="row">
          <span className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
            {r.ten.split(' ').slice(-2).map((x: string) => x[0]).join('')}
          </span>
          <b style={{ color: 'var(--ink)' }}>{r.ten}</b>
        </span>
      ),
    },
    { k: 'email', t: 'Email', cls: 'dim' },
    { k: 'vaiTro', t: 'Chức vụ' },
    {
      k: 'pham',
      t: 'Cửa hàng',
      r: r => {
        const raw = (r.pham ?? '').trim()
        if (!raw) return 'Tất cả cửa hàng'
        const parts = raw.split(',').map((s: string) => s.trim()).filter(Boolean)
        if (parts.length <= 1) return raw
        return <span title={raw}>{parts[0]} +{parts.length - 1}</span>
      },
    },
    { k: 'lan', t: 'Đăng nhập gần nhất', cls: 'dim' },
    {
      k: '_tt',
      t: 'Trạng thái',
      r: r => (r._tt ? <St k="ok">Đang sử dụng</St> : <St k="dim">Không hoạt động</St>),
    },
    {
      k: 'xacThuc',
      t: 'Xác thực',
      an: true,
      r: r => (r.xacThuc ? 'Đã xác thực' : 'Chưa xác thực'),
    },
    { k: 'nguoiTao', t: 'Người tạo' },
    { k: 'ngayTao', t: 'Ngày tạo', cls: 'dim' },
    { k: 'nguoiCapNhat', t: 'Người cập nhật' },
    { k: 'ngayCapNhat', t: 'Ngày cập nhật', cls: 'dim' },
    {
      k: 'x',
      t: 'Hành động',
      c: true,
      dinh: 'phai',
      w: 60,
      r: (r: Row) => (
        <button
          type="button"
          className="icon-btn sm"
          style={{ margin: '0 auto' }}
          title="Sửa"
          aria-label={`Sửa ${r.ten}`}
          onClick={() => setEditUser(r)}
        >
          <Icon n="edit" className="ic sm" />
        </button>
      ),
    },
  ], [])

  const cot = useCotDs('/he-thong/nguoi-dung', colsGoc, COT_CO_DINH)

  const loc0 = useLocNhap(() => ({
    tim: '',
    vaiTro: '',
    trangThai: '',
    xacThuc: '',
  }))
  const { nhap, ap, dat } = loc0
  const apLoc = () => loc0.loc()

  const oLoc: OLocDef[] = useMemo(() => [
    {
      k: 'tim',
      ten: 'Tìm kiếm',
      coGiaTri: Boolean(nhap.tim.trim()),
      o: (
        <input
          className="ds-o-inp"
          value={nhap.tim}
          placeholder="Tên, email"
          onChange={e => dat('tim', e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') apLoc()
          }}
        />
      ),
    },
    {
      k: 'vaiTro',
      ten: 'Chức vụ',
      coGiaTri: Boolean(nhap.vaiTro),
      o: (
        <Select
          className="ds-o-sel"
          value={nhap.vaiTro}
          aria-label="Chức vụ"
          ds={[{ v: '', t: 'Tất cả' }, ...VAI_TRO.map(v => ({ v, t: v }))]}
          onChange={e => dat('vaiTro', e.target.value)}
        />
      ),
    },
    {
      k: 'trangThai',
      ten: 'Trạng thái',
      coGiaTri: nhap.trangThai !== '',
      o: (
        <Select
          className="ds-o-sel"
          value={nhap.trangThai}
          aria-label="Trạng thái"
          ds={[
            { v: '', t: 'Tất cả' },
            { v: '1', t: 'Đang sử dụng' },
            { v: '0', t: 'Không hoạt động' },
          ]}
          onChange={e => dat('trangThai', e.target.value)}
        />
      ),
    },
    {
      k: 'xacThuc',
      ten: 'Xác thực',
      coGiaTri: nhap.xacThuc !== '',
      o: (
        <Select
          className="ds-o-sel"
          value={nhap.xacThuc}
          aria-label="Xác thực"
          ds={[
            { v: '', t: 'Tất cả' },
            { v: '1', t: 'Đã xác thực' },
            { v: '0', t: 'Chưa xác thực' },
          ]}
          onChange={e => dat('xacThuc', e.target.value)}
        />
      ),
    },
  ], [nhap, dat])

  const [cauHinhLoc, datCauHinhLoc] = useCauHinhLoc(
    '/he-thong/nguoi-dung',
    ['tim', 'vaiTro', 'trangThai', 'xacThuc'],
    ['tim']
  )

  const rowsLoc = useMemo(() => {
    return rows.filter(r => {
      if (ap.tim.trim()) {
        const q = fold(ap.tim.trim())
        const ten = fold(r.ten ?? '')
        const email = fold(r.email ?? '')
        if (!ten.includes(q) && !email.includes(q)) return false
      }
      if (ap.vaiTro && r.vaiTro !== ap.vaiTro) return false
      if (ap.trangThai !== '') {
        const bat = r._tt !== 0 && r._tt !== false
        if (ap.trangThai === '1' && !bat) return false
        if (ap.trangThai === '0' && bat) return false
      }
      if (ap.xacThuc !== '') {
        const xt = Boolean(r.xacThuc)
        if (ap.xacThuc === '1' && !xt) return false
        if (ap.xacThuc === '0' && xt) return false
      }
      return true
    })
  }, [rows, ap])

  return (
    <div className="page ht-trang">
      <h1 className="sr-only">{sc.ten}</h1>
      <section className="card nd-bang" data-hd="bang">
        <div className="ds-toolbar-figma">
          <BoLoc
            ds={oLoc}
            cauHinh={cauHinhLoc}
            datCauHinh={datCauHinhLoc}
            dangLoc={loc0.dangLoc}
            khacNhap={loc0.khacNhap}
            onLoc={apLoc}
            onXoaHet={loc0.xoaNhap}
            chiNutPheu
            ngoaiRieng={{
              tim: (
                <div key="tim" className="ds-tim-figma">
                  <IconFigmaSearch size={16} />
                  <input
                    value={nhap.tim}
                    placeholder="Tên, email"
                    title="Tìm theo tên hoặc email"
                    aria-label="Tìm kiếm"
                    onChange={e => dat('tim', e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') apLoc()
                    }}
                  />
                </div>
              ),
            }}
          />
          <div className="ds-toolbar-phai">
            <span className="chip" data-hd="tong">{rows.length}/10 người sử dụng của gói</span>
            <NutTuyChinhCot
              cols={cot.colsDu}
              an={cot.an}
              coDinh={COT_CO_DINH}
              macDinh={cot.macDinh}
              dongBang={cot.dongBang}
              onLuu={cot.luu}
              onDoRongTuDong={cot.datDoRongTuDong}
            />
            <button
              type="button"
              className="btn pri"
              data-hd="them"
              onClick={() => setEditUser({})}
            >
              <Icon n="plus" className="ic sm" />
              Thêm mới
            </button>
          </div>
        </div>

        {rowsLoc.length > 0 ? (
          <Table cols={cot.colsHien} rows={rowsLoc} />
        ) : (
          <div className="empty" style={{ padding: '40px 0' }}>
            <b>Không có người sử dụng khớp điều kiện lọc.</b>
          </div>
        )}
      </section>
      <Note icon="shield">
        Người sử dụng chỉ thấy dữ liệu của cửa hàng được chọn. Để trống là được xem tất cả.
      </Note>

      {editUser && (
        <CatalogPanel
          rong={780}
          cauHinh={CAU_HINH_NGUOI_DUNG}
          edit={editUser}
          all={rows}
          ten="Người sử dụng"
          tenNgan="Người sử dụng"
          anNutThemTiep
          onDong={() => setEditUser(null)}
          onLuu={val => {
            const isMoi = !editUser.ten && !editUser.email
            const now = gioHienTai()
            const nguoiHienTai = s?.ten || 'Nguyễn Minh Anh'

            if (isMoi) {
              const dongMoi: Row = {
                ...val,
                ten: val.ten,
                email: val.email,
                username: val.username || (val.email ? String(val.email).split('@')[0] : 'user_' + Date.now()),
                vaiTro: val.vaiTro || 'Kế toán viên',
                role: (val.vaiTro === 'Chủ doanh nghiệp' ? 'owner' : val.vaiTro === 'Kế toán trưởng' ? 'ktt' : 'ktv') as Role,
                pham: val.pham || '',
                _tt: 1,
                xacThuc: false,
                lan: 'Chưa đăng nhập',
                dongY: Boolean(val.dongY),
                nguoiTao: nguoiHienTai,
                ngayTao: now,
                nguoiCapNhat: nguoiHienTai,
                ngayCapNhat: now,
              }
              setRows(prev => [dongMoi, ...prev])
              toast('Đã thêm người sử dụng')
            } else {
              setRows(prev =>
                prev.map(r => {
                  if (r.email === editUser.email || (editUser.username && r.username === editUser.username)) {
                    return {
                      ...r,
                      ...val,
                      nguoiCapNhat: nguoiHienTai,
                      ngayCapNhat: now,
                    }
                  }
                  return r
                })
              )
              toast('Đã lưu người sử dụng')
            }
            setEditUser(null)
          }}
        />
      )}
    </div>
  )
}

export const QUYEN = ['Xem', 'Thêm', 'Sửa', 'Xoá', 'Ghi sổ', 'Khoá sổ']
export const MAC_DINH: Record<string, string[]> = {
  'Chủ doanh nghiệp': ['Xem'], 'Kế toán trưởng': QUYEN, 'Kế toán viên': ['Xem', 'Thêm', 'Sửa', 'Ghi sổ'], 'Quản lý cửa hàng': ['Xem', 'Thêm'], 'Thủ kho': ['Xem', 'Thêm', 'Sửa'],
}

const MOD_KEYS: Record<string, string> = {
  'Danh mục': 'danh-muc',
  'Kế toán tiền': 'tien',
  'Kế toán bán hàng': 'ban-hang',
  'Kế toán mua hàng': 'mua-hang',
  'Kho hàng': 'kho',
  'Thuế GTGT': 'thue',
  'Tài sản cố định': 'tscd',
  'Công cụ dụng cụ': 'ccdc',
  'Chi phí, giá thành': 'gia-thanh',
  'Kế toán tổng hợp': 'tong-hop',
  'Tiện ích bổ sung': 'tien-ich',
}

function laManKhoaSo(sc: ScreenDef): boolean {
  return sc.slug === 'khoa-so' || sc.slug === '10-1-6' || /khoá sổ/i.test(sc.ten ?? '') || /khoá sổ/i.test(sc.slug)
}

function laBaoCaoHoacSo(sc: ScreenDef): boolean {
  return sc.kind === 'report' || sc.kind === 'baocao' || sc.kind === 'quytrinh' || laBaoCao(sc) || /báo cáo|sổ/i.test(sc.nhom ?? '')
}

function laDanhMuc(sc: ScreenDef): boolean {
  return sc.kind === 'catalog' || /danh mục/i.test(sc.nhom ?? '')
}

export function apDungQuyen(sc: ScreenDef, q: string): boolean {
  if (laManKhoaSo(sc)) return q === 'Xem' || q === 'Khoá sổ'   // chỉ hai quyền: xem màn, được khoá và mở khoá (QD160)
  // Màn có bộ thao tác riêng, Trum chốt ở T742
  if (sc.slug === MAN_CONG_THUC) return q === 'Sửa'   // ai cũng xem được công thức (QD164)
  if (sc.nhom === 'Tiện ích') return q === 'Xem' || q === 'Sửa'
  if (sc.slug === 'to-khai') return q !== 'Ghi sổ' && q !== 'Khoá sổ'
  if (sc.slug === 'so-du-ban-dau' || sc.code === '10.1.3') return q === 'Xem' || q === 'Sửa' || q === 'Ghi sổ'
  if (sc.code === '5.1.7') return q === 'Xem' || q === 'Ghi sổ'
  if (laBaoCaoHoacSo(sc)) {
    return q === 'Xem'
  }
  if (laDanhMuc(sc)) {
    return q !== 'Ghi sổ' && q !== 'Khoá sổ'
  }
  if (sc.kind === 'voucher' || /chứng từ/i.test(sc.nhom ?? '')) {
    return q !== 'Khoá sổ'
  }
  return true
}

/** Các màn đang mở của từng phân hệ theo gói, chế độ; web và điện thoại dùng chung */
export function dsManPhanHe(s: Session): Record<string, ScreenDef[]> {
  const res: Record<string, ScreenDef[]> = {}
  for (const mName of MODS) {
    const key = MOD_KEYS[mName]
    const mod = MODULES.find(m => m.key === key) || MODULES.find(m => m.ten === mName || m.ngan === mName)
    res[mName] = mod ? mod.screens.filter(item => hienMan(item, s.goi, s.cheDo, s)) : []
  }
  // Công thức báo cáo là thẻ của Cấu hình kế toán, không phải màn, nên thêm dòng quyền riêng (QD164)
  if (s.goi === 'PR') res['Kế toán tổng hợp'].push({ slug: MAN_CONG_THUC, ten: 'Thiết lập công thức báo cáo', nhom: 'Sổ sách, báo cáo', kind: 'custom' })
  return res
}

/** Gom màn theo nhóm, tab Báo cáo xếp chung nhóm Sổ sách, báo cáo */
function nhomMan(scs: ScreenDef[]): [string, ScreenDef[]][] {
  const coSo = scs.some(x => x.nhom === 'Sổ sách, báo cáo')
  const kq = new Map<string, ScreenDef[]>()
  for (const sc of scs) {
    const ten = sc.kind === 'baocao' && coSo ? 'Sổ sách, báo cáo' : sc.nhom ?? ''
    kq.set(ten, [...(kq.get(ten) ?? []), sc])
  }
  return [...kq]
}

function tenHienThiMan(sc: ScreenDef): string {
  return sc.ten ?? sc.ngan ?? (sc.code ? FEATURE[sc.code]?.n : undefined) ?? sc.slug
}

function CongTacCha({
  checked,
  mixed,
  disabled,
  onChange,
  label,
}: {
  checked: boolean
  mixed: boolean
  disabled?: boolean
  onChange: () => void
  label: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = mixed
    }
  }, [mixed])

  return (
    <input
      ref={ref}
      type="checkbox"
      className={`bat-tat${mixed ? ' bat-tat-nua' : ''}`}
      checked={checked}
      disabled={disabled}
      aria-label={label}
      aria-checked={mixed ? 'mixed' : checked}
      onChange={onChange}
    />
  )
}

export function PhanQuyen({ sc }: ScreenProps) {
  const { s, set, toast } = useSession()
  const [vt, setVt] = useState('Kế toán viên')
  const [modChon, setModChon] = useState(MODS[0])
  const [quyenMap, setQuyenMap] = useState<Record<string, Record<string, boolean>>>({})

  const layDanhSachMan = useMemo(() => dsManPhanHe(s), [s])

  const layQuyen = (mName: string, slug: string, q: string): boolean => {
    const k = `${mName}/${slug}/${q}`
    const r = quyenMap[vt]
    if (r && k in r) return r[k]
    if (slug === '10-1-6') return quyenKhoaSoCua(s, vt)[q === 'Xem' ? 'xem' : 'lam']
    if (slug === MAN_CONG_THUC) return duocSuaCongThuc(s, vt)
    return MAC_DINH[vt]?.includes(q) ?? false
  }

  const datQuyen = (mName: string, slug: string, q: string, val: boolean) => {
    const k = `${mName}/${slug}/${q}`
    setQuyenMap(prev => ({
      ...prev,
      [vt]: {
        ...(prev[vt] ?? {}),
        [k]: val,
      },
    }))
  }

  /** Bản mẫu chỉ lưu thật quyền màn Khoá sổ (T478) và quyền công thức báo cáo (T1058) của gói Pro */
  const luu = () => {
    if (s.goi === 'PR') set({ quyenKhoaSo: { ...s.quyenKhoaSo, [vt]: { xem: layQuyen('Kế toán tổng hợp', '10-1-6', 'Xem'), lam: layQuyen('Kế toán tổng hợp', '10-1-6', 'Khoá sổ') } }, quyenCongThuc: { ...s.quyenCongThuc, [vt]: layQuyen('Kế toán tổng hợp', MAN_CONG_THUC, 'Sửa') } })
    toast(`Đã lưu quyền của ${vt}`)
  }

  const toggleCha = (mName: string, q: string) => {
    const scs = layDanhSachMan[mName] ?? []
    const scsApDung = scs.filter(item => apDungQuyen(item, q))
    if (scsApDung.length === 0) return
    const batCount = scsApDung.filter(item => layQuyen(mName, item.slug, q)).length
    const isMixed = batCount > 0 && batCount < scsApDung.length
    const batMoi = isMixed ? true : (batCount === scsApDung.length ? false : true)
    setQuyenMap(prev => {
      const cur = { ...(prev[vt] ?? {}) }
      for (const item of scsApDung) {
        cur[`${mName}/${item.slug}/${q}`] = batMoi
      }
      return { ...prev, [vt]: cur }
    })
  }

  const demQuyen = (mName: string) => {
    let bat = 0, tong = 0
    for (const item of layDanhSachMan[mName] ?? []) {
      for (const q of QUYEN) {
        if (!apDungQuyen(item, q)) continue
        tong++
        if (layQuyen(mName, item.slug, q)) bat++
      }
    }
    return `${bat}/${tong} quyền bật`
  }

  const scsChon = layDanhSachMan[modChon] ?? []

  return (
    <div className="page ht-trang">
      <h1 className="sr-only">{sc.ten}</h1>
      <div className="grid" style={{ gridTemplateColumns: '240px minmax(0,1fr)', alignItems: 'start' }}>
        <Card title="Chức vụ" pad={false} act={<button className="btn sm" data-hd="them"><Icon n="plus" className="ic sm" />Thêm mới</button>}>
          <div className="panel-list" data-hd="vaiTro" style={{ padding: 8 }}>
            {VAI_TRO.map(v => <a key={v} className={v === vt ? 'on' : ''} onClick={() => setVt(v)} style={{ cursor: 'pointer' }}><span>{v}</span></a>)}
          </div>
        </Card>
        <section className="card" data-hd="bang">
          <div className="card-h"><h3>Quyền của {vt}</h3><span className="sub">Cửa hàng, kho đặt ở Người sử dụng</span><span className="grow" /><button className="btn pri sm" data-hd="luuQuyen" onClick={luu}>Lưu</button></div>
          <div className="pq-thanh">
            <div className="pq-chon" data-hd="phanHe">
              <b>Phân hệ</b>
              <Select
                className="pq-chon-sel"
                aria-label="Phân hệ"
                value={modChon}
                ds={MODS.map(m => ({ v: m, t: `${m} (${demQuyen(m)})` }))}
                onChange={e => setModChon(e.target.value)}
              />
            </div>
            <div className="pq-chu-giai" aria-hidden="true">
              <label><input type="checkbox" className="bat-tat" checked readOnly tabIndex={-1} />Bật</label>
              <label><input type="checkbox" className="bat-tat" checked={false} readOnly tabIndex={-1} />Tắt</label>
              <label><input type="checkbox" className="bat-tat" disabled tabIndex={-1} />Không có thao tác này</label>
            </div>
          </div>
          <div className="pq-khung">
            <table className="tbl matrix">
              <thead>
                <tr><th>Tính năng</th>{QUYEN.map(q => <th key={q} className="c">{q}</th>)}</tr>
                <tr className="pq-tat-ca">
                  <td>Tất cả tính năng</td>
                  {QUYEN.map(q => {
                    const scsApDung = scsChon.filter(item => apDungQuyen(item, q))
                    const batCount = scsApDung.filter(item => layQuyen(modChon, item.slug, q)).length
                    const isAllChecked = scsApDung.length > 0 && batCount === scsApDung.length
                    const isMixed = scsApDung.length > 0 && batCount > 0 && batCount < scsApDung.length
                    return (
                      <td key={q} className="c" title={scsApDung.length === 0 ? `Phân hệ này không có thao tác ${q}` : undefined}>
                        <CongTacCha
                          checked={isAllChecked}
                          mixed={isMixed}
                          disabled={scsApDung.length === 0}
                          label={`Tất cả tính năng - ${q}`}
                          onChange={() => toggleCha(modChon, q)}
                        />
                      </td>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {nhomMan(scsChon).map(([nhom, ds]) => (
                  <Fragment key={nhom}>
                    {nhom && <tr className="pq-nhom"><td colSpan={QUYEN.length + 1}>{nhom}</td></tr>}
                    {ds.map(item => {
                      const tenMan = tenHienThiMan(item)
                      return (
                        <tr key={item.slug} className="pq-man">
                          <td>{tenMan}</td>
                          {QUYEN.map(q => {
                            if (!apDungQuyen(item, q)) {
                              return (
                                <td key={q} className="c" title={`${tenMan} không có thao tác ${q}`}>
                                  <input type="checkbox" className="bat-tat" disabled aria-label={`${tenMan} - ${q}`} />
                                </td>
                              )
                            }
                            const isChecked = layQuyen(modChon, item.slug, q)
                            return (
                              <td key={q} className="c">
                                <input
                                  type="checkbox"
                                  className="bat-tat"
                                  checked={isChecked}
                                  aria-label={`${tenMan} - ${q}`}
                                  onChange={() => datQuyen(modChon, item.slug, q, !isChecked)}
                                />
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export { GoiThueBao } from './GoiThueBao'

/** Quy định chữ số và dấu phân cách (T710): nhãn, dấu ngăn nghìn, dấu thập phân, số ví dụ */
export const KIEU_SO: Record<KieuSo, { ten: string; ngan: string; thap: string; tien: string; le: string }> = {
  vn: { ten: 'Việt Nam', ngan: 'Dấu chấm (.)', thap: 'Dấu phẩy (,)', tien: '1.234.567.890', le: '1.234,56' },
  qt: { ten: 'Quốc tế', ngan: 'Dấu phẩy (,)', thap: 'Dấu chấm (.)', tien: '1,234,567,890', le: '1,234.56' },
}

export function CauHinh({ sc, mod }: ScreenProps) {
  const { s, set, toast } = useSession()
  const noco = kieuGhiSo(s.cheDo) === 'noco'
  const [kieu, setKieu] = useState<KieuSo>(s.kieuSo?.[s.donVi] ?? 'vn')
  const ks = KIEU_SO[kieu]
  // Giảm thuế GTGT theo nghị quyết (T754): chỉ hộ kinh doanh, doanh nghiệp tính GTGT theo % doanh thu
  const coGiamVat = gtgtTyLe(s) && coGiamThue(s.goi)   // gói Pro không còn giảm thuế GTGT
  const suaGiamVat = coGiamVat && coCauHinhGiamVat(s.goi)   // gói Free, Standard chỉ xem, giảm theo FABi (T937)
  const [gv, setGv] = useState<CauHinhGiamVat>(cauHinhGiamVat(s))
  // Một nghị quyết đang áp dụng. Có nghị quyết mới thì dev thêm vào NGHI_QUYET_GIAM_VAT; chọn nghị quyết thì điền sẵn % giảm, hiệu lực
  const dongGv = gv.ds[0] ?? { ...NGHI_QUYET_GIAM_VAT[0] }
  const doiDong = (p: Partial<DongGiamVat>) => setGv(g => {
    const biet = p.nq ? NGHI_QUYET_GIAM_VAT.find(n => n.nq === p.nq) : undefined
    return { ...g, ds: [{ ...dongGv, ...p, ...(biet ? { pt: biet.pt, tu: biet.tu, den: biet.den } : {}) }] }
  })
  const soNgay = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return yy * 10000 + mm * 100 + dd }
  const loiGv = (): string | null => {
    if (!suaGiamVat || !gv.bat) return null
    for (const d of [dongGv]) {
      if (!d.nq.trim()) return 'Nhập số nghị quyết giảm thuế GTGT'
      if (!(d.pt > 0 && d.pt <= 100)) return `Nghị quyết ${d.nq}: % giảm phải lớn hơn 0 và không quá 100`
      if (!d.tu || !d.den) return `Nghị quyết ${d.nq}: chọn đủ hiệu lực từ ngày, đến ngày`
      if (soNgay(d.tu) > soNgay(d.den)) return `Nghị quyết ${d.nq}: từ ngày phải trước đến ngày`
    }
    return null
  }
  // Lưu thì chứng từ, danh sách, báo cáo, ô nhập số của đơn vị đổi theo kiểu đã chọn
  // Hoá đơn điện tử (T763): gói Plus, Pro có màn Xuất hoá đơn điện tử
  const coHddt = s.goi === 'PL' || s.goi === 'PR'
  const [hd, setHd] = useState<CauHinhHddt>(cauHinhHddt(s))
  // Chứng từ chọn để xuất hoá đơn điện tử: của phân hệ Bán hàng và các phiếu xuất kho (T1102)
  const dsCtHddt = dsLoaiCt().flatMap(n => n.ds
    .filter(c => (c.k.startsWith('ban-hang/') && coTrongGoi(c.k.split('/')[1].replace(/-/g, '.'), s.goi)) || (c.k.startsWith('kho/') && c.ten.startsWith('Xuất')))
    .map(c => ({ v: c.k, t: c.ten })))
  // Gói Pro: tài khoản hàng hoá kế thừa từ nhóm hàng hoá; chưa đặt là bật
  const coTkNhom = s.goi === 'PR'
  const [tkNhom, setTkNhom] = useState(s.tkTheoNhom?.[s.donVi] !== false)
  // Tự động phân bổ chi phí trả trước (T969): gói Plus, Pro; chưa đặt là tắt
  const coTuDongPb = coHddt
  const [tuDongPb, setTuDongPb] = useState(Boolean(s.tuDongPhanBo?.[s.donVi]))
  // Quy định làm tròn số: số thập phân từng loại số, dùng khi tính, làm tròn (bóc tách thuế khi đơn giá gồm thuế) và hiện số tiền VND
  const [lt, setLt] = useState<LamTronSo>({ ...LAM_TRON_MAC_DINH, ...s.lamTronSo?.[s.donVi] })
  // Giá thành: tài khoản chi phí giá thành, chọn nhiều, được chọn cả tài khoản tổng hợp (gói Plus, Pro)
  const coGiaThanh = s.goi === 'PL' || s.goi === 'PR'
  const tachTk = (v?: string) => (v ?? '').split(',').map(x => x.trim()).filter(Boolean)
  const [tkGt, setTkGt] = useState<string[]>(tachTk(s.tkChiPhiGiaThanh?.[s.donVi] ?? TK_CHI_PHI_GT_MAC_DINH))
  const [tkTinhGt, setTkTinhGt] = useState<string[]>(tachTk(s.tkTinhGiaThanh?.[s.donVi] ?? TK_TINH_GT_MAC_DINH))
  const dsTkGt = useMemo(() => heThongTk(s.cheDo).map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` })), [s.cheDo])
  // Kỳ kết chuyển cuối kỳ (T1025): tháng, quý hoặc năm; màn Tổng hợp › Kết chuyển chỉ cho chọn kỳ theo kiểu này
  const coKetChuyen = coTrongGoi('10.1.5', s.goi) && (s.cheDo === 'TT99' || s.cheDo === 'TT133')
  const [kyKc, setKyKc] = useState<'thang' | 'quy' | 'nam'>(s.kyKetChuyen?.[s.donVi] ?? 'thang')
  // Tiền tệ chính của đơn vị: mặc định VND; danh sách lấy từ danh mục tiền tệ (1.9)
  const [ngoaiTe, setNgoaiTe] = useState(Boolean(s.suDungNgoaiTe?.[s.donVi]))
  const [tienTe, setTienTe] = useState(s.tienTeChinh?.[s.donVi] ?? TIEN_TE_MAC_DINH)
  const [searchParams] = useSearchParams()
  const tabQuery = searchParams.get('tab')
  const [tab, setTab] = useState(() => tabQuery ?? 'so')
  useEffect(() => {
    if (tabQuery) setTab(tabQuery)
  }, [tabQuery])
  const luu = () => {
    const loi = loiGv() ?? (coHddt ? loiHddt(hd) : null)
    if (loi) { toast(loi, { loai: 'loi' }); return }
    const gvLuu = { ...gv, ds: [dongGv] }
    set({ kieuSo: { ...s.kieuSo, [s.donVi]: kieu }, tienTeChinh: { ...s.tienTeChinh, [s.donVi]: tienTe }, suDungNgoaiTe: { ...s.suDungNgoaiTe, [s.donVi]: ngoaiTe }, lamTronSo: { ...s.lamTronSo, [s.donVi]: lt }, ...(suaGiamVat ? { giamVat: { ...s.giamVat, [s.donVi]: gvLuu } } : {}),
      ...(coHddt ? { hddt: { ...s.hddt, [s.donVi]: hd } } : {}),
      ...(coTkNhom ? { tkTheoNhom: { ...s.tkTheoNhom, [s.donVi]: tkNhom } } : {}),
      ...(coTuDongPb ? { tuDongPhanBo: { ...s.tuDongPhanBo, [s.donVi]: tuDongPb } } : {}),
      ...(coGiaThanh ? { tkChiPhiGiaThanh: { ...s.tkChiPhiGiaThanh, [s.donVi]: tkGt.join(',') }, tkTinhGiaThanh: { ...s.tkTinhGiaThanh, [s.donVi]: tkTinhGt.join(',') } } : {}),
      ...(coKetChuyen ? { kyKetChuyen: { ...s.kyKetChuyen, [s.donVi]: kyKc } } : {}) }); toast('Đã lưu cấu hình')
  }
  // Hai cột xếp riêng (T784): cột phải là Hoá đơn điện tử, Giảm thuế GTGT; không có hai thẻ này thì Bộ định khoản, Đánh số chứng từ sang cột phải
  // Tab con của Cấu hình kế toán: gom thẻ theo nhóm, tab không có thẻ nào (do gói) thì ẩn
  // Gói Standard chỉ có Cấu hình chung (T990)
  const dsTab = [
    { k: 'so', t: 'Cấu hình chung', hd: 'tabSo' },
    ...(s.goi !== 'S' && (coHddt || coGiamVat) ? [{ k: 'thue', t: 'Thuế và hóa đơn', hd: 'tabThue' }] : []),
    ...(s.goi !== 'S' ? [{ k: 'ct', t: 'Chứng từ', hd: 'tabCt' }] : []),
    ...(s.goi === 'PR' ? [{ k: 'bc', t: 'Công thức báo cáo', hd: 'tabBc' }] : []),
  ]
  const tabHt = dsTab.some(x => x.k === tab) ? tab : 'so'
  const cot ={ gridTemplateColumns: 'minmax(0, 1fr)' }   // cột con không nở theo bảng rộng bên trong
  return (
    <div className={`page ch-kt ht-trang${tabHt === 'ct' ? ' ch-kt-ct' : ''}`}>
      <h1 className="sr-only">{sc.ten}</h1>
      <div className="tabs" role="tablist" aria-label="Nhóm cấu hình kế toán" data-hd="tabCauHinh">
        {dsTab.map(x => <button key={x.k} role="tab" data-hd={x.hd} aria-selected={tabHt === x.k} className={tabHt === x.k ? 'on' : ''} onClick={() => setTab(x.k)}>{x.t}</button>)}
        {tabHt !== 'ct' && tabHt !== 'bc' && <><span className="grow" /><button className="btn pri" data-hd="luuCh" onClick={luu}>Lưu</button></>}
      </div>
      {tabHt === 'so' && <div className="grid g2" style={{ alignItems: 'start' }}>
        <div className="grid" style={cot}>
        <Card title="Tiền tệ">
          <div className="form-grid ch-so" data-hd="tienTeChinh">
            <div className="f c2"><label>Tiền tệ chính</label>
              <Select className="inp" value={tienTe} aria-label="Tiền tệ chính" onChange={e => setTienTe(e.target.value)}
                ds={DS_TIEN_TE.map(t => ({ v: t.ma, t: `${t.ma} - ${t.ten}` }))} /></div>
            <div className="f ch-nt-ngoai" data-hd="suDungNgoaiTe">
              <label aria-hidden="true">&nbsp;</label>
              <label className="ch-nt-bat"><input type="checkbox" className="bat-tat" checked={ngoaiTe} onChange={e => setNgoaiTe(e.target.checked)} />
                Sử dụng ngoại tệ</label>
            </div>
          </div>
          <Note kind="gray">Mặc định VND. Các tiền tệ khác trong danh mục tiền tệ được coi là ngoại tệ khi hạch toán.</Note>
        </Card>
        <Card title="Quy định chữ số và dấu phân cách">
          <div className="form-grid ch-so" data-hd="kieuSo">
            <div className="f c2"><label>Tiêu chuẩn định dạng số</label>
              <Select className="inp" value={kieu} aria-label="Tiêu chuẩn định dạng số" onChange={e => setKieu(e.target.value as KieuSo)}
                ds={(['vn', 'qt'] as const).map(v => ({ v, t: KIEU_SO[v].ten }))} /></div>
            <div className="f"><label>Ngăn hàng nghìn</label><input className="inp" readOnly value={ks.ngan} /></div>
            <div className="f"><label>Ngăn phần thập phân</label><input className="inp" readOnly value={ks.thap} /></div>
            <div className="f c2"><label>Ví dụ số tiền</label><input className="inp num" readOnly value={ks.tien} /></div>
            <div className="f c2"><label>Ví dụ số lượng, đơn giá</label><input className="inp num" readOnly value={ks.le} /></div>
          </div>
          <Note kind="gray">Áp dụng cho số hiện trên chứng từ, danh sách, báo cáo và cách gõ số ở mọi ô nhập của đơn vị này.</Note>
        </Card>
        <Card title="Quy định làm tròn số">
          <div className="ch-lt" data-hd="lamTronSo">
            {O_LAM_TRON.map(([k, nhan]) => (
              <div className="ch-lt-dong" key={k}><label>{nhan}</label>
                <input className="inp num ch-lt-so" inputMode="numeric" maxLength={1} value={String(lt[k])} aria-label={nhan}
                  onFocus={e => e.target.select()}
                  onChange={e => { const n = Number(e.target.value.replace(/\D/g, '').slice(-1) || 0); setLt(x => ({ ...x, [k]: Math.min(n, k === 'vnd' ? 4 : 6) })) }} /></div>
            ))}
          </div>
        </Card>
        </div>
        <div className="grid" style={cot}>
        {/* Chuyển từ Thông tin đơn vị sang Cấu hình kế toán; gói Standard ẩn, mặc định bình quân cuối kỳ (T268) */}
        {s.goi !== 'S' && (
          <Card title="Hàng hoá">
            <div className="form-grid ch-so" data-hd="giaXuatKho">
              <div className="f c2"><label>Phương pháp tính giá xuất kho</label>
                <Select className="inp" aria-label="Phương pháp tính giá xuất kho"><option>Bình quân gia quyền cuối kỳ</option>{/* Tạm thời chỉ giữ bình quân gia quyền; bình quân tức thời, nhập trước xuất trước sẽ mở lại sau */}</Select></div>
            </div>
            {coTkNhom && <>
              <div className="ch-gv ch-hh-tk" data-hd="tkTheoNhom">
                <label className="ch-gv-bat"><input type="checkbox" className="bat-tat" checked={tkNhom} onChange={e => setTkNhom(e.target.checked)} />
                  Tài khoản hàng hoá theo nhóm hàng hoá</label>
              </div>
              <Note kind="gray">{tkNhom ? 'Chọn nhóm hàng hoá thì hàng hoá lấy tài khoản của nhóm, không sửa được ở hàng hoá.' : 'Không tích: sửa được tài khoản kho, doanh thu, giá vốn, chi phí, hàng bán trả lại ngay ở hàng hoá.'}</Note>
            </>}
          </Card>
        )}
        {coKetChuyen && (
          <Card title="Kết chuyển cuối kỳ">
            <div className="form-grid ch-so" data-hd="kyKetChuyen">
              <div className="f c2"><label>Kỳ kết chuyển cuối kỳ</label>
                <Select className="inp" value={kyKc} aria-label="Kỳ kết chuyển cuối kỳ" onChange={e => setKyKc(e.target.value as 'thang' | 'quy' | 'nam')}
                  ds={[{ v: 'thang', t: 'Theo tháng' }, { v: 'quy', t: 'Theo quý' }, { v: 'nam', t: 'Theo năm' }]} /></div>
            </div>
          </Card>
        )}
        {coGiaThanh && (
          <Card title="Giá thành">
            <div className="form-grid ch-so" data-hd="tkGiaThanh">
              <div className="f c2"><label>Tài khoản chi phí giá thành</label>
                <ChonNhieu ds={dsTkGt} value={tkGt} onChange={setTkGt} nhan="tài khoản chi phí giá thành" goiY="Chọn tài khoản" dayDu chiGiaTri /></div>
              <div className="f c2"><label>Tài khoản tính giá thành</label>
                <ChonNhieu ds={dsTkGt} value={tkTinhGt} onChange={setTkTinhGt} nhan="tài khoản tính giá thành" goiY="Chọn tài khoản" dayDu chiGiaTri /></div>
            </div>
          </Card>
        )}
        {coTuDongPb && (
          <Card title="Khác">
            <div className="ch-gv" data-hd="tuDongPhanBo">
              <label className="ch-gv-bat"><input type="checkbox" className="bat-tat" checked={tuDongPb} onChange={e => setTuDongPb(e.target.checked)} />
                Tự động phân bổ chi phí trả trước</label>
            </div>
          </Card>
        )}
        </div>
      </div>}
      {tabHt === 'ct' && <CauHinhChungTu />}
      {tabHt === 'bc' && <CauHinhBaoCao sc={sc} mod={mod} />}
      {tabHt === 'thue' && <div className={coGiamVat ? 'grid g2' : 'grid'} style={coGiamVat ? { alignItems: 'start' } : cot} data-hd="thueHd">
        <div className="grid" style={cot}>
        {coHddt && <Card title="Hoá đơn điện tử"><TheHddt h={hd} dat={setHd} dsCt={dsCtHddt} /></Card>}
        </div>
        <div className="grid" style={cot}>
        {coGiamVat && (
          <Card title="Giảm thuế GTGT">
            {!suaGiamVat ? <Note kind="gray">Gói {GOI[s.goi].ten} giảm thuế GTGT theo cấu hình trên FABi. Nâng lên gói Plus để tự chọn nghị quyết, % giảm, hiệu lực.</Note> : <>
            <div className="ch-gv" data-hd="giamVat">
              <label className="ch-gv-bat"><input type="checkbox" className="bat-tat" checked={gv.bat} onChange={e => setGv({ ...gv, bat: e.target.checked })} />
                Giảm thuế GTGT</label>
              {gv.bat && <>
                <div className="ch-gv-dong ch-gv-dau"><span>Giảm theo nghị quyết</span><span>% giảm</span><span>Hiệu lực</span></div>
                <div className="ch-gv-dong">
                  <Select className="inp" value={dongGv.nq} aria-label="Giảm theo nghị quyết" onChange={e => doiDong({ nq: e.target.value })}
                    ds={NGHI_QUYET_GIAM_VAT.map(n => ({ v: n.nq, t: n.nq }))} />
                  <input className="inp num" inputMode="decimal" value={dongGv.pt} aria-label="% giảm mức tỷ lệ tính thuế"
                    onChange={e => doiDong({ pt: Number(e.target.value.replace(',', '.')) || 0 })} />
                  <div className="ch-gv-ngay">
                    <ONgay value={dongGv.tu} onChange={v => doiDong({ tu: v })} ariaLabel="Hiệu lực từ ngày" />
                    <span>-</span>
                    <ONgay value={dongGv.den} onChange={v => doiDong({ den: v })} ariaLabel="Hiệu lực đến ngày" />
                  </div>
                </div>
              </>}
            </div>
            <Note kind="gray">{gv.bat ? <>Hàng được giảm tích ô <b>Giảm thuế theo quy định</b> ở Danh mục hàng hoá.</> : 'Không giảm thuế GTGT: chứng từ bán hàng không tính tiền giảm thuế.'}</Note>
            </>}
          </Card>
        )}
        </div>
      </div>}
    </div>
  )
}

/** Nhãn phương pháp thuế ở Thông tin đơn vị */
const PP_GTGT: Record<PpGtgt, string> = { tyLe: 'Theo phương pháp trực tiếp (% doanh thu)', khauTru: 'Theo phương pháp khấu trừ' }
const PP_THU_NHAP: Record<PpHkd, string> = { doanhThu: 'Theo doanh thu', loiNhuan: 'Theo lợi nhuận tính thuế' }

export function ThongTinDonVi({ sc }: ScreenProps) {
  const { s, set, toast } = useSession()
  const dv = donViHienTai(s)
  const tt = s.ttDv?.[s.donVi] ?? {}
  // Ngày đầu năm: chứng từ thêm mới phải có ngày từ ngày này trở đi, trừ màn khai số dư
  const [dauNam, setDauNam] = useState(ngayDauNam(s))
  const [ngayLam, setNgayLam] = useState(ngayLamViec(s))   // ngày bắt đầu làm việc chọn lúc khởi tạo (T767)
  // Năm tài chính theo năm của ngày đầu năm tài chính, không chọn riêng nữa (T767), như lúc khởi tạo
  const nam = Number(dauNam.slice(-4)) || namTaiChinh(s)
  // Thông tin kê khai khai lúc khởi tạo, sửa lại ở đây (T145); chưa khai thì đơn vị tên "Hộ kinh doanh..." coi là hộ kinh doanh
  const dsCn = dsCuaHang(s)
  const chuaKhai = Boolean(s.choKeKhai?.[s.donVi])   // đơn vị từ FABi chưa khai Thông tin kê khai thuế: để trống loại hình (PhuongXT 31/10/2026)
  const [f, setF] = useState(() => ({
    ten: dv.ten, mst: dv.mst, diaChi: dv.diaChi,
    loai: (chuaKhai ? '' : loaiHinhDv(s, dv)) as LoaiHinh | '',
    nhom: tt.nhom ?? 1, ppHkd: tt.ppHkd ?? 'doanhThu' as PpHkd, ppGtgt: s.ppGtgt, ppTndn: s.ppTndn,
    cnChinh: tt.cnChinh || dsCn[0]?.id || '', kenhOnline: tt.kenhOnline ?? KENH_ONLINE, kenhSan: tt.kenhSan ?? KENH_SAN,
    cachNvl: cachNvlHienTai(s) as CachNvl,   // cách tính chi phí NVL trang chủ gói Standard, chung cả công ty (T767)
  }))
  const sua = (p: Partial<typeof f>) => setF(x => ({ ...x, ...p }))
  // Kính lúp cuối ô Mã số thuế: tra cứu giả lập, điền tên đơn vị, địa chỉ; bấm Lưu mới áp dụng
  const [loiTra, setLoiTra] = useState('')
  const traMst = () => {
    const so = f.mst.trim()
    const d = dsDonVi(s).find(x => x.mst === so)
    const la = d ? null : traCuuMstDm(so)
    // MST 12 số là hộ kinh doanh, 10 hoặc 14 ký tự là công ty
    const kq = d ? { ten: d.ten, diaChi: d.diaChi } : la && /^\d{12}$/.test(so) ? { ...la, ten: `Hộ kinh doanh ${so.slice(-3)}` } : la
    if (!so || !kq) { setLoiTra(so ? `Không tìm thấy mã số thuế ${so}` : 'Nhập mã số thuế để tra cứu'); return }
    setLoiTra('')
    sua({ ten: kq.ten, diaChi: kq.diaChi })
  }
  const dnCoDinh = s.goi === 'PR'   // doanh nghiệp gói Pro: GTGT khấu trừ, TNDN theo lợi nhuận, không chọn
  const ppCoDinh = NHOM_HKD[f.nhom - 1]?.pp ?? null
  const tndnCoDinh = f.loai === 'dn' && dnCoDinh   // doanh nghiệp gói Standard chọn TNDN kể cả khi GTGT khấu trừ (T174)
  const dnStandard = s.goi === 'S'   // doanh nghiệp gói Standard: TT58 trường hợp 1, chỉ dùng TT58 (T632)
  // Gói Standard vẫn chọn được mọi nhóm, cách tính thuế; ngoài phần kê khai được thì báo gói cao hơn (PhuongXT 31/10/2026)
  const ngoaiStd = s.goi !== 'S' ? [] : f.loai === 'hkd'
    ? ((ppCoDinh ?? f.ppHkd) === 'loiNhuan' ? ['thuế TNCN theo lợi nhuận'] : [])
    : [...(f.ppGtgt === 'khauTru' ? ['thuế GTGT khấu trừ'] : []), ...(f.ppTndn === 'thuNhap' ? ['thuế TNDN theo lợi nhuận'] : [])]
  const bat = (ds: string[], k: string) => ds.includes(k) ? ds.filter(x => x !== k) : [...ds, k]
  const mstGoc = dsDonVi({ dvMoi: s.dvMoi }).find(d => d.id === s.donVi)?.mst ?? ''   // MST đã khai lúc khởi tạo để nhắc nếu người dùng sửa khác đi (T1048)
  // Chế độ kế toán đổi theo loại hình khi lưu (T179): hộ kinh doanh dùng TT152, doanh nghiệp gói Free, Standard dùng TT58 (T632); gói Plus, Pro giữ chế độ đang chọn
  const cheDoTheoLoai = (l: LoaiHinh): CheDo =>
    l === 'hkd' ? (CHE_DO_HOP_LE[s.goi].includes('TT152') ? 'TT152' : s.cheDo) : s.goi === 'PL' || dnStandard ? 'TT58' : s.cheDo
  const luuDv = () => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dauNam)) { toast('Ngày đầu năm tài chính cần nhập dạng dd/mm/yyyy', { loai: 'loi' }); return }
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(ngayLam)) { toast('Ngày bắt đầu làm việc cần nhập dạng dd/mm/yyyy', { loai: 'loi' }); return }
    if (!f.ten.trim()) { toast('Tên đơn vị không được để trống', { loai: 'loi' }); return }
    const { ten, mst, diaChi, loai, nhom, ppHkd, cnChinh, kenhOnline, kenhSan } = f
    const nvl = f.cachNvl !== cachNvlHienTai(s) ? datCachNvl(s, f.cachNvl) : {}   // đổi cách tính áp dụng từ tháng đầu chưa khoá sổ
    if (!loai) {   // chưa chọn loại hình: chỉ lưu thông tin chung, Kê khai thuế vẫn hỏi Thông tin kê khai thuế
      set({ ...nvl, ttDv: { ...s.ttDv, [s.donVi]: { ...s.ttDv?.[s.donVi], ten, mst, diaChi } }, ngayDauNam: { ...s.ngayDauNam, [s.donVi]: dauNam }, ngayLamViec: { ...s.ngayLamViec, [s.donVi]: ngayLam }, namTaiChinh: { ...s.namTaiChinh, [s.donVi]: nam } })
      toast('Đã lưu thông tin đơn vị')
      return
    }
    set({
      ...nvl,
      choKeKhai: { ...s.choKeKhai, [s.donVi]: false },
      cheDo: cheDoTheoLoai(loai),
      // Doanh nghiệp chọn thuế GTGT, TNDN (gói Plus, Pro cố định khấu trừ, theo lợi nhuận); hộ kinh doanh luôn GTGT trực tiếp trên doanh thu
      ppGtgt: loai === 'hkd' ? 'tyLe' : dnCoDinh ? 'khauTru' : f.ppGtgt, ppTndn: tndnCoDinh ? 'thuNhap' : f.ppTndn,
      ngayDauNam: { ...s.ngayDauNam, [s.donVi]: dauNam }, ngayLamViec: { ...s.ngayLamViec, [s.donVi]: ngayLam }, namTaiChinh: { ...s.namTaiChinh, [s.donVi]: nam },
      ttDv: { ...s.ttDv, [s.donVi]: { ten, mst, diaChi, loai, nhom, ppHkd: ppCoDinh ?? ppHkd, cnChinh, kenhOnline, kenhSan: kenhSan.filter(k => kenhOnline.includes(k)) } },
    })
    toast('Đã lưu thông tin đơn vị')
  }
  const { loai } = f
  // Doanh nghiệp gói Free, Standard chỉ dùng TT58, không đổi; TT152 của gói Free, Standard chỉ dành cho hộ kinh doanh (T174, T632)
  const cdDn: CheDo[] = s.goi === 'PL' || dnStandard ? ['TT58'] : CHE_DO_HOP_LE[s.goi]
  const [choDoi, setChoDoi] = useState<CheDo | null>(null)   // đổi chế độ kế toán, hỏi lại trước khi đổi
  return (
    <div className="page ht-trang">
      <h1 className="sr-only">{sc.ten}</h1>
      <div className="stack">
        <Card title="Thông tin trên chứng từ, báo cáo" act={<button className="btn pri" data-hd="luuDv" onClick={luuDv}>Lưu</button>}>
          <div className="form-grid" data-hd="chungTu">
            <div className="f c2"><label>Tên đơn vị</label><input className="inp" value={f.ten} onChange={e => sua({ ten: e.target.value })} /></div>
            <div className="f"><label>Mã số thuế</label>
              <span className="tbao-mst">
                <input className="inp" value={f.mst} placeholder="Chưa khai mã số thuế" aria-invalid={!!loiTra} onChange={e => { setLoiTra(''); sua({ mst: e.target.value }) }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); traMst() } }} />
                <button type="button" className="icon-btn" title="Tra cứu mã số thuế, lấy tên đơn vị, địa chỉ" aria-label="Tra cứu mã số thuế" onClick={traMst}><Icon n="search" className="ic sm" /></button>
              </span>
              {loiTra && <small className="tbao-mst-loi" role="alert" style={{ display: 'block', marginTop: 4, fontSize: 12 }}>{loiTra}</small>}
              {mstGoc && f.mst !== mstGoc && <small style={{ display: 'block', marginTop: 4, fontSize: 12, color: '#a86a0c' }}>MST khác với MST đã khai. Kiểm tra lại trước khi lưu.</small>}</div>
            <div className="f"><label>Số điểm bán</label><input className="inp" readOnly value={dsCn.length} /></div>
            <div className="f c4"><label>Địa chỉ</label><input className="inp" value={f.diaChi} onChange={e => sua({ diaChi: e.target.value })} /></div>
            <div className="f c2"><label>Người đại diện theo pháp luật</label><input className="inp" defaultValue={dv.nguoiDaiDien} /></div>
            <div className="f c2"><label>Kế toán trưởng</label><input className="inp" defaultValue="Trần Thu Hà" /></div>
          </div>
        </Card>
        <Card title="Thông tin kê khai">
          <div className="form-grid" data-hd="keKhai">
            <div className="f c2"><label>Loại hình</label>
              <Select className="inp" value={loai} aria-label="Loại hình" onChange={e => sua({ loai: e.target.value as LoaiHinh })}
                ds={[...(loai ? [] : [{ v: '', t: 'Chưa thiết lập' }]), { v: 'hkd', t: 'Hộ kinh doanh' }, { v: 'dn', t: 'Doanh nghiệp' }]} /></div>
            {/* Thông tư áp dụng đứng cạnh Loại hình (T174) */}
            <div className="f c2"><label>Thông tư áp dụng</label>
              {!loai
                ? <input className="inp" readOnly value="" placeholder="Chọn loại hình trước" />
                : loai === 'hkd'
                ? <input className="inp" readOnly value={`${CHE_DO.TT152.soHieu} · ${CHE_DO.TT152.ten}`} />
                : <Select className="inp" value={cdDn.includes(s.cheDo) ? s.cheDo : cdDn[0]} disabled={cdDn.length <= 1} aria-label="Thông tư áp dụng"
                    onChange={e => { const moi = e.target.value as CheDo; if (moi !== s.cheDo) setChoDoi(moi) }}
                    ds={cdDn.map(cd => ({ v: cd, t: `${CHE_DO[cd].soHieu} · ${CHE_DO[cd].ten}` }))} />}
              {loai === 'dn' && cdDn.length <= 1 && <small className="muted" style={{ display: 'block', marginTop: 4 }}>Gói {GOI[s.goi].ten} chỉ dùng {CHE_DO[cdDn[0]].ngan}</small>}
            </div>
            {loai === 'hkd' && <>
              <div className="f c2"><label>Nhóm doanh thu</label>
                <Select className="inp" value={String(f.nhom)} aria-label="Nhóm doanh thu" onChange={e => sua({ nhom: Number(e.target.value) })}
                  ds={NHOM_HKD.map(x => ({ v: String(x.nhom), t: `Nhóm ${x.nhom} (${x.ten})` }))} /></div>
              {/* Hộ kinh doanh: thuế GTGT chỉ trực tiếp trên doanh thu; thuế TNCN nhóm 1 theo doanh thu, nhóm 2 chọn, nhóm 3, 4 theo lợi nhuận */}
              <div className="f c2"><label>Phương pháp thuế GTGT</label>
                <Select className="inp" value="tyLe" disabled aria-label="Phương pháp thuế GTGT" ds={[{ v: 'tyLe', t: PP_GTGT.tyLe }]} /></div>
              <div className="f c2"><label>Phương pháp thuế TNCN</label>
                <Select className="inp" value={ppCoDinh ?? f.ppHkd} disabled={ppCoDinh !== null} aria-label="Phương pháp thuế TNCN"
                  onChange={e => sua({ ppHkd: e.target.value as PpHkd })}
                  ds={(ppCoDinh ? [ppCoDinh] : (['doanhThu', 'loiNhuan'] as const)).map(v => ({ v, t: PP_THU_NHAP[v] }))} /></div>
              <div className="f c2"><label>Địa điểm kinh doanh chính</label>
                <Select className="inp" value={f.cnChinh} aria-label="Địa điểm kinh doanh chính" onChange={e => sua({ cnChinh: e.target.value })}
                  ds={dsCn.map(c => ({ v: c.id, t: c.ten }))} /></div>
              <div className="f c2"><label>Kênh bán online</label>
                <ChonKenh ds={KENH_ONLINE} chon={f.kenhOnline} doi={k => sua({ kenhOnline: bat(f.kenhOnline, k) })} trong="Chọn kênh bán" /></div>
              <div className="f c2"><label>Kênh bán qua sàn đã khấu trừ thuế</label>
                <ChonKenh ds={KENH_SAN.filter(k => f.kenhOnline.includes(k))} chon={f.kenhSan.filter(k => f.kenhOnline.includes(k))} doi={k => sua({ kenhSan: bat(f.kenhSan, k) })} trong="Chọn sàn" /></div>
            </>}
            {/* Doanh nghiệp: chọn thuế GTGT trực tiếp hoặc khấu trừ; thuế TNDN theo doanh thu hoặc theo lợi nhuận tính thuế */}
            {loai === 'dn' && <>
              <div className="f c2"><label>Phương pháp thuế GTGT</label>
                <Select className="inp" value={dnCoDinh ? 'khauTru' : f.ppGtgt} disabled={dnCoDinh} aria-label="Phương pháp thuế GTGT" onChange={e => sua({ ppGtgt: e.target.value as PpGtgt })}
                  ds={(dnCoDinh ? (['khauTru'] as const) : (['tyLe', 'khauTru'] as const)).map(v => ({ v, t: PP_GTGT[v] }))} /></div>
              <div className="f c2"><label>Phương pháp thuế TNDN</label>
                <Select className="inp" value={tndnCoDinh ? 'thuNhap' : f.ppTndn} disabled={tndnCoDinh} aria-label="Phương pháp thuế TNDN" onChange={e => sua({ ppTndn: e.target.value as PpTndn })}
                  ds={[...(tndnCoDinh ? [] : [{ v: 'tyLe', t: PP_THU_NHAP.doanhThu }]), { v: 'thuNhap', t: PP_THU_NHAP.loiNhuan }]} /></div>
              {/* Bộ sổ TT58 theo cách tính thuế, ngay dưới hai ô phương pháp thuế (T174) */}
              {cheDoTheoLoai(loai) === 'TT58' && (
                <div className="f c4">
                  <small className="muted">{moTaBoSoTT58(thTT58(f.ppGtgt, tndnCoDinh ? 'thuNhap' : f.ppTndn))}</small>
                </div>
              )}
            </>}
          </div>
          {ngoaiStd.length > 0 && <Note kind="warn" icon="alert">
            Tính năng kê khai thuế chưa hỗ trợ cho cách tính thuế này tại gói Accounting {GOI[s.goi].ten}. Vui lòng nâng cấp lên {(f.loai === 'dn' ? GOIS.filter(g => g !== 'S') : ['PL' as const]).map(g => `Accounting ${GOI[g].ten}`).join(' hoặc ')} để trải nghiệm.
          </Note>}
        </Card>
        <Card title="Chế độ kế toán">
          <div className="form-grid" data-hd="cheDo">
            {/* Gói Standard ẩn ngày đầu năm tài chính, giữ mặc định 01/01 (T767) */}
            {s.goi !== 'S' && <div className="f">
              <label>Ngày đầu năm tài chính</label>
              <ONgay value={dauNam} placeholder="dd/mm/yyyy" onChange={setDauNam}
                title="Chứng từ thêm mới phải có ngày từ ngày này trở đi, trừ các màn khai số dư đầu kỳ" />
            </div>}
            <div className="f">
              <label>Ngày bắt đầu làm việc</label>
              <ONgay value={ngayLam} placeholder="dd/mm/yyyy" onChange={setNgayLam} title="Ngày bắt đầu nhập liệu trên iPOS Accounting, chọn lúc khởi tạo đơn vị" />
            </div>
            {/* Gói Standard ẩn ô này, mặc định bình quân cuối kỳ (T268) */}
            {/* Gói Standard: chi phí NVL trang chủ tính một cách chung mọi cửa hàng, không chọn theo cửa hàng nữa (T767) */}
            {s.goi === 'S' && <div className="f c2"><label>Phương pháp tính chi phí NVL</label>
              <Select className="inp" value={f.cachNvl} ds={DS_CACH_NVL} aria-label="Phương pháp tính chi phí NVL" onChange={e => sua({ cachNvl: e.target.value as CachNvl })} />
              <small className="muted">{CACH_NVL[f.cachNvl].mota}. Áp dụng chung mọi cửa hàng.</small></div>}
          </div>
        </Card>
      </div>
      {choDoi && (
        <ThongBao loai="hoi" nhan="Cảnh báo thay đổi" tieuDe={`Chuyển sang ${CHE_DO[choDoi].soHieu}?`}
          moTa="Hệ thống tài khoản, mẫu chứng từ, sổ sách và báo cáo sẽ chuyển theo chế độ mới. Chứng từ đã lập và danh mục được giữ nguyên."
          anhHuong={[
            { nhan: 'Đang dùng', gt: CHE_DO[s.cheDo].soHieu },
            { nhan: 'Đổi sang', gt: CHE_DO[choDoi].soHieu, mau: 'xanh' },
          ]}
          onDong={() => setChoDoi(null)}
          nut={{ ten: 'Xác nhận chuyển', onClick: () => {
            const cdDef = CHE_DO[choDoi]
            set({ cheDo: choDoi })
            setChoDoi(null)
            toast('Đã đổi chế độ kế toán sang ' + cdDef.ngan)
          } }} />
      )}
    </div>
  )
}
