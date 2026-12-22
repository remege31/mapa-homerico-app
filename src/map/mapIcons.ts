/* ============================================================================
 * mapIcons.ts — SISTEMA DE PINES DE DOBLE CANAL (forma + color) para WCAG.
 * ----------------------------------------------------------------------------
 * Cada pin codifica su categoría con DOS canales redundantes — forma Y color —
 * nunca color solo. Esto cumple WCAG 1.4.1 (el color no es el único medio para
 * transmitir información). Las categorías y su apariencia salen de
 * config.PIN_TYPES; este archivo solo dibuja.
 * ==========================================================================*/
import L from 'leaflet'
import type { Place } from '../types/place'
import type { PinShape, StatusDef } from '../config'
import { PIN_TYPES, DEFAULT_PIN_TYPE, FEATURED, STATUS_BY_ID } from '../config'
import { t, currentLang } from '../i18n'
import { textoLegible, FONDOS_MAPA } from '../utils/contraste'
import { labelStyle, type LabelPos } from './labelLayout'

const STROKE = '#fff'
const LABEL_SIZE = 12

/* ── Canal ESTATUS: relleno del pin (brandbook §3b) ─────────────────────────
 * solid  (histórico)       → relleno pleno, contorno firme.
 * dashed (semi-legendario) → relleno pleno, borde discontinuo.
 * fog    (mítico)          → relleno translúcido, contorno punteado + halo.
 * Las formas con clip-path (rombo/hexágono) no admiten borde discontinuo por
 * CSS, así que el cuerpo con estatus se dibuja en SVG con stroke-dasharray. */

/** Cuerpo de la forma como path/polígono SVG dentro de una caja w×h. */
function shapeSvgBody(shape: PinShape, w: number, h: number, i: number): string {
  const x0 = i, y0 = i, x1 = w - i, y1 = h - i, cx = w / 2, cy = h / 2
  const f = (n: number) => n.toFixed(1)
  switch (shape) {
    case 'square':
    case 'rect-v':
      return `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w - 2 * i)}" height="${f(h - 2 * i)}" rx="2"/>`
    case 'triangle':
      return `<polygon points="${f(cx)},${f(y0)} ${f(x1)},${f(y1)} ${f(x0)},${f(y1)}"/>`
    case 'triangle-down':
      return `<polygon points="${f(x0)},${f(y0)} ${f(x1)},${f(y0)} ${f(cx)},${f(y1)}"/>`
    case 'diamond':
      return `<polygon points="${f(cx)},${f(y0)} ${f(x1)},${f(cy)} ${f(cx)},${f(y1)} ${f(x0)},${f(cy)}"/>`
    case 'hexagon': {
      const dy = (h - 2 * i) * 0.27
      return `<polygon points="${f(cx)},${f(y0)} ${f(x1)},${f(y0 + dy)} ${f(x1)},${f(y1 - dy)} ${f(cx)},${f(y1)} ${f(x0)},${f(y1 - dy)} ${f(x0)},${f(y0 + dy)}"/>`
    }
    case 'drop':
      return `<path d="M ${f(cx)} ${f(y1)} C ${f(x0)} ${f(cy)} ${f(x0)} ${f(y0)} ${f(cx)} ${f(y0)} C ${f(x1)} ${f(y0)} ${f(x1)} ${f(cy)} ${f(cx)} ${f(y1)} Z"/>`
    case 'arc': {
      const rr = (w - 2 * i) / 2
      return `<path d="M ${f(x0)} ${f(y1)} L ${f(x0)} ${f(cy)} A ${f(rr)} ${f(rr)} 0 0 1 ${f(x1)} ${f(cy)} L ${f(x1)} ${f(y1)} Z"/>`
    }
    case 'circle':
    default:
      return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(Math.min(w, h) / 2 - i)}"/>`
  }
}

