import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Row, ScreenProps } from '../types'
import { duongDan } from '../../app/registry'
import { useSession } from '../../app/session'
import { CUA_HANG } from '../../data/mock'
import { Icon } from '../../ui/Icon'
import { Select } from '../../ui/Dropdown'
import { ChonDanhMuc } from '../../ui/ChonDanhMuc'
import { ONgay } from '../../ui/ChonNgay'
import { useDong } from '../../ui/FormToanMan'
import { ThemHangLoat } from '../../ui/generic/ThemHangLoat'
import { ThongBao } from '../../ui/ThongBao'
import { suaPhieu, themPhieu } from '../../ui/generic/daXoa'
import { ChonNhieu, quyDoiTuDanhMuc } from '../danh-muc/QuyDoiDvt'
import { maDvt } from '../danh-muc/data'
import {
  hangCua,
  type CongThucCb,
  type NvlCongThuc,
  type TtCongThuc,
} from './san-xuat'
import { DS_NVL, DS_SP, KENH, MAN, mucHang, nvlCua, OSo } from './CongThuc'

// Đơn vị tính hiện cả tên và mã, đơn vị chưa có trong danh mục thì chỉ hiện tên
const nhanDvt = (dvt: string) => (maDvt(dvt) ? `${dvt} - ${maDvt(dvt)}` : dvt)
const dvtCuaNvl = (ma: string) => {
  const h = hangCua(ma)
  return h ? [h.dvt, ...quyDoiTuDanhMuc(h.ten, h.dvt).map(q => q.dv)] : []
}
const dvtHienNvl = (n: NvlCongThuc) => (n.dvt && dvtCuaNvl(n.ma).includes(n.dvt) ? n.dvt : hangCua(n.ma)?.dvt ?? '')

