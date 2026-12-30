import { useMemo } from 'react'
import type { BanGhiDe, CheDo, ChiTieu, KyTinh, MaMau, MauBaoCao, PhienBan } from '../../tong-hop/cong-thuc/kieu'
import { docPhienBan, gopMau } from '../../tong-hop/cong-thuc/luu'
import { tinhBaoCao } from '../../tong-hop/cong-thuc/tinh'
import { money } from '../../../ui/format'
import { khoangThang } from '../../../ui/ChonNgay'

export interface LichSuProps {
  ma: MaMau
  donVi: string
  tenBaoCao: string
  mauGoc: MauBaoCao | null
  ky?: KyTinh
  cheDo?: CheDo
  mauHienTai?: MauBaoCao
  moTaDong: (d: ChiTieu) => string
  /** Bỏ trống là chỉ xem: ẩn nút Hoàn tác, Khôi phục (QD164) */
  onKhoiPhuc?: (noiDung: BanGhiDe | MauBaoCao) => void
  onHoanTac?: (noiDung: BanGhiDe | MauBaoCao) => void
  onDong: () => void
}

interface DongKhac {
  id: string
  ma: string
  ten: string
  loai: 'sua' | 'them' | 'xoa' | 'cot'
  moTa: string
  soTruoc: number | null
  soSau: number | null
}

const chep = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T

