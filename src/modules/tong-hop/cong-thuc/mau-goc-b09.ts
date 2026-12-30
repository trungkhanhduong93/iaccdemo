// B09 thuyết minh BCTC phần số liệu, TT99 (B09-DN) và TT133 (B09-DNN) (T1099).
import type { ChiTieu, CotBaoCao, MauBaoCao } from './kieu'
import { b01, b02, ct, td, tong } from './mau-goc-chung'

/** C01: số cuối kỳ (dòng số dư) hoặc năm nay (dòng phát sinh); C02: đầu năm hoặc năm trước. */
const COT_B09: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Cuối kỳ / Năm nay', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Đầu năm / Năm trước', kieu: 'dong', dinhDang: 'so', hien: true },
]

type Dong = readonly [string, string, readonly string[], 'no' | 'co', 1 | -1]

const dongSoDu = (ds: readonly Dong[], cap: 0 | 1 | 2 | 3 = 1): ChiTieu[] => ds.map(([id, ten, tk, ben, dau]) =>
  ct(id, ten, b01(`${id}-1`, dau, ben, [...tk]), { cap }),
)

const dongPhatSinh = (ds: readonly Dong[], cap: 0 | 1 | 2 | 3 = 1): ChiTieu[] => ds.map(([id, ten, tk, ben, dau]) =>
  ct(id, ten, b02(`${id}-1`, dau, ben, [...tk]), { cap }),
)

/** Hệ thống chưa tách kỳ hạn hay tương đương tiền theo tài khoản: kế toán gõ số, dòng ngắn hạn lấy cả số dư TK */
const nhapTay = (id: string, ten: string): ChiTieu => ({ id, ma: id, ten, cap: 1, kieu: 'nhapTay', phapDinh: true })

// Số dư thuế giữ dấu: phần phải nộp và phải thu chặn âm về 0 như B01
const dongThue = (prefix: string, ben: 'no' | 'co'): ChiTieu[] => dongSoDu([
  [`${prefix}.1`, 'Thuế giá trị gia tăng', ['3331'], ben, 1],
  [`${prefix}.2`, 'Thuế tiêu thụ đặc biệt', ['3332'], ben, 1],
  [`${prefix}.3`, 'Thuế xuất khẩu, nhập khẩu', ['3333'], ben, 1],
  [`${prefix}.4`, 'Thuế thu nhập doanh nghiệp', ['3334'], ben, 1],
  [`${prefix}.5`, 'Thuế thu nhập cá nhân', ['3335'], ben, 1],
  [`${prefix}.6`, 'Thuế tài nguyên', ['3336'], ben, 1],
  [`${prefix}.7`, 'Thuế nhà đất, tiền thuê đất', ['3337'], ben, 1],
  [`${prefix}.8`, 'Thuế bảo vệ môi trường và các loại thuế khác', ['3338', '3339'], ben, 1],
]).map(d => ({ ...d, amVe0: true }))

