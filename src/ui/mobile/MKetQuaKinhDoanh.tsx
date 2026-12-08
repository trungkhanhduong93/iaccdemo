// Kết quả kinh doanh 10.2.3 trên điện thoại (T1029, QD131)
import { useMemo, type FC } from 'react'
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
  const { rDoanhThu, rLoiNhuan, cacDong } = useMemo(() => {
    const dongChinh = rows.filter(r => !r._con)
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
    const daLoc = tuKhoa
      ? dongChinh.filter(r => layTen(r).toLowerCase().includes(tuKhoa))
      : dongChinh
    return { rDoanhThu: dt, rLoiNhuan: ln, cacDong: daLoc }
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

      {cacDong.length === 0 ? (
        <div className="m-kqkd-trong">
          {q.trim() ? 'Không có chỉ tiêu khớp từ khoá.' : 'Chưa có dữ liệu trong kỳ.'}
        </div>
      ) : (
        <div className="m-kqkd-ds">
          {cacDong.map((r, idx) => {
            const ten = layTen(r)
            const vNay = laySoNay(r)
            const vTruoc = laySoTruoc(r)
            const laDoanhThu = r === rDoanhThu || String(r.ma || '') === '01'
            const laLaiGop = /lãi gộp|lợi nhuận gộp/i.test(ten)
            const laLoiNhuan = r === rLoiNhuan || String(r.ma || '') === '60' || r._t === 1
            const delta = lech(vNay, vTruoc, laChiPhi(r, ten) ? -1 : 1)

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
            ]
              .filter(Boolean)
              .join(' ')

            const lopSo = [
              'm-kqkd-dong-so',
              laLoiNhuan ? (vNay < 0 ? 'do' : 'xanh') : vNay < 0 ? 'do' : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <div key={`${ten}-${idx}`} className={lopDong}>
                <div className="m-kqkd-dong-trai">
                  <div className="m-kqkd-dong-ten">{ten}</div>
                  <div className="m-kqkd-dong-phu">{dongPhuTrai}</div>
                </div>
                <div className="m-kqkd-dong-phai">
                  <div className={lopSo}>{money(vNay)}</div>
                  <div className={`m-kqkd-lech ${delta.tone}`}>{delta.text}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
