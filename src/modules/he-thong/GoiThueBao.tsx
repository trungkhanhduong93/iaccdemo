// Màn hình Gói thuê bao (T119), bán theo cửa hàng (T1143, QD148): danh sách cửa hàng, mua hàng, gia hạn, thay đổi gói, training
import { useState } from 'react'
import type { ScreenProps } from '../types'
import { useSession, donViHienTai, cheDoHienTai, dsCuaHang, dungThuDv, loaiHinhDv } from '../../app/session'
import { GOIS, GOI, type Goi } from '../../app/plan'
import { CHUOI_TU, NHAC_TRUOC, TEN_DAY_DU, congNgay, conNgay, hanDoiGoi, hanMoi, quyDoi, thueBaoMau, tinhDon, type GoiTraPhi, type ThueBao } from '../../app/thue-bao'
import { Icon } from '../../ui/Icon'
import { GoiLogo } from '../../ui/GoiLogo'
import { CacGoi, DonHang, Dong, Training, type HoaDon, type MaDaAp } from './DonThueBao'

const SO_DONG = 5
type Loc = 'all' | 'hd' | 'thu' | 'ngung' | 'sap'
const TT = { hd: ['Đang hoạt động', 'ok'], thu: ['Đang dùng thử', 'info'], ngung: ['Ngừng hoạt động', 'err'] } as const
/** cu có giá trị là đơn đổi gói Plus, Pro cho mọi cửa hàng còn hạn */
type Man = { v: 'ds' } | { v: 'goi' } | { v: 'don'; goi: GoiTraPhi; cu?: GoiTraPhi } | { v: 'train' }

