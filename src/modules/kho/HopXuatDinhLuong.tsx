// Hộp thoại của danh sách Xuất kho bán hàng (T935): popup món chưa tạo xuất kho bán hàng, Tạo xuất kho bán hàng (xuất bổ sung / tạo lại toàn bộ).
// Mẫu: artifact "Xuất kho bán hàng" bản mẫu tương tác.
import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { dmy } from '../../ui/format'
import { CUA_HANG, HANG } from '../../data/mock'
import { ChonHaiCot } from '../../ui/ChonHaiCot'
import { Icon } from '../../ui/Icon'
import { Select } from '../../ui/Dropdown'
import { ChonKhoangNgay, docNgay, trongKhoang, type KhoangNgay } from '../../ui/ChonNgay'
import { monThieuXdl, phieuTaoLaiXdl, taoLaiXdl, xuatBoSungXdl, type LyDoXdl, type MonThieuXdl, type PhieuXdl } from './xuat-dinh-luong'

/** Chỗ sửa theo lý do, cùng bảng với tab Lỗi của chi tiết phiếu; mở ở tab mới để không mất danh sách */
export const NUT: Record<LyDoXdl['loai'], string> = { 1: 'Tạo công thức', 2: 'Khớp mã hàng', 3: 'Thêm ĐVT', 4: 'Mở công thức', 5: 'Tính giá vốn' }
export const diSua = (goi: string): Record<LyDoXdl['loai'], string> => {
  const congThuc = goi === 'PL' ? '/app/danh-muc/cong-thuc-che-bien' : '/app/kho/9-1-3'
  return { 1: congThuc, 2: '/app/danh-muc/1-2', 3: '/app/danh-muc/1-4', 4: congThuc, 5: '/app/kho/5-1-7' }
}

const nhomCua = (ma: string) => HANG.find(h => h.ma === ma)?.nhom ?? 'Khác'

function Khung({ tieuDe, onDong, rong, thanCls, children, chan }: { tieuDe: string; onDong?: () => void; rong?: number; thanCls?: string; children: React.ReactNode; chan?: React.ReactNode }) {
  return createPortal(
    <div className="xdl-phu" onMouseDown={e => { if (e.target === e.currentTarget) onDong?.() }}>
      <div className="xdl-hop" style={{ maxWidth: rong ?? 620 }} role="dialog" aria-modal="true" aria-label={tieuDe}>
        <div className="xdl-hop-d"><b>{tieuDe}</b>{onDong && <button type="button" className="icon-btn" aria-label="Đóng" onClick={onDong}><Icon n="x" className="ic sm" /></button>}</div>
        <div className={`xdl-hop-t${thanCls ? ` ${thanCls}` : ''}`}>{children}</div>
        {chan && <div className="xdl-hop-c">{chan}</div>}
      </div>
    </div>,
    document.body,
  )
}

