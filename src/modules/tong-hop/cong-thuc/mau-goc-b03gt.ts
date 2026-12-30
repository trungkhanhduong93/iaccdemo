// B03 lưu chuyển tiền tệ phương pháp gián tiếp, TT99 (B03-DN) và TT133 (B03-DNN) (T1099).
import type { ChiTieu, MauBaoCao, Nguon, ThanhPhan } from './kieu'
import {
  COT_B03, DU_CO, DU_NO, DU_NO_DAU, DU_NO_DAU_TRUOC,
  PS_CO, PS_CO_KT, b02, b03Don, b03Ps, ct, td, theoLyDo, tkDaCoDong, tong, tp2,
  LD_CHI_THANH_LY, LD_CO_TUC, LD_MUA_TSCD, LD_THU_THANH_LY, LD_THUE_DAT,
} from './mau-goc-chung'

const DU_NO_CUOI_TRUOC: Nguon = { loai: 'soDu', ben: 'no', moc: 'cuoiKyTruoc' }
const DU_CO_DAU: Nguon = { loai: 'soDu', ben: 'co', moc: 'dauKy' }
const DU_CO_DAU_TRUOC: Nguon = { loai: 'soDu', ben: 'co', moc: 'dauKyTruoc' }
const DU_CO_CUOI_TRUOC: Nguon = { loai: 'soDu', ben: 'co', moc: 'cuoiKyTruoc' }

const bienDongDu = (
  id: string,
  ben: 'no' | 'co',
  chieu: 'dauTruCuoi' | 'cuoiTruDau',
  tk: string[],
): ThanhPhan[] => {
  const no = ben === 'no'
  const dauKy = no ? DU_NO_DAU : DU_CO_DAU
  const cuoiKy = no ? DU_NO : DU_CO
  const dauKT = no ? DU_NO_DAU_TRUOC : DU_CO_DAU_TRUOC
  const cuoiKT = no ? DU_NO_CUOI_TRUOC : DU_CO_CUOI_TRUOC
  const dDau: 1 | -1 = chieu === 'dauTruCuoi' ? 1 : -1
  const dCuoi: 1 | -1 = chieu === 'dauTruCuoi' ? -1 : 1
  return [
    ...tp2(`${id}a`, dDau, dauKy, dauKT, tk),
    ...tp2(`${id}b`, dCuoi, cuoiKy, cuoiKT, tk),
  ]
}

const layTpTrucTiep = (b03: MauBaoCao, ma: string, tienTo: string): ThanhPhan[] =>
  (b03.dong.find(d => d.id === ma)?.thanhPhan ?? []).map((tp, i) => ({
    ...tp,
    id: `${tienTo}-${i + 1}`,
  }))

const tpLoiNhuanTruocThue = (tt99: boolean): ThanhPhan[] => {
  const tkChi = tt99 ? ['521', '632', '635', '641', '642', '811'] : ['632', '635', '642', '811']
  return [
    ...b02('01-1', 1, 'co', ['511', '515', '711'], { kieu: 'tru', tk: ['911'] }),
    ...b02('01-2', -1, 'no', ['511', '515', '711'], { kieu: 'tru', tk: ['911'] }),
    ...b02('01-3', -1, 'no', tkChi, { kieu: 'tru', tk: ['911'] }),
    ...b02('01-4', 1, 'co', tkChi, { kieu: 'tru', tk: ['911'] }),
  ]
}

const tpTyGia = (ma: string): ThanhPhan[] => [
  ...b02(`${ma}-1`, 1, 'no', ['635'], { kieu: 'chi', tk: ['413'] }),
  ...b02(`${ma}-2`, -1, 'co', ['635'], { kieu: 'chi', tk: ['413'] }),
  ...b02(`${ma}-3`, -1, 'co', ['515'], { kieu: 'chi', tk: ['413'] }),
  ...b02(`${ma}-4`, 1, 'no', ['515'], { kieu: 'chi', tk: ['413'] }),
]

