import { useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { ScreenProps } from '../types'
import { useSession } from '../../app/session'
import { useTaiSan } from './kho-ts'
import { TheTaiSan } from './TheTaiSan'

export function DanhSachTaiSan({ sc: _sc, mod: _mod }: ScreenProps) {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { toast } = useSession()
  const { taiSan } = useTaiSan()

  const hopRaw = sp.get('hop')
  const hop = hopRaw === 'dg' || hopRaw === 'dc' || hopRaw === 'ngung' || hopRaw === 'tl' ? hopRaw : undefined
  const laMoi = id === 'moi'
  const coThe = Boolean(id && !laMoi && taiSan.some(t => t.ma === id))
  const maLa = Boolean(id && !laMoi && !coThe)

  useEffect(() => {
    if (!maLa || !id) return
    toast(`Không tìm thấy tài sản ${id}.`)
    nav('/app/tscd/7-1-1', { replace: true })
  }, [maLa, id, toast, nav])

  if (laMoi) return <TheTaiSan hop={hop} onDong={() => nav('/app/tscd/7-1-1')} />
  if (coThe && id) return <TheTaiSan ma={id} hop={hop} onDong={() => nav('/app/tscd/7-1-1')} />
  return null
}
