// Mẫu gốc BCTC (B01, B02, B03) theo TT99 và TT133 cho cấu hình công thức gói Pro (T1056, T1086).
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
  o?: { cap?: 0 | 1 | 2 | 3; dam?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'tong', bieuThuc,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

const ct = (
  ma: string, ten: string, thanhPhan: ThanhPhan[],
  o?: { cap?: 0 | 1 | 2 | 3; dam?: boolean; an?: boolean; amVe0?: boolean; drill?: string },
): ChiTieu => ({
  id: ma, ma, ten, cap: o?.cap ?? 0, kieu: 'chiTiet', thanhPhan,
  ...(o?.dam ? { dam: true } : {}),
  ...(o?.an ? { an: true } : {}),
  ...(o?.amVe0 ? { amVe0: true } : {}),
  ...(o?.drill ? { drill: o.drill } : {}),
  phapDinh: true,
})

const tp2 = (
  id: string, dau: 1 | -1, n1: Nguon, n2: Nguon, tk: string[],
  o?: { doiUng?: ThanhPhan['doiUng'] },
): ThanhPhan[] => [
  { id, cot: 'C01', dau, nguon: n1, tk, ...(o?.doiUng ? { doiUng: o.doiUng } : {}) },
  { id: `${id}-2`, cot: 'C02', dau, nguon: n2, tk, ...(o?.doiUng ? { doiUng: o.doiUng } : {}) },
]

const DU_NO: Nguon = { loai: 'soDu', ben: 'no', moc: 'cuoiKy' }
const DU_CO: Nguon = { loai: 'soDu', ben: 'co', moc: 'cuoiKy' }
const DU_NO_DN: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauNam' }
const DU_CO_DN: Nguon = { loai: 'soDu', ben: 'co', moc: 'dauNam' }
const DU_NO_DAU: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauKy' }
const DU_NO_DAU_TRUOC: Nguon = { loai: 'soDu', ben: 'no', moc: 'dauKyTruoc' }
// Sổ cái giả chưa tách đối tượng: soDuDoiTuong tạm cho kết quả bằng soDu
const DU_DT_NO: Nguon = { loai: 'soDuDoiTuong', ben: 'no', moc: 'cuoiKy' }
const DU_DT_CO: Nguon = { loai: 'soDuDoiTuong', ben: 'co', moc: 'cuoiKy' }
const DU_DT_NO_DN: Nguon = { loai: 'soDuDoiTuong', ben: 'no', moc: 'dauNam' }
const DU_DT_CO_DN: Nguon = { loai: 'soDuDoiTuong', ben: 'co', moc: 'dauNam' }
const PS_NO: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'trongKy' }
const PS_CO: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'trongKy' }
const PS_NO_KT: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'kyTruoc' }
const PS_CO_KT: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'kyTruoc' }
const PS_NO_LK: Nguon = { loai: 'phatSinh', ben: 'no', khoang: 'luyKe' }
const PS_CO_LK: Nguon = { loai: 'phatSinh', ben: 'co', khoang: 'luyKe' }

const b01MotDong = (id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[], dt = false): ThanhPhan[] => {
  const n1: Nguon = dt ? (ben === 'no' ? DU_DT_NO : DU_DT_CO) : (ben === 'no' ? DU_NO : DU_CO)
  const n2: Nguon = dt ? (ben === 'no' ? DU_DT_NO_DN : DU_DT_CO_DN) : (ben === 'no' ? DU_NO_DN : DU_CO_DN)
  return tp2(id, dau, n1, n2, tk)
}

// TK Dư Nợ / Dư Có không tách đối tượng: C01 tính từ số dư đầu năm cộng trừ phát sinh luỹ kế để giữ dấu âm TK chi tiết (T1088)
const b01 = (id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[], dt = false): ThanhPhan[] => {
  if (dt) return b01MotDong(id, dau, ben, tk, true)
  const tru: 1 | -1 = dau === 1 ? -1 : 1
  const no = ben === 'no'
  const duChinhDN = no ? DU_NO_DN : DU_CO_DN
  const duDoiDN = no ? DU_CO_DN : DU_NO_DN
  const psChinhLK = no ? PS_NO_LK : PS_CO_LK
  const psDoiLK = no ? PS_CO_LK : PS_NO_LK
  return [
    { id, cot: 'C01', dau, nguon: duChinhDN, tk },
    { id: `${id}-2`, cot: 'C01', dau: tru, nguon: duDoiDN, tk },
    { id: `${id}-3`, cot: 'C01', dau, nguon: psChinhLK, tk },
    { id: `${id}-4`, cot: 'C01', dau: tru, nguon: psDoiLK, tk },
    { id: `${id}-5`, cot: 'C02', dau, nguon: duChinhDN, tk },
    { id: `${id}-6`, cot: 'C02', dau: tru, nguon: duDoiDN, tk },
  ]
}

const b01LuongTinh = (ma: string, tk: string[]): ThanhPhan[] => [
  ...b01MotDong(`${ma}-1`, 1, 'co', tk),
  ...b01MotDong(`${ma}-2`, -1, 'no', tk),
]

const b02 = (
  id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[],
  doiUng?: ThanhPhan['doiUng'],
): ThanhPhan[] => tp2(id, dau, ben === 'no' ? PS_NO : PS_CO, ben === 'no' ? PS_NO_KT : PS_CO_KT, tk, doiUng ? { doiUng } : undefined)

const TK_THUE_333 = ['33311', '33312', '3332', '3333', '3334', '3335', '3336', '3337', '3338', '3339']

const dongThueAn = (dsMa: string[], ben: 'no' | 'co'): ChiTieu[] =>
  dsMa.map((ma, i) => ct(ma, TK_THUE_333[i], b01(`${ma}-1`, 1, ben, [TK_THUE_333[i]]), { cap: 2, an: true, amVe0: true }))

const bieuThucCong = (dsMa: string[]): string => dsMa.map(m => `[${m}]`).join('+')

const MA_THUE_TS_TT99 = ['16301', '16302', '16303', '16304', '16305', '16306', '16307', '16308', '16309', '16310']
const MA_THUE_NV_TT99 = ['31401', '31402', '31403', '31404', '31405', '31406', '31407', '31408', '31409', '31410']
const MA_THUE_TS_TT133 = ['18201', '18202', '18203', '18204', '18205', '18206', '18207', '18208', '18209', '18210']
const MA_THUE_NV_TT133 = ['3131', '3132', '3133', '3134', '3135', '3136', '3137', '3138', '3139', '3139A']

