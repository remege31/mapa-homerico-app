/* Color de texto legible a partir de un color de pin o de ruta: conserva el tono
 * y lo oscurece hasta 4,5:1 (WCAG AA) sobre todos los fondos indicados. */
function luminancia([r, g, b]: number[]): number {
  const f = (c: number) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const contraste = (a: number[], b: number[]) => {
  const la = luminancia(a), lb = luminancia(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export function textoLegible(hex: string, fondos: string[]): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex
  let c = rgb(hex)
  const bg = fondos.map(rgb)
  for (let i = 0; i < 40 && bg.some(f => contraste(c, f) < 4.5); i++) c = c.map(v => Math.floor(v * 0.95))
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('')
}

/* fondos reales: tierra y mar del mapa; superficies de la ficha */
export const FONDOS_MAPA = ['#ECE1C6', '#A9C3CC']
export const FONDOS_FICHA = ['#FBFBF9', '#EFEDE7']
