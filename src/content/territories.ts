/* Territorios históricos: color, categoría, nombre localizado e info extendida.
 * El motor (hook + panel) llama a estos getters. Los DICCIONARIOS son CONTENIDO
 * — vacíos por defecto. El emparejamiento es por "el nombre del feature GeoJSON
 * incluye la clave" (case-insensitive), para tolerar variantes de nombre.
 * PLANTILLA. */
import type { Lang } from '../i18n'

/** color de relleno por territorio (clave = subcadena del nombre del feature). */
export const TERRITORY_COLORS: Record<string, string> = {
  // EJEMPLO → 'Achaea': '#8B6A26', 'Troad': '#8B3A3A',
  default: '#8B7355',
}

/** categoría política mostrada bajo la etiqueta. */
export const TERRITORY_CATEGORY: Record<string, string> = {
  'Egipto': 'Reino',
  'Dodecaneso': 'Islas',
  'Cicladas': 'Islas',
  'Paflagonia': 'Aliado troyano',
  'Meonia': 'Aliado troyano',
  'Frigia': 'Aliado troyano',
  'Caria': 'Aliado troyano',
  'Misia': 'Aliado troyano',
  'Macedonia': 'Region',
  'Tracia': 'Aliado troyano',
  'Epiro': 'Region',
  'Eubea': 'Isla',
  'Locride': 'Region',
  'Focide': 'Region',
  'Beocia': 'Region',
  'Atica': 'Region',
  'Etolia': 'Region',
  'Elide': 'Region',
  'Arcadia': 'Region',
  'Mesenia': 'Reino aqueo',
  'Laconia': 'Reino aqueo',
  'Argolide': 'Reino aqueo', 'Tesalia': 'Región', 'Troade': 'Región',
  'Licia': 'Aliado troyano', 'Creta': 'Reino', 'Reino de Odiseo': 'Reino',
}

/** nombre localizado por idioma. Si falta, se usa el nombre crudo del feature. */
export const TERRITORY_NAMES: Record<Lang, Record<string, string>> = {
  es: {
    'Egipto': 'Egipto',
    'Dodecaneso': 'Dodecaneso',
    'Cicladas': 'Cicladas',
    'Paflagonia': 'Paflagonia',
    'Meonia': 'Meonia',
    'Frigia': 'Frigia',
    'Caria': 'Caria',
    'Misia': 'Misia',
    'Macedonia': 'Macedonia',
    'Tracia': 'Tracia',
    'Epiro': 'Epiro',
    'Eubea': 'Eubea',
    'Locride': 'Locride',
    'Focide': 'Focide',
    'Beocia': 'Beocia',
    'Atica': 'Atica',
    'Etolia': 'Etolia',
    'Elide': 'Elide',
    'Arcadia': 'Arcadia',
    'Mesenia': 'Mesenia',
    'Laconia': 'Laconia',
    'Argolide': 'Argólide', 'Tesalia': 'Tesalia', 'Troade': 'Tróade',
    'Licia': 'Licia', 'Creta': 'Creta', 'Reino de Odiseo': 'Reino de Odiseo',
  },
  en: {
    'Egipto': 'Egypt',
    'Dodecaneso': 'Dodecanese',
    'Cicladas': 'Cyclades',
    'Paflagonia': 'Paphlagonia',
    'Meonia': 'Maeonia',
    'Frigia': 'Phrygia',
    'Caria': 'Caria',
    'Misia': 'Mysia',
    'Macedonia': 'Macedonia',
    'Tracia': 'Thrace',
    'Epiro': 'Epirus',
    'Eubea': 'Euboea',
    'Locride': 'Locris',
    'Focide': 'Phocis',
    'Beocia': 'Boeotia',
    'Atica': 'Attica',
    'Etolia': 'Aetolia',
    'Elide': 'Elis',
    'Arcadia': 'Arcadia',
    'Mesenia': 'Messenia',
    'Laconia': 'Laconia',
    'Argolide': 'Argolid', 'Tesalia': 'Thessaly', 'Troade': 'Troad',
    'Licia': 'Lycia', 'Creta': 'Crete', 'Reino de Odiseo': 'Kingdom of Odysseus',
  },
}