const B01_TT99: MauBaoCao = {
  ma: 'TT99:B01',
  ten: 'Báo cáo tình hình tài chính',
  kyHieu: 'B01-DN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B01,
  dong: [
    td('TS', 'TÀI SẢN'),
    tong('100', 'A - TÀI SẢN NGẮN HẠN', '[110]+[120]+[130]+[140]+[150]+[160]', { dam: true }),
    tong('110', 'I. Tiền và các khoản tương đương tiền', '[111]+[112]', { dam: true }),
    ct('111', '1. Tiền', b01('111-1', 1, 'no', ['111', '112', '113']), { cap: 1 }),
    ct('112', '2. Các khoản tương đương tiền', [], { cap: 1 }),
    tong('120', 'II. Đầu tư tài chính ngắn hạn', '[121]+[122]+[123]+[124]+[125]+[126]', { dam: true }),
    ct('121', '1. Chứng khoán kinh doanh', b01('121-1', 1, 'no', ['121']), { cap: 1 }),
    ct('122', '2. Dự phòng giảm giá chứng khoán kinh doanh (*)', b01('122-1', -1, 'co', ['2291']), { cap: 1 }),
    ct('123', '3. Đầu tư nắm giữ đến ngày đáo hạn ngắn hạn', b01('123-1', 1, 'no', ['1281', '1282', '1288']), { cap: 1 }),
    ct('124', '4. Dự phòng đầu tư nắm giữ đến ngày đáo hạn ngắn hạn (*)', [], { cap: 1 }),
    ct('125', '5. Đầu tư ngắn hạn khác', [], { cap: 1 }),
    ct('126', '6. Dự phòng tổn thất các khoản đầu tư ngắn hạn khác (*)', [], { cap: 1 }),
    tong('130', 'III. Các khoản phải thu ngắn hạn', '[131]+[132]+[133]+[134]+[135]+[136]+[137]', { dam: true }),
    ct('131', '1. Phải thu ngắn hạn của khách hàng', b01('131-1', 1, 'no', ['131'], true), { cap: 1 }),
    ct('132', '2. Trả trước cho người bán ngắn hạn', b01('132-1', 1, 'no', ['331'], true), { cap: 1 }),
    ct('133', '3. Phải thu nội bộ ngắn hạn', b01MotDong('133-1', 1, 'no', ['1362', '1363', '1368']), { cap: 1 }),
    ct('134', '4. Phải thu theo tiến độ hợp đồng xây dựng', b01MotDong('134-1', 1, 'no', ['337']), { cap: 1, amVe0: true }),
    ct('135', '5. Phải thu ngắn hạn khác', [
      ...b01('135-1', 1, 'no', ['1385', '1388', '3388'], true),
      ...b01MotDong('135-2', 1, 'no', ['141']),
      ...b01('135-3', 1, 'no', ['244', '1283']),
    ], { cap: 1 }),
    ct('136', '6. Dự phòng phải thu ngắn hạn khó đòi (*)', b01('136-1', -1, 'co', ['2293']), { cap: 1 }),
    ct('137', '7. Tài sản thiếu chờ xử lý', b01('137-1', 1, 'no', ['1381']), { cap: 1 }),
    tong('140', 'IV. Hàng tồn kho', '[141]+[142]', { dam: true }),
    ct('141', '1. Hàng tồn kho', b01('141-1', 1, 'no', ['151', '152', '153', '154', '155', '156', '157', '158']), { cap: 1 }),
    ct('142', '2. Dự phòng giảm giá hàng tồn kho (*)', b01('142-1', -1, 'co', ['2294']), { cap: 1 }),
    tong('150', 'V. Tài sản sinh học ngắn hạn', '[151]+[152]+[153]', { dam: true }),
    ct('151', '1. Súc vật nuôi lấy sản phẩm một lần ngắn hạn', [], { cap: 1 }),
    ct('152', '2. Cây trồng theo mùa vụ hoặc lấy sản phẩm một lần ngắn hạn', [], { cap: 1 }),
    ct('153', '3. Dự phòng tổn thất tài sản sinh học ngắn hạn (*)', [], { cap: 1 }),
    tong('160', 'VI. Tài sản ngắn hạn khác', '[161]+[162]+[163]+[164]+[165]', { dam: true }),
    ct('161', '1. Chi phí chờ phân bổ ngắn hạn', b01('161-1', 1, 'no', ['242']), { cap: 1 }),
    ct('162', '2. Thuế GTGT được khấu trừ', b01('162-1', 1, 'no', ['133']), { cap: 1 }),
    tong('163', '3. Thuế và các khoản khác phải thu Nhà nước', bieuThucCong(MA_THUE_TS_TT99), { cap: 1 }),
    ...dongThueAn(MA_THUE_TS_TT99, 'no'),
    ct('164', '4. Giao dịch mua bán lại trái phiếu Chính phủ', b01('164-1', 1, 'no', ['171']), { cap: 1, amVe0: true }),
    ct('165', '5. Tài sản ngắn hạn khác', [], { cap: 1 }),
    tong('200', 'B - TÀI SẢN DÀI HẠN', '[210]+[220]+[230]+[240]+[250]+[260]+[270]', { dam: true }),
    tong('210', 'I. Các khoản phải thu dài hạn', '[211]+[212]+[213]+[214]+[215]+[216]', { dam: true }),
    ct('211', '1. Phải thu dài hạn của khách hàng', [], { cap: 1 }),
    ct('212', '2. Trả trước cho người bán dài hạn', [], { cap: 1 }),
    ct('213', '3. Vốn kinh doanh ở đơn vị trực thuộc', b01MotDong('213-1', 1, 'no', ['1361']), { cap: 1 }),
    ct('214', '4. Phải thu nội bộ dài hạn', [], { cap: 1 }),
    ct('215', '5. Phải thu dài hạn khác', [], { cap: 1 }),
    ct('216', '6. Dự phòng phải thu dài hạn khó đòi (*)', [], { cap: 1 }),
    tong('220', 'II. Tài sản cố định', '[221]+[224]+[227]', { dam: true }),
    tong('221', '1. Tài sản cố định hữu hình', '[222]+[223]', { cap: 1 }),
    ct('222', '- Nguyên giá', b01('222-1', 1, 'no', ['211']), { cap: 2 }),
    // Sổ cái giả ghi hao mòn trên đầu 214 thay vì 2141
    ct('223', '- Giá trị hao mòn lũy kế (*)', b01('223-1', -1, 'co', ['214']), { cap: 2 }),
    tong('224', '2. Tài sản cố định thuê tài chính', '[225]+[226]', { cap: 1 }),
    ct('225', '- Nguyên giá', b01('225-1', 1, 'no', ['212']), { cap: 2 }),
    ct('226', '- Giá trị hao mòn lũy kế (*)', b01('226-1', -1, 'co', ['2142']), { cap: 2 }),
    tong('227', '3. Tài sản cố định vô hình', '[228]+[229]', { cap: 1 }),
    ct('228', '- Nguyên giá', b01('228-1', 1, 'no', ['213']), { cap: 2 }),
    ct('229', '- Giá trị hao mòn lũy kế (*)', b01('229-1', -1, 'co', ['2143']), { cap: 2 }),
    tong('230', 'III. Tài sản sinh học dài hạn', '[231]+[236]+[237]+[238]', { dam: true }),
    tong('231', '1. Súc vật nuôi cho sản phẩm định kỳ', '[232]+[233]', { cap: 1 }),
    ct('232', 'a) Súc vật nuôi cho sản phẩm định kỳ chưa đến giai đoạn trưởng thành', [], { cap: 2 }),
    tong('233', 'b) Súc vật nuôi cho sản phẩm định kỳ đến giai đoạn trưởng thành', '[234]+[235]', { cap: 2 }),
    ct('234', '- Nguyên giá', [], { cap: 3 }),
    ct('235', '- Giá trị khấu hao lũy kế (*)', [], { cap: 3 }),
    ct('236', '2. Súc vật nuôi lấy sản phẩm một lần dài hạn', [], { cap: 1 }),
    ct('237', '3. Cây trồng theo mùa vụ hoặc lấy sản phẩm một lần dài hạn', [], { cap: 1 }),
    ct('238', '4. Dự phòng tổn thất tài sản sinh học dài hạn (*)', [], { cap: 1 }),
    tong('240', 'IV. Bất động sản đầu tư', '[241]+[242]', { dam: true }),
    ct('241', '- Nguyên giá', b01('241-1', 1, 'no', ['217']), { cap: 1 }),
    ct('242', '- Giá trị hao mòn lũy kế (*)', b01('242-1', -1, 'co', ['2147']), { cap: 1 }),
    tong('250', 'V. Tài sản dở dang dài hạn', '[251]+[252]', { dam: true }),
    ct('251', '1. Chi phí sản xuất, kinh doanh dở dang dài hạn', [], { cap: 1 }),
    ct('252', '2. Chi phí xây dựng cơ bản dở dang', b01('252-1', 1, 'no', ['241']), { cap: 1 }),
    tong('260', 'VI. Đầu tư tài chính dài hạn', '[261]+[262]+[263]+[264]+[265]+[266]', { dam: true }),
    ct('261', '1. Đầu tư vào công ty con', b01('261-1', 1, 'no', ['221']), { cap: 1 }),
    ct('262', '2. Đầu tư vào công ty liên doanh, liên kết', b01('262-1', 1, 'no', ['222']), { cap: 1 }),
    ct('263', '3. Đầu tư góp vốn vào đơn vị khác', b01('263-1', 1, 'no', ['2281']), { cap: 1 }),
    ct('264', '4. Dự phòng tổn thất đầu tư vào đơn vị khác dài hạn (*)', b01('264-1', -1, 'co', ['2292']), { cap: 1 }),
    ct('265', '5. Đầu tư nắm giữ đến ngày đáo hạn dài hạn', [], { cap: 1 }),
    ct('266', '6. Dự phòng đầu tư nắm giữ đến ngày đáo hạn dài hạn (*)', [], { cap: 1 }),
    tong('270', 'VII. Tài sản dài hạn khác', '[271]+[272]+[273]+[274]', { dam: true }),
    ct('271', '1. Chi phí chờ phân bổ dài hạn', [], { cap: 1 }),
    ct('272', '2. Tài sản thuế thu nhập hoãn lại', b01('272-1', 1, 'no', ['243']), { cap: 1 }),
    ct('273', '3. Thiết bị, vật tư, phụ tùng thay thế dài hạn', [], { cap: 1 }),
    ct('274', '4. Tài sản dài hạn khác', b01('274-1', 1, 'no', ['2288']), { cap: 1 }),
    tong('280', 'TỔNG CỘNG TÀI SẢN', '[100]+[200]', { dam: true }),
    td('NV', 'NGUỒN VỐN'),
    tong('300', 'C - NỢ PHẢI TRẢ', '[310]+[330]', { dam: true }),
    tong('310', 'I. Nợ ngắn hạn', '[311]+[312]+[313]+[314]+[315]+[316]+[317]+[318]+[319]+[320]+[321]+[322]+[323]+[324]+[325]', { dam: true }),
    ct('311', '1. Phải trả người bán ngắn hạn', b01('311-1', 1, 'co', ['331'], true), { cap: 1 }),
    ct('312', '2. Người mua trả tiền trước ngắn hạn', b01('312-1', 1, 'co', ['131'], true), { cap: 1 }),
    ct('313', '3. Phải trả cổ tức, lợi nhuận', [], { cap: 1 }),
    tong('314', '4. Thuế và các khoản phải nộp Nhà nước ngắn hạn', bieuThucCong(MA_THUE_NV_TT99), { cap: 1 }),
    ...dongThueAn(MA_THUE_NV_TT99, 'co'),
    ct('315', '5. Phải trả người lao động', b01MotDong('315-1', 1, 'co', ['334']), { cap: 1 }),
    ct('316', '6. Chi phí phải trả ngắn hạn', b01('316-1', 1, 'co', ['335']), { cap: 1 }),
    ct('317', '7. Phải trả nội bộ ngắn hạn', b01MotDong('317-1', 1, 'co', ['3362', '3363', '3368']), { cap: 1 }),
    ct('318', '8. Phải trả theo tiến độ hợp đồng xây dựng ngắn hạn', b01MotDong('318-1', 1, 'co', ['337']), { cap: 1, amVe0: true }),
    ct('319', '9. Doanh thu chờ phân bổ ngắn hạn', b01MotDong('319-1', 1, 'co', ['3387']), { cap: 1 }),
    ct('320', '10. Phải trả ngắn hạn khác', [
      ...b01('320-1', 1, 'co', ['1385', '1388', '3388'], true),
      ...b01MotDong('320-2', 1, 'co', ['3381', '3382', '3383', '3384', '3385', '3386']),
      ...b01('320-3', 1, 'co', ['344']),
    ], { cap: 1 }),
    ct('321', '11. Vay và nợ thuê tài chính ngắn hạn', [], { cap: 1 }),
    ct('322', '12. Dự phòng phải trả ngắn hạn', b01('322-1', 1, 'co', ['352']), { cap: 1 }),
    ct('323', '13. Quỹ khen thưởng, phúc lợi', b01('323-1', 1, 'co', ['353']), { cap: 1 }),
    ct('324', '14. Quỹ bình ổn giá', b01('324-1', 1, 'co', ['357']), { cap: 1 }),
    ct('325', '15. Giao dịch mua bán lại trái phiếu Chính phủ', b01('325-1', 1, 'co', ['171']), { cap: 1, amVe0: true }),
    tong('330', 'II. Nợ dài hạn', '[331]+[332]+[333]+[334]+[335]+[336]+[337]+[338]+[339]+[340]+[341]+[342]+[343]+[344]', { dam: true }),
    ct('331', '1. Phải trả người bán dài hạn', [], { cap: 1 }),
    ct('332', '2. Người mua trả tiền trước dài hạn', [], { cap: 1 }),
    ct('333', '3. Thuế và các khoản phải nộp Nhà nước dài hạn', [], { cap: 1 }),
    ct('334', '4. Chi phí phải trả dài hạn', [], { cap: 1 }),
    ct('335', '5. Phải trả nội bộ về vốn kinh doanh', b01MotDong('335-1', 1, 'co', ['3361']), { cap: 1 }),
    ct('336', '6. Phải trả nội bộ dài hạn', [], { cap: 1 }),
    ct('337', '7. Doanh thu chờ phân bổ dài hạn', [], { cap: 1 }),
    ct('338', '8. Phải trả dài hạn khác', [], { cap: 1 }),
    ct('339', '9. Vay và nợ thuê tài chính dài hạn', [
      ...b01('339-1', 1, 'co', ['341'], true),
      ...b01('339-2', 1, 'co', ['3431']),
    ], { cap: 1 }),
    ct('340', '10. Trái phiếu chuyển đổi', b01('340-1', 1, 'co', ['3432']), { cap: 1 }),
    ct('341', '11. Cổ phiếu ưu đãi', [], { cap: 1 }),
    ct('342', '12. Thuế thu nhập hoãn lại phải trả', b01('342-1', 1, 'co', ['347']), { cap: 1 }),
    ct('343', '13. Dự phòng phải trả dài hạn', [], { cap: 1 }),
    ct('344', '14. Quỹ phát triển khoa học và công nghệ', b01('344-1', 1, 'co', ['356']), { cap: 1 }),
    tong('400', 'D - VỐN CHỦ SỞ HỮU', '[411]+[412]+[413]+[414]+[415]+[416]+[417]+[418]+[419]+[420]', { dam: true }),
    // Sổ cái giả ghi vốn góp trên đầu 411 thay vì 4111
    ct('411', '1. Vốn góp của chủ sở hữu', b01('411-1', 1, 'co', ['411']), { cap: 1 }),
    ct('411a', '- Cổ phiếu phổ thông có quyền biểu quyết', [], { cap: 2 }),
    ct('411b', '- Cổ phiếu ưu đãi', [], { cap: 2 }),
    ct('412', '2. Thặng dư vốn', b01LuongTinh('412', ['4112']), { cap: 1 }),
    ct('413', '3. Quyền chọn chuyển đổi trái phiếu', b01('413-1', 1, 'co', ['4113']), { cap: 1 }),
    ct('414', '4. Vốn khác của chủ sở hữu', b01('414-1', 1, 'co', ['4118']), { cap: 1 }),
    ct('415', '5. Cổ phiếu mua lại của chính mình (*)', b01('415-1', -1, 'no', ['419']), { cap: 1 }),
    ct('416', '6. Chênh lệch đánh giá lại tài sản', b01LuongTinh('416', ['412']), { cap: 1 }),
    ct('417', '7. Chênh lệch tỷ giá hối đoái', b01LuongTinh('417', ['413']), { cap: 1 }),
    ct('418', '8. Quỹ đầu tư phát triển', b01('418-1', 1, 'co', ['414']), { cap: 1 }),
    ct('419', '9. Quỹ khác thuộc vốn chủ sở hữu', b01('419-1', 1, 'co', ['418']), { cap: 1 }),
    ct('420', '10. Lợi nhuận sau thuế chưa phân phối', b01LuongTinh('420', ['421']), { cap: 1 }),
    ct('420a', '- LNST chưa phân phối lũy kế đến cuối kỳ trước', [], { cap: 2 }),
    ct('420b', '- LNST chưa phân phối kỳ này', [], { cap: 2 }),
    tong('440', 'TỔNG CỘNG NGUỒN VỐN', '[300]+[400]', { dam: true }),
  ],
}

