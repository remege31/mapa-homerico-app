/* Componentes de presentación de los paneles (tarjetas y elementos de UI).
 * Solo reciben props; sin estado del contenedor. */
import { useId, type ReactNode } from 'react'
import type { Story, Character, Theme } from '../types/place'
import type { ParallelEvent } from '../content/parallelEvents'
import { TRADITIONS } from '../config'
import { useLang, t } from '../i18n'
import { isLinkable, refHref } from '../content/references'

export function Acc({ title, open, onToggle, children }: {
  title: string; open: boolean; onToggle: () => void; children: ReactNode
}) {
  const uid = useId()
  return (
    <div className="acc">
      <button type="button" className={`acc-h${open ? ' open' : ''}`} onClick={onToggle} aria-expanded={open} aria-controls={`${uid}-body`}>
        <span className="acc-title">{title}</span>
        <span className={`acc-ch${open ? ' open' : ''}`} aria-hidden="true">▼</span>
      </button>
      {open && <div className="acc-body" id={`${uid}-body`}>{children}</div>}
    </div>
  )
}

function Refs({ refs }: { refs: string[] }) {
  const lang = useLang()
  if (!refs.length) return null
  return (
    <div className="meta">
      <span className="ml">{t(lang, 'ref')}</span>
      {refs.map(r => isLinkable(r, lang)
        ? <a key={r} className="ref" href={refHref(r, lang)} target="_blank" rel="noopener noreferrer">{r}</a>
        : <span key={r} className="ref ref-plain">{r}</span>)}
    </div>
  )
}

export function StoryCard({ s }: { s: Story }) {
  return (
    <div className="story-card">
      <div className="story-head">
        <div className="story-title">{s.title}</div>
      </div>
      <div className="story-body">
        <p className="desc">{s.description}</p>
        <Refs refs={s.references} />
      </div>
    </div>
  )
}

export function CharacterCard({ c }: { c: Character }) {
  return (
    <div className="person-card">
      <div className="person-head">
        <div className="avatar">{c.name.slice(0, 1).toUpperCase()}</div>
        <div>
          <div className="pname">{c.name}</div>
          <div className="prole">{c.role}</div>
        </div>
      </div>
      <div className="story-body">
        <p className="desc">{c.description}</p>
        <Refs refs={c.references.slice(0, 3)} />
      </div>
    </div>
  )
}

export function ThemeCard({ th }: { th: Theme }) {
  const lang = useLang()
  return (
    <div className="myth-card">
      <div className="myth-head">
        <div className="myth-name">{th.name}</div>
        {TRADITIONS.length > 0 && (
          <div className="cb-row">
            {TRADITIONS.map(tr => (
              <div key={tr.key} className="cb-item">
                <div className={`cb ${th.appearsIn[tr.key] ? 'cb-on' : 'cb-off'}`}>{th.appearsIn[tr.key] ? '✓' : ''}</div>
                {t(lang, tr.labelKey)}
              </div>
            ))}
          </div>
        )}
      </div>
      {TRADITIONS.map(tr => {
        const v = th.views[tr.key]
        if (!v) return (
          <div key={tr.key} className="rel-block">
            <div className="rel-name">{t(lang, tr.labelKey)}</div>
            <div className="rel-na">{t(lang, 'no_aplica')}</div>
          </div>
        )
        return (
          <div key={tr.key} className="rel-block">
            <div className="rel-name">{t(lang, tr.labelKey)}</div>
            <div className="rel-desc">{v.description}</div>
            <div className="src">{v.primarySource}</div>
            {(v.differences || v.similarities) && (
              <div className="diff-row">
                {v.differences && <span className="diff-tag">{t(lang, 'diferencia')}: {v.differences.slice(0, 70)}</span>}
                {v.similarities && <span className="diff-tag">{t(lang, 'similitud')}: {v.similarities.slice(0, 70)}</span>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function EventCard({ e }: { e: ParallelEvent }) {
  return (
    <div className="civ-card">
      <div className="civ-head">
        <span className="civ-name">{e.actor}</span>
        <span className="civ-per">{e.historicalPeriod}</span>
      </div>
      <div className="civ-body">
        <div className="civ-event">{e.event}</div>
        <div className="civ-desc">{e.description}</div>
      </div>
    </div>
  )
}

export function HamburgerIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="20" height="2" rx="1" fill="currentColor" />
      <rect y="6" width="14" height="2" rx="1" fill="currentColor" />
      <rect y="12" width="17" height="2" rx="1" fill="currentColor" />
    </svg>
  )
}

/** Flecha ← fina, sin círculo: se entiende como «volver» a primera vista. */
export function BackArrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12H4" /><path d="M10 6l-6 6 6 6" />
    </svg>
  )
}

export function DrawerHeader({ title, onClose, onBack }: { title: string; onClose: () => void; onBack?: () => void }) {
  const lang = useLang()
  return (
    <div className="drawer-header">
      {onBack && <button className="drawer-close-btn drawer-back-btn" onClick={onBack} aria-label={t(lang, 'volver')}><BackArrow /></button>}
      <button className="drawer-close-btn" onClick={onClose} aria-label={t(lang, 'cerrar')}>✕</button>
      <span className="drawer-header-title">{title}</span>
    </div>
  )
}
