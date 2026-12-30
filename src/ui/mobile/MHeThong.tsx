import { useMemo, useState, type FC } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import {
  donViHienTai,
  dsCuaHang,
  dsDonVi,
  loaiHinhDv,
  namTaiChinh,
  ngayDauNam,
  ngayLamViec,
  useSession,
  type PpGtgt,
  type PpTndn,
} from '../../app/session'
import { CHE_DO, CHE_DO_HOP_LE, type CheDo } from '../../app/che-do'
import { KHO, NGUOI_DUNG } from '../../data/mock'
import { GOI, GOIS, MODS } from '../../app/plan'
import { tenMan } from '../../app/registry'
import { quyenKhoaSoCua } from '../../app/khoa-so'
import { MAN_CONG_THUC, duocSuaCongThuc } from '../../modules/tong-hop/cong-thuc/quyen'
import {
  CAU_HINH_NGUOI_DUNG,
  MAC_DINH,
  QUYEN,
  VAI_TRO,
  apDungQuyen,
  dsManPhanHe,
} from '../../modules/he-thong/HeThong'
import {
  ChonKenh,
  KENH_ONLINE,
  KENH_SAN,
  NHOM_HKD,
  type LoaiHinh,
  type PpHkd,
} from '../../modules/onboarding/OnboardFabi'

import {
  HOM_NAY,
  THAO_TAC_GOI,
  doiTuongTT,
  dongTu,
  khopLocNK,
  locNKMacDinh,
  luaChonNK,
  useNhatKyDayDu,
  vietTat,
  type DongNK,
  type LocNK,
} from '../../modules/he-thong/nhatKyMau'
import { dmy, pad, pick, rng, fold } from '../format'
import { Select } from '../Dropdown'
import { CACH_NVL, DS_CACH_NVL, cachNvlHienTai, datCachNvl, type CachNvl } from '../../modules/home/chi-phi-nvl'
import { Icon } from '../Icon'
import { Note } from '../Page'
import { ChonKhoangNgay, ONgay, docNgay } from '../ChonNgay'
import { MFormDm } from './MFormDm'
import { MTrong } from './MTrong'

