// Biểu đồ SVG tự vẽ, không thư viện
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { short, locSo, money, moneyD } from './format'

/** Cột đứng, có thể chồng 2 lớp (vd doanh thu và giá vốn) */
export function Bars({ data, h = 220, colors = ['#1b6fe0', '#f28020'], hi }: {
  data: { l: string; v: number; v2?: number }[]; h?: number; colors?: string[]; hi?: number
}) {
  const W = 760, pl = 46, pb = 24, pt = 10
  const max = Math.max(...data.map(d => d.v)) * 1.12 || 1
  const bw = (W - pl) / data.length
  const y = (v: number) => pt + (h - pt - pb) * (1 - v / max)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => t * max)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={pl} x2={W} y1={y(t)} y2={y(t)} stroke="#edf1f6" />
          <text x={pl - 8} y={y(t) + 4} textAnchor="end">{short(t).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const x = pl + i * bw + bw * 0.18, w = bw * 0.64
        return (
          <g key={i}>
            <rect x={x} y={y(d.v)} width={w} height={h - pb - y(d.v)} rx={3} fill={colors[0]} opacity={hi === undefined || hi === i ? 1 : 0.55}>
              <title>{d.l}: {d.v.toLocaleString(locSo())} đ</title>
            </rect>
            {d.v2 !== undefined && <rect x={x + w * 0.22} y={y(d.v2)} width={w * 0.56} height={h - pb - y(d.v2)} rx={2} fill={colors[1]} opacity={0.9} />}
            {(data.length <= 16 || i % 3 === 0) && <text x={x + w / 2} y={h - 7} textAnchor="middle">{d.l}</text>}
          </g>
        )
      })}
    </svg>
  )
}

export function Donut({ parts, size = 150 }: { parts: { l: string; v: number; c: string }[]; size?: number }) {
  const tot = parts.reduce((a, p) => a + p.v, 0) || 1
  const r = size / 2 - 12, C = 2 * Math.PI * r
  let off = 0
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#edf1f6" strokeWidth={18} />
      {parts.map((p, i) => {
        const len = (p.v / tot) * C
        const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.c} strokeWidth={18}
          strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform={`rotate(-90 ${size / 2} ${size / 2})`}><title>{p.l}</title></circle>
        off += len
        return el
      })}
    </svg>
  )
}

