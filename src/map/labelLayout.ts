/* Colocación de etiquetas del mapa: cada nombre va debajo de su pin; si ahí pisa
 * otro pin u otro nombre, prueba encima, a la derecha y a la izquierda; y si no cabe, no se muestra (el
 * nombre sigue en el globo al pasar el ratón, en la ficha y en el buscador). */
export type LabelPos = 'below' | 'above' | 'right' | 'left'
interface Box { l: number; t: number; r: number; b: number }
export interface PinBox { id: string; x: number; y: number; r: number }

const overlaps = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

let ctx: CanvasRenderingContext2D | null = null
export function textWidth(text: string, font: string, spacing = 0): number {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return text.length * 7
  ctx.font = font
  return ctx.measureText(text).width + spacing * text.length
}

/** Posición CSS de la etiqueta respecto al centro del pin. */
export function labelStyle(pos: LabelPos, gapY: number, gapX: number): string {
  if (pos === 'below') return `top:calc(50% + ${gapY}px);`
  if (pos === 'above') return `bottom:calc(50% + ${gapY}px);`
  return `top:50%;${pos === 'right' ? 'left' : 'right'}:calc(50% + ${gapX}px);${pos === 'left' ? 'left:auto;' : ''}transform:translateY(-50%);`
}

export class LabelLayout {
  private labels: Box[] = []
  private pins: PinBox[]
  constructor(pins: PinBox[]) { this.pins = pins }

  private hits(box: Box, own: string): number {
    return this.pins.filter(p => p.id !== own && overlaps({ l: p.x - p.r, t: p.y - p.r, r: p.x + p.r, b: p.y + p.r }, box)).length
  }

  private free(box: Box, own: string): boolean {
    return !this.labels.some(l => overlaps(l, box))
      && this.hits(box, own) === 0
  }

  /** `gapY`/`gapX`: distancia del centro del pin al borde del texto. Con `force` siempre hay etiqueta. */
  place(pin: PinBox, width: number, height: number, gapY: number, gapX: number, force: boolean): LabelPos | null {
    const row = { l: pin.x - width / 2 - 1, r: pin.x + width / 2 + 1 }
    const col = { t: pin.y - height / 2, b: pin.y + height / 2 }
    const boxes: Record<LabelPos, Box> = {
      below: { ...row, t: pin.y + gapY, b: pin.y + gapY + height },
      above: { ...row, t: pin.y - gapY - height, b: pin.y - gapY },
      right: { ...col, l: pin.x + gapX, r: pin.x + gapX + width },
      left: { ...col, l: pin.x - gapX - width, r: pin.x - gapX },
    }
    const all = Object.keys(boxes) as LabelPos[]
    /* las etiquetas obligatorias que no caben van donde menos pines tapan */
    const pos = all.find(k => this.free(boxes[k], pin.id))
      ?? (force ? all.reduce((a, b) => (this.hits(boxes[b], pin.id) < this.hits(boxes[a], pin.id) ? b : a)) : null)
    if (pos) this.labels.push(boxes[pos])
    return pos
  }

  /** Rótulo sin pin (mares): prueba el centro y luego posiciones cercanas. */
  placeArea(x: number, y: number, width: number, height: number, offsets: [number, number][], force: boolean): [number, number] | null {
    for (const [dx, dy] of offsets) {
      const box = { l: x + dx - width / 2 - 4, r: x + dx + width / 2 + 4, t: y + dy - height / 2, b: y + dy + height / 2 }
      if (this.free(box, '')) { this.labels.push(box); return [dx, dy] }
    }
    return force ? [0, 0] : null
  }
}
