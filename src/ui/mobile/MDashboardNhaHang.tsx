// Dashboard nhà hàng trên điện thoại, gói Plus, Pro (T956, nâng từ T943). Mẫu: docs/thiet-ke/T956-dashboard-plus-pro.html
import { useState, type ReactNode } from 'react'
import { cuaHangHienTai, useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { money, moneyD } from '../format'
import { CotDuongChart, SparkDinhMuc } from '../Charts'
import {
  CONG_NO, NGUON_HAO_HUT, THANG, chiaTheoTy, chuoiThang, coCauThang, dinhMuc, haoHut, ketQuaCuaHang, noQuaHan, thuChi, toMauCoCauChiPhi,
} from '../../modules/home/soLieuDashboardNhaHang'
import { Chu, ChuDuong, Doi, KhoiNoQuaHan, SoDinhMuc, so1 } from '../../modules/home/DashboardNhaHang'
import { IconKpi, VanhKhuyen } from '../../modules/home/VanhKhuyenNhaHang'
import { NutMoBaoCao, type MaMoBaoCao } from '../../modules/home/moBaoCao'
import { tonKhoTrangChu } from '../../modules/kho/data'
import { coCauChiPhi } from '../../modules/gia-thanh/so-chi-phi'
import { dsTkChiPhi, TK_SO_CHI_PHI } from '../../modules/bao-cao/tai-khoan-chi-tiet'

const RONG = 360   // bề rộng khung vẽ biểu đồ trên điện thoại

function The({ tieu, act, children }: { tieu: string; act?: ReactNode; children: ReactNode }) {
  return (
    <div className="m-tc-the-ivt">
      <div className="m-tc-the-head">
        <div className="m-tc-the-tieu-hop"><h3 className="m-tc-the-tieu">{tieu}</h3></div>
        {act}
      </div>
      {children}
    </div>
  )
}

function DongCuaHang({ r, tDt, dm, lnTruoc, nhanTruoc, chon }: {
  r: ReturnType<typeof ketQuaCuaHang>[number]
  tDt: number
  dm?: number
  lnTruoc: number
  nhanTruoc: string
  chon?: boolean
}) {
  const doiLn = (r.ln - lnTruoc) / Math.abs(lnTruoc) * 100
  return (
    <div className={`mdnh-ch${chon ? ' chon' : ''}`}>
      <div className="mdnh-ch-ten">{r.ten}</div>
      <div className="mdnh-ch-luoi">
        <span>Doanh thu</span><span className="mdnh-so-o">{money(r.dt)}</span><span className="mdnh-pt">{so1(r.dt / tDt * 100)}%</span>
        <span>Chi phí NVL</span><span className="mdnh-so-o">{money(r.nvl)}</span>
        <span className={`mdnh-pt mdnh-dam ${dm === undefined ? '' : r.tyLeNvl > dm ? 'dnh-xau' : 'dnh-tot'}`}>{so1(r.tyLeNvl)}%</span>
        <span>Chi phí hoạt động</span><span className="mdnh-so-o">{money(r.hoatDong)}</span><span className="mdnh-pt">{so1(r.hoatDong / r.dt * 100)}%</span>
        <span>Lợi nhuận</span><span className="mdnh-so-o">{money(r.ln)}</span>
        <span className={`mdnh-pt mdnh-dam ${r.bien >= 17 ? 'dnh-tot' : r.bien < 13 ? 'dnh-xau' : ''}`}>{so1(r.bien)}%</span>
        <span>So với {nhanTruoc}</span>
        <span className={`mdnh-ch-ss ${doiLn >= 0 ? 'dnh-tot' : 'dnh-xau'}`}>{doiLn >= 0 ? '▲' : '▼'} {so1(Math.abs(doiLn))}%</span>
      </div>
    </div>
  )
}

export function MDashboardNhaHang({ thangF }: { thangF: number }) {
  const { s } = useSession()
  const k = CUA_HANG.findIndex(ch => ch.id === cuaHangHienTai(s)?.id)
  const [moNguonHh, setMoNguonHh] = useState(false)
  const c = chuoiThang(k), hh = haoHut(k, c), tc = thuChi(k), cc = coCauThang(k, iOrIdx(thangF))
  const tenCh = k >= 0 ? [CUA_HANG[k].ten] : []
  const cpPro = s.goi === 'PR' ? toMauCoCauChiPhi(coCauChiPhi(thangF, tenCh, s.cheDo)) : null
  const locCp = s.goi === 'PR' ? { tkLoc: dsTkChiPhi(s.cheDo).filter(v => TK_SO_CHI_PHI(s.cheDo).some(so => /^64[12]/.test(so) && v.split(' ')[0] === so)) } : undefined
  const i = iOrIdx(thangF), j = i - 1   // chuỗi 13 tháng kết thúc ở T10/2026
  const nhanT = `T${thangF}`, nhanTruoc = `T${thangF - 1}`
  const hd = c.dt.map((x, m) => x - c.nvl[m] - c.ln[m])
  const dmHh = dinhMuc(s, k, 'haoHut')
  const tang = (a: number[]) => (a[i] / a[j] - 1) * 100
  const hhDoi = hh.gia[i] - hh.gia[j]
  const nguonHh = chiaTheoTy(hh.gia[i], NGUON_HAO_HUT.map(g => g.ty))
  const kho = k >= 0 ? CUA_HANG[k].kho : undefined
  const ton = tonKhoTrangChu(thangF, kho)
  const congNo = [
    { loai: 'thu' as const, ten: 'Phải thu', da: 'Đã thu', mau: 'var(--blue)', to: '/app/ban-hang/3-2-9', nhanDt: 'khách', ...CONG_NO.thu },
    { loai: 'tra' as const, ten: 'Phải trả', da: 'Đã trả', mau: 'var(--orange)', to: '/app/bao-cao/4-2-3', nhanDt: 'nhà cung cấp', ...CONG_NO.tra },
  ]
  const kq = ketQuaCuaHang(i), kqTruoc = ketQuaCuaHang(j)
  const tDt = kq.reduce((a, r) => a + r.dt, 0)
  const tNvl = kq.reduce((a, r) => a + r.nvl, 0)
  const tHd = kq.reduce((a, r) => a + r.hoatDong, 0)
  const tLn = kq.reduce((a, r) => a + r.ln, 0)
  const tLnTruoc = kqTruoc.reduce((a, r) => a + r.ln, 0)
  const tBien = tLn / tDt * 100
  const tDoiLn = (tLn - tLnTruoc) / Math.abs(tLnTruoc) * 100
  const dmNvlTong = dinhMuc(s, -1, 'nvl')

  const kpiCards: {
    loai: 'dt' | 'nvl' | 'hd' | 'ln' | 'ton'; bc: MaMoBaoCao; ten: string; v: number; doi: ReactNode; ty?: string
  }[] = [
    { loai: 'dt', bc: 'doanhThu', ten: 'Doanh thu', v: c.dt[i], doi: <Doi gia={tang(c.dt)} tot={c.dt[i] >= c.dt[j]} hau={`so với ${nhanTruoc}`} /> },
    { loai: 'nvl', bc: 'nvl', ten: 'Chi phí NVL', v: c.nvl[i], ty: `${so1(c.tyLeNvl[i])}% so với DT`, doi: <Doi gia={tang(c.nvl)} tot={c.nvl[i] <= c.nvl[j]} hau={`so với ${nhanTruoc}`} /> },
    { loai: 'hd', bc: 'chiPhi', ten: 'Chi phí hoạt động', v: hd[i], ty: `${so1(hd[i] / c.dt[i] * 100)}% so với DT`, doi: <Doi gia={tang(hd)} tot={hd[i] <= hd[j]} hau={`so với ${nhanTruoc}`} /> },
    { loai: 'ln', bc: 'kqkd', ten: 'Lợi nhuận', v: c.ln[i], ty: `biên LN ${so1(c.bien[i])}%`, doi: <Doi gia={tang(c.ln)} tot={c.ln[i] >= c.ln[j]} hau={`so với ${nhanTruoc}`} /> },
    { loai: 'ton', bc: 'tonKho', ten: 'Tồn kho', v: ton.giaTri, ty: 'giá trị cuối tháng', doi: <span className="mdnh-ton-dm">{ton.het + ton.duoi} mã dưới định mức</span> },
  ]

  return (
    <div className="m-dnh">
      <div className="mdnh-kpi-luoi">
        {kpiCards.map(card => (
          <div key={card.loai} className={`mdnh-kpi mdnh-kpi-${card.loai}`}>
            <div className="mdnh-kpi-dau">
              <span className="mdnh-kpi-nhan">
                <IconKpi loai={card.loai} />
                <span className="mdnh-kpi-ten">{card.ten}</span>
              </span>
              <NutMoBaoCao ma={card.bc} thang={thangF} />
            </div>
            <div className="mdnh-kpi-so">{money(card.v)}</div>
            {card.ty && <div className="mdnh-kpi-ty">{card.ty}</div>}
            <div className="mdnh-kpi-ss">{card.doi}</div>
          </div>
        ))}
      </div>

      <The tieu="Doanh thu theo kênh" act={<NutMoBaoCao ma="doanhThu" thang={thangF} />}>
        <VanhKhuyen phan={cc.kenh} nhan="Doanh thu" tenCot="Kênh" />
      </The>

      <The tieu="Cơ cấu chi phí" act={<NutMoBaoCao ma={s.goi === 'PR' ? 'coCauCp' : 'chiPhi'} thang={thangF} loc={locCp} />}>
        {cpPro && !cpPro.length
          ? <div className="empty">Chưa có số liệu</div>
          : <VanhKhuyen phan={cpPro ?? cc.chiPhi} nhan="Tổng chi phí" tenCot="Khoản" />}
      </The>

      <The tieu="Tiền và ngân hàng" act={<NutMoBaoCao ma="tien" thang={thangF} />}>
        <VanhKhuyen phan={cc.quy} nhan="Tổng số dư" tenCot="Quỹ" />
      </The>

      <The tieu="Kết quả kinh doanh 13 tháng" act={<NutMoBaoCao ma="kqkd" thang={thangF} />}>
        <div className="dnh-lg">
          <Chu mau="var(--dnh-dt)" ten="Doanh thu" /><Chu mau="var(--dnh-cp)" ten="Chi phí NVL" />
          <ChuDuong mau="var(--dnh-ln)" ten="Lợi nhuận" /><ChuDuong mau="var(--dnh-ton)" ten="Biên LN ròng (%)" net />
        </div>
        <CotDuongChart nhan={THANG} h={240} rong={RONG} chon={i}
          cot={[{ ten: 'Doanh thu', mau: 'var(--dnh-dt)', v: c.dt }, { ten: 'Chi phí NVL', mau: 'var(--dnh-cp)', v: c.nvl }]}
          duong={[{ ten: 'Lợi nhuận', mau: 'var(--dnh-ln)', v: c.ln }, { ten: 'Biên LN ròng', mau: 'var(--dnh-ton)', v: c.bien, phai: true, net: true }]} />
      </The>

      <The tieu="Thu chi 13 tháng" act={<NutMoBaoCao ma="thuChi" thang={thangF} />}>
        <div className="dnh-lg">
          <Chu mau="var(--dnh-thu)" ten="Thu" /><Chu mau="var(--dnh-chiT)" ten="Chi" />
          <ChuDuong mau="var(--dnh-thuan)" ten="Chênh lệch thu chi" /><ChuDuong mau="var(--dnh-ton)" ten="Số dư cuối kỳ" net />
        </div>
        <CotDuongChart nhan={THANG} h={240} rong={RONG} chon={i}
          cot={[{ ten: 'Thu', mau: 'var(--dnh-thu)', v: tc.thu }, { ten: 'Chi', mau: 'var(--dnh-chiT)', v: tc.chi }]}
          duong={[{ ten: 'Chênh lệch thu chi', mau: 'var(--dnh-thuan)', v: tc.chenh }, { ten: 'Số dư cuối kỳ', mau: 'var(--dnh-ton)', v: tc.soDu, net: true }]} />
      </The>

      <The tieu="Công nợ phải thu và phải trả" act={<NutMoBaoCao ma="congNo" thang={thangF} />}>
        {congNo.map(n => {
          const ty = n.daThanhToan / (n.dau + n.phatSinh) * 100
          const doi = n.cuoi - n.dau
          return (
            <div key={n.ten} className="mdnh-cn-khoi">
              <div className="mdnh-cn-nhan"><i className="mdnh-dot" style={{ background: n.mau }} />{n.ten} cuối kỳ</div>
              <div className="mdnh-cn-so">{moneyD(n.cuoi)}</div>
              <div className="dnh-s">
                <span className={doi > 0 ? 'dnh-xau' : 'dnh-tot'}>{doi > 0 ? '▲' : '▼'} {moneyD(Math.abs(doi))} ({so1(Math.abs(doi) / n.dau * 100)}%)</span> so với đầu kỳ
              </div>
              <div className="mdnh-cn-bar" role="img" aria-label={`${n.da} ${so1(ty)}%`}>
                <i style={{ width: `${ty}%`, background: n.mau }} />
                <i style={{ flex: 1, background: `color-mix(in srgb, ${n.mau} 22%, var(--white))` }} />
              </div>
              <div className="mdnh-dc">
                <span>Đầu kỳ</span><span>{money(n.dau)}</span><span className="mdnh-pt" />
                <span>Phát sinh</span><span>+ {money(n.phatSinh)}</span><span className="mdnh-pt" />
                <span>{n.da}</span><span>− {money(n.daThanhToan)}</span><span className="mdnh-pt">{so1(ty)}%</span>
                <span className="mdnh-dc-cuoi">Cuối kỳ</span><span className="mdnh-dc-cuoi">{money(n.cuoi)}</span><span className="mdnh-dc-cuoi mdnh-pt">{so1(100 - ty)}%</span>
              </div>
              <KhoiNoQuaHan className="mdnh-qh" qh={noQuaHan(thangF, n.loai)} nhanDt={n.nhanDt} to={n.to} />
            </div>
          )
        })}
      </The>

      <The tieu="Hao hụt NVL" act={<NutMoBaoCao ma="haoHut" thang={thangF} />}>
        <div className="mdnh-hh-dau">
          <div className="dnh-l mdnh-hh-nhan">
            <span>Giá trị hao hụt {nhanT}</span>
            <button
              type="button"
              className={`mdnh-hoi${moNguonHh ? ' on' : ''}`}
              aria-label="Xem nguồn hao hụt"
              aria-expanded={moNguonHh}
              onClick={() => setMoNguonHh(v => !v)}
            >?</button>
          </div>
          <div className="mdnh-cn-so">{moneyD(hh.gia[i])}</div>
          <div className="dnh-s">{so1(hh.tyLe[i])}% giá trị NVL · <SoDinhMuc r={hh.tyLe[i]} dm={dmHh} /></div>
          <div className="dnh-s"><span className={hhDoi > 0 ? 'dnh-xau' : 'dnh-tot'}>{hhDoi > 0 ? '▲' : '▼'} {moneyD(Math.abs(hhDoi))}</span> so với {nhanTruoc}</div>
          {moNguonHh && (
            <div className="mdnh-hoi-hop">
              <b>Hao hụt {nhanT} lấy từ đâu</b>
              {NGUON_HAO_HUT.map((g, n) => (
                <div key={g.ten} className="mdnh-hoi-d">
                  <span><b>{g.ten}</b><small>{g.tu}</small></span>
                  <b>{moneyD(nguonHh[n])}</b>
                </div>
              ))}
              <div className="mdnh-hoi-d tong">
                <span>Tổng hao hụt</span>
                <b>{moneyD(hh.gia[i])}</b>
              </div>
            </div>
          )}
        </div>
        <SparkDinhMuc nhan={THANG} v={hh.tyLe} dm={dmHh} min={0} max={4} h={100} rong={RONG} mau="var(--amber)" ten="Tỷ lệ hao hụt" />
        <VanhKhuyen phan={cc.haoHut} nhan="Hao hụt" tenCot="Nhóm" />
      </The>

      <The tieu="Kết quả kinh doanh theo cửa hàng" act={<NutMoBaoCao ma="cuaHang" thang={thangF} />}>
        {kq.map((r, n) => (
          <DongCuaHang
            key={r.id}
            r={r}
            tDt={tDt}
            dm={dinhMuc(s, n, 'nvl')}
            lnTruoc={kqTruoc[n].ln}
            nhanTruoc={nhanTruoc}
            chon={n === k}
          />
        ))}
        <div className="mdnh-ch mdnh-ch-tong">
          <div className="mdnh-ch-ten">Tổng</div>
          <div className="mdnh-ch-luoi">
            <span>Doanh thu</span><span className="mdnh-so-o">{money(tDt)}</span><span className="mdnh-pt">{so1(100)}%</span>
            <span>Chi phí NVL</span><span className="mdnh-so-o">{money(tNvl)}</span>
            <span className={`mdnh-pt mdnh-dam ${dmNvlTong === undefined ? '' : tNvl / tDt * 100 > dmNvlTong ? 'dnh-xau' : 'dnh-tot'}`}>{so1(tNvl / tDt * 100)}%</span>
            <span>Chi phí hoạt động</span><span className="mdnh-so-o">{money(tHd)}</span><span className="mdnh-pt">{so1(tHd / tDt * 100)}%</span>
            <span>Lợi nhuận</span><span className="mdnh-so-o">{money(tLn)}</span>
            <span className={`mdnh-pt mdnh-dam ${tBien >= 17 ? 'dnh-tot' : tBien < 13 ? 'dnh-xau' : ''}`}>{so1(tBien)}%</span>
            <span>So với {nhanTruoc}</span>
            <span className={`mdnh-ch-ss ${tDoiLn >= 0 ? 'dnh-tot' : 'dnh-xau'}`}>{tDoiLn >= 0 ? '▲' : '▼'} {so1(Math.abs(tDoiLn))}%</span>
          </div>
        </div>
      </The>
    </div>
  )
}

function iOrIdx(thangF: number) {
  return 12 - (10 - thangF)
}
