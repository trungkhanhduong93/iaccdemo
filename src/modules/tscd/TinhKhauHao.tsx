// Màn Tính khấu hao TSCĐ (7.1.3, T1127 / G8): tính và xoá khấu hao theo từng cửa hàng từng tháng.
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import type { ScreenProps } from '../types'
import { useSession } from '../../app/session'
import { CUA_HANG, KY_MO, kyTruoc, type CuaHang } from '../../data/mock'
import { daKhoaSoPh } from '../../app/khoa-so'
import type { KyTs } from '../../data/tai-san'
import { MAN_CTK } from '../tong-hop/ket-chuyen/sinh'
import { apKhoPhieu } from '../../ui/generic/daXoa'
import { Card } from '../../ui/Page'
import { Icon } from '../../ui/Icon'
import { Select } from '../../ui/Dropdown'
import { ChipTrangThai, type Chip } from '../../ui/LocNangCao'
import { money } from '../../ui/format'
import {
  lanTinh,
  loiTinh,
  loiXoa,
  thangTinhMoiNhat,
  theCuaCh,
  useTaiSan,
} from './kho-ts'
import { ketQuaThang, tinhKhauHao, xoaKhauHao, type KqTinh } from './sinh-kh'

const DS_NAM = [2026, 2025, 2024]

const pad2 = (n: number) => String(n).padStart(2, '0')
const kySo = (k: KyTs) => k.nam * 12 + k.thang
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
const tenCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id

function ngayCuoiThang(k: KyTs): string {
  const d = new Date(k.nam, k.thang, 0).getDate()
  return `${pad2(d)}/${pad2(k.thang)}/${k.nam}`
}

function mocLuc(luc: string): string {
  const [ngay = '', gio = '00:00:00'] = luc.split(' ')
  const [d = '01', m = '01', y = '1970'] = ngay.split('/')
  return `${y}-${m}-${d} ${gio}`
}

function thongTinPhieuKh(k: KyTs, ch: string): { so: string; tien: number } | undefined {
  const lt = lanTinh(k, ch)
  if (!lt) return undefined
  const id = `tskh-${k.nam}-${pad2(k.thang)}-${ch}-1`
  const phieu = apKhoPhieu(MAN_CTK, []).find(r => r.id === id)
  if (phieu) return { so: String(phieu.so ?? ''), tien: Number(phieu.tien ?? 0) }
  const idx = CUA_HANG.findIndex(c => c.id === ch)
  const so = `KH${String(k.nam).slice(-2)}${pad2(k.thang)}-${pad2(idx >= 0 ? idx + 1 : 9).padStart(4, '0')}`
  const { du } = theCuaCh(k, ch)
  const tien = du.filter(x => lt.the.includes(x.ts.ma)).reduce((a, x) => a + x.tien, 0)
  return { so, tien }
}

interface DongThang {
  k: KyTs
  canTinh: CuaHang[]
  xong: CuaHang[]
  chua: CuaHang[]
  daTinh: boolean
  tongThe: number
  soThieu: number
  soSot: number
  ai: string
  luc: string
  coTheTinh: boolean
  coTheXoa: boolean
  lyDoChan: string
}

