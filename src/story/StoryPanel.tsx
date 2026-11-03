import { useEffect, useRef } from 'react'
import type { Place } from '../types/place'
import type { Lang } from '../i18n'
import { t, LangContext } from '../i18n'
import { DrawerHeader } from '../panels/InfoCards'
import { sceneById, type Scene, type StoryJourneyId } from '../content/scenes'

/* Panel del modo relato: una escena por parada, avance manual (anterior /
 * siguiente). El flashback lleva etiqueta de texto + borde (no solo color). */
export function StoryPanel({ scene, idx, total, journey, place, onPrev, onNext, onClose, onBack, onSeePlace, onParallel, lang }: {
  onBack?: () => void
  scene: Scene
  idx: number
  total: number
  journey: StoryJourneyId
  place: Place | undefined
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  onSeePlace: (p: Place) => void
  onParallel: (sceneId: string) => void
  lang: Lang
}) {
  const parallel = scene.parallel ? sceneById(scene.parallel) : undefined
  const isFlash = scene.frame === 'flashback'
  const isFirst = idx === 0, isLast = idx === total - 1
  const titleRef = useRef<HTMLHeadingElement>(null)
  // Cada escena nueva lleva el foco a su título: lo anuncian los lectores de pantalla.
  useEffect(() => { titleRef.current?.focus({ preventScroll: true }) }, [scene.id])
  const journeyTitle = t(lang, journey === 'odiseo' ? 'story_odiseo' : 'story_telemaco')

  return (
    <LangContext.Provider value={lang}>
      <>
        <DrawerHeader title={`${t(lang, 'story_title')} · ${journeyTitle}`} onClose={onClose} onBack={onBack} />
        <div id="panel-body" className="panel-body-scroll story-body">
          <div className="story-progress">{t(lang, 'story_scene')} {idx + 1} {t(lang, 'of_word')} {total}</div>
          <div className="story-bar" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={idx + 1} aria-label={`${t(lang, 'story_scene')} ${idx + 1} ${t(lang, 'of_word')} ${total}`}>
            <div className="story-bar-fill" style={{ width: `${((idx + 1) / total) * 100}%` }} />
          </div>
          <div className={`story-card${isFlash ? ' flashback' : ''}`} key={scene.id}>
            {isFlash && <div className="story-flash-badge">{t(lang, 'story_flashback')}</div>}
            <h2 className="story-place" ref={titleRef} tabIndex={-1}>{place?.name ?? scene.placeId}</h2>
            {place?.coordNote && <div className="story-hypo">{t(lang, 'story_coord_hypo')}</div>}

            <blockquote className="story-quote">
              <p>«{scene.quote.text}»</p>
              <cite>{scene.quote.ref} · Segalá</cite>
            </blockquote>
            {scene.quote2 && (
              <blockquote className="story-quote story-quote2">
                <p>«{scene.quote2.text}»</p>
                <cite>{scene.quote2.ref} · Segalá</cite>
              </blockquote>
            )}

            <p className="story-narration">{scene.narration}</p>
            {scene.narrativeTime && (
              <div className="story-time"><span>{t(lang, 'story_time')}:</span> {scene.narrativeTime}</div>
            )}

            <div className="story-links">
              {place && <button className="story-link" onClick={() => onSeePlace(place)}>{t(lang, 'story_see_place')} →</button>}
              {parallel && (
                <button className="story-link" onClick={() => onParallel(parallel.id)}>
                  {t(lang, 'story_parallel')}: {t(lang, parallel.journey === 'odiseo' ? 'story_odiseo' : 'story_telemaco')} →
                </button>
              )}
            </div>
          </div>
        </div>
        <div id="panel-nav" className="story-nav">
          <button className="story-btn" onClick={onPrev} disabled={isFirst}>← {t(lang, 'story_prev')}</button>
          {isLast
            ? <button className="story-btn primary" onClick={onClose}>{t(lang, 'story_end')}</button>
            : <button className="story-btn primary" onClick={onNext}>{t(lang, 'story_next')} →</button>}
        </div>
      </>
    </LangContext.Provider>
  )
}