export function GoiThueBao({ sc }: ScreenProps) {
  const { s, set, toast } = useSession()
  const dv = donViHienTai(s)
  const thu = dungThuDv(s)
  const cuaHang = dsCuaHang(s)
  const luu = s.thueBao?.[s.donVi]
  // MST đã từng mua: có đơn đã lưu, hoặc đơn vị mẫu đang ở gói trả phí và không dùng thử
  const daMua = luu ? luu.don.length > 0 : s.goi !== 'S' && !thu
  const tb: ThueBao = luu ?? (daMua && s.goi !== 'S' ? thueBaoMau(cuaHang, s.goi) : { han: {}, don: [] })
  const traPhi = daMua && s.goi !== 'S'
  const free = s.goi === 'S'

  const dong = cuaHang.map(c => {
    const hanMua = free ? undefined : tb.han[c.id]
    const hanThu = free || hanMua ? undefined : !daMua && thu ? thu.den : tb.thu?.[c.id]
    const han = hanMua ?? hanThu
    const con = han ? conNgay(han) : -1
    const tt: keyof typeof TT = free ? (tb.thu?.[c.id] ? 'thu' : 'hd') : con < 0 ? 'ngung' : hanThu ? 'thu' : 'hd'
    const mua = !!hanMua   // đã trả tiền: tích vào là gia hạn
    return { ...c, han, con, tt, mua, sap: mua && con >= 0 && con <= NHAC_TRUOC }
  })
  const conHan = dong.filter(d => d.mua && d.con >= 0)
  const canXuLy = dong.filter(d => d.sap || (d.mua && d.con < 0))

  const [man, setMan] = useState<Man>({ v: 'ds' })
  const [chon, setChon] = useState<string[]>([])
  const [loc, setLoc] = useState<Loc>('all')
  const [het, setHet] = useState(false)   // đã bấm Xem tất cả
  const [xem, setXem] = useState<Goi | null>(null)
  const [hoi, setHoi] = useState(false)
  const [ngay, setNgay] = useState(1)
  const [buoi, setBuoi] = useState(0)
  const [ma, setMa] = useState<MaDaAp>({ v1: '', v2: '' })
  const hdMacDinh: HoaDon = { mst: dv.mst, ten: dv.ten, diaChi: dv.diaChi, nguoiMua: s.ten, email: s.email }
  const [hd, setHd] = useState(hdMacDinh)
  const [xemHan, setXemHan] = useState(false)

  const locDong: Record<Loc, (d: typeof dong[number]) => boolean> = {
    all: () => true, hd: d => d.tt === 'hd', thu: d => d.tt === 'thu', ngung: d => d.tt === 'ngung', sap: d => d.sap,
  }
  const boLoc = ([['all', 'Tất cả'], ['hd', 'Đang hoạt động'], ['thu', 'Đang dùng thử'], ['ngung', 'Ngừng hoạt động'], ['sap', 'Sắp hết hạn']] as [Loc, string][])
    .filter(([k]) => k === 'all' || dong.some(locDong[k]))
  const loc2 = dong.filter(locDong[loc])
  const hien = het ? loc2 : loc2.slice(0, SO_DONG)
  const daChon = dong.filter(d => chon.includes(d.id))
  const soGiaHan = daChon.filter(d => d.mua).length
  const soMua = daChon.length - soGiaHan
  const nhanNut = soGiaHan && soMua ? 'Mua hàng và Gia hạn' : soGiaHan ? 'Gia hạn' : 'Mua hàng'
  const khoaPro: Partial<Record<Goi, string>> = loaiHinhDv(s, dv) === 'hkd' ? { PR: 'Hộ kinh doanh lên doanh nghiệp thì tạo đơn vị theo MST mới' } : {}

  const moDs = () => { setMan({ v: 'ds' }); setXem(null) }
  const moDon = (goi: GoiTraPhi, cu?: GoiTraPhi) => {
    setNgay(1); setBuoi(0); setMa({ v1: '', v2: '' }); setHd(hdMacDinh); setXemHan(false)
    setMan({ v: 'don', goi, cu })
  }
  const xongViec = () => { setChon([]); moDs() }
  const luuTb = (moi: ThueBao) => ({ ...s.thueBao, [s.donVi]: moi })

  const chonGoi = (g: Goi) => {
    setXem(g)
    if (free && g !== 'S') {
      if (chon.length) moDon(g)
      return
    }
    // chưa trả tiền cho cửa hàng nào còn hạn thì đổi gói là mua mới, không phải quy đổi
    if (g !== 'S' && !conHan.length && chon.length) moDon(g)
  }
  const xacNhanDoi = () => {
    const g = xem!
    if (g === 'S') {
      set({ goi: 'S', thueBao: luuTb({ han: {}, don: tb.don }), dungThu: { ...s.dungThu, [s.donVi]: '' } })
      toast(`Đã chuyển đơn vị ${dv.viettat} sang gói ${GOI.S.ten}`)
      xongViec()
    } else if (conHan.length && !free) moDon(g, s.goi as GoiTraPhi)
    else toast('Tích cửa hàng ở danh sách để mua gói này')
  }

  // ---- đơn hàng
  let manDon = null
  if (man.v === 'don') {
    const { goi, cu } = man
    const doi = !!cu
    const soDoi = conHan.length
    const chuoiDoi = soDoi >= CHUOI_TU
    const them = doi ? 0 : daChon.filter(d => !(d.mua && d.con >= 0)).length
    const r = tinhDon({
      goi, co: conHan.length, don: doi ? soDoi : daChon.length, them, lanDau: !doi && !daMua,
      ngay, buoi, coBuoi: doi, ...ma,
    })
    const ghiGia = r.chuoi ? 'Giá chuỗi (từ 3 cửa hàng)' : 'Giá lẻ'
    const hang = (ten: string, n: number) => <Dong ten={`${ten} ${TEN_DAY_DU[goi]}, 1 năm`} ghi={ghiGia} sl={`${n} cửa hàng`} dg={r.donGia} tt={n * r.donGia} />
    const hanSauDoi = conHan.map(d => ({ ...d, moiDoi: cu ? quyDoi(d.con, cu, goi, chuoiDoi) : 0 }))

    const xong = () => {
      const han = { ...tb.han }
      const thuCon = { ...tb.thu }
      if (doi) for (const d of hanSauDoi) han[d.id] = hanDoiGoi(d.moiDoi)
      else {
        // cửa hàng không nằm trong đơn vẫn dùng thử tiếp đến hết hạn thử
        for (const d of dong) if (d.tt === 'thu') thuCon[d.id] = d.han!
        for (const d of daChon) { han[d.id] = hanMoi(d.han); delete thuCon[d.id] }
      }
      const nd = doi ? `Đổi sang ${TEN_DAY_DU[goi]}, ${r.don} cửa hàng`
        : `${soGiaHan && soMua ? 'Mua hàng và gia hạn' : soGiaHan ? 'Gia hạn' : 'Mua mới'} ${r.don} cửa hàng ${TEN_DAY_DU[goi]}`
      set({ goi, thueBao: luuTb({ han, thu: thuCon, don: [{ ngay: congNgay(0), nd, tien: r.tra }, ...tb.don] }), dungThu: { ...s.dungThu, [s.donVi]: '' } })
      toast('Thanh toán thành công (giả lập)', { phu: nd })
      xongViec()
    }

    manDon = (
      <div className="tbao-luong">
        <div className="row tbao-dau">
          <button type="button" className="btn sm" onClick={moDs}>← Danh sách cửa hàng</button>
          {(free || doi) && <button type="button" className="btn sm" onClick={() => setMan({ v: 'goi' })}>{free ? 'Chọn gói khác' : 'Xem lại 3 gói'}</button>}
        </div>
        <DonHang r={r} goi={goi} lanDau={!doi && !daMua} ngay={ngay} setNgay={setNgay} buoi={buoi} setBuoi={setBuoi} ma={ma} setMa={setMa}
          hd={hd} setHd={setHd} khoaTra={!r.don} onXong={xong}
          dong={doi ? hang('Thuê bao', r.don) : <>
            {soMua > 0 && hang('Mua mới', soMua)}
            {soGiaHan > 0 && hang('Gia hạn', soGiaHan)}
          </>}
          duoiTong={cu && <>
            <p className="muted tbao-quydoi">
              Số ngày của gói {TEN_DAY_DU[cu]} còn lại của {soDoi} cửa hàng ({conHan.reduce((t, d) => t + d.con, 0).toLocaleString('vi-VN')} ngày) được quy đổi thành {hanSauDoi.reduce((t, d) => t + d.moiDoi, 0).toLocaleString('vi-VN')} ngày của gói {TEN_DAY_DU[goi]}.
            </p>
            <button type="button" className="tbao-lk tbao-link" aria-expanded={xemHan} onClick={() => setXemHan(!xemHan)}>{xemHan ? 'Ẩn bảng thời hạn mới' : 'Xem bảng thời hạn mới các cửa hàng'}</button>
            {xemHan && (
              <div className="tbao-cuon">
                <table className="tbl">
                  <thead><tr><th>Cửa hàng</th><th className="num">Còn lại gói {GOI[cu].ten}</th><th className="num">Quy đổi sang gói {GOI[goi].ten}</th><th>Hạn mới</th></tr></thead>
                  <tbody>{hanSauDoi.map(d => <tr key={d.id}><td>{d.ten}</td><td className="num">{d.con} ngày</td><td className="num">{d.moiDoi} ngày</td><td><b>{hanDoiGoi(d.moiDoi)}</b></td></tr>)}</tbody>
                </table>
              </div>
            )}
          </>} />
      </div>
    )
  }

  // ---- ghi chú khi đổi gói
  const ghiChu = !free && xem && (
    <div className="note" role="status"><span>
      <b>{xem === 'S' ? 'Chuyển về' : GOIS.indexOf(xem) > GOIS.indexOf(s.goi) ? 'Chuyển lên' : 'Chuyển sang'} {TEN_DAY_DU[xem]}</b><br />
      {xem === 'S' ? <>
        Gói Standard miễn phí, làm kế toán rút gọn cho hộ kinh doanh, doanh nghiệp.<br />
        Thời gian còn lại của gói {GOI[s.goi].ten} không được bảo lưu và không hoàn tiền.{s.goi === 'PR' && ' Sổ cũ chỉ xem.'}<br />
        Nếu đồng ý, vui lòng bấm <b>Xác nhận thay đổi</b>.
      </> : xem === 'PL' ? <>
        Gói Plus chỉ dành cho hộ kinh doanh áp dụng Thông tư 152/2025/TT-BTC hoặc doanh nghiệp siêu nhỏ áp dụng Thông tư 58/2026/TT-BTC.<br />
        Thời gian còn lại của gói Pro được quy đổi thành ngày sử dụng gói Plus.<br />
        Nếu đơn vị đáp ứng điều kiện trên, vui lòng bấm <b>Xác nhận thay đổi</b>.
      </> : <>
        Gói Pro dành cho doanh nghiệp làm kế toán theo Thông tư 133/2016/TT-BTC hoặc Thông tư 99/2025/TT-BTC; chế độ kế toán mới áp dụng theo mốc đầu năm.<br />
        Thời gian còn lại của gói Plus được quy đổi thành ngày sử dụng gói Pro.<br />
        Nếu đơn vị đã sẵn sàng, vui lòng bấm <b>Xác nhận thay đổi</b>.
      </>}
    </span></div>
  )

  return (
    <div className="page gtb-page ht-trang tbao">
      <h1 className="sr-only">{sc.ten || 'Gói thuê bao'}</h1>

      {man.v === 'train' && (
        <Training hdDau={hdMacDinh} onDong={moDs} onXong={(n, tien) => {
          set({ thueBao: luuTb({ ...tb, don: daMua ? [{ ngay: congNgay(0), nd: `Training ${n} buổi`, tien }, ...tb.don] : tb.don }) })
          toast('Thanh toán thành công (giả lập)', { phu: 'iPOS sẽ gọi lại để chốt giờ học.' })
          moDs()
        }} />
      )}
      {manDon}
      {man.v === 'goi' && <>
        <div><button type="button" className="btn sm" onClick={moDs}>← Danh sách cửa hàng</button></div>
        {free && <p className="tbao-nhac">Chọn gói cho <b>{chon.length} cửa hàng</b> đã tích.</p>}
        <CacGoi dangDung={s.goi} chon={xem} khoa={khoaPro} onChon={chonGoi} ghiChu={ghiChu} />
        {!free && xem && <div className="row"><button type="button" className="btn acc tbao-phai" onClick={xacNhanDoi}>Xác nhận thay đổi</button></div>}
      </>}

      {man.v === 'ds' && <>
        <section className="card tbao-hien" data-hd="hienTai">
          <GoiLogo g={s.goi} size={48} />
          <div className="tbao-hien-chu">
            <h2>{TEN_DAY_DU[s.goi]} · {dv.ten}</h2>
            <span className="muted">MST {dv.mst} · {cheDoHienTai(s).soHieu} · {dong.length} cửa hàng{thu && !daMua && ` · dùng thử còn ${thu.con} ngày (đến ${thu.den})`}</span>
          </div>
          <button type="button" className="btn" onClick={() => setMan({ v: 'train' })}><Icon n="book" className="ic sm" /> Đặt training</button>
        </section>

        <section className="card tbao-the" data-hd="hanCuaHang">
          <div className="row tbao-dau">
            <b><Icon n="store" className="ic sm" /> Danh sách cửa hàng</b>
            <div className="seg tbao-phai">
              {boLoc.map(([k, t]) => <button type="button" key={k} className={loc === k ? 'on' : ''} onClick={() => { setLoc(k); setHet(false) }}>{t} {dong.filter(locDong[k]).length}</button>)}
            </div>
          </div>
          <div className="tbao-cuon">
            <table className="tbl">
              <thead><tr>
                <th className="chk"><input type="checkbox" aria-label="Chọn tất cả cửa hàng đang hiện" checked={hien.length > 0 && hien.every(d => chon.includes(d.id))}
                  onChange={e => setChon(e.target.checked ? [...new Set([...chon, ...hien.map(d => d.id)])] : chon.filter(x => !hien.some(d => d.id === x)))} /></th>
                <th>Cửa hàng</th><th>Trạng thái</th><th>Tình trạng</th><th>Hạn dùng</th>
              </tr></thead>
              <tbody>
                {hien.map(d => {
                  const c = chon.includes(d.id)
                  return (
                    <tr key={d.id}>
                      <td className="chk"><input type="checkbox" aria-label={`Chọn ${d.ten}`} checked={c} onChange={() => setChon(c ? chon.filter(x => x !== d.id) : [...chon, d.id])} /></td>
                      <td>{d.ten}</td>
                      <td><span className={`chip ${TT[d.tt][1]}`}>{TT[d.tt][0]}</span></td>
                      <td>{free ? 'Vô thời hạn' : !d.han ? 'Chưa mua' : d.con < 0 ? <span className="chip err">Đã hết hạn</span>
                        : <span className={d.con <= NHAC_TRUOC ? 'chip warn' : ''}>Còn {d.con} ngày{d.tt === 'thu' && ' dùng thử'}</span>}</td>
                      <td>{d.han ?? <span className="muted">–</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="row tbao-dau">
            <span className="muted">Đang hiện {hien.length}/{loc2.length} cửa hàng</span>
            {loc2.length > SO_DONG && <button type="button" className="btn sm tbao-phai" aria-expanded={het} onClick={() => setHet(!het)}>{het ? 'Thu gọn' : `Xem tất cả ${loc2.length} cửa hàng`}</button>}
          </div>
          <div className="row tbao-dau tbao-mua" data-hd="giaHan">
            <span className="muted">{chon.length ? `Đã chọn ${chon.length} cửa hàng`
              : free && xem && xem !== 'S' ? `Tích cửa hàng để mua ${TEN_DAY_DU[xem]}`
              : `Tích cửa hàng để mua${free ? '' : ' hoặc gia hạn'}`}</span>
            <div className="tbao-nut tbao-phai">
              {canXuLy.length > 0 && <button type="button" className="btn" onClick={() => { setChon(canXuLy.map(d => d.id)); setLoc('all'); setHet(true) }}><Icon n="clock" className="ic sm" /> Chọn {canXuLy.length} cửa hàng cần gia hạn</button>}
              {!free && <button type="button" className="btn" onClick={() => setHoi(true)}>Thay đổi gói dịch vụ</button>}
              <button type="button" className={`btn${chon.length ? ' acc' : ''}`} disabled={!chon.length} onClick={() => {
                if (s.goi === 'S') setMan({ v: 'goi' })
                else moDon(s.goi)
              }}>{nhanNut}</button>
            </div>
          </div>
        </section>

        {free && <CacGoi dangDung="S" chon={xem} khoa={khoaPro} onChon={chonGoi} />}

        {!free && tb.don.length > 0 && (
          <details className="card tbao-the tbao-ls">
            <summary>
              <b><Icon n="receipt" className="ic sm" /> Lịch sử đơn hàng</b>
              <span className="muted">{tb.don.length} đơn · gần nhất {tb.don[0].ngay}, {tb.don[0].tien.toLocaleString('vi-VN')} đ</span>
            </summary>
            <div className="tbao-cuon">
              <table className="tbl">
                <thead><tr><th>Ngày</th><th>Nội dung</th><th className="num">Số tiền</th><th>Trạng thái</th></tr></thead>
                <tbody>
                  {tb.don.map((d, i) => <tr key={i}><td>{d.ngay}</td><td>{d.nd}</td><td className="num">{d.tien.toLocaleString('vi-VN')} đ</td><td><span className="chip ok">Đã thanh toán</span></td></tr>)}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </>}

      {hoi && (
        <div className="gtb-overlay" onClick={() => setHoi(false)}>
          <div className="card gtb-dialog" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="gtb-dialog-header"><h3 style={{ margin: 0, fontSize: 17 }}>Thay đổi gói dịch vụ</h3></div>
            <div className="gtb-dialog-body tbao-hoi">
              <p>Thay đổi gói dịch vụ áp dụng cho toàn bộ cửa hàng của <b>{dv.ten} - MST {dv.mst}</b>. Bạn có muốn tiếp tục không?</p>
            </div>
            <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={() => setHoi(false)}>Không tiếp tục</button>
              <button type="button" className="btn acc" onClick={() => { setHoi(false); setXem(null); setMan({ v: 'goi' }) }}>Tiếp tục</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
