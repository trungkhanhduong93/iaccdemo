// F01-DNN bảng cân đối tài khoản theo TT133 (T1099).
import type { CotBaoCao, MauBaoCao } from './kieu'
import { td } from './mau-goc-chung'

const COT_F01: CotBaoCao[] = [
  { id: 'C01', ma: 'C01', ten: 'Số dư đầu kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C02', ma: 'C02', ten: 'Số dư đầu kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C03', ma: 'C03', ten: 'Phát sinh trong kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C04', ma: 'C04', ten: 'Phát sinh trong kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C05', ma: 'C05', ten: 'Số dư cuối kỳ Nợ', kieu: 'dong', dinhDang: 'so', hien: true },
  { id: 'C06', ma: 'C06', ten: 'Số dư cuối kỳ Có', kieu: 'dong', dinhDang: 'so', hien: true },
]

export function taoF01TT133(): MauBaoCao {
  return {
    ma: 'TT133:F01',
    ten: 'Bảng cân đối tài khoản',
    kyHieu: 'F01-DNN',
    loai: 'bctc',
    phienBanGoc: 1,
    cot: COT_F01,
    dong: [td('TK', 'Tài khoản')],
  }
}