/** Lãi, lỗ thuộc mục II: bỏ khỏi lợi nhuận đúng phần mà B03 trực tiếp xếp ở mã 22, 27. Lỗ bán 121 giữ lại vì 121 thuộc mục I (QD163) */
const tpDauTu = (ma: string, tkGopVon: string[], tkTs: string[], tkTien: string[]): ThanhPhan[] => [
  ...b02(`${ma}-1`, -1, 'co', ['515'], { kieu: 'tru', tk: ['911', '413'] }),
  ...b02(`${ma}-2`, 1, 'no', ['515'], { kieu: 'tru', tk: ['911', '413'] }),
  ...b02(`${ma}-3`, -1, 'co', ['711', '511'], { kieu: 'tru', tk: ['911', ...tkTs] }, theoLyDo(LD_THU_THANH_LY)),
  ...b02(`${ma}-4`, -1, 'co', ['711'], { kieu: 'chi', tk: tkTs }),
  ...b02(`${ma}-5`, 1, 'no', ['635'], { kieu: 'chi', tk: ['128', ...tkGopVon] }),
  ...b02(`${ma}-6`, -1, 'co', ['635'], { kieu: 'chi', tk: ['128', ...tkGopVon] }),
  ...b02(`${ma}-7`, 1, 'no', ['811', '632'], { kieu: 'chi', tk: tkTs }),
  ...b02(`${ma}-8`, -1, 'co', ['811', '632'], { kieu: 'chi', tk: tkTs }),
  ...b03Ps(`${ma}-9`, 1, 'no', ['811'], tkTien, theoLyDo(LD_CHI_THANH_LY)),
]

