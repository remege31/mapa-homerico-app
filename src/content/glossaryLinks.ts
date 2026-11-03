/* Qué fichas enlazan a qué glosario del menú «Glosarios».
 * - Mares (pinType 'mar'): «El mar en Homero».
 * - Lugares donde un viento con nombre propio es parte del relato: «Los vientos en Homero». */
export type GlossaryId = 'sea' | 'wind'

const WIND_PLACES = new Set(['eolia', 'citera', 'aulide'])

export function glossaryFor(place: { id: string; pinType?: string }): GlossaryId | null {
  if (place.pinType === 'mar') return 'sea'
  if (WIND_PLACES.has(place.id)) return 'wind'
  return null
}
