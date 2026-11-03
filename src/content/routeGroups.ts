/* Agrupación de rutas por journey.name → grupo visual + filtro por obra.
 * Cada grupo tiene un color propio y pertenece a un corpus (iliada/odisea),
 * usado para: (a) sub-toggles en el panel de capas, (b) ocultar automático
 * según la pestaña de obra activa (control de obra en la barra superior). */
export interface RouteGroup {
  id: string          // clave estable: usado en toggles y i18n (`route_group_${id}`)
  corpus: string       // 'iliada' | 'odisea' — clave de config.CORPORA
  color: string
}

/* journey.name (tal como aparece en los JSON) → grupo. */
export const ROUTE_GROUP_BY_JOURNEY: Record<string, RouteGroup> = {
  'Movilización hacia Troya':      { id: 'movilizacion', corpus: 'iliada', color: '#8B4A26' },
  'El regreso de Troya':           { id: 'odiseo',        corpus: 'odisea', color: '#1B4B5A' },
  'Los cuentos cretenses (mentira)': { id: 'odiseo',      corpus: 'odisea', color: '#1B4B5A' },
  'La Telemaquia':                 { id: 'telemaco',      corpus: 'odisea', color: '#B8860B' },
}

/* Orden y metadatos para el panel de capas (sub-toggles bajo "Rutas"). */
export const ROUTE_GROUPS: { id: string; corpus: string; color: string }[] = [
  { id: 'movilizacion', corpus: 'iliada', color: '#8B4A26' },
  { id: 'odiseo',        corpus: 'odisea', color: '#1B4B5A' },
  { id: 'telemaco',      corpus: 'odisea', color: '#B8860B' },
]

export function routeGroupFor(journeyName: string | undefined): RouteGroup | undefined {
  if (!journeyName) return undefined
  return ROUTE_GROUP_BY_JOURNEY[journeyName]
}
