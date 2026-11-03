/* ============================================================================
 * content/scenes.ts — Modo relato (Fase 3 · Storytelling).
 * ----------------------------------------------------------------------------
 * Dos viajes en el orden del poema: Odiseo (15 escenas, con el flashback de
 * los cantos 9–12 contado por él en la corte de Alcínoo) y Telémaco (5).
 * Una escena por parada. Citas: Segalá y Estalella (dominio público), con la
 * ortografía de las fichas («á»→«a», «ó»→«o»). `ref` = canto.verso del texto
 * griego (numeración Perseus/Scaife), fijado el 2026-10-19 contra el TEI de Perseus
 * (solo se tomaron números de verso; no se copia texto). Textos aprobados (Puerta 2).
 * `placeId` apunta a public/data/<id>.json. `narrativeTime` es opcional.
 * ==========================================================================*/

export type StoryJourneyId = 'odiseo' | 'telemaco'

export interface SceneQuote { ref: string; text: string }

export interface Scene {
  id: string
  journey: StoryJourneyId
  placeId: string
  /** 'flashback' = lo cuenta Odiseo en primera persona en el poema (cantos 9–12); el texto de la escena lo interpreta un narrador en tercera. */
  frame: 'marco' | 'flashback'
  quote: SceneQuote
  quote2?: SceneQuote
  narration: string
  narrativeTime?: string
  /** Escena equivalente del otro viaje (paralelo). */
  parallel?: string
  zoom?: number
}

/** journey.name (JSON de lugares) → viaje del modo relato. */
export const STORY_JOURNEY_BY_ROUTE: Record<string, StoryJourneyId> = {
  'El regreso de Troya': 'odiseo',
  'La Telemaquia': 'telemaco',
}