const phanV = (cheDo: 'TT99' | 'TT133'): ChiTieu[] => [
  td('V', 'V. Thông tin bổ sung cho các khoản mục trình bày trong Báo cáo tình hình tài chính'),
  td('V01', '1. Tiền'),
  ...dongSoDu([
    ['V01.1', 'Tiền mặt', ['111'], 'no', 1], ['V01.2', 'Tiền gửi ngân hàng', ['112'], 'no', 1],
    ...(cheDo === 'TT99' ? [['V01.3', 'Tiền đang chuyển', ['113'], 'no', 1] as Dong] : []),
  ]),
  nhapTay('V01.4', 'Các khoản tương đương tiền'),
  tong('V01.5', 'Cộng', cheDo === 'TT99' ? '[V01.1]+[V01.2]+[V01.3]+[V01.4]' : '[V01.1]+[V01.2]+[V01.4]', { dam: true }),
  td('V02', '2. Đầu tư tài chính'),
  ...dongSoDu([
    ['V02.1', 'Chứng khoán kinh doanh', ['121'], 'no', 1],
    ['V02.2', 'Đầu tư nắm giữ đến ngày đáo hạn', cheDo === 'TT99' ? ['1281', '1282', '1288'] : ['1281', '1288'], 'no', 1],
    ['V02.3', 'Đầu tư góp vốn vào đơn vị khác', cheDo === 'TT99' ? ['221', '222', '2281', '2288'] : ['228'], 'no', 1],
    ['V02.4', 'Dự phòng tổn thất đầu tư tài chính (*)', ['2291', '2292'], 'co', -1],
  ]),
  tong('V02.5', 'Cộng', '[V02.1]+[V02.2]+[V02.3]+[V02.4]', { dam: true }),
  td('V03', '3. Phải thu của khách hàng'),
  ...dongSoDu([
    ['V03.1', 'Phải thu khách hàng ngắn hạn', ['131'], 'no', 1],
  ]),
  nhapTay('V03.2', 'Phải thu khách hàng dài hạn'),
  ...dongSoDu([['V03.4', 'Dự phòng phải thu khó đòi (*)', ['2293'], 'co', -1]]),
  tong('V03.5', 'Cộng', '[V03.1]+[V03.2]+[V03.4]', { dam: true }),
  td('V04', '4. Phải thu khác'),
  ...dongSoDu([
    ...(cheDo === 'TT99' ? [['V04.1', 'Phải thu về cho vay', ['1283'], 'no', 1] as Dong] : []),
    ['V04.2', 'Phải thu nội bộ', ['136'], 'no', 1],
    ['V04.3', 'Phải thu về tạm ứng', ['141'], 'no', 1],
    ['V04.4', 'Phải thu khác', cheDo === 'TT99' ? ['1381', '1388'] : ['1381', '1386', '1388'], 'no', 1],
  ]),
  tong('V04.5', 'Cộng', cheDo === 'TT99' ? '[V04.1]+[V04.2]+[V04.3]+[V04.4]' : '[V04.2]+[V04.3]+[V04.4]', { dam: true }),
  td('V05', '5. Hàng tồn kho'),
  ...dongSoDu([
    ['V05.1', 'Hàng mua đang đi đường', ['151'], 'no', 1], ['V05.2', 'Nguyên liệu, vật liệu', ['152'], 'no', 1],
    ['V05.3', 'Công cụ, dụng cụ', ['153'], 'no', 1], ['V05.4', 'Chi phí sản xuất, kinh doanh dở dang', ['154'], 'no', 1],
    ['V05.5', 'Thành phẩm', ['155'], 'no', 1], ['V05.6', 'Hàng hóa', ['156'], 'no', 1],
    ['V05.7', 'Hàng gửi đi bán', ['157'], 'no', 1],
    ...(cheDo === 'TT99' ? [['V05.8', 'Hàng hóa bất động sản', ['158'], 'no', 1] as Dong] : []),
    ['V05.9', 'Dự phòng giảm giá hàng tồn kho (*)', ['2294'], 'co', -1],
  ]),
  tong('V05.10', 'Cộng', cheDo === 'TT99'
    ? '[V05.1]+[V05.2]+[V05.3]+[V05.4]+[V05.5]+[V05.6]+[V05.7]+[V05.8]+[V05.9]'
    : '[V05.1]+[V05.2]+[V05.3]+[V05.4]+[V05.5]+[V05.6]+[V05.7]+[V05.9]', { dam: true }),
  td('V06', '6. Tài sản cố định hữu hình'),
  // TT133: 211 trừ thuê tài chính 2112 và vô hình 2113, vì sổ cũ còn ghi nguyên giá ở 211 chưa tách
  ct('V06.1', 'Nguyên giá', [...b01('V06.1-1', 1, 'no', ['211']), ...(cheDo === 'TT99' ? [] : b01('V06.1-tru', -1, 'no', ['2112', '2113']))], { cap: 1 }),
  ...dongSoDu([['V06.2', 'Hao mòn lũy kế (*)', ['2141'], 'co', 1]]),
  tong('V06.3', 'Giá trị còn lại', '[V06.1]-[V06.2]', { dam: true }),
  td('V07', '7. Tài sản cố định vô hình'),
  ...dongSoDu([['V07.1', 'Nguyên giá', cheDo === 'TT99' ? ['213'] : ['2113'], 'no', 1], ['V07.2', 'Hao mòn lũy kế (*)', ['2143'], 'co', 1]]),
  tong('V07.3', 'Giá trị còn lại', '[V07.1]-[V07.2]', { dam: true }),
  td('V08', '8. Chi phí trả trước'),
  ...dongSoDu([['V08.1', 'Chi phí trả trước ngắn hạn', ['242'], 'no', 1]]), nhapTay('V08.2', 'Chi phí trả trước dài hạn'),
  tong('V08.3', 'Cộng', '[V08.1]+[V08.2]', { dam: true }),
  td('V09', '9. Phải trả người bán'),
  ...dongSoDu([['V09.1', 'Phải trả người bán ngắn hạn', ['331'], 'co', 1]]), nhapTay('V09.2', 'Phải trả người bán dài hạn'),
  tong('V09.3', 'Cộng', '[V09.1]+[V09.2]', { dam: true }),
  td('V10', '10. Thuế và các khoản phải nộp Nhà nước'),
  td('V10P', 'a) Phải nộp'), ...dongThue('V10', 'co'),
  tong('V10.9', 'Cộng phải nộp', '[V10.1]+[V10.2]+[V10.3]+[V10.4]+[V10.5]+[V10.6]+[V10.7]+[V10.8]', { dam: true }),
  td('V10TH', 'b) Phải thu'), ...dongThue('V10T', 'no'),
  tong('V10T.9', 'Cộng phải thu', '[V10T.1]+[V10T.2]+[V10T.3]+[V10T.4]+[V10T.5]+[V10T.6]+[V10T.7]+[V10T.8]', { dam: true }),
  td('V11', '11. Phải trả người lao động'), ...dongSoDu([['V11.1', 'Phải trả người lao động', ['334'], 'co', 1]]),
  td('V12', '12. Chi phí phải trả'),
  ...dongSoDu([['V12.1', 'Chi phí phải trả ngắn hạn', ['335'], 'co', 1]]), nhapTay('V12.2', 'Chi phí phải trả dài hạn'),
  tong('V12.3', 'Cộng', '[V12.1]+[V12.2]', { dam: true }),
  td('V13', '13. Vay và nợ thuê tài chính'),
  // TT99: 341 mặc định dài hạn, phần phải trả trong 12 tháng tới gõ ở B01 chuyển sang V13.1 (QD163)
  ...(cheDo === 'TT99'
    ? [
      ct('V13.1', 'Vay và nợ thuê tài chính ngắn hạn', [], { cap: 1 }),
      ct('V13.2', 'Vay và nợ thuê tài chính dài hạn', [...b01('V13.2-1', 1, 'co', ['341'], true), ...b01('V13.2-2', 1, 'co', ['3431'])], { cap: 1 }),
    ]
    : [
      ct('V13.1', 'Vay và nợ thuê tài chính ngắn hạn', b01('V13.1-1', 1, 'co', ['341'], true), { cap: 1 }),
      nhapTay('V13.2', 'Vay và nợ thuê tài chính dài hạn'),
    ]),
  tong('V13.3', 'Cộng', '[V13.1]+[V13.2]', { dam: true }),
  td('V14', '14. Vốn chủ sở hữu'),
  ...dongSoDu([
    ['V14.1', 'Vốn góp của chủ sở hữu', ['4111'], 'co', 1], ['V14.2', 'Thặng dư vốn cổ phần', ['4112'], 'co', 1],
    ['V14.3', 'Vốn khác của chủ sở hữu', ['4118'], 'co', 1], ['V14.4', 'Cổ phiếu quỹ (*)', ['419'], 'no', -1],
    ['V14.5', 'Các quỹ thuộc vốn chủ sở hữu', cheDo === 'TT99' ? ['414', '418'] : ['418'], 'co', 1], ['V14.6', 'Lợi nhuận sau thuế chưa phân phối', ['421'], 'co', 1],
  ]),
  tong('V14.7', 'Cộng', '[V14.1]+[V14.2]+[V14.3]+[V14.4]+[V14.5]+[V14.6]', { dam: true }),
]

