// F01-DNN (TT133) và S06-DN (TT99) bảng cân đối tài khoản / số phát sinh.
import { heThongTk } from '../../danh-muc/he-thong-tk'
import type { ChiTieu, CotBaoCao, MauBaoCao, ThanhPhan } from './kieu'
import { PS_CO, PS_NO, ct, tong } from './mau-goc-chung'

const COT_F01: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Số dư đầu kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Số dư đầu kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C03', ma: 'C03', ten: 'Phát sinh trong kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C04', ma: 'C04', ten: 'Phát sinh trong kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C05', ma: 'C05', ten: 'Số dư cuối kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C06', ma: 'C06', ten: 'Số dư cuối kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
]

/** 49 tài khoản cấp 1 theo Phụ lục 1 Thông tư 133/2016/TT-BTC (111..911). */
const TK_TT133: readonly [string, string][] = [
  ['111', 'Tiền mặt'],
  ['112', 'Tiền gửi ngân hàng'],
  ['121', 'Chứng khoán kinh doanh'],
  ['128', 'Đầu tư nắm giữ đến ngày đáo hạn'],
  ['131', 'Phải thu của khách hàng'],
  ['133', 'Thuế GTGT được khấu trừ'],
  ['136', 'Phải thu nội bộ'],
  ['138', 'Phải thu khác'],
  ['141', 'Tạm ứng'],
  ['151', 'Hàng mua đang đi đường'],
  ['152', 'Nguyên liệu, vật liệu'],
  ['153', 'Công cụ, dụng cụ'],
  ['154', 'Chi phí sản xuất, kinh doanh dở dang'],
  ['155', 'Thành phẩm'],
  ['156', 'Hàng hoá'],
  ['157', 'Hàng gửi đi bán'],
  ['211', 'Tài sản cố định'],
  ['214', 'Hao mòn tài sản cố định'],
  ['217', 'Bất động sản đầu tư'],
  ['228', 'Đầu tư góp vốn vào đơn vị khác'],
  ['229', 'Dự phòng tổn thất tài sản'],
  ['241', 'Xây dựng cơ bản dở dang'],
  ['242', 'Chi phí trả trước'],
  ['331', 'Phải trả cho người bán'],
  ['333', 'Thuế và các khoản phải nộp Nhà nước'],
  ['334', 'Phải trả người lao động'],
  ['335', 'Chi phí phải trả'],
  ['336', 'Phải trả nội bộ'],
  ['338', 'Phải trả, phải nộp khác'],
  ['341', 'Vay và nợ thuê tài chính'],
  ['352', 'Dự phòng phải trả'],
  ['353', 'Quỹ khen thưởng phúc lợi'],
  ['356', 'Quỹ phát triển khoa học và công nghệ'],
  ['411', 'Vốn đầu tư của chủ sở hữu'],
  ['413', 'Chênh lệch tỷ giá hối đoái'],
  ['418', 'Các quỹ thuộc vốn chủ sở hữu'],
  ['419', 'Cổ phiếu quỹ'],
  ['421', 'Lợi nhuận sau thuế chưa phân phối'],
  ['511', 'Doanh thu bán hàng và cung cấp dịch vụ'],
  ['515', 'Doanh thu hoạt động tài chính'],
  ['611', 'Mua hàng'],
  ['631', 'Giá thành sản xuất'],
  ['632', 'Giá vốn hàng bán'],
  ['635', 'Chi phí tài chính'],
  ['642', 'Chi phí quản lý kinh doanh'],
  ['711', 'Thu nhập khác'],
  ['811', 'Chi phí khác'],
  ['821', 'Chi phí thuế thu nhập doanh nghiệp'],
  ['911', 'Xác định kết quả kinh doanh'],
]

const TK_LUONG_TINH = new Set(['131', '136', '138', '141', '331', '334', '336', '338'])

const taoThanhPhanTk = (ma: string, luongTinh = TK_LUONG_TINH.has(ma)): ThanhPhan[] => {
  const loaiDu = luongTinh ? 'soDuDoiTuong' : 'soDu'
  return [
    { id: `${ma}-1`, cot: 'C01', dau: 1, nguon: { loai: loaiDu, ben: 'no', moc: 'dauKy' }, tk: [ma] },
    { id: `${ma}-2`, cot: 'C02', dau: 1, nguon: { loai: loaiDu, ben: 'co', moc: 'dauKy' }, tk: [ma] },
    { id: `${ma}-3`, cot: 'C03', dau: 1, nguon: PS_NO, tk: [ma] },
    { id: `${ma}-4`, cot: 'C04', dau: 1, nguon: PS_CO, tk: [ma] },
    { id: `${ma}-5`, cot: 'C05', dau: 1, nguon: { loai: loaiDu, ben: 'no', moc: 'cuoiKy' }, tk: [ma] },
    { id: `${ma}-6`, cot: 'C06', dau: 1, nguon: { loai: loaiDu, ben: 'co', moc: 'cuoiKy' }, tk: [ma] },
  ]
}

export function taoF01TT133(): MauBaoCao {
  const dongTk: ChiTieu[] = TK_TT133.map(([ma, ten]) => ct(ma, ten, taoThanhPhanTk(ma)))
  const bieuThucTong = TK_TT133.map(([ma]) => `[${ma}]`).join('+')
  return {
    ma: 'TT133:F01',
    ten: 'Bảng cân đối tài khoản',
    kyHieu: 'F01-DNN',
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_F01,
    dong: [...dongTk, tong('TONG', 'Tổng cộng', bieuThucTong, { dam: true })],
  }
}

export function taoS06TT99(): MauBaoCao {
  const dsTk = heThongTk('TT99').filter(t => t.cap === 1 && t.so.length === 3)
  const dongTk: ChiTieu[] = dsTk.map(t =>
    ct(t.so, t.ten, taoThanhPhanTk(t.so, t.tinhChat === 'Lưỡng tính')),
  )
  const bieuThucTong = dsTk.map(t => `[${t.so}]`).join('+')
  return {
    ma: 'TT99:F01',
    ten: 'Bảng cân đối số phát sinh',
    kyHieu: 'S06-DN',
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_F01,
    dong: [...dongTk, tong('TONG', 'Tổng cộng', bieuThucTong, { dam: true })],
  }
}
