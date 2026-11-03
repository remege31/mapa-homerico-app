import { useState, useEffect } from 'react'

/* Móvil = ancho < 769 px (mismo corte que el CSS). Reacciona al girar el móvil
 * o redimensionar la ventana. */
const QUERY = '(max-width: 768px)'

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = () => setMobile(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile
}
