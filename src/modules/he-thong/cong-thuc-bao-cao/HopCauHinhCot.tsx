// Hộp Cấu hình cột dùng chung cho mọi báo cáo (T1055 mục 8.7). Chữ ký đã chốt cho trình sửa T1057.
import type { CheDo, CotBaoCao, KyTinh, MauBaoCao } from '../../tong-hop/cong-thuc/kieu'

export interface HopCauHinhCotProps {
  /** Tên báo cáo ghi cạnh tiêu đề hộp */
  tenBaoCao: string
  /** Mẫu đã gộp phần công ty sửa; bộ cột đang dùng là mau.cot */
  mau: MauBaoCao
  /** Kỳ chạy thử, dùng cho dòng "Thử dòng …" */
  ky: KyTinh
  cheDo: CheDo
  /** id cột chọn sẵn khi mở bằng bấm tiêu đề cột */
  cotChon?: string
  /** Bấm Áp dụng khi mọi cột đang hiện hết lỗi: trả bộ cột mới */
  onApDung: (cot: CotBaoCao[]) => void
  /** Bấm Huỷ: bỏ mọi thay đổi */
  onHuy: () => void
}

export function HopCauHinhCot(_p: HopCauHinhCotProps) {
  return null // chưa làm: anti C dựng theo art
}