/** Cuerpo del pin (SVG) con el relleno del estatus + halo de niebla si aplica. */
function statusShapeHtml(
  shape: PinShape, sw: number, sh: number, fill: string, st: StatusDef, selected: boolean
): string {
  const stroke = Math.max(1.5, Math.min(4, sw * 0.14))
  const strokeW = selected ? stroke + 0.6 : stroke
  let dash = '', linecap = '', fillOpacity = ''
  if (st.fill === 'dashed') {
    dash = `stroke-dasharray="${(stroke * 2.4).toFixed(1)} ${(stroke * 1.6).toFixed(1)}"`
  } else if (st.fill === 'fog') {
    dash = ''
    linecap = 'stroke-linecap="round"'
    fillOpacity = 'fill-opacity="0.55"'
  }
  const body = shapeSvgBody(shape, sw, sh, strokeW)
  const glow = selected
    ? `transform:scale(1.2);filter:drop-shadow(0 0 3px ${st.colorSelected}) drop-shadow(0 2px 5px rgba(0,0,0,.4));`
    : 'filter:drop-shadow(0 1px 2px rgba(0,0,0,.3));'
  const haloSize = Math.round(Math.max(sw, sh) * 1.45)
  const ringSize = Math.round(Math.max(sw, sh) * 1.7) + 8
  const ring = selected
    ? `<div class="pin-sel-ring" style="position:absolute;top:50%;left:50%;
        transform:translate(-50%,-50%);width:${ringSize}px;height:${ringSize}px;
        border-radius:50%;background:rgba(245,240,232,.55);
        box-shadow:0 0 0 2.5px ${st.colorSelected},0 0 0 5px #fff,0 0 12px 6px rgba(0,0,0,.28);
        pointer-events:none;z-index:0;"></div>`
    : ''
  const halo = st.fill === 'fog'
    ? `<div class="fog-halo" style="position:absolute;top:50%;left:50%;
        transform:translate(-50%,-50%);width:${haloSize}px;height:${haloSize}px;
        border-radius:50%;background:${st.color};filter:blur(3px);opacity:.28;
        pointer-events:none;z-index:0;animation:fog-breathe 4.2s ease-in-out infinite;"></div>`
    : ''
  return `<div style="flex:none;position:relative;width:${sw}px;height:${sh}px;z-index:1;
      display:flex;align-items:center;justify-content:center;">
      ${ring}${halo}
      <svg width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}"
        style="position:relative;z-index:1;overflow:visible;${glow}">
        <g fill="${fill}" ${fillOpacity} stroke="${st.colorSelected}"
          stroke-width="${strokeW.toFixed(1)}" ${dash} ${linecap}>${body}</g>
      </svg>
    </div>`
}

/** clip-path CSS por forma (círculo usa border-radius aparte). */
function shapeCss(shape: string): string {
  switch (shape) {
    case 'square':        return 'border-radius:2px;'
    case 'triangle':      return 'clip-path:polygon(50% 0%, 0% 100%, 100% 100%);'
    case 'triangle-down': return 'clip-path:polygon(0% 0%, 100% 0%, 50% 100%);'
    case 'diamond':       return 'clip-path:polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);'
    case 'hexagon':       return 'clip-path:polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%);'
    case 'rect-v':        return 'border-radius:2px;'
    case 'drop':          return 'border-radius:50% 50% 50% 0;transform:rotate(45deg);'
    case 'arc':           return 'border-radius:50% 50% 0 0;'
    case 'circle':
    default:              return 'border-radius:50%;'
  }
}

/* Familia de --font: el lienzo que mide las etiquetas no entiende variables CSS. */
export const LABEL_FONT = 'Spectral, Georgia, serif'
export const SEA_SPACING = 0.14

/* Medidas que comparten el dibujo y la colocación de etiquetas */
export function seaMetrics(place: Place, zoom: number) {
  const fontSize = Math.round(12 * Math.max(1, Math.min(1.5, (zoom - 3) / 3)))
  return { fontSize, label: place.labelPrefix ? `${place.labelPrefix} ${place.name}` : place.name }
}

export function pinMetrics(place: Place, zoom: number, selected: boolean) {
  const zoomScale = Math.max(0.6, Math.min(1.6, (zoom - 3) / 4))
  const pin = PIN_TYPES[place.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]
  const d = Math.max(Math.round(pin.radius * zoomScale), 2) * 2
  // La estela (lugar_sagrado) es un rectángulo vertical: más alto que ancho.
  const isRectV = pin.shape === 'rect-v'
  const sw = isRectV ? Math.max(Math.round(d * 0.66), 6) : d
  const sh = isRectV ? Math.round(d * 1.4) : d
  const labelSize = Math.min(16, Math.max(12, Math.round(LABEL_SIZE * zoomScale)))
  const base = FEATURED.id !== null && place.id === FEATURED.id ? `${place.name} ${FEATURED.star}` : place.name
  const label = place.labelPrefix ? `${place.labelPrefix} ${base}` : base
  return { d, sw, sh, labelSize, label, gap: Math.round(sh / 2) + (selected ? 11 : 2), gapX: Math.round(sw / 2) + (selected ? 13 : 4) }
}

