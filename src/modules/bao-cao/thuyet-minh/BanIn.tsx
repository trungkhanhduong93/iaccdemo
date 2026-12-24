// Nút Xuất, In của Thuyết minh BCTC (T1133): dùng lại tờ in, khung xem trước và bộ xuất file của các báo cáo khác.
// Tờ in nằm ẩn ngoài màn; bấm In thì ToGiay mở "Xem trước khi in", đóng lại là về màn soạn.
import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Col, Row } from '../../types'
import { useSession } from '../../../app/session'
import { taoDocx, type PhanWord } from './docx'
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

function docWord(goc: HTMLElement, tt: ThongTin): PhanWord[] {
  const chu = (x: Element | null) => x?.textContent?.trim() ?? ''
  const khoi = [...goc.querySelectorAll('.bc-to-lien .tm-in-khoi')].flatMap((k): PhanWord[] => {
    const muc = k.parentElement?.querySelector('h3')
    const bang = k.querySelector('table')
    const hang = bang
      ? [...bang.querySelectorAll('tr')].map(tr => [...tr.children].map(o => ({
        chu: chu(o),
        dam: o.tagName === 'TH' || tr.classList.contains('dam'),
        can: o.tagName === 'TH' ? 'center' as const : o.classList.contains('num') ? 'right' as const : undefined,
        gop: Number(o.getAttribute('colspan')) || 1,
      })))
      : [...k.querySelectorAll('label')].map(l => [{ chu: chu(l.querySelector('span')) }, { chu: chu(l.querySelector('p')) }])
    const soCot = bang ? bang.querySelectorAll('thead th').length : 2
    return [
      ...(muc ? [{ loai: 'doan' as const, chu: chu(muc), dam: true }] : []),
      { loai: 'doan', chu: chu(k.querySelector('h4')), dam: true },
      { loai: 'bang', hang, vien: !!bang, rong: [bang ? 2 : 1, ...Array<number>(soCot - 1).fill(bang ? 1 : 2)] },
    ]
  })
  return [
    { loai: 'bang', rong: [2, 1], hang: [[{ chu: `${tt.dv.ten}\n${tt.dv.diaChi}\nMST: ${tt.dv.mst}` }, { chu: `Mẫu số ${tt.kyHieu}`, dam: true, can: 'right' }]] },
    { loai: 'doan', chu: tt.tieuDe.toUpperCase(), dam: true, can: 'center', co: 14 },
    { loai: 'doan', chu: tt.phu, nghieng: true, can: 'center' },
    { loai: 'doan', chu: 'Đơn vị tính: đồng', nghieng: true, can: 'right' },
    ...khoi,
    { loai: 'bang', rong: tt.ky.map(() => 1), hang: [tt.ky.map(k => ({ chu: `${k.chucDanh}\n${k.goiY}\n\n\n\n${k.hoTen}`, dam: true, can: 'center' as const }))] },
  ]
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
  const xuatWord = async () => {
    const ten = taoTenFile({ ...tt, kho: 'doc', bang: [], layHtml: () => '' }, 'docx')
    const url = URL.createObjectURL(await taoDocx(docWord(to.current!, tt)))
    const a = document.createElement('a')
    a.href = url
    a.download = ten
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast(`Đã xuất ${ten}`)
  }
  const phat = (ten: 'bc-in' | 'bc-xem-in') => window.dispatchEvent(new CustomEvent(ten))

  return (
    <>
      <Dropdown btnClass="btn sm bc-nut-xuat" align="end" width={180} title="Xuất báo cáo" label={<IconFigmaDownload />}>
        {dong => (
          <>
            <MenuHead>Xuất báo cáo</MenuHead>
            <MenuItem icon="tep-chu" onClick={() => { dong(); xuatWord() }}>Word (.docx)</MenuItem>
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
