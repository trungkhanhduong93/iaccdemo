// Màn xem báo cáo quản trị tự tạo (T1059): dựng bảng bằng ReportPaper và RptTable, tính số bằng tinhBaoCao.
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Col, Row } from '../types'
import { cuaHangHienTai, donViHienTai, useSession } from '../../app/session'
import { Empty } from '../../ui/Page'
import { Icon } from '../../ui/Icon'
import { locSo, money } from '../../ui/format'
import { layNguonXuat, taoTenFile, xuatFile } from '../../ui/bao-cao/xuat'
import { khoangThang } from '../../ui/ChonNgay'
import { KY_CHON, ReportPaper, ReportToolbar, RptTable } from '../../ui/generic/ReportScreen'
import { cotHien, loiCot } from '../tong-hop/cong-thuc/cot'
import { dongHienBaoCao } from '../tong-hop/cong-thuc/dong-hien'
import type { KyTinh, MauBaoCao } from '../tong-hop/cong-thuc/kieu'
import { duocSuaCongThuc } from '../tong-hop/cong-thuc/quyen'
import { tinhBaoCao } from '../tong-hop/cong-thuc/tinh'
import { docBaoCaoTuTao, luuBaoCaoTuTao } from '../tong-hop/cong-thuc/tu-tao'
import { HopCauHinhCot } from '../he-thong/cong-thuc-bao-cao/HopCauHinhCot'

const kyTen = (ky: string) => KY_CHON.find(x => x[0] === ky)?.[1].replace(' (đến 07/10)', '') ?? `Tháng ${ky}/2026`
const kyTenGiay = (ky: string) => `Tháng ${Number(ky) || 9} năm 2026`

const fmtPhanTram = (v: number) => `${(Math.round(v * 10) / 10).toLocaleString(locSo(), { maximumFractionDigits: 1 })}%`

