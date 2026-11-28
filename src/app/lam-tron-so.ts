// Quy định làm tròn số theo đơn vị, chọn ở Cấu hình kế toán. SessionProvider đặt lại mỗi lần đổi đơn vị hoặc đổi cấu hình;
// hàm tính (bóc tách thuế, làm tròn tiền) đọc theo biến này như kiểu chữ số ở ui/format.ts
export interface LamTronSo {
  donGia: number     // số thập phân đơn giá
  donGiaNgoaiTe: number  // số thập phân đơn giá ngoại tệ
  ngoaiTe: number    // số thập phân số tiền ngoại tệ
  vnd: number        // số thập phân số tiền VND
  soLuong: number    // số thập phân số lượng
  dinhLuong: number  // số thập phân định lượng
  tyLe: number       // số thập phân tỷ lệ
}

export const LAM_TRON_MAC_DINH: LamTronSo = { donGia: 2, donGiaNgoaiTe: 2, ngoaiTe: 2, vnd: 0, soLuong: 2, dinhLuong: 2, tyLe: 2 }

/** Nhãn từng ô ở Cấu hình kế toán, theo thứ tự hiện */
export const O_LAM_TRON: [keyof LamTronSo, string][] = [
  ['donGia', 'Số thập phân đơn giá VND'], ['donGiaNgoaiTe', 'Số thập phân đơn giá ngoại tệ'],
  ['vnd', 'Số thập phân số tiền VND'], ['ngoaiTe', 'Số thập phân số tiền ngoại tệ'],
  ['soLuong', 'Số thập phân số lượng'], ['dinhLuong', 'Số thập phân định lượng'], ['tyLe', 'Số thập phân tỷ lệ'],
]

let hienTai: LamTronSo = LAM_TRON_MAC_DINH
export const datLamTron = (c?: Partial<LamTronSo>) => { hienTai = { ...LAM_TRON_MAC_DINH, ...c } }
export const layLamTron = () => hienTai

/** Làm tròn số tiền VND theo số thập phân đã quy định (mặc định 0: tròn đồng) */
export const tronVnd = (v: number) => {
  const p = 10 ** hienTai.vnd
  return Math.round(v * p) / p
}

/** Đơn giá gồm thuế: tách tiền thuế ra khỏi số tiền đã gồm thuế, làm tròn theo số thập phân VND. tien = tiền đã gồm thuế, ts = thuế suất % */
export const thueTachRa = (tien: number, ts: number) => (ts > 0 ? tronVnd(tien - tien / (1 + ts / 100)) : 0)
