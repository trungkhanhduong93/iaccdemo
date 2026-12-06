// Bảng dòng phiếu sản xuất (T152): cột theo iPOS Inventory cho xuất, nhập sơ chế và xuất, nhập chế biến. Không làm số lô.
// Phiếu nhập lấy dòng từ phiếu xuất tham chiếu; xuất chế biến chọn thành phẩm thì kéo nguyên vật liệu theo công thức
import { Fragment, useEffect, useMemo, useState } from 'react'
import type { Row } from '../types'
import { NCC } from '../../data/mock'
import { cheDoHienTai, useSession } from '../../app/session'
import { tkTheoCheDo } from '../tong-hop/so-cai'
import { ChonDanhMuc } from '../../ui/ChonDanhMuc'
import { Select } from '../../ui/Dropdown'
import { Icon } from '../../ui/Icon'
import { money } from '../../ui/format'
import { OSoGo } from '../../ui/OSoGo'
import { ThKeo, useDoRongCot } from '../../ui/Table'
import { congViecCuaKho } from './cong-viec-cua-kho'
import { dsDvtCuaHang } from './BangDieuChuyen'
import { dsChiTiet } from '../tien/dinh-khoan-pro'
import { heThongTk, locTkChiTiet } from '../danh-muc/he-thong-tk'
import { useDaXoa } from '../../ui/generic/daXoa'
import {
  CONG_THUC_CB, CONG_THUC_SC, SX, chiaGia, ctCbCua, ctScCua, dongXuatSc, hangCua, keoNvlCb, phieuMauSx, soLuong, tenMa, tron3,
  type DongSx, type LoaiSx,
} from './san-xuat'

/** Cột ẩn hiện được qua Tuỳ chỉnh giao diện phiếu */
export function cotSx(loai: LoaiSx): [string, string][] {
  if (loai === 'xsc') return [['dvt', 'Đơn vị tính'], ['gia', 'Đơn giá'], ['ncc', 'Nhà cung cấp'], ['tien', 'Thành tiền']]
  return [['dvt', 'Đơn vị tính'], ['slKh', 'Số lượng kế hoạch'], ['gia', 'Đơn giá'], ['tien', 'Thành tiền']]
}

/** Phiếu của một tab sản xuất: phiếu mẫu, phiếu lưu trong phiên, bỏ phiếu đã xoá, áp nội dung đã sửa */
export function useDsPhieuSx(loai: LoaiSx): Row[] {
  const man = SX[loai].man
  const { ban, laDaXoa, phieuMoi, apSua } = useDaXoa(man)
  const mau = useMemo(() => phieuMauSx(loai), [loai])
  return useMemo(() => [...phieuMoi, ...mau].filter(r => !laDaXoa(r.id)).map(apSua), [mau, ban])
}

/** Ô Tham chiếu của phiếu nhập: chọn phiếu xuất cùng loại, cùng cửa hàng, đang Chờ nhập */
export function OThamChieuSx({ loai, cn, value, onChon }: { loai: LoaiSx; cn: string; value: string; onChon: (px: Row) => void }) {
  const doi = SX[loai].doi!
  const ds = useDsPhieuSx(doi)
  const chon = ds.filter(r => (r.ttSx === 'cho' && (!cn || r.cn === cn)) || r.id === value)
  return (
    <Select className="inp" value={value} aria-label="Phiếu tham chiếu" onChange={e => { const px = ds.find(r => r.id === e.target.value); if (px) onChon(px) }}
      ds={[{ v: '', t: chon.length ? `Chọn phiếu ${SX[doi].ten.toLowerCase()} đang chờ nhập` : 'Không có phiếu chờ nhập' },
        ...chon.map(r => ({ v: String(r.id), t: `${r.so} · ${r._kho} · ${String(r.ngay).split(' ')[0]}` }))]} />
  )
}

