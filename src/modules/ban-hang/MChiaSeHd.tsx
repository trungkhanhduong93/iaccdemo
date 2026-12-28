/** Điện thoại: tấm Chia sẻ hoá đơn điện tử (T1175, QD157). Chọn người nhận, chọn ứng dụng hoặc lưu file PDF.
 *  Bản demo mô phỏng danh sách người nhận, không gửi thật. App thật gọi bảng chia sẻ của điện thoại (`chiaSeFile`),
 *  vì app không đọc được danh bạ Zalo, Messenger. */
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useSession } from '../../app/session'
import { fold } from '../../ui/format'
import { Icon } from '../../ui/Icon'
import { taiVe } from '../../ui/luuFile'
import type { HdDaXuat, TtXem } from './hddt'
import { UNG_DUNG } from './HopChiaSeHd'
import { pdfHd } from './hddtFile'

interface NguoiNhan { ten: string; phu: string; ud: string[] }

const DS_UD: { ma: string; ten: string; logo: ReactNode }[] = [...UNG_DUNG, { ma: 'email', ten: 'Email', logo: <Icon n="mail" className="ic" /> }]

const GUI_GAN_DAY: NguoiNhan[] = [
  { ten: 'Nguyễn Thu Hà', phu: 'Gửi gần nhất 02/10/2026', ud: ['zalo', 'whatsapp', 'email'] },
  { ten: 'Trần Quốc Bảo', phu: 'Gửi gần nhất 28/09/2026', ud: ['telegram', 'whatsapp', 'email'] },
  { ten: 'Phạm Minh Anh', phu: 'Gửi gần nhất 21/09/2026', ud: ['messenger', 'telegram', 'email'] },
  { ten: 'Đỗ Gia Hân', phu: 'Gửi gần nhất 15/09/2026', ud: ['zalo', 'messenger', 'whatsapp'] },
]

const chuTat = (ten: string) => ten.trim().split(/\s+/).slice(-2).map(x => x[0]).join('').toUpperCase()

export function MChiaSeHd({ hd, t, onDong }: { hd: HdDaXuat; t: TtXem; onDong: () => void }) {
  const { toast } = useSession()
  const [ud, setUd] = useState<string | null>(null)
  const [chon, setChon] = useState<string[]>([])
  const [tim, setTim] = useState('')
  const tenFile = `Hoá đơn ${hd.so}.pdf`

  const nguoiMua = t.khongLay ? '' : t.k.tenNm || t.k.tenDv
  const ds: NguoiNhan[] = [
    ...(nguoiMua ? [{ ten: nguoiMua, phu: 'Người mua trên hoá đơn', ud: t.k.email ? ['zalo', 'email'] : ['zalo'] }] : []),
    ...GUI_GAN_DAY.filter(n => n.ten !== nguoiMua),
  ]
  const kenh = DS_UD.find(u => u.ma === ud)
  const dsKenh = ds.filter(n => ud && n.ud.includes(ud) && fold(n.ten).includes(fold(tim.trim())))

  const moKenh = (ma: string, nguoi: string[] = []) => { setUd(ma); setChon(nguoi); setTim('') }

  // Esc chỉ đóng tấm chia sẻ, không đóng hoá đơn phía sau
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onDong()
    }
    window.addEventListener('keydown', on, true)
    return () => window.removeEventListener('keydown', on, true)
  }, [onDong])

  const gui = () => {
    toast(`Đã gửi hoá đơn cho ${chon.length === 1 ? chon[0] : `${chon.length} người`} qua ${kenh!.ten}`)
    onDong()
  }
  const luu = () => {
    const pdf = pdfHd(hd, t)
    taiVe(pdf, tenFile)
    toast(`Đã lưu ${tenFile} vào Tệp`, { nut: { ten: 'Mở', onClick: () => window.open(URL.createObjectURL(pdf), '_blank') } })
    onDong()
  }

  return createPortal(
    <div className="m-tam-overlay cshd-nen" onClick={onDong}>
      <div className="m-tam-hop" role="dialog" aria-modal="true" aria-label={kenh ? `Gửi qua ${kenh.ten}` : 'Chia sẻ hoá đơn'} onClick={e => e.stopPropagation()}>
        <div className="m-tam-keo" />
        <div className="m-tam-dau">
          {kenh && <button type="button" className="m-tam-dong-btn" onClick={() => setUd(null)} aria-label="Quay lại"><Icon n="chevl" className="ic sm" /></button>}
          <h2 className="m-tam-tieu">{kenh ? `Gửi qua ${kenh.ten}` : 'Chia sẻ hoá đơn'}</h2>
          <button type="button" className="m-tam-dong-btn" onClick={onDong} aria-label="Đóng"><Icon n="x" className="ic sm" /></button>
        </div>
        <div className="cshd-file">
          <span className="cshd-pdf" aria-hidden="true">PDF</span>
          <span><b>{tenFile}</b><small>Gửi file PDF của hoá đơn này</small></span>
        </div>
        {kenh ? <>
          <div className="m-tam-tim-wrap">
            <Icon n="search" className="ic sm m-tam-tim-ic" />
            <input type="text" className="m-tam-tim-inp" placeholder="Tìm tên người nhận" aria-label="Tìm tên người nhận" value={tim} onChange={e => setTim(e.target.value)} />
          </div>
          <div className="cshd-ds">
            {dsKenh.map(n => {
              const co = chon.includes(n.ten)
              return (
                <button key={n.ten} type="button" className="cshd-dong" role="checkbox" aria-checked={co} onClick={() => setChon(co ? chon.filter(x => x !== n.ten) : [...chon, n.ten])}>
                  <span className={`cshd-av mau${ds.indexOf(n)}`} aria-hidden="true">{chuTat(n.ten)}</span>
                  <span className="cshd-chu"><b>{n.ten}</b><small>{n.phu}</small></span>
                  <span className="cshd-tich" aria-hidden="true">{co && <Icon n="check" className="ic sm" />}</span>
                </button>
              )
            })}
            {!dsKenh.length && <p className="cshd-trong">Không tìm thấy người nhận</p>}
          </div>
          <button type="button" className="cshd-gui" disabled={!chon.length} onClick={gui}>{chon.length ? `Gửi cho ${chon.length} người` : 'Chọn người nhận'}</button>
        </> : <>
          <h3 className="cshd-nhan">Gửi cho</h3>
          <div className="cshd-hang">
            {ds.map((n, i) => (
              <button key={n.ten} type="button" className="cshd-o" onClick={() => moKenh(n.ud[0], [n.ten])}>
                <span className={`cshd-av mau${i}`} aria-hidden="true">{chuTat(n.ten)}<i>{DS_UD.find(u => u.ma === n.ud[0])!.logo}</i></span>
                <span className="cshd-ten">{n.ten}</span>
              </button>
            ))}
          </div>
          <h3 className="cshd-nhan">Ứng dụng</h3>
          <div className="cshd-hang">
            {DS_UD.map(u => (
              <button key={u.ma} type="button" className="cshd-o" onClick={() => moKenh(u.ma)}>
                <span className="cshd-ud" aria-hidden="true">{u.logo}</span>
                <span className="cshd-ten">{u.ten}</span>
              </button>
            ))}
          </div>
          <button type="button" className="cshd-luu" onClick={luu}>
            <span className="cshd-luu-ic" aria-hidden="true"><Icon n="download" className="ic" /></span>
            <span><b>Lưu file PDF</b><small>Lưu vào thư mục Tệp của điện thoại</small></span>
          </button>
        </>}
      </div>
    </div>,
    document.body,
  )
}