/** Popup dải cảnh báo của danh sách Bán hàng POS: chứng từ chưa xuất kho bán hàng, ghi chú lý do chưa xuất (T1001, T1007) */
export function HopChuaXuatBh({ ds, goi, onDong, onMo, onTao }: { ds: { id: string; so: string; ngay: string; cn: string; lyDo: string }[]; goi: string; onDong: () => void; onMo: (id: string) => void; onTao?: (ids: string[]) => void }) {
  const [chon, setChon] = useState<Set<string>>(() => new Set())
  const tatCa = ds.length > 0 && ds.every(r => chon.has(r.id))
  const s = chon.size
  const doiTatCa = () => setChon(tatCa ? new Set() : new Set(ds.map(r => r.id)))
  const doiDong = (id: string) => setChon(prev => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  return (
    <Khung tieuDe="Chứng từ chưa xuất kho bán hàng" rong={1000} onDong={onDong}
      chan={
        <span className="xkbh-chan">
          <span className="xkbh-dem">Đã chọn {s}/{ds.length}</span>
          <span className="row">
            <button type="button" className="btn" onClick={onDong}>Hủy</button>
            <button type="button" className="btn pri" disabled={s === 0} onClick={() => onTao?.([...chon])}>
              {s > 0 ? `Tạo xuất kho BH (${s})` : 'Tạo xuất kho BH'}
            </button>
          </span>
        </span>
      }>
      <p className="dim" style={{ margin: '0 0 10px' }}>{goi === 'S' ? 'Hàng theo dõi tồn kho trong các chứng từ này chưa được trừ kho.' : 'Các món có công thức chế biến của các chứng từ này chưa được xuất kho.'} Tích chứng từ rồi bấm Tạo xuất kho BH.</p>
      <div className="xdl-hop-bang">
        <table className="tbl">
          <thead><tr>
            <th><input type="checkbox" checked={tatCa} aria-label="Chọn tất cả" onChange={doiTatCa} /></th>
            <th>Số chứng từ</th><th>Ngày</th><th>Cửa hàng</th><th>Ghi chú lý do chưa xuất</th>
          </tr></thead>
          <tbody>
            {ds.map(r => (
              <tr key={r.id} className={chon.has(r.id) ? 'xkbh-chon' : undefined}>
                <td><input type="checkbox" checked={chon.has(r.id)} aria-label={`Chọn ${r.so}`} onChange={() => doiDong(r.id)} /></td>
                <td><button type="button" className="ds-link-so" onClick={() => onMo(r.id)}>{r.so}</button></td>
                <td>{r.ngay}</td><td>{r.cn}</td><td className="xdl-loi">{r.lyDo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Khung>
  )
}

/** Modal tiến trình Tạo xuất kho BH ở danh sách Bán hàng POS (T1007, T1014): đếm từng hóa đơn, hoặc theo từng cửa hàng khi có ch; đang chạy thì không đóng được */
export function HopTienTrinhXkbh({ k, n, chay, boQua, lai, loi, ch, onDong, onXem }: { k: number; n: number; chay: boolean; boQua: number; lai: number; loi: { so: string; lyDo: string }[]; ch?: { ten: string; n: number }[]; onDong: () => void; onXem: () => void }) {
  const pt = n ? Math.round(k / n * 100) : 100
  let truoc = 0
  const dsCh = ch?.map(c => {
    const kCh = Math.max(0, Math.min(c.n, k - truoc))
    truoc += c.n
    const ptCh = c.n ? Math.round(kCh / c.n * 100) : 100
    const xongCh = kCh >= c.n
    return { ten: c.ten, n: c.n, kCh, ptCh, xongCh }
  })
  return (
    <Khung tieuDe={dsCh ? (chay ? 'Đang tạo xuất kho bán hàng…' : 'Đã tạo xong xuất kho bán hàng') : 'Tạo xuất kho bán hàng'} rong={520} onDong={chay ? undefined : onDong}
      chan={<>
        <button type="button" className="btn" disabled={chay} onClick={onDong}>Đóng</button>
        <button type="button" className="btn pri" disabled={chay} onClick={onXem}>Xem phiếu xuất kho</button>
      </>}>
      {dsCh ? (
        <>
          {dsCh.map(c => (
            <div key={c.ten} className="xkbh-tt" role="progressbar" aria-label={c.ten} aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.ptCh}>
              <div className="xkbh-tt-chu">
                <span>{c.ten}</span>
                <span className="dim">{c.xongCh ? `Xong · ${c.n} hoá đơn` : c.kCh > 0 ? `${c.kCh}/${c.n} hoá đơn` : 'Chờ'}</span>
              </div>
              <div className={`xkbh-tt-thanh${c.xongCh ? ' xong' : ''}`}><i style={{ width: `${c.ptCh}%` }} /></div>
            </div>
          ))}
          {!chay && (
            <div className="xkbh-kq">
              Đã tạo {n} hoá đơn vào phiếu xuất kho bán hàng của {dsCh.length} cửa hàng.{lai > 0 ? ` Ghi đè ${lai} phiếu cũ, giữ số chứng từ.` : ''}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="xkbh-tt" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pt}>
            <div className="xkbh-tt-chu"><span>Đã xong <b>{k}</b>/{n} hóa đơn</span><span className="dim">{pt}%</span></div>
            <div className="xkbh-tt-thanh"><i style={{ width: `${pt}%` }} /></div>
          </div>
          {!chay && lai > 0 && <p className="dim xkbh-tt-ghi">Tạo lại {lai} phiếu đã có, giữ số phiếu cũ</p>}
        </>
      )}
      {!chay && boQua > 0 && <p className="dim xkbh-tt-ghi">Bỏ qua {boQua} chứng từ không phát sinh</p>}
      {!chay && loi.length > 0 && <p className="xdl-loi xkbh-tt-ghi">{loi.length} chứng từ chưa xuất được: {loi[0].lyDo}</p>}
    </Khung>
  )
}

/** Hộp chọn cửa hàng và thời gian bán để tạo xuất kho bán hàng ở Bán hàng POS (T1014) */
export function HopChonXkbh({ cnMd, khoangMd, onDong, onTao }: { cnMd: string[]; khoangMd: KhoangNgay; onDong: () => void; onTao: (cn: string[], khoang: KhoangNgay) => void }) {
  const [cn, setCn] = useState<string[]>(cnMd)
  const [khoang, setKhoang] = useState<KhoangNgay>(khoangMd)
  const thieuCn = cn.length === 0
  return (
    <Khung tieuDe="Tạo xuất kho bán hàng" rong={640} thanCls="xkbh-chon-than" onDong={onDong}
      chan={<>
        <button type="button" className="btn" onClick={onDong}>Huỷ</button>
        <button type="button" className="btn pri" disabled={thieuCn} onClick={() => onTao(cn, khoang)}>Tạo xuất kho</button>
      </>}>
      <div className="xkbh-bang">
        <div className="xkbh-hang">
          <div className="xkbh-nhan">Cửa hàng <span className="xkbh-sao">*</span></div>
          <div className="xkbh-o">
            <ChonHaiCot chip ds={CUA_HANG.map(c => ({ v: c.id, t: c.ten }))} value={cn} onChange={setCn} nhan="Cửa hàng" goiY="Chọn cửa hàng" btnClass="ds-o-sel" />
          </div>
        </div>
        <div className="xkbh-hang">
          <div className="xkbh-nhan">Thời gian bán <span className="xkbh-sao">*</span></div>
          <div className="xkbh-o">
            <ChonKhoangNgay value={khoang} onChange={setKhoang} />
          </div>
        </div>
      </div>
      {thieuCn && <p className="xkbh-loi">Chọn ít nhất 1 cửa hàng.</p>}
    </Khung>
  )
}

/** Hỏi trước khi tạo lại phiếu Xuất kho bán hàng của chứng từ đã xuất kho (T1009) */
export function HopTaoLaiXkbh({ soLai, onDong, onDongY }: { soLai: number; onDong: () => void; onDongY: () => void }) {
  return (
    <Khung tieuDe="Tạo lại xuất kho bán hàng" rong={460} onDong={onDong}
      chan={<>
        <button type="button" className="btn" onClick={onDong}>Hủy</button>
        <button type="button" className="btn pri" onClick={onDongY}>Đồng ý</button>
      </>}>
      <p>{soLai} chứng từ đã có phiếu xuất kho bán hàng. Phiếu cũ sẽ bị xóa và tạo lại, giữ số phiếu cũ.</p>
    </Khung>
  )
}

/** Popup dải cảnh báo: món chưa có xuất kho bán hàng, cửa hàng liên quan, nút xử lý */
export function HopMonThieu({ ds, goi, onDong }: { ds: MonThieuXdl[]; goi: string; onDong: () => void }) {
  const sua = diSua(goi)
  return (
    <Khung tieuDe="Món chưa tạo xuất kho bán hàng" rong={1280} onDong={onDong}>
      {ds.length === 0
        ? <div className="empty"><b>Không còn món thiếu</b>Tất cả món đã tạo xuất kho bán hàng.</div>
        : (
          <div className="xdl-hop-bang">
            <table className="tbl">
              <thead><tr><th>Mã món</th><th>Tên món</th><th>Đơn vị tính</th><th>Cửa hàng</th><th>Lý do</th><th className="xdl-xu-ly">Xử lý</th></tr></thead>
              <tbody>
                {ds.map(m => (
                  <tr key={m.ma}>
                    <td className="code">{m.ma}</td>
                    <td>{m.ten}</td>
                    <td>{m.dvt}</td>
                    <td className="xdl-cua-hang" title={m.cn.join(', ')}>{m.cn.join(', ')}</td>
                    <td className="xdl-loi">{m.lyDo}</td>
                    <td className="xdl-xu-ly">{m.coCongThuc
                      ? <span className="chip ok">Đã có công thức</span>
                      : <a className="ds-link-so" href={`${location.href.split('#')[0]}#${sua[m.loai]}`} target="_blank" rel="noopener noreferrer">{NUT[m.loai]}</a>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </Khung>
  )
}

/** Hộp thoại Tạo xuất kho bán hàng. rows: toàn bộ phiếu của người dùng (đã lọc cửa hàng đang chọn). */
/** Việc tạo chạy nền sau khi xác nhận: màn danh sách hiện thanh tiến trình, chạy xong mới ghi thay đổi (T935) */
export interface ViecTaoXdl { ten: string; so: number; dieuKien: [string, string][]; mon: string[]; chay: () => string }

export function HopTaoXdl({ rows, dsCn, cnCoDinh, khoangMd, onDong, onTao }: { rows: PhieuXdl[]; dsCn: string[]; cnCoDinh?: string; khoangMd: KhoangNgay; onDong: () => void; onTao: (v: ViecTaoXdl) => void }) {
  const [che, setChe] = useState<'bs' | 'lai'>('bs')
  const [cn, setCn] = useState(cnCoDinh ?? '')
  const [khoang, setKhoang] = useState<KhoangNgay>(khoangMd)
  const [mo, setMo] = useState(false)
  const [chon, setChon] = useState<Set<string> | null>(null)   // null: dùng mặc định theo chế độ
  const [buoc, setBuoc] = useState<1 | 2>(1)
  const [nhom, setNhom] = useState<Set<string>>(new Set())   // nhóm món, rỗng là tất cả nhóm

  const trong = useMemo(() => rows.filter(r => (!cn || r.cn === cn) && trongKhoang(docNgay(r.ngay), khoang)), [rows, cn, khoang])
  // Món chọn được: món thiếu đã có công thức (bổ sung) hoặc mọi món có công thức trong phạm vi (tạo lại)
  const dsMonGoc = useMemo(() => {
    if (che === 'bs') return monThieuXdl(trong).map(m => ({ ma: m.ma, ten: m.ten, coCt: m.coCongThuc }))
    const mp = new Map<string, string>()
    trong.forEach(p => p.dong.forEach(m => { if (m.coCongThuc || m.choBoSung) mp.set(m.ma, m.ten) }))
    return [...mp].map(([ma, ten]) => ({ ma, ten, coCt: true })).sort((a, b) => a.ma.localeCompare(b.ma))
  }, [che, trong])
  const dsNhom = useMemo(() => [...new Set(dsMonGoc.map(m => nhomCua(m.ma)))].sort(), [dsMonGoc])
  // Nhóm món chỉ dùng khi tạo lại toàn bộ
  const nhomHieu = useMemo(() => new Set(che === 'lai' ? [...nhom].filter(n => dsNhom.includes(n)) : []), [che, nhom, dsNhom])
  const dsMon = useMemo(() => (nhomHieu.size ? dsMonGoc.filter(m => nhomHieu.has(nhomCua(m.ma))) : dsMonGoc), [dsMonGoc, nhomHieu])
  // Bổ sung: tích sẵn các món thiếu đã bổ sung công thức. Tạo lại: để trống
  const dangChon = useMemo(() => new Set([...(chon ?? (che === 'bs' ? new Set(dsMon.filter(m => m.coCt).map(m => m.ma)) : new Set<string>()))].filter(ma => dsMon.some(m => m.ma === ma))), [chon, che, dsMon])
  // Không chọn món nào nghĩa là tất cả món trong phạm vi
  const maChon = dangChon.size ? [...dangChon] : dsMon.map(m => m.ma)
  const setChon2 = new Set(maChon)
  const tatCaMon = dangChon.size === 0 && nhomHieu.size === 0   // không chọn món: tạo lại mọi phiếu trong phạm vi
  const nXoa = che === 'lai' ? phieuTaoLaiXdl(trong, maChon, tatCaMon).length : 0
  const nBoSung = che === 'bs' ? trong.filter(p => p.dong.some(m => (m.choBoSung || (m.lyDo && m.lyDo.loai <= 4)) && setChon2.has(m.ma))).length : 0
    const duocLam = maChon.length > 0 && (che === 'bs' ? nBoSung > 0 : nXoa > 0)

  const lam = () => {
    const dieuKien: [string, string][] = [
      ['Chế độ', che === 'bs' ? 'Xuất bổ sung món còn thiếu' : 'Tạo lại toàn bộ'],
      ['Cửa hàng', cn || 'Tất cả cửa hàng'],
      ['Thời gian', `${dmy(khoang.tu)} - ${dmy(khoang.den)}`],
      ...(che === 'lai' ? [['Nhóm món', nhomHieu.size ? [...nhomHieu].join(', ') : 'Tất cả nhóm'] as [string, string]] : []),
      ['Món', dangChon.size ? `${dangChon.size} món` : 'Tất cả món'],
    ]
    const mon = maChon.map(ma => `${ma} - ${dsMon.find(m => m.ma === ma)?.ten ?? ''}`)
    onTao(che === 'bs'
      ? { ten: 'Đang tạo bổ sung xuất kho bán hàng', so: nBoSung, dieuKien, mon, chay: () => { xuatBoSungXdl(trong, maChon); return `Đã xuất bổ sung ${maChon.length} món.` } }
      : { ten: 'Đang tạo lại toàn bộ xuất kho bán hàng', so: nXoa, dieuKien, mon, chay: () => { taoLaiXdl(trong, maChon, tatCaMon); return `Đã tạo lại ${maChon.length} món.` } })
    onDong()
  }

  if (buoc === 2) {
    const tenChe = che === 'bs' ? 'tạo bổ sung' : 'tạo lại toàn bộ'
    return (
      <Khung tieuDe={`Xác nhận ${tenChe}`} chan={<>
        <button type="button" className="btn" onClick={() => setBuoc(1)}>Quay lại</button>
        <button type="button" className={`btn ${che === 'lai' ? 'xdl-nut-xoa' : 'pri'}`} onClick={lam}>Tạo xuất kho bán hàng</button>
      </>}>
        <div className={che === 'lai' ? 'xdl-xoa' : 'xdl-hoi'}>
          <Icon n="alert" className="ic sm" />
          <div>
            <p>Bạn có chắc chắn muốn {tenChe} xuất kho bán hàng từ ngày <b>{dmy(khoang.tu)}</b> đến ngày <b>{dmy(khoang.den)}</b> cho {cn ? <>cửa hàng <b>{cn}</b></> : <b>tất cả cửa hàng</b>}, <b>{tatCaMon ? 'toàn bộ các món ăn' : dangChon.size ? `${maChon.length} món` : `nhóm ${[...nhomHieu].join(', ')}`}</b>?</p>
          </div>
        </div>
      </Khung>
    )
  }

  return (
    <Khung tieuDe="Tạo xuất kho bán hàng" onDong={onDong} chan={<>
      <button type="button" className="btn" onClick={onDong}>Huỷ</button>
      <button type="button" className="btn pri" disabled={!duocLam} onClick={() => setBuoc(2)}>Xác nhận</button>
    </>}>
      <div className="xdl-che">
        <label className={che === 'bs' ? 'on' : ''}><input type="radio" name="xdl-che" checked={che === 'bs'} onChange={() => { setChe('bs'); setChon(null) }} />Xuất bổ sung món còn thiếu</label>
        <label className={che === 'lai' ? 'on' : ''}><input type="radio" name="xdl-che" checked={che === 'lai'} onChange={() => { setChe('lai'); setChon(null) }} />Tạo lại toàn bộ</label>
      </div>
      <div className="xdl-luoi3">
        <label className="xdl-o"><span>Cửa hàng</span>
          <Select className="ds-o-sel" value={cn} disabled={Boolean(cnCoDinh)} aria-label="Cửa hàng" onChange={e => { setCn(e.target.value); setChon(null) }}>
            <option value="">Tất cả cửa hàng</option>
            {dsCn.map(c => <option key={c} value={c}>{c}</option>)}
          </Select>
        </label>
        <div className="xdl-o"><span>Thời gian</span><ChonKhoangNgay value={khoang} onChange={k => { setKhoang(k); setChon(null) }} /></div>
      </div>
      {che === 'lai' && (
        <div className="xdl-o"><span>Nhóm món</span>
          <ChonHaiCot chip ds={dsNhom.map(n => ({ v: n }))} value={[...nhomHieu]} onChange={v => { setNhom(new Set(v)); setChon(null) }} nhan="Nhóm món" goiY="Chọn nhóm món" btnClass="ds-o-sel" />
        </div>
      )}
      <div className="xdl-o"><span>Món</span>
        <ChonHaiCot chip ds={dsMon.map(m => ({ v: m.ma, t: m.ten, ma: m.ma }))} value={[...dangChon]} onChange={v => setChon(new Set(v))} nhan="Món" goiY="Chọn món" btnClass="ds-o-sel" />
      </div>
    </Khung>
  )
}
