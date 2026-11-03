/* ============================================================================
 * i18n/index.ts — Sistema i18n del motor (scaffold).
 * ----------------------------------------------------------------------------
 * - `Lang`: idiomas soportados.
 * - `t(lang, key)`: traducción con fallback al idioma default y a la clave.
 * - `LangContext` / `useLang`: idioma actual vía React context.
 * - `initLang` / `saveLang`: persistencia + detección del navegador.
 * - Helpers de período: leen las claves period_<id>_(name|range|ancla).
 *
 * Para AÑADIR un idioma: crea src/i18n/locales/<code>.ts, impórtalo abajo y
 * añádelo a config.LANGS. Las CLAVES viven en los locales; el motor solo pide
 * claves — nunca strings literales.
 * ==========================================================================*/
import { createContext, useContext } from 'react'
import { es } from './locales/es'
import { en } from './locales/en'

export type Lang = 'es' | 'en'          // ← amplía la unión al añadir idiomas
export type Dict = Record<string, string>

const DICTS: Record<Lang, Dict> = { es, en }
const FALLBACK: Lang = 'es'

const STORAGE_KEY = 'mapa-engine:lang'

export function t(lang: Lang, key: string): string {
  return DICTS[lang]?.[key] ?? DICTS[FALLBACK][key] ?? key
}

export const LangContext = createContext<Lang>(FALLBACK)
export function useLang(): Lang { return useContext(LangContext) }

export function initLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && saved in DICTS) return saved as Lang
  } catch { /* almacenamiento no disponible */ }
  const nav = (navigator.language || FALLBACK).toLowerCase()
  if (nav.startsWith('en')) return 'en'
  return FALLBACK
}

export function saveLang(l: Lang): void {
  try { localStorage.setItem(STORAGE_KEY, l) } catch { /* ignore */ }
}

/* Idioma "actual" imperativo — lo usa el generador de iconos (fuera de React). */
export let currentLang: Lang = FALLBACK
export function setCurrentLang(l: Lang): void { currentLang = l }

/* ─── Helpers de período (leen claves i18n) ────────────────────────────────
 * Convención de claves: period_<id>_name · period_<id>_range · period_<id>_ancla */
export function periodName(lang: Lang, id: string): string {
  return t(lang, `period_${id}_name`)
}
export function periodRange(lang: Lang, id: string): string {
  const v = t(lang, `period_${id}_range`)
  return v === `period_${id}_range` ? '' : v
}
export function periodAncla(lang: Lang, id: string): string {
  const v = t(lang, `period_${id}_ancla`)
  return v === `period_${id}_ancla` ? '' : v
}
