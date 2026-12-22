/* ============================================================================
 * config.ts — PLANTILLA CENTRAL DEL MOTOR
 * ----------------------------------------------------------------------------
 * Todo lo que antes estaba hardcodeado vive aquí. Rellena estos valores para
 * tu proyecto (p. ej. el mundo de Homero) sin tocar el código del motor.
 *
 * Contrato completo (qué controla cada campo) en docs/CONTRATO_config.md.
 * Los valores de ejemplo están marcados con  // EJEMPLO — reemplázalos.
 * ==========================================================================*/

import type { Lang } from './i18n'

/* ─── 1. IDENTIDAD DEL MAPA ────────────────────────────────────────────────
 * Título y subtítulo se leen vía i18n con estas claves. Cambia los textos en
 * src/i18n/locales/*.ts, no aquí. Aquí solo va el nombre técnico del proyecto. */
export const APP = {
  /* Nombre corto que aparece en <title> y en el pie de los paneles. */
  brand: 'Mundo Homérico · Mapa interactivo',
  /* Clave i18n del título grande y del subtítulo (definidas en locales). */
  titleKey: 'app_title',
  subtitleKey: 'map_subtitle',
  tagKey: 'map_tag',
}

/* ─── 2. VISTA INICIAL DEL MAPA LEAFLET ────────────────────────────────────
 * center/zoom al abrir; límites de zoom; y una variante para móvil. */
export const MAP = {
  center: [38.5, 25.0] as [number, number],   // Egeo
  zoom: 6,
  centerMobile: [39.0, 25.0] as [number, number],
  zoomMobile: 5,
  minZoom: 5,        // más lejos solo hay mapa vacío fuera de la cuenca
  minZoomMobile: 4,
  maxZoom: 11,
  placeZoom: 8,      // al abrir un lugar: más cerca, la costa 50m se ve basta
  /* Base vectorial propia (pergamino): costa de Natural Earth 50m (dominio
   * público), recortada a la cuenca. Reemplaza las teselas raster ESRI. */
  coastUrl: '/data/geo/costa_hom.geojson',
}

/* ─── 3. REGIÓN DE INTERÉS (recorte de las capas GeoJSON) ──────────────────
 * Solo se dibujan los polígonos de territorio que intersecan este rectángulo.
 * Evita renderizar el mundo entero cuando tu historia ocurre en una región. */
export const REGION_BOUNDS = {
  minLat: 33, maxLat: 41,         // Creta (S) -> Tracia/Troya (N)
  minLng: 14, maxLng: 30,         // Sicilia (O) -> Anatolia (E)
}

/* ─── 4. PERSISTENCIA (localStorage) ───────────────────────────────────────
 * Prefijo de las claves que el motor guarda en el navegador (idioma, capas,
 * filtros, primera visita). Cambia el prefijo por proyecto para no colisionar. */
export const STORAGE_PREFIX = 'mapa-hom'

/* ─── 5. SISTEMA DE PINES — DOBLE CANAL (color + forma) para WCAG ───────────
 * Cada "pinType" define la apariencia de un pin. El doble canal (forma Y color,
 * nunca color solo) satisface WCAG 1.4.1. Un lugar declara su `pinType` en su
 * JSON; si no, usa DEFAULT_PIN_TYPE.
 *
 * shape:  'circle' | 'square' | 'triangle' | 'triangle-down' | 'diamond'
 * color:  color de relleno normal
 * colorSelected: color al estar seleccionado (con halo)
 * radius: radio base en px (se escala con el zoom)
 * minZoom: zoom mínimo para que el pin aparezca (jerarquía por zoom) */
export type PinShape = 'circle' | 'square' | 'triangle' | 'triangle-down' | 'diamond' | 'hexagon' | 'drop' | 'arc' | 'rect-v' | 'label'
export interface PinType {
  shape: PinShape
  color: string
  colorSelected: string
  radius: number
  minZoom: number
}

export const DEFAULT_PIN_TYPE = 'asentamiento'

/* Doble canal (mapa-hom): la FORMA = tipo funcional del lugar; el COLOR lo pone
 * el ESTATUS (§5b) para los tipos funcionales. Los tipos de NATURALEZA llevan
 * color propio (no por estatus): no declaran `status`, así conservan el de aquí.
 * color/colorSelected de los funcionales son solo fallback si un lugar no
 * declara estatus. radius/minZoom gobiernan tamaño y jerarquía por zoom. */
