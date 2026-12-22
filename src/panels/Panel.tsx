import { useState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { Place } from '../types/place'
import type { Lang } from '../i18n'
import { t, LangContext } from '../i18n'
import { APP, STATUS_BY_ID } from '../config'
import { glossaryFor, type GlossaryId } from '../content/glossaryLinks'
import { Acc, StoryCard, CharacterCard, ThemeCard, DrawerHeader } from './InfoCards'

/* Panel de lugar: ficha geográfica siempre visible + acordeones exclusivos de
 * Historias / Personajes / Contexto (uno abierto a la vez). */
export function Panel({ place, onClose, onBack, onGlossary, lang }: { place: Place; onClose: () => void; onBack?: () => void; onGlossary?: (k: GlossaryId) => void; lang: Lang }) {
  const [openAcc, setOpenAcc] = useState(-1)
  const [showFade, setShowFade] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) setShowFade(el.scrollHeight > el.clientHeight)
  }, [openAcc])

  const handleScroll = () => {
    const el = bodyRef.current
    if (!el) return
    setShowFade(!(el.scrollHeight - el.scrollTop - el.clientHeight < 10))
  }

  const toggle = (i: number) => setOpenAcc(prev => (prev === i ? -1 : i))
  const typeLabel = place.type === 'place' ? t(lang, 'tipo_ciudad')
    : place.type === 'territory' ? t(lang, 'tipo_territorio')
    : place.pinType === 'mar' ? t(lang, 'tipo_mar') : t(lang, 'tipo_natural')
  const altitude = typeof place.altitude === 'number' ? `${place.altitude} m` : place.altitude
  const ctx = place.culturalContext
  const isSea = place.pinType === 'mar'
  const gloss = glossaryFor(place)

  return (
    <LangContext.Provider value={lang}>
      <>
        <DrawerHeader title={place.name} onClose={onClose} onBack={onBack} />
        <div className="drawer-fade-wrap"><div id="panel-body" className="panel-body-scroll" ref={bodyRef} onScroll={handleScroll}>

          {place.status && STATUS_BY_ID[place.status] && (
            <div className="status-badge">
              <span className={`status-swatch fill-${STATUS_BY_ID[place.status].fill}`} aria-hidden="true" style={{ background: STATUS_BY_ID[place.status].color, ['--sw-bd']: STATUS_BY_ID[place.status].colorSelected } as CSSProperties} />
              <span className="status-badge-label">{t(lang, `status_${place.status}`)}</span>
            </div>
          )}

          {ctx && (
            <div className="ctx-top">
              <div className="sec-label" style={{ marginTop: 0 }}>{t(lang, 'ctx_lugar')}</div>
              <div className="ctx-block">{ctx.context}</div>
              {ctx.themes.length > 0 && (<>
                <div className="sec-label">{t(lang, 'mitos_persp')}</div>
                {ctx.themes.map(th => <ThemeCard key={th.id} th={th} />)}
              </>)}
            </div>
          )}

          {(place.passages ?? []).length > 0 && (
            <div className="passage-block">
              {place.passages!.map((p, i) => (
                <blockquote key={i} className="passage">
                  <p className="passage-quote">«{p.quote}»</p>
                  <cite className="passage-cite">{p.epithet ? `${p.epithet} · ` : ''}{t(lang, `corpus_${p.corpus}`)} {p.ref} · {t(lang, 'passage_by')} {p.translator}</cite>
                </blockquote>
              ))}
            </div>
          )}

          {isSea ? (
            <div className="sea-flat">
              <div className="sec-label">{t(lang, 'acc_lugar')}</div>
            <div className="grid2">
              <div><div className="gl">{t(lang, 'fld_altitud')}</div><div className="gv">{altitude}</div></div>
              <div><div className="gl">{t(lang, 'fld_tipo')}</div><div className="gv">{typeLabel}</div></div>
            </div>
            <div className="sec-label" style={{ marginTop: 0 }}>{t(lang, 'fld_clima')}</div>
            <p className="desc">{place.climate}</p>
            <div className="sec-label">{t(lang, 'fld_geografia')}</div>
            <p className="desc">{place.geoDescription}</p>
            <div className="sec-label">{t(lang, 'fld_importancia')}</div>
            <p className="desc">{place.strategicImportance}</p>
            {(place.resources ?? []).length > 0 && (<>
              <div className="sec-label">{t(lang, 'fld_recursos')}</div>
              <ul className="resource-list">{place.resources.map(r => <li key={r}>{r}</li>)}</ul>
            </>)}
            {(place.otherInhabitants ?? []).length > 0 && (<>
              <div className="sec-label">{t(lang, 'fld_habitantes')}</div>
              <div className="hab-list">
                {place.otherInhabitants.map((h, i) => (
                  <div key={h.id} className="hab-row" style={i === place.otherInhabitants.length - 1 ? { borderBottom: 'none' } : {}}>
                    <div className="hab-name">{h.name}</div>
                    <div className="hab-desc">{h.description}</div>
                  </div>
                ))}
              </div>
            </>)}
            {place.notes && <p style={{ fontSize: 12, color: 'var(--gray)', marginTop: 12, fontStyle: 'italic' }}>{place.notes}</p>}
            </div>
          ) : (<>
          <Acc title={t(lang, 'acc_lugar')} open={openAcc === 0} onToggle={() => toggle(0)}>
            <div className="grid2">
              <div><div className="gl">{t(lang, 'fld_altitud')}</div><div className="gv">{altitude}</div></div>
              <div><div className="gl">{t(lang, 'fld_tipo')}</div><div className="gv">{typeLabel}</div></div>
            </div>
            <div className="sec-label" style={{ marginTop: 0 }}>{t(lang, 'fld_clima')}</div>
            <p className="desc">{place.climate}</p>
            <div className="sec-label">{t(lang, 'fld_geografia')}</div>
            <p className="desc">{place.geoDescription}</p>
            <div className="sec-label">{t(lang, 'fld_importancia')}</div>
            <p className="desc">{place.strategicImportance}</p>
            {(place.resources ?? []).length > 0 && (<>
              <div className="sec-label">{t(lang, 'fld_recursos')}</div>
              <ul className="resource-list">{place.resources.map(r => <li key={r}>{r}</li>)}</ul>
            </>)}
            {(place.otherInhabitants ?? []).length > 0 && (<>
              <div className="sec-label">{t(lang, 'fld_habitantes')}</div>
              <div className="hab-list">
                {place.otherInhabitants.map((h, i) => (
                  <div key={h.id} className="hab-row" style={i === place.otherInhabitants.length - 1 ? { borderBottom: 'none' } : {}}>
                    <div className="hab-name">{h.name}</div>
                    <div className="hab-desc">{h.description}</div>
                  </div>
                ))}
              </div>
            </>)}
            {place.notes && <p style={{ fontSize: 12, color: 'var(--gray)', marginTop: 12, fontStyle: 'italic' }}>{place.notes}</p>}
          </Acc>
          <Acc title={t(lang, 'acc_historias')} open={openAcc === 1} onToggle={() => toggle(1)}>
            {place.stories.length > 0 ? place.stories.map(s => <StoryCard key={s.id} s={s} />)
              : <p className="desc" style={{ opacity: 0.5 }}>{t(lang, 'no_historias')}</p>}
          </Acc>

          <Acc title={t(lang, 'acc_personajes')} open={openAcc === 2} onToggle={() => toggle(2)}>
            {place.characters.length > 0 ? place.characters.map(c => <CharacterCard key={c.id} c={c} />)
              : <p className="desc" style={{ opacity: 0.5 }}>{t(lang, 'no_personajes')}</p>}
          </Acc>

          </>)}

          {place.pleiades_id && (
            <a className="pleiades-link" href={`https://pleiades.stoa.org/places/${place.pleiades_id}`} target="_blank" rel="noopener noreferrer">
              {t(lang, 'pleiades_link')} <span aria-hidden="true">↗</span><span className="sr-only"> ({t(lang, 'opens_new')})</span>
            </a>
          )}

          {gloss && onGlossary && (
            <button type="button" className="gloss-link" onClick={() => onGlossary(gloss)}>
              {t(lang, 'gloss_more')}: {t(lang, gloss === 'sea' ? 'sea_glossary' : 'wind_glossary')} →
            </button>
          )}

        </div>
          {showFade && <div className="panel-scroll-fade" />}
        </div>
        <div id="panel-nav"><span className="nav-note">{APP.brand}</span></div>
      </>
    </LangContext.Provider>
  )
}
