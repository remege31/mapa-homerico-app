/* ATLAS DE RELATOS: identidad que comparten Mundo Bíblico y Mundo Homérico.
 * Este archivo es idéntico en los dos repos: si cambia en uno, se copia al otro.
 * Los estilos están en plantilla.css. */

type Mapa = 'biblico' | 'homerico'

/* Retícula de 32: fondo de 6 de radio y trazo de 3 con extremos cuadrados */
const SIMBOLOS = {
  atlas: { fondo: 'var(--ink)', d: 'M7 25V7H25V25H13', punto: true },
  biblico: { fondo: 'var(--terra)', d: 'M5.5 25V19H9V13H12.5V7H19.5V13H23V19H26.5V25H12', punto: false },
  homerico: { fondo: 'var(--azul)', d: 'M7 25V7H25V25H13V13H19V19', punto: false },
}

const MAPAS: { id: Mapa; url: string; nombre: Record<string, string> }[] = [
  { id: 'biblico', url: 'https://mundobiblico.pages.dev/', nombre: { es: 'Mundo Bíblico', en: 'Biblical World', it: 'Mondo Biblico' } },
  { id: 'homerico', url: 'https://mundohomerico.pages.dev/', nombre: { es: 'Mundo Homérico', en: 'Homeric World', it: 'Mondo Omerico' } },
]

const TEXTOS: Record<string, { firma: string; aqui: string; abrir: string }> = {
  es: { firma: 'Parte de Atlas de Relatos', aqui: 'Estás aquí', abrir: 'Abrir' },
  en: { firma: 'Part of Atlas de Relatos', aqui: 'You are here', abrir: 'Open' },
  it: { firma: 'Parte di Atlas de Relatos', aqui: 'Sei qui', abrir: 'Apri' },
}

function Simbolo({ de }: { de: keyof typeof SIMBOLOS }) {
  const s = SIMBOLOS[de]
  return (
    <svg className="simbolo" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill={s.fondo} />
      <path d={s.d} fill="none" stroke="var(--topbar-text)" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter" />
      {s.punto && <circle cx="16" cy="16" r="3" fill="var(--topbar-text)" />}
    </svg>
  )
}

/* Tarjeta del título: símbolo del mapa, nombre y firma (la firma se oculta en móvil) */
export function TituloMapa({ mapa, titulo, lang }: { mapa: Mapa; titulo: string; lang: string }) {
  return (
    <div id="map-title-card">
      <Simbolo de={mapa} />
      <div>
        <h1 id="map-title">{titulo}</h1>
        <p id="map-title-firma">{(TEXTOS[lang] ?? TEXTOS.es).firma}</p>
      </div>
    </div>
  )
}

/* Primer bloque del menú: dice en qué mapa estás y lleva al otro */
export function MenuAtlas({ mapa, bajada, lang }: { mapa: Mapa; bajada: string; lang: string }) {
  const tx = TEXTOS[lang] ?? TEXTOS.es
  return (
    <nav className="atlas" aria-labelledby="atlas-nombre">
      <div className="atlas-cab"><Simbolo de="atlas" /><span id="atlas-nombre">Atlas de Relatos</span></div>
      <ul className="atlas-lista">
        {MAPAS.map(m => {
          const nombre = m.nombre[lang] ?? m.nombre.es
          return (
            <li key={m.id}>
              {m.id === mapa ? (
                <div className="atlas-fila aqui" aria-current="page">
                  <Simbolo de={m.id} />
                  <span className="atlas-nombre">{nombre}</span>
                  <span className="atlas-estado">{tx.aqui}</span>
                </div>
              ) : (
                <a className="atlas-fila" href={m.url}>
                  <Simbolo de={m.id} />
                  <span className="atlas-nombre">{nombre}</span>
                  <span className="atlas-estado">{tx.abrir} <span aria-hidden="true">→</span></span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
      <p className="atlas-bajada">{bajada}</p>
    </nav>
  )
}
