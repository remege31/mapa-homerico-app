import { useState } from 'react'
import type { Place, SelectedTerritory } from '../types/place'
import { getTerritoryName, getTerritoryCategory, getTerritoryInfo } from '../content/territories'
import { PARALLEL_EVENTS } from '../content/parallelEvents'
import type { Lang } from '../i18n'
import { t, LangContext } from '../i18n'
import { APP } from '../config'
import { Acc, EventCard, DrawerHeader } from './InfoCards'

/* Panel de territorio: categoría, período, descripción, lugares en la región,
 * pueblos y eventos paralelos de la época activa. */
export function TerritoryPanel({ territory, onClose, onBack, places, onSelectPlace, lang }: {
  onBack?: () => void
  territory: SelectedTerritory
  onClose: () => void
  places: Place[]
  onSelectPlace: (p: Place) => void
  lang: Lang
}) {
  const [eventsOpen, setEventsOpen] = useState(false)
  const c = territory.color
  const info = getTerritoryInfo(territory.nameEN)
  const events = PARALLEL_EVENTS.filter(e => e.periods.includes(territory.period))
  const byId = new Map(places.map(p => [p.id, p]))
  const placesList = info ? (info.places ?? []).map(id => byId.get(id)).filter((p): p is Place => !!p) : []
  const naturalList = info ? (info.natural ?? []).map(id => byId.get(id)).filter((p): p is Place => !!p) : []
  const divider = <div style={{ height: 0.5, background: 'var(--border)', margin: '14px 0' }} />

  return (
    <LangContext.Provider value={lang}>
      <>
        <DrawerHeader title={getTerritoryName(lang, territory.nameEN)} onClose={onClose} onBack={onBack} />
        <div style={{ height: 3, background: c, flexShrink: 0 }} />
        <div id="panel-body" className="panel-body-scroll">
          <div style={{ padding: '16px 16px 0' }}>
            {getTerritoryCategory(territory.nameEN) && (
              <div style={{ display: 'inline-block', background: `${c}22`, border: `1px solid ${c}66`, borderRadius: 4, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: c, marginBottom: 16, letterSpacing: '0.04em' }}>
                {getTerritoryCategory(territory.nameEN)}
              </div>
            )}

            {info?.description && (<>
              {divider}
              <div className="sec-label">{t(lang, 'terr_significado')}</div>
              <div style={{ fontSize: 12, color: 'var(--gray)', lineHeight: 1.65, fontFamily: 'var(--font)', borderLeft: `2px solid ${c}66`, paddingLeft: 10 }}>{info.description}</div>
            </>)}

            {(placesList.length > 0 || naturalList.length > 0) && (<>
              {divider}
              <div className="sec-label">{t(lang, 'terr_lugares')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 6 }}>
                {[...placesList, ...naturalList].map(l => (
                  <button key={l.id} onClick={() => { onSelectPlace(l); onClose() }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--surface-1)', border: '0.5px solid var(--border)', borderRadius: 6, cursor: 'pointer', fontSize: 12, color: 'var(--ink)', textAlign: 'left' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: l.type === 'nature' ? 1 : '50%', background: l.type === 'nature' ? '#2E5F8A' : '#6B6060', flexShrink: 0 }} />
                      {l.name}
                    </span>
                    <span style={{ color: c, fontSize: 13, opacity: 0.85 }}>→</span>
                  </button>
                ))}
              </div>
            </>)}

            {info?.peoples && info.peoples.length > 0 && (<>
              {divider}
              <div className="sec-label">{t(lang, 'terr_pueblos')}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {info.peoples.map(p => (
                  <span key={p} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: 'var(--surface-1)', border: '0.5px solid var(--border)', color: 'var(--gray)' }}>{p}</span>
                ))}
              </div>
            </>)}

            {events.length > 0 && (<>
              {divider}
              <Acc title={t(lang, 'acc_eventos')} open={eventsOpen} onToggle={() => setEventsOpen(o => !o)}>
                {events.map(e => <EventCard key={e.id} e={e} />)}
              </Acc>
            </>)}

            <div style={{ marginTop: 20, marginBottom: 4, padding: '10px 12px', background: 'var(--surface-1)', borderRadius: 6, fontSize: 11, color: 'var(--gray)', lineHeight: 1.55 }}>
              {t(lang, 'terr_src_pre')} {t(lang, 'terr_src_post')}
            </div>
          </div>
        </div>
        <div id="panel-nav"><span className="nav-note">{APP.brand}</span></div>
      </>
    </LangContext.Provider>
  )
}
