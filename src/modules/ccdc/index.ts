// Phân hệ Công cụ dụng cụ, chi phí trả trước
import type { ModuleDef, ReportCfg, Row } from '../types'
import type { Goi } from '../../app/plan'
import { tuExcel } from '../types'
import { quyTrinh } from './quy-trinh'
import { BoSungThongTinThe, GhiTangHangLoat, useCanhBaoCho } from './GhiTangHangLoat'
import { goiHienTaiNgoai, tuDongPhanBoHienTai } from '../../app/session'
import { THE_PHAN_BO, kyDaHet, thieuThongTin, dongChiTietDs, moRongThe, lichDong, bangPhanBo, bangKePhanBo, loaiTheTheoGoi, boKichHoatPhanBo, daPhanBoKy, daPhanBoToiKy, kichHoatPhanBo, useKyNayTheoGoi, veChiTietThe } from './the-phan-bo'
import { CCDC_HANG, CUA_HANG } from '../../data/mock'
import { chonCuaHang } from '../bao-cao/danh-sach'
import { daKhoaSoPh } from '../../app/khoa-so'
import { GOC_THE } from './goc-mau'
import { baoDoiDanhMuc } from '../../ui/generic/danhMucStore'

/** Chứng từ gốc của thẻ mẫu theo thứ tự thẻ: phiếu chi, uỷ nhiệm chi mẫu đúng nội dung mua ở goc-mau.ts, riêng thẻ cuối là phiếu chi chờ phân bổ ở tien/index.ts (T168, T1005) */
const GOC_MAU = ([
  ...GOC_THE.map(([id, , so, ngay, dg, , , ly]) => [id, so, ngay, dg, undefined, ly] as [string, string, string, string, string | undefined, string]),
  ['chi-cpb', 'PC2610-0260', '07/10/2026', 'Tiền nhà 6 tháng', 'Phố Mây Lê Lợi', 'Chi phí chờ phân bổ'],   // phiếu chi mẫu Chi phí chờ phân bổ ở tien/index.ts, thẻ theo cửa hàng của phiếu (T168)
] as [string, string, string, string, string | undefined, string][]).map(([id, soCt, ngayCt, ghiChuCt, cn, lyDoCt]) => ({ _goc: `/app/tien/2-1-1/${id}`, soCt, ngayCt, ghiChuCt, lyDoCt, ...(cn ? { cn } : {}) }))