/** info extendida para el panel de territorio (opcional, por territorio). */
export interface TerritoryInfo {
  description?: string
  peoples?: string[]
  places?: string[]     // ids de lugares (place.type==='place') en la región
  natural?: string[]    // ids de lugares (place.type==='nature') en la región
}
export const TERRITORY_INFO: Record<string, TerritoryInfo> = {
  'Egipto': {
    description: 'El valle del Nilo; Faros y la Tebas de las cien puertas, destino de Menelao.',
    peoples: ['Egipcios'],
    places: ['tebas_egipto', 'faros'],
  },
  'Dodecaneso': {
    description: 'Islas del SE del Egeo; Rodas de los heraclidas y Cos, en el Catalogo.',
    peoples: ['Heraclidas', 'Rodios'],
    places: ['rodas', 'cos'],
  },
  'Cicladas': {
    description: 'Islas del Egeo central; la sagrada Delos y su palmera, recordada por Odiseo.',
    peoples: ['Islenos', 'Jonios'],
    places: ['delos'],
  },
  'Paflagonia': {
    description: 'Costa del mar Negro; los paflagonios de Pilemenes, aliados troyanos.',
    peoples: ['Paflagonios', 'Enetos'],
    places: [],
  },
  'Meonia': {
    description: 'Bajo el Tmolo, junto al Hermo; los meonios (despues lidios), aliados de Troya.',
    peoples: ['Meonios'],
    places: [],
    natural: ['tmolo'],
  },
  'Frigia': {
    description: 'Interior de Anatolia; los frigios, aliados y parientes de Priamo.',
    peoples: ['Frigios'],
    places: [],
  },
  'Caria': {
    description: 'Costa SO de Anatolia; los carios de lengua barbara, junto a Mileto y el Meandro.',
    peoples: ['Carios'],
    places: ['mileto_caria'],
    natural: ['meandro'],
  },
  'Misia': {
    description: 'NO de Anatolia, tierra interior aliada de Troya, junto a la Troade.',
    peoples: ['Misios'],
    places: [],
  },
  'Macedonia': {
    description: 'Norte del Egeo, junto al rio Axio; los peonios que combaten por Troya; en su frontera sur, el Olimpo.',
    peoples: ['Peonios', 'Macedonios'],
    places: [],
    natural: ['axio'],
  },
  'Tracia': {
    description: 'Costa norte del Egeo y el Quersoneso; de aqui los cicones de Ismaro y el tracio Reso.',
    peoples: ['Tracios', 'Cicones'],
    places: ['ismaro', 'sesto'],
  },
  'Epiro': {
    description: 'NO de Grecia; el oraculo de Dodona y su encina profetica.',
    peoples: ['Tesprotos', 'Selos'],
    places: ['dodona'],
  },
  'Eubea': {
    description: 'La larga isla frente a la costa oriental; los belicosos abantes de larga cabellera.',
    peoples: ['Abantes'],
    places: ['eubea'],
  },
  'Locride': {
    description: 'Franja costera al norte de Beocia, patria de Ayax el menor, hijo de Oileo.',
    peoples: ['Locrios'],
    places: ['opunte'],
  },
  'Focide': {
    description: 'En torno al Parnaso y al oraculo de Delfos; los focenses del Catalogo.',
    peoples: ['Focenses'],
    places: ['delfos'],
  },
  'Beocia': {
    description: 'Corazon de la Grecia central; Tebas, Orcomeno y Aulide, donde se reune la flota aquea.',
    peoples: ['Beocios', 'Minios'],
    places: ['tebas_beocia', 'orcomeno', 'aulide'],
  },
  'Atica': {
    description: 'El Atica de Atenas; contingente ateniense en el Catalogo de las naves.',
    peoples: ['Atenienses'],
    places: ['atenas'],
  },
  'Etolia': {
    description: 'Al norte del golfo de Corinto; de Calidon y Pleuron vienen los etolios de Toante.',
    peoples: ['Etolios', 'Curetes'],
    places: ['calidon', 'pleuron'],
  },
  'Elide': {
    description: 'Llanura del NO del Peloponeso, patria de los epeos; tierra de caballos.',
    peoples: ['Epeos', 'Eleos'],
    places: [],
  },
  'Arcadia': {
    description: 'Altiplano interior del Peloponeso; sus hombres, sin mar propio, navegan en naves prestadas por Agamenon.',
    peoples: ['Arcadios'],
    places: ['tegea'],
  },
  'Mesenia': {
    description: 'SO del Peloponeso; la arenosa Pilos de Nestor, escala de Telemaco en la Odisea.',
    peoples: ['Pilios', 'Mesenios'],
    places: ['pilos'],
  },
  'Laconia': {
    description: 'Reino de Menelao en el SE del Peloponeso; de Esparta parte el agravio que enciende la guerra.',
    peoples: ['Lacedemonios', 'Aqueos'],
    places: ['esparta', 'amiclas'],
  },
  'Argolide': {
    description: 'Corazón del poder aqueo en el NE del Peloponeso: de aquí salen Agamenón (Micenas) y Diomedes (Argos/Tirinto).',
    peoples: ['Aqueos', 'Argivos'],
    places: ['micenas', 'argos', 'tirinto', 'trecen', 'epidauro'],
  },
  'Tesalia': {
    description: 'Llanura del norte de donde proceden Aquiles y los Mirmidones, y buena parte de los contingentes tesalios del Catálogo.',
    peoples: ['Mirmidones', 'Magnetes'],
    places: ['ftia', 'filace', 'yolco', 'feras_tesalia', 'trica'],
    natural: ['pelion', 'peneo'],
  },
  'Troade': {
    description: 'Teatro de la guerra: Troya y su llanura, con las ciudades y ríos del entorno y los aliados dárdanos y misios.',
    peoples: ['Troyanos', 'Dárdanos', 'Léleges'],
    places: ['troya', 'llanura_troya', 'crise', 'lirneso', 'teba_hipoplacia', 'tenedos', 'dardania', 'zelea', 'abido'],
    natural: ['monte-ida', 'escamandro', 'simoente', 'esepo'],
  },
  'Licia': {
    description: 'El gran aliado oriental de Troya: patria de Sarpedón y Glauco, al SO de Anatolia.',
    peoples: ['Licios'],
    places: [],
  },
  'Creta': {
    description: 'Reino de Idomeneo; Cnosos y las "cien ciudades" cretenses aportan un fuerte contingente a Troya.',
    peoples: ['Cretenses'],
    places: ['cnosos'],
  },
  'Reino de Odiseo': {
    description: 'El dominio jonio de Odiseo: Ítaca y las islas vecinas de donde vienen los pretendientes.',
    peoples: ['Cefalenios'],
    places: ['itaca', 'duliquio', 'same', 'zacinto'],
  },
}

