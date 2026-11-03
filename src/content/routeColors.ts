/* Color de la polilínea por personaje. Sin entrada → DEFAULT_ROUTE_COLOR.
 * PLANTILLA: rellena con los personajes de tu proyecto. */
import { DEFAULT_ROUTE_COLOR } from '../config'

export const ROUTE_COLORS: Record<string, string> = {
  // EJEMPLO → 'Odiseo': '#8B1A1A', 'Telémaco': '#2A6B7A',
}

export function routeColor(name: string): string {
  return ROUTE_COLORS[name] ?? DEFAULT_ROUTE_COLOR
}
export { DEFAULT_ROUTE_COLOR }
