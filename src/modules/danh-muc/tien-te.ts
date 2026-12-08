// Danh mục tiền tệ có sẵn (1.9) và tiền tệ chính của đơn vị (Cấu hình kế toán > Cấu hình chung)
export interface TienTe { ma: string; ten: string; kh: string; le: number }

export const TIEN_TE_MAC_DINH = 'VND'

/** Tiền tệ có sẵn khi tạo đơn vị: VND đứng đầu, sau đó USD, EUR và các loại hay gặp */
export const DS_TIEN_TE: TienTe[] = [
  { ma: 'VND', ten: 'Việt Nam Đồng', kh: 'đ', le: 0 },
  { ma: 'USD', ten: 'Đô la Mỹ', kh: '$', le: 2 },
  { ma: 'EUR', ten: 'Euro', kh: '€', le: 2 },
  { ma: 'GBP', ten: 'Bảng Anh', kh: '£', le: 2 },
  { ma: 'JPY', ten: 'Yên Nhật', kh: '¥', le: 0 },
  { ma: 'CNY', ten: 'Nhân dân tệ', kh: '¥', le: 2 },
  { ma: 'KRW', ten: 'Won Hàn Quốc', kh: '₩', le: 0 },
  { ma: 'SGD', ten: 'Đô la Singapore', kh: 'S$', le: 2 },
  { ma: 'AUD', ten: 'Đô la Úc', kh: 'A$', le: 2 },
  { ma: 'THB', ten: 'Baht Thái', kh: '฿', le: 2 },
]