export const SCENES: Scene[] = [
  /* ── Odiseo · antes del relato (cantos 5–8) ──────────────────────────── */
  {
    id: 'O1', journey: 'odiseo', placeId: 'ogigia', frame: 'marco', parallel: 'T1',
    quote: { ref: 'Od. 5.151–152', text: 'Hallóle sentado en la playa, que allí se estaba, sin que sus ojos se secasen del continuo llanto' },
    narration: 'Siete años lleva retenido en la isla de Calipso. Ella le ofrece la inmortalidad y él prefiere seguir llorando frente al mar antes que renunciar a su casa. Los dioses ya han decidido dejarlo partir.',
    narrativeTime: '7 años con Calipso',
  },
  {
    id: 'O2', journey: 'odiseo', placeId: 'esqueria', frame: 'marco',
    quote: { ref: 'Od. 6.136–137', text: 'aunque estaba desnudo, pues la necesidad le obligaba. Y se les apareció horrible, afeado por el sarro del mar' },
    narration: 'La balsa se deshace y el mar lo deja en tierra de los feacios, sin flota, sin ropa y sin nombre. Así se presenta ante Nausícaa y sus doncellas. Atenea le devolverá la figura; el nombre todavía no.',
    narrativeTime: '17 días de balsa',
  },
  /* ── Odiseo · flashback (cantos 9–12): cita en 1.ª persona, narración en 3.ª ── */
  {
    id: 'O3', journey: 'odiseo', placeId: 'troya', frame: 'flashback',
    quote: { ref: 'Od. 9.37–38', text: 'Pero voy a contarte mi vuelta, llena de trabajos, la cual me ordenó Júpiter desde que salí de Troya' },
    narration: 'Ante la corte de Alcínoo, Odiseo empieza por fin su relato. Sale de Troya como vencedor, pero el regreso que le espera es el que los dioses han dispuesto para él.',
    narrativeTime: '10 años de guerra',
  },
  {
    id: 'O4', journey: 'odiseo', placeId: 'ismaro', frame: 'flashback',
    quote: { ref: 'Od. 9.39–40', text: 'Habiendo partido de Ilión, llevóme el viento al país de los cícones, a Ismaro' },
    narration: 'Tras saquear la ciudad, Odiseo ordena retirarse. Sus hombres no obedecen: se quedan comiendo y bebiendo en la playa, y los cícones vuelven. Pierden seis hombres por nave. Es la primera vez que su gente no le hace caso.',
  },
  {
    id: 'O5', journey: 'odiseo', placeId: 'citera', frame: 'flashback',
    quote: { ref: 'Od. 9.80–81', text: 'la corriente de las olas y el Bóreas, que me desviaron al doblar el cabo de Malea, no me hubieran obligado a vagar lejos de Citera' },
    narration: 'Al doblar el cabo Malea, el viento del norte y la corriente lo apartan de Citera y de casa. Nueve días a la deriva son el principio de todo lo que viene después.',
    narrativeTime: '9 días a la deriva',
  },
  {
    id: 'O6', journey: 'odiseo', placeId: 'lotofagos', frame: 'flashback',
    quote: { ref: 'Od. 9.93', text: 'les dieron a comer loto' },
    narration: 'Al décimo día tocan la tierra de los comedores de loto. Quienes prueban el fruto ya no quieren volver, y Odiseo los arrastra llorando hasta las naves y los ata bajo los bancos.',
    narrativeTime: 'Al décimo día',
  },
  {
    id: 'O7', journey: 'odiseo', placeId: 'ciclopes', frame: 'flashback',
    quote: { ref: 'Od. 9.366–367', text: 'Mi nombre es Nadie; y Nadie me llaman mi madre, mi padre y mis compañeros todos' },
    quote2: { ref: 'Od. 9.502–504', text: 'quien te privó del ojo fué Ulises' },
    narration: 'Con el nombre de Nadie engaña al cíclope y escapan. Pero ya en el mar no resiste la tentación de gritarle quién es, y con ese nombre Polifemo sabe a quién señalar ante Poseidón.',
  },
  {
    id: 'O8', journey: 'odiseo', placeId: 'eolia', frame: 'flashback',
    quote: { ref: 'Od. 10.1–2', text: 'Llegamos a la isla Eolia, donde moraba Éolo Hipótada' },
    narration: 'Éolo le regala un odre con los vientos adversos y nueve días de viaje los acercan a Ítaca. Odiseo se duerme a la vista de la costa y sus hombres abren el odre. Piensa en tirarse al mar, pero se queda en el barco.',
    narrativeTime: '1 mes en la isla · 9 días de viaje',
  },
  {
    id: 'O9', journey: 'odiseo', placeId: 'telepilo', frame: 'flashback',
    quote: { ref: 'Od. 10.81–82', text: 'al séptimo llegamos a Telépilo de Lamos, la excelsa ciudad de la Lestrigonia' },
    narration: 'Su nave es la única amarrada fuera del puerto. Corta la amarra y huye; las demás se pierden todas juntas. Desde allí sigue con una sola nave.',
    narrativeTime: '6 días con sus noches',
  },
  {
    id: 'O10', journey: 'odiseo', placeId: 'eea', frame: 'flashback',
    quote: { ref: 'Od. 10.135–136', text: 'Llegamos luego a la isla Eea, donde moraba Circe, la de lindas trenzas' },
    narration: 'Circe retiene a sus hombres. Odiseo va a buscarlos solo, aunque Euríloco se lo desaconseja. Esta vez acepta la ayuda de un dios, Hermes, y se quedan allí un año entero.',
    narrativeTime: '1 año',
  },
  {
    id: 'O11', journey: 'odiseo', placeId: 'hades', frame: 'flashback',
    quote: { ref: 'Od. 11.114–115', text: 'llegarás tarde y mal, habiendo perdido todos los compañeros, en nave ajena' },
    quote2: { ref: 'Od. 11.489–491', text: 'preferiría ser labrador y servir a otro […] a reinar sobre todos los muertos' },
    narration: 'Baja a preguntar a los muertos cómo volver. Tiresias le anuncia el precio del regreso y Aquiles le dice que ya no quiere su gloria. Su madre se le escapa tres veces de entre los brazos.',
  },
  {
    id: 'O12', journey: 'odiseo', placeId: 'sirenas', frame: 'flashback',
    quote: { ref: 'Od. 12.184–185', text: '¡Ea, célebre Ulises, gloria insigne de los aqueos! Acércate y detén la nave para que oigas nuestra voz' },
    narration: 'Quiere oír el canto de las sirenas y ordena que lo suelten. Sus hombres no obedecen. Esta vez lo salva su tripulación, no su astucia.',
  },
  {
    id: 'O13', journey: 'odiseo', placeId: 'escila_caribdis', frame: 'flashback', parallel: 'T4',
    quote: { ref: 'Od. 12.89–90', text: 'Tiene doce pies, todos deformes, y seis cuellos larguísimos' },
    narration: 'No avisa a sus hombres de que Escila existe, para que sigan remando. Pierde a seis, y más tarde dirá que fue lo más lastimoso que vieron sus ojos.',
  },
  {
    id: 'O14', journey: 'odiseo', placeId: 'trinacia', frame: 'flashback',
    quote: { ref: 'Od. 12.127–128', text: 'Llegarás más tarde a la isla de Trinacria, donde pacen las muchas vacas y pingües ovejas del Sol' },
    narration: 'Se duerme, y sus hombres matan las vacas del Sol. Nadie vuelve con él. Nueve días a la deriva lo traen a Ogigia, y aquí termina su relato ante los feacios.',
    narrativeTime: '1 mes de Noto · 6 días de banquete · 9 días a la deriva',
  },

  /* ── Odiseo · llegada (canto 13) ─────────────────────────────────────── */
  {
    id: 'O15', journey: 'odiseo', placeId: 'itaca', frame: 'marco', parallel: 'T5',
    quote: { ref: 'Od. 13.187–189', text: 'Ulises recordó de su sueño en la tierra patria, de la cual había estado ausente mucho tiempo, y no pudo reconocerla' },
    narration: 'Los feacios lo dejan dormido en su propia costa. Al despertar no reconoce la tierra por la que ha luchado veinte años. Ya no proclama su nombre: inventa una historia y empieza a mirar antes de hablar.',
    narrativeTime: '20 años lejos de casa',
  },

  /* ── Telémaco ─────────────────────────────────────────────────────────── */
  {
    id: 'T1', journey: 'telemaco', placeId: 'itaca', frame: 'marco', parallel: 'O1', zoom: 8,
    quote: { ref: 'Od. 1.114–115', text: 'se hallaba en medio de los pretendientes, con el corazón apesadumbrado, y tenía el pensamiento fijo en su valeroso padre' },
    narration: 'Telémaco crece entre pretendientes que consumen su casa y da por muerto a su padre. Mientras Odiseo llora en Ogigia, Atenea decide ponerlo en marcha.',
    narrativeTime: 'Era un recién nacido cuando su padre partió',
  },
  {
    id: 'T2', journey: 'telemaco', placeId: 'pilos', frame: 'marco', parallel: 'O1', zoom: 8,
    quote: { ref: 'Od. 3.4–5', text: 'Pilos, la bien construída ciudad de Neleo' },
    narration: 'Llega a Pilos y le da vergüenza preguntar a un anciano. Es su primer paso fuera de la casa de su padre.',
  },
  {
    id: 'T3', journey: 'telemaco', placeId: 'esparta', frame: 'marco', parallel: 'O1', zoom: 8,
    quote: { ref: 'Od. 4.113', text: 'Así habló, é hizo que Telémaco sintiera el deseo de llorar por su padre' },
    narration: 'Menelao lo reconoce por el parecido. Allí Telémaco oye por primera vez dónde está su padre: en el palacio de Calipso, retenido por la fuerza.',
  },
  {
    id: 'T4', journey: 'telemaco', placeId: 'same', frame: 'marco', parallel: 'O13', zoom: 8,
    quote: { ref: 'Od. 4.844–846', text: 'Hay en el mar una isla pedregosa, en medio de Ítaca y de la áspera Same—Ásteris—' },
    narration: 'Antínoo prepara una emboscada en el estrecho. Telémaco no llega a pisar la isla: Atenea le manda navegar de noche, lejos de ella. Es el peligro que no toca.',
  },
  {
    id: 'T5', journey: 'telemaco', placeId: 'itaca', frame: 'marco', parallel: 'O15', zoom: 8,
    quote: { ref: 'Od. 16.188–189', text: 'Soy tu padre, por quien gimes y sufres tantos dolores y aguantas las violencias de los hombres' },
    narration: 'Vuelve convertido en otro. En la majada de Eumeo se encuentra con un forastero que es su padre. Los dos viajes se cruzan aquí.',
  },
]

export const DEFAULT_SCENE_ZOOM = 7

export const scenesOf = (journey: StoryJourneyId): Scene[] => SCENES.filter(s => s.journey === journey)
export const sceneById = (id: string): Scene | undefined => SCENES.find(s => s.id === id)
