import type { FC } from 'react'
import { useSession } from '../../app/session'
import { heThongTk } from '../../modules/danh-muc/he-thong-tk'
import { COT_CHI_TIET, dsChiTiet } from '../../modules/tien/dinh-khoan-pro'
import type { Dong } from '../generic/gen'

/** TK Nợ, TK Có của một dòng phiếu thu, chi, chuyển quỹ gói Pro ở màn xem: mỗi tài khoản một hàng, chi tiết đi kèm ngay dưới (T1177) */
export const MTkDong: FC<{ d: Partial<Dong> }> = ({ d }) => {
  const { s } = useSession()
  return (
    <div className="m-xp-the-ht m-t1177-tk">
      {([['tkNo', 'Nợ'], ['tkCo', 'Có']] as const).map(([k, nhan]) => d[k] && (
        <div key={k} className="m-t1177-o">
          <div className="m-xp-ht-dong">
            <span className={k === 'tkNo' ? 'm-t600-chip-no' : 'm-t600-chip-co'}>{nhan}</span>
            <b>{d[k]}</b>
            <span className="ten">{heThongTk(s.cheDo).find(t => t.so === d[k])?.ten}</span>
          </div>
          {COT_CHI_TIET.filter(([o, , , tk]) => tk === k && d[o]).map(([o, ten, loai]) => (
            <div key={o} className="m-t1177-ct">
              <small>{ten.replace(/ (Nợ|Có)$/, '')}</small>
              <span>{dsChiTiet(loai).find(x => x.v === d[o])?.t ?? d[o]}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