function tomTatThang(k: KyTs, chsXem: CuaHang[]): DongThang | null {
  const canTinh: CuaHang[] = []
  const xong: CuaHang[] = []
  const chua: CuaHang[] = []
  let coTheNao = false
  const theDaTinh = new Set<string>()   // thẻ điều chuyển giữa tháng nằm ở hai cửa hàng, chỉ đếm một
  let soThieu = 0
  let soSot = 0
  let moiNhatLuc = ''
  let ai = ''
  let luc = ''

  for (const c of chsXem) {
    const { du, thieu, sot } = theCuaCh(k, c.id)
    const lt = lanTinh(k, c.id)
    if (du.length > 0 || thieu.length > 0 || lt) coTheNao = true
    soThieu += thieu.length
    soSot += sot.length
    if (du.length > 0) canTinh.push(c)
    if (lt) {
      xong.push(c)
      lt.the.forEach(m => theDaTinh.add(m))
      const moc = mocLuc(lt.luc)
      if (!moiNhatLuc || moc >= moiNhatLuc) {
        moiNhatLuc = moc
        ai = lt.ai
        luc = lt.luc
      }
    } else if (du.length > 0) {
      chua.push(c)
    }
  }

  if (!coTheNao) return null

  const dsKiemTinh = canTinh.length > 0 ? canTinh : xong
  const coTheTinh = dsKiemTinh.some(c => !loiTinh(k, c.id))
  // Vướng phiếu tháng sau thì vẫn mở hộp để thấy phải huỷ phiếu nào
  const coTheXoa = xong.some(c => { const l = loiXoa(k, c.id); return !l || l.startsWith('Huỷ phiếu') })

  let lyDoChan = ''
  if (!coTheTinh && !coTheXoa) {
    const dsKhoa = dsKiemTinh.length > 0 ? dsKiemTinh : chsXem
    const ngayCuoi = ngayCuoiThang(k)
    const khoaHet = dsKhoa.length > 0 && dsKhoa.every(c => daKhoaSoPh(ngayCuoi, c.id, ['ts']))
    if (khoaHet) {
      lyDoChan = 'Đã khoá sổ'
    } else {
      const moiNhat = thangTinhMoiNhat()
      const truoc = kyTruoc(k)
      if (kySo(moiNhat) > kySo(k)) {
        lyDoChan = `Xoá tháng ${fmtKy(moiNhat)} trước`
      } else if (dsKiemTinh.some(c => loiTinh(k, c.id)?.startsWith('Tính khấu hao'))) {
        lyDoChan = `Tính tháng ${fmtKy(truoc)} trước`
      } else if (canTinh.length === 0 && soThieu > 0) {
        lyDoChan = 'Chưa đủ thông tin'
      }
    }
  }

  return {
    k,
    canTinh,
    xong,
    chua,
    daTinh: chua.length === 0 && soSot === 0 && (canTinh.length > 0 || xong.length > 0),
    tongThe: theDaTinh.size,
    soThieu,
    soSot,
    ai,
    luc,
    coTheTinh,
    coTheXoa,
    lyDoChan,
  }
}

type HopChon = { loai: 'tinh' | 'xoa'; k: KyTs }