/** Thẻ chi phí phân bổ mẫu: [số thẻ, loại, ngày ghi tăng, các dòng [mã, tên, số tiền, số tháng, thêm?]]; thêm: số lượng (CCDC), số hiệu, mô tả (TSCĐ) */
const THE_MAU = ([
  ['TCP2601-00001', 'Công cụ dụng cụ', '05/01/2026', [['CCDC0001', 'Bộ nồi inox 50 lít', 24_600_000, 12]]],
  ['TCP2606-00002', 'Công cụ dụng cụ', '20/06/2026', [['CCDC0002', 'Bàn ghế gỗ khu ngoài trời', 86_400_000, 24]]],
  ['TCP2608-00003', 'Công cụ dụng cụ', '01/08/2026', [['CCDC0003', 'Máy POS cầm tay', 31_800_000, 18], ['CCDC0004', 'Máy xay sinh tố công nghiệp', 18_900_000, 12]]],
  ['TCP2607-00004', 'Chi phí trả trước', '01/07/2026', [['TT001', 'Tiền thuê mặt bằng trả trước 6 tháng', 594_000_000, 6]]],
  ['TCP2601-00005', 'Chi phí trả trước', '01/01/2026', [['TT002', 'Phí bản quyền phần mềm năm 2026', 18_000_000, 12]]],
  ['TCP2602-00006', 'Chi phí trả trước', '01/02/2026', [['TT003', 'Bảo hiểm cháy nổ 6 tháng', 12_000_000, 6]]],
  ['TCP2611-00007', 'Công cụ dụng cụ', '05/11/2026', [['CCDC0005', 'Dao thớt bếp trọn bộ', 9_600_000, 12]]],
  // Thẻ nhiều dòng chi tiết phân bổ, mỗi loại một thẻ
  ['TCP2609-00008', 'Chi phí trả trước', '01/09/2026', [['CPTT.0001', 'Tiền thuê kho lạnh 6 tháng', 54_000_000, 6], ['CPTT.0002', 'Bảo hiểm cháy nổ cửa hàng 12 tháng', 24_000_000, 12],
    ['CPTT.0003', 'Phí phần mềm bán hàng 12 tháng', 14_400_000, 12]]],
  ['TCP2609-00009', 'Công cụ dụng cụ', '15/09/2026', [['CCDC0006', 'Ly thuỷ tinh 300ml', 7_200_000, 12, { sl: 240 }], ['CCDC0008', 'Khay inox chữ nhật', 4_800_000, 6, { sl: 40 }],
    ['CCDC0007', 'Tủ mát 2 cánh', 28_500_000, 24, { sl: 1 }]]],
  ['TCP2610-00010', 'Tài sản cố định', '01/10/2026', [
    ['TSCD.0001', 'Máy rửa chén công nghiệp', 186_000_000, 60, { soHieu: 'MRC-2026-01', moTa: 'Máy rửa chén băng chuyền, 1.000 đĩa mỗi giờ, đặt tại bếp Lê Lợi' }],
    ['TSCD.0002', 'Hệ thống hút khói bếp', 124_000_000, 60, { soHieu: 'HK-LL-02', moTa: 'Chụp hút inox 6m, quạt ly tâm, ống dẫn ra mái' }]]],
  ['TCP2610-00011', 'Chi phí trả trước', '07/10/2026', [['CPTT.0004', 'Tiền nhà 6 tháng', 72_000_000, 6]]],   // tạo từ phiếu chi PC2610-0260 (T168)
  // Thẻ dư đầu kỳ (T284): ghi tăng 31/12/2025, trước ngày đầu năm; da, kyDa là phần đã phân bổ trước khi dùng phần mềm, phân bổ tiếp từ 01/01/2026.
  // Thông tin mua gõ tay (không có chứng từ gốc trong phần mềm)
  ['TDK2512-00001', 'Chi phí trả trước', '31/12/2025', [['CPTT.0005', 'Tiền thuê kho tổng 24 tháng', 120_000_000, 24, { da: 60_000_000, kyDa: 12 }]],
    { soCt: 'PC2501-0035', ngayCt: '02/01/2025', ghiChuCt: 'Trả trước tiền thuê kho tổng 2 năm' }],
  ['TDK2512-00002', 'Công cụ dụng cụ', '31/12/2025', [['CCDC0001', 'Bộ nồi inox 50 lít', 36_000_000, 24, { sl: 2, da: 9_000_000, kyDa: 6 }],
    ['CCDC0004', 'Máy xay sinh tố công nghiệp', 14_400_000, 12, { sl: 1, da: 7_200_000, kyDa: 6 }]],
    { soCt: 'MH2506-0042', ngayCt: '28/06/2025', ghiChuCt: 'Mua dụng cụ bếp mở cửa hàng Thảo Điền' }],
  ['TDK2512-00003', 'Tài sản cố định', '31/12/2025', [['TSCD.0003', 'Lò nướng đối lưu', 96_000_000, 36, { da: 32_000_000, kyDa: 12, soHieu: 'LN-TD-01', moTa: 'Lò nướng đối lưu 10 khay, đặt tại bếp Thảo Điền' }]],
    { soCt: 'MH2501-0008', ngayCt: '06/01/2025', ghiChuCt: 'Mua lò nướng cho bếp bánh' }],
] as [string, string, string, [string, string, number, number, { sl?: number; soHieu?: string; moTa?: string; da?: number; kyDa?: number }?][], { soCt: string; ngayCt: string; ghiChuCt: string }?][]).map(([soThe, loai, ngay, dong, mua], i) => {
  const dau = soThe.startsWith('TDK'), ngayPb = dau ? '01/01/2026' : ngay
  return {
    soThe, loai, ngay, ngayPb, _kieu: dau ? 'dau' : 'the', cn: CUA_HANG[i % CUA_HANG.length].ten, ...(dau ? { ...mua, lyDoCt: soThe === 'TDK2512-00001' ? 'Chi tiền thuê nhà' : 'Chi phí chờ phân bổ' } : GOC_MAU[i]),   // thẻ dư đầu kỳ mẫu: lý do nhập tay (T1005)
    dong: dong.map(([ma, ten, gt, ky, them]) => ({ ma, ten, dvt: CCDC_HANG.find(h => h.ma === ma)?.dvt, gt, ky, sl: them?.sl ?? 1, dg: gt / (them?.sl ?? 1), ngayPb,
      da: them?.da, kyDa: them?.kyDa, soHieu: them?.soHieu, moTa: them?.moTa, _maTay: true,
      // Bản Pro (T969): TK chi phí trả trước, TK chi phí; thẻ TCP2611-00007 để trống TK chi phí làm mẫu thẻ cần bổ sung thông tin
      tkTt: '242', ...(soThe === 'TCP2611-00007' ? {} : { tkCp: '6422' }) })),
  }
})