export const PIN_TYPES: Record<string, PinType> = {
  // Funcionales (color real = estatus)
  asentamiento:  { shape: 'circle',   color: '#3C3C3C', colorSelected: '#8B4A26', radius: 6, minZoom: 0 },
  lugar_sagrado: { shape: 'rect-v',   color: '#3C3C3C', colorSelected: '#8B4A26', radius: 6, minZoom: 4 },
  escenario:     { shape: 'diamond',  color: '#3C3C3C', colorSelected: '#8B4A26', radius: 7, minZoom: 4 },
  // Naturaleza (color propio del accidente geográfico)
  montania:      { shape: 'triangle', color: '#4A7C4E', colorSelected: '#2d5c32', radius: 6, minZoom: 6 },
  rio:           { shape: 'drop',     color: '#5B8CB0', colorSelected: '#3f6c8f', radius: 4, minZoom: 8 },
  cueva:         { shape: 'arc',      color: '#5E3116', colorSelected: '#3d1f0e', radius: 5, minZoom: 7 },
  // Rótulo cartográfico (mares y grandes masas de agua): SOLO etiqueta, sin pin.
  // shape:'label' → makeIcon dibuja solo el texto (itálica, versalitas, azul-mar).
  mar:           { shape: 'label',    color: '#2F4A5E', colorSelected: '#1E3346', radius: 0, minZoom: 4 },
}

/* ─── 5a-bis. IMPORTANCIA — jerarquía por zoom (revelado progresivo) ────────
 * Espeja el mecanismo de mapa-at: cada lugar declara su IMPORTANCIA editorial y
 * el mapa revela los pines por niveles según el zoom. Alejado, solo se ven los
 * primarios; al acercarte aparecen secundarios y terciarios. Esto adelgaza el
 * amontonamiento al alejar (los pines siguen escalando de tamaño con el zoom).
 *
 * La visibilidad final de un pin es: zoom ≥ max(minZoom del pinType, minZoom de
 * la importancia). Un lugar sin `importance` usa DEFAULT_IMPORTANCE, así el
 * motor sigue siendo genérico (sin declarar nada, nada cambia).
 * La importancia también ordena el dibujo: los más importantes se colocan
 * primero y anclan el clúster, conservando su etiqueta en las colisiones. */
export interface ImportanceDef { minZoom: number; rank: number }
export const IMPORTANCE: Record<string, ImportanceDef> = {
  primario:   { minZoom: 0, rank: 0 },
  secundario: { minZoom: 6, rank: 1 },
  terciario:  { minZoom: 8, rank: 2 },
}
export const DEFAULT_IMPORTANCE = 'primario'

/* Prioridad de los nombres de mar cuando no caben todos: primero los grandes. */
export const SEA_ORDER = [
  'mar-egeo', 'mar-jonico', 'mar-de-creta', 'ponto-euxino', 'mar-tirreno', 'mar-libio',
  'mar-de-tracia', 'helesponto', 'mar-icario', 'mar-mirtoo', 'propontide',
]

/* Tipos funcionales que cuelgan de la capa "Lugares" (type: 'place').
 * Definen el sub-filtro anidado y la leyenda de forma. El orden es el de la UI.
 * Cada id debe existir en PIN_TYPES (de ahí sale su forma) y tener su etiqueta
 * i18n en la clave tipo_<id>. Deja el array vacío para no anidar sub-tipos. */
export const PLACE_TYPES: string[] = ['asentamiento', 'lugar_sagrado', 'escenario']

/* Pin destacado opcional (equivalente al ★ + pulso de la ciudad "ancla").
 * Deja featuredId en null para desactivarlo. */
export const FEATURED = {
  id: null as string | null,       // EJEMPLO → 'troya'
  star: '★',
}

/* ─── 5b. ESTATUS EDITORIAL — canal de COLOR (independiente de la forma) ────
 * Eje de clasificación transversal: "¿qué tan real es el lugar?". Es un canal
 * distinto del `pinType` (que gobierna FORMA + zoom). Con doble canal —forma por
 * tipo, color por estatus— se cumple WCAG 1.4.1 sin duplicar información.
 *
 * Un lugar declara su estatus en `place.status` (= StatusDef.id). Si no lo
 * declara, o si este array está VACÍO, el pin conserva el color de su pinType
 * (el motor sigue siendo genérico). El filtro por estatus de la UI solo aparece
 * cuando este array tiene entradas.
 *
 * fill:  'solid'  → relleno pleno (histórico)
 *        'dashed' → relleno + borde discontinuo (semi-legendario)
 *        'fog'    → relleno translúcido + halo de niebla (mítico)   [fase visual] */
export interface StatusDef {
  id: string
  color: string
  colorSelected: string
  fill: 'solid' | 'dashed' | 'fog'
}
export const STATUS: StatusDef[] = [
  { id: 'historico',       color: '#8B4A26', colorSelected: '#5E3116', fill: 'solid'  },
  { id: 'semi-legendario', color: '#B8863B', colorSelected: '#7A5320', fill: 'dashed' },
  { id: 'mitico',          color: '#6B7F99', colorSelected: '#3B4759', fill: 'fog'    },
]
/* Lookup rápido por id (usado por el motor de pines y el filtro). */
export const STATUS_BY_ID: Record<string, StatusDef> =
  Object.fromEntries(STATUS.map(s => [s.id, s]))