export function XemBaoCaoTuTao({ ma, onQuayLai }: { ma: string; onQuayLai: () => void }) {
  const { s, toast } = useSession()
  const duocSua = duocSuaCongThuc(s)
  const nav = useNavigate()
  const [mau, setMau] = useState<MauBaoCao | null>(() => docBaoCaoTuTao(s.donVi).find(x => x.ma === ma) ?? null)
  const [ky, setKy] = useState('9')
  const [moCot, setMoCot] = useState(false)

  useEffect(() => {
    setMau(docBaoCaoTuTao(s.donVi).find(x => x.ma === ma) ?? null)
  }, [ma, s.donVi])

  const kyTinh: KyTinh = useMemo(() => khoangThang(Number(ky) || 9, 2026), [ky])

  const dsCot = useMemo(() => (mau ? cotHien(mau.cot) : []), [mau])

  const kq = useMemo(() => {
    if (!mau) return null
    return tinhBaoCao(mau, kyTinh, s.cheDo)
  }, [mau, kyTinh, s.cheDo])

  const cols: Col[] = useMemo(() => [
    {
      k: 'ct',
      t: 'Chỉ tiêu',
      r: (x: Row) => (x._cap ? <span style={{ paddingLeft: Number(x._cap) * 14 }}>{x.ct}</span> : x.ct),
    },
    { k: 'ma', t: 'Mã số', c: true, w: 70 },
    ...dsCot.map((c): Col => ({
      k: c.id,
      t: c.ten,
      num: true,
      r: c.dinhDang === 'phanTram'
        ? (row: Row) => {
            const v = row[c.id]
            return typeof v === 'number' && Number.isFinite(v) ? fmtPhanTram(v) : ''
          }
        : (row: Row) => {
            const v = row[c.id]
            return typeof v === 'number' && Number.isFinite(v) ? money(v) : ''
          },
    })),
  ], [dsCot])

  const rows: Row[] = useMemo(() => {
    if (!mau || !kq) return []
    return dongHienBaoCao(mau, kq).map(h => {
      const d = h.dong
      const row: Row = {
        ct: h.ten,
        ma: h.ma,
        _b: d.dam || d.kieu === 'tieuDe' || d.kieu === 'tong',
        _cap: d.cap,
        _z: d.kieu !== 'tieuDe',
      }
      for (const c of dsCot) {
        row[c.id] = h.giaTri[c.id] ?? null
      }
      return row
    })
  }, [mau, kq, dsCot])

  if (!mau) {
    return (
      <>
        <div className="bc-chon bc-dau-moi g2-dau">
          <div className="bc-dau-trai">
            <div className="bc-duong">
              <button type="button" className="bc-duong-ve" onClick={onQuayLai}>
                <Icon n="chevl" className="ic sm" />
                Trung tâm báo cáo
              </button>
              <span className="bc-duong-cach">/</span>
              <span>Báo cáo tự tạo</span>
            </div>
            <div className="bc-ten-hang">
              <h1 className="g2-bc-ten">Báo cáo tự tạo</h1>
            </div>
          </div>
        </div>
        <div className="page">
          <div className="card">
            <Empty title="Không tìm thấy báo cáo tự tạo" sub="Báo cáo có thể đã bị xoá hoặc thuộc đơn vị khác.">
              <button type="button" className="btn" onClick={onQuayLai}>
                Về Trung tâm báo cáo
              </button>
            </Empty>
          </div>
        </div>
      </>
    )
  }

  const dv = donViHienTai(s)
  const cn = cuaHangHienTai(s)

  const xuatExcel = async () => {
    const n = layNguonXuat()
    if (!n) {
      toast('Màn này chưa hỗ trợ xuất', { loai: 'loi' })
      return
    }
    toast('Đang tạo file Excel…')
    try {
      await xuatFile('xlsx', n)
      toast(`Đã xuất ${taoTenFile(n, 'xlsx')}`)
    } catch {
      toast('Lỗi xuất file Excel', { loai: 'loi' })
    }
  }

  return (
    <>
      <div className="bc-chon bc-dau-moi g2-dau">
        <div className="bc-dau-trai">
          <div className="bc-duong">
            <button type="button" className="bc-duong-ve" onClick={onQuayLai}>
              <Icon n="chevl" className="ic sm" />
              Trung tâm báo cáo
            </button>
            <span className="bc-duong-cach">/</span>
            <span>Báo cáo tự tạo</span>
          </div>
          <div className="bc-ten-hang">
            <h1 className="g2-bc-ten">{mau.ten}</h1>
          </div>
          <div className="bc-dau-mo-ta" />
        </div>
        <div className="bc-dau-phai">
          <button type="button" className="btn sm" onClick={() => nav('/app/he-thong/cau-hinh?tab=bc')}>
            {duocSua ? 'Sửa công thức' : 'Xem công thức'}
          </button>
          {duocSua && (
            <button type="button" className="btn sm" onClick={() => setMoCot(true)}>
              Cấu hình cột
            </button>
          )}
          <button type="button" className="btn sm" onClick={() => window.dispatchEvent(new CustomEvent('bc-xem-in'))}>
            <Icon n="in-gon" className="ic sm" />
            In
          </button>
          <button type="button" className="btn sm" onClick={xuatExcel}>
            <Icon n="tep-bang" className="ic sm" />
            Xuất Excel
          </button>
        </div>
      </div>

      <div className="page t1059-xem g2-xem">
        <section className="report">
          <ReportToolbar ky={ky} setKy={setKy} />
          {rows.length === 0 ? (
            <div className="card">
              <Empty title="Báo cáo chưa có dòng chỉ tiêu" sub="Bổ sung chỉ tiêu trong trình sửa công thức để xem số liệu." />
            </div>
          ) : (
            <div className="g2-giay">
              <div className="g2-giay-dau">
                <div className="paper-h">
                  <div className="paper-dv-trai">
                    <div className="paper-ten-dv">{dv.ten}</div>
                    <div className="paper-dc-mst">{dv.diaChi}{dv.mst ? ` — MST: ${dv.mst}` : ''}</div>
                    <div className="paper-dv-cs">{cn ? `Cửa hàng: ${cn.ten}` : 'Tất cả cửa hàng'}</div>
                  </div>
                </div>
                <div className="paper-tieu-de-khoi">
                  <h2 className="paper-tieu-de">{mau.ten}</h2>
                  <div className="paper-dong-ky">{kyTenGiay(ky)}</div>
                </div>
                <div className="paper-dvt paper-dvt-bang">Đơn vị tính: đồng</div>
              </div>
              <ReportPaper title={mau.ten} sub={kyTen(ky)}>
                <RptTable cols={cols} rows={rows} />
              </ReportPaper>
            </div>
          )}
        </section>

        {moCot && (
          <HopCauHinhCot
            tenBaoCao={mau.ten}
            mau={mau}
            ky={kyTinh}
            cheDo={s.cheDo}
            onApDung={cotMoi => {
              const loi = cotMoi.find(c => c.kieu === 'phepTinh' && Boolean(loiCot(cotMoi, c)))
              if (loi) {
                toast(`Cột ${loi.ma} còn lỗi (${loiCot(cotMoi, loi)}).`, { loai: 'loi' })
                return
              }
              const mauMoi = { ...mau, cot: cotMoi }
              luuBaoCaoTuTao(s.donVi, mauMoi)
              setMau(mauMoi)
              setMoCot(false)
              toast('Đã áp dụng cấu hình cột.')
            }}
            onHuy={() => setMoCot(false)}
          />
        )}
      </div>
    </>
  )
}