/** lista de territorios buscables desde la barra de búsqueda / índice. */
export const TERRITORY_SEARCH_LIST: { nameEN: string; nameLocal: string }[] = [
  { nameEN: 'Egipto', nameLocal: 'Egipto' },
  { nameEN: 'Dodecaneso', nameLocal: 'Dodecaneso' },
  { nameEN: 'Cicladas', nameLocal: 'Cicladas' },
  { nameEN: 'Paflagonia', nameLocal: 'Paflagonia' },
  { nameEN: 'Meonia', nameLocal: 'Meonia' },
  { nameEN: 'Frigia', nameLocal: 'Frigia' },
  { nameEN: 'Caria', nameLocal: 'Caria' },
  { nameEN: 'Misia', nameLocal: 'Misia' },
  { nameEN: 'Macedonia', nameLocal: 'Macedonia' },
  { nameEN: 'Tracia', nameLocal: 'Tracia' },
  { nameEN: 'Epiro', nameLocal: 'Epiro' },
  { nameEN: 'Eubea', nameLocal: 'Eubea' },
  { nameEN: 'Locride', nameLocal: 'Locride' },
  { nameEN: 'Focide', nameLocal: 'Focide' },
  { nameEN: 'Beocia', nameLocal: 'Beocia' },
  { nameEN: 'Atica', nameLocal: 'Atica' },
  { nameEN: 'Etolia', nameLocal: 'Etolia' },
  { nameEN: 'Elide', nameLocal: 'Elide' },
  { nameEN: 'Arcadia', nameLocal: 'Arcadia' },
  { nameEN: 'Mesenia', nameLocal: 'Mesenia' },
  { nameEN: 'Laconia', nameLocal: 'Laconia' },
  { nameEN: 'Argolide', nameLocal: 'Argólide' },
  { nameEN: 'Tesalia', nameLocal: 'Tesalia' },
  { nameEN: 'Troade', nameLocal: 'Tróade' },
  { nameEN: 'Licia', nameLocal: 'Licia' },
  { nameEN: 'Creta', nameLocal: 'Creta' },
  { nameEN: 'Reino de Odiseo', nameLocal: 'Reino de Odiseo' },
]

function matchKey<T>(map: Record<string, T>, name: string): T | undefined {
  const lower = name.toLowerCase()
  for (const key of Object.keys(map)) {
    if (key !== 'default' && lower.includes(key.toLowerCase())) return map[key]
  }
  return undefined
}

export function getTerritoryColor(name: string): string {
  return matchKey(TERRITORY_COLORS, name) ?? TERRITORY_COLORS.default
}
export function getTerritoryCategory(name: string): string {
  return matchKey(TERRITORY_CATEGORY, name) ?? ''
}
export function getTerritoryName(lang: Lang, name: string): string {
  return matchKey(TERRITORY_NAMES[lang] ?? {}, name) ?? name
}
export function getTerritoryInfo(name: string): TerritoryInfo | null {
  return matchKey(TERRITORY_INFO, name) ?? null
}
