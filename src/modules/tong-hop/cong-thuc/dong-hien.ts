// Danh sách dòng hiện trên báo cáo từ mẫu và kết quả tính, dùng chung cho mọi màn xem (T1114, QD143).
import type { ChiTieu, KetQua, MauBaoCao } from './kieu'

export interface DongHien {
  /** Khoá React, không trùng trong báo cáo */
  key: string
  dong: ChiTieu
  ma: string
  ten: string
  /** Khoá là id cột */
  giaTri: Record<string, number | null>
}

/** Bỏ dòng tích Ẩn; chỉ tiêu có nhóm thì thay bằng các dòng con, dòng con không in mã số. Không tách ra mã nào thì giữ dòng gốc. */
export function dongHienBaoCao(mau: MauBaoCao, kq: KetQua): DongHien[] {
  return mau.dong
    .filter(d => !d.an)
    .flatMap((d): DongHien[] => {
      const con = kq.tach[d.id]
      if (con?.some(x => x.ma)) return con.map(x => ({ key: `${d.id}:${x.ma}`, dong: d, ma: '', ten: x.ten, giaTri: x.giaTri }))
      return [{ key: d.id, dong: d, ma: d.ma ?? '', ten: d.ten, giaTri: kq.giaTri[d.id] ?? {} }]
    })
}
