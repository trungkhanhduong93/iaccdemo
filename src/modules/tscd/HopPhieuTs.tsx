// Hộp xem chi tiết phiếu TSCĐ và mở khung in biên bản / phiếu kế toán (G7).
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { mauCuaChungTu } from '../../app/mau-in'
import { useSession } from '../../app/session'
import { doanSuDung, type BienDong, type TaiSan } from '../../data/tai-san'
import type { Row, ScreenDef, VoucherCfg } from '../types'
import { HopInChungTu } from '../../ui/bao-cao/InChungTu'
import { Icon } from '../../ui/Icon'
import { money } from '../../ui/format'
import { dsBienDong, dsPhieuTs, dsTaiSan } from './kho-ts'
import { tkCuaThe } from './loai-ts'

interface InSnapshot {
  nguyenGia: number
  haoMon: number
  conLai: number
  chCu: string
  chMoi?: string
  giao?: string
  nhan?: string
  lyDo?: string
}

const TEN_NV: Record<string, string> = {
  tang: 'Ghi tăng',
  dg: 'Đánh giá lại',
  dc: 'Điều chuyển',
  ngung: 'Ngừng khấu hao',
  tl: 'Thanh lý',
}

const TIEN_TO: Record<string, string> = {
  tang: 'TS',
  dg: 'DGL',
  dc: 'DCTS',
  ngung: 'NKH',
  tl: 'TLTS',
}

const SC_TS: ScreenDef = {
  slug: '7-1-2',
  code: '7.1.2',
  kind: 'voucher',
}

const CFG_TS: VoucherCfg = {
  prefix: 'TS',
  doiTuong: 'none',
  dienGiai: [],
  tien: [0, 0],
  dong: 'ts',
}

