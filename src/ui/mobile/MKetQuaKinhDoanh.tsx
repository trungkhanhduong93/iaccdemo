// Kết quả kinh doanh 10.2.3 trên điện thoại (T1029, QD131; dòng con gói S: T1033)
import { Fragment, useMemo, useState, type FC } from 'react'
import { Link } from 'react-router-dom'
import type { Row } from '../../modules/types'
import { dauThap, money } from '../format'

type MauLech = 'xanh' | 'do' | 'xam'

interface KetQuaLech {
  text: string
  tone: MauLech
}

const MA_CHI_PHI = new Set(['02', '11', '22', '23', '25', '26', '32', '51', '52'])

const layTen = (r: Row) => String(r.ct || r.chiTieu || r.ten || r.dg || 'Chỉ tiêu')

const laySoNay = (r?: Row) => Number(r?.v ?? r?.nay ?? r?.tongNay ?? r?.tien ?? 0)

const laySoTruoc = (r?: Row): number | undefined =>
  r?.cu !== undefined || r?.truoc !== undefined || r?.kyTruoc !== undefined
    ? Number(r?.cu ?? r?.truoc ?? r?.kyTruoc)
    : undefined

const dinhDangMotLe = (n: number) => n.toFixed(1).replace('.', dauThap())

const laChiPhi = (r: Row, ten: string): boolean => {
  const ma = String(r.ma || '')
  if (MA_CHI_PHI.has(ma)) return true
  const t = ten.toLowerCase()
  if (t.includes('lợi nhuận') || t.includes('lãi') || t.includes('doanh thu') || t.includes('thu nhập')) {
    return false
  }
  return (
    t.includes('chi phí') ||
    t.includes('giá vốn') ||
    t.includes('giảm trừ') ||
    t.includes('thuế') ||
    t.includes('chiết khấu')
  )
}

/** Tính % tăng giảm so kỳ trước kèm mũi tên và màu theo chiều tốt (1) hoặc xấu (-1) */
export function lech(nay: number, truoc: number | undefined, tot: 1 | -1): KetQuaLech {
  if (truoc === undefined || truoc === 0 || !Number.isFinite(truoc)) {
    return { text: '—', tone: 'xam' }
  }
  const pct = ((nay - truoc) / Math.abs(truoc)) * 100
  const absLamTron = Math.round(Math.abs(pct) * 10) / 10
  if (nay === truoc || absLamTron === 0) {
    return { text: `0${dauThap()}0%`, tone: 'xam' }
  }
  const tang = nay > truoc
  const muiTen = tang ? '▲' : '▼'
  const coLoi = tot === 1 ? tang : !tang
  return {
    text: `${muiTen} ${dinhDangMotLe(absLamTron)}%`,
    tone: coLoi ? 'xanh' : 'do',
  }
}