export function Spark({ values, w = 120, h = 34, color = '#1b6fe0' }: { values: number[]; w?: number; h?: number; color?: string }) {
  const max = Math.max(...values), min = Math.min(...values)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - 3 - ((v - min) / (max - min || 1)) * (h - 6)}`).join(' ')
  return <svg className="spark" width={w} height={h}><polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" /></svg>
}

export function HBars({ data, color = '#1b6fe0', fmt = short }: { data: { l: string; v: number }[]; color?: string; fmt?: (n: number) => string }) {
  const max = Math.max(...data.map(d => d.v)) || 1
  return (
    <div>
      {data.map((d, i) => (
        <div className="hbar" key={i}>
          <span>{d.l}</span>
          <div className="bar"><i style={{ width: `${(d.v / max) * 100}%`, background: color }} /></div>
          <b className="num" style={{ color: 'var(--ink)' }}>{fmt(d.v)}</b>
        </div>
      ))}
    </div>
  )
}

/** Thác nước lợi nhuận: Doanh thu thuần → giá vốn → chi phí bán hàng → chi phí quản lý → tài chính, khác → Lợi nhuận trước thuế */
export function WaterfallChart({ data, h = 240, compact = false }: {
  data: { l: string; v: number; isTotal?: boolean; c?: string }[]
  h?: number
  compact?: boolean
}) {
  const W = 680, pl = 54, pb = 32, pt = 18, pr = 16
  let run = 0
  const steps = data.map(d => {
    if (d.isTotal) {
      const top = Math.max(0, d.v)
      const bot = Math.min(0, d.v)
      run = d.v
      return { ...d, start: bot, end: top, val: d.v, isTotal: true }
    } else {
      const start = run
      const end = run + d.v
      run = end
      return { ...d, start: Math.min(start, end), end: Math.max(start, end), val: d.v, isTotal: false }
    }
  })

  const allVals = [0, ...steps.flatMap(s => [s.start, s.end])]
  const max = Math.max(...allVals) * 1.08 || 1
  const min = Math.min(0, ...allVals)
  const range = max - min || 1
  const bw = (W - pl - pr) / (data.length || 1)
  const y = (v: number) => pt + (h - pt - pb) * (1 - (v - min) / range)
  const ticks = [min, min + range * 0.33, min + range * 0.66, max]

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#edf1f6" />
          <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
            {short(t).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
          </text>
        </g>
      ))}
      <line x1={pl} x2={W - pr} y1={y(0)} y2={y(0)} stroke="#cbd5e1" strokeWidth={1} />
      {steps.map((s, i) => {
        const x = pl + i * bw + bw * 0.14
        const w = bw * 0.72
        const yTop = y(s.end)
        const yBot = y(s.start)
        const barH = Math.max(2, yBot - yTop)
        const fill = s.c ?? (s.isTotal ? '#0560a6' : s.val >= 0 ? '#138a52' : '#c2362b')
        const next = steps[i + 1]
        const connY = y(s.isTotal ? s.val : (s.val >= 0 ? s.end : s.start))

        return (
          <g key={i}>
            <rect x={x} y={yTop} width={w} height={barH} rx={3} fill={fill}>
              <title>{s.l}: {s.val >= 0 && !s.isTotal ? '+' : ''}{s.val.toLocaleString(locSo())} đ</title>
            </rect>
            <text x={x + w / 2} y={yTop - 5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ink)">
              {short(Math.abs(s.val)).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
            </text>
            <text x={x + w / 2} y={h - 10} textAnchor="middle" fontSize={compact ? 10 : 11} fill="var(--muted)">
              {compact
                ? (s.l === 'Doanh thu thuần' ? 'Doanh thu'
                  : s.l === 'Giá vốn hàng bán' ? 'Giá vốn'
                  : s.l === 'Chi phí bán hàng' ? 'Bán hàng'
                  : s.l === 'Chi phí quản lý' ? 'Quản lý'
                  : s.l === 'Tài chính, khác' ? 'TC, khác'
                  : s.l === 'Lợi nhuận trước thuế' ? 'LN trước thuế'
                  : s.l)
                : s.l}
            </text>
            {next && !next.isTotal && (
              <line
                x1={x + w}
                x2={pl + (i + 1) * bw + bw * 0.14}
                y1={connY}
                y2={connY}
                stroke="#94a3b8"
                strokeWidth={1}
                strokeDasharray="2 2"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Xu hướng theo tháng: cột doanh thu, đường lợi nhuận trước thuế, đường biên lãi % */
export function TrendChart({ data, h = 240 }: {
  data: { l: string; dt: number; ln: number; bien: number }[]
  h?: number
}) {
  const W = 680, pl = 54, pr = 44, pb = 32, pt = 22
  const maxDt = Math.max(...data.map(d => d.dt)) * 1.15 || 1
  const maxPct = 35
  const bw = (W - pl - pr) / (data.length || 1)

  const yLeft = (v: number) => pt + (h - pt - pb) * (1 - v / maxDt)
  const yRight = (p: number) => pt + (h - pt - pb) * (1 - p / maxPct)

  const ticksLeft = [0, 0.33, 0.66, 1].map(f => f * maxDt)
  const ticksRight = [0, 10, 20, 30]

  const ptsLn = data.map((d, i) => {
    const cx = pl + i * bw + bw * 0.5
    const cy = yLeft(d.ln)
    return `${cx},${cy}`
  }).join(' ')

  const ptsBien = data.map((d, i) => {
    const cx = pl + i * bw + bw * 0.5
    const cy = yRight(Math.max(0, d.bien))
    return `${cx},${cy}`
  }).join(' ')

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img">
      {ticksLeft.map((t, i) => (
        <g key={i}>
          <line x1={pl} x2={W - pr} y1={yLeft(t)} y2={yLeft(t)} stroke="#edf1f6" />
          <text x={pl - 8} y={yLeft(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
            {short(t).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
          </text>
        </g>
      ))}
      {ticksRight.map((p, i) => (
        <text key={i} x={W - pr + 8} y={yRight(p) + 4} textAnchor="start" fontSize={10.5} fill="#f28020">
          {p}%
        </text>
      ))}
      {data.map((d, i) => {
        const x = pl + i * bw + bw * 0.22
        const w = bw * 0.56
        const yb = yLeft(d.dt)
        const isT10 = d.l.includes('T10')
        return (
          <g key={i}>
            <rect
              x={x}
              y={yb}
              width={w}
              height={h - pb - yb}
              rx={3}
              fill="#0560a6"
              opacity={isT10 ? 0.45 : 0.88}
              stroke={isT10 ? '#0560a6' : 'none'}
              strokeWidth={isT10 ? 1.5 : 0}
              strokeDasharray={isT10 ? '3 2' : undefined}
            >
              <title>{d.l}: Doanh thu {d.dt.toLocaleString(locSo())} đ{isT10 ? ' — Tháng 10 mới có dữ liệu đến 07/10' : ''}</title>
            </rect>
            <text x={x + w / 2} y={yb - 5} textAnchor="middle" fontSize={10.5} fill="#0560a6" fontWeight={600}>
              {short(d.dt).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
            </text>
            <text x={x + w / 2} y={h - 10} textAnchor="middle" fontSize={11} fill="var(--muted)">
              {d.l}
            </text>
          </g>
        )
      })}
      <polyline points={ptsLn} fill="none" stroke="#138a52" strokeWidth={2.4} strokeLinejoin="round" />
      {data.map((d, i) => {
        const cx = pl + i * bw + bw * 0.5
        const cy = yLeft(d.ln)
        const isT10 = d.l.includes('T10')
        return (
          <circle key={i} cx={cx} cy={cy} r={4} fill="#138a52" stroke="#fff" strokeWidth={1.5}>
            <title>{d.l}: LNTT {d.ln.toLocaleString(locSo())} đ{isT10 ? ' — Tháng 10 mới có dữ liệu đến 07/10' : ''}</title>
          </circle>
        )
      })}
      <polyline points={ptsBien} fill="none" stroke="#f28020" strokeWidth={2} strokeDasharray="4 3" strokeLinejoin="round" />
      {data.map((d, i) => {
        const cx = pl + i * bw + bw * 0.5
        const cy = yRight(Math.max(0, d.bien))
        const isT10 = d.l.includes('T10')
        return (
          <circle key={i} cx={cx} cy={cy} r={3.5} fill="#f28020" stroke="#fff" strokeWidth={1.5}>
            <title>{d.l}: Biên lãi {d.bien.toLocaleString(locSo(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%{isT10 ? ' — Tháng 10 mới có dữ liệu đến 07/10' : ''}</title>
          </circle>
        )
      })}
    </svg>
  )
}

/** Dòng tiền kỳ: tiền đầu kỳ, thu, chi, tiền cuối kỳ */
export function CashFlowChart({
  dau, thu, chi, cuoi, h = 230
}: {
  dau: number; thu: number; chi: number; cuoi: number; h?: number
}) {
  const W = 620, pl = 54, pr = 20, pb = 32, pt = 20
  const max = Math.max(dau, dau + thu, cuoi) * 1.12 || 1
  const bw = (W - pl - pr) / 4
  const y = (v: number) => pt + (h - pt - pb) * (1 - v / max)
  const ticks = [0, 0.33 * max, 0.66 * max, max]

  const bars = [
    { l: 'Đầu kỳ', val: dau, start: 0, end: dau, c: '#0b2c6b' },
    { l: 'Tổng thu', val: thu, start: dau, end: dau + thu, c: '#138a52' },
    { l: 'Tổng chi', val: -chi, start: dau + thu - chi, end: dau + thu, c: '#c2362b' },
    { l: 'Cuối kỳ', val: cuoi, start: 0, end: cuoi, c: '#0560a6' },
  ]

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#edf1f6" />
          <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
            {short(t).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
          </text>
        </g>
      ))}
      {bars.map((b, i) => {
        const x = pl + i * bw + bw * 0.16
        const w = bw * 0.68
        const yTop = y(b.end)
        const yBot = y(b.start)
        const barH = Math.max(2, yBot - yTop)
        return (
          <g key={i}>
            <rect x={x} y={yTop} width={w} height={barH} rx={3} fill={b.c}>
              <title>{b.l}: {b.val >= 0 ? '+' : ''}{b.val.toLocaleString(locSo())} đ</title>
            </rect>
            <text x={x + w / 2} y={yTop - 5} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink)">
              {short(Math.abs(b.val)).replace(' tr', 'tr').replace(' tỷ', 'tỷ')}
            </text>
            <text x={x + w / 2} y={h - 10} textAnchor="middle" fontSize={11} fill="var(--muted)">
              {b.l}
            </text>
            {i === 0 && (
              <line x1={x + w} x2={pl + bw + bw * 0.16} y1={y(dau)} y2={y(dau)} stroke="#94a3b8" strokeDasharray="2 2" />
            )}
            {i === 1 && (
              <line x1={x + w} x2={pl + 2 * bw + bw * 0.16} y1={y(dau + thu)} y2={y(dau + thu)} stroke="#94a3b8" strokeDasharray="2 2" />
            )}
            {i === 2 && (
              <line x1={x + w} x2={pl + 3 * bw + bw * 0.16} y1={y(cuoi)} y2={y(cuoi)} stroke="#94a3b8" strokeDasharray="2 2" />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** So sánh cửa hàng: Doanh thu và Biên lãi gộp */
export function BranchBarChart({
  data
}: {
  data: { id: string; ten: string; dt: number; gv: number; lnGop: number; bienGop: number }[]
}) {
  const maxDt = Math.max(...data.map(d => d.dt)) || 1
  return (
    <div className="branch-bars">
      {data.map(d => (
        <div key={d.id} className="branch-bar-item" style={{ marginBottom: 12 }}>
          <div className="row" style={{ marginBottom: 4, fontSize: 13 }}>
            <b style={{ color: 'var(--ink)' }}>{d.ten}</b>
            <span className="grow" />
            <span className="chip" style={{ background: 'var(--green-t)', color: 'var(--green)', fontWeight: 600, fontSize: 11.5 }}>
              Biên gộp {(d.bienGop * 100).toLocaleString(locSo(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
            </span>
            <b className="num" style={{ color: 'var(--ink)', marginLeft: 8 }}>
              {short(d.dt)}
            </b>
          </div>
          <div className="bar" style={{ height: 10, borderRadius: 5, background: 'var(--line-2)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${(d.dt / maxDt) * 100}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #0560a6, #1b6fe0)',
                borderRadius: 5,
              }}
            />
          </div>
          <div className="row muted" style={{ fontSize: 11.5, marginTop: 3 }}>
            <span>Lãi gộp: {short(d.lnGop)}</span>
            <span className="grow" />
            <span>Giá vốn: {short(d.gv)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Cơ cấu chi phí hoạt động: thanh ngang 100% kèm danh sách tỷ lệ */
export function CostStructureChart({
  parts,
  compact = false,
}: {
  parts: { l: string; v: number; c: string }[]
  compact?: boolean
}) {
  const total = parts.reduce((s, p) => s + p.v, 0) || 1
  return (
    <div>
      <div style={{ display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden', background: '#edf1f6', marginBottom: 14 }}>
        {parts.map((p, i) => {
          const w = (p.v / total) * 100
          if (w < 0.5) return null
          return (
            <div
              key={i}
              style={{ width: `${w}%`, background: p.c, transition: 'width 0.3s' }}
              title={`${p.l}: ${p.v.toLocaleString(locSo())} đ (${w.toFixed(1)}%)`}
            />
          )
        })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', gap: '8px 14px', fontSize: 12.5 }}>
        {parts.map((p, i) => {
          const w = (p.v / total) * 100
          return (
            <div key={i} className="row" style={{ gap: 6 }}>
              <i style={{ width: 10, height: 10, borderRadius: 3, background: p.c, flex: 'none' }} />
              <span className="muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.l}</span>
              <span className="grow" />
              <b style={{ color: 'var(--ink)' }}>{w.toFixed(0)}%</b>
              <span className="num muted" style={{ fontSize: 11.5 }}>({short(p.v)})</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}


type DongLaiLo = { l: string; dt: number; cp: number; v: number; v2?: number; ghiChu?: string; do?: boolean }

/** Trục biểu đồ lãi lỗ, dòng tiền: bước "số đẹp" (1, 2, 2,5, 5 nhân 10 mũ n) cho khoảng 5 vạch, trục lên tới bội số đầu tiên vượt số lớn nhất,
 *  không cộng thêm phần đệm để trục khỏi nhảy thêm một bước (T331). Phần dưới 0 chỉ vừa đủ cho tháng âm */
export function trucLaiLo(data: DongLaiLo[], coV2 = false) {
  const v2 = (d: DongLaiLo) => (coV2 ? d.v2 ?? 0 : 0)
  const lon = Math.max(0, ...data.flatMap(d => [d.dt, d.cp, d.v, v2(d)])), nho = Math.min(0, ...data.flatMap(d => [d.v, v2(d)]))
  const tho = (lon - nho) / 5 || 1, mu = 10 ** Math.floor(Math.log10(tho))
  const buoc = [1, 2, 2.5, 5, 10].map(x => x * mu).find(x => x >= tho) ?? 10 * mu
  const max = Math.max(buoc, Math.ceil(lon / buoc) * buoc), min = nho < 0 ? nho - (max - nho) * 0.06 : 0
  return { buoc, max, min, duoi0: -min / (max - min || 1) }
}

/** Lãi lỗ theo tháng: cột doanh thu (xanh dương), cột chi phí (cam), đường lãi lỗ có điểm xanh khi lãi, đỏ khi lỗ.
 *  Không ghi số trên biểu đồ cho gọn; rê chuột vào tháng hiện doanh thu, chi phí, lãi lỗ. Tháng chưa hết (do) cột viền nét đứt (T255) */
export function LaiLoChart({ data, h = 260, rong = 640, ten = ['Doanh thu', 'Chi phí'], mau = ['var(--bd-dt, #0560a6)', 'var(--bd-cp, #f28020)'], duong, duong2, duoi0 = 0 }: {
  data: DongLaiLo[]
  h?: number
  /** Bề rộng khung vẽ; truyền đúng bề rộng thật (px) để chữ trục không bị co giãn (T303) */
  rong?: number
  /** T303: dùng lại cho biểu đồ dòng tiền 13 tháng: tên, màu hai cột; tên đường cố định (vd Dòng tiền thuần) thay cho Lãi, Lỗ, có màu thì đường, điểm một màu */
  ten?: [string, string]
  mau?: [string, string]
  duong?: { ten: string; mau?: string }
  /** Đường thứ hai lấy số ở v2 (vd Dòng tiền thuần = thu − chi), có thể âm (T303) */
  duong2?: { ten: string; mau: string }
  /** Phần chiều cao tối thiểu dành cho dưới 0 (0 đến 1); hai biểu đồ đặt cạnh nhau truyền cùng số để đường 0 thẳng hàng (T331) */
  duoi0?: number
}) {
  const W = rong, pl = 44, pr = 6, pb = 24, pt = 10
  const v2 = (d: DongLaiLo) => (duong2 ? d.v2 ?? 0 : 0)
  const truc = trucLaiLo(data, !!duong2), { buoc, max } = truc
  const min = duoi0 > truc.duoi0 && duoi0 < 1 ? -max * duoi0 / (1 - duoi0) : truc.min
  const span = max - min || 1
  const y = (v: number) => pt + (h - pt - pb) * ((max - v) / span)
  const bw = (W - pl - pr) / (data.length || 1)
  const cx = (i: number) => pl + i * bw + bw / 2
  const gon = (v: number) => short(v).replace(' tr', 'tr').replace(' tỷ', 'tỷ').replace(' k', 'k')
  const ticks = Array.from({ length: Math.round(max / buoc) + 1 }, (_, i) => buoc * i).concat(min <= -buoc ? Array.from({ length: Math.floor(-min / buoc) }, (_, i) => -buoc * (i + 1)) : [])
  const tien = (v: number) => `${v.toLocaleString(locSo())} đ`
  // Tooltip tự vẽ thay <title> của trình duyệt (T306): rê, focus hoặc chạm vào tháng thì hiện, chạm ra ngoài thì ẩn
  const [chon, setChon] = useState<number | null>(null)
  const khung = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (chon === null) return
    const ngoai = (e: PointerEvent) => { if (!khung.current?.contains(e.target as Node)) setChon(null) }
    document.addEventListener('pointerdown', ngoai)
    return () => document.removeEventListener('pointerdown', ngoai)
  }, [chon])
  const tenThang = (l: string) => { const m = /^T(\d{1,2})\/(\d{2})$/.exec(l); return m ? `Tháng ${m[1]}/20${m[2]}` : l }
  // T331: nhãn trục chỉ ghi năm ở tháng đầu, tháng cuối và tháng 1 (đổi năm), còn lại chỉ ghi tháng; vạch đứt mờ tách hai năm
  const thangSo = (l: string) => /^T(\d{1,2})\/\d{2}$/.exec(l)?.[1]
  const nhanTruc = (l: string, i: number) => { const m = thangSo(l); return !m || i === 0 || i === data.length - 1 || m === '1' ? l : `T${m}` }
  const dc = chon === null ? null : data[chon]
  const tip = dc && (() => {
    const kq = dc.v, lai = kq >= 0
    const phu = duong
      ? (lai ? 'Thu nhiều hơn chi' : 'Chi nhiều hơn thu')
      : dc.dt ? <>Biên lãi <b className={lai ? 'll-tip-xanh' : 'll-tip-do'}>{(kq / dc.dt * 100).toLocaleString(locSo(), { maximumFractionDigits: 1 })}%</b></> : null
    // Đặt bên phải cột nếu đủ chỗ, không thì bên trái cột, cả hai không vừa (điện thoại) thì canh giữa cho khỏi tràn
    const kw = khung.current?.clientWidth ?? W, tw = 290
    const trai = ((pl + chon! * bw) / W) * kw, phai = ((pl + (chon! + 1) * bw) / W) * kw
    const viTri = phai + 8 + tw <= kw ? { left: phai + 8 }
      : trai - 8 - tw >= 0 ? { left: trai - 8 - tw }
      : { left: '50%', transform: 'translateX(-50%)' }
    return (
      <div className="ll-tip" style={{ ...viTri, top: `calc(${(pt / h) * 100}% + 6px)` }} role="status">
        <div className="ll-tip-dau"><b>{tenThang(dc.l)}</b>{phu && <span>{phu}</span>}</div>
        <div className="ll-tip-dong"><i className="ll-tip-mk" style={{ background: mau[0] }} /><span>{ten[0]}</span><b>{tien(dc.dt)}</b></div>
        <div className="ll-tip-dong"><i className="ll-tip-mk" style={{ background: mau[1] }} /><span>{ten[1]}</span><b>{tien(dc.cp)}</b></div>
        <div className="ll-tip-ke" />
        <div className={`ll-tip-dong kq ${lai ? 'll-tip-xanh' : 'll-tip-do'}`}>
          <i className="ll-tip-mk tron" style={{ background: duong?.mau ?? (lai ? 'var(--green)' : 'var(--red)') }} />
          <span>{duong ? duong.ten : lai ? 'Lãi' : 'Lỗ'}</span><b>{tien(Math.abs(kq))}</b>
        </div>
        {duong2 && <div className="ll-tip-dong"><i className="ll-tip-mk net" style={{ borderColor: duong2.mau }} /><span>{duong2.ten} cuối tháng</span><b>{tien(v2(dc))}</b></div>}
        {dc.ghiChu && <div className="ll-tip-ghi">{dc.ghiChu}</div>}
      </div>
    )
  })()
  return (
    <div className="ll-khung" ref={khung} onMouseLeave={() => setChon(null)}>
    <svg className="chart lai-lo-chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img" aria-label={`Biểu đồ ${ten[0].toLowerCase()}, ${ten[1].toLowerCase()}, ${duong ? duong.ten.toLowerCase() : 'lãi lỗ'} theo tháng`}>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="var(--line-2)" />
          <text x={pl - 6} y={y(t) + 4} textAnchor="end">{gon(t)}</text>
        </g>
      ))}
      <line x1={pl} x2={W - pr} y1={y(0)} y2={y(0)} stroke="var(--line)" />
      {data.map((d, i) => {
        const w = bw * 0.28, x = cx(i) - w - 1
        const cot = (x0: number, v: number, mau: string) => (
          <rect x={x0} y={y(v)} width={w} height={Math.max(1, y(0) - y(v))} rx={2} fill={mau} opacity={d.do ? 0.3 : 0.92}
            stroke={d.do ? mau : 'none'} strokeDasharray={d.do ? '3 2' : undefined} />
        )
        return (
          <g key={i} className={`lai-lo-thang${chon === i ? ' on' : ''}`} tabIndex={0} aria-label={tenThang(d.l)}
            onMouseEnter={() => setChon(i)} onFocus={() => setChon(i)} onClick={() => setChon(i)}>
            <rect x={pl + i * bw} y={pt} width={bw} height={h - pt - pb} rx={4} fill="transparent" />
            {cot(x, d.dt, mau[0])}
            {cot(x + w + 2, d.cp, mau[1])}
            {i > 0 && thangSo(d.l) === '1' && <line className="lai-lo-nam" x1={pl + i * bw} x2={pl + i * bw} y1={pt} y2={h - pb} />}
            <text x={cx(i)} y={h - 7} textAnchor="middle" className={i === data.length - 1 ? 'lai-lo-nay' : undefined}>{nhanTruc(d.l, i)}</text>
          </g>
        )
      })}
      {/* T331: đường màu theo tông biểu đồ, không chấm tròn ở từng tháng; chỉ tháng đang rê chuột mới có chấm để dóng số */}
      <polyline points={data.map((d, i) => `${cx(i)},${y(d.v)}`).join(' ')} fill="none" stroke={duong?.mau ?? 'var(--bd-ln, #1f9d6b)'} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" pointerEvents="none" />
      {duong2 && <polyline points={data.map((d, i) => `${cx(i)},${y(v2(d))}`).join(' ')} fill="none" stroke={duong2.mau} strokeWidth={2} strokeDasharray="5 3" strokeLinejoin="round" pointerEvents="none" />}
      {chon !== null && data[chon] && <>
        <circle cx={cx(chon)} cy={y(data[chon].v)} r={4} fill={duong?.mau ?? 'var(--bd-ln, #1f9d6b)'} stroke="#fff" strokeWidth={1.5} pointerEvents="none" />
        {duong2 && <circle cx={cx(chon)} cy={y(v2(data[chon]))} r={3.5} fill={duong2.mau} stroke="#fff" strokeWidth={1.5} pointerEvents="none" />}
      </>}
    </svg>
    {tip}
    </div>
  )
}

/** Rê chuột (hoặc chạm) lên khung vẽ thì trả về chỉ số cột đang trỏ tới cùng toạ độ con trỏ cho tooltip fixed (T941, T956) */
function useReCot(n: number, W: number, pl: number, pr: number) {
  const [re, setRe] = useState<{ i: number; x: number; y: number } | null>(null)
  const khung = useRef<HTMLDivElement>(null)
  const di = (e: { clientX: number; clientY: number }) => {
    const r = khung.current?.getBoundingClientRect()
    if (!r || !r.width) return
    const x = (e.clientX - r.left) / r.width * W
    if (x < pl || x > W - pr) { setRe(null); return }
    const i = Math.min(n - 1, Math.max(0, Math.floor((x - pl) / ((W - pl - pr) / n))))
    setRe({ i, x: e.clientX, y: e.clientY })
  }
  return { chon: re?.i ?? null, toaDo: re, khung, props: { onMouseMove: di, onPointerDown: di, onMouseLeave: () => setRe(null) } }
}

/** Tooltip position fixed vẽ qua Portal, cùng kiểu tooltip gói Standard (lớp ll-tip); tự lật khi sát mép viewport (T959) */
function Tip({ toaDo, tieuDe, phu, children }: {
  toaDo: { x: number; y: number }; tieuDe: string; phu?: ReactNode; children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [viTri, setViTri] = useState({ left: toaDo.x + 16, top: toaDo.y + 14 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const left = toaDo.x + 16 + r.width > window.innerWidth ? Math.max(8, toaDo.x - r.width - 16) : toaDo.x + 16
    const top = toaDo.y + 14 + r.height > window.innerHeight ? Math.max(8, toaDo.y - r.height - 14) : toaDo.y + 14
    // Trang đặt zoom 0.9: left, top của thẻ fixed bị nhân theo zoom, chia lại để tooltip bám đúng con trỏ (T960)
    const z = el.offsetWidth ? r.width / el.offsetWidth : 1
    setViTri({ left: left / z, top: top / z })
  }, [toaDo.x, toaDo.y, tieuDe])

  return createPortal(
    <div ref={ref} className="ll-tip nh-tip" style={{ left: viTri.left, top: viTri.top }} role="status">
      <div className="ll-tip-dau"><b>{tieuDe.replace(/^T(\d+)\/(\d{2})$/, 'Tháng $1/20$2')}</b>{phu && <span>{phu}</span>}</div>
      {children}
    </div>,
    document.body,
  )
}

/** Một dòng tooltip: dấu màu (vuông là cột, tròn là đường, gạch là đường đứt), tên, số */
function DongTip({ mk, mau, ten, gt, lop }: { mk?: 'tron' | 'net'; mau: string; ten: string; gt: string; lop?: string }) {
  return (
    <div className={lop ? `ll-tip-dong ${lop}` : 'll-tip-dong'}>
      <i className={mk ? `ll-tip-mk ${mk}` : 'll-tip-mk'} style={mk === 'net' ? { borderColor: mau } : { background: mau }} />
      <span>{ten}</span><b>{gt}</b>
    </div>
  )
}

const nhanThang = (l: string) => l.replace('/25', '').replace('/26', '')
const so1 = (n: number) => n.toLocaleString(locSo(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const tronTruc = (v: number) => {
  if (v <= 0) return 1
  const m = Math.pow(10, Math.floor(Math.log10(v)))
  return Math.ceil(v / m * 2) / 2 * m
}
const trucSo = (v: number) => {
  if (v === 0) return '0'
  if (Math.abs(v) >= 1e9) return so1(v / 1e9) + ' tỷ'
  if (Math.abs(v) >= 1e6) return Math.round(v / 1e6).toLocaleString(locSo()) + ' tr'
  return short(v)
}
const duongCong = (p: [number, number][]) => p.map((q, i) => {
  if (!i) return `M${q[0]},${q[1]}`
  const a = p[i - 2] || p[i - 1], b = p[i - 1], d = p[i + 1] || q
  return `C${b[0] + (q[0] - a[0]) / 6},${b[1] + (q[1] - a[1]) / 6} ${q[0] - (d[0] - b[0]) / 6},${q[1] - (d[1] - b[1]) / 6} ${q[0]},${q[1]}`
}).join(' ')

/** Cột nhóm bo tròn gradient kèm đường cong mượt, trục phải theo % cho đường có `phai` (T956) */
export function CotDuongChart({ nhan, cot, duong, h = 280, phaiMax = 25, rong, tyLeCot = 0.64, chon }: {
  nhan: string[]
  cot: { ten: string; mau: string; v: number[] }[]
  duong: { ten: string; mau: string; v: number[]; phai?: boolean; net?: boolean }[]
  h?: number
  /** Giá trị lớn nhất của trục phải (%) */
  phaiMax?: number
  /** Bề rộng khung vẽ; bỏ trống thì tự đo khung thật để chữ trục không bị phóng (T979) */
  rong?: number
  /** Hệ số bề rộng nhóm cột trên mỗi băng tháng, mặc định 0.64 (T979) */
  tyLeCot?: number
  /** Chỉ số tháng đang chọn để tô dải nền và làm nổi cột */
  chon?: number
}) {
  const uid = useId().replace(/:/g, '')
  const [rongDo, setRongDo] = useState(640)
  const W = rong ?? rongDo, L = 52, Rr = 40, T = 18, B = 28, pw = W - L - Rr, ph = h - T - B
  const { chon: re, toaDo, khung, props } = useReCot(nhan.length, W, L, Rr)
  useLayoutEffect(() => {
    const el = khung.current
    if (rong !== undefined || !el) return
    const cap = () => { if (el.clientWidth) setRongDo(Math.round(el.clientWidth)) }
    cap()
    const ro = new ResizeObserver(cap)
    ro.observe(el)
    return () => ro.disconnect()
  }, [rong, khung])
  const thangChon = chon ?? nhan.length - 1
  const trai = [...cot.flatMap(c => c.v), ...duong.filter(d => !d.phai).flatMap(d => d.v)]
  const max = tronTruc(Math.max(1, ...trai)), min = Math.min(0, ...trai)
  const y = (v: number) => T + ph - (v - min) / (max - min || 1) * ph
  const phai = duong.filter(d => d.phai).flatMap(d => d.v)
  const maxP = phai.length ? Math.max(phaiMax, Math.ceil(Math.max(...phai) * 1.3 / 5) * 5) : phaiMax
  const yP = (v: number) => T + ph - v / (maxP || 1) * ph
  const band = pw / Math.max(1, nhan.length)
  const cx = (i: number) => L + band * i + band / 2
  const bw = Math.min(band * tyLeCot / Math.max(1, cot.length), 14)
  const le0 = (band - bw * cot.length - 2 * Math.max(0, cot.length - 1)) / 2
  const thanh = (x0: number, v: number, w: number) => {
    const y0 = y(Math.max(v, 0)), bh = Math.abs(y(v) - y(0)), r = Math.min(4, w / 2, bh)
    return v < 0
      ? `M${x0},${y0}h${w}v${bh}h${-w}Z`
      : `M${x0},${y0 + bh}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x0 + w - r}Q${x0 + w},${y0} ${x0 + w},${y0 + r}V${y0 + bh}Z`
  }
  const bienD = duong.find(d => d.phai)
  const [kq, ...duongKhac] = duong.filter(d => !d.phai)

  return (
    <div className="dnh-cv" ref={khung} {...props}>
      <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img" aria-label="Biểu đồ 13 tháng">
        <defs>
          {cot.map((c, ci) => (
            <linearGradient key={c.ten} id={`${uid}-c${ci}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.mau} />
              <stop offset="1" stopColor={c.mau} stopOpacity={0.6} />
            </linearGradient>
          ))}
        </defs>
        {thangChon >= 0 && thangChon < nhan.length && (
          <rect className="bang-chon" x={L + band * thangChon + 2} y={T - 8} width={Math.max(0, band - 4)} height={ph + 8} rx={8} />
        )}
        {re !== null && re !== thangChon && (
          <rect className="bang-re" x={L + band * re + 2} y={T - 8} width={Math.max(0, band - 4)} height={ph + 8} rx={8} />
        )}
        <g className="dnh-grid">
          {[0, 1, 2, 3, 4].map(t => {
            const v = min + (max - min) * t / 4, yy = y(v)
            return (
              <g key={t}>
                <line className={t ? undefined : 'day'} x1={L} x2={W - Rr} y1={yy} y2={yy} />
                <text className="ax" x={L - 8} y={yy + 3} textAnchor="end">{trucSo(v)}</text>
                {phai.length > 0 && <text className="ax" x={W - Rr + 8} y={yy + 3}>{Math.round(maxP * t / 4)}%</text>}
              </g>
            )
          })}
        </g>
        {nhan.map((l, i) => (
          <g key={l}>
            {cot.map((c, ci) => (
              <path key={c.ten}
                d={thanh(L + band * i + le0 + (bw + 2) * ci, c.v[i], bw)}
                fill={`url(#${uid}-c${ci})`}
                opacity={i === thangChon ? 1 : 0.55} />
            ))}
            <text className={i === thangChon ? 'ax axChon' : 'ax'} x={cx(i)} y={h - 8} textAnchor="middle">
              {W < 480 ? nhanThang(l) : l}
            </text>
          </g>
        ))}
        {duong.map(d => {
          const f = d.phai ? yP : y
          const p: [number, number][] = d.v.map((v, i) => [cx(i), f(v)])
          return (
            <g key={d.ten}>
              <path d={duongCong(p)} fill="none" stroke={d.mau} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={d.net ? '6 5' : undefined} />
              {p[thangChon] && <circle cx={p[thangChon][0]} cy={p[thangChon][1]} r={4.5} fill="var(--white)" stroke={d.mau} strokeWidth={2.5} />}
              {re !== null && re !== thangChon && p[re] && <circle cx={p[re][0]} cy={p[re][1]} r={4} fill="var(--white)" stroke={d.mau} strokeWidth={2} />}
            </g>
          )
        })}
      </svg>
      {re !== null && toaDo && (
        <Tip toaDo={toaDo} tieuDe={nhan[re]}
          phu={bienD && <>{bienD.ten} <b className={bienD.v[re] >= 0 ? 'll-tip-xanh' : 'll-tip-do'}>{so1(bienD.v[re])}%</b></>}>
          {cot.map(c => <DongTip key={c.ten} mau={c.mau} ten={c.ten} gt={moneyD(c.v[re])} />)}
          {kq && <>
            <div className="ll-tip-ke" />
            <DongTip mk="tron" lop={`kq ${kq.v[re] >= 0 ? 'll-tip-xanh' : 'll-tip-do'}`} mau={kq.mau} ten={kq.ten} gt={moneyD(kq.v[re])} />
          </>}
          {duongKhac.map(d => <DongTip key={d.ten} mk={d.net ? 'net' : 'tron'} mau={d.mau} ten={d.ten} gt={moneyD(d.v[re])} />)}
        </Tip>
      )}
    </div>
  )
}