function dinhDangLuc(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function dinhDangSo(v: number | null): string {
  if (v === null || v === undefined) return '—'
  return money(v)
}

function giaiMau(noiDung: BanGhiDe | MauBaoCao | null, mauGoc: MauBaoCao | null): MauBaoCao | null {
  if (!noiDung) return mauGoc
  if ('sua' in noiDung) {
    return mauGoc ? gopMau(mauGoc, noiDung) : null
  }
  return noiDung
}

function layGiaTriKyNay(mau: MauBaoCao | null, ky: KyTinh, cheDo: CheDo): Record<string, number | null> {
  if (!mau) return {}
  const cotChinh = mau.cot.find(c => c.kieu === 'dong') ?? mau.cot.find(c => c.hien)
  if (!cotChinh) return {}
  const kq = tinhBaoCao(mau, ky, cheDo)
  const out: Record<string, number | null> = {}
  for (const d of mau.dong) {
    out[d.id] = kq.giaTri[d.id]?.[cotChinh.id] ?? null
  }
  return out
}

function tinhKhacBiet(
  pbMoi: PhienBan,
  pbCu: PhienBan | null,
  mauGoc: MauBaoCao | null,
  ky: KyTinh,
  cheDo: CheDo,
  moTaDong: (d: ChiTieu) => string,
): DongKhac[] {
  const mauMoi = giaiMau(pbMoi.noiDung, mauGoc)
  const mauCu = giaiMau(pbCu?.noiDung ?? null, mauGoc)
  if (!mauMoi) return []

  const soMoi = layGiaTriKyNay(mauMoi, ky, cheDo)
  const soCu = layGiaTriKyNay(mauCu, ky, cheDo)
  const ketQua: DongKhac[] = []
  const mapCu = new Map((mauCu?.dong ?? []).map(d => [d.id, d]))
  const mapMoi = new Map(mauMoi.dong.map(d => [d.id, d]))

  for (const dMoi of mauMoi.dong) {
    const dCu = mapCu.get(dMoi.id)
    const txtMoi = `${moTaDong(dMoi)}${dMoi.amVe0 ? ' · âm về 0' : ''}`
    if (!dCu) {
      ketQua.push({
        id: dMoi.id,
        ma: dMoi.ma || '—',
        ten: dMoi.ten,
        loai: 'them',
        moTa: `Thêm dòng: ${txtMoi}`,
        soTruoc: null,
        soSau: soMoi[dMoi.id] ?? null,
      })
      continue
    }
    const txtCu = `${moTaDong(dCu)}${dCu.amVe0 ? ' · âm về 0' : ''}`
    if (txtCu !== txtMoi || dCu.ten !== dMoi.ten || dCu.ma !== dMoi.ma) {
      ketQua.push({
        id: dMoi.id,
        ma: dMoi.ma || '—',
        ten: dMoi.ten,
        loai: 'sua',
        moTa: [
          dCu.ma !== dMoi.ma ? `Mã: ${dCu.ma || 'trống'} → ${dMoi.ma || 'trống'}` : '',
          dCu.ten !== dMoi.ten ? `Tên: ${dCu.ten} → ${dMoi.ten}` : '',
          txtCu !== txtMoi ? `${txtCu} → ${txtMoi}` : '',
        ].filter(Boolean).join(' · '),
        soTruoc: soCu[dMoi.id] ?? null,
        soSau: soMoi[dMoi.id] ?? null,
      })
    }
  }

  for (const dCu of mauCu?.dong ?? []) {
    if (!mapMoi.has(dCu.id)) {
      ketQua.push({
        id: dCu.id,
        ma: dCu.ma || '—',
        ten: dCu.ten,
        loai: 'xoa',
        moTa: `Xoá dòng: ${moTaDong(dCu)}`,
        soTruoc: soCu[dCu.id] ?? null,
        soSau: null,
      })
    }
  }

  const cotCu = mauCu?.cot ?? mauGoc?.cot
  const cotMoi = pbMoi.noiDung.cot ?? mauGoc?.cot
  if (JSON.stringify(cotCu) !== JSON.stringify(cotMoi)) {
    ketQua.push({
      id: 'cot',
      ma: 'Cột',
      ten: 'Cấu hình cột',
      loai: 'cot',
      moTa: `${cotCu?.filter(c => c.hien).length ?? 0} cột → ${cotMoi?.filter(c => c.hien).length ?? 0} cột đang hiện`,
      soTruoc: null,
      soSau: null,
    })
  }

  return ketQua
}

function taoBanHoanTac(
  dongId: string,
  loai: DongKhac['loai'],
  pbCu: PhienBan | null,
  hienTai: BanGhiDe | MauBaoCao,
  mauGoc: MauBaoCao | null,
): BanGhiDe | MauBaoCao | null {
  if ('sua' in hienTai && mauGoc) {
    const deMoi = chep(hienTai)
    const deCu = pbCu && 'sua' in pbCu.noiDung ? pbCu.noiDung : null
    if (loai === 'cot') {
      if (deCu?.cot) deMoi.cot = chep(deCu.cot)
      else delete deMoi.cot
      return deMoi
    }
    const laPhapDinh = mauGoc.dong.some(d => d.id === dongId)
    if (laPhapDinh) {
      if (deCu?.sua[dongId]) deMoi.sua[dongId] = chep(deCu.sua[dongId])
      else delete deMoi.sua[dongId]
      deMoi.xoa = (deMoi.xoa ?? []).filter(id => id !== dongId)
      if (deCu?.xoa?.includes(dongId)) deMoi.xoa.push(dongId)
      return deMoi
    }
    const dCuThem = deCu?.them.find(d => d.id === dongId)
    deMoi.them = deMoi.them.filter(d => d.id !== dongId)
    if (dCuThem) deMoi.them.push(chep(dCuThem))
    return deMoi
  }

  if (!('sua' in hienTai)) {
    const mauMoi = chep(hienTai)
    const mauCu = pbCu && !('sua' in pbCu.noiDung) ? pbCu.noiDung : null
    if (loai === 'cot') {
      if (mauCu) mauMoi.cot = chep(mauCu.cot)
      return mauMoi
    }
    const dCu = mauCu?.dong.find(d => d.id === dongId)
    const idxHien = mauMoi.dong.findIndex(d => d.id === dongId)
    if (!dCu) {
      mauMoi.dong = mauMoi.dong.filter(d => d.id !== dongId)
    } else if (idxHien >= 0) {
      mauMoi.dong[idxHien] = chep(dCu)
    } else {
      const idxCu = mauCu!.dong.findIndex(d => d.id === dongId)
      const pos = Math.min(Math.max(idxCu, 0), mauMoi.dong.length)
      mauMoi.dong.splice(pos, 0, chep(dCu))
    }
    return mauMoi
  }
  return null
}

/** Ngăn kéo bên phải xem lịch sử sửa công thức, hoàn tác từng dòng hoặc khôi phục bản (màn d). */
export function LichSu({
  ma,
  donVi,
  tenBaoCao,
  mauGoc,
  ky,
  cheDo,
  mauHienTai,
  moTaDong,
  onKhoiPhuc,
  onHoanTac,
  onDong,
}: LichSuProps) {
  const ds = useMemo(() => docPhienBan(donVi, ma), [donVi, ma])
  const kyTinh = ky ?? khoangThang(10, 2026)
  const cheDoTinh: CheDo = cheDo ?? (ma.startsWith('TT133') ? 'TT133' : 'TT99')

  const hoanTacDong = (idx: number, k: DongKhac) => {
    const gocHienTai = mauHienTai && !mauGoc ? mauHienTai : ds[0]?.noiDung
    if (!gocHienTai) return
    const banMoi = taoBanHoanTac(k.id, k.loai, ds[idx + 1] ?? null, gocHienTai, mauGoc)
    if (!banMoi) return
    if (onHoanTac) onHoanTac(banMoi)
    else onKhoiPhuc?.(banMoi)
  }

  return (
    <div className="overlay ct-drawer-bg" role="dialog" aria-modal="true" aria-label={`Lịch sử sửa công thức ${tenBaoCao}`}>
      <aside className="pn-hop ct-drawer">
        <div className="pn-dau ct-drawer-h">
          <h3>Lịch sử sửa công thức · {tenBaoCao}</h3>
          <button type="button" className="btn sm" onClick={onDong}>Đóng</button>
        </div>

        <div className="pn-than ct-drawer-b">
          <div className="note">
            Mỗi dòng là một lần sửa một chỉ tiêu.{onKhoiPhuc && ' Bấm Hoàn tác để đưa chỉ tiêu đó về như trước lần sửa.'}
          </div>

          {ds.length === 0 ? (
            <div className="ct-the-rong">Chưa có phiên bản lưu nào cho báo cáo này.</div>
          ) : (
            <table className="ct-rpt-tbl ct-log-tbl">
              <thead>
                <tr>
                  <th style={{ width: 132 }}>Thời gian</th>
                  <th style={{ width: 136 }}>Người sửa</th>
                  <th style={{ width: 220 }}>Chỉ tiêu</th>
                  <th>Đã sửa</th>
                  <th style={{ width: 240 }}>Số kỳ này</th>
                  <th className="ct-log-act" />
                </tr>
              </thead>
              {ds.map((pb, idx) => {
                const dsKhac = tinhKhacBiet(pb, ds[idx + 1] ?? null, mauGoc, kyTinh, cheDoTinh, moTaDong)
                const thoiGian = dinhDangLuc(pb.luc)
                const nguoiSua = pb.boi || 'Kế toán trưởng'
                return (
                  <tbody key={pb.id} className="ct-pb-item">
                    <tr className="ct-pb-sep">
                      <td colSpan={5}>
                        <b>Bản lưu {thoiGian}</b> · {nguoiSua} · {pb.soDongDoi} dòng đổi
                        {pb.ghiChu ? ` · ${pb.ghiChu}` : ''}
                      </td>
                      <td className="ct-log-act">
                        {onKhoiPhuc && (
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => onKhoiPhuc(pb.noiDung)}
                          >
                            Khôi phục bản này
                          </button>
                        )}
                      </td>
                    </tr>
                    {dsKhac.length === 0 ? (
                      <tr>
                        <td className="ct-log-time">{thoiGian}</td>
                        <td>{nguoiSua}</td>
                        <td colSpan={3} className="muted">Không có thay đổi công thức so với bản liền trước.</td>
                        <td className="ct-log-act" />
                      </tr>
                    ) : (
                      dsKhac.map(k => (
                        <tr key={`${pb.id}-${k.id}`}>
                          <td className="ct-log-time">{thoiGian}</td>
                          <td>{nguoiSua}</td>
                          <td>
                            <div className="ct-log-ma">{k.ma}</div>
                            <div className="ct-log-ten">{k.ten}</div>
                          </td>
                          <td>
                            <span className="ct-log-what">{k.moTa}</span>
                          </td>
                          <td className="ct-log-so">
                            {k.loai === 'cot' ? (
                              <span className="muted">Không đổi số</span>
                            ) : k.loai === 'them' ? (
                              <>Dòng mới → <b>{dinhDangSo(k.soSau)}</b></>
                            ) : k.loai === 'xoa' ? (
                              <>{dinhDangSo(k.soTruoc)} → <span className="muted">Đã xoá</span></>
                            ) : k.soTruoc === k.soSau ? (
                              <span className="muted">Không đổi số</span>
                            ) : (
                              <>{dinhDangSo(k.soTruoc)} → <b>{dinhDangSo(k.soSau)}</b></>
                            )}
                          </td>
                          <td className="ct-log-act">
                            {onKhoiPhuc && (
                              <button
                                type="button"
                                className="btn sm"
                                onClick={() => hoanTacDong(idx, k)}
                              >
                                Hoàn tác
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                )
              })}
            </table>
          )}

          {ds.length > 0 && (
            <div className="ct-log-start">
              Trước các lần sửa trên, báo cáo dùng {mauGoc ? `mẫu gốc ${cheDoTinh}` : 'cấu hình khởi tạo ban đầu'}.
            </div>
          )}
        </div>

        <div className="pn-chan ct-drawer-f">
          <span className="muted" style={{ fontSize: 12 }}>
            {onKhoiPhuc && 'Hoàn tác cũng được ghi thành một dòng mới trong lịch sử.'}
          </span>
          <span />
        </div>
      </aside>
    </div>
  )
}