function taoMucIGianTiep(cheDo: 'TT99' | 'TT133', b03TrucTiep: MauBaoCao): ChiTieu[] {
  const tt99 = cheDo === 'TT99'
  // Mã mục I theo Công báo: TT133 cho dòng Điều chỉnh mã 02 nên các dòng sau lùi một số so với TT99 (T1125)
  const m = tt99
    ? { kh: '02', dp: '03', tg: '04', dt: '05', lv: '06', dk: '07', truocVld: '08', pt: '09', htk: '10', ptr: '11', cptt: '12', ck: '13', lvTra: '14', thue: '15', thuK: '16', chiK: '17' }
    : { kh: '03', dp: '04', tg: '05', dt: '06', lv: '07', dk: '08', truocVld: '09', pt: '10', htk: '11', ptr: '12', cptt: '13', ck: '14', lvTra: '15', thue: '16', thuK: '17', chiK: '18' }
  const maDieuChinh = [m.kh, m.dp, m.tg, m.dt, m.lv, m.dk].map(x => `[${x}]`).join('+')
  const tkTien = tt99 ? ['111', '112', '113'] : ['111', '112']
  // Công nợ có thể dư cả hai chiều: dư Nợ vào phải thu, dư Có vào phải trả, một danh sách cho cả hai dòng
  const tkCongNo = [
    '131', '133', '136', '138', '141', '331', '3331', '3332', '3333', '3335', '3336', '3337', '3338', '3339',
    '334', '336', '338', ...(tt99 ? ['244', '337', '344'] : []),
  ]
  const tkHang = tt99
    ? ['151', '152', '153', '154', '155', '156', '157', '158', '2152', '2153']
    : ['151', '152', '153', '154', '155', '156', '157']
  const tkQuyKhac = tt99 ? ['353', '356', '357'] : ['353', '356']
  const tkTs = tt99 ? ['211', '212', '213', '2151', '217', '241'] : ['211', '217', '241']
  // Thu, chi tiền với các tài khoản này đã nằm trong lợi nhuận, vốn lưu động hoặc dòng riêng nên không dồn lần nữa
  const tkDaTinh = [...tkCongNo, ...tkHang, '121', '242', '511', '632', '635', '642', '711', '811', '229', '352', ...(tt99 ? ['521', '641'] : [])]
  const dongTrucTiep = b03TrucTiep.dong

  return [
    td('I', 'I. Lưu chuyển tiền từ hoạt động kinh doanh'),
    ct('01', '1. Lợi nhuận trước thuế', tpLoiNhuanTruocThue(tt99), { cap: 1 }),
    tt99
      ? { id: 'DC', ten: '2. Điều chỉnh cho các khoản', cap: 1, kieu: 'tieuDe', dam: true, phapDinh: true }
      : tong('02', '2. Điều chỉnh cho các khoản', maDieuChinh, { cap: 1, dam: true }),
    ct(m.kh, '- Khấu hao TSCĐ và BĐSĐT',
      tp2(`${m.kh}-1`, 1, PS_CO, PS_CO_KT, ['214']), { cap: 2 }),
    ct(m.dp, '- Các khoản dự phòng', bienDongDu(m.dp, 'co', 'cuoiTruDau', ['229', '352']), { cap: 2 }),
    ct(m.tg, '- Lãi, lỗ chênh lệch tỷ giá hối đoái do đánh giá lại các khoản mục tiền tệ có gốc ngoại tệ',
      tpTyGia(m.tg), { cap: 2 }),
    ct(m.dt, tt99 ? '- Lãi, lỗ từ hoạt động đầu tư, tài chính' : '- Lãi, lỗ từ hoạt động đầu tư',
      tpDauTu(m.dt, tt99 ? ['221', '222', '228'] : ['228'], tkTs, tkTien), { cap: 2 }),
    ct(m.lv, tt99 ? '- Chi phí đi vay' : '- Chi phí lãi vay',
      b02(`${m.lv}-1`, 1, 'no', ['635'], { kieu: 'chi', tk: ['335', '341', '111', '112'] }), { cap: 2 }),
    ct(m.dk, '- Các khoản điều chỉnh khác',
      b02(`${m.dk}-1`, 1, 'co', ['356'], { kieu: 'chi', tk: ['642'] }), { cap: 2 }),
    tong(
      m.truocVld,
      '3. Lợi nhuận từ hoạt động kinh doanh trước thay đổi vốn lưu động',
      // TT133: hướng dẫn trong Công báo ghi 09 = 10..18, trái với tên dòng. Giữ theo tên dòng, số ở dòng 20 không đổi
      tt99 ? `[01]+${maDieuChinh}` : '[01]+[02]',
      { cap: 1, dam: true },
    ),
    ct(m.pt, '- Tăng, giảm các khoản phải thu', [
      ...bienDongDu(m.pt, 'no', 'dauTruCuoi', tkCongNo),
      // 1332 trả tiền ngay ở mã 21, thu thanh lý TSCĐ ở mã 22: bỏ phần làm đổi số dư phải thu
      ...b03Ps(`${m.pt}-ts`, 1, 'no', ['1332'], tkTien),
      ...b02(`${m.pt}-tl1`, 1, 'no', ['131'], undefined, theoLyDo(LD_THU_THANH_LY)),
      ...b02(`${m.pt}-tl2`, -1, 'co', ['131'], undefined, theoLyDo(LD_THU_THANH_LY)),
    ], { cap: 1 }),
    ct(m.htk, '- Tăng, giảm hàng tồn kho', [
      ...bienDongDu(m.htk, 'no', 'dauTruCuoi', tkHang),
      // Vật tư xuất cho xây dựng cơ bản không phải tiền thu về
      ...b03Ps(`${m.htk}-ts`, -1, 'co', tkHang, tkTs),
    ], { cap: 1 }),
    ct(
      m.ptr,
      '- Tăng, giảm các khoản phải trả (Không kể lãi vay phải trả, thuế thu nhập doanh nghiệp phải nộp)',
      [
        ...bienDongDu(m.ptr, 'co', 'cuoiTruDau', tkCongNo),
        // Công nợ do mua, xây TSCĐ, thuế của tiền thanh lý, cổ tức thuộc mục II, III: bỏ phần làm đổi số dư phải trả
        ...b03Ps(`${m.ptr}-ts1`, -1, 'co', tkCongNo, tkTs),
        ...b03Ps(`${m.ptr}-ts2`, 1, 'no', ['331'], tkTien, theoLyDo(...LD_MUA_TSCD)),
        ...b02(`${m.ptr}-tl`, -1, 'co', ['33311'], undefined, theoLyDo(LD_THU_THANH_LY)),
        ...(tt99 ? [] : [
          ...b03Ps(`${m.ptr}-ct1`, -1, 'co', ['3388'], ['421']),
          ...b03Ps(`${m.ptr}-ct2`, 1, 'no', ['3388'], tkTien, theoLyDo(LD_CO_TUC)),
        ]),
      ],
      { cap: 1 },
    ),
    ct(m.cptt, tt99 ? '- Tăng, giảm chi phí chờ phân bổ' : '- Tăng, giảm chi phí trả trước', [
      ...bienDongDu(m.cptt, 'no', 'dauTruCuoi', ['242']),
      // Tiền thuê đất trả một lần đã nằm ở dòng 21 (đầu tư), cộng lại để không trừ hai lần
      ...(tt99 ? b03Ps(`${m.cptt}-tien`, 1, 'no', ['242'], tkTien, theoLyDo(LD_THUE_DAT)) : []),
    ], { cap: 1 }),
    ct(m.ck, '- Tăng, giảm chứng khoán kinh doanh', bienDongDu(m.ck, 'no', 'dauTruCuoi', ['121']), { cap: 1 }),
    ct(m.lvTra, tt99 ? '- Chi phí đi vay đã trả' : '- Tiền lãi vay đã trả', layTpTrucTiep(b03TrucTiep, '04', m.lvTra), { cap: 1 }),
    ct(m.thue, '- Thuế thu nhập doanh nghiệp đã nộp', layTpTrucTiep(b03TrucTiep, '05', m.thue), { cap: 1 }),
    ct(m.thuK, '- Tiền thu khác từ hoạt động kinh doanh', [
      ...b03Ps(`${m.thuK}-1`, 1, 'no', tkTien, [...tkQuyKhac, '3334', '335', ...(tt99 ? ['243', '347'] : [])]),
      ...b03Don(m.thuK, 'no', tkTien, [...tkDaTinh, '214', ...tkDaCoDong(dongTrucTiep, 'no')]),
    ], { cap: 1 }),
    ct(m.chiK, '- Tiền chi khác cho hoạt động kinh doanh', [
      ...b03Ps(`${m.chiK}-1`, -1, 'co', tkTien, tkQuyKhac),
      ...b03Don(m.chiK, 'co', tkTien, [...tkDaTinh, ...tkQuyKhac, ...tkDaCoDong(dongTrucTiep, 'co')]),
    ], { cap: 1 }),
    tong(
      '20',
      'Lưu chuyển tiền thuần từ hoạt động kinh doanh',
      `[${m.truocVld}]+[${m.pt}]+[${m.htk}]+[${m.ptr}]+[${m.cptt}]+[${m.ck}]+[${m.lvTra}]+[${m.thue}]+[${m.thuK}]+[${m.chiK}]`,
      { dam: true },
    ),
  ]
}

/** Mục II, III giống phương pháp trực tiếp: lấy dòng từ mẫu trực tiếp truyền vào. */
export function taoB03GianTiep(cheDo: 'TT99' | 'TT133', b03TrucTiep: MauBaoCao): MauBaoCao {
  const idxII = b03TrucTiep.dong.findIndex(d => d.id === 'II')
  const phanSau = idxII >= 0 ? b03TrucTiep.dong.slice(idxII) : []
  return {
    ma: `${cheDo}:B03GT`,
    ten: 'Báo cáo lưu chuyển tiền tệ (phương pháp gián tiếp)',
    kyHieu: b03TrucTiep.kyHieu,
    loai: 'bctc',
    phienBanGoc: 3,
    cot: COT_B03,
    dong: [...taoMucIGianTiep(cheDo, b03TrucTiep), ...phanSau],
  }
}