/** Số thẻ mẫu trỏ về phiếu chi gốc (_goc), để phiếu hiện dòng Thẻ chi phí và xoá phiếu thì xoá thẻ (T436) */
export const theMauTheoGoc = (goc: string): string[] => THE_MAU.filter(t => '_goc' in t && t._goc === goc).map(t => t.soThe)
/** Mọi thẻ mẫu, cho bút toán phân bổ bản Pro (T969) */
export const theMauTatCa = () => THE_MAU
/** Lưu thẻ mẫu đã sửa (vd bổ sung TK chi phí cho thẻ cảnh báo): ghi vào thẻ mẫu để danh sách, cảnh báo, phân bổ dùng bản mới */
export function luuTheMau(val: Row) {
  const the = THE_MAU.find(t => t.soThe === val.soThe)
  if (!the || !Array.isArray(val.dong)) return
  const { loai, ngay, lyDoCt, dong } = val
  Object.assign(the, { loai, ngay, ...(lyDoCt !== undefined ? { lyDoCt } : {}), dong })
  baoDoiDanhMuc()
}
/** Thẻ mẫu theo số thẻ (T439) */
export const theMauTheoSo = (so: string) => THE_MAU.find(t => t.soThe === so)

/** Gói Pro quản lý tài sản cố định ở phân hệ riêng, không tính thẻ loại này lần nữa; gói khác tính đủ mọi thẻ (T1132) */
export const tinhThe = (loai: unknown, goi?: Goi) => goi !== 'PR' || loaiTheTheoGoi(goi).includes(String(loai ?? ''))

/** Số phân bổ trong tháng (2026) của từng dòng thẻ mẫu, cho Sổ chi phí: mỗi dòng thẻ có phân bổ một hàng (T700) */
export const phanBoTrongThang = (thang: number, goi?: Goi) => THE_MAU.filter(t => thangCua(t.ngay) <= 202600 + thang && tinhThe(t.loai, goi))
  .flatMap(t => bangPhanBo(t, 202600 + thang)).filter(r => Number(r.kyNay) > 0)

/** Bảng kê chi phí phân bổ nhiều kỳ tháng thang (2026): thẻ ghi tăng tới hết tháng đó, mỗi dòng chi tiết một hàng (10.4.4) */
export const bangKePhanBoThang = (thang: number, goi?: Goi) => THE_MAU.filter(t => thangCua(t.ngay) <= 202600 + thang && tinhThe(t.loai, goi))
  .flatMap(t => bangKePhanBo(t, 202600 + thang))

/** Tên kỳ yyyymm: tháng 10/2026 */
/** Thẻ còn kỳ Chờ phân bổ trước kỳ ky (bỏ qua kỳ ngừng, kỳ bỏ phân bổ, kỳ đã khoá sổ): tháng xa nhất và các số thẻ (T969) */
function tonKyTruoc(the: Row[], ky: number): { tuKy: number; soThe: string[] } | null {
  let tuKy = 0
  const soThe = new Set<string>()
  for (const t of the) for (const d of (t.dong ?? []) as Parameters<typeof lichDong>[1][]) for (const k of lichDong(t, d)) {
    const m = thangCua(k.ngay)
    if (m >= ky || k.ngung || k.bo || !(k.tien > 0) || daPhanBoKy(t, m) || kyKhoa(m)) continue
    if (!tuKy || m < tuKy) tuKy = m
    soThe.add(String(t.soThe))
  }
  return tuKy ? { tuKy, soThe: [...soThe] } : null
}
const tenKy = (ky: number) => `tháng ${ky % 100}/${Math.floor(ky / 100)}`
/** Kỳ yyyymm đã khoá sổ chưa: Phân bổ và Xoá phân bổ cùng một điều kiện (T438) */
const kyKhoa = (ky: number) => daKhoaSoPh(`01/${ky % 100}/${Math.floor(ky / 100)}`, undefined, ['ts'])