const phanVI = (cheDo: 'TT99' | 'TT133'): ChiTieu[] => [
  td('VI', 'VI. Thông tin bổ sung cho các khoản mục trình bày trong Báo cáo kết quả hoạt động kinh doanh'),
  td('VI01', '1. Doanh thu bán hàng và cung cấp dịch vụ'),
  ...dongPhatSinh([
    ['VI01.1', 'Doanh thu bán hàng hóa', ['5111'], 'co', 1], ['VI01.2', 'Doanh thu bán thành phẩm', ['5112'], 'co', 1],
    ['VI01.3', 'Doanh thu cung cấp dịch vụ', ['5113'], 'co', 1],
    ...(cheDo === 'TT99' ? [['VI01.4', 'Doanh thu trợ cấp, trợ giá', ['5114'], 'co', 1] as Dong] : []),
    ...(cheDo === 'TT99' ? [['VI01.5', 'Doanh thu kinh doanh bất động sản đầu tư', ['5117'], 'co', 1] as Dong] : []),
    ['VI01.6', 'Doanh thu khác', ['5118'], 'co', 1],
  ]),
  tong('VI01.7', 'Cộng', cheDo === 'TT99'
    ? '[VI01.1]+[VI01.2]+[VI01.3]+[VI01.4]+[VI01.5]+[VI01.6]'
    : '[VI01.1]+[VI01.2]+[VI01.3]+[VI01.6]', { dam: true }),
  td('VI02', '2. Các khoản giảm trừ doanh thu'),
  // TT133 không có TK 521: giảm trừ ghi thẳng Nợ 511, trừ bút toán kết chuyển sang 911
  ...(cheDo === 'TT99'
    ? [
      ...dongPhatSinh([
        ['VI02.1', 'Chiết khấu thương mại', ['5211'], 'no', 1], ['VI02.2', 'Giảm giá hàng bán', ['5213'], 'no', 1], ['VI02.3', 'Hàng bán bị trả lại', ['5212'], 'no', 1],
      ]),
      tong('VI02.4', 'Cộng', '[VI02.1]+[VI02.2]+[VI02.3]', { dam: true }),
    ]
    : [ct('VI02.4', 'Cộng', b02('VI02.4-1', 1, 'no', ['511'], { kieu: 'tru', tk: ['911'] }), { cap: 1, dam: true })]),
  ...dongPhatSinh([
    ['VI03', '3. Giá vốn hàng bán', ['632'], 'no', 1], ['VI04', '4. Doanh thu hoạt động tài chính', ['515'], 'co', 1],
    ['VI05', '5. Chi phí tài chính', ['635'], 'no', 1], ['VI06', '6. Chi phí bán hàng', cheDo === 'TT99' ? ['641'] : ['6421'], 'no', 1],
    ['VI07', '7. Chi phí quản lý doanh nghiệp', cheDo === 'TT99' ? ['642'] : ['6422'], 'no', 1], ['VI08', '8. Thu nhập khác', ['711'], 'co', 1],
    ['VI09', '9. Chi phí khác', ['811'], 'no', 1], ['VI10', '10. Chi phí thuế thu nhập doanh nghiệp hiện hành', cheDo === 'TT99' ? ['8211'] : ['821'], 'no', 1],
  ]),
]

export function taoB09(cheDo: 'TT99' | 'TT133'): MauBaoCao {
  return {
    ma: `${cheDo}:B09`,
    ten: 'Bản thuyết minh báo cáo tài chính',
    kyHieu: cheDo === 'TT99' ? 'B09-DN' : 'B09-DNN',
    loai: 'bctc',
    phienBanGoc: 2,
    cot: COT_B09,
    dong: [
      td('I', 'I. Đặc điểm hoạt động của doanh nghiệp'),
      td('II', 'II. Kỳ kế toán, đơn vị tiền tệ sử dụng trong kế toán'),
      td('III', 'III. Chuẩn mực và chế độ kế toán áp dụng'),
      td('IV', 'IV. Các chính sách kế toán áp dụng'),
      ...phanV(cheDo), ...phanVI(cheDo),
    ],
  }
}