export function HopPhieuTs({ so, onDong }: { so: string; onDong: () => void }) {
  const { s } = useSession()
  const [moIn, setMoIn] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !moIn) onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong, moIn])

  const du = useMemo(() => {
    const phieus = dsPhieuTs()
    const row = phieus.find(r => r.so === so || r.id === so)
    if (!row) return null

    const bd = row._bd as BienDong | undefined
    const loai = String(row.loai ?? (row._ts ? 'tang' : bd?.kieu ?? 'tang'))
    const ts: TaiSan | undefined = row._ts
      ? (row._ts as TaiSan)
      : bd
        ? dsTaiSan().find(x => x.ma === bd.ma)
        : undefined
    const inData = row._in as InSnapshot | undefined
    const maTs = ts?.ma ?? bd?.ma ?? ''
    const tangRow = phieus.find(r => r._ts?.ma === maTs)
    const soTang = String(tangRow?.so ?? (loai === 'tang' ? row.so : ''))
    const segs = ts ? doanSuDung(ts, dsBienDong(), soTang) : []
    const idx = segs.findIndex(x => x.so === row.so)
    const seg = idx >= 0 ? segs[idx] : undefined
    const segTruoc = idx > 0 ? segs[idx - 1] : undefined

    const o: [string, string][] = [
      ['Số phiếu', String(row.so ?? '')],
      ['Ngày', String(row.ngay ?? '')],
      ['Mã tài sản', maTs],
      ['Tên tài sản', ts?.ten ?? ''],
    ]

    let lyDo = ''
    let bang: { cot: string[]; dong: (string | number)[][] } | null = null

    if (loai === 'tang') {
      const ng = ts?.nguyenGia ?? Number(row.tong ?? 0)
      const hmd = ts?.haoMonDau ?? 0
      const st = ts?.soThang ?? 0
      const muc = st > 0 ? Math.round((ng - hmd) / st) : 0
      o.push(
        ['Cửa hàng', String(row.cn ?? '')],
        ['Hoá đơn mua', ts?.hoaDon || '—'],
        ['Nguyên giá', money(ng)],
        ['Hao mòn đầu', money(hmd)],
        ['Số tháng', String(st)],
        ['Mức tháng', money(muc)],
      )
      lyDo = ts?.dienGiai || String(row.dienGiai || 'Ghi tăng tài sản cố định')
    } else if (loai === 'dg') {
      const hm = inData?.haoMon ?? seg?.haoMonDau ?? 0
      o.push(
        ['Cửa hàng', inData?.chCu ?? String(row.cn ?? '')],
        ['Hao mòn luỹ kế', money(hm)],
      )
      lyDo = inData?.lyDo || String(row.dienGiai ?? '')
      if (seg && segTruoc) {
        const clTruoc = segTruoc.nguyenGia - seg.haoMonDau
        const dongDg: [string, number, number][] = [
          ['Nguyên giá', segTruoc.nguyenGia, seg.nguyenGia],
          ['Còn lại', clTruoc, seg.conLaiDau],
          ['Mức tháng', segTruoc.muc, seg.muc],
        ]
        bang = {
          cot: ['Chỉ tiêu', 'Trước', 'Sau', 'Chênh lệch'],
          dong: dongDg.map(([nhan, tr, sa]) => {
            const c = sa - tr
            return [nhan, money(tr), money(sa), `${c > 0 ? '+' : c < 0 ? '-' : ''}${money(Math.abs(c))}`]
          }),
        }
      }
    } else if (loai === 'dc') {
      o.push(
        ['Từ cửa hàng', inData?.chCu ?? String(row.cn ?? '')],
        ['Đến cửa hàng', inData?.chMoi ?? ''],
        ['Người giao', inData?.giao || '—'],
        ['Người nhận', inData?.nhan || '—'],
        ['Nguyên giá', money(inData?.nguyenGia ?? Number(row.tong ?? 0))],
        ['Hao mòn', money(inData?.haoMon ?? 0)],
        ['Còn lại', money(inData?.conLai ?? 0)],
        ['Số tháng còn lại', String(seg?.soThang ?? '')],
      )
      lyDo = inData?.lyDo || String(row.dienGiai ?? '')
    } else if (loai === 'tl') {
      const ng = inData?.nguyenGia ?? Number(row.tong ?? 0)
      const hm = inData?.haoMon ?? 0
      const cl = inData?.conLai ?? 0
      o.push(
        ['Cửa hàng', inData?.chCu ?? String(row.cn ?? '')],
        ['Nguyên giá', money(ng)],
        ['Hao mòn', money(hm)],
        ['Còn lại', money(cl)],
      )
      lyDo = inData?.lyDo || String(row.dienGiai ?? '')
      const tk = ts ? tkCuaThe(ts, s.cheDo) : { ng: '2111', hm: '2141', cp: '6422' }
      const dongStored = Array.isArray(row._dong) ? (row._dong as Record<string, unknown>[]) : null
      const dongBt = dongStored?.length
        ? dongStored.map(d => [
            String(d.dienGiai ?? d.ten ?? ''),
            String(d.tkNo ?? ''),
            String(d.tkCo ?? ''),
            money(Number(d.tien ?? 0)),
          ])
        : [
            ...(hm > 0 || cl === 0 ? [['Xoá sổ phần đã hao mòn', tk.hm, tk.ng, money(hm)]] : []),
            ...(cl > 0 ? [['Giá trị còn lại vào chi phí khác', '811', tk.ng, money(cl)]] : []),
          ]
      bang = {
        cot: ['Diễn giải', 'TK Nợ', 'TK Có', 'Số tiền'],
        dong: dongBt,
      }
    } else {
      o.push(
        ['Cửa hàng', inData?.chCu ?? String(row.cn ?? '')],
        ['Khấu hao lại từ ngày', bd?.kieu === 'ngung' && bd.ngayLai ? bd.ngayLai : 'Chưa định'],
        ['Còn lại', money(inData?.conLai ?? 0)],
        ['Số tháng còn lại', String(seg?.soThang ?? '')],
      )
      lyDo = inData?.lyDo || String(row.dienGiai ?? '')
    }

    const dsMau = mauCuaChungTu('7.1.2', loai, s.cheDo, s.goi)
    const tenMau = dsMau[0]?.ten ?? 'biên bản'
    const rowIn: Row = ts && !row._ts ? { ...row, _ts: ts } : row

    return { row, loai, o, lyDo, bang, tenMau, rowIn }
  }, [so, s.cheDo, s.goi])

  if (!du) {
    return createPortal(
      <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label="Không tìm thấy phiếu">
        <div className="ct-modal tscd-bd-modal" style={{ width: 420 }}>
          <div className="ct-modal-h">
            <h3>Xem phiếu</h3>
            <button type="button" className="icon-btn sm" title="Đóng (Esc)" aria-label="Đóng" onClick={onDong}>
              <Icon n="x" className="ic sm" />
            </button>
          </div>
          <div className="ct-modal-b">
            <p>Không tìm thấy phiếu {so}.</p>
          </div>
          <div className="ct-modal-f">
            <button type="button" className="xp-btn-outline" onClick={onDong}>Đóng</button>
          </div>
        </div>
      </div>,
      document.body,
    )
  }

  const tieuDe = `${TEN_NV[du.loai] ?? 'Phiếu'} ${du.row.so}`
  const nhanNutIn = `In ${du.tenMau.charAt(0).toLowerCase()}${du.tenMau.slice(1)}`

  return createPortal(
    <>
      {!moIn && (
      <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label={tieuDe} style={{ paddingTop: '4vh' }}>
        <div className="ct-modal tscd-bd-modal" style={{ width: 'min(760px, calc(100vw - 32px))', maxHeight: '92vh' }}>
          <div className="ct-modal-h">
            <h3>{tieuDe}</h3>
            <button type="button" className="icon-btn sm" title="Đóng (Esc)" aria-label="Đóng" onClick={onDong}>
              <Icon n="x" className="ic sm" />
            </button>
          </div>

          <div className="ct-modal-b">
            <dl className="phieu-luoi">
              {du.o.map(([k, v], i) => (
                <div key={i}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div className="c2">
                <dt>Lý do</dt>
                <dd>{du.lyDo}</dd>
              </div>
            </dl>

            {du.bang && (
              <div className="tbl-wrap" style={{ borderRadius: 10 }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      {du.bang.cot.map((c, i) => (
                        <th key={i} className={i === du.bang!.cot.length - 1 || (du.loai === 'dg' && i > 0) ? 'num' : undefined}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {du.bang.dong.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td
                            key={ci}
                            className={ci === r.length - 1 || (du.loai === 'dg' && ci > 0) ? 'num' : undefined}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="ct-modal-f">
            <button type="button" className="xp-btn-outline" onClick={onDong}>Đóng</button>
            <button type="button" className="xp-btn-in" onClick={() => setMoIn(true)}>
              <Icon n="printer" className="ic sm" /> {nhanNutIn}
            </button>
          </div>
        </div>
      </div>
      )}

      {moIn && (
        <HopInChungTu
          ds={[{
            sc: SC_TS,
            cfg: CFG_TS,
            row: du.rowIn,
            loai: { k: du.loai, ten: TEN_NV[du.loai] ?? du.loai, prefix: TIEN_TO[du.loai] ?? 'TS', noCo: [] },
          }]}
          onDong={() => setMoIn(false)}
        />
      )}
    </>,
    document.body,
  )
}
