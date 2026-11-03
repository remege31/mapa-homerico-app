/* Períodos: re-exporta la definición de config y ofrece helpers de consulta.
 * El motor importa PERIODS desde aquí. Los nombres/rangos vienen de i18n. */
import { PERIODS as PERIOD_DEFS, DEFAULT_PERIOD } from '../config'

export const PERIODS = PERIOD_DEFS
export { DEFAULT_PERIOD }

export const KNOWN_PERIOD_IDS = new Set(PERIOD_DEFS.map(p => p.id))

/** ¿A qué corpus/grupo pertenece un período? '' si ninguno. */
export function periodGroup(id: string): string {
  return PERIOD_DEFS.find(p => p.id === id)?.group ?? ''
}

/**
 * Normaliza el campo `period` de un personaje a un id de período.
 * Por defecto solo reconoce ids ya válidos; devuelve null en otro caso.
 * Si tus datos usan fechas en texto libre (p. ej. "c. 750 a.C."), implementa
 * aquí el parseo → id de período para que las rutas se filtren por época.
 */
export function periodToEra(period: string): string | null {
  if (!period) return null
  if (KNOWN_PERIOD_IDS.has(period)) return period === DEFAULT_PERIOD ? null : period
  // TODO (contenido): parsear fechas libres a un id de config.PERIODS.
  return null
}