/** dd/mm/yyyy -> yyyymm; kỳ liền trước của yyyymm */
const thangCua = (d: string) => { const [, m, y] = d.split('/').map(Number); return y * 100 + m }
const kyTruoc = (ky: number) => ky % 100 === 1 ? ky - 89 : ky - 1

/** Chi tiết chi phí trả trước 8.2.1 (T1201, QD161): mỗi dòng chi tiết của thẻ Chi phí trả trước một hàng,
 *  còn lại = giá trị ban đầu - đã phân bổ đầu kỳ - phân bổ trong kỳ. Dòng hết phân bổ từ trước kỳ thì bỏ. Cùng cách tính với 10.4.4 */
const CHI_TIET_TRA_TRUOC: ReportCfg = {
  kieu: 'bangke', theoCn: true, tuGopCh: true,
  cols: [
    { k: 'soThe', t: 'Số thẻ', cls: 'code', w: 125 }, { k: 'ten', t: 'Tên chi phí trả trước' }, { k: 'cn', t: 'Cửa hàng', w: 150 },
    { k: 'ngayPb', t: 'Ngày bắt đầu phân bổ', c: true, w: 100 }, { k: 'soKy', t: 'Số tháng phân bổ', num: true, w: 80 }, { k: 'kyCon', t: 'Số tháng còn lại', num: true, w: 80 },
    { k: 'nguyenGia', t: 'Giá trị ban đầu', num: true }, { k: 'daPb', t: 'Đã phân bổ đầu kỳ', num: true }, { k: 'kyNay', t: 'Phân bổ trong kỳ', num: true }, { k: 'con', t: 'Còn lại', num: true },
  ],
  rows: (thang, cn, loc, _tyLe, goi) => {
    const ch = cn ? [cn] : chonCuaHang(loc ?? {})
    const ds = bangKePhanBoThang(thang, goi).filter(r => r.loai === 'Chi phí trả trước' && r.dauKy > 0 && (!ch.length || ch.includes(String(r.cn))))
      .map((r): Row => ({ ...r, con: r.nguyenGia - r.daPb - r.kyNay }))
    const tong = (k: string) => ds.reduce((s, r) => s + r[k], 0)
    return [...ds, { ten: 'Tổng cộng', nguyenGia: tong('nguyenGia'), daPb: tong('daPb'), kyNay: tong('kyNay'), con: tong('con'), _t: 1 }]
  },
}

/** Nhãn ngắn trên thanh tab */
const NGAN: Record<string, string> = { '8.1.1': 'Chi phí chờ phân bổ', '8.1.2': 'Tăng, giảm CCDC', '8.1.3': 'Kiểm kê CCDC' }

