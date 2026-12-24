// Nút Xuất, In của Thuyết minh BCTC (T1133): dùng lại tờ in, khung xem trước và bộ xuất file của các báo cáo khác.
// Tờ in nằm ẩn ngoài màn; bấm In thì ToGiay mở "Xem trước khi in", đóng lại là về màn soạn.
import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Col, Row } from '../../types'
import { useSession } from '../../../app/session'
import { Dropdown, MenuHead, MenuItem } from '../../../ui/Dropdown'
import { IconFigmaDownload, IconFigmaPrinter } from '../../../ui/IconFigma'
import { ToGiay } from '../../../ui/bao-cao/ToGiay'
import { taoTenFile, xuatFile, type NguonXuat } from '../../../ui/bao-cao/xuat'

type ThongTin = Omit<NguonXuat, 'bang' | 'kho' | 'layHtml'>

// File Excel, CSV, XML lấy đúng chữ và số đang có trên tờ in, mỗi khối thuyết minh một bảng
function docBang(goc: HTMLElement): NguonXuat['bang'] {
  const chu = (e: Element | null) => e?.textContent?.trim() ?? ''
  const so = (s: string) => /^[(-]?[\d.\s]+\)?$/.test(s) ? Number(s.replace(/[^\d]/g, '')) * (/^[(-]/.test(s) ? -1 : 1) : s
  return [...goc.querySelectorAll('.tm-in-khoi')].map(k => {
    const ten = chu(k.querySelector('h4'))
    const bang = k.querySelector('table')
    if (!bang) {
      return {
        cols: [{ k: 'a', t: ten }, { k: 'b', t: 'Nội dung' }] as Col[],
        rows: [...k.querySelectorAll('label')].map(l => ({ a: chu(l.querySelector('span')), b: chu(l.querySelector('p')) }) as Row),
      }
    }
    const cols = [...bang.querySelectorAll('thead th')].map((th, i) => ({ k: `c${i}`, t: i ? chu(th) : ten, num: th.classList.contains('num') }) as Col)
    const rows = [...bang.querySelectorAll('tbody tr')].map(tr => {
      const r: Record<string, string | number> = { _z: 1 }
      if (tr.classList.contains('dam')) r._b = 1
      ;[...tr.children].forEach((td, i) => { r[`c${i}`] = td.classList.contains('num') ? so(chu(td)) : chu(td) })
      return r as Row
    })
    return { cols, rows }
  })
}

// Word mở được tệp HTML đuôi .doc. Word không hiểu flex, grid nên phần đầu, chữ đã điền và chữ ký dựng lại bằng bảng
function xuatWord(goc: HTMLElement, tt: ThongTin, ten: string) {
  const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const chu = (x: Element | null) => e(x?.textContent?.trim() ?? '')
  const khoi = [...goc.querySelectorAll('.bc-to-lien .tm-in-khoi')].map(k => {
    const bang = k.querySelector('table')
    const than = bang
      ? `<table class="so">${[...bang.querySelectorAll('tr')].map(tr => `<tr${tr.classList.contains('dam') ? ' class="dam"' : ''}>${[...tr.children].map(o =>
        `<${o.tagName}${o.classList.contains('num') ? ' align="right"' : ''}${o.hasAttribute('colspan') ? ` colspan="${o.getAttribute('colspan')}"` : ''}>${chu(o)}</${o.tagName}>`).join('')}</tr>`).join('')}</table>`
      : `<table>${[...k.querySelectorAll('label')].map(l => `<tr><td width="30%">${chu(l.querySelector('span'))}</td><td>${chu(l.querySelector('p'))}</td></tr>`).join('')}</table>`
    const muc = k.parentElement?.querySelector('h3')
    return `${muc ? `<h3>${chu(muc)}</h3>` : ''}<h4>${chu(k.querySelector('h4'))}</h4>${than}`
  }).join('')
  const html = `<html><head><meta charset="utf-8"><style>
@page Trang { size: 21cm 29.7cm; margin: 2cm 1.5cm 2cm 2.5cm; }
div.Trang { page: Trang; }
body { font-family: "Times New Roman", serif; font-size: 12pt; }
h2 { text-align: center; font-size: 14pt; } h3 { font-size: 12pt; } h4 { font-size: 12pt; margin-bottom: 4pt; }
table { width: 100%; border-collapse: collapse; } td, th { vertical-align: top; padding: 2pt 4pt; }
table.so td, table.so th { border: 1pt solid #000; } tr.dam td { font-weight: bold; }
</style></head><body><div class="Trang">
<table><tr><td><b>${e(tt.dv.ten)}</b><br>${e(tt.dv.diaChi)}<br>MST: ${e(tt.dv.mst)}</td><td align="right"><b>Mẫu số ${e(tt.kyHieu ?? '')}</b></td></tr></table>
<h2>${e(tt.tieuDe.toUpperCase())}</h2><p align="center">${e(tt.phu)}. Đơn vị tính: đồng</p>
${khoi}
<br><table><tr>${tt.ky.map(k => `<td align="center"><b>${e(k.chucDanh)}</b><br><i>(Ký, họ tên)</i></td>`).join('')}</tr></table>
</div></body></html>`
  const url = URL.createObjectURL(new Blob(['\uFEFF' + html], { type: 'application/msword' }))
  const a = document.createElement('a')
  a.href = url
  a.download = ten
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function BanIn({ tt, dau, than, cuoi }: { tt: ThongTin; dau: ReactNode; than: ReactNode; cuoi: ReactNode }) {
  const { toast } = useSession()
  const to = useRef<HTMLDivElement>(null)
  const layHtml = useRef<(() => string) | null>(null)

  const xuat = async (dinhDang: 'xlsx' | 'csv' | 'html' | 'xml') => {
    const n: NguonXuat = { ...tt, kho: 'doc', bang: docBang(to.current!), layHtml: () => layHtml.current?.() ?? '' }
    try {
      await xuatFile(dinhDang, n)
      toast(`Đã xuất ${taoTenFile(n, dinhDang)}`)
    } catch {
      toast('Lỗi xuất file')
    }
  }
  const phat = (ten: 'bc-in' | 'bc-xem-in') => window.dispatchEvent(new CustomEvent(ten))

  return (
    <>
      <Dropdown btnClass="btn sm bc-nut-xuat" align="end" width={180} title="Xuất báo cáo" label={<IconFigmaDownload />}>
        {dong => (
          <>
            <MenuHead>Xuất báo cáo</MenuHead>
            <MenuItem icon="tep-chu" onClick={() => {
              dong()
              const ten = taoTenFile({ ...tt, kho: 'doc', bang: [], layHtml: () => '' }, 'doc')
              xuatWord(to.current!, tt, ten)
              toast(`Đã xuất ${ten}`)
            }}>Word (.doc)</MenuItem>
            <MenuItem icon="tep-bang" onClick={() => { dong(); xuat('xlsx') }}>Excel (.xlsx)</MenuItem>
            <MenuItem icon="tep-chu" onClick={() => { dong(); xuat('csv') }}>CSV (.csv)</MenuItem>
            <MenuItem icon="in-gon" onClick={() => { dong(); phat('bc-in'); toast('Chọn máy in "Lưu dưới dạng PDF" để lưu file') }}>PDF (hộp in)</MenuItem>
            <MenuItem icon="tep-ma" onClick={() => { dong(); xuat('html') }}>HTML (.html)</MenuItem>
            <MenuItem icon="tep-ma" onClick={() => { dong(); xuat('xml') }}>XML (.xml)</MenuItem>
          </>
        )}
      </Dropdown>
      <button type="button" className="btn sm" title="Xem trước khi in" onClick={() => phat('bc-xem-in')}><IconFigmaPrinter />In</button>
      {createPortal(
        <div ref={to} className="tm-an" aria-hidden inert>
          <ToGiay dau={dau} than={than} cuoi={cuoi} khoMacDinh="doc" layHtmlRef={layHtml} />
        </div>,
        document.body,
      )}
    </>
  )
}
