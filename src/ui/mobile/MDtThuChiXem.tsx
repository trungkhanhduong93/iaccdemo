import { Fragment, useMemo, useState, type FC } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Row, ScreenProps } from '../../modules/types'
import { duongDan } from '../../app/registry'
import { useSession } from '../../app/session'
import { laPhieuDongBo } from '../../modules/mua-hang/dong-bo-ivt'
import { fold, money } from '../format'
import { QUY_TIEN, theCuaPhieu } from '../generic/ChungTuForm'
import { MLichSu } from './MLichSu'
import { ThongBao } from '../ThongBao'
import type { Dong } from '../generic/gen'
import { DS_LOAI_THUE_DONG } from '../../modules/danh-muc/thue-suat'
import type { DongKkHd } from '../generic/KeKhaiHoaDon'
import { heThongTk } from '../../modules/danh-muc/he-thong-tk'
import { CUA_HANG, khoaSoDenCua } from '../../data/mock'
import { laLyChiPhi } from '../generic/danhMucStore'
import { kieuGhiSoDv } from '../../app/plan'
import { bosungDinhKhoan, chuanChiTiet, COT_CHI_TIET, dsChiTiet } from '../../modules/tien/dinh-khoan-pro'

export interface MDtThuChiXemProps extends ScreenProps {
  row: Row
  moSua: () => void
  thucHienXoa: () => void
  hoiBoGhi: boolean
  setHoiBoGhi: (v: boolean) => void
  hoiKhongSua: boolean
  setHoiKhongSua: (v: boolean) => void
  hoiXoa: boolean
  setHoiXoa: (v: boolean) => void
  handleMenuChon: (k: string) => void
  quayLai: () => void
  dsDong: Dong[]
  triQuy: string
  triLyDo: string
  triNguoiGiaoDich: string
  cuaHangTen: string
}

type TabType = 'chitiet' | 'dinhkem' | 'lichsu'