const B01_TT133: MauBaoCao = {
  ma: 'TT133:B01',
  ten: 'Báo cáo tình hình tài chính',
  kyHieu: 'B01a-DNN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B01,
  dong: [
    td('TS', 'TÀI SẢN'),
    ct('110', 'I. Tiền và các khoản tương đương tiền', b01('110-1', 1, 'no', ['111', '112']), { dam: true, drill: '/app/tien/2-2-1' }),
    tong('120', 'II. Đầu tư tài chính', '[121]+[122]+[123]+[124]', { dam: true }),
    ct('121', '1. Chứng khoán kinh doanh', b01('121-1', 1, 'no', ['121']), { cap: 1 }),
    ct('122', '2. Đầu tư nắm giữ đến ngày đáo hạn', b01('122-1', 1, 'no', ['1281', '1288']), { cap: 1 }),
    ct('123', '3. Đầu tư góp vốn vào đơn vị khác', b01('123-1', 1, 'no', ['228']), { cap: 1 }),
    ct('124', '4. Dự phòng tổn thất đầu tư tài chính (*)', b01('124-1', -1, 'co', ['2291', '2292']), { cap: 1 }),
    tong('130', 'III. Các khoản phải thu', '[131]+[132]+[133]+[134]+[135]+[136]', { dam: true }),
    ct('131', '1. Phải thu của khách hàng', b01('131-1', 1, 'no', ['131'], true), { cap: 1, drill: '/app/tien/2-2-5' }),
    ct('132', '2. Trả trước cho người bán', b01('132-1', 1, 'no', ['331'], true), { cap: 1 }),
    ct('133', '3. Vốn kinh doanh ở đơn vị trực thuộc', b01MotDong('133-1', 1, 'no', ['1361']), { cap: 1 }),
    ct('134', '4. Phải thu khác', [
      ...b01('134-1', 1, 'no', ['1388', '3388'], true),
      ...b01MotDong('134-2', 1, 'no', ['1368', '1386', '141']),
    ], { cap: 1 }),
    ct('135', '5. Tài sản thiếu chờ xử lý', b01('135-1', 1, 'no', ['1381']), { cap: 1 }),
    ct('136', '6. Dự phòng phải thu khó đòi (*)', b01('136-1', -1, 'co', ['2293']), { cap: 1 }),
    tong('140', 'IV. Hàng tồn kho', '[141]+[142]', { dam: true, drill: '/app/kho/5-2-3' }),
    ct('141', '1. Hàng tồn kho', b01('141-1', 1, 'no', ['151', '152', '153', '154', '155', '156', '157']), { cap: 1 }),
    ct('142', '2. Dự phòng giảm giá hàng tồn kho (*)', b01('142-1', -1, 'co', ['2294']), { cap: 1 }),
    tong('150', 'V. Tài sản cố định', '[151]+[152]', { dam: true }),
    ct('151', '1. Nguyên giá', b01('151-1', 1, 'no', ['211']), { cap: 1 }),
    ct('152', '2. Giá trị hao mòn lũy kế (*)', b01('152-1', -1, 'co', ['214']), { cap: 1 }),
    tong('160', 'VI. Bất động sản đầu tư', '[161]+[162]', { dam: true }),
    ct('161', '1. Nguyên giá', b01('161-1', 1, 'no', ['217']), { cap: 1 }),
    ct('162', '2. Giá trị hao mòn lũy kế (*)', b01('162-1', -1, 'co', ['2147']), { cap: 1 }),
    ct('170', 'VII. Xây dựng cơ bản dở dang', b01('170-1', 1, 'no', ['241']), { dam: true }),
    tong('180', 'VIII. Tài sản khác', '[181]+[182]', { dam: true }),
    ct('181', '1. Thuế GTGT được khấu trừ', b01('181-1', 1, 'no', ['133']), { cap: 1 }),
    tong('182', '2. Tài sản khác', `[182.0]+${bieuThucCong(MA_THUE_TS_TT133)}`, { cap: 1 }),
    ct('182.0', 'Chi phí trả trước (242)', b01('182.0-1', 1, 'no', ['242']), { cap: 2, an: true }),
    ...dongThueAn(MA_THUE_TS_TT133, 'no'),
    tong('200', 'TỔNG CỘNG TÀI SẢN', '[110]+[120]+[130]+[140]+[150]+[160]+[170]+[180]', { dam: true }),
    td('NV', 'NGUỒN VỐN'),
    tong('300', 'I. Nợ phải trả', '[311]+[312]+[313]+[314]+[315]+[316]+[317]+[318]+[319]+[320]', { dam: true }),
    ct('311', '1. Phải trả người bán', b01('311-1', 1, 'co', ['331'], true), { cap: 1 }),
    ct('312', '2. Người mua trả tiền trước', b01('312-1', 1, 'co', ['131'], true), { cap: 1 }),
    tong('313', '3. Thuế và các khoản phải nộp Nhà nước', bieuThucCong(MA_THUE_NV_TT133), { cap: 1 }),
    ...dongThueAn(MA_THUE_NV_TT133, 'co'),
    ct('314', '4. Phải trả người lao động', b01MotDong('314-1', 1, 'co', ['334']), { cap: 1 }),
    ct('315', '5. Phải trả khác', [
      ...b01('315-1', 1, 'co', ['1388', '3388'], true),
      ...b01MotDong('315-2', 1, 'co', ['3368', '3381', '3382', '3383', '3384', '3385', '3386', '3387']),
      ...b01('315-3', 1, 'co', ['335']),
    ], { cap: 1 }),
    ct('316', '6. Vay và nợ thuê tài chính', b01('316-1', 1, 'co', ['341']), { cap: 1 }),
    ct('317', '7. Phải trả nội bộ về vốn kinh doanh', b01MotDong('317-1', 1, 'co', ['3361']), { cap: 1 }),
    ct('318', '8. Dự phòng phải trả', b01('318-1', 1, 'co', ['352']), { cap: 1 }),
    ct('319', '9. Quỹ khen thưởng, phúc lợi', b01('319-1', 1, 'co', ['353']), { cap: 1 }),
    ct('320', '10. Quỹ phát triển khoa học và công nghệ', b01('320-1', 1, 'co', ['356']), { cap: 1 }),
    tong('400', 'II. Vốn chủ sở hữu', '[411]+[412]+[413]+[414]+[415]+[416]+[417]', { dam: true }),
    ct('411', '1. Vốn góp của chủ sở hữu', b01('411-1', 1, 'co', ['411']), { cap: 1 }),
    ct('412', '2. Thặng dư vốn cổ phần', b01LuongTinh('412', ['4112']), { cap: 1 }),
    ct('413', '3. Vốn khác của chủ sở hữu', b01('413-1', 1, 'co', ['4118']), { cap: 1 }),
    ct('414', '4. Cổ phiếu quỹ (*)', b01('414-1', -1, 'no', ['419']), { cap: 1 }),
    ct('415', '5. Chênh lệch tỷ giá hối đoái', b01LuongTinh('415', ['413']), { cap: 1 }),
    ct('416', '6. Các quỹ thuộc vốn chủ sở hữu', b01('416-1', 1, 'co', ['418']), { cap: 1 }),
    ct('417', '7. Lợi nhuận sau thuế chưa phân phối', b01LuongTinh('417', ['421']), { cap: 1 }),
    tong('500', 'TỔNG CỘNG NGUỒN VỐN', '[300]+[400]', { dam: true }),
  ],
}

