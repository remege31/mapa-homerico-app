import type L from 'leaflet'

/* Zona pulsable de los pines: un círculo centrado en el pin, nunca la etiqueta.
 * Mide 24 px con ratón (mínimo WCAG 2.5.8) y 44 px con el dedo; se encoge cuando
 * hay otro pin cerca, para que las zonas de dos vecinos no se pisen. */
export interface PinPoint { id: string; x: number; y: number }

const MIN_HIT = 24
const TOUCH_HIT = 44

export function hitTarget(): number {
  return window.matchMedia('(pointer: coarse)').matches ? TOUCH_HIT : MIN_HIT
}

/** Diámetro pulsable de un pin según la distancia a su vecino más próximo. */
export function hitSize(point: PinPoint, others: PinPoint[], target: number): number {
  let nearest = Infinity
  for (const o of others) {
    if (o.id === point.id) continue
    nearest = Math.min(nearest, Math.hypot(o.x - point.x, o.y - point.y))
  }
  return Math.max(12, Math.min(target, Math.floor(nearest)))
}

/** Pin más cercano al punto pulsado. Con pines casi superpuestos el de encima
 *  recibe el clic aunque se haya apuntado al otro: gana el centro más próximo.
 *  Con teclado no hay punto, así que responde el propio pin. */
export function nearestPin(map: L.Map, ev: MouseEvent, own: string, pins: { id: string; lat: number; lng: number }[]): string {
  if (!ev.clientX && !ev.clientY) return own
  const p = map.mouseEventToContainerPoint(ev)
  let best = own
  let bestDist = Infinity
  for (const pin of pins) {
    const c = map.latLngToContainerPoint([pin.lat, pin.lng])
    const dist = Math.hypot(c.x - p.x, c.y - p.y)
    if (dist < bestDist - 0.5 || (pin.id === own && dist <= bestDist + 0.5)) { best = pin.id; bestDist = dist }
  }
  return best
}

/** Los pines que quedan fuera de la vista salen del recorrido con Tab. */
export function syncTabbable(map: L.Map): void {
  const box = map.getContainer().getBoundingClientRect()
  map.getPane('markerPane')?.querySelectorAll<HTMLElement>('[role="button"]').forEach(el => {
    const r = el.getBoundingClientRect()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    el.tabIndex = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom ? 0 : -1
  })
}