export const MKetQuaKinhDoanh: FC<{ maBc: string; rows: Row[]; q?: string }> = ({ rows, q = '' }) => {
  const [daMo, setDaMo] = useState<Set<string>>(() => new Set())

  const batTat = (tenCha: string) => {
    setDaMo(prev => {
      const next = new Set(prev)
      if (next.has(tenCha)) next.delete(tenCha)
      else next.add(tenCha)
      return next
    })
  }

  const { rDoanhThu, rLoiNhuan, cacNhom, tuDongMo } = useMemo(() => {
    const nhomGoc: { cha: Row; con: Row[] }[] = []
    let nhomHienTai: { cha: Row; con: Row[] } | null = null
    for (const r of rows) {
      if (r._con) {
        if (!nhomHienTai) continue
        const vNay = laySoNay(r)
        const vTruoc = laySoTruoc(r)
        const coSoTruoc = vTruoc !== undefined && Number.isFinite(vTruoc) && vTruoc !== 0
        if (vNay !== 0 || coSoTruoc) {
          nhomHienTai.con.push(r)
        }
      } else {
        nhomHienTai = { cha: r, con: [] }
        nhomGoc.push(nhomHienTai)
      }
    }

    const dongChinh = nhomGoc.map(g => g.cha)
    const dt =
      dongChinh.find(r => String(r.ma || '') === '01') ||
      dongChinh.find(r => /doanh thu/i.test(layTen(r))) ||
      dongChinh[0]
    const ln =
      dongChinh.find(r => String(r.ma || '') === '60') ||
      dongChinh.find(r => r._t === 1) ||
      dongChinh.find(r => /lợi nhuận/i.test(layTen(r))) ||
      dongChinh.at(-1)

    const tuKhoa = q.trim().toLowerCase()
    const moKhiTim = new Set<string>()
    if (!tuKhoa) {
      return { rDoanhThu: dt, rLoiNhuan: ln, cacNhom: nhomGoc, tuDongMo: moKhiTim }
    }

    const daLoc: { cha: Row; con: Row[] }[] = []
    for (const nhom of nhomGoc) {
      const tenCha = layTen(nhom.cha)
      const chaKhop = tenCha.toLowerCase().includes(tuKhoa)
      const conKhop = nhom.con.filter(c => layTen(c).toLowerCase().includes(tuKhoa))
      if (conKhop.length > 0) moKhiTim.add(tenCha)
      if (chaKhop) {
        daLoc.push(nhom)
      } else if (conKhop.length > 0) {
        daLoc.push({ cha: nhom.cha, con: conKhop })
      }
    }
    return { rDoanhThu: dt, rLoiNhuan: ln, cacNhom: daLoc, tuDongMo: moKhiTim }
  }, [rows, q])

  const dtNay = laySoNay(rDoanhThu)
  const dtTruoc = laySoTruoc(rDoanhThu)
  const lnNay = laySoNay(rLoiNhuan)
  const lnTruoc = laySoTruoc(rLoiNhuan)
  const cpNay = dtNay - lnNay
  const cpTruoc = dtTruoc !== undefined && lnTruoc !== undefined ? dtTruoc - lnTruoc : undefined

  const lechLn = lech(lnNay, lnTruoc, 1)
  const lechDt = lech(dtNay, dtTruoc, 1)
  const lechCp = lech(cpNay, cpTruoc, -1)
  const bienLoiNhuan = dtNay !== 0 ? `${dinhDangMotLe((lnNay / Math.abs(dtNay)) * 100)}%` : null

  return (
    <div className="m-kqkd">
      <section className="m-kqkd-the" aria-label="Tổng quan kết quả kinh doanh">
        <div className="m-kqkd-hero">
          <div className="m-kqkd-nhan">
            {rLoiNhuan ? layTen(rLoiNhuan) : 'Lợi nhuận trước thuế'}
          </div>
          <div className={`m-kqkd-so-chinh ${lnNay < 0 ? 'do' : 'xanh'}`}>
            {money(lnNay)} đ
          </div>
          <div className="m-kqkd-phu">
            <span className={`m-kqkd-lech ${lechLn.tone}`}>{lechLn.text}</span>
            {bienLoiNhuan && (
              <span className="m-kqkd-bien">· Biên lợi nhuận {bienLoiNhuan}</span>
            )}
          </div>
        </div>

        <div className="m-kqkd-hai-o">
          <div className="m-kqkd-o">
            <div className="m-kqkd-o-nhan">Tổng doanh thu</div>
            <div className="m-kqkd-o-so">{money(dtNay)}</div>
            <div className={`m-kqkd-lech ${lechDt.tone}`}>{lechDt.text}</div>
          </div>
          <div className="m-kqkd-o">
            <div className="m-kqkd-o-nhan">Tổng chi phí</div>
            <div className="m-kqkd-o-so">{money(cpNay)}</div>
            <div className={`m-kqkd-lech ${lechCp.tone}`}>{lechCp.text}</div>
          </div>
        </div>
      </section>

      <div className="m-kqkd-muc-dau">
        <span>Khoản mục</span>
        <span>Kỳ này · so kỳ trước</span>
      </div>

      {cacNhom.length === 0 ? (
        <div className="m-kqkd-trong">
          {q.trim() ? 'Không có chỉ tiêu khớp từ khoá.' : 'Chưa có dữ liệu trong kỳ.'}
        </div>
      ) : (
        <div className="m-kqkd-ds">
          {cacNhom.map(({ cha: r, con }, idx) => {
            const ten = layTen(r)
            const vNay = laySoNay(r)
            const vTruoc = laySoTruoc(r)
            const laDoanhThu = r === rDoanhThu || String(r.ma || '') === '01'
            const laLaiGop = /lãi gộp|lợi nhuận gộp/i.test(ten)
            const laLoiNhuan = r === rLoiNhuan || String(r.ma || '') === '60' || r._t === 1
            const laChaChiPhi = laChiPhi(r, ten)
            const delta = lech(vNay, vTruoc, laChaChiPhi ? -1 : 1)
            const coCon = con.length > 0
            const dangMo = coCon && (daMo.has(ten) || tuDongMo.has(ten))
            const drillCha = typeof r._drill === 'string' ? r._drill : undefined
            const laNvlDrill = !coCon && Boolean(drillCha && drillCha.includes('chi-phi-nvl'))

            const dongPhuTrai = laDoanhThu
              ? vTruoc !== undefined
                ? `Kỳ trước ${money(vTruoc)}`
                : 'Kỳ trước —'
              : dtNay !== 0
                ? `${dinhDangMotLe((vNay / Math.abs(dtNay)) * 100)}% doanh thu`
                : '—'

            const lopDong = [
              'm-kqkd-dong',
              laLaiGop ? 'm-kqkd-lai-gop' : '',
              laLoiNhuan ? 'm-kqkd-loi-nhuan' : '',
              dangMo ? 'mo' : '',
            ]
              .filter(Boolean)
              .join(' ')

            const lopSo = [
              'm-kqkd-dong-so',
              laLoiNhuan ? (vNay < 0 ? 'do' : 'xanh') : vNay < 0 ? 'do' : '',
            ]
              .filter(Boolean)
              .join(' ')

            const noiDungCha = (
              <>
                <div className="m-kqkd-dong-trai">
                  <div className="m-kqkd-dong-ten">{ten}</div>
                  <div className="m-kqkd-dong-phu">{dongPhuTrai}</div>
                </div>
                <div className="m-kqkd-dong-phai">
                  <div className={lopSo}>{money(vNay)}</div>
                  <div className={`m-kqkd-lech ${delta.tone}`}>{delta.text}</div>
                </div>
                {coCon && (
                  <span className="m-kqkd-mui" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </span>
                )}
              </>
            )

            const chieuCon: 1 | -1 = laChaChiPhi ? -1 : 1

            return (
              <Fragment key={`${ten}-${idx}`}>
                {coCon ? (
                  <button
                    type="button"
                    className={lopDong}
                    aria-expanded={dangMo}
                    onClick={() => batTat(ten)}
                  >
                    {noiDungCha}
                  </button>
                ) : laNvlDrill && drillCha ? (
                  <Link to={drillCha} className={lopDong}>
                    {noiDungCha}
                  </Link>
                ) : (
                  <div className={lopDong}>{noiDungCha}</div>
                )}

                {dangMo && con.map((c, cIdx) => {
                  const tenCon = layTen(c)
                  const cNay = laySoNay(c)
                  const cTruoc = laySoTruoc(c)
                  const cDelta = lech(cNay, cTruoc, chieuCon)
                  const cPhuTrai = dtNay !== 0
                    ? `${dinhDangMotLe((cNay / Math.abs(dtNay)) * 100)}% doanh thu`
                    : '—'
                  const cLopSo = ['m-kqkd-dong-so', cNay < 0 ? 'do' : ''].filter(Boolean).join(' ')
                  const cDrill = typeof c._drill === 'string' ? c._drill : undefined
                  const noiDungCon = (
                    <>
                      <div className="m-kqkd-dong-trai">
                        <div className="m-kqkd-dong-ten">{tenCon}</div>
                        <div className="m-kqkd-dong-phu">{cPhuTrai}</div>
                      </div>
                      <div className="m-kqkd-dong-phai">
                        <div className={cLopSo}>{money(cNay)}</div>
                        <div className={`m-kqkd-lech ${cDelta.tone}`}>{cDelta.text}</div>
                      </div>
                    </>
                  )
                  return cDrill ? (
                    <Link key={`${tenCon}-${cIdx}`} to={cDrill} className="m-kqkd-con">
                      {noiDungCon}
                    </Link>
                  ) : (
                    <div key={`${tenCon}-${cIdx}`} className="m-kqkd-con">
                      {noiDungCon}
                    </div>
                  )
                })}
              </Fragment>
            )
          })}
        </div>
      )}
    </div>
  )
}
