import L from 'leaflet'

/* Nave del modo relato: ilustración propia (sin derechos de terceros).
 * Decorativa: aria-hidden, sin foco, sin clic. Nunca es el único canal de
 * información (el texto y el pin de cada escena dicen dónde está el lector). */
export function shipIcon(color: string): L.DivIcon {
  const svg = `
    <svg viewBox="0 0 64 46" width="46" height="33" aria-hidden="true" focusable="false">
      <path d="M2 40 Q10 44 18 40 T34 40 T50 40 T62 40" fill="none" stroke="#7A8F98" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>
      <path d="M6 27 Q3 21 7 18 L10 23 Q32 32 54 23 L58 17 Q62 21 59 27 Q51 37 32 37 Q14 37 6 27 Z"
            fill="${color}" stroke="#3C3C3C" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M58 17 Q62 13 60 9" fill="none" stroke="#3C3C3C" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="32" y1="5" x2="32" y2="29" stroke="#3C3C3C" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M19 8 Q32 11 45 8 L45 22 Q32 25 19 22 Z" fill="#F5F0E8" stroke="#3C3C3C" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M19 15 Q32 18 45 15" fill="none" stroke="${color}" stroke-width="1.6" opacity=".8"/>
      <g stroke="#3C3C3C" stroke-width="1.2" stroke-linecap="round">
        <line x1="18" y1="31" x2="13" y2="40"/><line x1="26" y1="33" x2="22" y2="42"/>
        <line x1="38" y1="33" x2="42" y2="42"/><line x1="46" y1="31" x2="51" y2="40"/>
      </g>
    </svg>`
  return L.divIcon({
    className: 'ship-icon',
    html: `<div class="ship-flip"><div class="ship-bob">${svg}</div></div>`,
    iconSize: [46, 33],
    iconAnchor: [23, 22],
  })
}