const b02Dau = (tru521: boolean): ChiTieu[] => [
  ct('01', '1. Doanh thu bán hàng và cung cấp dịch vụ', b02('01-1', 1, 'co', ['511'], { kieu: 'tru', tk: tru521 ? ['911', '521'] : ['911'] }), { drill: '/app/ban-hang/3-2-5' }),
]

const B02_SAU_GIAM_TRU: ChiTieu[] = [
  tong('10', '3. Doanh thu thuần về bán hàng và cung cấp dịch vụ', '[01]-[02]', { dam: true }),
  ct('11', '4. Giá vốn hàng bán', [
    ...b02('11-1', 1, 'no', ['632'], { kieu: 'tru', tk: ['911'] }),
    ...b02('11-2', -1, 'co', ['632'], { kieu: 'tru', tk: ['911'] }),
  ], { drill: '/app/kho/5-2-3' }),
  tong('20', '5. Lợi nhuận gộp về bán hàng và cung cấp dịch vụ', '[10]-[11]', { dam: true }),
]

const B02_KHAC = (sttThu: number, sttChi: number, sttLn: number, sttTong: number): ChiTieu[] => [
  ct('31', `${sttThu}. Thu nhập khác`, [
    ...b02('31-1', 1, 'co', ['711'], { kieu: 'tru', tk: ['911'] }),
    ...b02('31-2', -1, 'no', ['711'], { kieu: 'tru', tk: ['911'] }),
  ]),
  ct('32', `${sttChi}. Chi phí khác`, [
    ...b02('32-1', 1, 'no', ['811'], { kieu: 'tru', tk: ['911'] }),
    ...b02('32-2', -1, 'co', ['811'], { kieu: 'tru', tk: ['911'] }),
  ]),
  tong('40', `${sttLn}. Lợi nhuận khác`, '[31]-[32]', { dam: true }),
  tong('50', `${sttTong}. Tổng lợi nhuận kế toán trước thuế`, '[30]+[40]', { dam: true }),
]

