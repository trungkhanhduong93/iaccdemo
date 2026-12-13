import { useMemo } from 'react'
import type { CheDo, KyTinh, Loi, MauBaoCao } from '../../tong-hop/cong-thuc/kieu'
import { kiemMau } from '../../tong-hop/cong-thuc/kiem'
import { Icon } from '../../../ui/Icon'

export interface HopKiemTraProps {
  mau: MauBaoCao
  ky: KyTinh
  cheDo: CheDo
  tuLuu?: boolean
  onVanLuu?: () => void
  onNhayDong: (dongId: string) => void
  onDong: () => void
}

/** Hộp kiểm tra lỗi công thức báo cáo (màn c): chia Lỗi phải sửa và Nên xem lại. */
export function HopKiemTra({ mau, ky, cheDo, tuLuu: _tuLuu, onVanLuu, onNhayDong, onDong }: HopKiemTraProps) {
  const dsLoi = useMemo(() => kiemMau(mau, ky, cheDo), [mau, ky, cheDo])
  const loiNang = dsLoi.filter(l => l.muc === 'nang')
  const canhBao = dsLoi.filter(l => l.muc === 'nhe')
  const dongTheoId = useMemo(() => new Map(mau.dong.map(d => [d.id, d])), [mau.dong])

  const tieuDe = loiNang.length > 0
    ? `Còn ${loiNang.length} lỗi, sửa xong mới lưu được`
    : canhBao.length > 0
      ? `Còn ${canhBao.length} điểm nên xem lại`
      : 'Kiểm tra công thức báo cáo'

  const renderMuc = (muc: Loi, idx: number) => {
    const dong = muc.dongId ? dongTheoId.get(muc.dongId) : undefined
    const maDong = dong?.ma || muc.dongId
    return (
      <div key={`${muc.muc}-${idx}`} className={`ct-loi-item ${muc.muc}`}>
        <span>{muc.thongBao}</span>
        {muc.dongId && (
          <button
            type="button"
            className="btn sm"
            onClick={() => onNhayDong(muc.dongId!)}
          >
            {maDong ? `Sửa dòng ${maDong}` : 'Sửa dòng'}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="overlay ct-modal-bg" role="dialog" aria-modal="true" aria-label={tieuDe}>
      <div className="ct-modal">
        <div className="pn-dau ct-modal-h">
          <h3>{tieuDe}</h3>
          <button type="button" className="btn sm" onClick={onDong}>Đóng</button>
        </div>

        <div className="pn-than ct-modal-b">
          {dsLoi.length === 0 && (
            <div className="note ok">
              <Icon n="check" kieu="net" className="ic sm" />
              <div>Công thức hợp lệ cho kỳ chạy thử hiện tại.</div>
            </div>
          )}

          {loiNang.length > 0 && (
            <div className="ct-loi-nhom">
              <h4>Lỗi phải sửa</h4>
              <div className="ct-loi-ds">
                {loiNang.map(renderMuc)}
              </div>
            </div>
          )}

          {canhBao.length > 0 && (
            <div className="ct-loi-nhom">
              <h4>Nên xem lại</h4>
              <div className="ct-loi-ds">
                {canhBao.map(renderMuc)}
              </div>
            </div>
          )}
        </div>

        <div className="pn-chan ct-modal-f">
          {dsLoi.length === 0 ? (
            <button type="button" className="btn pri sm" onClick={onDong}>Đóng</button>
          ) : (
            <>
              <button type="button" className="btn sm" onClick={onDong}>Quay lại sửa</button>
              <button
                type="button"
                className="btn pri sm"
                disabled={loiNang.length > 0}
                title={loiNang.length > 0 ? `Sửa hết ${loiNang.length} chỗ phải sửa rồi mới lưu được` : undefined}
                onClick={() => {
                  onVanLuu?.()
                  onDong()
                }}
              >
                Vẫn lưu
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