export function FormCongThucPlus({ sc, mod, ct, soCt }: ScreenProps & { ct?: Row; soCt: number }) {
  const { s, toast } = useSession()
  const nav = useNavigate()
  const viTri = useLocation()
  const path = duongDan(mod, sc)

  const moi = !ct
  const goc = ct ?? (viTri.state as { saoChep?: Row } | null)?.saoChep
  const maMoi = `CTCB${String(soCt + 1).padStart(3, '0')}`
  const [ma] = useState(String(ct?.ma ?? maMoi))

  const [tt, setTt] = useState<TtCongThuc>((ct?.tt as TtCongThuc | undefined) ?? 'on')
  const [sp, setSp] = useState(String(goc?.spMa ?? ''))
  const [dvt, setDvt] = useState(String(goc?.dvt ?? ''))
  const [ngay, setNgay] = useState(String(goc?.ngay ?? '07/10/2026'))
  const [cuaHang, setCuaHang] = useState<string[]>((goc?.cuaHang as string[] | undefined) ?? [])
  const [kenh, setKenh] = useState<string[]>((goc?.kenh as string[] | undefined) ?? [])
  const [moTa, setMoTa] = useState(String(goc?.moTa ?? ''))
  const [nvl, setNvl] = useState<NvlCongThuc[]>(() => (goc ? nvlCua(goc).map(n => ({ ...n })) : []))

  const [moHangLoat, setMoHangLoat] = useState(false)
  const [hienCanhBao, setHienCanhBao] = useState(false)

  const hSp = hangCua(sp)
  const dsDvt = hSp ? [hSp.dvt, ...quyDoiTuDanhMuc(hSp.ten, hSp.dvt).map(q => q.dv)] : []
  const dvtHien = dvt && dsDvt.includes(dvt) ? dvt : hSp?.dvt ?? ''

  const hienTai = JSON.stringify({
    tt,
    sp,
    dvt: dvtHien,
    ngay,
    cuaHang,
    kenh,
    moTa,
    nvl,
  })
  // Lấy mốc từ lần vẽ đầu, cùng cách tính với hienTai nên mở rồi đóng không báo đã đổi
  const gocBanDau = useRef(hienTai).current
  const daDoi = hienTai !== gocBanDau

  const dong = useDong(path)

  const yeuCauDong = () => {
    if (daDoi) {
      setHienCanhBao(true)
    } else {
      dong()
    }
  }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Menu tab Khác luôn nằm sẵn trong DOM ở dạng ẩn, nên chỉ tính lớp đang hiện
        const dangMoLop = [...document.querySelectorAll('.overlay, .pop')].some(e => getComputedStyle(e).display !== 'none')
        if (!dangMoLop) {
          yeuCauDong()
        }
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const doiNvl = (idxGoc: number, p: Partial<NvlCongThuc>) => {
    setNvl(ds => ds.map((n, j) => (j === idxGoc ? { ...n, ...p } : n)))
  }

  const xoaDong = (idxGoc: number) => {
    setNvl(ds => ds.filter((_, j) => j !== idxGoc))
  }

  function luu() {
    const thieu = !sp
      ? 'Chọn sản phẩm'
      : !ngay
        ? 'Nhập ngày áp dụng'
        : !nvl.some(n => n.ma)
          ? 'Thêm nguyên vật liệu thành phần'
          : ''
    if (thieu) {
      toast(thieu, { loai: 'loi' })
      return
    }

    const nvlLuu = nvl.filter(n => n.ma).map(n => ({
      ...n,
      dvt: n.dvt || hangCua(n.ma)?.dvt || '',
    }))

    const nd: Row = {
      ma: moi ? maMoi : ma,
      spMa: sp,
      dvt: dvtHien,
      ngay,
      kenh,
      cuaHang,
      moTa,
      tt,
      nvl: nvlLuu,
    } satisfies Omit<CongThucCb, 'id'>

    if (moi) themPhieu(MAN.cb, { id: `moi-${Date.now()}`, ...nd }, s.ten)
    else suaPhieu(MAN.cb, String(ct.id), nd)

    toast(`Đã lưu công thức ${hSp?.ten ?? ''}`)
    nav(path, { replace: true })
  }

  function saoChep() {
    const nvlLuu = nvl.filter(n => n.ma).map(n => ({
      ...n,
      dvt: n.dvt || hangCua(n.ma)?.dvt || '',
    }))
    nav(`${path}/moi`, {
      state: {
        saoChep: {
          ...ct,
          dvt: dvtHien,
          cuaHang,
          kenh,
          moTa,
          ngay,
          nvl: nvlLuu,
        },
      },
    })
  }

  const dsNvlLoc = useMemo(() => DS_NVL.filter(x => x.ma !== sp), [sp])
  const dsMucHangNvl = useMemo(() => mucHang(dsNvlLoc), [dsNvlLoc])
  const dsMucTenNvl = useMemo(() => dsNvlLoc.map(x => ({ v: x.ma, t: x.ten })), [dsNvlLoc])

  return (
    <div
      className="ctpl-form"
      role="dialog"
      aria-modal="true"
      aria-label={moi ? 'Thêm mới công thức chế biến' : 'Chi tiết công thức chế biến'}
    >
      <div className="ctpl-dau">
        <h3>{moi ? 'Thêm mới công thức chế biến' : 'Chi tiết công thức chế biến'}</h3>
        <button
          type="button"
          className="ctpl-dong"
          title="Đóng (Esc)"
          aria-label="Đóng"
          onClick={yeuCauDong}
        >
          <Icon n="x" className="ic sm" />
        </button>
      </div>

      <div className="ctpl-than">
        <div className="ctpl-cot">
          {/* Khối 1: Thông tin chung, 1 thẻ 2 phần (T994) */}
          <div className="ctpl-hai-khoi">
            <div className="ctpl-khoi ctpl-khoi-trai">
              <div className="ctpl-phan-tieu">Công thức</div>

              <div className="ctpl-hang ctpl-hang-2">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Mã công thức</div>
                  <div className="ctpl-o khoa" data-o="ma" aria-disabled="true">
                    <input
                      type="text"
                      disabled
                      readOnly
                      value={moi ? '' : ma}
                      placeholder={moi ? 'Mã sinh tự động' : undefined}
                    />
                  </div>
                </div>
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Trạng thái</div>
                  <div className="ctpl-o-tt" data-o="tt">
                    <input
                      type="checkbox"
                      className="bat-tat"
                      checked={tt === 'on'}
                      onChange={e => setTt(e.target.checked ? 'on' : 'off')}
                      aria-label="Trạng thái"
                    />
                    <span>{tt === 'on' ? 'Đang hoạt động' : 'Không hoạt động'}</span>
                  </div>
                </div>
              </div>

              <div className="ctpl-hang">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">
                    Sản phẩm <em>*</em>
                  </div>
                  <div className="ctpl-o" data-o="sp">
                    <ChonDanhMuc
                      dm="hang"
                      nhan="sản phẩm"
                      coMa
                      trong="Chọn"
                      value={sp}
                      onChange={v => {
                        setSp(v)
                        const h = hangCua(v)
                        if (h) setDvt(h.dvt)
                      }}
                      ds={mucHang(DS_SP)}
                    />
                  </div>
                </div>
              </div>

              <div className="ctpl-hang ctpl-hang-2">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">
                    Đơn vị tính <em>*</em>
                  </div>
                  <div className={`ctpl-o${dsDvt.length ? '' : ' khoa'}`} data-o="dvt" aria-disabled={dsDvt.length ? undefined : 'true'}>
                    {dsDvt.length > 0 ? (
                      <Select
                        className="inp"
                        aria-label="Đơn vị tính"
                        value={dvtHien}
                        onChange={e => setDvt(e.target.value)}
                        ds={dsDvt.map(d => ({ v: d, t: nhanDvt(d) }))}
                      />
                    ) : (
                      <input
                        type="text"
                        disabled
                        readOnly
                        value=""
                        placeholder="Theo hàng đã chọn"
                      />
                    )}
                  </div>
                </div>
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Ngày áp dụng</div>
                  <div className="ctpl-o" data-o="ngay">
                    <ONgay
                      value={ngay}
                      onChange={setNgay}
                      title="Công thức dùng cho phiếu từ ngày này"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="ctpl-khoi ctpl-khoi-phai">
              <div className="ctpl-phan-tieu">Phạm vi áp dụng</div>

              <div className="ctpl-hang">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Cửa hàng áp dụng</div>
                  <div className="ctpl-o" data-o="cuaHang">
                    <ChonNhieu
                      nhan="Cửa hàng áp dụng"
                      tenDm="cửa hàng"
                      goiY="Để trống nếu áp dụng cho mọi cửa hàng"
                      the
                      value={cuaHang}
                      onChange={setCuaHang}
                      ds={CUA_HANG.map(c => ({
                        v: c.ten,
                        t: c.ten,
                        phu: `Mã: ${c.id.toUpperCase()}`,
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="ctpl-hang">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Kênh áp dụng</div>
                  <div className="ctpl-o" data-o="kenh">
                    <ChonNhieu
                      nhan="Kênh áp dụng"
                      tenDm="kênh bán"
                      goiY="Để trống nếu áp dụng cho mọi kênh"
                      the
                      value={kenh}
                      onChange={setKenh}
                      ds={KENH.map(k => ({ v: k, t: k }))}
                    />
                  </div>
                </div>
              </div>

              <div className="ctpl-hang">
                <div className="ctpl-truong">
                  <div className="ctpl-nhan">Mô tả</div>
                  <div className="ctpl-o" data-o="moTa">
                    <input
                      type="text"
                      value={moTa}
                      onChange={e => setMoTa(e.target.value)}
                      placeholder="Nhập mô tả"
                      aria-label="Mô tả"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Khối 2: Nguyên vật liệu thành phần, 1 thẻ trắng bo góc riêng (T994) */}
          <div className="ctpl-nvl-the">
            <div className="ctpl-tieu-khoi ctpl-nvl-dau">
              <span>Nguyên vật liệu thành phần</span>
              <div className="ctpl-nut-nvl">
                <button
                  type="button"
                  className="ctpl-them"
                  onClick={() => setNvl(ds => [...ds, { ma: '', sl: 0 }])}
                >
                  <Icon n="plus" className="ic sm" />
                  <span>Thêm dòng</span>
                </button>
                <button
                  type="button"
                  className="ctpl-them"
                  onClick={() => setMoHangLoat(true)}
                >
                  <Icon n="plus" className="ic sm" />
                  <span>Thêm hàng loạt</span>
                </button>
              </div>
            </div>

            <div className="ctpl-nvl-wrap">
              <table className="ctpl-nvl">
                <thead>
                  <tr>
                    <th className="c ctpl-col-stt">#</th>
                    <th className="ctpl-col-ma">Mã nguyên vật liệu</th>
                    <th className="ctpl-col-ten">Tên nguyên vật liệu</th>
                    <th className="ctpl-col-dvt">Đơn vị tính</th>
                    <th className="num ctpl-col-sl">Số lượng</th>
                    <th className="c ctpl-col-xoa" />
                  </tr>
                </thead>
                <tbody>
                  {nvl.length > 0 ? (
                    nvl.map((item, index) => {
                      const h = hangCua(item.ma)
                      const dsDvtNvl = dvtCuaNvl(item.ma)
                      const chonMa = (
                        <ChonDanhMuc
                          dm="nvl"
                          nhan="nguyên vật liệu"
                          goiYTim="Tìm mã, tên nguyên vật liệu"
                          coMa
                          chiMa
                          className="inp sm"
                          trong="Chọn"
                          value={item.ma}
                          ds={dsMucHangNvl}
                          onChange={v => doiNvl(index, { ma: v, dvt: undefined })}
                        />
                      )
                      const chonTen = (
                        <ChonDanhMuc
                          dm="nvl"
                          nhan="nguyên vật liệu"
                          goiYTim="Tìm mã, tên nguyên vật liệu"
                          className="inp sm"
                          trong="Chọn"
                          value={item.ma}
                          ds={dsMucTenNvl}
                          onChange={v => doiNvl(index, { ma: v, dvt: undefined })}
                        />
                      )
                      return (
                        <tr key={index}>
                          <td className="c ctpl-nvl-stt">{index + 1}</td>
                          <td className="ctpl-nvl-ma" title={!moi && item.ma ? item.ma : undefined}>
                            {moi ? chonMa : (item.ma ? item.ma : chonMa)}
                          </td>
                          <td className="ctpl-nvl-ten" title={!moi && item.ma ? (h?.ten ?? item.ma) : undefined}>
                            {moi ? chonTen : (item.ma ? (h?.ten ?? item.ma) : chonTen)}
                          </td>
                          <td className="ctpl-nvl-dvt">
                            {dsDvtNvl.length > 1 ? (
                              <Select
                                className="inp sm"
                                aria-label={`Đơn vị tính ${h?.ten ?? ''}`}
                                value={dvtHienNvl(item)}
                                onChange={e => doiNvl(index, { dvt: e.target.value })}
                                ds={dsDvtNvl.map(d => ({ v: d, t: nhanDvt(d) }))}
                              />
                            ) : (
                              nhanDvt(dvtHienNvl(item))
                            )}
                          </td>
                          <td className="num ctpl-nvl-sl">
                            <OSo val={item.sl} onChange={v => doiNvl(index, { sl: v })} />
                          </td>
                          <td className="c ctpl-nvl-thao-tac">
                            <button
                              type="button"
                              className="ctpl-xoa"
                              title="Xoá dòng"
                              aria-label={`Xoá dòng ${index + 1}`}
                              onClick={() => xoaDong(index)}
                            >
                              <Icon n="trash" className="ic sm" />
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="c" style={{ padding: '32px 0', color: 'var(--muted)', textAlign: 'center' }}>
                        Không có dữ liệu
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="ctpl-nvl-chan">
              {nvl.length} nguyên vật liệu
            </div>
          </div>
        </div>
      </div>

      <div className="ctpl-chan">
        {!moi && (
          <button type="button" className="btn" onClick={saoChep}>
            <Icon n="copy" className="ic sm" />Sao chép
          </button>
        )}
        <button type="button" className="btn pri" onClick={luu}>
          Lưu lại
        </button>
      </div>

      {moHangLoat && (
        <ThemHangLoat
          ds={dsNvlLoc.map(h => ({
            ma: h.ma,
            ten: h.ten,
            dvt: h.dvt,
            nhom: h.nhom,
            loai: 'Nguyên vật liệu',
          }))}
          daCo={nvl.map(n => n.ma)}
          onDong={() => setMoHangLoat(false)}
          onXacNhan={dsChon => {
            setNvl(cu => [...cu.filter(n => n.ma), ...dsChon.map(h => ({ ma: h.ma, sl: 1, dvt: h.dvt }))])
            setMoHangLoat(false)
          }}
        />
      )}

      {hienCanhBao && (
        <ThongBao
          loai="canhBao"
          hinh="luu"
          nhan="Chưa lưu"
          tieuDe="Công thức có thay đổi chưa lưu"
          moTa="Đóng bây giờ thì mất các thay đổi trên công thức."
          nutThem={{
            ten: 'Bỏ thay đổi',
            do: true,
            onClick: () => {
              setHienCanhBao(false)
              dong()
            },
          }}
          nutPhu="Ở lại sửa"
          nut={{
            ten: 'Lưu rồi đóng',
            onClick: () => {
              // luu() lưu xong tự về danh sách, thiếu ô thì báo và ở lại form
              setHienCanhBao(false)
              luu()
            },
          }}
          onDong={() => setHienCanhBao(false)}
        />
      )}
    </div>
  )
}
