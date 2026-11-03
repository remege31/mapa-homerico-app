/* ============================================================================
 * types/place.ts — Esquema de datos (un JSON por lugar).
 * Documentado en docs/ESQUEMA_JSON.md. Genérico: sin dependencias de contenido.
 * ==========================================================================*/

/** Rasgo temporal opcional (para tooltips / línea de tiempo por lugar). */
export interface Period {
  from: number   // año (negativo = a.C. / BCE)
  to: number
  name: string
}

/** Otros habitantes / pueblos asociados a un lugar (informativo, sin pin). */
export interface Inhabitant {
  id: string
  name: string
  description: string
  group?: string   // afiliación cultural, religión, facción…
  period?: string
}

/** Referencias externas: strings libres. El motor las enlaza vía config.referenceUrl. */
export type Reference = string

/** Cita literal de la obra (dominio público, p. ej. trad. Segalá). Protagonista de la ficha. */
export interface Passage {
  corpus: string       // clave de config.CORPORA: 'iliada' | 'odisea' | ...
  ref: string          // canto:verso, numeración estilo Perseus/Scaife (ej. "9.21")
  quote: string        // texto literal del pasaje (dominio público)
  translator: string   // traductor en dominio público, ej. "Segalá"
  epithet?: string     // epíteto / etiqueta corta (opcional)
}

/** Historia / episodio ligado a un lugar. */
export interface Story {
  id: string
  title: string
  date: string
  description: string
  references: Reference[]
  keyCharacters?: string[]
}

/** Un tramo de viaje con nombre propio (para personajes con varias rutas). */
export interface Journey {
  name: string
  route: string[]        // ids de lugares (o waypoints de content/waypoints.ts)
  references?: Reference[]
}

/** Personaje ligado a un lugar. `route`/`journeys` alimentan la capa de rutas. */
export interface Character {
  id: string
  name: string
  role: string
  period: string         // id de período o fecha en texto libre
  description: string
  references: Reference[]
  route: string[]        // ruta simple; [] si no aplica
  journeys?: Journey[]   // rutas múltiples con nombre (opcional)
}

/** Perspectiva de UNA tradición sobre un tema (columna del comparador). */
export interface TraditionView {
  primarySource: string
  secondarySource: string
  description: string
  differences: string | null
  similarities: string | null
  meaning: string
  culturalLink: string | null
}

/** Tema/mito comparado entre las TRADITIONS de config. */
export interface Theme {
  id: string
  name: string
  /** ¿aparece en cada tradición? claves = config.TRADITIONS[].key */
  appearsIn: Record<string, boolean>
  /** perspectiva por tradición (null = "no aplica"). claves = TRADITIONS[].key */
  views: Record<string, TraditionView | null>
}

/** Bloque de contexto cultural/religioso de un lugar. */
export interface CulturalContext {
  context: string
  presentGroups: string[]     // religiones / cultos / facciones presentes
  themes: Theme[]
}

/** Un lugar del mapa. Un archivo JSON por lugar en /public/data/. */
export interface Place {
  id: string
  name: string
  /** Categoría de capa: 'place' | 'territory' | 'nature'. */
  type: 'place' | 'territory' | 'nature'
  /** Clave de PIN_TYPES (config): controla FORMA + zoom del pin. */
  pinType?: string
  /** Clave de IMPORTANCE (config): jerarquía editorial que controla a qué zoom
   *  aparece el pin (revelado progresivo) y su prioridad en el anti-colisión de
   *  etiquetas. Opcional: sin él se usa DEFAULT_IMPORTANCE ('primario'). */
  importance?: string
  /** Estatus editorial (config.STATUS): controla el COLOR del pin y el filtro
   *  por estatus. Ej.: 'historico' | 'semi-legendario' | 'mitico'. Opcional:
   *  sin él, el pin usa el color de su pinType. */
  status?: string
  /** Etiqueta corta antepuesta al nombre en el pin (opcional). */
  labelPrefix?: string
  lat: number
  lng: number
  weight?: number             // "importancia" / frecuencia (orden, opcional)
  pleiades_id?: string        // ID de Pleiades (pleiades.stoa.org/places/<id>); solo lugares identificados
  coordNote?: string          // nota si la coordenada es aproximada
  periods?: Period[]          // rasgos temporales descriptivos (opcional)
  /** IDs de período (config.PERIODS) en los que el lugar está activo.
   *  Controla el atenuado por filtro de época. */
  activePeriods?: string[]
  /** IDs de corpus (config.CORPORA) a los que pertenece. Vacío/omitido = todos. */
  corpora?: string[]

  /** Citas literales de Homero (dominio público, trad. Segalá): protagonistas de la ficha. */
  passages?: Passage[]

  // Ficha geográfica
  geoDescription: string
  altitude: number | string
  climate: string
  resources: string[]
  strategicImportance: string
  otherInhabitants: Inhabitant[]

  // Contenido narrativo
  stories: Story[]
  characters: Character[]
  culturalContext: CulturalContext
  notes?: string
}

/* ─── Tipos de selección (estado de UI, no de datos) ───────────────────────*/
export interface SelectedRoute {
  name: string
  role: string
  period: string
  description: string
  references: Reference[]
  route: string[]
  color: string
  characterId: string
  journeyIdx: number
  journeyName?: string
  journeys?: Journey[]
}

export interface SelectedTerritory {
  nameEN: string          // nombre según la propiedad del GeoJSON
  nameLocal: string
  category: string
  color: string
  period: string
}
