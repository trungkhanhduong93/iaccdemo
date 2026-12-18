// Mẫu gốc BCTC (B01, B02, B03) theo TT99 và TT133 cho cấu hình công thức gói Pro (T1056).
import type { ChiTieu, CotBaoCao, MaMau, MauBaoCao, Nguon, ThanhPhan } from './kieu'

const COT_B01: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Số cuối kỳ', kyHieu: '4', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Số đầu năm', kyHieu: '5', kieu: 'dong', dinhDang: 'so', hien: true },
]

const COT_B02: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Năm nay', kyHieu: '4', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Năm trước', kyHieu: '5', kieu: 'dong', dinhDang: 'so', hien: true },
]

const COT_B03: CotBaoCao[] = COT_B02

const td = (id: string, ten: string): ChiTieu => ({
  id, ten, cap: 0, kieu: 'tieuDe', dam: true, phapDinh: true,
})

const tong = (
  ma: string, ten: string, bieuThuc: string,
  o?: { cap?: 0 | 1; dam?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'tong', bieuThuc,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

const ct = (
  ma: string, ten: string, thanhPhan: ThanhPhan[],
  o?: { cap?: 0 | 1; dam?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'chiTiet', thanhPhan,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

const tp = (
  id: string, dau: 1 | -1, nguon: Nguon, tk: string[],
  o?: { doiUng?: ThanhPhan['doiUng'] },
): ThanhPhan => ({
  id, cot: 'C01', dau, nguon, tk,
  ...(o?.doiUng ? { doiUng: o.doiUng } : {}),
})

const DU_NO: Nguon = { loai: 'soDu', ben: 'no', moc: 'cuoiKy' }
const DU_CO: Nguon = { loai: 'soDu', ben: 'co', moc: 'cuoiKy' }
const DU_NO_DAU: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauKy' }
// Sổ cái giả chưa tách đối tượng: soDuDoiTuong tạm cho kết quả bằng soDu
const DU_DT_NO: Nguon = { loai: 'soDuDoiTuong', ben: 'no', moc: 'cuoiKy' }
const DU_DT_CO: Nguon = { loai: 'soDuDoiTuong', ben: 'co', moc: 'cuoiKy' }
const PS_NO: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' }
const PS_CO: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' }

const B01_TT99: MauBaoCao = {
  ma: 'TT99:B01',
  ten: 'Báo cáo tình hình tài chính',
  kyHieu: 'B01-DN',
  loai: 'bctc',
  phienBanGoc: 1,
  cot: COT_B01,
  dong: [
    td('TS', 'TÀI SẢN'),
    tong('100', 'A. Tài sản ngắn hạn', '[110]+[130]+[140]+[150]', { dam: true }),
    ct('110', 'Tiền và các khoản tương đương tiền', [tp('110-1', 1, DU_NO, ['111', '112'])], { cap: 1 }),
    ct('130', 'Các khoản phải thu ngắn hạn', [tp('130-1', 1, DU_DT_NO, ['131'])], { cap: 1 }),
    ct('140', 'Hàng tồn kho', [tp('140-1', 1, DU_NO, ['15'])], { cap: 1 }),
    ct('150', 'Tài sản ngắn hạn khác', [tp('150-1', 1, DU_NO, ['133'])], { cap: 1 }),
    tong('200', 'B. Tài sản dài hạn', '[220]+[260]', { dam: true }),
    ct('220', 'Tài sản cố định', [
      tp('220-1', 1, DU_NO, ['211']),
      tp('220-2', -1, DU_CO, ['214']),
    ], { cap: 1 }),
    ct('260', 'Tài sản dài hạn khác', [tp('260-1', 1, DU_NO, ['242'])], { cap: 1 }),
    tong('270', 'TỔNG CỘNG TÀI SẢN', '[100]+[200]', { dam: true }),
    td('NV', 'NGUỒN VỐN'),
    tong('300', 'C. Nợ phải trả', '[310]+[330]', { dam: true }),
    ct('310', 'Nợ ngắn hạn', [
      tp('310-1', 1, DU_DT_CO, ['331']),
      tp('310-2', 1, DU_CO, ['333']),
      tp('310-3', 1, DU_CO, ['334']),
    ], { cap: 1 }),
    ct('330', 'Nợ dài hạn', [tp('330-1', 1, DU_CO, ['341'])], { cap: 1 }),
    tong('400', 'D. Vốn chủ sở hữu', '[411]+[421]', { dam: true }),
    ct('411', 'Vốn góp của chủ sở hữu', [tp('411-1', 1, DU_CO, ['411'])], { cap: 1 }),
    ct('421', 'Lợi nhuận sau thuế chưa phân phối', [tp('421-1', 1, DU_CO, ['421'])], { cap: 1 }),
    tong('440', 'TỔNG CỘNG NGUỒN VỐN', '[300]+[400]', { dam: true }),
  ],
}

const B01_TT133: MauBaoCao = {
  ma: 'TT133:B01',
  ten: 'Báo cáo tình hình tài chính',
  kyHieu: 'B01a-DNN',
  loai: 'bctc',
  phienBanGoc: 1,
  cot: COT_B01,
  dong: [
    td('TS', 'TÀI SẢN'),
    ct('110', 'I. Tiền và các khoản tương đương tiền', [tp('110-1', 1, DU_NO, ['111', '112'])], { dam: true, drill: '/app/tien/2-2-1' }),
    tong('130', 'III. Các khoản phải thu', '[131]', { dam: true }),
    ct('131', 'Phải thu của khách hàng', [tp('131-1', 1, DU_DT_NO, ['131'])], { cap: 1, drill: '/app/tien/2-2-5' }),
    ct('140', 'IV. Hàng tồn kho', [tp('140-1', 1, DU_NO, ['15'])], { dam: true, drill: '/app/kho/5-2-3' }),
    tong('150', 'V. Tài sản cố định', '[151]+[152]', { dam: true }),
    ct('151', 'Nguyên giá', [tp('151-1', 1, DU_NO, ['211'])], { cap: 1 }),
    ct('152', 'Giá trị hao mòn luỹ kế', [tp('152-1', -1, DU_CO, ['214'])], { cap: 1 }),
    tong('180', 'VIII. Tài sản khác', '[181]+[182]', { dam: true }),
    ct('181', 'Thuế GTGT được khấu trừ', [tp('181-1', 1, DU_NO, ['133'])], { cap: 1 }),
    ct('182', 'Tài sản khác', [tp('182-1', 1, DU_NO, ['242'])], { cap: 1 }),
    tong('200', 'TỔNG CỘNG TÀI SẢN', '[110]+[130]+[140]+[150]+[180]', { dam: true }),
    td('NV', 'NGUỒN VỐN'),
    tong('300', 'I. Nợ phải trả', '[311]+[313]+[314]+[316]', { dam: true }),
    ct('311', 'Phải trả người bán', [tp('311-1', 1, DU_DT_CO, ['331'])], { cap: 1 }),
    ct('313', 'Thuế và các khoản phải nộp Nhà nước', [tp('313-1', 1, DU_CO, ['333'])], { cap: 1 }),
    ct('314', 'Phải trả người lao động', [tp('314-1', 1, DU_CO, ['334'])], { cap: 1 }),
    ct('316', 'Vay và nợ thuê tài chính', [tp('316-1', 1, DU_CO, ['341'])], { cap: 1 }),
    tong('400', 'II. Vốn chủ sở hữu', '[411]+[417]', { dam: true }),
    ct('411', 'Vốn góp của chủ sở hữu', [tp('411-1', 1, DU_CO, ['411'])], { cap: 1 }),
    ct('417', 'Lợi nhuận sau thuế chưa phân phối', [tp('417-1', 1, DU_CO, ['421'])], { cap: 1 }),
    tong('500', 'TỔNG CỘNG NGUỒN VỐN', '[300]+[400]', { dam: true }),
  ],
}

const B02_DAU: ChiTieu[] = [
  ct('01', 'Doanh thu bán hàng và cung cấp dịch vụ', [
    tp('01-1', 1, PS_CO, ['511'], { doiUng: { kieu: 'tru', tk: ['911', '521'] } }),
  ], { drill: '/app/ban-hang/3-2-5' }),
]

const B02_GIUA: ChiTieu[] = [
  tong('10', 'Doanh thu thuần về bán hàng và cung cấp dịch vụ', '[01]-[02]', { dam: true }),
  ct('11', 'Giá vốn hàng bán', [tp('11-1', 1, PS_NO, ['632'], { doiUng: { kieu: 'tru', tk: ['911'] } })], { drill: '/app/kho/5-2-3' }),
  tong('20', 'Lợi nhuận gộp về bán hàng và cung cấp dịch vụ', '[10]-[11]', { dam: true }),
  ct('21', 'Doanh thu hoạt động tài chính', [tp('21-1', 1, PS_CO, ['515'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
  ct('22', 'Chi phí tài chính', [tp('22-1', 1, PS_NO, ['635'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
  // Sổ cái giả chưa tách tiểu khoản 6351, toàn bộ 635 là chi phí lãi vay
  ct('23', 'Trong đó: Chi phí lãi vay', [tp('23-1', 1, PS_NO, ['635'], { doiUng: { kieu: 'tru', tk: ['911'] } })], { cap: 1 }),
]

const B02_KHAC: ChiTieu[] = [
  ct('31', 'Thu nhập khác', [tp('31-1', 1, PS_CO, ['711'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
  ct('32', 'Chi phí khác', [tp('32-1', 1, PS_NO, ['811'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
  tong('40', 'Lợi nhuận khác', '[31]-[32]', { dam: true }),
  tong('50', 'Tổng lợi nhuận kế toán trước thuế', '[30]+[40]', { dam: true }),
]

const B02_TT99: MauBaoCao = {
  ma: 'TT99:B02',
  ten: 'Báo cáo kết quả hoạt động kinh doanh',
  kyHieu: 'B02-DN',
  loai: 'bctc',
  phienBanGoc: 1,
  cot: COT_B02,
  dong: [
    ...B02_DAU,
    ct('02', 'Các khoản giảm trừ doanh thu', [
      tp('02-1', 1, PS_NO, ['521'], { doiUng: { kieu: 'tru', tk: ['911', '511'] } }),
      // Sổ cái giả ghi giảm trừ trực tiếp bên Nợ 5111
      tp('02-2', 1, PS_NO, ['511'], { doiUng: { kieu: 'tru', tk: ['911', '521'] } }),
    ]),
    ...B02_GIUA,
    ct('25', 'Chi phí bán hàng', [tp('25-1', 1, PS_NO, ['641'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    ct('26', 'Chi phí quản lý doanh nghiệp', [tp('26-1', 1, PS_NO, ['642'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    tong('30', 'Lợi nhuận thuần từ hoạt động kinh doanh', '[20]+[21]-[22]-[25]-[26]', { dam: true }),
    ...B02_KHAC,
    ct('51', 'Chi phí thuế TNDN hiện hành', [tp('51-1', 1, PS_NO, ['8211'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    ct('52', 'Chi phí thuế TNDN hoãn lại', [tp('52-1', 1, PS_NO, ['8212'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    tong('60', 'Lợi nhuận sau thuế thu nhập doanh nghiệp', '[50]-[51]-[52]', { dam: true }),
  ],
}

const B02_TT133: MauBaoCao = {
  ma: 'TT133:B02',
  ten: 'Báo cáo kết quả hoạt động kinh doanh',
  kyHieu: 'B02-DNN',
  loai: 'bctc',
  phienBanGoc: 1,
  cot: COT_B02,
  dong: [
    ...B02_DAU,
    ct('02', 'Các khoản giảm trừ doanh thu', [
      tp('02-1', 1, PS_NO, ['511'], { doiUng: { kieu: 'tru', tk: ['911'] } }),
    ]),
    ...B02_GIUA,
    ct('24', 'Chi phí quản lý kinh doanh', [tp('24-1', 1, PS_NO, ['642'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    tong('30', 'Lợi nhuận thuần từ hoạt động kinh doanh', '[20]+[21]-[22]-[24]', { dam: true }),
    ...B02_KHAC,
    ct('51', 'Chi phí thuế thu nhập doanh nghiệp', [tp('51-1', 1, PS_NO, ['821'], { doiUng: { kieu: 'tru', tk: ['911'] } })]),
    tong('60', 'Lợi nhuận sau thuế thu nhập doanh nghiệp', '[50]-[51]', { dam: true }),
  ],
}

function taoB03(ma: 'TT99:B03' | 'TT133:B03', kyHieu: string, tkChiKhac: string[]): MauBaoCao {
  return {
    ma,
    ten: 'Báo cáo lưu chuyển tiền tệ',
    kyHieu,
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_B03,
    dong: [
      td('I', 'I. Lưu chuyển tiền từ hoạt động kinh doanh'),
      ct('01', 'Tiền thu từ bán hàng, cung cấp dịch vụ và doanh thu khác', [
        tp('01-1', 1, PS_NO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['131', '511'] } }),
      ]),
      ct('02', 'Tiền chi trả cho người cung cấp hàng hoá, dịch vụ', [
        tp('02-1', -1, PS_CO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['331'] } }),
      ]),
      ct('03', 'Tiền chi trả cho người lao động', [
        tp('03-1', -1, PS_CO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['334'] } }),
      ]),
      ct('04', 'Tiền lãi vay đã trả', [
        tp('04-1', -1, PS_CO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['635'] } }),
      ]),
      ct('06', 'Tiền thu khác từ hoạt động kinh doanh', [
        tp('06-1', 1, PS_NO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['515', '711'] } }),
      ]),
      ct('07', 'Tiền chi khác cho hoạt động kinh doanh', [
        tp('07-1', -1, PS_CO, ['111', '112'], { doiUng: { kieu: 'chi', tk: tkChiKhac } }),
      ]),
      tong('20', 'Lưu chuyển tiền thuần từ hoạt động kinh doanh', '[01]+[02]+[03]+[04]+[06]+[07]', { dam: true }),
      td('III', 'III. Lưu chuyển tiền từ hoạt động tài chính'),
      ct('34', 'Tiền trả nợ gốc vay', [
        tp('34-1', -1, PS_CO, ['111', '112'], { doiUng: { kieu: 'chi', tk: ['341'] } }),
      ]),
      tong('40', 'Lưu chuyển tiền thuần từ hoạt động tài chính', '[34]', { dam: true }),
      tong('50', 'Lưu chuyển tiền thuần trong kỳ', '[20]+[40]', { dam: true }),
      ct('60', 'Tiền và tương đương tiền đầu kỳ', [tp('60-1', 1, DU_NO_DAU, ['111', '112'])]),
      tong('70', 'Tiền và tương đương tiền cuối kỳ', '[50]+[60]', { dam: true }),
    ],
  }
}

function nhanBanC02(mau: MauBaoCao, doiNguon: (n: Nguon) => Nguon): MauBaoCao {
  return {
    ...mau,
    dong: mau.dong.map(d =>
      d.kieu === 'chiTiet' && d.thanhPhan?.length
        ? {
            ...d,
            thanhPhan: [
              ...d.thanhPhan.map(x => ({ ...x, cot: 'C01' })),
              ...d.thanhPhan.map(x => ({ ...x, id: `${x.id}-2`, cot: 'C02', nguon: doiNguon(x.nguon) })),
            ],
          }
        : d,
    ),
  }
}

const doiNguonB01 = (n: Nguon): Nguon =>
  n.loai === 'soDu' || n.loai === 'soDuDoiTuong' ? { ...n, moc: 'dauNam' } : n

const doiNguonB02 = (n: Nguon): Nguon =>
  n.loai === 'phatSinh' && n.khoang === 'trongKy' ? { ...n, khoang: 'kyTruoc' } : n

const doiNguonB03 = (n: Nguon): Nguon => {
  if (n.loai === 'phatSinh' && n.khoang === 'trongKy') return { ...n, khoang: 'kyTruoc' }
  if (n.loai === 'soDu' && n.moc === 'dauKy') return { ...n, moc: 'dauKyTruoc' }
  if (n.loai === 'soDu' && n.moc === 'cuoiKy') return { ...n, moc: 'cuoiKyTruoc' }
  return n
}

export const MAU_GOC: Record<MaMau, MauBaoCao> = {
  'TT99:B01': nhanBanC02(B01_TT99, doiNguonB01),
  'TT133:B01': nhanBanC02(B01_TT133, doiNguonB01),
  'TT99:B02': nhanBanC02(B02_TT99, doiNguonB02),
  'TT133:B02': nhanBanC02(B02_TT133, doiNguonB02),
  'TT99:B03': nhanBanC02(taoB03('TT99:B03', 'B03-DN', ['641', '642', '811', '242']), doiNguonB03),
  'TT133:B03': nhanBanC02(taoB03('TT133:B03', 'B03-DNN', ['642', '811', '242']), doiNguonB03),
}
