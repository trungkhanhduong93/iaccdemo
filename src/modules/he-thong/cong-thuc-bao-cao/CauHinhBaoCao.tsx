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
  const [nguonMoi, setNguonMoi] = useState('trong')
  const [loiTen, setLoiTen] = useState('')

  const cheDoBc: CheDo = s.cheDo === 'TT133' ? 'TT133' : 'TT99'

  if (dangSua) {
    return (
      <div className="page">
        <h1 className="sr-only">{sc.ten}</h1>
        <TrinhSua
          ma={dangSua}
          onQuayLai={() => {
            setDangSua(null)
            setTick(t => t + 1)
          }}
        />
      </div>
    )
  }

  const dsBctc = ['B01', 'B02', 'B03']
    .map(b => MAU_GOC[`${cheDoBc}:${b}`])
    .filter(Boolean)

  const dsTuTao = docBaoCaoTuTao(s.donVi)

  const moHopTao = () => {
    setTenMoi('')
    setNguonMoi('trong')
    setLoiTen('')
    setMoTao(true)
  }

  const taoMoi = () => {
    const ten = tenMoi.trim()
    if (!ten) {
      setLoiTen('Nhập tên báo cáo để tạo.')
      return
    }
    const mauMoi = taoBaoCaoMoi(ten, nguonMoi, cheDoBc)
    luuBaoCaoTuTao(s.donVi, mauMoi)
    setMoTao(false)
    setTick(t => t + 1)
    toast(`Đã tạo báo cáo "${ten}"`)
  }

  return (
    <div className="page">
      <h1 className="sr-only">{sc.ten}</h1>
      <div className="ct-bc">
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
            <div className="pn-dau ct-modal-h">
              <h3>Tạo báo cáo</h3>
              <button type="button" className="btn sm" onClick={() => setMoTao(false)}>Đóng</button>
            </div>
            <div className="pn-than ct-modal-b">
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
                  <label className={`ct-tao-opt ${nguonMoi === 'trong' ? 'chon' : ''}`}>
                    <input
                      type="radio"
                      name="ct-nguon-tao"
                      checked={nguonMoi === 'trong'}
                      onChange={() => setNguonMoi('trong')}
                    />
                    <div>
                      <b>Trống</b>
                      <small>Tạo báo cáo mới chưa có chỉ tiêu</small>
                    </div>
                  </label>
                  <label className={`ct-tao-opt ${nguonMoi === 'chepB02' ? 'chon' : ''}`}>
                    <input
                      type="radio"
                      name="ct-nguon-tao"
                      checked={nguonMoi === 'chepB02'}
                      onChange={() => setNguonMoi('chepB02')}
                    />
                    <div>
                      <b>Chép từ B02</b>
                      <small>Lấy sẵn các chỉ tiêu và cột của B02 ({cheDoBc})</small>
                    </div>
                  </label>
                  {goiYTuTao(cheDoBc).map(g => (
                    <label key={g.khoa} className={`ct-tao-opt ${nguonMoi === g.khoa ? 'chon' : ''}`}>
                      <input
                        type="radio"
                        name="ct-nguon-tao"
                        checked={nguonMoi === g.khoa}
                        onChange={() => setNguonMoi(g.khoa)}
                      />
                      <div>
                        <b>{g.ten}</b>
                        <small>{g.moTa}</small>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="pn-chan ct-modal-f">
              <button type="button" className="btn" onClick={() => setMoTao(false)}>Huỷ</button>
              <button type="button" className="btn pri" onClick={taoMoi}>Tạo báo cáo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
