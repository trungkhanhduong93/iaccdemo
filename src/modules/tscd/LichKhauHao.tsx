// Bảng lịch khấu hao từng tháng của Thẻ tài sản cố định, gom theo năm và kéo giãn cột (G5).
import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CUA_HANG } from '../../data/mock'
import type { DongLich, KyTs } from '../../data/tai-san'
import { ThKeo, useDoRongCot } from '../../ui/Table'
import { money } from '../../ui/format'
import { lanTinh } from './kho-ts'
import { ketQuaThang } from './sinh-kh'

export interface LichDongHien extends DongLich {
  daTinh: boolean
  soCt: string
  idCt: string
  coLink: boolean
}

interface NhomNam {
  nam: number
  tongKh: number
  cuoiKy: number
  dong: LichDongHien[]
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
const tenNganCh = (ch: string) => CUA_HANG.find(c => c.id === ch)?.ngan ?? ch

/** Kiểm tra tháng k có nằm từ 08/2026 trở đi (có chứng từ ở Chứng từ khác) */
const coChungTuKhac = (k: KyTs) => k.nam > 2026 || (k.nam === 2026 && k.thang >= 8)

export function LichKhauHao({ ma, dongLich, tkNo, tkCo, ban }: {
  ma: string
  dongLich: DongLich[]
  tkNo: string
  tkCo: string
  ban: number
}) {
  const doRong = useDoRongCot('tscd-the-lich')
  const [moNam, setMoNam] = useState<Record<number, boolean>>({})

  const { nhom, daTinhThang, tongThang } = useMemo(() => {
    const kqCache = new Map<string, ReturnType<typeof ketQuaThang>>()
    const thangThay = new Map<string, boolean>()
    const theoNam = new Map<number, NhomNam>()

    for (const d of dongLich) {
      const kKey = `${d.k.nam}-${pad2(d.k.thang)}`
      const lt = ma ? lanTinh(d.k, d.ch) : undefined
      const daTinh = Boolean(lt && ma && lt.the.includes(ma))

      if (!thangThay.has(kKey)) thangThay.set(kKey, daTinh)
      else if (daTinh) thangThay.set(kKey, true)

      let soCt = ''
      let idCt = ''
      let coLink = false
      if (daTinh) {
        let kq = kqCache.get(kKey)
        if (!kq) {
          kq = ketQuaThang(d.k)
          kqCache.set(kKey, kq)
        }
        const cuaCh = kq.tinh.find(x => x.ch === d.ch)
        if (cuaCh) {
          soCt = cuaCh.so
          idCt = cuaCh.id
          coLink = coChungTuKhac(d.k)
        }
      }

      const item: LichDongHien = { ...d, daTinh, soCt, idCt, coLink }
      let grp = theoNam.get(d.k.nam)
      if (!grp) {
        grp = { nam: d.k.nam, tongKh: 0, cuoiKy: d.cuoiKy, dong: [] }
        theoNam.set(d.k.nam, grp)
      }
      grp.tongKh += d.tien
      grp.cuoiKy = d.cuoiKy
      grp.dong.push(item)
    }

    let demDaTinh = 0
    for (const v of thangThay.values()) if (v) demDaTinh++
    return {
      nhom: [...theoNam.values()],
      daTinhThang: demDaTinh,
      tongThang: thangThay.size,
    }
  }, [dongLich, ma, ban])

  const coKeo = Object.keys(doRong.gt).length > 0

  return (
    <div id="lich-kh" className="lich-kh">
      <div className="ct-than-card-h lich-kh-h">
        <h2>Lịch khấu hao từng tháng <small className="lich-pp">Phương pháp đường thẳng</small></h2>
        <span className="lich-kh-meta">Đã tính {daTinhThang}/{tongThang} tháng</span>
      </div>
      <div className="lich-kh-wrap">
        <table className="tbl tscd-tbl lich-kh-tbl" style={coKeo ? { width: 'max-content', minWidth: '100%' } : undefined}>
          <thead>
            <tr>
              <ThKeo k="thang" w="8%" doRong={doRong}>Tháng</ThKeo>
              <ThKeo k="ch" w="13%" doRong={doRong}>Cửa hàng</ThKeo>
              <ThKeo k="dau" w="12%" doRong={doRong} className="num">Còn lại đầu tháng</ThKeo>
              <ThKeo k="kh" w="12%" doRong={doRong} className="num">Khấu hao</ThKeo>
              <ThKeo k="lk" w="12%" doRong={doRong} className="num">Hao mòn luỹ kế</ThKeo>
              <ThKeo k="cuoi" w="12%" doRong={doRong} className="num">Còn lại cuối tháng</ThKeo>
              <ThKeo k="no" w="6%" doRong={doRong} className="c">TK Nợ</ThKeo>
              <ThKeo k="co" w="6%" doRong={doRong} className="c">TK Có</ThKeo>
              <ThKeo k="ct" w="11%" doRong={doRong}>Số chứng từ</ThKeo>
              <ThKeo k="tt" w="8%" doRong={doRong} className="c">Trạng thái</ThKeo>
            </tr>
          </thead>
          <tbody>
            {nhom.length === 0 ? (
              <tr className="lich-empty">
                <td colSpan={10} className="c dim">Nhập nguyên giá và số tháng để xem lịch khấu hao.</td>
              </tr>
            ) : (
              nhom.map(grp => {
                const mo = moNam[grp.nam] ?? (grp.nam === 2026)
                return (
                  <Fragment key={grp.nam}>
                    <tr
                      className="ds-grp-row"
                      aria-expanded={mo}
                      onClick={() => setMoNam(x => ({ ...x, [grp.nam]: !mo }))}
                    >
                      <td colSpan={2}>
                        <span className="lich-grp-btn">
                          <span className="lich-grp-arrow">{mo ? '▾' : '▸'}</span>
                          Năm {grp.nam}
                        </span>
                      </td>
                      <td />
                      <td className="num">{money(grp.tongKh)}</td>
                      <td />
                      <td className="num">{money(grp.cuoiKy)}</td>
                      <td colSpan={4} />
                    </tr>
                    {mo && grp.dong.map((r, idx) => (
                      <tr key={`${grp.nam}-${r.k.thang}-${r.ch}-${idx}`} className={r.daTinh ? undefined : 'lich-du-kien'}>
                        <td>{fmtKy(r.k)}</td>
                        <td>{tenNganCh(r.ch)}</td>
                        <td className="num">{money(r.dauKy)}</td>
                        <td className="num">{money(r.tien)}</td>
                        <td className="num">{money(r.luyKe)}</td>
                        <td className="num">{money(r.cuoiKy)}</td>
                        <td className="code c">{tkNo}</td>
                        <td className="code c">{tkCo}</td>
                        <td className="code">
                          {r.soCt && r.coLink && r.idCt ? (
                            <Link className="so-phieu" to={`/app/tong-hop/chung-tu-khac/${r.idCt}`}>
                              {r.soCt}
                            </Link>
                          ) : (
                            r.soCt
                          )}
                        </td>
                        <td className="c">
                          {r.daTinh
                            ? <span className="chip ok">Đã tính</span>
                            : <span className="chip">Dự kiến</span>}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
