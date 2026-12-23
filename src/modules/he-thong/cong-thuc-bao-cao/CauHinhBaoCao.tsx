import { useState } from 'react'
import type { ScreenProps } from '../../types'
import type { CheDo, MaMau } from '../../tong-hop/cong-thuc/kieu'
import { cotHien } from '../../tong-hop/cong-thuc/cot'
import { docBanGhiDe, docPhienBan } from '../../tong-hop/cong-thuc/luu'
import { MAU_GOC } from '../../tong-hop/cong-thuc/mau-goc'
import { docBaoCaoTuTao, goiYTuTao, luuBaoCaoTuTao, taoBaoCaoMoi } from '../../tong-hop/cong-thuc/tu-tao'
import { useSession } from '../../../app/session'
import { TrinhSua } from './TrinhSua'

function dinhDangNgay(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** Màn hình Công thức báo cáo gói Pro: danh sách BCTC mẫu, báo cáo tự tạo và trình sửa. */
export function CauHinhBaoCao({ sc }: ScreenProps) {
  const { s, toast } = useSession()
  const [dangSua, setDangSua] = useState<MaMau | null>(null)
  const [, setTick] = useState(0)
  const [moTao, setMoTao] = useState(false)
  const [tenMoi, setTenMoi] = useState('')
  const [kieuTao, setKieuTao] = useState<'trong' | 'mau'>('trong')
  const [nguonMau, setNguonMau] = useState('')
  const [loiTen, setLoiTen] = useState('')
  const [loiNguon, setLoiNguon] = useState('')

  const cheDoBc: CheDo = s.cheDo === 'TT133' ? 'TT133' : 'TT99'

  if (dangSua) {
    return (
      <>
        <h1 className="sr-only">{sc.ten}</h1>
        <TrinhSua
          ma={dangSua}
          onQuayLai={() => {
            setDangSua(null)
            setTick(t => t + 1)
          }}
        />
      </>
    )
  }

  const dsBctc = ['B01', 'B02', 'B03', 'B03GT', 'B09', 'F01']
    .map(b => MAU_GOC[`${cheDoBc}:${b}`])
    .filter(Boolean)

  const dsTuTao = docBaoCaoTuTao(s.donVi)

  const moHopTao = () => {
    setTenMoi('')
    setKieuTao('trong')
    setNguonMau('')
    setLoiTen('')
    setLoiNguon('')
    setMoTao(true)
  }

  const taoMoi = () => {
    const ten = tenMoi.trim()
    let coLoi = false
    if (!ten) {
      setLoiTen('Nhập tên báo cáo để tạo.')
      coLoi = true
    }
    if (kieuTao === 'mau' && !nguonMau) {
      setLoiNguon('Chọn một báo cáo mẫu để sao chép.')
      coLoi = true
    }
    if (coLoi) return
    const mauMoi = taoBaoCaoMoi(ten, kieuTao === 'trong' ? 'trong' : nguonMau, cheDoBc, s.donVi)
    luuBaoCaoTuTao(s.donVi, mauMoi)
    setMoTao(false)
    setTick(t => t + 1)
    toast(`Đã tạo báo cáo "${ten}"`)
  }

  return (
    <>
      <h1 className="sr-only">{sc.ten}</h1>
      <div className="ct-bc" data-hd="dsBc">
        <section className="ct-khoi">
          <div className="ct-khoi-h">
            <h2>Báo cáo tài chính ({cheDoBc})</h2>
            <span className="ct-khoi-phu">Mẫu gốc giữ nguyên, chỉ lưu các dòng công ty sửa.</span>
          </div>
          <table className="ct-rpt-tbl">
            <thead>
              <tr>
                <th>Báo cáo</th>
                <th className="ct-col-tt">Tình trạng</th>
                <th className="ct-col-act">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dsBctc.map(mau => {
                const de = docBanGhiDe(s.donVi, mau.ma)
                const soDong = de ? Object.keys(de.sua).length + de.them.length : 0
                const daSua = Boolean(de && (soDong > 0 || de.cot))
                const laB03 = mau.ma.endsWith(':B03') || Boolean(mau.kyHieu?.startsWith('B03'))
                const tinhTrang = !daSua
                  ? 'Theo mẫu'
                  : soDong > 0
                    ? `Đã sửa ${soDong} dòng · ${dinhDangNgay(de!.suaLuc)}`
                    : `Đã sửa cấu hình cột · ${dinhDangNgay(de!.suaLuc)}`

                return (
                  <tr
                    key={mau.ma}
                    className="ct-the"
                    onClick={() => setDangSua(mau.ma)}
                  >
                    <td>
                      <div className="ct-the-ten">
                        {mau.kyHieu ? `${mau.kyHieu} · ${mau.ten}` : mau.ten}
                      </div>
                      {laB03 && <div className="ct-the-phu">Phương pháp trực tiếp</div>}
                    </td>
                    <td>
                      <span className="ct-the-tt">
                        <span className={`ct-cham ${daSua ? 'sua' : ''}`} />
                        <span>{tinhTrang}</span>
                      </span>
                    </td>
                    <td className="ct-col-act">
                      <button
                        type="button"
                        className="btn sm"
                        onClick={e => {
                          e.stopPropagation()
                          setDangSua(mau.ma)
                        }}
                      >
                        Sửa công thức
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <section className="ct-khoi">
          <div className="ct-khoi-h">
            <h2>Báo cáo tự tạo</h2>
            <button type="button" className="btn pri sm" onClick={moHopTao}>
              + Tạo báo cáo
            </button>
          </div>
          <table className="ct-rpt-tbl">
            <thead>
              <tr>
                <th>Tên báo cáo</th>
                <th className="ct-col-tt">Thông tin</th>
                <th className="ct-col-act">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dsTuTao.length === 0 && (
                <tr>
                  <td colSpan={3} className="ct-the-rong">
                    Chưa có báo cáo tự tạo nào. Bấm "+ Tạo báo cáo" để thêm mẫu mới.
                  </td>
                </tr>
              )}
              {dsTuTao.map(mau => {
                const pbMoiNhat = docPhienBan(s.donVi, mau.ma)[0]
                return (
                  <tr
                    key={mau.ma}
                    className="ct-the"
                    onClick={() => setDangSua(mau.ma)}
                  >
                    <td>
                      <div className="ct-the-ten">{mau.ten}</div>
                    </td>
                    <td>
                      <span className="ct-the-tt">
                        <span className="ct-cham ok" />
                        <span>
                          {cotHien(mau.cot).length} cột · {mau.dong.length} dòng
                          {pbMoiNhat ? ` · Sửa ${dinhDangNgay(pbMoiNhat.luc)}` : ''}
                        </span>
                      </span>
                    </td>
                    <td className="ct-col-act">
                      <button
                        type="button"
                        className="btn sm"
                        onClick={e => {
                          e.stopPropagation()
                          setDangSua(mau.ma)
                        }}
                      >
                        Sửa công thức
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      </div>

      {moTao && (
        <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label="Tạo báo cáo mới">
          <div className="ct-modal">
            <div className="pn-dau ct-modal-h" style={{ flexShrink: 0 }}>
              <h3>Tạo báo cáo</h3>
              <button type="button" className="btn sm" onClick={() => setMoTao(false)}>Đóng</button>
            </div>
            <div className="pn-than ct-modal-b" style={{ minHeight: 0 }}>
              <div className="f">
                <label htmlFor="ct-ten-bao-cao">Tên báo cáo</label>
                <input
                  id="ct-ten-bao-cao"
                  className="inp"
                  placeholder="vd: Chi phí bán hàng theo tháng"
                  value={tenMoi}
                  onChange={e => {
                    setTenMoi(e.target.value)
                    if (loiTen) setLoiTen('')
                  }}
                />
                {loiTen && <div className="ct-chip-phu" style={{ color: 'var(--red)' }}>{loiTen}</div>}
              </div>

              <div className="f">
                <label>Khởi tạo từ</label>
                <div className="ct-tao-chon">
                  <label className={`ct-tao-opt ${kieuTao === 'trong' ? 'chon' : ''}`}>
                    <input
                      type="radio"
                      name="ct-nguon-tao"
                      checked={kieuTao === 'trong'}
                      onChange={() => {
                        setKieuTao('trong')
                        if (loiNguon) setLoiNguon('')
                      }}
                    />
                    <div>
                      <b>Báo cáo trống</b>
                      <small>Chưa có chỉ tiêu, chưa có cột</small>
                    </div>
                  </label>
                  <label className={`ct-tao-opt ${kieuTao === 'mau' ? 'chon' : ''}`}>
                    <input
                      type="radio"
                      name="ct-nguon-tao"
                      checked={kieuTao === 'mau'}
                      onChange={() => {
                        setKieuTao('mau')
                        if (loiNguon) setLoiNguon('')
                      }}
                    />
                    <div>
                      <b>Báo cáo mẫu</b>
                      <small>Sao chép từ một báo cáo đang có</small>
                    </div>
                  </label>
                </div>
              </div>

              {kieuTao === 'mau' && (
                <div className="f">
                  <label>Chọn báo cáo muốn sao chép</label>
                  {loiNguon && <div className="ct-chip-phu" style={{ color: 'var(--red)', marginBottom: 6 }}>{loiNguon}</div>}
                  <div className="ct-tao-chon">
                    <div className="ct-chip-phu">Báo cáo tài chính ({cheDoBc})</div>
                    {dsBctc.map(m => (
                      <label key={m.ma} className={`ct-tao-opt ${nguonMau === m.ma ? 'chon' : ''}`}>
                        <input
                          type="radio"
                          name="ct-mau-chep"
                          checked={nguonMau === m.ma}
                          onChange={() => {
                            setNguonMau(m.ma)
                            if (loiNguon) setLoiNguon('')
                          }}
                        />
                        <div>
                          <b>{m.kyHieu ? `${m.kyHieu} · ${m.ten}` : m.ten}</b>
                        </div>
                      </label>
                    ))}

                    <div className="ct-chip-phu" style={{ marginTop: 6 }}>Mẫu gợi ý</div>
                    {goiYTuTao(cheDoBc).map(g => (
                      <label key={g.khoa} className={`ct-tao-opt ${nguonMau === g.khoa ? 'chon' : ''}`}>
                        <input
                          type="radio"
                          name="ct-mau-chep"
                          checked={nguonMau === g.khoa}
                          onChange={() => {
                            setNguonMau(g.khoa)
                            if (loiNguon) setLoiNguon('')
                          }}
                        />
                        <div>
                          <b>{g.ten}</b>
                          <small>{g.moTa}</small>
                        </div>
                      </label>
                    ))}

                    {dsTuTao.length > 0 && (
                      <>
                        <div className="ct-chip-phu" style={{ marginTop: 6 }}>Báo cáo tự tạo</div>
                        {dsTuTao.map(m => (
                          <label key={m.ma} className={`ct-tao-opt ${nguonMau === m.ma ? 'chon' : ''}`}>
                            <input
                              type="radio"
                              name="ct-mau-chep"
                              checked={nguonMau === m.ma}
                              onChange={() => {
                                setNguonMau(m.ma)
                                if (loiNguon) setLoiNguon('')
                              }}
                            />
                            <div>
                              <b>{m.ten}</b>
                            </div>
                          </label>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="pn-chan ct-modal-f" style={{ flexShrink: 0 }}>
              <button type="button" className="btn" onClick={() => setMoTao(false)}>Huỷ</button>
              <button type="button" className="btn pri" onClick={taoMoi}>Tạo báo cáo</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