export function TinhKhauHao({ sc: _sc, mod: _mod }: ScreenProps) {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const { ban } = useTaiSan()
  const [khoaLan, setKhoaLan] = useState(0)
  const [nam, setNam] = useState(KY_MO.nam)
  const [chLoc, setChLoc] = useState('')
  const [loc, setLoc] = useState('all')
  const [hopChon, setHopChon] = useState<HopChon | null>(null)
  const [kqHop, setKqHop] = useState<KqTinh | null>(null)

  useEffect(() => {
    const on = () => setKhoaLan(x => x + 1)
    window.addEventListener('iacc-khoa-so', on)
    return () => window.removeEventListener('iacc-khoa-so', on)
  }, [])

  const chsXem = useMemo(
    () => (chLoc ? CUA_HANG.filter(c => c.id === chLoc) : CUA_HANG),
    [chLoc],
  )

  const dsThang = useMemo(() => {
    const maxThang = nam === KY_MO.nam ? KY_MO.thang : nam > KY_MO.nam ? 0 : 12
    const kq: DongThang[] = []
    for (let m = maxThang; m >= 1; m--) {
      const dong = tomTatThang({ thang: m, nam }, chsXem)
      if (dong) kq.push(dong)
    }
    return kq
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nam, chsXem, ban, khoaLan])

  const soDa = dsThang.filter(d => d.daTinh).length
  const chips: Chip[] = [
    { k: 'all', ten: 'Tất cả', mau: 'var(--blue)', so: dsThang.length },
    { k: 'chua', ten: 'Chưa tính khấu hao', mau: 'var(--amber)', so: dsThang.length - soDa },
    { k: 'da', ten: 'Đã tính khấu hao', mau: 'var(--green)', so: soDa },
  ]

  const hien = dsThang.filter(d => loc === 'all' || (loc === 'da' ? d.daTinh : !d.daTinh))

  const moKetQua = (k: KyTs) => {
    const kq = ketQuaThang(k)
    if (!chLoc) {
      setKqHop(kq)
      return
    }
    setKqHop({
      k,
      tinh: kq.tinh.filter(r => r.ch === chLoc),
      thieu: kq.thieu.filter(r => r.ch === chLoc),
    })
  }

  return (
    <div className="page page-kh">
      <div className="kh-note">
        <Icon n="info" kieu="net" className="ic sm" />
        <span>
          Tính lần lượt từng tháng, mỗi cửa hàng một chứng từ. Muốn xoá thì xoá từ tháng mới nhất về trước. Tháng đã khoá sổ không tính, không xoá được.
        </span>
      </div>
      <Card pad={false}>
        <div className="kh-loc" data-hd="loc">
          <ChipTrangThai ds={chips} chon={loc} onChon={setLoc} />
          <span className="grow" />
          <Select
            aria-label="Năm"
            className="ks-nam"
            value={String(nam)}
            onChange={e => setNam(Number(e.target.value))}
            ds={DS_NAM.map(n => ({ v: String(n), t: `Năm ${n}` }))}
          />
          <Select
            aria-label="Cửa hàng"
            className="ks-ch"
            value={chLoc}
            onChange={e => setChLoc(e.target.value)}
            ds={[{ v: '', t: 'Tất cả cửa hàng' }, ...CUA_HANG.map(c => ({ v: c.id, t: c.ten }))]}
          />
        </div>
        <table className="tbl ke-doc kh-bang" data-hd="bang">
          <thead>
            <tr>
              <th className="kh-stt">#</th>
              <th>Tháng</th>
              <th>Trạng thái</th>
              <th>Cửa hàng đã tính</th>
              <th>Số thẻ TSCĐ</th>
              <th>Người tính</th>
              <th>Thời gian tính KH</th>
              <th className="kh-hd">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {hien.map((d, i) => {
              const laKyMo = d.k.thang === KY_MO.thang && d.k.nam === KY_MO.nam
              return (
                <tr key={kySo(d.k)} className={laKyMo ? 'kh-dang' : undefined}>
                  <td className="kh-stt dim">{i + 1}</td>
                  <td><b>Tháng {d.k.thang}</b></td>
                  <td>
                    <span className={`chip ${d.daTinh ? 'ok' : 'warn'}`}>
                      {d.daTinh ? 'Đã tính khấu hao' : 'Chưa tính khấu hao'}
                    </span>
                  </td>
                  <td>
                    <div>{d.xong.length}/{d.canTinh.length}</div>
                    {d.xong.length > 0 && d.chua.length > 0 && (
                      <div className="kh-con">còn {d.chua.map(c => c.ngan).join(', ')}</div>
                    )}
                  </td>
                  <td>
                    {d.xong.length > 0 && (
                      <button
                        type="button"
                        className="ds-link-so"
                        title="Xem số tiền, chứng từ từng cửa hàng"
                        onClick={() => moKetQua(d.k)}
                      >
                        {d.tongThe}
                      </button>
                    )}
                    {d.soThieu > 0 && (
                      <button type="button" className="kh-the-loi" onClick={() => moKetQua(d.k)}>
                        {d.soThieu} thẻ thiếu thông tin
                      </button>
                    )}
                    {d.soSot > 0 && (
                      <button type="button" className="kh-the-loi" onClick={() => moKetQua(d.k)}>
                        {d.soSot} thẻ chưa tính
                      </button>
                    )}
                  </td>
                  <td>{d.ai}</td>
                  <td className="dim">{d.luc}</td>
                  <td className="kh-hd">
                    {(d.coTheTinh || d.coTheXoa) ? (
                      <>
                        {d.coTheTinh && (
                          <button
                            type="button"
                            className={`btn sm${d.chua.length > 0 ? ' acc' : ''}`}
                            onClick={() => setHopChon({ loai: 'tinh', k: d.k })}
                          >
                            {d.chua.length > 0 ? 'Tính khấu hao' : 'Tính lại'}
                          </button>
                        )}
                        {d.coTheXoa && (
                          <button
                            type="button"
                            className="btn sm kh-xoa"
                            onClick={() => setHopChon({ loai: 'xoa', k: d.k })}
                          >
                            Xoá khấu hao
                          </button>
                        )}
                      </>
                    ) : (
                      <small className="muted">{d.lyDoChan}</small>
                    )}
                  </td>
                </tr>
              )
            })}
            {!hien.length && (
              <tr>
                <td colSpan={8} className="dim ks-trong">Không có tháng nào</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {hopChon && (
        <HopChonCh
          loai={hopChon.loai}
          k={hopChon.k}
          chLoc={chLoc}
          onDong={() => setHopChon(null)}
          onTinh={chs => {
            tinhKhauHao(hopChon.k, chs, s.cheDo, s.ten)
            const k = hopChon.k
            setHopChon(null)
            moKetQua(k)
          }}
          onXoa={chs => {
            const k = hopChon.k
            const daXoa = xoaKhauHao(k, chs, s.ten)
            setHopChon(null)
            toast(`Đã xoá khấu hao tháng ${fmtKy(k)} của ${daXoa.length} cửa hàng.`)
          }}
        />
      )}

      {kqHop && (
        <HopKetQua
          kq={kqHop}
          coTheTinhLai={chsXem.some(c => !loiTinh(kqHop.k, c.id))}
          onDong={() => setKqHop(null)}
          onTinhLai={() => {
            const k = kqHop.k
            setKqHop(null)
            setHopChon({ loai: 'tinh', k })
          }}
          onMoCt={id => {
            setKqHop(null)
            nav(`/app/tong-hop/chung-tu-khac/${id}`)
          }}
          onSuaThe={ma => {
            setKqHop(null)
            nav(`/app/tscd/7-1-1/${ma}`)
          }}
        />
      )}
    </div>
  )
}

interface MucCh {
  c: CuaHang
  duoc: boolean
  phu: string
  daTinh: boolean
  soThe: number
  tien: number
}

function HopChonCh({
  loai,
  k,
  chLoc,
  onDong,
  onTinh,
  onXoa,
}: {
  loai: 'tinh' | 'xoa'
  k: KyTs
  chLoc: string
  onDong: () => void
  onTinh: (chs: string[]) => void
  onXoa: (chs: string[]) => void
}) {
  const laXoa = loai === 'xoa'
  const ngayCuoi = ngayCuoiThang(k)

  const dsMuc = useMemo<MucCh[]>(() => {
    const kq: MucCh[] = []
    for (const c of CUA_HANG) {
      const { du, thieu, sot } = theCuaCh(k, c.id)
      const lt = lanTinh(k, c.id)
      if (laXoa) {
        if (!lt) continue
        const info = thongTinPhieuKh(k, c.id)
        const tien = info?.tien ?? 0
        const so = info?.so ?? ''
        const khoa = daKhoaSoPh(ngayCuoi, c.id, ['ts'])
        const err = loiXoa(k, c.id)
        const duoc = !khoa && !err
        const phu = khoa
          ? `Đã tính ${money(tien)} · ${so} · Đã khoá sổ`
          : err
            ? `Đã tính ${money(tien)} · ${so} · ${err}`
            : `Đã tính ${money(tien)} · ${so}`
        kq.push({ c, duoc, phu, daTinh: true, soThe: lt.the.length, tien })
      } else {
        if (du.length === 0 && thieu.length === 0 && !lt) continue
        const khoa = daKhoaSoPh(ngayCuoi, c.id, ['ts'])
        const err = loiTinh(k, c.id)
        const duoc = !khoa && !err && (du.length > 0 || thieu.length > 0 || Boolean(lt))
        const info = lt ? thongTinPhieuKh(k, c.id) : undefined
        const daTinhStr = info ? `Đã tính ${money(info.tien)} · ${info.so}` : ''
        let phu = ''
        if (khoa) {
          phu = daTinhStr ? `${daTinhStr} · Đã khoá sổ` : 'Đã khoá sổ'
        } else if (err) {
          phu = daTinhStr ? `${daTinhStr} · ${err}` : err
        } else if (lt) {
          phu = sot.length > 0 ? `${daTinhStr} · ${sot.length} thẻ chưa tính` : daTinhStr
        } else if (du.length > 0) {
          phu = `${du.length} thẻ · Chưa tính`
        } else {
          phu = `${thieu.length} thẻ thiếu thông tin`
        }
        kq.push({
          c,
          duoc,
          phu,
          daTinh: Boolean(lt),
          soThe: lt ? lt.the.length : du.length,
          tien: info?.tien ?? 0,
        })
      }
    }
    return kq
  }, [k, laXoa, ngayCuoi])

  const [tim, setTim] = useState('')
  const [chon, setChon] = useState<string[]>(() => {
    if (laXoa) return []
    const duocDs = dsMuc.filter(m => m.duoc)
    if (chLoc && duocDs.some(m => m.c.id === chLoc)) return [chLoc]
    const uuTien = duocDs.filter(m => !lanTinh(k, m.c.id) || theCuaCh(k, m.c.id).sot.length > 0)
    return (uuTien.length > 0 ? uuTien : duocDs).map(m => m.c.id)
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong])

  const dsHien = useMemo(() => {
    const q = tim.trim().toLowerCase()
    if (!q) return dsMuc
    return dsMuc.filter(
      m => m.c.ten.toLowerCase().includes(q) || m.c.ngan.toLowerCase().includes(q) || m.c.id.toLowerCase().includes(q),
    )
  }, [dsMuc, tim])

  const chonSet = new Set(chon)
  const mucDaChon = dsMuc.filter(m => chonSet.has(m.c.id))
  const coTinhLai = !laXoa && mucDaChon.some(m => m.daTinh)
  const tongTheXoa = mucDaChon.reduce((a, m) => a + m.soThe, 0)
  const tongTienXoa = mucDaChon.reduce((a, m) => a + m.tien, 0)

  const chonTatCa = () => {
    const them = dsHien.filter(m => m.duoc).map(m => m.c.id)
    setChon(Array.from(new Set([...chon, ...them])))
  }

  const xoaLuaChon = () => {
    if (!tim.trim()) {
      setChon([])
      return
    }
    const an = new Set(dsHien.map(m => m.c.id))
    setChon(prev => prev.filter(id => !an.has(id)))
  }

  const tieuDe = `${laXoa ? 'Xoá' : 'Tính'} khấu hao tháng ${fmtKy(k)}`

  let luuY = ''
  if (chon.length === 0) {
    luuY = 'Chọn ít nhất một cửa hàng.'
  } else if (laXoa) {
    luuY = `Xoá ${chon.length} chứng từ, ${money(tongTienXoa)} của ${tongTheXoa} thẻ. Hao mòn luỹ kế lùi về tháng ${fmtKy(kyTruoc(k))}. Muốn có lại thì bấm Tính khấu hao.`
  } else {
    luuY = `Mỗi cửa hàng một chứng từ ngày ${ngayCuoi}.`
    if (coTinhLai) luuY += ' Cửa hàng đã tính sẽ được cập nhật chứng từ cũ, không tạo thêm.'
  }

  return createPortal(
    <div
      className="overlay hdb-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={tieuDe}
      onMouseDown={e => {
        if (e.target === e.currentTarget) onDong()
      }}
    >
      <div className="hdb-hop kh-hop">
        <header className="hdb-dau">
          <div className="hdb-ic-wrap">
            <Icon n={laXoa ? 'trash' : 'refresh'} className="ic sm" />
          </div>
          <div className="hdb-dau-chu">
            <div className="hdb-tieu-de">{tieuDe}</div>
            <div className="hdb-phu">
              {laXoa
                ? 'Chọn cửa hàng cần xoá khấu hao của tháng này.'
                : 'Chọn cửa hàng cần tính. Tính xong lưu chứng từ luôn.'}
            </div>
          </div>
          <button type="button" className="icon-btn hdb-dong" title="Đóng (Esc)" aria-label="Đóng" onClick={onDong}>
            <Icon n="x" />
          </button>
        </header>

        <div className="hdb-than">
          <div className="hdb-muc">
            <div className="hdb-ds-khoi">
              <div className="hdb-ds-dau">
                <div className="hdb-nhan">{laXoa ? 'Cửa hàng xoá khấu hao' : 'Cửa hàng tính khấu hao'}</div>
                <button type="button" className="hdb-nut-chu" disabled={chon.length === 0} onClick={xoaLuaChon}>
                  Xoá lựa chọn
                </button>
              </div>
              <div className="hdb-tim-o">
                <Icon n="search" className="ic sm hdb-tim-ic" />
                <input
                  type="text"
                  className="hdb-tim-inp"
                  placeholder="Tìm theo tên hoặc mã cửa hàng…"
                  value={tim}
                  onChange={e => setTim(e.target.value)}
                />
              </div>
              <div className="hdb-thong-ke">
                <span className="hdb-so-luong">Tổng đã chọn {chon.length}</span>
                <button
                  type="button"
                  className="hdb-nut-chu"
                  disabled={!dsHien.some(m => m.duoc)}
                  onClick={chonTatCa}
                >
                  Chọn tất cả
                </button>
              </div>
              <div className="hdb-ds-cuon">
                {dsHien.map(m => {
                  const daChon = chonSet.has(m.c.id)
                  return (
                    <label
                      key={m.c.id}
                      className={`hdb-the${daChon ? ' on' : ''}${!m.duoc ? ' mo' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={daChon}
                        disabled={!m.duoc}
                        onChange={() => {
                          setChon(prev =>
                            daChon ? prev.filter(x => x !== m.c.id) : [...prev, m.c.id],
                          )
                        }}
                      />
                      <div className="hdb-the-tt">
                        <div className="hdb-the-ten">{m.c.ten}</div>
                        <div className="hdb-the-ma">{m.phu}</div>
                      </div>
                    </label>
                  )
                })}
                {dsHien.length === 0 && <div className="hdb-trong">Không tìm thấy kết quả phù hợp</div>}
              </div>
            </div>
          </div>
          <div className="hdb-luu-y">{luuY}</div>
        </div>

        <footer className="hdb-chan">
          <div className="hdb-chan-hang" style={{ justifyContent: 'flex-end' }}>
            <div className="hdb-chan-phai">
              <button type="button" className="btn hdb-nut-huy" onClick={onDong}>
                Huỷ bỏ
              </button>
              <button
                type="button"
                className={`btn ${laXoa ? 'danger' : 'pri'} hdb-nut-chinh`}
                disabled={chon.length === 0}
                onClick={() => {
                  const theoThuTu = CUA_HANG.map(c => c.id).filter(id => chonSet.has(id))
                  if (laXoa) onXoa(theoThuTu)
                  else onTinh(theoThuTu)
                }}
              >
                {laXoa ? 'Xoá khấu hao' : coTinhLai ? 'Tính lại' : 'Tính khấu hao'}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  )
}

function HopKetQua({
  kq,
  coTheTinhLai,
  onDong,
  onTinhLai,
  onMoCt,
  onSuaThe,
}: {
  kq: KqTinh
  coTheTinhLai: boolean
  onDong: () => void
  onTinhLai: () => void
  onMoCt: (id: string) => void
  onSuaThe: (ma: string) => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDong()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDong])

  const coLoi = kq.thieu.length > 0
  const tongThe = kq.tinh.reduce((a, r) => a + r.soThe, 0)
  const soTheKhac = new Set(kq.tinh.flatMap(r => lanTinh(kq.k, r.ch)?.the ?? [])).size   // không đếm hai lần thẻ điều chuyển
  const tongTien = kq.tinh.reduce((a, r) => a + r.tien, 0)

  return createPortal(
    <div
      className="overlay tb-nen"
      role="alertdialog"
      aria-modal="true"
      aria-label="Kết quả tính khấu hao"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onDong()
      }}
    >
      <div className={`tb tb-kq ${coLoi ? 'tb-canh-bao' : 'tb-xong'}`}>
        <div className="tb-keo" aria-hidden="true" />
        <div className="tb-dau">
          <span className="tb-ic" aria-hidden="true">
            <Icon n={coLoi ? 'alert' : 'check'} kieu="net" />
          </span>
          <div className="tb-chu">
            <div className="tb-nhan">{coLoi ? 'Tính xong, còn thẻ lỗi' : 'Tính xong'}</div>
            <h2 className="tb-tieu">
              {coLoi
                ? `Đã tính ${soTheKhac} thẻ, ${kq.thieu.length} thẻ chưa tính được`
                : `Đã tính khấu hao ${soTheKhac} thẻ`}
            </h2>
          </div>
          <button type="button" className="tb-x" aria-label="Đóng" onClick={onDong}>
            <Icon n="x" kieu="net" />
          </button>
        </div>

        <div className="tb-than">
          {kq.tinh.length > 0 && (
            <div className="kq-tbl-wrap">
              <table className="kq-tbl">
                <thead>
                  <tr>
                    <th>Cửa hàng</th>
                    <th className="num">Số thẻ</th>
                    <th className="num">Số tiền</th>
                    <th>Số chứng từ</th>
                  </tr>
                </thead>
                <tbody>
                  {kq.tinh.map(r => (
                    <tr key={r.ch}>
                      <td>{tenCh(r.ch)}</td>
                      <td className="num">{r.soThe}</td>
                      <td className="num">{money(r.tien)}</td>
                      <td>
                        <button type="button" className="ds-link-so" onClick={() => onMoCt(r.id)}>
                          {r.so}
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="kq-sum">
                    <td>Cộng</td>
                    <td className="num">{tongThe}</td>
                    <td className="num">{money(tongTien)}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {coLoi && (
            <>
              <div className="kq-loi-title">Thẻ chưa tính được</div>
              <div className="kq-tbl-wrap">
                <table className="kq-tbl">
                  <thead>
                    <tr>
                      <th>Mã thẻ</th>
                      <th>Tên tài sản</th>
                      <th>Cửa hàng</th>
                      <th>Còn thiếu</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {kq.thieu.map(er => (
                      <tr key={er.ma}>
                        <td className="kq-nowrap kq-ma-loi">{er.ma}</td>
                        <td>{er.ten}</td>
                        <td>{tenCh(er.ch)}</td>
                        <td>{er.thieu.join(', ')}</td>
                        <td className="kq-nowrap" style={{ textAlign: 'right' }}>
                          <button type="button" className="btn sm" onClick={() => onSuaThe(er.ma)}>
                            Sửa thẻ
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="kq-loi-note">Bổ sung xong thì tính lại, chứng từ tháng này sẽ được cập nhật.</div>
            </>
          )}
        </div>

        <div className="tb-chan">
          <span className="grow" />
          {coLoi && coTheTinhLai && (
            <button type="button" className="btn pri" onClick={onTinhLai}>
              Tính lại
            </button>
          )}
          <button type="button" className="btn tb-nut-phu" onClick={onDong}>
            Đóng
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
