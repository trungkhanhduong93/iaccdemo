import { useEffect, useMemo, useState, type FC } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { congTyCn, cuaHangMauHan, dsDonVi, goiGoc, useSession, type CnThem, type Session } from '../../app/session'
import { DaiGiaHan, ThanhTraiNghiem, thueBaoDv } from '../../app/trai-nghiem'
import { hanCuaHang } from '../../app/thue-bao'
import { CUA_HANG, DON_VI } from '../../data/mock'
import { MThemCuaHangFabi } from './MThemCuaHangFabi'
import { MDanhSach } from './MDanhSach'
import { Icon } from '../Icon'
import { thongTinCh } from '../../modules/onboarding/cua-hang-fabi'
import { Select } from '../Dropdown'
import { ThongBao } from '../ThongBao'
import { fold } from '../format'
import { quayLaiMobile } from './quayLai'
import { CongTacActive, CongTacTienBan } from '../../modules/danh-muc/DanhMucCuaHang'
import { ODinhMuc } from '../../modules/danh-muc/dinh-muc-cua-hang'
import { batDongBoThuChi, datDongBoThuChi } from '../../modules/tien/dong-bo-fabi'

export const MCuaHang: FC<ScreenProps> = () => {
  const { s, set, toast } = useSession()
  const nav = useNavigate()
  const [moThem, setMoThem] = useState(false)
  const [xem, setXem] = useState<Row | null>(null)
  const [doiCty, setDoiCty] = useState<{ cn: string; ten: string; cty: string } | null>(null)   // chọn lại công ty, chờ xác nhận như web (T711)
  const dv = congTyCn(s, String(xem?.id ?? ''))   // công ty của cửa hàng đang xem chi tiết (T711)

  const them = s.cnThem?.[s.donVi] ?? []
  const coSan = DON_VI.some(d => d.id === s.donVi)
  const standard = s.goi === 'S' || s.goi === 'PL'

  // Hạn dùng từng cửa hàng theo gói đang dùng thật, chỉ Plus, Pro, như web (T1169)
  const goiThat = goiGoc(s)?.goi ?? s.goi
  const coHan = goiThat !== 'S'
  const tb = thueBaoDv({ ...s, goi: goiThat }).tb
  const oHan = (r: Row) => {
    const h = hanCuaHang(tb, String(r.id))
    if (!h) return <span className="muted">Chưa mua</span>
    return <>{h.han}{h.nhan && <span className={`chip ${h.het ? 'err' : 'warn'}`}>{h.nhan}</span>}</>
  }

  const khoCua = (id: string, ten: string) =>
    CUA_HANG.find(c => c.id === id)?.kho ?? [`Kho ${ten.replace(/^Phố Mây /, '')}`]
  const kho = (id: string, ten: string) => (standard ? khoCua(id, ten)[0] : khoCua(id, ten).join(', '))

  const rows: Row[] = useMemo(() => [
    ...(coSan
      ? CUA_HANG.map(c => ({
          id: c.id,
          ma: c.id.toUpperCase(),
          posId: c.posId,
          ten: c.ten,
          diaChi: c.diaChi,
          kv: 'TP.HCM',
          kho: kho(c.id, c.ten),
          nguon: 'FABi',
          moi: false,
        }))
      : []),
    ...cuaHangMauHan(s).map(c => ({ ...c, ma: c.id.toUpperCase(), kv: 'TP.HCM', kho: kho(c.id, c.ten), nguon: 'FABi', moi: false })),
    ...them.map((c, i) => ({
      id: c.id,
      ma: c.id.toUpperCase(),
      posId: thongTinCh(c.id).posId || `2000${i + 1}`,
      ten: c.ten,
      diaChi: thongTinCh(c.id).diaChi,
      kv: c.khuVuc,
      kho: kho(c.id, c.ten),
      nguon: 'FABi',
      moi: !c.banDau,
    })),
  ], [coSan, them, standard, s.donVi, s.goi, s.traiNghiem, s.thueBao, s.cnBo]) // eslint-disable-line react-hooks/exhaustive-deps

  // ?mo=<id>: mở thẳng chi tiết một cửa hàng, vd từ thẻ cửa hàng mới ở Gói thuê bao; đóng thì về màn trước
  const mo = useSearchParams()[0].get('mo')
  useEffect(() => { if (mo) setXem(rows.find(r => r.id === mo) ?? null) }, [mo]) // eslint-disable-line react-hooks/exhaustive-deps
  const dongXem = () => { if (mo) quayLaiMobile(nav, '/app/danh-muc/cua-hang'); else setXem(null) }

  const lenSo = (ds: CnThem[], khaiSoDu: boolean, caiDat: Partial<Session>) => {
    set({ cnThem: { ...s.cnThem, [s.donVi]: [...them, ...ds] }, ...caiDat })   // cấu hình đồng bộ thu chi chọn lúc thêm (T264)
    setMoThem(false)
    toast(`Đã lên sổ ${ds.length} cửa hàng từ FABi`)
    if (khaiSoDu) {
      nav(s.goi === 'S' ? '/app/danh-muc/1-12' : `/app/tong-hop/10-1-3?cnMoi=${ds.map(c => c.id).join(',')}`)   // gói Standard: Danh mục Quỹ tiền (T245)
    }
  }

  return (
    <>
      <MDanhSach
        kieuDanhMuc={true}
        rows={rows}
        timPlaceholder="Nhập từ khóa"
        truocDs={<div className="tn-cum m-cn-giahan"><DaiGiaHan trongTrang />{s.goi !== 'S' && <ThanhTraiNghiem />}</div>}
        timTheo={(r, q) => {
          const text = `${r.ten} ${r.ma} ${r.posId} ${r.diaChi} ${r.kho}`
          return fold(text).includes(fold(q))
        }}
        // Như web: một nút Đồng bộ FABi mở màn chọn cửa hàng FABi chưa dùng kế toán để lên sổ (T749); màn đó mở thì ẩn nút, khỏi đè nút Lên sổ
        nutTrai={moThem || s.goi !== 'S' ? undefined :   // Plus, Pro mua cửa hàng ở màn Gói thuê bao (QD148)
         
          <button
            type="button"
            className="m-nut-fabi-fab"
            onClick={() => setMoThem(true)}
            aria-label="Đồng bộ từ FABi"
            title="Đồng bộ từ FABi"
          >
            <Icon n="refresh" className="ic sm" />
            <span>Đồng bộ FABi</span>
          </button>
        }
        the={(r, i) => {
          const ngung = s.cnActive?.[s.donVi]?.[String(r.id)] === false
          return (
          <div
            key={`${String(r.ma)}_${i}`}
            className="m-cn-the"
            onClick={() => setXem(r)}
            role="button"
            tabIndex={0}
          >
            <div className="m-cn-trai">
              <span className="m-cn-ten">{r.ten}</span>
              <span className="m-cn-ma">
                Mã: {r.ma} · POS: {r.posId} · {r.kho}
              </span>
              {coHan && <span className="m-cn-han">Hạn dùng: {hanCuaHang(tb, String(r.id))?.han ?? 'Chưa mua'}</span>}
            </div>
            <div className="m-cn-phai">
              {r.moi ? <span className="m-cn-moi">Mới</span> : null}
              <span className={`m-cn-cham${ngung ? ' ngung' : ''}`} title={ngung ? 'Ngừng hoạt động' : 'Đang sử dụng'} />
            </div>
          </div>
          )
        }}
      />

      {moThem && <MThemCuaHangFabi onDong={() => setMoThem(false)} onLenSo={lenSo} />}

      {xem && (
        <div className="m-form-dm m-cn-ct-hop">
          <div className="overlay" onClick={dongXem} />
          <aside className="pn-hop" role="dialog" aria-modal="true" aria-label={`Chi tiết ${xem.ten}`}>
            <div className="pn-dau">
              <div>
                <h3>Chi tiết cửa hàng</h3>
                <small className="muted">{xem.ten}</small>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                title="Đóng"
                onClick={dongXem}
              >
                <Icon n="x" className="ic sm" />
              </button>
            </div>
            <div className="pn-than m-cn-ct-than">
              <div className="m-the-trang m-cn-the-ct">
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Mã:</span>
                  <span className="m-xp-tri code">{xem.ma}</span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">POS ID:</span>
                  <span className="m-xp-tri code">{xem.posId}</span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Tên cửa hàng:</span>
                  <span className="m-xp-tri dam">{xem.ten}</span>
                </div>
                {coHan && <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Hạn dùng:</span>
                  <span className="m-xp-tri m-cn-han-ct">{oHan(xem)}</span>
                </div>}
                <div className="m-xp-dong-tt m-cn-dong-nvl">
                  <span className="m-xp-nhan">Công ty:</span>
                  <span className="m-xp-tri">
                    <Select
                      className="inp dmcn-nvl"
                      value={dv.id}
                      ds={dsDonVi(s).map(d => ({ v: d.id, t: d.ten }))}
                      aria-label={`Công ty của ${xem.ten}`}
                      onChange={e => {
                        if (e.target.value !== dv.id) setDoiCty({ cn: String(xem.id), ten: String(xem.ten), cty: e.target.value })
                      }}
                    />
                  </span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Địa chỉ:</span>
                  <span className="m-xp-tri">{xem.diaChi || '—'}</span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Mã số thuế:</span>
                  <span className="m-xp-tri code">{dv.mst || '—'}</span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Khu vực:</span>
                  <span className="m-xp-tri">{xem.kv}</span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Kho:</span>
                  <span className="m-xp-tri dam">
                    {xem.kho}
                    {standard && <span className="chip" style={{ marginLeft: 8 }}>Mặc định</span>}
                  </span>
                </div>
                <div className="m-xp-dong-tt">
                  <span className="m-xp-nhan">Nguồn:</span>
                  <span className="m-xp-tri">{xem.nguon}</span>
                </div>
                {/* Định mức, đồng bộ tiền bán hàng chỉ gói Plus, Pro như web; ô định mức lưu khi rời ô (T1169) */}
                {s.goi !== 'S' && <>
                  <div className="m-xp-dong-tt m-cn-dong-dm">
                    <span className="m-xp-nhan">Định mức chi phí NVL:</span>
                    <span className="m-xp-tri"><ODinhMuc cn={String(xem.id)} ten={String(xem.ten)} k="nvl" /></span>
                  </div>
                  <div className="m-xp-dong-tt m-cn-dong-dm">
                    <span className="m-xp-nhan">Định mức hao hụt:</span>
                    <span className="m-xp-tri"><ODinhMuc cn={String(xem.id)} ten={String(xem.ten)} k="haoHut" /></span>
                  </div>
                  <div className="m-xp-dong-tt m-cn-dong-db">
                    <span className="m-xp-nhan">Đồng bộ tiền bán hàng:</span>
                    <span className="m-xp-tri"><CongTacTienBan cn={String(xem.id)} ten={String(xem.ten)} /></span>
                  </div>
                </>}
                <div className="m-xp-dong-tt m-cn-dong-db">
                  <span className="m-xp-nhan">Đồng bộ thu chi FABi:</span>
                  <span className="m-xp-tri dmcn-db">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={batDongBoThuChi(s, String(xem.id))}
                      aria-label={`Tự động đồng bộ thu chi FABi ${xem.ten}`}
                      className={`ds-ct${batDongBoThuChi(s, String(xem.id)) ? ' on' : ''}`}
                      onClick={() => {
                        const bat = batDongBoThuChi(s, String(xem.id))
                        set(datDongBoThuChi(s, String(xem.id), !bat))
                        toast(`${bat ? 'Đã tắt' : 'Đã bật'} đồng bộ thu chi từ FABi cho ${xem.ten}`)
                      }}
                    >
                      <i />
                    </button>
                    <small>{batDongBoThuChi(s, String(xem.id)) ? 'Tự động' : 'Không đồng bộ'}</small>
                  </span>
                </div>
                <div className="m-xp-dong-tt m-cn-dong-db">
                  <span className="m-xp-nhan">Trạng thái:</span>
                  <span className="m-xp-tri"><CongTacActive cn={String(xem.id)} ten={String(xem.ten)} /></span>
                </div>
              </div>
            </div>
            <div className="pn-chan">
              <span className="grow" />
              <button type="button" className="btn" onClick={dongXem}>
                Đóng
              </button>
            </div>
          </aside>
        </div>
      )}

      {doiCty && (() => {
        const cu = congTyCn(s, doiCty.cn)
        const moi = dsDonVi(s).find(d => d.id === doiCty.cty) ?? cu
        return (
          <ThongBao
            loai="hoi"
            nhan="Thay đổi lớn"
            tieuDe={`Chuyển ${doiCty.ten} sang công ty khác?`}
            anhHuong={[
              { nhan: 'Công ty hiện tại', gt: cu.ten },
              { nhan: 'Công ty mới', gt: moi.ten, mau: 'xanh' },
            ]}
            moTa="Toàn bộ chứng từ, sổ, báo cáo của cửa hàng chuyển theo. Báo cáo công ty cũ giảm số tương ứng."
            onDong={() => setDoiCty(null)}
            nut={{
              ten: 'Chuyển sang công ty mới',
              onClick: () => {
                set({ cnCongTy: { ...s.cnCongTy, [s.donVi]: { ...s.cnCongTy?.[s.donVi], [doiCty.cn]: doiCty.cty } } })
                setDoiCty(null)
                toast(`Đã chuyển ${doiCty.ten} sang ${moi.ten}`)
              },
            }}
          />
        )
      })()}
    </>
  )
}
