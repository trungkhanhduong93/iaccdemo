// Tệp Word .docx của Thuyết minh BCTC (T1133): vài tệp XML gói zip bằng ui/zip, không thêm thư viện.
import { taoZip } from '../../../ui/zip'

export interface ChuWord { chu: string; dam?: boolean; nghieng?: boolean; can?: 'center' | 'right'; co?: number; gop?: number }
export type PhanWord =
  | ({ loai: 'doan' } & ChuWord)
  | { loai: 'bang'; hang: ChuWord[][]; rong: number[]; vien?: boolean }   // rong: tỷ lệ các cột

const RONG_CHU = 9639   // A4 lề trái 2,5 cm, phải 1,5 cm, tính bằng twip
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const doan = (c: ChuWord, sau = 60) => `<w:p><w:pPr><w:spacing w:after="${sau}"/>${c.can ? `<w:jc w:val="${c.can}"/>` : ''}</w:pPr>${c.chu.split('\n').map((dong, i) =>
  `<w:r><w:rPr>${c.dam ? '<w:b/>' : ''}${c.nghieng ? '<w:i/>' : ''}${c.co ? `<w:sz w:val="${c.co * 2}"/>` : ''}</w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(dong)}</w:t></w:r>`).join('')}</w:p>`

function bang(p: Extract<PhanWord, { loai: 'bang' }>) {
  const tong = p.rong.reduce((a, x) => a + x, 0)
  const rong = p.rong.map(x => Math.round(x / tong * RONG_CHU))
  const vien = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
    .map(c => `<w:${c} w:val="${p.vien ? 'single' : 'nil'}" w:sz="4" w:color="000000"/>`).join('')
  return `<w:tbl><w:tblPr><w:tblW w:w="${RONG_CHU}" w:type="dxa"/><w:tblBorders>${vien}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${rong.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${p.hang.map(h => {
    let i = 0
    return `<w:tr>${h.map(o => {
      const gop = o.gop ?? 1
      const w = rong.slice(i, i += gop).reduce((a, x) => a + x, 0)
      return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${gop > 1 ? `<w:gridSpan w:val="${gop}"/>` : ''}</w:tcPr>${doan(o, 0)}</w:tc>`
    }).join('')}</w:tr>`
  }).join('')}</w:tbl>`
}

export function taoDocx(ds: PhanWord[]): Promise<Blob> {
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
  const dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  const tep = (ten: string, noi: string) => ({ ten, blob: new Blob([dau + noi]) })
  const than = ds.map(p => p.loai === 'doan' ? doan(p) : bang(p)).join('')
  return taoZip([
    tep('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'),
    tep('_rels/.rels', '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
    tep('word/_rels/document.xml.rels', '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
    tep('word/styles.xml', `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`),
    // Sau bảng luôn có một đoạn trống để hai bảng liền nhau không dính thành một
    tep('word/document.xml', `<w:document ${W}><w:body>${than.replace(/<\/w:tbl>/g, '</w:tbl><w:p/>')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1417" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`),
  ])
}
