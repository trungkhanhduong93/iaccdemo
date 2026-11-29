// Gõ số toàn phần mềm (mọi ô inputMode="decimal"): người dùng gõ dấu chấm hay dấu phẩy đều hiểu là dấu thập phân,
// đổi ngay thành dấu thập phân theo Quy định chữ số và dấu phân cách ở Cấu hình chung (Việt Nam là phẩy, Quốc tế là chấm).
// Dấu ngăn nghìn do hệ thống tự chèn, không ai gõ tay. Số dán vào thì người dùng tự định dạng theo quy định của phần mềm, không đoán.
import { dauThap } from './format'

const laOSo = (t: EventTarget | null): t is HTMLInputElement =>
  t instanceof HTMLInputElement && t.inputMode === 'decimal' && !t.readOnly && !t.disabled && ['text', 'tel', 'search', ''].includes(t.type)

let daCai = false
export function caiPhimSo() {
  if (daCai || typeof document === 'undefined') return
  daCai = true
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
    if ((e.key !== '.' && e.key !== ',') || !laOSo(e.target)) return
    const thap = dauThap()
    if (e.key === thap) return
    e.preventDefault()
    document.execCommand('insertText', false, thap)   // đi qua đường gõ thường nên ô vẫn nhận onChange như người dùng gõ
  }, true)
}