// ── 1. Màn Người sử dụng ──
export const MNguoiDung: FC<ScreenProps> = ({ sc }) => {
  const { toast } = useSession()
  const [editUser, setEditUser] = useState<Row | null>(null)
  const [q, setQ] = useState('')

  const dsLoc = useMemo(() => {
    if (!q.trim()) return NGUOI_DUNG
    const fq = fold(q.trim())
    return NGUOI_DUNG.filter(u => fold(`${u.ten} ${u.email} ${u.vaiTro}`).includes(fq))
  }, [q])

  return (
    <div className="m-ht-khung">
      {/* Ô tìm kiếm */}
      <div className="m-ht-dau">
        <div className="m-ht-hang-tim">
          <div className="m-ht-tim">
            <Icon n="search" className="m-ht-tim-ic ic sm" />
            <input
              type="text"
              className="m-ht-tim-inp"
              placeholder="Tìm tên, email, chức vụ..."
              value={q}
              onChange={e => setQ(e.target.value)}
              aria-label="Tìm kiếm người sử dụng"
            />
            {q ? (
              <button
                type="button"
                className="m-ht-tim-x"
                onClick={() => setQ('')}
                aria-label="Xoá tìm kiếm"
              >
                <Icon n="x" className="ic sm" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="m-ht-tom-tat">
        <span>
          Tổng <b>{dsLoc.length}</b> / {NGUOI_DUNG.length} người sử dụng
        </span>
      </div>

      {dsLoc.length === 0 ? (
        <MTrong kieu="tim" tieuDe="Không tìm thấy người sử dụng" moTa="Thử tìm theo tên, email khác" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {dsLoc.map((u, idx) => {
            const tenVietTat = u.ten.split(' ').slice(-2).map((x: string) => x[0]).join('')
            return (
              <div
                key={`${u.email}_${idx}`}
                className="m-ht-the-user"
                onClick={() => setEditUser(u)}
                role="button"
                tabIndex={0}
              >
                <div className="m-ht-user-trai">
                  <div className="m-ht-user-av">{tenVietTat}</div>
                  <div className="m-ht-user-info">
                    <span className="m-ht-user-ten">{u.ten}</span>
                    <span className="m-ht-user-email">{u.email}</span>
                    <span className="m-ht-user-phu">Quyền: {u.vaiTro}</span>
                    <span className="m-ht-user-phu">Cửa hàng: {u.pham || 'Tất cả cửa hàng'}</span>
                  </div>
                </div>
                <div className="m-ht-user-phai">
                  <span className={`chip ${u._tt ? 'ok' : ''}`}>
                    {u._tt ? 'Đang sử dụng' : 'Không hoạt động'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Nút thêm nổi */}
      <button
        type="button"
        className="m-nut-them-fab"
        onClick={() => setEditUser({})}
        aria-label="Thêm mới người sử dụng"
      >
        <Icon n="plus" className="ic sm" />
        <span>Thêm mới</span>
      </button>

      {/* Tấm nổi từ đáy sửa/thêm người dùng */}
      {editUser && (
        <MFormDm
          sc={sc}
          cauHinh={CAU_HINH_NGUOI_DUNG}
          edit={editUser}
          all={NGUOI_DUNG}
          ten="Người sử dụng"
          tenNgan="Người sử dụng"
          onDong={() => setEditUser(null)}
          onLuu={() => {
            const isMoi = !editUser.ten
            toast(isMoi ? 'Đã thêm người sử dụng' : 'Đã lưu người sử dụng')
            setEditUser(null)
          }}
        />
      )}
    </div>
  )
}

function NutCongTac({
  bat,
  khoa,
  label,
  onClick,
}: {
  bat: boolean
  khoa?: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={bat}
      aria-label={label}
      disabled={khoa}
      className={`m-pq2-sw${bat && !khoa ? ' on' : ''}${khoa ? ' khoa' : ''}`}
      onClick={onClick}
    >
      <span className="m-pq2-num" />
    </button>
  )
}

// ── 2. Màn Chức vụ và phân quyền (T1046) ──
export const MPhanQuyen: FC<ScreenProps> = () => {
  const { s, set, toast } = useSession()
  const manPhanHe = useMemo(() => dsManPhanHe(s), [s])
  const [vt, setVt] = useState(VAI_TRO[2]) // Mặc định Kế toán viên
  const [moVt, setMoVt] = useState(false)
  const [tim, setTim] = useState('')
  const [mo, setMo] = useState<string>(MODS[0] ?? '')
  const [daLuu, setDaLuu] = useState<Record<string, Record<string, boolean>>>({})
  const [quyen, setQuyen] = useState<Record<string, boolean>>({})
  const [doi, setDoi] = useState(0)

  const layQuyen = (mName: string, slug: string, q: string): boolean => {
    const k = `${mName}/${slug}/${q}`
    if (k in quyen) return quyen[k]
    if (slug === '10-1-6') return quyenKhoaSoCua(s, vt)[q === 'Xem' ? 'xem' : 'lam']
    if (slug === MAN_CONG_THUC) return duocSuaCongThuc(s, vt)
    return MAC_DINH[vt]?.includes(q) ?? false
  }

  const doiVaiTro = (moiVt: string) => {
    setVt(moiVt)
    setMoVt(false)
    setQuyen(daLuu[moiVt] ?? {})
    setDoi(0)
  }

  const toggleO = (mName: string, slug: string, q: string) => {
    const k = `${mName}/${slug}/${q}`
    const hienTai = layQuyen(mName, slug, q)
    setQuyen(prev => ({ ...prev, [k]: !hienTai }))
    setDoi(d => d + 1)
  }

  const toggleCot = (mName: string, q: string) => {
    const scsApDung = (manPhanHe[mName] ?? []).filter(sc => apDungQuyen(sc, q))
    if (scsApDung.length === 0) return
    const batMoi = !scsApDung.every(sc => layQuyen(mName, sc.slug, q))
    setQuyen(prev => {
      const next = { ...prev }
      for (const sc of scsApDung) {
        next[`${mName}/${sc.slug}/${q}`] = batMoi
      }
      return next
    })
    setDoi(d => d + 1)
  }

  const luuQuyen = () => {
    setDaLuu(prev => ({ ...prev, [vt]: quyen }))
    if (s.goi === 'PR') set({ quyenKhoaSo: { ...s.quyenKhoaSo, [vt]: { xem: layQuyen('Kế toán tổng hợp', '10-1-6', 'Xem'), lam: layQuyen('Kế toán tổng hợp', '10-1-6', 'Khoá sổ') } }, quyenCongThuc: { ...s.quyenCongThuc, [vt]: layQuyen('Kế toán tổng hợp', MAN_CONG_THUC, 'Sửa') } })
    setDoi(0)
    toast(`Đã lưu quyền của ${vt}`)
  }

  const tuKhoa = fold(tim.trim())
  const modsLoc = MODS.map(mName => {
    const allScs = manPhanHe[mName] ?? []
    const scsLoc = tuKhoa
      ? allScs.filter(sc => fold(sc.ten ?? sc.ngan ?? tenMan(sc)).includes(tuKhoa))
      : allScs
    let bat = 0
    let tong = 0
    for (const sc of allScs) {
      for (const q of QUYEN) {
        if (!apDungQuyen(sc, q)) continue
        tong++
        if (layQuyen(mName, sc.slug, q)) bat++
      }
    }
    return { mName, allScs, scsLoc, bat, tong }
  }).filter(m => m.scsLoc.length > 0)

  return (
    <div className="m-ht-khung m-pq2-khung">
      {/* Thẻ Chức vụ */}
      <div className="m-pq2-the-vt">
        <div className="m-pq2-vt-dau">
          <span className="m-pq2-vt-ic" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
          </span>
          <span id="m-pq2-nhan-vt" className="m-pq2-vt-tieu">Chức vụ</span>
        </div>
        <div className="m-pq2-vt-hop">
          <button
            type="button"
            className="m-pq2-vt-nut"
            aria-expanded={moVt}
            aria-haspopup="listbox"
            aria-labelledby="m-pq2-nhan-vt"
            onClick={() => setMoVt(v => !v)}
          >
            <span className="m-pq2-vt-val">{vt}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={moVt ? { transform: 'rotate(180deg)' } : undefined}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {moVt && (
            <div role="listbox" aria-label="Chức vụ" className="m-pq2-vt-ds">
              {VAI_TRO.map(v => {
                const chon = v === vt
                return (
                  <button
                    key={v}
                    type="button"
                    role="option"
                    aria-selected={chon}
                    className={`m-pq2-vt-opt${chon ? ' on' : ''}`}
                    onClick={() => doiVaiTro(v)}
                  >
                    <span style={{ flex: 1 }}>{v}</span>
                    {chon && (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0560a6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Tìm tính năng */}
      <label className="m-pq2-tim">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          type="text"
          placeholder="Tìm tính năng"
          aria-label="Tìm tính năng"
          value={tim}
          onChange={e => setTim(e.target.value)}
        />
      </label>

      {/* Danh sách phân hệ xếp gọn */}
      {modsLoc.length === 0 ? (
        <MTrong kieu="tim" tieuDe="Không tìm thấy tính năng" moTa="Thử tìm theo tên khác" />
      ) : (
        modsLoc.map(({ mName, allScs, scsLoc, bat, tong }) => {
          const dangMo = mo === mName
          return (
            <section key={mName} className="m-pq2-mod">
              <div className="m-pq2-mod-dau">
                <button
                  type="button"
                  className="m-pq2-mod-nut"
                  aria-expanded={dangMo}
                  onClick={() => setMo(cur => (cur === mName ? '' : mName))}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={dangMo ? { transform: 'rotate(90deg)' } : undefined}>
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                  <span className="m-pq2-mod-chu">
                    <b>{mName}</b>
                    <span>{bat}/{tong} quyền đang bật</span>
                  </span>
                </button>
              </div>
              {dangMo && (
                <div className="m-pq2-mod-than">
                  <div className="m-pq2-cot-box">
                    <span className="m-pq2-cot-tieu">Cấu hình theo phân hệ</span>
                    <div className="m-pq2-luoi">
                      {QUYEN.map(q => {
                        const scsApDung = allScs.filter(sc => apDungQuyen(sc, q))
                        const khoaCot = scsApDung.length === 0
                        const batCot = !khoaCot && scsApDung.every(sc => layQuyen(mName, sc.slug, q))
                        return (
                          <div key={q} className="m-pq2-o">
                            <span className="m-pq2-cot-nhan">{q}</span>
                            <NutCongTac
                              bat={batCot}
                              khoa={khoaCot}
                              label={`${q} cả phân hệ ${mName}`}
                              onClick={() => toggleCot(mName, q)}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  {scsLoc.map(sc => {
                    const tenSc = sc.ten ?? sc.ngan ?? tenMan(sc)
                    return (
                      <div key={sc.slug} className="m-pq2-tn">
                        <span className="m-pq2-tn-ten">{tenSc}</span>
                        <div className="m-pq2-luoi">
                          {QUYEN.map(q => {
                            const coThaoTac = apDungQuyen(sc, q)
                            const batO = coThaoTac && layQuyen(mName, sc.slug, q)
                            return (
                              <div key={q} className="m-pq2-o">
                                <span className={`m-pq2-o-nhan${coThaoTac ? '' : ' khoa'}`}>{q}</span>
                                <NutCongTac
                                  bat={batO}
                                  khoa={!coThaoTac}
                                  label={`${tenSc}: ${q}`}
                                  onClick={() => toggleO(mName, sc.slug, q)}
                                />
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })
      )}

      <p className="m-pq2-chu-thich">
        Công tắc mờ là thao tác tính năng đó không có, giữ chỗ cho các cột thẳng hàng (QD95).
      </p>

      {/* Chân màn cố định */}
      <footer className="m-pq2-chan">
        <span className="m-pq2-doi">{doi > 0 ? `${doi} thay đổi chưa lưu` : 'Chưa có thay đổi'}</span>
        <button type="button" className="m-pq2-luu" onClick={luuQuyen}>
          Lưu thay đổi
        </button>
      </footer>
    </div>
  )
}

// ── 3. Màn Nhật ký thao tác (T689, T693) ──
export const MNhatKyThaoTac: FC<ScreenProps> = () => {
  const { s } = useSession()
  const [q, setQ] = useState('')
  const [dongChon, setDongChon] = useState<DongNK | null>(null)
  // Mở màn chưa có thẻ; bấm phễu chọn điều kiện rồi bấm Lọc mới tải (T695)
  const [ap, setAp] = useState<LocNK | null>(null)
  const [nhap, setNhap] = useState<LocNK>(locNKMacDinh)
  const [moLoc, setMoLoc] = useState(false)
  const dat = (k: keyof LocNK, v: string) => setNhap(x => ({ ...x, [k]: v }))

  const tatCa = useNhatKyDayDu(s.goi)
  const dsThaoTac = THAO_TAC_GOI[s.goi] ?? THAO_TAC_GOI.S
  const luaChon = useMemo(() => luaChonNK(tatCa), [tatCa])

  const rowsLoc = useMemo(() => {
    if (!ap) return []
    const fq = fold(q.trim())
    return tatCa.filter(d => khopLocNK(d, ap) && (!fq || fold(`${d.so || ''} ${d.ai || ''} ${d.tk || ''}`).includes(fq)))
  }, [tatCa, ap, q])

  const nhanNgay = !ap ? '' : ap.tu === ap.den ? (ap.tu === HOM_NAY ? `Hôm nay, ${ap.tu}` : ap.tu) : `${ap.tu} – ${ap.den}`
  const onLoc = () => { setAp(nhap); setMoLoc(false); setDongChon(null) }
  const chonO = (k: 'tt' | 'ch' | 'tk' | 'loai', ten: string, ds: [string, string][]) => (
    <label className='m-nk-loc-o'>
      <span className='m-nk-loc-nhan'>{ten}</span>
      <Select className='m-nk-loc-sel' value={nhap[k]} aria-label={ten} onChange={e => dat(k, e.target.value)}>
        <option value=''>Tất cả</option>
        {ds.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </Select>
    </label>
  )

  return (
    <div className='m-nk-khung'>
      {/* Ô tìm kiếm và nút phễu */}
      <div className='m-nk-hang-tim'>
        <label className='m-nk-o-tim'>
          <svg
            aria-hidden='true'
            width='17'
            height='17'
            viewBox='0 0 24 24'
            fill='none'
            stroke='var(--faint)'
            strokeWidth='2'
            strokeLinecap='round'
          >
            <circle cx='11' cy='11' r='7' />
            <path d='m20 20-3.5-3.5' />
          </svg>
          <input
            type='text'
            className='m-nk-inp'
            aria-label='Tìm nhật ký'
            placeholder='Tìm số chứng từ, tài khoản'
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </label>
        <button
          type='button'
          className={`m-nk-btn-loc${ap ? ' on' : ''}`}
          aria-label='Bộ lọc nhật ký'
          onClick={() => setMoLoc(true)}
        >
          <svg
            aria-hidden='true'
            width='19'
            height='19'
            viewBox='0 0 24 24'
            fill='none'
            stroke='var(--ink)'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <path d='M3 5h18l-7 8v6l-4-2v-4z' />
          </svg>
        </button>
      </div>

      {/* Dòng chữ xám: khoảng ngày đã lọc · N thao tác */}
      {ap ? (
        <div className='m-nk-dong-dem'>
          {nhanNgay} · {rowsLoc.length} thao tác
        </div>
      ) : (
        <div className='m-nk-trong'>Bấm phễu chọn điều kiện rồi bấm Lọc để xem nhật ký.</div>
      )}
      {ap && rowsLoc.length === 0 ? <div className='m-nk-trong'>Không có thao tác nào khớp điều kiện lọc.</div> : null}

      {/* Danh sách thẻ */}
      <div className='m-nk-ds'>
        {rowsLoc.map(d => {
          const gio = d.luc.slice(11) || d.luc.split(' ')[1] || ''
          const laChon = dongChon?.ma === d.ma
          return (
            <button
              key={d.ma}
              type='button'
              className={`m-nk-the ${laChon ? 'chon' : ''}`}
              onClick={() => setDongChon(d)}
            >
              {/* Dòng 1: thao tác đậm, giờ xám bên phải */}
              <div className='m-nk-the-d1'>
                <span className='m-nk-the-tt'>{d.tt}</span>
                <span className='m-nk-the-gio'>{gio}</span>
              </div>

              {/* Dòng 2 (khi có so): tên chứng từ, số chứng từ xanh đậm, ngày chứng từ xám */}
              {d.so ? (
                <div className='m-nk-the-d2'>
                  <span>{d.loai}</span>
                  <span className='m-nk-the-so'>{d.so}</span>
                  <span className='m-nk-the-ngay'>{d.ngay}</span>
                </div>
              ) : null}

              {/* Dòng 3: <ai> · <vaiTro> xám */}
              <div className='m-nk-the-p'>{d.ai} · {d.vaiTro}</div>

              {/* Dòng 4: <cửa hàng hoặc 'Không gắn cửa hàng'> · <tb> xám */}
              <div className='m-nk-the-p'>{d.ch || 'Không gắn cửa hàng'} · {d.tb}</div>
            </button>
          )
        })}
      </div>

      {/* Bảng lọc trượt từ dưới lên (T695) */}
      {moLoc ? (
        <>
          <div className='m-nk-nen-mo' onClick={() => setMoLoc(false)} />
          <div className='m-nk-loc' role='dialog' aria-label='Bộ lọc nhật ký'>
            <div className='m-nk-keo'>
              <span />
            </div>
            <div className='m-nk-loc-dau'>Bộ lọc</div>
            <div className='m-nk-loc-than'>
              <div className='m-nk-loc-o'>
                <span className='m-nk-loc-nhan'>Ngày thao tác</span>
                <ChonKhoangNgay
                  value={{ tu: docNgay(nhap.tu), den: docNgay(nhap.den) }}
                  onChange={k => setNhap(x => ({ ...x, tu: dmy(k.tu), den: dmy(k.den) }))}
                />
              </div>
              {chonO('tt', 'Thao tác', dsThaoTac.map(t => [t, t]))}
              {chonO('ch', 'Cửa hàng', luaChon.ch.map(c => [c, c]))}
              {chonO('tk', 'Tài khoản', luaChon.tk.map(([tk, ai]) => [tk, `${ai} (${tk})`]))}
              {chonO('loai', 'Tên chứng từ', luaChon.loai.map(l => [l, l]))}
              <div className='m-nk-loc-o'>
                <span className='m-nk-loc-nhan'>Ngày chứng từ</span>
                <div className='m-nk-loc-khoang'>
                  <ONgay value={nhap.ctTu} placeholder='Từ ngày' ariaLabel='Ngày chứng từ từ' onChange={v => dat('ctTu', v)} />
                  <span>–</span>
                  <ONgay value={nhap.ctDen} placeholder='Đến ngày' ariaLabel='Ngày chứng từ đến' onChange={v => dat('ctDen', v)} />
                </div>
              </div>
            </div>
            <div className='m-nk-loc-chan'>
              <button type='button' className='m-nk-ct-nut-dong' onClick={() => setNhap(locNKMacDinh())}>
                Đặt lại
              </button>
              <button type='button' className='m-nk-loc-nut-loc' onClick={onLoc}>
                Lọc
              </button>
            </div>
          </div>
        </>
      ) : null}

      {/* Bảng trượt chi tiết từ dưới lên */}
      {dongChon ? (
        <>
          <div
            className='m-nk-nen-mo'
            onClick={() => setDongChon(null)}
          />
          <div
            className='m-nk-ct'
            role='dialog'
            aria-label='Chi tiết nhật ký'
          >
            {/* Thanh kéo xám */}
            <div className='m-nk-keo'>
              <span />
            </div>

            {/* Header: avatar tròn + câu mô tả */}
            <div className='hd'>
              <span className='av'>{vietTat(dongChon.ai)}</span>
              <div className='hd-t'>
                <b>{dongChon.ai}</b> {dongTu(dongChon)}{dongChon.so ? <> <b>{doiTuongTT(dongChon)}</b></> : null}
              </div>
            </div>

            {/* Thân cuộn */}
            <div className='m-nk-ct-than'>
              {/* Hộp cảnh báo khi có canhBao */}
              {dongChon.canhBao ? (
                <div className='cb'>
                  <svg
                    aria-hidden='true'
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='var(--orange-d)'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    style={{ flex: 'none', marginTop: 2 }}
                  >
                    <path d='M12 3 2 20h20z' />
                    <path d='M12 10v4M12 17h.01' />
                  </svg>
                  <span>{dongChon.canhBao}</span>
                </div>
              ) : null}

              {/* Mục Thông tin chi tiết */}
              <div className='muc'>
                <h3 className='mt'>Thông tin chi tiết</h3>
                <div className='ds'>
                  <div className='dsr'>
                    <span className='dsn'>Tài khoản</span>
                    <span className='dsg'>
                      {dongChon.ai}{dongChon.tk ? <> <span style={{ color: 'var(--muted)' }}>({dongChon.tk})</span></> : null}
                    </span>
                  </div>
                  <div className='dsr'>
                    <span className='dsn'>Chức vụ</span>
                    <span className='dsg'>{dongChon.vaiTro || '—'}</span>
                  </div>
                  <div className='dsr'>
                    <span className='dsn'>Thao tác</span>
                    <span className='dsg'>{dongChon.tt}</span>
                  </div>
                  <div className='dsr'>
                    <span className='dsn'>Thời gian thao tác</span>
                    <span className='dsg'>{dongChon.luc}{dongChon.giay ? `:${dongChon.giay}` : ''}</span>
                  </div>
                  <div className='dsr'>
                    <span className='dsn'>Thiết bị</span>
                    <span className='dsg'>{dongChon.tb}</span>
                  </div>
                </div>
              </div>

              {/* Mục Chứng từ (khi có so) */}
              {dongChon.so ? (
                <div className='muc'>
                  <h3 className='mt'>Chứng từ</h3>
                  <div className='ds'>
                    <div className='dsr'>
                      <span className='dsn'>Tên chứng từ</span>
                      <span className='dsg'>{dongChon.loai}</span>
                    </div>
                    <div className='dsr'>
                      <span className='dsn'>Số chứng từ</span>
                      <span className='dsg'>
                        <span className='so'>{dongChon.so}</span>
                      </span>
                    </div>
                    <div className='dsr'>
                      <span className='dsn'>Ngày chứng từ</span>
                      <span className='dsg'>{dongChon.ngay}</span>
                    </div>
                    <div className='dsr'>
                      <span className='dsn'>Cửa hàng</span>
                      <span className='dsg'>{dongChon.ch || 'Không gắn cửa hàng'}</span>
                    </div>
                    {s.goi !== 'S' && dongChon.trangThai ? (
                      <div className='dsr'>
                        <span className='dsn'>Trạng thái</span>
                        <span className='dsg'>{dongChon.trangThai}</span>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {/* Mục Lịch sử thao tác */}
              <div className='muc'>
                <h3 className='mt'>Lịch sử thao tác</h3>
                <ol className='nd'>
                  {dongChon.noiDung && dongChon.noiDung.map((nd, idx) => (
                    <li key={idx}>{nd}</li>
                  ))}
                </ol>
                {dongChon.lyDo ? (
                  <div className='ly'>
                    <span className='nho'>Lý do người làm nhập</span>
                    <div>{dongChon.lyDo}</div>
                  </div>
                ) : null}
                <div className='nho' style={{ margin: '16px 0 12px' }}>
                  Mã nhật ký {dongChon.ma}
                </div>
              </div>
            </div>

            {/* Đáy dính: CHỈ nút Đóng */}
            <div className='m-nk-ct-chan'>
              <button
                type='button'
                onClick={() => setDongChon(null)}
                className='m-nk-ct-nut-dong'
              >
                Đóng
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}



// ── 4. Màn Thông tin đơn vị ──
const PP_GTGT: Record<PpGtgt, string> = {
  tyLe: 'Theo phương pháp trực tiếp (% doanh thu)',
  khauTru: 'Theo phương pháp khấu trừ',
}
const PP_THU_NHAP: Record<PpHkd, string> = {
  doanhThu: 'Theo doanh thu',
  loiNhuan: 'Theo lợi nhuận tính thuế',
}

export const MThongTinDonVi: FC<ScreenProps> = () => {
  const { s, set, toast } = useSession()
  const dv = donViHienTai(s)
  const tt = s.ttDv?.[s.donVi] ?? {}
  const [dauNam, setDauNam] = useState(ngayDauNam(s))
  const [ngayLam, setNgayLam] = useState(ngayLamViec(s))   // ngày bắt đầu làm việc chọn lúc khởi tạo (T767)
  // Năm tài chính theo năm của ngày đầu năm tài chính, không chọn riêng nữa (T767), như lúc khởi tạo
  const nam = Number(dauNam.slice(-4)) || namTaiChinh(s)

  const dsCn = dsCuaHang(s)
  const chuaKhai = Boolean(s.choKeKhai?.[s.donVi])   // chưa khai Thông tin kê khai thuế: để trống loại hình, như bản máy tính
  const [f, setF] = useState(() => ({
    ten: dv.ten,
    mst: dv.mst,
    diaChi: dv.diaChi,
    loai: (chuaKhai ? '' : loaiHinhDv(s, dv)) as LoaiHinh | '',
    nhom: tt.nhom ?? 1,
    ppHkd: (tt.ppHkd ?? 'doanhThu') as PpHkd,
    ppGtgt: s.ppGtgt,
    ppTndn: s.ppTndn,
    cnChinh: tt.cnChinh || dsCn[0]?.id || '',
    kenhOnline: tt.kenhOnline ?? KENH_ONLINE,
    kenhSan: tt.kenhSan ?? KENH_SAN,
    cachNvl: cachNvlHienTai(s) as CachNvl,   // cách tính chi phí NVL trang chủ gói Standard, chung cả công ty (T767)
  }))

  const sua = (p: Partial<typeof f>) => setF(x => ({ ...x, ...p }))
  const dnCoDinh = s.goi === 'PR'
  const ppCoDinh = NHOM_HKD[f.nhom - 1]?.pp ?? null
  const tndnCoDinh = f.loai === 'dn' && dnCoDinh
  const dnStandard = s.goi === 'S'   // doanh nghiệp gói Standard: TT58 trường hợp 1, chỉ dùng TT58 (T632)
  // Gói Standard chọn được mọi cách tính thuế; ngoài phần kê khai được thì báo gói cao hơn, như bản máy tính
  const ngoaiStd = s.goi !== 'S' ? [] : f.loai === 'hkd'
    ? ((ppCoDinh ?? f.ppHkd) === 'loiNhuan' ? ['thuế TNCN theo lợi nhuận'] : [])
    : f.loai === 'dn' ? [...(f.ppGtgt === 'khauTru' ? ['thuế GTGT khấu trừ'] : []), ...(f.ppTndn === 'thuNhap' ? ['thuế TNDN theo lợi nhuận'] : [])] : []
  const bat = (ds: string[], k: string) => (ds.includes(k) ? ds.filter(x => x !== k) : [...ds, k])
  const mstGoc = dsDonVi({ dvMoi: s.dvMoi }).find(d => d.id === s.donVi)?.mst ?? ''

  const cheDoTheoLoai = (l: LoaiHinh): CheDo =>
    l === 'hkd'
      ? CHE_DO_HOP_LE[s.goi].includes('TT152')
        ? 'TT152'
        : s.cheDo
      : s.goi === 'PL' || dnStandard
      ? 'TT58'
      : s.cheDo

  const luuDv = () => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dauNam)) {
      toast('Ngày đầu năm tài chính cần nhập dạng dd/mm/yyyy')
      return
    }
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(ngayLam)) {
      toast('Ngày bắt đầu làm việc cần nhập dạng dd/mm/yyyy')
      return
    }
    if (!f.ten.trim()) {
      toast('Tên đơn vị không được để trống')
      return
    }
    const { ten, mst, diaChi, loai, nhom, ppHkd, cnChinh, kenhOnline, kenhSan } = f
    const nvl = f.cachNvl !== cachNvlHienTai(s) ? datCachNvl(s, f.cachNvl) : {}   // đổi cách tính áp dụng từ tháng đầu chưa khoá sổ
    if (!loai) {
      set({ ...nvl, ttDv: { ...s.ttDv, [s.donVi]: { ...s.ttDv?.[s.donVi], ten, mst, diaChi } }, ngayDauNam: { ...s.ngayDauNam, [s.donVi]: dauNam }, ngayLamViec: { ...s.ngayLamViec, [s.donVi]: ngayLam }, namTaiChinh: { ...s.namTaiChinh, [s.donVi]: nam } })
      toast('Đã lưu thông tin đơn vị')
      return
    }
    set({
      ...nvl,
      choKeKhai: { ...s.choKeKhai, [s.donVi]: false },
      cheDo: cheDoTheoLoai(loai),
      ppGtgt: loai === 'hkd' ? 'tyLe' : dnCoDinh ? 'khauTru' : f.ppGtgt,
      ppTndn: tndnCoDinh ? 'thuNhap' : f.ppTndn,
      ngayDauNam: { ...s.ngayDauNam, [s.donVi]: dauNam }, ngayLamViec: { ...s.ngayLamViec, [s.donVi]: ngayLam },
      namTaiChinh: { ...s.namTaiChinh, [s.donVi]: nam },
      ttDv: {
        ...s.ttDv,
        [s.donVi]: {
          ten,
          mst,
          diaChi,
          loai,
          nhom,
          ppHkd: ppCoDinh ?? ppHkd,
          cnChinh,
          kenhOnline,
          kenhSan: kenhSan.filter(k => kenhOnline.includes(k)),
        },
      },
    })
    toast('Đã lưu thông tin đơn vị')
  }

  const { loai } = f
  const cdDn: CheDo[] = s.goi === 'PL' || dnStandard ? ['TT58'] : CHE_DO_HOP_LE[s.goi]

  return (
    <div className="m-ht-khung">
      {/* Thẻ 1: Thông tin trên chứng từ, báo cáo */}
      <section className="m-form-the">
        <h3 className="m-form-the-tieu">Thông tin trên chứng từ, báo cáo</h3>
        <div className="m-form-luoi">
          <div className="m-form-dong">
            <label className="m-form-nhan">Tên đơn vị</label>
            <input
              className="inp"
              value={f.ten}
              onChange={e => sua({ ten: e.target.value })}
            />
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Mã số thuế</label>
            <input
              className="inp"
              value={f.mst}
              placeholder="Chưa khai mã số thuế"
              onChange={e => sua({ mst: e.target.value })}
            />
            {mstGoc && f.mst !== mstGoc && (
              <small style={{ display: 'block', marginTop: 4, fontSize: 12, color: '#a86a0c' }}>
                MST khác với MST đã khai. Kiểm tra lại trước khi lưu.
              </small>
            )}
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Số điểm bán</label>
            <input className="inp" readOnly value={dsCn.length} />
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Địa chỉ</label>
            <input
              className="inp"
              value={f.diaChi}
              onChange={e => sua({ diaChi: e.target.value })}
            />
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Người đại diện</label>
            <input className="inp" defaultValue={dv.nguoiDaiDien} />
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Kế toán trưởng</label>
            <input className="inp" defaultValue="Trần Thu Hà" />
          </div>
        </div>
      </section>

      {/* Thẻ 2: Thông tin kê khai */}
      <section className="m-form-the">
        <h3 className="m-form-the-tieu">Thông tin kê khai</h3>
        <div className="m-form-luoi">
          <div className="m-form-dong">
            <label className="m-form-nhan">Loại hình</label>
            <Select
              className="inp"
              value={loai}
              aria-label="Loại hình"
              onChange={e => sua({ loai: e.target.value as LoaiHinh })}
              ds={[
                ...(loai ? [] : [{ v: '', t: 'Chưa thiết lập' }]),
                { v: 'hkd', t: 'Hộ kinh doanh' },
                { v: 'dn', t: 'Doanh nghiệp' },
              ]}
            />
          </div>
          <div className="m-form-dong">
            <label className="m-form-nhan">Thông tư áp dụng</label>
            {!loai ? (
              <input className="inp" readOnly value="" placeholder="Chọn loại hình trước" />
            ) : loai === 'hkd' ? (
              <input
                className="inp"
                readOnly
                value={`${CHE_DO.TT152.soHieu} · ${CHE_DO.TT152.ten}`}
              />
            ) : (
              <Select
                className="inp"
                value={cdDn.includes(s.cheDo) ? s.cheDo : cdDn[0]}
                disabled={cdDn.length <= 1}
                aria-label="Thông tư áp dụng"
                onChange={e => set({ cheDo: e.target.value as CheDo })}
                ds={cdDn.map(cd => ({ v: cd, t: `${CHE_DO[cd].soHieu} · ${CHE_DO[cd].ten}` }))}
              />
            )}
          </div>

          {loai === 'hkd' && (
            <>
              <div className="m-form-dong">
                <label className="m-form-nhan">Nhóm doanh thu</label>
                <Select
                  className="inp"
                  value={String(f.nhom)}
                  aria-label="Nhóm doanh thu"
                  onChange={e => sua({ nhom: Number(e.target.value) })}
                  ds={NHOM_HKD.map(x => ({
                    v: String(x.nhom),
                    t: `Nhóm ${x.nhom} (${x.ten})`,
                  }))}
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Phương pháp thuế GTGT</label>
                <Select
                  className="inp"
                  value="tyLe"
                  disabled
                  aria-label="Phương pháp thuế GTGT"
                  ds={[{ v: 'tyLe', t: PP_GTGT.tyLe }]}
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Phương pháp thuế TNCN</label>
                <Select
                  className="inp"
                  value={ppCoDinh ?? f.ppHkd}
                  disabled={ppCoDinh !== null}
                  aria-label="Phương pháp thuế TNCN"
                  onChange={e => sua({ ppHkd: e.target.value as PpHkd })}
                  ds={(ppCoDinh ? [ppCoDinh] : (['doanhThu', 'loiNhuan'] as const)).map(v => ({
                    v,
                    t: PP_THU_NHAP[v],
                  }))}
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Địa điểm kinh doanh chính</label>
                <Select
                  className="inp"
                  value={f.cnChinh}
                  aria-label="Địa điểm kinh doanh chính"
                  onChange={e => sua({ cnChinh: e.target.value })}
                  ds={dsCn.map(c => ({ v: c.id, t: c.ten }))}
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Kênh bán online</label>
                <ChonKenh
                  ds={KENH_ONLINE}
                  chon={f.kenhOnline}
                  doi={k => sua({ kenhOnline: bat(f.kenhOnline, k) })}
                  trong="Chọn kênh bán"
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Kênh bán qua sàn khấu trừ thuế</label>
                <ChonKenh
                  ds={KENH_SAN.filter(k => f.kenhOnline.includes(k))}
                  chon={f.kenhSan.filter(k => f.kenhOnline.includes(k))}
                  doi={k => sua({ kenhSan: bat(f.kenhSan, k) })}
                  trong="Chọn sàn"
                />
              </div>
            </>
          )}

          {loai === 'dn' && (
            <>
              <div className="m-form-dong">
                <label className="m-form-nhan">Phương pháp thuế GTGT</label>
                <Select
                  className="inp"
                  value={dnCoDinh ? 'khauTru' : f.ppGtgt}
                  disabled={dnCoDinh}
                  aria-label="Phương pháp thuế GTGT"
                  onChange={e => sua({ ppGtgt: e.target.value as PpGtgt })}
                  ds={(dnCoDinh ? (['khauTru'] as const) : (['tyLe', 'khauTru'] as const)).map(
                    v => ({ v, t: PP_GTGT[v] }),
                  )}
                />
              </div>
              <div className="m-form-dong">
                <label className="m-form-nhan">Phương pháp thuế TNDN</label>
                <Select
                  className="inp"
                  value={tndnCoDinh ? 'thuNhap' : f.ppTndn}
                  disabled={tndnCoDinh}
                  aria-label="Phương pháp thuế TNDN"
                  onChange={e => sua({ ppTndn: e.target.value as PpTndn })}
                  ds={[
                    ...(tndnCoDinh ? [] : [{ v: 'tyLe', t: PP_THU_NHAP.doanhThu }]),
                    { v: 'thuNhap', t: PP_THU_NHAP.loiNhuan },
                  ]}
                />
              </div>
            </>
          )}
        </div>
        {ngoaiStd.length > 0 && (
          <Note kind="warn" icon="alert">
            Tính năng kê khai thuế chưa hỗ trợ cho cách tính thuế này tại gói Accounting {GOI[s.goi].ten}. Vui lòng nâng cấp lên {(f.loai === 'dn' ? GOIS.filter(g => g !== 'S') : ['PL' as const]).map(g => `Accounting ${GOI[g].ten}`).join(' hoặc ')} để trải nghiệm.
          </Note>
        )}
      </section>

      {/* Thẻ 3: Chế độ kế toán */}
      <section className="m-form-the">
        <h3 className="m-form-the-tieu">Chế độ kế toán</h3>
        <div className="m-form-luoi">
          {/* Gói Standard ẩn ngày đầu năm tài chính, giữ mặc định 01/01 (T767) */}
          {s.goi !== 'S' && (
            <div className="m-form-dong">
              <label className="m-form-nhan">Ngày đầu năm tài chính</label>
              <ONgay
                value={dauNam}
                placeholder="dd/mm/yyyy"
                onChange={setDauNam}
                title="Chứng từ thêm mới phải có ngày từ ngày này trở đi"
              />
            </div>
          )}
          <div className="m-form-dong">
            <label className="m-form-nhan">Ngày bắt đầu làm việc</label>
            <ONgay value={ngayLam} placeholder="dd/mm/yyyy" onChange={setNgayLam} title="Ngày bắt đầu nhập liệu trên iPOS Accounting, chọn lúc khởi tạo đơn vị" />
          </div>
          {/* Gói Standard: chi phí NVL trang chủ tính một cách chung mọi cửa hàng (T767) */}
          {s.goi === 'S' && (
            <div className="m-form-dong">
              <label className="m-form-nhan">Phương pháp tính chi phí NVL</label>
              <Select className="inp" value={f.cachNvl} ds={DS_CACH_NVL} aria-label="Phương pháp tính chi phí NVL"
                onChange={e => sua({ cachNvl: e.target.value as CachNvl })} />
              <small className="muted">
                {CACH_NVL[f.cachNvl].mota}. Áp dụng chung mọi cửa hàng.
              </small>
            </div>
          )}
          <div className="m-form-dong">
            <label className="m-form-nhan">Tính giá xuất kho</label>
            <Select className="inp">
              <option>Bình quân gia quyền cuối kỳ</option>
              {/* Tạm thời mọi gói chỉ giữ bình quân gia quyền; bình quân tức thời, nhập trước xuất trước sẽ mở lại sau */}
            </Select>
          </div>
        </div>
      </section>

      {/* Nút lưu dính đáy */}
      <div className="m-form-chan-dinh">
        <button
          type="button"
          className="btn pri"
          style={{ width: '100%', height: 44, borderRadius: 12 }}
          onClick={luuDv}
        >
          Lưu thông tin đơn vị
        </button>
      </div>
    </div>
  )
}

// ── 5. Màn Cấu hình kế toán (T1050: chỉ làm trên máy tính) ──
export const MCauHinh: FC<ScreenProps> = () => {
  const nav = useNavigate()
  return (
    <div
      className="m-ht-khung"
      style={{
        minHeight: 'calc(100dvh - 96px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 14,
        padding: '24px 20px',
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: '#e6eff7',
          color: '#0560a6',
          display: 'grid',
          placeItems: 'center',
        }}
        aria-hidden="true"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      </div>
      <p style={{ margin: 0, fontSize: 15, fontWeight: 500, color: '#1f2225' }}>
        Cấu hình kế toán chỉ làm trên máy tính.
      </p>
      <button
        type="button"
        className="btn pri"
        style={{ height: 42, padding: '0 22px', borderRadius: 10 }}
        onClick={() => (window.history.length > 1 ? nav(-1) : nav('/app/khac'))}
      >
        Quay lại
      </button>
    </div>
  )
}