/** Ô số lượng, tiền: đang gõ đã có chấm ngăn nghìn, phẩy thập phân, báo số ngay; rời ô hiện kiểu Việt Nam (T284) */
export function OSo({ val, onChange, tien }: { val: number; onChange: (v: number) => void; tien?: boolean }) {
  return <OSoGo val={val} onChange={v => onChange(tron3(v))} hien={tien ? money : soLuong} />
}

/** Số thực tế nằm ngoài mức tăng, giảm tối đa của công thức chế biến */
function lechCt(d: DongSx): string {
  if (!d.tpMa || !d.slKh) return ''
  const n = CONG_THUC_CB.find(c => c.spMa === d.tpMa && c.tt === 'on')?.nvl.find(x => x.ma === d.ma)
  if (!n) return ''
  if (n.tang !== undefined && d.sl > d.slKh * (1 + n.tang / 100)) return `Vượt mức tăng tối đa ${n.tang}% của công thức`
  if (n.giam !== undefined && d.sl < d.slKh * (1 - n.giam / 100)) return `Dưới mức giảm tối đa ${n.giam}% của công thức`
  return ''
}

/** Gom các dòng liền nhau cùng khoá để gộp ô (đầu vào nhập sơ chế, thành phẩm xuất chế biến) */
function nhomLien(dong: DongSx[], khoa: (d: DongSx) => string): [number, number][] {
  const ra: [number, number][] = []
  dong.forEach((d, i) => { if (i && khoa(dong[i - 1]) === khoa(d)) ra[ra.length - 1][1]++; else ra.push([i, 1]) })
  return ra
}

