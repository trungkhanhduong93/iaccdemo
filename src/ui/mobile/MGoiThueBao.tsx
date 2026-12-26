import { type FC } from 'react'
import { useSearchParams } from 'react-router-dom'
import { GoiThueBao } from '../../modules/he-thong/GoiThueBao'
import type { ScreenProps } from '../../modules/types'
import { cheDoHienTai, donViHienTai, goiGoc, useSession } from '../../app/session'
import {
  DIEM_NOI_BAT,
  GIA_GOI_NAM,
  GOI,
  GOIS, goiKhuyenDung,
  demTheoGoi,
} from '../../app/plan'
import { cheDoCuaGoi, CHE_DO, CHE_DO_HOP_LE } from '../../app/che-do'
import { thueBaoDv } from '../../app/trai-nghiem'
import { GoiLogo } from '../GoiLogo'
import { Icon } from '../Icon'

const THAM_SO_DON = ['giahan', 'mua', 'doi', 'them'] as const

/** Mở đơn hàng hoặc quản lý cửa hàng khi đường dẫn có tham số đơn; còn lại hiện thẻ gói điện thoại (T1153, T1158) */
export const MGoiThueBao: FC<ScreenProps> = p => {
  const [sp] = useSearchParams()
  return THAM_SO_DON.some(k => sp.has(k)) ? <GoiThueBao {...p} /> : <MTheGoi />
}

const MTheGoi: FC = () => {
  const { s: phien } = useSession()
  const [, setSp] = useSearchParams()
  // đang trải nghiệm gói khác thì màn này vẫn theo gói và thông tư thật
  const goc = goiGoc(phien)
  const s = goc ? { ...phien, goi: goc.goi, cheDo: goc.cheDo } : phien
  const dv = donViHienTai(s)
  const { daMua } = thueBaoDv(s)

  const bangGia = GIA_GOI_NAM

  return (
    <div className="m-gtb-khung">
      {/* 1. Thẻ hiện trạng bản quyền gói đang dùng */}
      <section className="m-gtb-hero">
        <div className="m-gtb-hero-dau">
          <GoiLogo g={s.goi} size={44} glow />
          <div>
            <div className="m-gtb-hero-ten">Gói {GOI[s.goi].ten}</div>
            <div className="m-gtb-hero-dv">{dv.ten}</div>
          </div>
        </div>
        <p className="m-gtb-hero-mota">
          Chế độ kế toán: <b>{cheDoHienTai(s).soHieu}</b> ({cheDoHienTai(s).ten}) · MST: {dv.mst} · {dv.diem} điểm bán
        </p>
        <div className="m-gtb-hero-chan">
          {s.goi !== 'S' && daMua && (
            <button
              type="button"
              className="btn pri sm"
              onClick={() => setSp({ giahan: '1' })}
            >
              Gia hạn
            </button>
          )}
          <a type="button" className="btn sm" href="tel:19004766">
            <Icon n="help" className="ic sm" /> 1900 4766
          </a>
        </div>
      </section>

      {/* 3. Dải các thẻ gói dọc */}
      <div className="m-gtb-ds-the">
        {GOIS.map(g => {
          const n = demTheoGoi(g)
          const dangDung = g === s.goi
          const laKhuyenDung = s.goi === 'S' && g === goiKhuyenDung(donViHienTai(s).mst, s.goi)
          const thongTinGia = bangGia[g]
          const highlights = DIEM_NOI_BAT[g]
          const cd = cheDoCuaGoi(g)

          return (
            <div
              key={g}
              className={`m-gtb-the${dangDung ? ' dang-dung' : ''}${laKhuyenDung && !dangDung ? ' khuyen-dung' : ''}`}
            >
              <div className="m-gtb-the-dau">
                <GoiLogo g={g} size={36} glow={dangDung || laKhuyenDung} />
                <div>
                  <div className="m-gtb-the-ten">
                    {GOI[g].ten}
                    {dangDung ? (
                      <span className="chip ok" style={{ marginLeft: 6 }}>Đang dùng</span>
                    ) : laKhuyenDung ? (
                      <span className="chip tbao-khuyen" style={{ marginLeft: 6 }}>★ Khuyên dùng</span>
                    ) : null}
                  </div>
                  <div className="m-gtb-the-mota">{highlights.tieuDe}</div>
                </div>
              </div>

              <div className="m-gtb-the-gia">
                <span className="m-gtb-the-so">{thongTinGia.gia}</span>
                <span className="m-gtb-the-ky">{thongTinGia.chuKy}</span>
              </div>

              <div className="m-gtb-the-specs">
                <div>✓ Mở {n.co}/{n.tong} tính năng</div>
                <div>✓ Chế độ áp dụng: {CHE_DO_HOP_LE[g].map(m => CHE_DO[m].soHieu).join(', ')}</div>
              </div>

              <div className="m-gtb-the-cta">
                {dangDung ? (
                  <button type="button" className="btn sm" disabled style={{ width: '100%' }}>
                    <Icon n="check" className="ic sm" /> Gói đang dùng
                  </button>
                ) : (() => {
                  const nangCap = GOIS.indexOf(g) > GOIS.indexOf(s.goi)
                  return (
                    <button
                      type="button"
                      className={`btn sm ${g === 'PL' || g === 'PR' ? 'acc' : 'pri'}`}
                      style={{ width: '100%' }}
                      onClick={() => setSp({ [nangCap ? 'mua' : 'doi']: g })}
                    >
                      {nangCap ? `Nâng cấp lên ${GOI[g].ten}` : `Chuyển về ${GOI[g].ten}`}
                    </button>
                  )
                })()}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