/* ─── 6. ÉPOCAS / PERÍODOS (línea de tiempo) ───────────────────────────────
 * Cada período es un botón de la timeline y un valor posible en place.periods.
 * `id`     → clave estable usada en los datos y en la config de GeoJSON.
 * `group`  → agrupador opcional (ver CORPORA). '' = sin grupo.
 * name/range/ancla se traducen en i18n (claves period_<id>_name, etc.).
 * El id 'all' es especial: "todas las épocas", sin filtro. */
export interface PeriodDef { id: string; group: string }
export const PERIODS: PeriodDef[] = [
  // Eje temporal ELIMINADO en mapa-hom: sin eras ni timeline.
  { id: 'all', group: '' },
]
export const DEFAULT_PERIOD = 'all'

/* ─── 7. CORPORA (filtro por grupo, opcional) ──────────────────────────────
 * Generalización del antiguo toggle AT/NT. Permite dividir el corpus en
 * grupos conmutables (p. ej. Ilíada / Odisea). Deja el array VACÍO para
 * ocultar el toggle por completo (un solo corpus). */
export interface CorpusDef { id: string; color: string }
export const CORPORA: CorpusDef[] = [
  { id: 'iliada', color: '#3C3C3C' },
  { id: 'odisea', color: '#9A5230' },
]
export const DEFAULT_CORPUS = 'all'

/* ─── 8. CAPAS (estado inicial + disponibilidad) ───────────────────────────
 * Controla qué capas existen y su estado por defecto al abrir. */
export const LAYERS = {
  places:      { enabled: true,  defaultOn: true },
  territories: { enabled: true,  defaultOn: false, interactive: false },
  routes:      { enabled: true,  defaultOn: false },
  nature:      { enabled: true,  defaultOn: true },
}
/* territories.interactive:
 *   true  → clic en un polígono abre el panel de territorio (recomendado).
 *   false → los clics atraviesan al mapa (comportamiento "interactive:false"
 *           documentado originalmente). Las etiquetas siguen siendo clicables. */

/* ─── 9. TERRITORIOS GeoJSON por período ───────────────────────────────────
 * Mapea cada period.id a la URL de su GeoJSON (servidos desde /public/data/geo).
 * Deja el objeto vacío si aún no tienes capas de territorio. */
export const GEOJSON_BY_PERIOD: Record<string, string> = {
  // Sin eje temporal en mapa-hom: una sola capa de regiones bajo el período 'all'.
  all: '/data/geo/territorios_hom.geojson',
}
/* Propiedad del feature GeoJSON que contiene el nombre del territorio. */
export const GEOJSON_NAME_PROP = 'NAME'

/* ─── 10. IDIOMAS ──────────────────────────────────────────────────────────
 * Idiomas soportados (el primero es el default). El motor carga los datos de
 * lugar desde /data (idioma base) o /data/<lang> (traducciones). */
export const LANGS: Lang[] = ['es']  // inglés DORMIDO: 'en.ts' se conserva; reactivar = volver a ['es', 'en']
export const DEFAULT_LANG: Lang = 'es'
export function dataBase(lang: Lang): string {
  return lang === DEFAULT_LANG ? '/data' : `/data/${lang}`
}

/* ─── 11. REFERENCIAS (enlaces externos de las citas) ──────────────────────
 * El motor puede convertir una referencia (string) en un enlace. Devuelve la
 * URL o null (texto plano). Por defecto: sin enlaces. Rellénalo si tus fuentes
 * tienen un visor online (p. ej. Perseus para textos clásicos). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- parámetros reservados para el ejemplo
export function referenceUrl(_ref: string, _lang: Lang): string | null {
  // EJEMPLO (Perseus):
  // return `https://www.perseus.tufts.edu/hopper/searchresults?q=${encodeURIComponent(_ref)}`
  return null
}

/* ─── 12. TRADICIONES (comparador de perspectivas culturales) ──────────────
 * Generaliza el comparador de mitos por tradición religiosa. Cada tradición
 * es una columna con casilla ✓/✗. Deja vacío para ocultar el comparador. */
export interface TraditionDef { key: string; labelKey: string }
export const TRADITIONS: TraditionDef[] = [
  // EJEMPLO → { key: 'homerica', labelKey: 'trad_homerica' },
  //           { key: 'tragedia', labelKey: 'trad_tragedia' }
]

/* ─── 13. RUTAS — colores por personaje ────────────────────────────────────
 * Color de la polilínea de cada personaje con ruta/viajes. Sin entrada →
 * DEFAULT_ROUTE_COLOR. Ver src/content/routeColors.ts (plantilla). */
export const DEFAULT_ROUTE_COLOR = '#7A6B5A'
