import { useState, useEffect } from 'react'
import type { Place, SelectedRoute } from '../types/place'
import type { Lang } from '../i18n'
import { t, LangContext } from '../i18n'
import { APP } from '../config'
import { MenuAtlas } from '../atlas'
import { getTerritoryName } from '../content/territories'
import { DrawerHeader } from '../panels/InfoCards'
import { scenesOf, type StoryJourneyId } from '../content/scenes'
import { CREDITS } from '../content/credits'
import { norm } from '../utils/norm'
import type { GlossaryId } from '../content/glossaryLinks'


/* Iconos de sección (decorativos; el título ya nombra la sección). */
function MenuIcon({ k }: { k: 'story' | 'index' | 'gloss' | 'map' }) {
  const d = {
    story: 'M4 5.5C4 5.2 4.2 5 4.5 5H10c1 0 2 .4 2 1.5V19c0-.8-1-1.5-2-1.5H4.5a.5.5 0 0 1-.5-.5V5.5zM20 5.5c0-.3-.2-.5-.5-.5H14c-1 0-2 .4-2 1.5V19c0-.8 1-1.5 2-1.5h5.5c.3 0 .5-.2.5-.5V5.5z',
    index: 'M5 6h14M5 12h14M5 18h14',
    gloss: 'M6 19 12 5l6 14M8.5 14h7',
    map: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5 5-2z',
  }[k]
  return <svg className="menu-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
}

function SectionLabel({ k, children }: { k: 'story' | 'index' | 'gloss' | 'map'; children: string }) {
  return <div className="menu-section-label"><MenuIcon k={k} />{children}</div>
}

/* Menú lateral: acceso a la última consulta, índice navegable
 * (lugares / personajes-rutas / territorios) y sección "Acerca del proyecto". */
