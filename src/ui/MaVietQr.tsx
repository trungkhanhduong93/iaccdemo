// Mã VietQR quét được, tự vẽ tại máy (T1143): không thêm thư viện, không gửi dữ liệu ra ngoài.
// Nội dung theo chuẩn VietQR (EMVCo) của NAPAS; mã QR kiểu byte, mức sửa lỗi M, phiên bản 1 đến 10.

const truong = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v

function crc16(s: string) {
  let c = 0xffff
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8
    for (let k = 0; k < 8; k++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff
  }
  return c.toString(16).toUpperCase().padStart(4, '0')
}

/** Chuỗi VietQR chuyển khoản tới số tài khoản. noiDung không dấu */
export function chuoiVietQr(bin: string, soTk: string, tien: number, noiDung: string) {
  const s = truong('00', '01') + truong('01', '12')
    + truong('38', truong('00', 'A000000727') + truong('01', truong('00', bin) + truong('01', soTk)) + truong('02', 'QRIBFTTA'))
    + truong('53', '704') + truong('54', String(Math.round(tien))) + truong('58', 'VN')
    + truong('62', truong('08', noiDung)) + '6304'
  return s + crc16(s)
}

// số byte sửa lỗi mỗi khối và số khối ở mức M, theo phiên bản 1 đến 10
const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26]
const KHOI = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5]

// số học trên trường GF(256)
function nhan(x: number, y: number) {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}
function suaLoi(data: number[], n: number) {
  const g = Array<number>(n).fill(0)
  g[n - 1] = 1
  let r = 1
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) g[j] = nhan(g[j], r) ^ (g[j + 1] ?? 0)
    r = nhan(r, 2)
  }
  const du = Array<number>(n).fill(0)
  for (const b of data) {
    const f = b ^ du.shift()!
    du.push(0)
    g.forEach((h, i) => { du[i] ^= nhan(h, f) })
  }
  return du
}

const soOTho = (v: number) => {
  let n = (16 * v + 128) * v + 64
  if (v >= 2) {
    const a = Math.floor(v / 7) + 2
    n -= (25 * a - 10) * a - 55
    if (v >= 7) n -= 36
  }
  return Math.floor(n / 8)
}

/** Ma trận ô đen trắng của mã QR */
export function maTranQr(chu: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(chu)]
  const sucChua = (v: number) => soOTho(v) - ECC[v - 1] * KHOI[v - 1]
  const demBit = (v: number) => v < 10 ? 8 : 16
  let v = 1
  while (v <= 10 && 4 + demBit(v) + bytes.length * 8 > sucChua(v) * 8) v++
  if (v > 10) throw new Error('Nội dung dài quá cho mã QR')

  // dãy bit: chế độ byte, độ dài, dữ liệu, kết thúc, đệm
  const bit: number[] = []
  const ghi = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bit.push((val >>> i) & 1) }
  ghi(4, 4); ghi(bytes.length, demBit(v)); bytes.forEach(b => ghi(b, 8))
  const cap = sucChua(v) * 8
  ghi(0, Math.min(4, cap - bit.length))
  ghi(0, (8 - bit.length % 8) % 8)
  for (let dem = 0xec; bit.length < cap; dem ^= 0xec ^ 0x11) ghi(dem, 8)
  const data = Array.from({ length: cap / 8 }, (_, i) => bit.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0))

  // chia khối, thêm sửa lỗi, trộn xen kẽ
  const soKhoi = KHOI[v - 1], nEcc = ECC[v - 1], tho = soOTho(v)
  const soNgan = soKhoi - tho % soKhoi, dai = Math.floor(tho / soKhoi) - nEcc
  let k = 0
  const khoi = Array.from({ length: soKhoi }, (_, i) => {
    const d = data.slice(k, k += dai + (i < soNgan ? 0 : 1))
    return { d, e: suaLoi(d, nEcc) }
  })
  const ma: number[] = []
  for (let i = 0; i <= dai; i++) for (const b of khoi) if (i < b.d.length) ma.push(b.d[i])
  for (let i = 0; i < nEcc; i++) for (const b of khoi) ma.push(b.e[i])

  // khung cố định
  const n = v * 4 + 17
  const o = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const khung = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const dat = (x: number, y: number, den: boolean) => { o[y][x] = den; khung[y][x] = true }
  for (let i = 0; i < n; i++) { dat(6, i, i % 2 === 0); dat(i, 6, i % 2 === 0) }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy
      if (x >= 0 && x < n && y >= 0 && y < n) dat(x, y, d !== 2 && d !== 4)
    }
  }
  if (v > 1) {
    const so = Math.floor(v / 7) + 2
    const buoc = Math.ceil((v * 4 + 4) / (so * 2 - 2)) * 2
    const vt = [6]
    for (let p = n - 7; vt.length < so; p -= buoc) vt.splice(1, 0, p)
    vt.forEach((x, i) => vt.forEach((y, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === so - 1) || (i === so - 1 && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) dat(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    }))
  }
  // thông tin định dạng: mức M, mẫu che 0
  let du = 0
  for (let i = 0; i < 10; i++) du = (du << 1) ^ ((du >>> 9) * 0x537)
  const dd = du ^ 0x5412
  const b = (i: number) => ((dd >>> i) & 1) === 1
  for (let i = 0; i <= 5; i++) dat(8, i, b(i))
  dat(8, 7, b(6)); dat(8, 8, b(7)); dat(7, 8, b(8))
  for (let i = 9; i < 15; i++) dat(14 - i, 8, b(i))
  for (let i = 0; i < 8; i++) dat(n - 1 - i, 8, b(i))
  for (let i = 8; i < 15; i++) dat(8, n - 15 + i, b(i))
  dat(8, n - 8, true)
  if (v >= 7) {
    let r = v
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25)
    const bits = (v << 12) | r
    for (let i = 0; i < 18; i++) {
      const den = ((bits >>> i) & 1) === 1, x = n - 11 + i % 3, y = Math.floor(i / 3)
      dat(x, y, den); dat(y, x, den)
    }
  }

  // xếp dữ liệu theo đường zíc zắc rồi che mẫu 0
  let i = 0
  for (let phai = n - 1; phai >= 1; phai -= 2) {
    if (phai === 6) phai = 5
    for (let doc = 0; doc < n; doc++) for (let j = 0; j < 2; j++) {
      const x = phai - j, y = ((phai + 1) & 2) === 0 ? n - 1 - doc : doc
      if (khung[y][x]) continue
      const den = i < ma.length * 8 && ((ma[i >>> 3] >>> (7 - (i & 7))) & 1) === 1
      i++
      o[y][x] = den !== ((x + y) % 2 === 0)
    }
  }
  return o
}

export function MaVietQr({ chuoi, nhan: ten }: { chuoi: string; nhan: string }) {
  const o = maTranQr(chuoi)
  const n = o.length + 8   // viền trắng 4 ô
  const d = o.map((h, y) => h.map((den, x) => den ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('')
  return (
    <svg className="tbao-qr-ma" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={ten} shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  )
}
