import type { ChiTieu, CotBaoCao, KhoaLoc } from '../../tong-hop/cong-thuc/kieu'
import { COT_LOC, nhanBangNhom, nhanFieldNhom } from '../../tong-hop/cong-thuc/cot-loc'
import { Select } from '../../../ui/Dropdown'

export interface OKhaiCotProps {
  dong: ChiTieu
  cot: CotBaoCao
  dangChon: boolean
  onChon: () => void
}

const DS_FIELD_NHOM = [
  { v: '', t: 'Không nhóm', gon: '' },
  ...COT_LOC.map(c => ({ v: c.k, t: nhanFieldNhom(c) })),
]

const DS_BANG_NHOM = [
  { v: '', t: 'Không nhóm', gon: '' },
  ...COT_LOC.map(c => ({ v: c.k, t: nhanBangNhom(c) })),
]

/** Ô khai báo theo từng cột C trên bảng Chỉ tiêu (T1114). */
export function OKhaiCot({ dong, cot, dangChon, onChon }: OKhaiCotProps) {
  if (dong.kieu === 'tieuDe') {
    return <td className="ts1114-td-o" />
  }
  if (cot.kieu === 'phepTinh') {
    return (
      <td className="ts1114-td-o">
        <span className="ts1114-nhe">theo CT cột</span>
      </td>
    )
  }
  if (dong.kieu === 'tong') {
    return (
      <td className="ts1114-td-o">
        <span className="ts1114-nhe">theo CT dòng</span>
      </td>
    )
  }

  const maDong = dong.ma || dong.ten
  if (dong.kieu === 'nhapTay') {
    const theoCot = dong.nhapTay?.[cot.ma]
    const daKhai = Boolean(theoCot && Object.keys(theoCot).length > 0)
    return (
      <td className="ts1114-td-o">
        <button
          type="button"
          className={`ts1114-kb${daKhai ? ' co' : ''}${dangChon ? ' chon' : ''}`}
          aria-pressed={dangChon}
          aria-label={`Nhập số dòng ${maDong} cột ${cot.ma}`}
          onClick={e => {
            e.stopPropagation()
            onChon()
          }}
        >
          Nhập số
        </button>
      </td>
    )
  }

  const daKhai = (dong.thanhPhan ?? []).some(tp => tp.cot === cot.ma)
  return (
    <td className="ts1114-td-o">
      <button
        type="button"
        className={`ts1114-kb${daKhai ? ' co' : ''}${dangChon ? ' chon' : ''}`}
        aria-pressed={dangChon}
        aria-label={`Khai báo dòng ${maDong} cột ${cot.ma}`}
        onClick={e => {
          e.stopPropagation()
          onChon()
        }}
      >
        Khai báo
      </button>
    </td>
  )
}

export interface ONhomProps {
  khoa: boolean
  dong: ChiTieu
  onDoi: (nhom: KhoaLoc | undefined) => void
}

/** Hai ô Field nhóm và Bảng nhóm dùng chung ChiTieu.nhom (T1114). */
export function ONhom({ dong, khoa, onDoi }: ONhomProps) {
  if (dong.kieu !== 'chiTiet') {
    return (
      <>
        <td />
        <td />
      </>
    )
  }

  const val = dong.nhom ?? ''
  const doi = (e: { target: { value: string } }) => {
    onDoi(e.target.value ? (e.target.value as KhoaLoc) : undefined)
  }
  const maDong = dong.ma || dong.ten

  return (
    <>
      <td className="ts1114-td-nhom" onClick={e => e.stopPropagation()}>
        <Select
          className="ts1114-nhom"
          popClass="ts1114-pop-nhom"
          aria-label={`Field nhóm dòng ${maDong}`}
          disabled={khoa}
          value={val}
          ds={DS_FIELD_NHOM}
          onChange={doi}
        />
      </td>
      <td className="ts1114-td-nhom" onClick={e => e.stopPropagation()}>
        <Select
          className="ts1114-nhom"
          popClass="ts1114-pop-nhom"
          aria-label={`Bảng nhóm dòng ${maDong}`}
          disabled={khoa}
          value={val}
          ds={DS_BANG_NHOM}
          onChange={doi}
        />
      </td>
    </>
  )
}