export const MDtThuChiXem: FC<MDtThuChiXemProps> = ({
  sc,
  mod,
  row,
  moSua,
  thucHienXoa,
  hoiBoGhi,
  setHoiBoGhi,
  hoiKhongSua,
  setHoiKhongSua,
  hoiXoa,
  setHoiXoa,
  handleMenuChon,
  quayLai,
  dsDong,
  triQuy,
  triLyDo,
  triNguoiGiaoDich,
  cuaHangTen,
}) => {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const path = duongDan(mod, sc)

  const [tab, setTab] = useState<TabType>('chitiet')
  // Gói Free chỉ có 2 tab Chi tiết và Lịch sử, nếu đang ở Đính kèm thì về Chi tiết (T527)
  const tabHien = (s.goi === 'S' && tab === 'dinhkem') ? 'chitiet' : tab
  const [moSheetThaoTac, setMoSheetThaoTac] = useState(false)

  const isChi = row.loai === 'chi' || row.loai === 'unc'
  const isThu = row.loai === 'thu' || row.loai === 'bc'
  const isCq = row.loai === 'cq'
  // Phiếu chuyển quỹ mẫu nhiều cái không ghi lý do, vẫn hiện dòng Lý do
  const lyDoHien = triLyDo || (isCq ? 'Chuyển quỹ' : '')
  // Chuyển quỹ: Từ quỹ, Đến quỹ như form máy tính; phiếu chưa lưu thì suy như web, rút tiền đi từ ngân hàng về quỹ tiền mặt (T779)
  const quyTmCh = `Quỹ tiền mặt ${CUA_HANG.find(c => c.ten === cuaHangTen)?.ngan ?? CUA_HANG[0].ngan}`
  const quyNh = QUY_TIEN[CUA_HANG.length]
  const rut = fold(String(row.dienGiai ?? row._ghiChu ?? '')).includes('rut tien')
  const tuQuy = isCq ? String(row._tuQuy ?? (rut ? quyNh : triQuy)) : triQuy
  const denQuy = isCq ? String(row._denQuy ?? (tuQuy === quyNh ? quyTmCh : quyNh)) : ''

  const tenLoaiPhieu = row.tenLoai
    ? String(row.tenLoai)
    : isChi
    ? (row.loai === 'unc' ? 'Chi ngân hàng' : 'Chi tiền mặt')
    : isThu
    ? (row.loai === 'bc' ? 'Thu ngân hàng' : 'Thu tiền mặt')
    : 'Chuyển quỹ'

  const soCt = String(row.so ?? '')
  const tongSoTien = Number(row.tong) || Number(row.tien) || 0
  const laFabi = row.nguon === 'FABi' || soCt.startsWith('FB')
  const dongBoVe = laPhieuDongBo('tien', row, s.goi)   // phiếu đồng bộ từ FABi, IVT không sửa, vẫn xoá được (QD146)

  const diaChiHienThi = String(
    row._diaChi ||
    row.diaChi ||
    '128 Hai Bà Trưng, Đa Kao, Quận 1, TP.HCM',
  )

  const thangChiPhi = `Tháng ${row.thang || 10}/2026`
  const ghiChu = String(row._ghiChu || row.dienGiai || 'Tiền nhà 6 tháng')
  const theCpDs = Array.isArray(row._theCp) ? (row._theCp as string[]) : []

  // Gói Pro: TK Nợ, TK Có và chi tiết đi kèm tài khoản nằm ngay trong từng dòng chi tiết (T1177), cùng quy tắc bổ sung với web.
  // Chuyển quỹ: Nợ theo Đến quỹ, Có theo Từ quỹ (T1141)
  const coTk = kieuGhiSoDv(s) === 'noco'
  const dsDongTk = useMemo(
    () => coTk ? bosungDinhKhoan(dsDong, { ...row, _quy: triQuy, _tuQuy: tuQuy, _denQuy: denQuy }, s) : dsDong,
    [coTk, dsDong, row, triQuy, tuQuy, denQuy, s],
  )
  // Phiếu chi có hoá đơn: tổng phiếu gồm tiền thuế ở phần Kê khai hoá đơn, như tab Kê khai hoá đơn của web (T1177)
  const coHd = isChi && Boolean(row._coHd)
  const dsKk = coHd ? (row._kkHd as DongKkHd[] | undefined) ?? [] : []
  const tongDong = coHd ? dsDong.reduce((a, d) => a + (Number(d.tien) || 0), 0) : tongSoTien
  const taiKhoanDong = (d: Dong) => (
    <div className="m-xp-the-ht m-t1177-tk">
      {([['tkNo', 'Nợ'], ['tkCo', 'Có']] as const).map(([k, nhan]) => d[k] && (
        <div key={k} className="m-t1177-o">
          <div className="m-xp-ht-dong">
            <span className={k === 'tkNo' ? 'm-t600-chip-no' : 'm-t600-chip-co'}>{nhan}</span>
            <b>{d[k]}</b>
            <span className="ten">{heThongTk(s.cheDo).find(t => t.so === d[k])?.ten}</span>
          </div>
          {COT_CHI_TIET.filter(([o, , , tk]) => tk === k && d[o]).map(([o, ten, loai]) => (
            <div key={o} className="m-t1177-ct">
              <small>{ten.replace(/ (Nợ|Có)$/, '')}</small>
              <span>{dsChiTiet(loai).find(x => x.v === d[o])?.t ?? d[o]}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )

  const tieuDeNav = `${isChi ? 'Phiếu chi' : isThu ? 'Phiếu thu' : 'Phiếu chuyển quỹ'} ${soCt}`

  return (
    <div className="m-tc-xem-man m-xp">
      {/* ── HEADER NAVIGATION ── */}
      <header className="m-tc-xem-header">
        <button
          type="button"
          className="m-tc-btn-nav"
          onClick={quayLai}
          aria-label="Quay lại"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1 className="m-tc-xem-tieu-de">{tieuDeNav}</h1>
        <div className="m-tc-nav-khoang-trong" />
      </header>

      {/* ── THÂN CUỘN ── */}
      <main className="m-tc-xem-content">
        {/* 1. Card Tóm tắt phiếu theo Figma MB04 */}
        <section className="m-tc-xem-the-tom-tat">
          {/* Bỏ chip loại phiếu, tên loại đã có trên thanh đầu (T655) */}
          <div className="m-tc-xem-dong-cn">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>{cuaHangTen}</span>
            {/* Nguồn chứng từ cùng dòng cửa hàng (T539) */}
            <span className="m-tc-badge-nguon m-tc-xem-nguon">{laFabi ? 'FABi' : 'Thủ công'}</span>
          </div>

          <div className="m-tc-xem-nhan-tong">Tổng tiền</div>
          <div className={`m-tc-xem-so-tien ${isChi ? 'chi' : isThu ? 'thu' : 'cq'}`}>
            {money(tongSoTien)} đ
          </div>
          <span className="m-xp-so" style={{ display: 'none' }}>{soCt}</span>
          <span className="m-xp-loai" style={{ display: 'none' }}>{tenLoaiPhieu}</span>
          <span className="m-xp-day-tong" style={{ display: 'none' }}>{money(tongSoTien)}</span>

          <div className="m-tc-xem-khoi-quy">
            <span className="m-tc-xem-quy-nhan">
              {isChi ? 'Quỹ tiền mặt *' : isThu ? 'Quỹ thu tiền *' : 'Từ quỹ *'}
            </span>
            <span className="m-tc-xem-quy-ten">{tuQuy}</span>
            {/* Chuyển quỹ: Đến quỹ chung khung với Từ quỹ, kẻ ngăn giữa (T779) */}
            {isCq && (
              <>
                <span className="m-tc-xem-quy-nhan m-tc-xem-den-quy">Đến quỹ *</span>
                <span className="m-tc-xem-quy-ten">{denQuy}</span>
              </>
            )}
          </div>
        </section>

        {/* 2. Segmented control 3 options */}
        <div className="m-tc-segmented" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tabHien === 'chitiet'}
            className={`m-tc-seg-btn${tabHien === 'chitiet' ? ' on' : ''}`}
            onClick={() => setTab('chitiet')}
          >
            Chi tiết
          </button>
          {/* Gói Free không có tab Đính kèm (T527) */}
          {s.goi !== 'S' && (
            <button
              type="button"
              role="tab"
              aria-selected={tabHien === 'dinhkem'}
              className={`m-tc-seg-btn${tabHien === 'dinhkem' ? ' on' : ''}`}
              onClick={() => setTab('dinhkem')}
            >
              Đính kèm
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={tabHien === 'lichsu'}
            className={`m-tc-seg-btn${tabHien === 'lichsu' ? ' on' : ''}`}
            onClick={() => setTab('lichsu')}
          >
            Lịch sử
          </button>
        </div>

        {/* 3. Nội dung tab Chi tiết */}
        {tabHien === 'chitiet' && (
          <>
            {/* Nhóm Thông tin phiếu */}
            <div className="m-tc-nhom-chu">
              {isChi ? 'THÔNG TIN PHIẾU CHI' : isThu ? 'THÔNG TIN PHIẾU THU' : 'THÔNG TIN CHỨNG TỪ'}
            </div>
            <div className="m-tc-card-thong-tin m-xp-the-dau">
              <div className="m-tc-dong-thong-tin">
                <span className="nhan">Ngày chứng từ *</span>
                <span className="tri">{row.ngay || '07/10/2026'}</span>
              </div>
              <div className="m-tc-vach-ngang" />

              {row.doiTuong && (
                <>
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">Đối tượng</span>
                    <span className="tri">{String(row.doiTuong)}</span>
                  </div>
                  <div className="m-tc-vach-ngang" />
                </>
              )}

              {triNguoiGiaoDich && (
                <>
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">Người giao dịch</span>
                    <span className="tri">{triNguoiGiaoDich}</span>
                  </div>
                  <div className="m-tc-vach-ngang" />
                </>
              )}

              {lyDoHien && (
                <>
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">{isChi ? 'Lý do chi' : isCq ? 'Lý do' : 'Lý do thu'}</span>
                    <span className="tri ly-do-wrap">
                      <span>{lyDoHien}</span>
                      {isChi && laLyChiPhi(lyDoHien, s) && <span className="m-tc-badge-nhom-cp">Chi phí</span>}
                    </span>
                  </div>
                  <div className="m-tc-vach-ngang" />
                </>
              )}

              {!isCq && (
                <>
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">Địa chỉ</span>
                    <span className="tri dia-chi">{diaChiHienThi}</span>
                  </div>
                  <div className="m-tc-vach-ngang" />

                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">Tháng ghi nhận chi phí</span>
                    <span className="tri">{thangChiPhi}</span>
                  </div>
                  <div className="m-tc-vach-ngang" />
                </>
              )}

              <div className="m-tc-dong-thong-tin">
                <span className="nhan">Ghi chú</span>
                <span className="tri">{ghiChu}</span>
              </div>

              {coHd && [['Số hoá đơn', row._soHd], ['Ký hiệu hoá đơn', row._kyHieuHd], ['Ngày hoá đơn', row._ngayHd]].map(([nhan, tri]) => (
                <Fragment key={String(nhan)}>
                  <div className="m-tc-vach-ngang" />
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">{String(nhan)}</span>
                    <span className="tri">{String(tri || '—')}</span>
                  </div>
                </Fragment>
              ))}

              {theCpDs.length > 0 && (
                <>
                  <div className="m-tc-vach-ngang" />
                  <div className="m-tc-dong-thong-tin">
                    <span className="nhan">Tham chiếu</span>
                    <span className="tri link">
                      {theCpDs.map(maThe => (
                        <Link
                          key={maThe}
                          to={`/app/ccdc/8-1-1?mo=${maThe}`}
                          className="m-tc-link-the"
                        >
                          <span>{maThe}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        </Link>
                      ))}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Nhóm Chi tiết */}
            <div className="m-tc-nhom-chu">
              CHI TIẾT ({dsDong.length} DÒNG)
            </div>
            <div className="m-tc-card-chi-tiet">
              {dsDongTk.map((d, idx) => (
                <div key={idx} className={coTk ? 'm-t1177-dong' : undefined}>
                  <div className="m-tc-dong-muc">
                    <div className="m-tc-stt-tron">{idx + 1}</div>
                    <span className="m-tc-muc-ten">{d.ten || d.ly || ghiChu}</span>
                    <span className="m-tc-muc-tien">{money(d.tien || tongSoTien)}</span>
                  </div>
                  {coTk && taiKhoanDong(d)}
                </div>
              ))}
              {dsDong.length > 1 && (
                <div className="m-tc-dong-tong-muc">
                  <span>Tổng cộng ({dsDong.length} dòng)</span>
                  <span className="so">{money(tongDong)} đ</span>
                </div>
              )}
            </div>

            {dsKk.length > 0 && (
              <>
                <div className="m-tc-nhom-chu">KÊ KHAI HOÁ ĐƠN ({dsKk.length} DÒNG)</div>
                <div className="m-tc-card-chi-tiet m-t1177-kk">
                  {dsKk.map((k, i) => (
                    <div key={i} className="m-t1177-dong">
                      <div className="m-tc-dong-muc">
                        <div className="m-tc-stt-tron">{i + 1}</div>
                        <span className="m-tc-muc-ten">
                          {k.hhdv}
                          <small>Thuế suất {DS_LOAI_THUE_DONG.find(t => t.v === k.loaiThue)?.t ?? k.loaiThue} · Trước thuế {money(k.tien)}</small>
                        </span>
                        <span className="m-tc-muc-tien">{money(k.thue)}</span>
                      </div>
                      {/* Dòng không có tiền thuế thì không sinh bút toán thuế, như danh sách bút toán của web */}
                      {coTk && k.thue > 0 && taiKhoanDong(chuanChiTiet({ ma: '', ten: k.hhdv, dvt: '', sl: 1, gia: k.thue, tien: k.thue, ts: 0, thue: 0, tkNo: k.tkThue, tkCo: k.tkDu }, String(row.doiTuong ?? '')))}
                    </div>
                  ))}
                  <div className="m-tc-dong-tong-muc">
                    <span>Tổng tiền thuế</span>
                    <span className="so">{money(dsKk.reduce((a, k) => a + (k.thue || 0), 0))} đ</span>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* 4. Tab Đính kèm (chỉ gói Plus/Pro) (T527) */}
        {s.goi !== 'S' && tabHien === 'dinhkem' && (
          <div className="m-tc-tab-trong">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
            <p>Chưa có tài liệu đính kèm</p>
          </div>
        )}

        {/* 5. Tab Lịch sử */}
        {tabHien === 'lichsu' && (
          <MLichSu goi={s.goi} man={`${mod.key}/${sc.slug}`} id={String(row.id)} />
        )}
      </main>

      {/* ── FOOTER CỐ ĐỊNH ĐÁY ── */}
      <footer className="m-tc-xem-footer">
        <button
          type="button"
          className="m-tc-btn-more-vuong m-xp-nut-menu"
          onClick={() => setMoSheetThaoTac(true)}
          aria-label="Thao tác khác"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>

        {!dongBoVe && (
          <button
            type="button"
            className="m-tc-btn-sua-chinh"
            onClick={moSua}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Sửa phiếu</span>
          </button>
        )}
      </footer>

      {/* ── BOTTOM SHEET THAO TÁC CHỨNG TỪ THEO FIGMA MB04.1 ── */}
      {moSheetThaoTac && (
        <div className="m-tc-sheet-overlay" onClick={() => setMoSheetThaoTac(false)}>
          <div className="m-tc-sheet-tam" onClick={e => e.stopPropagation()}>
            <div className="m-tc-sheet-handle" />
            <h2 className="m-tc-sheet-tieu-de">Thao tác chứng từ</h2>

            <div className="m-tc-sheet-ds">
              {!dongBoVe && (
                <>
                  <button
                    type="button"
                    className="m-tc-sheet-item"
                    onClick={() => {
                      setMoSheetThaoTac(false)
                      moSua()
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    <span>Sửa chứng từ</span>
                  </button>
                  <div className="m-tc-sheet-divider" />
                </>
              )}

              <button
                type="button"
                className="m-tc-sheet-item"
                onClick={() => {
                  setMoSheetThaoTac(false)
                  handleMenuChon('copy')
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Sao chép chứng từ</span>
              </button>
              <div className="m-tc-sheet-divider" />

              <button
                type="button"
                className="m-tc-sheet-item xoa"
                onClick={() => {
                  setMoSheetThaoTac(false)
                  handleMenuChon('xoa')
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span>Xoá chứng từ</span>
              </button>
            </div>

            <button
              type="button"
              className="m-tc-sheet-btn-dong"
              onClick={() => setMoSheetThaoTac(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Hộp xác nhận bỏ ghi sổ */}
      {hoiBoGhi && (
        <ThongBao
          loai="canhBao"
          nhan="Bỏ ghi sổ"
          tieuDe={`Bỏ ghi sổ ${soCt}?`}
          moTa={`Bút toán của phiếu bị huỷ. Báo cáo tháng ${String(row.ngay ?? '').split(' ')[0].slice(3)} không tính phiếu này tới khi ghi sổ lại.`}
          nut={{
            ten: 'Bỏ ghi sổ',
            onClick: () => {
              setHoiBoGhi(false)
              toast('Đã bỏ ghi sổ')
            },
          }}
          onDong={() => setHoiBoGhi(false)}
        />
      )}

      {/* Phiếu chi còn thẻ chi phí phân bổ (T475) */}
      {hoiKhongSua && (() => {
        const kk = khoaSoDenCua(row.cn)
        const moThe = () => {
          setHoiKhongSua(false)
          nav(`/app/ccdc/8-1-1?mo=${theCuaPhieu(row)[0]}`, { state: { veGoc: `${path}/${row.id}` } })
        }
        return (
          <ThongBao
            loai="chan"
            tieuDe="Phiếu đã sinh thẻ chi phí phân bổ"
            moTa="Số tiền trên phiếu đang được chia dần vào chi phí các tháng. Sửa phiếu thì lịch phân bổ sai theo."
            duKien={[
              { nhan: 'Phiếu đang mở', gt: soCt },
              { nhan: 'Thẻ phân bổ', gt: theCuaPhieu(row).join(', '), di: moThe },
              { nhan: 'Đã khoá sổ đến', gt: `Tháng ${String(kk.thang).padStart(2, '0')}/${kk.nam}` },
            ]}
            buoc={[
              `Mở thẻ ${theCuaPhieu(row)[0]}, bấm Xoá. Thẻ chỉ xoá được khi tháng bắt đầu phân bổ chưa khoá sổ.`,
              'Quay lại phiếu, sửa rồi lưu. Phần mềm hỏi tạo lại thẻ.',
            ]}
            nut={{ ten: `Mở thẻ ${theCuaPhieu(row)[0]}`, onClick: moThe }}
            onDong={() => setHoiKhongSua(false)}
          />
        )
      })()}

      {/* Hộp xác nhận xoá: thẻ chi phí của phiếu xoá theo (thucHienXoa gọi xoaTheCuaPhieu) */}
      {hoiXoa && (() => {
        const kem = theCuaPhieu(row).map(so => ({ nhan: 'Thẻ chi phí phân bổ', gt: so }))
        return (
          <ThongBao
            loai="xoa"
            tieuDe={`Xoá phiếu ${soCt}?`}
            moTa={`${dongBoVe ? 'Muốn lấy lại thì tích Đồng bộ lại phiếu đã có khi đồng bộ.' : 'Xoá xong không lấy lại được.'}${kem.length ? ' Các chứng từ dưới đây xoá theo:' : ''}`}
            duKien={kem}
            nut={{ ten: kem.length ? `Xoá phiếu và ${kem.length} chứng từ kèm` : 'Xoá phiếu', onClick: thucHienXoa }}
            onDong={() => setHoiXoa(false)}
          />
        )
      })()}
    </div>
  )
}