const B02_TT99: MauBaoCao = {
  ma: 'TT99:B02',
  ten: 'Báo cáo kết quả hoạt động kinh doanh',
  kyHieu: 'B02-DN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B02,
  dong: [
    ...b02Dau(true),
    ct('02', '2. Các khoản giảm trừ doanh thu', [
      ...b02('02-1', 1, 'no', ['521'], { kieu: 'tru', tk: ['911', '511'] }),
      ...b02('02-2', -1, 'co', ['521'], { kieu: 'tru', tk: ['911', '511'] }),
      // Sổ cái giả ghi giảm trừ trực tiếp bên Nợ 5111
      ...b02('02-3', 1, 'no', ['511'], { kieu: 'tru', tk: ['911', '521'] }),
    ]),
    ...B02_SAU_GIAM_TRU,
    ct('21', '6. Lãi/lỗ của hoạt động bán, thanh lý bất động sản đầu tư', []),
    ct('22', '7. Doanh thu hoạt động tài chính', [
      ...b02('22-1', 1, 'co', ['515'], { kieu: 'tru', tk: ['911'] }),
      ...b02('22-2', -1, 'no', ['515'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('23', '8. Chi phí tài chính', [
      ...b02('23-1', 1, 'no', ['635'], { kieu: 'tru', tk: ['911'] }),
      ...b02('23-2', -1, 'co', ['635'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('24', '- Trong đó: Chi phí đi vay', b02('24-1', 1, 'no', ['635'], { kieu: 'chi', tk: ['335', '341', '111', '112'] }), { cap: 1 }),
    ct('25', '9. Chi phí bán hàng', [
      ...b02('25-1', 1, 'no', ['641'], { kieu: 'tru', tk: ['911'] }),
      ...b02('25-2', -1, 'co', ['641'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('26', '10. Chi phí quản lý doanh nghiệp', [
      ...b02('26-1', 1, 'no', ['642'], { kieu: 'tru', tk: ['911'] }),
      ...b02('26-2', -1, 'co', ['642'], { kieu: 'tru', tk: ['911'] }),
    ]),
    tong('30', '11. Lợi nhuận thuần từ hoạt động kinh doanh', '[20]+[21]+[22]-([23]+[25]+[26])', { dam: true }),
    ...B02_KHAC(12, 13, 14, 15),
    ct('51', '16. Chi phí thuế TNDN hiện hành', [
      ...b02('51-1', 1, 'no', ['8211'], { kieu: 'tru', tk: ['911'] }),
      ...b02('51-2', -1, 'co', ['8211'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('52', '17. Chi phí thuế TNDN hoãn lại', [
      ...b02('52-1', 1, 'no', ['8212'], { kieu: 'tru', tk: ['911'] }),
      ...b02('52-2', -1, 'co', ['8212'], { kieu: 'tru', tk: ['911'] }),
    ]),
    tong('60', '18. Lợi nhuận sau thuế thu nhập doanh nghiệp', '[50]-[51]-[52]', { dam: true }),
    ct('70', '19. Lãi cơ bản trên cổ phiếu (*)', []),
    ct('71', '20. Lãi suy giảm trên cổ phiếu (*)', []),
  ],
}

const B02_TT133: MauBaoCao = {
  ma: 'TT133:B02',
  ten: 'Báo cáo kết quả hoạt động kinh doanh',
  kyHieu: 'B02-DNN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B02,
  dong: [
    ...b02Dau(false),
    ct('02', '2. Các khoản giảm trừ doanh thu', b02('02-1', 1, 'no', ['511'], { kieu: 'tru', tk: ['911'] })),
    ...B02_SAU_GIAM_TRU,
    ct('21', '6. Doanh thu hoạt động tài chính', [
      ...b02('21-1', 1, 'co', ['515'], { kieu: 'tru', tk: ['911'] }),
      ...b02('21-2', -1, 'no', ['515'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('22', '7. Chi phí tài chính', [
      ...b02('22-1', 1, 'no', ['635'], { kieu: 'tru', tk: ['911'] }),
      ...b02('22-2', -1, 'co', ['635'], { kieu: 'tru', tk: ['911'] }),
    ]),
    ct('23', '- Trong đó: Chi phí lãi vay', b02('23-1', 1, 'no', ['635'], { kieu: 'chi', tk: ['335', '341', '111', '112'] }), { cap: 1 }),
    ct('24', '8. Chi phí quản lý kinh doanh', [
      ...b02('24-1', 1, 'no', ['642'], { kieu: 'tru', tk: ['911'] }),
      ...b02('24-2', -1, 'co', ['642'], { kieu: 'tru', tk: ['911'] }),
    ]),
    tong('30', '9. Lợi nhuận thuần từ hoạt động kinh doanh', '[20]+[21]-[22]-[24]', { dam: true }),
    ...B02_KHAC(10, 11, 12, 13),
    ct('51', '14. Chi phí thuế TNDN', [
      ...b02('51-1', 1, 'no', ['821'], { kieu: 'tru', tk: ['911'] }),
      ...b02('51-2', -1, 'co', ['821'], { kieu: 'tru', tk: ['911'] }),
    ]),
    tong('60', '15. Lợi nhuận sau thuế thu nhập doanh nghiệp', '[50]-[51]', { dam: true }),
  ],
}

const b03Ps = (id: string, dau: 1 | -1, ben: 'no' | 'co', tk: string[], doiUng: string[]): ThanhPhan[] =>
  tp2(id, dau, ben === 'no' ? PS_NO : PS_CO, ben === 'no' ? PS_NO_KT : PS_CO_KT, tk, { doiUng: { kieu: 'chi', tk: doiUng } })

function taoB03Hdkd(tkTien: string[], tkHang: string[], tkThuKhac: string[], tkChiKhac: string[], tenLaiVay: string): ChiTieu[] {
  return [
    td('I', 'I. Lưu chuyển tiền từ hoạt động kinh doanh'),
    ct('01', '1. Tiền thu từ bán hàng, cung cấp dịch vụ và doanh thu khác', b03Ps('01-1', 1, 'no', tkTien, ['121', '131', '511']), { cap: 1 }),
    ct('02', '2. Tiền chi trả cho người cung cấp hàng hóa và dịch vụ', b03Ps('02-1', -1, 'co', tkTien, ['331', ...tkHang]), { cap: 1 }),
    ct('03', '3. Tiền chi trả cho người lao động', b03Ps('03-1', -1, 'co', tkTien, ['334']), { cap: 1 }),
    ct('04', tenLaiVay, b03Ps('04-1', -1, 'co', tkTien, ['635', '335']), { cap: 1 }),
    ct('05', '5. Thuế thu nhập doanh nghiệp đã nộp', b03Ps('05-1', -1, 'co', tkTien, ['3334']), { cap: 1 }),
    ct('06', '6. Tiền thu khác từ hoạt động kinh doanh', b03Ps('06-1', 1, 'no', tkTien, tkThuKhac), { cap: 1 }),
    ct('07', '7. Tiền chi khác cho hoạt động kinh doanh', b03Ps('07-1', -1, 'co', tkTien, tkChiKhac), { cap: 1 }),
    tong('20', 'Lưu chuyển tiền thuần từ hoạt động kinh doanh', '[01]+[02]+[03]+[04]+[05]+[06]+[07]', { dam: true }),
  ]
}

function taoB03Cuoi(tkTien: string[]): ChiTieu[] {
  return [
    tong('50', 'Lưu chuyển tiền thuần trong kỳ', '[20]+[30]+[40]', { dam: true }),
    ct('60', 'Tiền và tương đương tiền đầu kỳ', tp2('60-1', 1, DU_NO_DAU, DU_NO_DAU_TRUOC, tkTien)),
    ct('61', 'Ảnh hưởng của thay đổi tỷ giá hối đoái quy đổi ngoại tệ', [
      ...b03Ps('61-1', 1, 'no', [...tkTien, '128'], ['413']),
      ...b03Ps('61-2', -1, 'co', [...tkTien, '128'], ['413']),
    ]),
    tong('70', 'Tiền và tương đương tiền cuối kỳ', '[50]+[60]+[61]', { dam: true }),
  ]
}

const TK_TIEN_TT99 = ['111', '112', '113']
const TK_HANG_TT99 = ['151', '152', '153', '154', '155', '156', '157', '158']
const TK_THU_KHAC_TT99 = [
  '128', '133', '136', '138', '141', ...TK_HANG_TT99, '161', '229', '242', '243', '244',
  '331', '333', '334', '335', '336', '337', '338', '344', '347', '352', '353', '356', '357',
  '611', '621', '622', '623', '627', '631', '632', '635', '641', '642', '811',
]
const TK_CHI_KHAC_TT99 = [
  '811', '244', '3331', '3332', '3333', '3335', '3336', '3337', '3338', '3339',
  '338', '344', '352', '353', '356', '621', '622', '627', '632', '641', '642',
]

const B03_TT99: MauBaoCao = {
  ma: 'TT99:B03',
  ten: 'Báo cáo lưu chuyển tiền tệ',
  kyHieu: 'B03-DN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B03,
  dong: [
    ...taoB03Hdkd(TK_TIEN_TT99, TK_HANG_TT99, TK_THU_KHAC_TT99, TK_CHI_KHAC_TT99, '4. Chi phí đi vay đã trả'),
    td('II', 'II. Lưu chuyển tiền từ hoạt động đầu tư'),
    ct('21', '1. Tiền chi để mua sắm, xây dựng TSCĐ và các tài sản dài hạn khác', b03Ps('21-1', -1, 'co', TK_TIEN_TT99, ['211', '217', '241', '242']), { cap: 1 }),
    ct('22', '2. Tiền thu từ thanh lý, nhượng bán TSCĐ và các tài sản dài hạn khác', b03Ps('22-1', 1, 'no', TK_TIEN_TT99, ['711']), { cap: 1 }),
    ct('23', '3. Tiền chi cho vay, mua các công cụ nợ của đơn vị khác', b03Ps('23-1', -1, 'co', TK_TIEN_TT99, ['128', '171']), { cap: 1 }),
    ct('24', '4. Tiền thu hồi cho vay, bán lại các công cụ nợ của đơn vị khác', b03Ps('24-1', 1, 'no', TK_TIEN_TT99, ['128', '171']), { cap: 1 }),
    ct('25', '5. Tiền chi đầu tư góp vốn vào đơn vị khác', b03Ps('25-1', -1, 'co', TK_TIEN_TT99, ['221', '222', '2281']), { cap: 1 }),
    ct('26', '6. Tiền thu hồi đầu tư góp vốn vào đơn vị khác', b03Ps('26-1', 1, 'no', TK_TIEN_TT99, ['221', '222', '2281']), { cap: 1 }),
    ct('27', '7. Tiền thu lãi cho vay, cổ tức và lợi nhuận được chia', b03Ps('27-1', 1, 'no', TK_TIEN_TT99, ['515']), { cap: 1 }),
    tong('30', 'Lưu chuyển tiền thuần từ hoạt động đầu tư', '[21]+[22]+[23]+[24]+[25]+[26]+[27]', { dam: true }),
    td('III', 'III. Lưu chuyển tiền từ hoạt động tài chính'),
    ct('31', '1. Tiền thu từ phát hành cổ phiếu, nhận vốn góp của chủ sở hữu', b03Ps('31-1', 1, 'no', TK_TIEN_TT99, ['411', '419']), { cap: 1 }),
    ct('32', '2. Tiền trả lại vốn góp cho các chủ sở hữu, mua lại cổ phiếu đã phát hành', b03Ps('32-1', -1, 'co', TK_TIEN_TT99, ['411', '419']), { cap: 1 }),
    ct('33', '3. Tiền thu từ đi vay', b03Ps('33-1', 1, 'no', TK_TIEN_TT99, ['341', '343']), { cap: 1 }),
    ct('34', '4. Tiền trả nợ gốc vay', b03Ps('34-1', -1, 'co', TK_TIEN_TT99, ['341', '343']), { cap: 1 }),
    ct('35', '5. Tiền trả nợ gốc thuê tài chính', b03Ps('35-1', -1, 'co', TK_TIEN_TT99, ['3412']), { cap: 1 }),
    ct('36', '6. Cổ tức, lợi nhuận đã trả cho chủ sở hữu', b03Ps('36-1', -1, 'co', TK_TIEN_TT99, ['421']), { cap: 1 }),
    tong('40', 'Lưu chuyển tiền thuần từ hoạt động tài chính', '[31]+[32]+[33]+[34]+[35]+[36]', { dam: true }),
    ...taoB03Cuoi(TK_TIEN_TT99),
  ],
}

const TK_TIEN_TT133 = ['111', '112']
const TK_HANG_TT133 = ['151', '152', '153', '154', '155', '156', '157']
const TK_THU_KHAC_TT133 = [
  '128', '133', '136', '138', '141', ...TK_HANG_TT133, '229', '242',
  '331', '333', '334', '335', '336', '338', '352', '353', '356',
  '611', '631', '632', '635', '642', '811',
]
const TK_CHI_KHAC_TT133 = [
  '811', '3331', '3332', '3333', '3335', '3336', '3337', '3338', '3339',
  '338', '352', '353', '356', '632', '642',
]

const B03_TT133: MauBaoCao = {
  ma: 'TT133:B03',
  ten: 'Báo cáo lưu chuyển tiền tệ',
  kyHieu: 'B03-DNN',
  loai: 'bctc',
  phienBanGoc: 2,
  cot: COT_B03,
  dong: [
    ...taoB03Hdkd(TK_TIEN_TT133, TK_HANG_TT133, TK_THU_KHAC_TT133, TK_CHI_KHAC_TT133, '4. Tiền lãi vay đã trả'),
    td('II', 'II. Lưu chuyển tiền từ hoạt động đầu tư'),
    ct('21', '1. Tiền chi để mua sắm, xây dựng TSCĐ, BĐSĐT và các tài sản dài hạn khác', b03Ps('21-1', -1, 'co', TK_TIEN_TT133, ['211', '217', '241', '242']), { cap: 1 }),
    ct('22', '2. Tiền thu từ thanh lý, nhượng bán TSCĐ, BĐSĐT và các tài sản dài hạn khác', b03Ps('22-1', 1, 'no', TK_TIEN_TT133, ['711']), { cap: 1 }),
    ct('23', '3. Tiền chi cho vay, đầu tư góp vốn vào đơn vị khác', b03Ps('23-1', -1, 'co', TK_TIEN_TT133, ['128', '228']), { cap: 1 }),
    ct('24', '4. Tiền thu hồi cho vay, đầu tư góp vốn vào đơn vị khác', b03Ps('24-1', 1, 'no', TK_TIEN_TT133, ['128', '228']), { cap: 1 }),
    ct('25', '5. Tiền thu lãi cho vay, cổ tức và lợi nhuận được chia', b03Ps('25-1', 1, 'no', TK_TIEN_TT133, ['515']), { cap: 1 }),
    tong('30', 'Lưu chuyển tiền thuần từ hoạt động đầu tư', '[21]+[22]+[23]+[24]+[25]', { dam: true }),
    td('III', 'III. Lưu chuyển tiền từ hoạt động tài chính'),
    ct('31', '1. Tiền thu từ phát hành cổ phiếu, nhận vốn góp của chủ sở hữu', b03Ps('31-1', 1, 'no', TK_TIEN_TT133, ['411', '419']), { cap: 1 }),
    ct('32', '2. Tiền trả lại vốn góp cho các chủ sở hữu, mua lại cổ phiếu của doanh nghiệp đã phát hành', b03Ps('32-1', -1, 'co', TK_TIEN_TT133, ['411', '419']), { cap: 1 }),
    ct('33', '3. Tiền thu từ đi vay', b03Ps('33-1', 1, 'no', TK_TIEN_TT133, ['341']), { cap: 1 }),
    ct('34', '4. Tiền trả nợ gốc vay và nợ thuê tài chính', b03Ps('34-1', -1, 'co', TK_TIEN_TT133, ['341']), { cap: 1 }),
    ct('35', '5. Cổ tức, lợi nhuận đã trả cho chủ sở hữu', b03Ps('35-1', -1, 'co', TK_TIEN_TT133, ['421']), { cap: 1 }),
    tong('40', 'Lưu chuyển tiền thuần từ hoạt động tài chính', '[31]+[32]+[33]+[34]+[35]', { dam: true }),
    ...taoB03Cuoi(TK_TIEN_TT133),
  ],
}

export const MAU_GOC: Record<MaMau, MauBaoCao> = {
  'TT99:B01': B01_TT99,
  'TT133:B01': B01_TT133,
  'TT99:B02': B02_TT99,
  'TT133:B02': B02_TT133,
  'TT99:B03': B03_TT99,
  'TT133:B03': B03_TT133,
}