const ccdc: ModuleDef = {
  key: 'ccdc', ten: 'Chi phí phân bổ', ngan: 'Chi phí phân bổ', icon: 'phanbo', mod: 7,
  mota: 'Công cụ dụng cụ, chi phí trả trước, phân bổ theo kỳ',
  quyTrinh,
  screens: [...tuExcel(7, {
    '8.1.1': { kind: 'catalog', catalog: { them: 'Ghi tăng', nhomLoc: 'loai', nhanLoc: 'Loại thẻ', truong: THE_PHAN_BO, stt: true, kySoLieu: true, locChonDs: [{ k: 'lyDoCt', t: 'Lý do nghiệp vụ' },
        // Tab Chi tiết: gói Plus, Pro lọc theo CCDC; gói Pro lọc thêm theo TK chi phí trả trước
        { k: 'ma', t: 'Mã CCDC', goi: ['PL', 'PR'], tab: 'Chi tiết', kemTen: true }, { k: 'tkTt', t: 'TK chi phí trả trước', goi: ['PR'], tab: 'Chi tiết' }],
      // Như danh sách chứng từ: phân trang, dòng Tổng, xem nhanh các dòng của thẻ ở khung dưới
      // Ghi tăng bổ sung: tạo thẻ cho các dòng phiếu chi chờ phân bổ còn sót (T159); nút chính Ghi tăng mở form thẻ mới (T421)
      hangLoat: { nhan: 'Thẻ chi phí phân bổ', nhanChinh: 'Ghi tăng', Form: GhiTangHangLoat },   // nhanChinh: chữ khi là nút chính (gói trên Free, T436)
      useCanhBao: useCanhBaoCho,
      boSung: { Form: BoSungThongTinThe },
      luuMau: luuTheMau,
      // Gói Plus, Pro: nút Phân bổ kích hoạt bút toán phân bổ đã hạch toán sẵn của kỳ đang xem; Phân bổ trong kỳ chỉ có khi đã kích hoạt (T438)
      useHauXuLy: useKyNayTheoGoi,
      nutKichHoat: [{ nhan: 'Phân bổ', icon: 'phanbo', goi: ['PL', 'PR'], lam: (tatCa, ky) => {
        const rows = tatCa.filter(r => r._xem !== 'Chi tiết')   // hàng chi tiết là dòng của thẻ, không tính lại
        if (kyKhoa(ky)) return `Tháng ${ky % 100}/${Math.floor(ky / 100)} thuộc kỳ đã khoá sổ, không phân bổ được`
        // Bản Pro: còn thẻ thiếu chi tiết phân bổ, TK chi phí thì chặn cả lượt, nút Xem nhảy tới thẻ đầu tiên để bổ sung (T969)
        const thieuHet = goiHienTaiNgoai() === 'PR' ? rows.filter(r => thieuThongTin(r)) : []
        if (thieuHet.length) {
          // Tab Chi tiết: chấm đúng dòng thiếu của thẻ (khoá số thẻ#dòng); thẻ chưa có dòng nào thì chỉ có ở tab Tổng hợp
          const khoa = thieuHet.map(r => { const n = Number(thieuThongTin(r)?.match(/Dòng (\d+)/)?.[1]); return n ? `${r.soThe}#${n - 1}` : String(r.soThe) })
          return { loi: 'Tồn tại thẻ chi phí có thông tin chưa hợp lệ, vui lòng bổ sung.',
            xem: { ky, chamThan: khoa, chuThich: 'Dòng có thông tin chưa hợp lệ, bấm số thẻ để bổ sung', tab: khoa[0].includes('#') ? 'Chi tiết' : 'Tổng hợp' } }
        }
        // Kỳ trước còn thẻ chờ phân bổ thì chặn, nêu tháng xa nhất còn tồn (T969)
        const ton = tonKyTruoc(rows, ky)
        if (ton) return { loi: `Tồn tại thẻ chưa phân bổ kỳ trước. Kiểm tra từ tháng ${ton.tuKy % 100}/${Math.floor(ton.tuKy / 100)}`, xem: { ky: ton.tuKy, chamThan: ton.soThe } }
        const coHet = rows.filter(r => Number(r._kyNayGoc ?? r.kyNay) > 0)
        // Bản Pro: thẻ thiếu chi tiết phân bổ, TK chi phí không phân bổ được (T969)
        const thieu = goiHienTaiNgoai() === 'PR' ? coHet.filter(r => thieuThongTin(r)) : []
        const co = coHet.filter(r => !thieu.includes(r))
        const moi = kichHoatPhanBo(co.map(r => String(r.soThe)), ky)
        if (thieu.length) return `${moi ? `Đã phân bổ ${tenKy(ky)}: ${moi} thẻ. ` : ''}${thieu.length} thẻ cần bổ sung thông tin (${thieu.map(r => r.soThe).join(', ')}) nên chưa phân bổ được`
        return !co.length ? `Không có khoản phân bổ nào trong ${tenKy(ky)}` : moi ? `Đã phân bổ ${tenKy(ky)}: ${moi} thẻ` : `Các khoản phân bổ ${tenKy(ky)} đã phân bổ trước đó`
      } }, {
        // Xoá phân bổ kỳ đang xem: trạng thái kỳ đó trong Lịch phân bổ về Chờ phân bổ; kỳ đã khoá sổ thì không xoá (T438)
        nhan: 'Xoá phân bổ', icon: 'trash', goi: ['PL', 'PR'],
        hoi: (tatCa, ky) => {
          const da = tatCa.filter(r => r._xem !== 'Chi tiết').filter(r => daPhanBoKy(r, ky)).length
          return da && !kyKhoa(ky) ? `Xoá phân bổ ${tenKy(ky)} của ${da} thẻ? Các khoản phân bổ ${tenKy(ky)} trong Lịch phân bổ về lại Chờ phân bổ. Thẻ giữ nguyên.` : null
        },
        lam: (tatCa, ky) => {
          const rows = tatCa.filter(r => r._xem !== 'Chi tiết')
          if (kyKhoa(ky)) return `Tháng ${ky % 100}/${Math.floor(ky / 100)} thuộc kỳ đã khoá sổ, không xoá phân bổ được`
          if (tuDongPhanBoHienTai() && kyDaHet(ky)) return `Đang bật Tự động phân bổ chi phí trả trước, ${tenKy(ky)} đã hết kỳ nên không xoá phân bổ được`
          const bo = boKichHoatPhanBo(rows.map(r => String(r.soThe)), ky)
          return bo ? `Đã xoá phân bổ ${tenKy(ky)}: ${bo} thẻ` : `Tháng ${ky % 100}/${Math.floor(ky / 100)} chưa có khoản nào đã phân bổ`
        },
      }],
      dsChungTu: { cotCong: ['gt', 'kyNay', 'da', 'con'], cotSo: 'soThe', so: r => r.soThe, moTa: r => `(${r.ngay}) — ${r.ten}`, chiTiet: veChiTietThe }, cols: goi => [{ k: 'soThe', t: 'Số thẻ', cls: 'code' }, { k: 'ten', t: 'Tên' },
      // Gói Plus, Pro, tab Chi tiết: thêm Mã CCDC
      ...(goi === 'PL' || goi === 'PR' ? [{ k: 'ma', t: 'Mã CCDC' }] : []),
      { k: 'loai', t: 'Loại' }, { k: 'lyDoCt', t: 'Lý do nghiệp vụ' }, { k: 'ngay', t: 'Ngày ghi tăng' },
      // Phân bổ trong kỳ: số phân bổ đúng tháng đang lọc ở tab Đã phân bổ, thẻ nhiều dòng cộng các dòng (T296)
      { k: 'gt', t: 'Giá trị', num: true },
      { k: 'kyPb', t: 'Số tháng PB', num: true }, { k: 'kyDaPb', t: 'Số tháng đã PB', num: true }, { k: 'kyConPb', t: 'Số tháng PB còn lại', num: true }, { k: 'ngayBdPb', t: 'Ngày bắt đầu phân bổ' },
      // Gói Pro, tab Chi tiết: thêm TK chi phí trả trước, TK chi phí
      ...(goi === 'PR' ? [{ k: 'tkTt', t: 'TK chi phí trả trước' }, { k: 'tkCp', t: 'TK chi phí' }] : []),
      { k: 'kyNay', t: 'Phân bổ trong kỳ', num: true }, { k: 'da', t: 'Đã phân bổ', num: true }, { k: 'con', t: 'Còn lại', num: true }],
      // Mặc định ẩn thẻ hết phân bổ: chỉ hiện thẻ còn phân bổ ở kỳ này hoặc còn giá trị sau kỳ này
      tich: { nhan: 'Ẩn thẻ hết phân bổ', macDinh: true, loc: r => {
        // Ẩn thẻ (dòng) có giá trị còn lại bằng 0 từ đầu kỳ, tính theo lịch phân bổ, không phụ thuộc đã bấm Phân bổ hay chưa
        const ky = Number(r._ky), kt = kyTruoc(ky)
        if (r._xem === 'Chi tiết') { const d = dongChiTietDs(r as Parameters<typeof dongChiTietDs>[0], Number(r._d), kt); return Number(d.con) > 0 }
        return Number(r.gt) - daPhanBoToiKy(r as Parameters<typeof daPhanBoToiKy>[0], kt) > 0
      } },
      // Chỉ thẻ ghi tăng tới ngày cuối kỳ số liệu; đã phân bổ tính tới hết kỳ đó
      locGoi: (goi, r) => loaiTheTheoGoi(goi).includes(String(r.loai)),   // gói Free chỉ thấy thẻ Chi phí trả trước (T605)
      // Mỗi thẻ một hàng ở tab Tổng hợp, mỗi dòng của thẻ một hàng ở tab Chi tiết (T969)
      rows: (_cd, ky) => THE_MAU.flatMap(t => moRongThe(t, ky)),
      // Tab Tổng hợp (mỗi thẻ một hàng), Chi tiết (mỗi dòng của thẻ một hàng, thêm số tháng phân bổ, ngày bắt đầu) (T969)
      moRong: moRongThe,
      tabTheo: { k: '_xem', ds: ['Tổng hợp', 'Chi tiết'], anCot: { 'Tổng hợp': ['kyPb', 'kyDaPb', 'kyConPb', 'ngayBdPb', 'ma', 'tkTt', 'tkCp'] } } } },
    '8.1.2': { voucher: { prefix: 'DCCC', doiTuong: 'cn', nhan: 'Cửa hàng nhận', them: 'Thêm chứng từ CCDC', dong: 'tien', tien: [2_000_000, 40_000_000],
      dienGiai: ['Điều chuyển bàn ghế sang Thảo Điền', 'Ghi giảm nồi hỏng', 'Ghi tăng máy POS cầm tay'], noCo: [['242', '153', 'Ghi tăng CCDC đang dùng']],
      loai: [
        { k: 'tang', ten: 'Ghi tăng CCDC', icon: 'tool', prefix: 'TCP', dienGiai: ['Ghi tăng máy POS cầm tay', 'Ghi tăng bộ nồi inox 50 lít'] },
        { k: 'dc', ten: 'Điều chuyển CCDC', icon: 'swap', prefix: 'DCCC', dienGiai: ['Điều chuyển bàn ghế sang Thảo Điền'], noCo: [['242', '242', 'Điều chuyển giữa cửa hàng']] },
        { k: 'giam', ten: 'Ghi giảm CCDC', icon: 'trash', prefix: 'GGCC', dienGiai: ['Ghi giảm nồi hỏng', 'Ghi giảm ly thuỷ tinh vỡ'], noCo: [['6421', '242', 'Phân bổ nốt giá trị còn lại']] },
      ] } },
    '8.1.3': { voucher: { prefix: 'KKCC', doiTuong: 'cn', nhan: 'Cửa hàng', them: 'Thêm phiếu kiểm kê', dong: 'tien', tien: [0, 1_000_000],
      dienGiai: ['Kiểm kê CCDC cuối quý 3', 'Kiểm kê CCDC đột xuất'], noCo: [['1381', '242', 'CCDC thiếu chờ xử lý']] } },
    '8.2.1': { report: CHI_TIET_TRA_TRUOC },
    '8.2.2': { report: { kieu: 'tonghop', doiTuong: 'ccdc' } },
    '8.2.3': { report: { kieu: 'tonghop', doiTuong: 'ccdc' } },
    '8.2.4': { report: { kieu: 'tonghop', doiTuong: 'ccdc' } },
  }, NGAN),
    // Bảng chi tiết phân bổ chi phí: báo cáo của thẻ chi phí phân bổ, có ở mọi gói có màn thẻ (8.1.1)
    { slug: 'bang-phan-bo', ten: 'Bảng chi tiết phân bổ chi phí', nhom: 'Sổ sách và báo cáo', can: ['8.1.1'], kind: 'report', icon: 'calendar',
      report: { kieu: 'bangke', cols: [
        { k: 'soThe', t: 'Số thẻ', cls: 'code', w: 120 }, { k: 'loai', t: 'Loại thẻ', w: 140 }, { k: 'ma', t: 'Mã', cls: 'code', w: 90 }, { k: 'ten', t: 'Tên mục chi phí, CCDC, TSCĐ' },
        { k: 'ngayPb', t: 'Ngày bắt đầu phân bổ', w: 120 }, { k: 'gt', t: 'Số tiền', num: true }, { k: 'soKy', t: 'Số kỳ', num: true, w: 70 },
        { k: 'kyNay', t: 'Phân bổ trong kỳ', num: true }, { k: 'luyKe', t: 'Luỹ kế đã phân bổ', num: true }, { k: 'con', t: 'Còn lại', num: true },
      ], rows: (thang, _cn, _loc, _tyLe, goi) => THE_MAU.filter(t => thangCua(t.ngay) <= 202600 + thang && tinhThe(t.loai, goi)).flatMap(t => bangPhanBo(t, 202600 + thang)) } },
  ],
}
export default ccdc
