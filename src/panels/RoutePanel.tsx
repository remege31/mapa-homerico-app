import type { Place, SelectedRoute } from '../types/place'
import { WAYPOINTS } from '../content/waypoints'
import { haversineKm } from '../utils/geo'
import type { Lang } from '../i18n'
import { t, LangContext } from '../i18n'
import { APP } from '../config'
import { isLinkable, refHref } from '../content/references'
import { DrawerHeader } from './InfoCards'
import { textoLegible, FONDOS_FICHA } from '../utils/contraste'
import { scenesOf, STORY_JOURNEY_BY_ROUTE } from '../content/scenes'

/* Panel de ruta: cabecera del personaje, navegador de viajes (si hay varios),
 * timeline de paradas clicables y distancias aproximadas (haversine). */
export function RoutePanel({ route, places, onClose, onBack, onSelectPlace, activeJourneyIdx, onNavigateJourney, lang }: {
  onBack?: () => void
  route: SelectedRoute
  places: Place[]
  onClose: () => void
  onSelectPlace: (p: Place) => void
  activeJourneyIdx: number
  onNavigateJourney: (idx: number) => void
  lang: Lang
}) {
  const placeMap = new Map(places.map(p => [p.id, p]))
  const journeys = route.journeys
  const hasJourneys = journeys && journeys.length > 1
  const current = hasJourneys ? journeys[activeJourneyIdx] : null
  const stops = current ? current.route : route.route
  const refs = current?.references?.length ? current.references : route.references

  const coordOf = (id: string): [number, number] | null => {
    const p = placeMap.get(id)
    if (p) return [p.lat, p.lng]
    return WAYPOINTS[id] ?? null
  }
  const segKm: (number | null)[] = []
  let totalKm = 0
  for (let i = 1; i < stops.length; i++) {
    const a = coordOf(stops[i - 1]), b = coordOf(stops[i])
    if (a && b) { const d = haversineKm(a, b); segKm[i - 1] = d; totalKm += d } else segKm[i - 1] = null
  }
  const totalKmRound = Math.round(totalKm / 10) * 10
  const kmTitle = t(lang, 'km_title')
  // Tiempo de relato por parada (modo relato): una escena se consume una sola vez.
  const storyJ = current?.name ? STORY_JOURNEY_BY_ROUTE[current.name] : undefined
  const timeLeft = storyJ ? scenesOf(storyJ).filter(sc => sc.narrativeTime) : []
  const timeAt: (string | undefined)[] = stops.map(id => {
    const i = timeLeft.findIndex(sc => sc.placeId === id)
    return i >= 0 ? timeLeft.splice(i, 1)[0].narrativeTime : undefined
  })

  /* texto en el color de la ruta, oscurecido lo justo para leerse sobre la ficha */
  const colorTexto = textoLegible(route.color, FONDOS_FICHA)

  return (
    <LangContext.Provider value={lang}>
      <>
        <DrawerHeader title={`${t(lang, 'route_of')} ${route.name}`} onClose={onClose} onBack={onBack} />
        <div style={{ height: 3, background: route.color, flexShrink: 0 }} />
        <div id="panel-body" className="panel-body-scroll">

          <div className="person-head" style={{ paddingBottom: 12, borderBottom: '1px solid var(--divider)', marginBottom: 0 }}>
            <div className="avatar">{route.name.slice(0, 1).toUpperCase()}</div>
            <div>
              <div className="pname">{route.name}</div>
              <div className="prole" style={{ color: colorTexto }}>{route.role}</div>
            </div>
          </div>

          {totalKmRound > 0 && (
            <div title={kmTitle} style={{ display: 'flex', alignItems: 'baseline', gap: 6, padding: '10px 0 2px' }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>≈ {totalKmRound} km</span>
              <span style={{ fontSize: 12, color: 'var(--gray)' }}>· {stops.length} {t(lang, 'stops')}</span>
            </div>
          )}

          {hasJourneys && (
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--divider)', background: 'var(--surface-1)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4 }}>
                {t(lang, 'journey').toUpperCase()} {activeJourneyIdx + 1} {t(lang, 'of_word').toUpperCase()} {journeys.length}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)', flex: 1 }}>{current?.name}</div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button aria-label={t(lang, 'prev_journey')} onClick={() => onNavigateJourney(Math.max(0, activeJourneyIdx - 1))} disabled={activeJourneyIdx === 0}
                    style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--divider)', background: 'var(--surface-2)', cursor: activeJourneyIdx === 0 ? 'default' : 'pointer', fontSize: 12, color: 'var(--ink)', opacity: activeJourneyIdx === 0 ? 0.3 : 1 }}>←</button>
                  <button aria-label={t(lang, 'next_journey')} onClick={() => onNavigateJourney(Math.min(journeys.length - 1, activeJourneyIdx + 1))} disabled={activeJourneyIdx === journeys.length - 1}
                    style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--divider)', background: 'var(--surface-2)', cursor: activeJourneyIdx === journeys.length - 1 ? 'default' : 'pointer', fontSize: 12, color: 'var(--ink)', opacity: activeJourneyIdx === journeys.length - 1 ? 0.3 : 1 }}>→</button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginTop: 7 }}>
                {journeys.map((v, i) => (
                  <button key={i} type="button" className="journey-dot" onClick={() => onNavigateJourney(i)}
                    aria-label={`${t(lang, 'journey')} ${i + 1} ${t(lang, 'of_word')} ${journeys.length}: ${v.name}`} aria-current={i === activeJourneyIdx ? 'true' : undefined}>
                    <span style={{ width: i === activeJourneyIdx ? 16 : 8, background: i === activeJourneyIdx ? route.color : undefined }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {route.description && !hasJourneys && <p className="desc" style={{ marginBottom: 14, marginTop: 12 }}>{route.description}</p>}

          <div className="sec-label" style={{ marginTop: 14 }}>{t(lang, 'paradas')}</div>
          <div style={{ position: 'relative', paddingLeft: 32, marginTop: 10 }}>
            <div style={{ position: 'absolute', left: 12, top: 10, bottom: 10, width: 2, background: `linear-gradient(to bottom, ${route.color}, ${route.color}30)`, borderRadius: 1 }} />
            {stops.map((id, i) => {
              const place = placeMap.get(id)
              const isLast = i === stops.length - 1
              const importance = place?.strategicImportance
              const snippet = importance && importance.length > 80 ? importance.slice(0, 80) + '…' : importance
              const truncated = importance ? importance.length > 80 : false
              return (
                <div key={id + i} style={{ position: 'relative', paddingBottom: isLast ? 4 : 16 }}>
                  <div style={{ position: 'absolute', left: -29, top: 0, width: 20, height: 20, borderRadius: '50%', background: route.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', lineHeight: 1 }}>{i + 1}</span>
                  </div>
                  {place ? (
                    <button onClick={() => onSelectPlace(place)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: colorTexto, textDecoration: 'underline', textDecorationColor: `${route.color}44`, textUnderlineOffset: '2px', textAlign: 'left', fontFamily: 'inherit' }}>{place.name}</button>
                  ) : (
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{id}</div>
                  )}
                  {timeAt[i] && <div style={{ fontSize: 12, color: 'var(--terra)', marginTop: 3 }}>{t(lang, 'story_time')}: {timeAt[i]}</div>}
                  {snippet && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.45 }}>{snippet}</div>}
                  {place && (
                    <button onClick={() => onSelectPlace(place)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 12, color: colorTexto, fontFamily: 'inherit', marginTop: 4 }}>
                      {truncated ? t(lang, 'leer_mas') : t(lang, 'ver_lugar')}
                    </button>
                  )}
                  {!isLast && segKm[i] != null && (
                    <div title={kmTitle} style={{ fontSize: 12, color: 'var(--gray)', marginTop: 8 }}>≈ {Math.max(5, Math.round((segKm[i] as number) / 5) * 5)} km</div>
                  )}
                </div>
              )
            })}
          </div>

          {refs.length > 0 && (
            <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--divider)' }}>
              <div className="sec-label">{t(lang, 'referencias')}</div>
              <div className="meta" style={{ paddingBottom: 12 }}>
                {refs.map(r => isLinkable(r, lang)
                  ? <a key={r} className="ref" href={refHref(r, lang)} target="_blank" rel="noopener noreferrer">{r}</a>
                  : <span key={r} className="ref ref-plain">{r}</span>)}
              </div>
            </div>
          )}
        </div>
        <div id="panel-nav"><span className="nav-note">{APP.brand}</span></div>
      </>
    </LangContext.Provider>
  )
}
