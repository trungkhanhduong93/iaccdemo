// Chiều cao còn lại từ khung bảng tới đáy vùng nội dung, để bảng cuộn bên trong và phần đầu đứng yên (T1025)
import { useEffect, useRef, useState } from 'react'

export function useCaoDenDay(lech = 16) {
  const khung = useRef<HTMLDivElement>(null)
  const [cao, setCao] = useState(400)
  useEffect(() => {
    const f = () => {
      const el = khung.current, main = el?.closest('.main') as HTMLElement | null
      if (!el || !main) return
      const zoom = main.getBoundingClientRect().height / main.clientHeight || 1   // app có zoom, toạ độ đo được khác px của CSS
      setCao((main.getBoundingClientRect().bottom - el.getBoundingClientRect().top) / zoom - lech)
    }
    f(); window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  })
  return { khung, cao: Math.max(240, cao) }
}
