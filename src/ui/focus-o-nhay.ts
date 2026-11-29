// Báo thiếu thông tin ở một ô: cuộn tới ô, focus và nháy ô đó vài lần để người dùng bổ sung ngay.
// Ô nhận diện bằng thuộc tính data-o trên ô hoặc khung chứa ô; khung chứa thì focus ô nhập, nút đầu tiên bên trong.
const NHAY_MS = 2600

export function focusONhay(selector: string) {
  window.setTimeout(() => {
    const goc = document.querySelector<HTMLElement>(selector)
    if (!goc) return
    const o = goc.matches('input,button,select,textarea') ? goc : goc.querySelector<HTMLElement>('input:not([type=hidden]),button,select,textarea') ?? goc
    o.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
    o.focus({ preventScroll: true })
    o.classList.remove('o-loi-nhay')
    void o.offsetWidth   // khởi động lại hiệu ứng khi báo lỗi liên tiếp cùng một ô
    o.classList.add('o-loi-nhay')
    window.setTimeout(() => o.classList.remove('o-loi-nhay'), NHAY_MS)
  }, 150)   // chờ form đổi tab, vẽ xong ô
}