/** Đường cong mượt 13 tháng so với định mức kèm nhãn điểm đang chọn và tooltip fixed (T956) */
export function SparkDinhMuc({ nhan, v, dm, min: _min, max: _max, h: hGoc = 110, mau = 'var(--blue)', ten = 'Tỷ lệ', rong = 640, chon, vuaKhung, tien }: {
  nhan: string[]; v: number[]; dm?: number; min: number; max: number; h?: number; mau?: string; ten?: string; rong?: number; chon?: number
  /** Cao theo khung cha thay cho h cố định: khung cha đặt chiều cao, biểu đồ lấp vừa (T959) */
  vuaKhung?: boolean
  /** Các dòng số tiền hiện trên tooltip, trước dòng tỷ lệ (T960) */
  tien?: { ten: string; mau: string; v: number[] }[]
}) {
  const uid = useId().replace(/:/g, '')
  const [hk, setHk] = useState(hGoc)
  const h = vuaKhung ? hk : hGoc
  const W = rong, L = 44, Rr = 18, T = 34, B = 24, pw = W - L - Rr, ph = h - T - B, n = v.length
  const { chon: re, toaDo, khung, props } = useReCot(n, W, L, Rr)
  useLayoutEffect(() => {
    const el = khung.current
    if (!vuaKhung || !el) return
    // Khung cha đặt chiều cao, giữ viewBox rộng W rồi tính h theo tỷ lệ khung để chữ, điểm không méo
    const ro = new ResizeObserver(() => { if (el.clientWidth && el.clientHeight) setHk(Math.max(100, Math.round(W * el.clientHeight / el.clientWidth))) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [vuaKhung, W, khung])
  const thangChon = chon ?? n - 1
  const tatCa = dm !== undefined ? [...v, dm] : v
  const lo = Math.floor(Math.min(...tatCa) - 0.5), hi = Math.ceil(Math.max(...tatCa) + 0.5)
  const x = (i: number) => L + (n > 1 ? pw * i / (n - 1) : pw / 2)
  const y = (a: number) => T + ph - (a - lo) / (hi - lo || 1) * ph
  const day = y(lo)
  const p: [number, number][] = v.map((a, i) => [x(i), y(a)])
  const cong = duongCong(p)
  const phanTram = (n0: number) => n0.toLocaleString(locSo(), { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + '%'
  const px = p[thangChon] ? Math.min(Math.max(p[thangChon][0], L + 24), W - 26) : L + 24
  const py = p[thangChon] ? p[thangChon][1] : T

  return (
    <div className={vuaKhung ? 'dnh-cv dnh-spark dnh-vk' : 'dnh-cv dnh-spark'} ref={khung} {...props}>
      <svg className="chart" viewBox={`0 0 ${W} ${h}`} width="100%" role="img" aria-label="Đường 13 tháng so với định mức">
        <defs>
          <linearGradient id={`${uid}-sp`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mau} stopOpacity={0.32} />
            <stop offset="1" stopColor={mau} stopOpacity={0} />
          </linearGradient>
        </defs>
        {[lo, (lo + hi) / 2, hi].map(a => (
          <g key={a}>
            <line x1={L} x2={W - Rr} y1={y(a)} y2={y(a)} stroke="var(--line)" />
            <text className="ax" x={L - 8} y={y(a) + 3} textAnchor="end">{so1(a)}%</text>
          </g>
        ))}
        {p.map(([px0, py0], i) => (
          <line key={i} x1={px0} x2={px0} y1={day} y2={py0} stroke={mau} strokeOpacity={0.22} strokeDasharray="2 3" />
        ))}
        {n > 0 && <path d={`${cong} L${p[n - 1][0]},${day} L${p[0][0]},${day} Z`} fill={`url(#${uid}-sp)`} />}
        {dm !== undefined && <>
          <line x1={L} x2={W - Rr} y1={y(dm)} y2={y(dm)} stroke="var(--muted)" strokeOpacity={0.7} strokeDasharray="4 4" />
          <text className="ax" x={W - Rr} y={y(dm) + 13} textAnchor="end">Định mức {so1(dm)}%</text>
        </>}
        <path d={cong} fill="none" stroke={mau} strokeWidth={2.5} strokeLinecap="round" />
        {v.map((a, i) => {
          const to = i === thangChon || i === re
          const vuot = dm !== undefined && a > dm
          return (
            <circle key={i} cx={p[i][0]} cy={p[i][1]} r={to ? 5.5 : 3.5}
              fill="var(--white)" stroke={vuot ? 'var(--red)' : mau} strokeWidth={to ? 3 : 2} />
          )
        })}
        {p[thangChon] && <>
          <rect x={px - 24} y={py - 31} width={48} height={19} rx={9.5} fill={dm !== undefined && v[thangChon] > dm ? 'var(--red)' : mau} />
          <text className="nhanDiem" x={px} y={py - 18} textAnchor="middle">{so1(v[thangChon])}%</text>
        </>}
        {nhan.map((l, i) => (
          <text key={l} className={i === thangChon ? 'ax axChon' : 'ax'} x={x(i)} y={h - 6} textAnchor="middle">{nhanThang(l)}</text>
        ))}
      </svg>
      {re !== null && toaDo && (
        <Tip toaDo={toaDo} tieuDe={nhan[re]} phu={dm !== undefined && <>Định mức <b>{phanTram(dm)}</b></>}>
          {tien?.map(t => <DongTip key={t.ten} mau={t.mau} ten={t.ten} gt={moneyD(t.v[re])} />)}
          {tien && <div className="ll-tip-ke" />}
          <DongTip mk="tron" lop={dm === undefined ? 'kq' : `kq ${v[re] > dm ? 'll-tip-do' : 'll-tip-xanh'}`}
            mau={dm !== undefined && v[re] > dm ? 'var(--red)' : mau} ten={ten} gt={phanTram(v[re])} />
        </Tip>
      )}
    </div>
  )
}
