// Màn hình Gói thuê bao (T119), bán theo cửa hàng (T1143, QD148): hạn từng cửa hàng, gia hạn, mua gói, mua thêm, training, nâng hạ gói
import { useState } from 'react'
import type { ScreenProps } from '../types'
import { useSession, donViHienTai, cheDoHienTai, dsCuaHang, dungThuDv, loaiHinhDv } from '../../app/session'
import { GOIS, GOI, type Goi } from '../../app/plan'
import { GIA, CHUOI_TU, NHAC_TRUOC, TEN_DAY_DU, congNgay, conNgay, hanMoi, thueBaoMau, tinhDon, type ThueBao } from '../../app/thue-bao'
import { Icon } from '../../ui/Icon'
import { GoiLogo } from '../../ui/GoiLogo'
import { BangDon, GhiChuChuoi, LinkSoSanh, LuongMua, NoiDungGoi, type DonXong, type KieuDon, type MaDaAp } from './DonThueBao'

const SO_DONG = 5
type Loc = 'all' | 'sap' | 'het'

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

  const dong = [
    ...cuaHang.map(c => ({ id: c.id, ten: c.ten })),
    ...Object.keys(tb.han).filter(k => k.startsWith('moi')).map((id, i) => ({ id, ten: `Cửa hàng chưa gắn ${i + 1}` })),
  ].map(c => {
    const han = tb.han[c.id]
    const con = han ? conNgay(han) : -1
    const tt: 'chua' | Loc | 'ok' = !han ? 'chua' : con < 0 ? 'het' : con <= NHAC_TRUOC ? 'sap' : 'ok'
    return { ...c, han, con, tt }
  })
  const dem = (t: string) => dong.filter(d => d.tt === t).length
  const co = dong.filter(d => d.tt === 'ok' || d.tt === 'sap').length
  const canXuLy = dong.filter(d => d.tt === 'sap' || d.tt === 'het')

  const [chon, setChon] = useState<string[]>([])
  const [loc, setLoc] = useState<Loc>('all')
  const [het, setHet] = useState(false)   // đã bấm Xem tất cả
  const [buoi, setBuoi] = useState(0)
  const [ma, setMa] = useState<MaDaAp>({ v1: '', v2: '' })
  const [luong, setLuong] = useState<{ kieu: KieuDon; goi: Goi } | null>(null)
  const [doiGoi, setDoiGoi] = useState<Goi | null>(null)

  const loc2 = dong.filter(d => loc === 'all' || d.tt === loc)
  const hien = het ? loc2 : loc2.slice(0, SO_DONG)
  const daChon = dong.filter(d => chon.includes(d.id))
  const chonMoi = daChon.filter(d => d.tt === 'het' || d.tt === 'chua').length
  const giaHan = { don: daChon.length, them: chonMoi, buoi, ma }
  const r = traPhi && s.goi !== 'S' ? tinhDon({ goi: s.goi, co, lanDau: false, ngay: 0, ...giaHan, ...ma }) : null

  const luuTb = (moi: ThueBao) => set({ thueBao: { ...s.thueBao, [s.donVi]: moi } })

  const xong = (d: DonXong) => {
    const nd = d.kieu === 'train' ? `Training ${d.buoi} buổi` : `${d.kieu === 'gia-han' ? 'Gia hạn' : d.kieu === 'them' ? 'Mua thêm' : 'Mua mới'} ${d.n} cửa hàng ${TEN_DAY_DU[d.goi]}`
    if (d.kieu === 'moi' && d.goi === 'S') {
      set({ goi: 'S' })
      toast('Đã bật iPOS Accounting Standard')
    } else {
      const han = { ...tb.han }
      if (d.kieu === 'gia-han') for (const id of chon) han[id] = hanMoi(han[id])
      else if (d.kieu !== 'train') {
        const trong = cuaHang.filter(c => !han[c.id] || conNgay(han[c.id]) < 0).map(c => c.id)
        let k = Object.keys(han).filter(x => x.startsWith('moi')).length
        for (let i = 0; i < d.n; i++) han[trong[i] ?? `moi${++k}`] = hanMoi()
      }
      const thueBao = { ...s.thueBao, [s.donVi]: { han, don: d.kieu === 'train' && !daMua ? tb.don : [{ ngay: congNgay(0), nd, tien: d.tien }, ...tb.don] } }
      if (d.kieu === 'moi') set({ goi: d.goi, thueBao, dungThu: { ...s.dungThu, [s.donVi]: '' } })
      else set({ thueBao })
      toast('Thanh toán thành công (giả lập)', { phu: d.kieu === 'train' ? 'iPOS sẽ gọi lại để chốt giờ học.' : nd })
    }
    setChon([]); setBuoi(0); setMa({ v1: '', v2: '' }); setLuong(null)
  }

  const moLuong = (kieu: KieuDon, goi: Goi = s.goi) => setLuong({ kieu, goi })
  const moMuaGoi = !daMua || s.goi === 'S'
  const giaHanNhanh = () => { setChon(canXuLy.map(d => d.id)); setLoc('all'); setHet(true) }
  const bamGoi = (g: Goi) => {
    if (GOIS.indexOf(g) > GOIS.indexOf(s.goi) && !traPhi) moLuong('moi', g)
    else setDoiGoi(g)
  }

  // Nâng, hạ gói (QD148): PL lên PR trả bù số ngày còn lại, PR về PL quy đổi ngày theo giá, về Standard mất ngày còn lại
  const hkdLenPro = doiGoi === 'PR' && loaiHinhDv(s, dv) === 'hkd'   // Pro chỉ cho doanh nghiệp
  const bac = (i: 0 | 1) => GIA.PR[i] - GIA.PL[i]
  const tienBu = Math.round(dong.reduce((t, d) => t + (d.con > 0 ? d.con : 0), 0) * bac(co >= CHUOI_TU ? 1 : 0) / 365)
  const xacNhanDoi = () => {
    const g = doiGoi!
    let han = tb.han
    let don = tb.don
    if (g === 'S') han = {}
    else if (g === 'PL' && s.goi === 'PR') {
      const i = co >= CHUOI_TU ? 1 : 0
      han = Object.fromEntries(Object.entries(tb.han).map(([k, v]) => [k, conNgay(v) > 0 ? congNgay(Math.floor(conNgay(v) * GIA.PR[i] / GIA.PL[i])) : v]))
    } else if (traPhi) don = [{ ngay: congNgay(0), nd: `Nâng lên ${TEN_DAY_DU[g]}`, tien: tienBu }, ...don]
    set({ goi: g, thueBao: { ...s.thueBao, [s.donVi]: { han, don } } })
    toast(`Đã chuyển đơn vị ${dv.viettat} sang gói ${GOI[g].ten}`)
    setDoiGoi(null); setChon([])
  }

  if (luong) return (
    <div className="page gtb-page ht-trang tbao">
      <LuongMua kieu={luong.kieu} goiDau={luong.goi} co={co} lanDau={!daMua} giaHan={luong.kieu === 'gia-han' ? giaHan : undefined}
        donVi={dv} hkd={loaiHinhDv(s, dv) === 'hkd'} onXong={xong} onDong={() => setLuong(null)} />
    </div>
  )

  return (
    <div className="page gtb-page ht-trang tbao">
      <h1 className="sr-only">{sc.ten || 'Gói thuê bao'}</h1>

      <section className="card tbao-hien" data-hd="hienTai">
        <GoiLogo g={s.goi} size={48} />
        <div className="tbao-hien-chu">
          <h2>{TEN_DAY_DU[s.goi]} · {dv.ten}</h2>
          <span className="muted">
            MST {dv.mst} · {cheDoHienTai(s).soHieu} · {dong.length} cửa hàng
            {traPhi && `: ${co - dem('sap')} đang hoạt động, ${dem('sap')} sắp hết hạn, ${dem('het')} đã hết hạn`}
            {thu && !daMua && ` · dùng thử còn ${thu.con} ngày (đến ${thu.den})`}
          </span>
          {!daMua && <span className="muted">MST chưa mua cửa hàng nào. Phải Mua gói trước khi Mua thêm cửa hàng.</span>}
        </div>
        <div className="tbao-nut" data-hd="giaHan">
          <button type="button" className={`btn${daMua ? '' : ' pri'}`} disabled={!moMuaGoi} title={moMuaGoi ? undefined : 'MST đã mua gói. Dùng Mua thêm cửa hàng.'}
            onClick={() => moLuong('moi', s.goi === 'S' ? 'PR' : s.goi)}><Icon n="sparkle" className="ic sm" /> Mua gói</button>
          <button type="button" className="btn" disabled={!traPhi} title={traPhi ? undefined : 'Phải Mua gói trước'}
            onClick={() => moLuong('them')}><Icon n="store" className="ic sm" /> Mua thêm cửa hàng</button>
          <button type="button" className="btn" onClick={() => moLuong('train')}><Icon n="book" className="ic sm" /> Đặt training</button>
          {canXuLy.length > 0 && traPhi && (
            <button type="button" className="btn acc" onClick={giaHanNhanh}><Icon n="clock" className="ic sm" /> Gia hạn {canXuLy.length} cửa hàng cần xử lý</button>
          )}
        </div>
      </section>

      {traPhi && <>
        <section className="card tbao-the" data-hd="hanCuaHang">
          <div className="row tbao-dau">
            <b><Icon n="calendar" className="ic sm" /> Hạn theo cửa hàng</b>
            <div className="seg tbao-phai">
              {([['all', 'Tất cả', dong.length], ['sap', 'Sắp hết hạn', dem('sap')], ['het', 'Đã hết hạn', dem('het')]] as const).map(([k, t, n]) =>
                <button type="button" key={k} className={loc === k ? 'on' : ''} onClick={() => { setLoc(k); setHet(false) }}>{t} {n}</button>)}
            </div>
          </div>
          <div className="tbao-cuon">
            <table className="tbl">
              <thead><tr>
                <th className="chk"><input type="checkbox" aria-label="Chọn tất cả cửa hàng đang hiện" checked={hien.length > 0 && hien.every(d => chon.includes(d.id))}
                  onChange={e => setChon(e.target.checked ? [...new Set([...chon, ...hien.map(d => d.id)])] : chon.filter(x => !hien.some(d => d.id === x)))} /></th>
                <th>Cửa hàng</th><th>Hết hạn</th><th>Trạng thái</th><th>Hạn mới nếu gia hạn</th>
              </tr></thead>
              <tbody>
                {hien.map(d => {
                  const c = chon.includes(d.id)
                  return (
                    <tr key={d.id}>
                      <td className="chk"><input type="checkbox" aria-label={`Chọn ${d.ten}`} checked={c} onChange={() => setChon(c ? chon.filter(x => x !== d.id) : [...chon, d.id])} /></td>
                      <td>{d.ten}</td>
                      <td>{d.han ?? '–'}</td>
                      <td>{d.tt === 'het' ? <span className="chip err">Chỉ xem</span> : d.tt === 'sap' ? <span className="chip warn">Còn {d.con} ngày</span>
                        : d.tt === 'chua' ? <span className="chip">Chưa mua</span> : <span className="chip ok">Đang hoạt động</span>}</td>
                      <td className={c ? '' : 'dim'}>{c ? <b>{hanMoi(d.han)}</b> : hanMoi(d.han)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="row tbao-dau">
            <span className="muted">Đang hiện {hien.length}/{loc2.length} cửa hàng{chon.length > 0 && ` · đã chọn ${chon.length}`}</span>
            {loc2.length > SO_DONG && <button type="button" className="btn sm tbao-phai" aria-expanded={het} onClick={() => setHet(!het)}>{het ? 'Thu gọn' : `Xem tất cả ${loc2.length} cửa hàng`}</button>}
          </div>
        </section>

        {r && daChon.length > 0 && s.goi !== 'S' && (
          <section className="card tbao-the">
            <b><Icon n="receipt" className="ic sm" /> Đơn gia hạn</b>
            <BangDon r={r} kieu="gia-han" goi={s.goi} ma={ma} onMa={m => setMa(cu => ({ ...cu, ...m }))}
              buoi={<input type="number" className="inp tbao-so" min={0} max={30} value={buoi} aria-label="Số buổi triển khai thêm"
                onChange={e => setBuoi(Math.min(30, Math.max(0, Math.floor(+e.target.value || 0))))} />} />
            <div className="row"><button type="button" className="btn acc tbao-phai" onClick={() => moLuong('gia-han')}><Icon n="bank" className="ic sm" /> Thanh toán</button></div>
          </section>
        )}
      </>}

      <section className="tbao-goi-khu" data-hd="cacGoi">
        <h3>Các gói iPOS Accounting</h3>
        <GhiChuChuoi />
        <div className="tbao-cac-goi">
          {GOIS.map(g => (
            <div key={g} className={`card tbao-goi${g === s.goi ? ' on' : ''}`}>
              <NoiDungGoi g={g} them={g === s.goi && <span className="chip info">Đang dùng</span>} />
              {g !== s.goi && (
                <button type="button" className={`btn tbao-chon${GOIS.indexOf(g) > GOIS.indexOf(s.goi) ? ' acc' : ''}`} onClick={() => bamGoi(g)}>
                  {GOIS.indexOf(g) > GOIS.indexOf(s.goi) ? 'Nâng gói' : 'Hạ gói'}
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="tbao-lienket">
          <LinkSoSanh />
          <a className="tbao-link tbao-phai" href="https://iposvni.gitbook.io/accounting/cau-hoi-thuong-gap/goi-tai-khoan" target="_blank" rel="noopener noreferrer">Một số câu hỏi thường gặp</a>
        </div>
      </section>

      {tb.don.length > 0 && (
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

      {doiGoi && (
        <div className="gtb-overlay" onClick={() => setDoiGoi(null)}>
          <div className="card gtb-dialog" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="gtb-dialog-header">
              <GoiLogo g={doiGoi} size={40} />
              <div>
                <h3 style={{ margin: 0, fontSize: 17 }}>{GOIS.indexOf(doiGoi) > GOIS.indexOf(s.goi) ? 'Nâng' : 'Hạ'} sang {TEN_DAY_DU[doiGoi]}</h3>
                <span className="muted">{dv.ten} · MST {dv.mst}</span>
              </div>
            </div>
            <div className="gtb-dialog-body tbao-hoi">
              {hkdLenPro ? <p>Gói Pro dành cho doanh nghiệp. Hộ kinh doanh lên doanh nghiệp thì tạo đơn vị theo MST mới.</p>
                : doiGoi === 'S' ? <p>{traPhi ? 'Số ngày còn lại sẽ mất, không hoàn tiền.' : 'Gói Standard miễn phí.'} {s.goi === 'PR' && 'Sổ cũ chỉ xem.'}</p>
                : doiGoi === 'PL' ? <p>Chỉ dành cho doanh nghiệp siêu nhỏ. Số ngày Pro còn lại quy đổi sang ngày Plus, không hoàn tiền. Sổ cũ chỉ xem.</p>
                : <p>Trả tiền bù cho số ngày còn lại: <b>{tienBu.toLocaleString('vi-VN')} đ</b> (giả lập). Mỗi cửa hàng giữ nguyên hạn. Chế độ kế toán đổi theo mốc đầu năm.</p>}
            </div>
            <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn" onClick={() => setDoiGoi(null)}>Huỷ bỏ</button>
              {!hkdLenPro && <button type="button" className="btn acc" onClick={xacNhanDoi}>Xác nhận</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