export function MenuNav({ lastPlace, onGoToPlace, onClose, onShowWelcome, places, routes, territories, onSelectPlace, onSelectRoute, onSelectTerritory, onStartStory, onBack, glossReq, lang }: {
  lastPlace: Place | null
  onGoToPlace: () => void
  onClose: () => void
  onShowWelcome: () => void
  places: Place[]
  routes: SelectedRoute[]
  territories: { nameLocal: string; nameEN: string }[]
  onSelectPlace: (p: Place) => void
  onSelectRoute: (r: SelectedRoute) => void
  onSelectTerritory: (nameEN: string, nameLocal: string) => void
  onStartStory: (journey: StoryJourneyId, idx: number) => void
  onBack?: () => void
  glossReq?: { k: GlossaryId; n: number } | null
  lang: Lang
}) {
  const [open, setOpen] = useState<null | 'about' | 'credits' | 'sea' | 'wind'>(null)
  const [openIdx, setOpenIdx] = useState<null | 'story' | 'places' | 'routes' | 'territories'>(null)
  const [storyJ, setStoryJ] = useState<StoryJourneyId>('odiseo')
  const [filter, setFilter] = useState('')
  const toggleIdx = (k: typeof openIdx) => { setFilter(''); setOpenIdx(prev => (prev === k ? null : k)) }
  const q = norm(filter.trim())
  const match = (name: string) => !q || norm(name).includes(q)
  const filterBox = (count: number) => (
    <div className="idx-filter">
      <input type="search" value={filter} onChange={e => setFilter(e.target.value)} placeholder={t(lang, 'idx_filter_ph')} aria-label={t(lang, 'idx_filter_ph')} />
      <div className="idx-filter-n" aria-live="polite">{q ? `${count} ${t(lang, 'idx_results')}` : ''}</div>
    </div>
  )
  // Pedido desde una ficha: abre el glosario indicado y lo trae a la vista.
  const [prevGlossReq, setPrevGlossReq] = useState(glossReq)
  if (glossReq !== prevGlossReq) {
    setPrevGlossReq(glossReq)
    if (glossReq) { setOpen(glossReq.k); setOpenIdx(null) }
  }
  useEffect(() => {
    if (!glossReq) return
    const id = requestAnimationFrame(() => document.getElementById(`gloss-${glossReq.k}`)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [glossReq])
  const territoriesOrd = [...territories].sort((a, b) => a.nameLocal.localeCompare(b.nameLocal))
  const placesOrd = [...places].sort((a, b) => a.name.localeCompare(b.name))
  const displayPlace = lastPlace?.name ?? '—'
  const labelPrefix = lastPlace ? t(lang, 'last_query') : t(lang, 'explore')

  return (
    <LangContext.Provider value={lang}>
      <>
        <DrawerHeader title={t(lang, 'app_title')} onClose={onClose} onBack={onBack} />
        <div id="panel-body" className="panel-body-scroll">
          <MenuAtlas mapa="homerico" bajada={t(lang, APP.tagKey)} lang={lang} />
          {lastPlace && (
            <button className="menu-last-place" onClick={onGoToPlace}>
              <span className="menu-last-text"><em>{labelPrefix}</em><strong>{displayPlace}</strong></span>
              <span className="menu-last-arrow">→</span>
            </button>
          )}

          <SectionLabel k="story">{t(lang, 'story_index')}</SectionLabel>
          {(['odiseo', 'telemaco'] as const).map(j => {
            const list = scenesOf(j)
            const isOpen = openIdx === 'story' && storyJ === j
            return (
              <div className={`journey-card ${j}`} key={j}>
                <h2 className="journey-title">{t(lang, j === 'odiseo' ? 'story_odiseo' : 'story_telemaco')}</h2>
                <p className="journey-meta">{list.length} {t(lang, 'story_scenes_word')}</p>
                <button className="journey-start" onClick={() => onStartStory(j, 0)}>{t(lang, 'story_start')} →</button>
                <button className="journey-toggle" aria-expanded={isOpen} onClick={() => { setStoryJ(j); setFilter(''); setOpenIdx(isOpen ? null : 'story') }}>
                  {t(lang, isOpen ? 'story_hide_scenes' : 'story_show_scenes')} <span aria-hidden="true">{isOpen ? '˄' : '˅'}</span>
                </button>
                {isOpen && (
                  <div className="idx-list journey-list">
                    <p className="story-idx-note">{t(lang, j === 'odiseo' ? 'story_note_odiseo' : 'story_note_telemaco')}</p>
                    {list.map((sc, i) => {
                      const fi = list.findIndex(x => x.frame === 'flashback')
                      const grp = j !== 'odiseo' ? '' : sc.frame === 'flashback' ? 'flash' : i < fi ? 'pre' : 'post'
                      const prevGrp = i === 0 || j !== 'odiseo' ? '' : list[i - 1].frame === 'flashback' ? 'flash' : i - 1 < fi ? 'pre' : 'post'
                      return (
                        <div key={sc.id}>
                          {grp && grp !== prevGrp && <div className="story-idx-grp">{t(lang, `story_grp_${grp}`)}</div>}
                          <button className="idx-item" onClick={() => onStartStory(j, i)}>
                            {i + 1}. {placesOrd.find(p => p.id === sc.placeId)?.name ?? sc.placeId}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          <SectionLabel k="index">{t(lang, 'index')}</SectionLabel>
          <div className="menu-list">
            <div className="acc">
              <button type="button" className={`acc-h${openIdx === 'places' ? ' open' : ''}`} aria-expanded={openIdx === 'places'} onClick={() => toggleIdx('places')}>
                <span className="acc-title">{t(lang, 'places')} <span className="idx-count">{placesOrd.length}</span></span>
                <span aria-hidden="true" className={`acc-ch${openIdx === 'places' ? ' open' : ''}`}>▼</span>
              </button>
              {openIdx === 'places' && (
                <div className="acc-body idx-list">
                  {filterBox(placesOrd.filter(l => match(l.name)).length)}
                  {placesOrd.filter(l => match(l.name)).map(l => <button key={l.id} className="idx-item" onClick={() => onSelectPlace(l)}>{l.name}</button>)}
                </div>
              )}
            </div>
            <div className="acc">
              <button type="button" className={`acc-h${openIdx === 'routes' ? ' open' : ''}`} aria-expanded={openIdx === 'routes'} onClick={() => toggleIdx('routes')}>
                <span className="acc-title">{t(lang, 'chars_routes')} <span className="idx-count">{routes.length}</span></span>
                <span aria-hidden="true" className={`acc-ch${openIdx === 'routes' ? ' open' : ''}`}>▼</span>
              </button>
              {openIdx === 'routes' && (
                <div className="acc-body idx-list">
                  {filterBox(routes.filter(r => match(r.name)).length)}
                  {routes.map((r, i) => match(r.name) && <button key={r.characterId + '-' + i} className="idx-item" onClick={() => onSelectRoute(r)}>{r.name}</button>)}
                </div>
              )}
            </div>
            <div className="acc">
              <button type="button" className={`acc-h${openIdx === 'territories' ? ' open' : ''}`} aria-expanded={openIdx === 'territories'} onClick={() => toggleIdx('territories')}>
                <span className="acc-title">{t(lang, 'territories')} <span className="idx-count">{territoriesOrd.length}</span></span>
                <span aria-hidden="true" className={`acc-ch${openIdx === 'territories' ? ' open' : ''}`}>▼</span>
              </button>
              {openIdx === 'territories' && (
                <div className="acc-body idx-list">
                  {filterBox(territoriesOrd.filter(tr => match(getTerritoryName(lang, tr.nameEN))).length)}
                  {territoriesOrd.filter(tr => match(getTerritoryName(lang, tr.nameEN))).map(tr => <button key={tr.nameEN} className="idx-item" onClick={() => onSelectTerritory(tr.nameEN, tr.nameLocal)}>{getTerritoryName(lang, tr.nameEN)}</button>)}
                </div>
              )}
            </div>
          </div>

          <SectionLabel k="gloss">{t(lang, 'glossaries')}</SectionLabel>
          <div className="menu-list">
            <div className="acc" id="gloss-sea">
              <button type="button" className={`acc-h${open === 'sea' ? ' open' : ''}`} aria-expanded={open === 'sea'} onClick={() => setOpen(prev => (prev === 'sea' ? null : 'sea'))}>
                <span className="acc-title">{t(lang, 'sea_glossary')}</span>
                <span aria-hidden="true" className={`acc-ch${open === 'sea' ? ' open' : ''}`}>▼</span>
              </button>
              {open === 'sea' && (
                <div className="acc-body">
                  <div style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--ink)', fontFamily: 'var(--font)' }}>
                    <p style={{ margin: '0 0 8px', fontStyle: 'italic' }}>{t(lang, 'sea_intro')}</p>
                    {([['sea_1_l', 'sea_1_d'], ['sea_2_l', 'sea_2_d'], ['sea_3_l', 'sea_3_d'], ['sea_4_l', 'sea_4_d'], ['sea_5_l', 'sea_5_d'], ['sea_6_l', 'sea_6_d'], ['sea_7_l', 'sea_7_d'], ['sea_8_l', 'sea_8_d'], ['sea_9_l', 'sea_9_d']] as const).map(([lk, dk]) => (
                      <p key={lk} style={{ margin: '0 0 6px' }}><strong>{t(lang, lk)}</strong> — {t(lang, dk)}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="acc" id="gloss-wind">
              <button type="button" className={`acc-h${open === 'wind' ? ' open' : ''}`} aria-expanded={open === 'wind'} onClick={() => setOpen(prev => (prev === 'wind' ? null : 'wind'))}>
                <span className="acc-title">{t(lang, 'wind_glossary')}</span>
                <span aria-hidden="true" className={`acc-ch${open === 'wind' ? ' open' : ''}`}>▼</span>
              </button>
              {open === 'wind' && (
                <div className="acc-body">
                  <div style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--ink)', fontFamily: 'var(--font)' }}>
                    <p style={{ margin: '0 0 8px', fontStyle: 'italic' }}>{t(lang, 'wind_intro')}</p>
                    {([['wind_1_l', 'wind_1_d'], ['wind_2_l', 'wind_2_d'], ['wind_3_l', 'wind_3_d'], ['wind_4_l', 'wind_4_d'], ['wind_5_l', 'wind_5_d'], ['wind_6_l', 'wind_6_d'], ['wind_7_l', 'wind_7_d']] as const).map(([lk, dk]) => (
                      <p key={lk} style={{ margin: '0 0 6px' }}><strong>{t(lang, lk)}</strong> — {t(lang, dk)}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <SectionLabel k="map">{t(lang, 'the_map')}</SectionLabel>
          <div className="menu-list">
            <div className="acc">
              <button type="button" className={`acc-h${open === 'about' ? ' open' : ''}`} aria-expanded={open === 'about'} onClick={() => setOpen(prev => (prev === 'about' ? null : 'about'))}>
                <span className="acc-title">{t(lang, 'about')}</span>
                <span aria-hidden="true" className={`acc-ch${open === 'about' ? ' open' : ''}`}>▼</span>
              </button>
              {open === 'about' && (
                <div className="acc-body">
                  <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--ink)', fontFamily: 'var(--font)', margin: 0 }}>{t(lang, 'about_p1')}</p>
                </div>
              )}
            </div>
            <div className="acc">
              <button type="button" className={`acc-h${open === 'credits' ? ' open' : ''}`} aria-expanded={open === 'credits'} onClick={() => setOpen(prev => (prev === 'credits' ? null : 'credits'))}>
                <span className="acc-title">{t(lang, 'credits')}</span>
                <span aria-hidden="true" className={`acc-ch${open === 'credits' ? ' open' : ''}`}>▼</span>
              </button>
              {open === 'credits' && (
                <div className="acc-body">
                  <div className="credits">
                    <p className="credits-intro">{t(lang, 'cred_intro')}</p>
                    {CREDITS.map(c => (
                      <p key={c.l} className="credits-item">
                        <strong>{t(lang, c.l)}.</strong> {t(lang, c.d)}
                        {c.links && (
                          <span className="credits-links">
                            {c.links.map(a => <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer">{a.label}</a>)}
                          </span>
                        )}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="menu-item" onClick={onShowWelcome} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span>{t(lang, 'how_to')}</span>
              <span aria-hidden="true" style={{ color: 'var(--terra)' }}>→</span>
            </button>
          </div>
        </div>
        <div id="panel-nav"><span className="nav-note">{APP.brand}</span></div>
      </>
    </LangContext.Provider>
  )
}
