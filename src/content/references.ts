/* Referencias: decide si una cita es enlazable y a qué URL. Envuelve
 * config.referenceUrl. El motor la usa en las tarjetas de historias/personajes.
 * PLANTILLA: por defecto NADA se enlaza (todo texto plano). */
import type { Lang } from '../i18n'
import { referenceUrl } from '../config'

/** ¿Esta referencia debe mostrarse como enlace? */
export function isLinkable(ref: string, lang: Lang): boolean {
  return referenceUrl(ref, lang) !== null
}

/** URL de la referencia (o '' si no aplica). */
export function refHref(ref: string, lang: Lang): string {
  return referenceUrl(ref, lang) ?? ''
}