export function makeIcon(
  place: Place,
  selected: boolean,
  zoom: number,
  showPulse: boolean,
  showTooltip: boolean,
  dimmed: boolean,
  labelPos: LabelPos | null = 'below',
  hit = 24,
  seaOffset: [number, number] = [0, 0],
  extraGap = 0
): L.DivIcon {
  const pin = PIN_TYPES[place.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]

  /* ── Rótulo cartográfico (shape 'label', p. ej. mares): SOLO texto, sin pin.
   * Estilo de mapa antiguo: itálica, versalitas espaciadas, azul-mar apagado,
   * con halo del papel para separarlo del fondo. Sigue siendo clicable. */
  if (pin.shape === 'label') {
    const { fontSize: fs, label: nameL } = seaMetrics(place, zoom)
    const stL = place.status ? STATUS_BY_ID[place.status] : undefined
    const colBase = stL ? stL.color : pin.color
    const colSel = stL ? stL.colorSelected : pin.colorSelected
    const col = textoLegible(selected ? colSel : colBase, FONDOS_MAPA)
    return L.divIcon({
      className: 'pin-icon',
      iconSize: [240, 40],
      iconAnchor: [120 - seaOffset[0], 20 - seaOffset[1]],
      html: `
        <div class="sea-label${dimmed ? ' is-dimmed' : ''}">
          <span class="sea-hit"
            ${dimmed ? 'aria-hidden="true"' : `tabindex="0" role="button" aria-label="${t(currentLang, 'explore_v')} ${place.name}"`}
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}"
            style="font-weight:${selected ? 600 : 500};font-size:${fs}px;letter-spacing:${SEA_SPACING}em;color:${col};">
            ${nameL}</span>
        </div>`,
    })
  }

  const { d, sw, sh, labelSize, label, gap, gapX } = pinMetrics(place, zoom, selected)
  const isRectV = pin.shape === 'rect-v'
  const hasBorder = pin.shape === 'circle' || pin.shape === 'square' || pin.shape === 'drop' || pin.shape === 'arc' || isRectV

  /* Doble canal: la FORMA viene del pinType; el COLOR, del estatus editorial
   * (config.STATUS). Sin estatus declarado, se conserva el color del pinType. */
  const st = place.status ? STATUS_BY_ID[place.status] : undefined
  const baseColor = st ? st.color : pin.color
  const baseSelected = st ? st.colorSelected : pin.colorSelected
  const fill = selected ? baseSelected : baseColor
  const labelColor = textoLegible(fill, FONDOS_MAPA)
  const shadow = selected
    ? `box-shadow:0 0 0 3px ${baseSelected},0 2px 6px rgba(0,0,0,.35);`
    : 'box-shadow:0 1px 4px rgba(0,0,0,.25);'

  const pulseHtml = showPulse ? `
    <div class="pin-pulse" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
      width:${d + 16}px;height:${d + 16}px;border-radius:50%;
      border:2px solid ${baseSelected};
      pointer-events:none;"></div>` : ''

  const tooltipHtml = showTooltip ? `
    <div style="position:absolute;bottom:calc(50% + ${Math.round(sh / 2) + 12}px);left:50%;transform:translateX(-50%);
      background:#1F1E1C;color:#F5F0E8;font-size:12px;font-family:var(--font);
      padding:4px 8px;border-radius:6px;white-space:nowrap;pointer-events:none;
      box-shadow:0 2px 6px rgba(0,0,0,0.3);">${t(currentLang, 'tap_explore')}
      <div style="position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);
        width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;
        border-top:5px solid #1F1E1C;"></div></div>` : ''

  return L.divIcon({
    className: 'pin-icon',
    iconSize: [hit, hit],
    iconAnchor: [hit / 2, hit / 2],
    html: `
      <div
        class="pin-hit${dimmed ? ' is-dimmed' : ''}"
        ${dimmed ? 'aria-hidden="true"' : `tabindex="0" role="button" aria-label="${t(currentLang, 'explore_v')} ${place.name}"`}
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}">
        ${tooltipHtml}
        ${pulseHtml}
        ${st
          ? statusShapeHtml(pin.shape, sw, sh, fill, st, selected)
          : `<div style="flex:none;width:${sw}px;height:${sh}px;${shapeCss(pin.shape)}
          background:${fill};${hasBorder ? `border:2px solid ${STROKE};` : ''}
          ${shadow}transition:all .2s;position:relative;z-index:1;"></div>`}
        ${dimmed || !labelPos ? '' : `<span class="pin-label" aria-hidden="true" style="${labelStyle(labelPos, gap + extraGap, gapX + extraGap)}font-size:${labelSize}px;color:${labelColor};font-family:var(--font);">${label}</span>`}
      </div>`,
  })
}
