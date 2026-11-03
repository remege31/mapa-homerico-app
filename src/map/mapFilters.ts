/* Filtro por corpus (grupo). Generaliza el antiguo filtro AT/NT.
 * Un lugar pertenece a un corpus si lo declara en place.corpora; si el array
 * está vacío/ausente, pertenece a TODOS. Con corpus='all' pasa cualquiera. */
import type { Place } from '../types/place'

export function inCorpus(place: Place, corpus: string): boolean {
  if (corpus === 'all') return true
  const list = place.corpora
  if (!list || list.length === 0) return true
  return list.includes(corpus)
}

/* Filtro por estatus editorial (config.STATUS). `active` es el conjunto de ids
 * de estatus visibles. Un lugar sin `status` declarado NO se filtra (siempre
 * visible). Si `active` es null (sin canal estatus), pasa cualquiera. */
export function inStatus(place: Place, active: Set<string> | null): boolean {
  if (!active) return true
  if (!place.status) return true
  return active.has(place.status)
}

/* Sub-filtro por tipo funcional dentro de la capa "Lugares" (config.PLACE_TYPES).
 * `active` = conjunto de tipos visibles; `known` = todos los tipos gobernados por
 * el sub-filtro. Solo aplica a lugares (type 'place'); naturaleza/territorio pasan.
 * Un lugar cuyo pinType no esté gobernado por el sub-filtro no se filtra. */
export function inType(place: Place, active: Set<string> | null, known: Set<string>): boolean {
  if (!active || place.type !== 'place') return true
  const pt = place.pinType
  if (!pt || !known.has(pt)) return true
  return active.has(pt)
}