export function BangSanXuat({ loai, dong, onChange, cheDo, coTk, an = [], khongTong = false, kho, coThamChieu }: {
  loai: LoaiSx; dong: DongSx[]; onChange?: (ds: DongSx[]) => void; cheDo: 'xem' | 'sua'; coTk?: boolean; an?: string[]; khongTong?: boolean
  kho: string            // chưa chọn kho thì chưa thêm hàng được
  coThamChieu?: boolean  // phiếu nhập đã chọn phiếu xuất tham chiếu
}) {
  const { s } = useSession()
  const cd = cheDoHienTai(s).ma
  const hien = (k: string) => !an.includes(k)
  const sua = cheDo === 'sua' && Boolean(onChange)
  const nhap = SX[loai].nhap
  const [no, co] = SX[loai].noCo[0]
  const capNhat = (i: number, p: Partial<DongSx>) => onChange?.(dong.map((d, j) => (j === i ? { ...d, ...p } : d)))
  // Phiếu nhập: đổi thực nhận thì chia lại giá trị đầu vào, tổng nhập vẫn bằng tổng xuất
  const doiThucNhan = (i: number, sl: number) => onChange?.(chiaGia(dong.map((d, j) => (j === i ? { ...d, sl } : d))))
  const xoaDong = (i: number) => onChange?.(nhap ? chiaGia(dong.filter((_, j) => j !== i)) : dong.filter((_, j) => j !== i))
  const tongTien = dong.reduce((a, d) => a + (d.tien || 0), 0)
  const tongSl = dong.reduce((a, d) => a + (d.sl || 0), 0)
  const tongSlKh = dong.reduce((a, d) => a + (d.slKh || 0), 0)

  // Xuất sơ chế chọn NVL gốc có công thức sơ chế đang hoạt động; xuất chế biến chọn thành phẩm có công thức chế biến đang hoạt động
  const dsGoc = CONG_THUC_SC.filter(c => c.tt === 'on').map(c => ({ v: c.gocMa, t: tenMa(c.gocMa) }))
  const dsTp = CONG_THUC_CB.filter(c => c.tt === 'on').map(c => ({ v: c.spMa, t: tenMa(c.spMa) }))
  const [tpMoi, setTpMoi] = useState('')

  const thamTk = coTk ? [tkTheoCheDo(no, cd).so, tkTheoCheDo(co, cd).so] : null
  // Gói Pro: TK 154 theo dõi chi tiết theo Công việc (lấy theo Kho của phiếu) và Thành phẩm (chế biến); sơ chế chỉ có Công việc
  const coTp = loai === 'xcb' || loai === 'ncb'
  const nTk = thamTk ? 3 + Number(coTp) : 0
  const cvMacDinh = congViecCuaKho(kho)
  // Tài khoản và chi tiết đi kèm chọn lại được ở từng dòng, mặc định theo cấu hình phiếu: TK Nợ, TK Có, Công việc theo Kho; Thành phẩm ăn theo dòng, không chọn lại
  const dsTk = useMemo(() => thamTk ? locTkChiTiet(heThongTk(s.cheDo), s.goi).map(t => ({ v: t.so, t: `${t.so} - ${t.ten}` })) : [], [thamTk, s.cheDo, s.goi])
  const tpMacDinh = (d: DongSx) => (loai === 'xcb' ? d.tpMa : d.ma) || ''
  const oTk = (d: DongSx, i: number) => thamTk && <>
    {([['tkNo', d.tkNo ?? thamTk[0]], ['tkCo', d.tkCo ?? thamTk[1]]] as const).map(([k, v]) => (
      <td key={k} className="code c">{sua
        ? <ChonDanhMuc dm="taiKhoan" nhan="tài khoản" className="inp sm" chiMa khongThem trong="—" value={v} onChange={x => capNhat(i, { [k]: x })} ds={dsTk} />
        : v}</td>
    ))}
    <td className="code" title="Công việc theo Kho của phiếu">{sua
      ? <ChonDanhMuc dm="ct-cv" nhan="công việc" coMa chiMa khongThem className="inp sm" trong="—" value={d.cv ?? cvMacDinh} onChange={v => capNhat(i, { cv: v })} ds={dsChiTiet('cv')} />
      : (d.cv ?? cvMacDinh) || '—'}</td>
    {coTp && <td className="code" title="Thành phẩm theo dòng, không đổi">{tpMacDinh(d) || '—'}</td>}
  </>
  const doRong = useDoRongCot(`kho/san-xuat:${loai}`)   // kéo giãn độ rộng cột, nhớ trên trình duyệt (như lưới chứng từ T618)
  const thTk = thamTk && <>
    <ThKeo k="tkNo" className="c" w={sua ? 150 : 70} rowSpan={2} doRong={doRong}>TK Nợ</ThKeo>
    <ThKeo k="tkCo" className="c" w={sua ? 150 : 70} rowSpan={2} doRong={doRong}>TK Có</ThKeo>
    <ThKeo k="cv" w={150} rowSpan={2} doRong={doRong}>Công việc</ThKeo>
    {coTp && <ThKeo k="tp" w={130} rowSpan={2} doRong={doRong}>Thành phẩm</ThKeo>}
  </>

  const trong = !nhap && !kho ? <><b>Chưa có thông tin xuất</b>Chọn <b>Kho xuất</b> ở đầu phiếu để thêm hàng hoá.</>
    : nhap && !coThamChieu ? <><b>Chưa có thông tin nhập</b>Chọn phiếu <b>Tham chiếu</b> ở đầu phiếu, hàng cần nhập tự điền theo phiếu xuất và công thức.</>
      : dong.length ? null : <><b>Chưa có dòng nào</b>{sua ? (loai === 'xcb' ? 'Chọn thành phẩm bên dưới, nguyên vật liệu tự kéo theo công thức chế biến.' : 'Bấm Thêm dòng để chọn nguyên vật liệu gốc.') : ''}</>

  /** Đổi ĐVT: giá theo ĐVT mới quy từ giá ĐVT chính, thành tiền tính lại; số lượng giữ nguyên */
  const doiDvt = (i: number, dvt: string) => {
    const d = dong[i], { h, qd } = dsDvtCuaHang(d.ma, d.dvt)
    const q = qd.find(x => x.dv === dvt)
    const giaChinh = h?.gia ?? d.gia
    const gia = dvt === h?.dvt || !q || !q.tl ? giaChinh : Math.round(q.nguoc ? giaChinh * q.tl : giaChinh / q.tl)
    capNhat(i, { dvt, gia, tien: Math.round(d.sl * gia) })
  }
  const oDvt = (d: DongSx, i: number) => {
    const { ds } = dsDvtCuaHang(d.ma, d.dvt)   // chỉ hiện ĐVT chính và ĐVT có quy đổi trong danh mục Quy đổi ĐVT
    return sua && !nhap
      ? <Select className="inp sm" value={d.dvt} aria-label="Đơn vị tính" onChange={e => doiDvt(i, e.target.value)} ds={ds.map(v => ({ v, t: v }))} />
      : d.dvt
  }
  const oSl = (d: DongSx, i: number) => sua ? <OSo val={d.sl} onChange={v => (nhap ? doiThucNhan(i, v) : capNhat(i, { sl: v, tien: Math.round(v * d.gia) }))} /> : soLuong(d.sl)
  const oGia = (d: DongSx, i: number) => sua && loai === 'xsc' ? <OSo tien val={d.gia} onChange={v => capNhat(i, { gia: v, tien: Math.round(v * d.sl) })} /> : money(d.gia)
  const nutXoa = (i: number) => sua && (
    <td className="c"><button type="button" className="icon-btn sm" title="Xoá dòng" onClick={() => xoaDong(i)}><Icon n="trash" className="ic sm" /></button></td>
  )
  const coSlKh = loai !== 'xsc'
  const soCot = 1 + (loai === 'nsc' || loai === 'xcb' ? 2 : 1) + Number(hien('dvt')) + (coSlKh ? Number(hien('slKh')) + 1 : 1)
    + Number(hien('gia')) + Number(loai === 'xsc' && hien('ncc')) + Number(hien('tien')) + nTk + Number(sua)

  const cotTruocSl = 1 + (loai === 'nsc' || loai === 'xcb' ? 2 : 1) + Number(hien('dvt'))   // #, cột hàng, ĐVT đứng trước cột số lượng
  const cotSauSl = Number(hien('gia')) + Number(loai === 'xsc' && hien('ncc'))   // Đơn giá, Nhà cung cấp đứng giữa Số lượng và Thành tiền
  // Hàng tiêu đề: cột Số lượng chia Kế hoạch, Thực nhận (hoặc Thực tế); nhập sơ chế chia Nguyên vật liệu thành Đầu vào, Đầu ra
  const tieuDe = (
    <thead>
      <tr>
        <ThKeo k="stt" className="dim c" w={40} rowSpan={2} doRong={doRong}>#</ThKeo>
        {loai === 'nsc' && <th className="c" colSpan={2}>Nguyên vật liệu</th>}
        {loai === 'xcb' && <><ThKeo k="tpHang" minW={220} rowSpan={2} doRong={doRong}>Thành phẩm</ThKeo><ThKeo k="nvl" minW={200} rowSpan={2} doRong={doRong}>Nguyên vật liệu</ThKeo></>}
        {loai === 'xsc' && <ThKeo k="hang" minW={240} rowSpan={2} doRong={doRong}>Hàng hoá</ThKeo>}
        {loai === 'ncb' && <ThKeo k="tpHang" minW={240} rowSpan={2} doRong={doRong}>Thành phẩm</ThKeo>}
        {hien('dvt') && <ThKeo k="dvt" w={90} rowSpan={2} doRong={doRong}>Đơn vị tính</ThKeo>}
        {coSlKh ? <th className="c" colSpan={1 + Number(hien('slKh'))}>Số lượng</th> : <ThKeo k="sl" className="num" w={120} rowSpan={2} doRong={doRong}>Số lượng</ThKeo>}
        {hien('gia') && <ThKeo k="gia" className="num" w={120} rowSpan={2} doRong={doRong}>Đơn giá</ThKeo>}
        {loai === 'xsc' && hien('ncc') && <ThKeo k="ncc" minW={200} rowSpan={2} doRong={doRong}>Nhà cung cấp</ThKeo>}
        {hien('tien') && <ThKeo k="tien" className="num" w={130} rowSpan={2} doRong={doRong}>Thành tiền</ThKeo>}
        {thTk}
        {sua && <th style={{ width: 44 }} rowSpan={2} />}
      </tr>
      <tr>
        {loai === 'nsc' && <><ThKeo k="vao" minW={190} doRong={doRong}>Đầu vào</ThKeo><ThKeo k="ra" minW={190} doRong={doRong}>Đầu ra</ThKeo></>}
        {coSlKh && <>{hien('slKh') && <ThKeo k="slKh" className="num" w={110} doRong={doRong}>Kế hoạch</ThKeo>}<ThKeo k="slTt" className="num" w={120} doRong={doRong}>{loai === 'xcb' ? 'Thực tế' : 'Thực nhận'}</ThKeo></>}
      </tr>
    </thead>
  )

  const oHang = (ma: string) => <span className="sx-ten">{hangCua(ma)?.ten ?? ma}<small> - {ma}</small></span>
  const oSlKh = (d: DongSx) => hien('slKh') && <td className="num dim">{soLuong(d.slKh ?? 0)}</td>
  const giuaCot = (d: DongSx, i: number) => <>
    {hien('dvt') && <td>{oDvt(d, i)}</td>}
    {coSlKh && oSlKh(d)}
    <td className={`num${lechCt(d) ? ' sx-lech' : ''}`} title={lechCt(d) || undefined}>{oSl(d, i)}</td>
    {hien('gia') && <td className="num">{oGia(d, i)}</td>}
  </>

  const than = (() => {
    if (loai === 'xsc') {
      return dong.map((d, i) => {
        const dich = ctScCua(d.ma)?.dich ?? []
        return (
          <tr key={i}>
            <td className="dim c">{i + 1}</td>
            <td>
              {sua ? <ChonDanhMuc dm="nvl" nhan="nguyên vật liệu" className="inp sm" value={d.ma} ds={dsGoc}
                onChange={v => capNhat(i, dongXuatSc(v, d.sl, d.ncc))} /> : oHang(d.ma)}
              {/* Gợi ý NVL đích theo công thức sơ chế, phiếu nhập sơ chế sẽ nhập các mã này */}
              {dich.length > 0 && <div className="sx-goi-y" title="Nguyên vật liệu đích theo công thức sơ chế">Ra: {dich.map(n => hangCua(n.ma)?.ten ?? n.ma).join(', ')}</div>}
            </td>
            {giuaCot(d, i)}
            {hien('ncc') && <td>{sua ? <ChonDanhMuc dm="ncc" nhan="nhà cung cấp" className="inp sm" trong="Chọn" value={d.ncc ?? ''} ds={NCC.map(x => x.ten)}
              onChange={v => capNhat(i, { ncc: v })} /> : d.ncc}</td>}
            {hien('tien') && <td className="num">{money(d.tien)}</td>}
            {oTk(d, i)}
            {nutXoa(i)}
          </tr>
        )
      })
    }
    if (loai === 'ncb') {
      return dong.map((d, i) => (
        <tr key={i}>
          <td className="dim c">{i + 1}</td>
          <td>{oHang(d.ma)}</td>
          {giuaCot(d, i)}
          {hien('tien') && <td className="num">{money(d.tien)}</td>}
          {oTk(d, i)}
          {nutXoa(i)}
        </tr>
      ))
    }
    // Nhập sơ chế gộp ô Đầu vào; xuất chế biến gộp ô Thành phẩm
    const nhom = nhomLien(dong, d => (loai === 'nsc' ? `${d.vaoMa}|${d.gtVao}` : `${d.tpMa}|${d.tpSl}`))
    return nhom.map(([dau, n], g) => (
      <Fragment key={g}>
        {dong.slice(dau, dau + n).map((d, j) => {
          const i = dau + j
          return (
            <tr key={i} className={j === n - 1 ? 'sx-cuoi-nhom' : undefined}>
              <td className="dim c">{i + 1}</td>
              {j === 0 && (loai === 'nsc'
                ? <td rowSpan={n} className="sx-gop">{oHang(d.vaoMa ?? '')}</td>
                : <td rowSpan={n} className="sx-gop">
                  {oHang(d.tpMa ?? '')}
                  <div className="sx-tp-sl">
                    {sua ? <>
                      <span>Số lượng SX</span>
                      <OSo val={d.tpSl ?? 0} onChange={v => onChange?.([...dong.slice(0, dau), ...keoNvlCb(d.tpMa ?? '', v), ...dong.slice(dau + n)])} />
                      <span>{d.tpDvt}</span>
                      <button type="button" className="icon-btn sm" title="Bỏ thành phẩm này" onClick={() => onChange?.([...dong.slice(0, dau), ...dong.slice(dau + n)])}>
                        <Icon n="x" className="ic sm" />
                      </button>
                    </> : <span>Làm {soLuong(d.tpSl ?? 0)} {d.tpDvt}</span>}
                  </div>
                </td>)}
              <td>{oHang(d.ma)}</td>
              {giuaCot(d, i)}
              {hien('tien') && <td className="num">{money(d.tien)}</td>}
              {oTk(d, i)}
              {nutXoa(i)}
            </tr>
          )
        })}
      </Fragment>
    ))
  })()

  return (
    <div className="bang-sua-wrap sx-bang">
      <div className="tbl-wrap" style={{ overflowX: 'auto' }}>
        <table className={`tbl${sua ? ' bang-sua' : ''}`}>
          {tieuDe}
          <tbody>
            {trong ? <tr><td colSpan={soCot} className="sx-trong">{trong}</td></tr> : than}
          </tbody>
          {!khongTong && !trong && (
            <tfoot>
              <tr className="sum">
                <td colSpan={cotTruocSl}>Tổng cộng ({dong.length} dòng)</td>
                {coSlKh && hien('slKh') && <td className="num">{soLuong(tongSlKh)}</td>}
                <td className="num">{soLuong(tongSl)}</td>
                {cotSauSl > 0 && <td colSpan={cotSauSl} />}
                {hien('tien') && <td className="num">{money(tongTien)}</td>}
                {thamTk && <td colSpan={nTk} />}
                {sua && <td />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {sua && !nhap && kho && (
        <div className="row sx-them">
          {loai === 'xsc' ? (
            <button type="button" className="btn sm ghost" onClick={() => onChange?.([...dong, dongXuatSc(dsGoc[0]?.v ?? '', 0)])}><Icon n="plus" className="ic sm" />Thêm dòng</button>
          ) : (
            <>
              <Select className="inp sm" value={tpMoi} aria-label="Sản phẩm cần sản xuất" onChange={e => setTpMoi(e.target.value)}
                ds={[{ v: '', t: 'Chọn sản phẩm cần sản xuất' }, ...dsTp.filter(x => ctCbCua(x.v))]} />
              <button type="button" className="btn sm" disabled={!tpMoi} onClick={() => { onChange?.([...dong, ...keoNvlCb(tpMoi, 1)]); setTpMoi('') }}>
                <Icon n="plus" className="ic sm" />Thêm thành phẩm
              </button>
            </>
          )}
          {dong.length > 0 && (
            <button type="button" className="btn sm ghost" onClick={() => onChange?.([])} style={{ color: 'var(--red)' }}>
              <Icon n="trash" className="ic sm" />Xoá hết
            </button>
          )}
        </div>
      )}
    </div>
  )
}
