import { Fragment } from 'react'
import type { RefObject } from 'react'
import { PERIODS, DEFAULT_PERIOD } from '../content/periods'
import { CORPORA } from '../config'
import type { Lang } from '../i18n'
import { t, periodName, periodRange, periodAncla } from '../i18n'

/* Línea de tiempo inferior: marca por período en orden. El período 'all'
 * (DEFAULT_PERIOD) actúa como reset. Los períodos fuera del corpus activo se
 * atenúan. Si hay >1 corpus, se dibuja un divisor visual entre grupos. */
export function Timeline({ activeId, onSelect, isDisabled, resetRef, lang }: {
  activeId: string
  onSelect: (id: string) => void
  isDisabled: (p: typeof PERIODS[number]) => boolean
  resetRef?: RefObject<HTMLButtonElement | null>
  lang: Lang
}) {
  const eras = PERIODS.filter(p => p.id !== DEFAULT_PERIOD)
  const secondCorpus = CORPORA.length > 1 ? CORPORA[1].id : null

  return (
    <div id="timeline-ctl" role="group" aria-label={t(lang, 'eras_aria')}>
      <div className="timeline-card">
        <button ref={resetRef} type="button"
          className={`tl-reset${activeId === DEFAULT_PERIOD ? ' active' : ''}`}
          aria-pressed={activeId === DEFAULT_PERIOD}
          onClick={() => onSelect(DEFAULT_PERIOD)}
          title={t(lang, 'all_eras_title')}>
          {t(lang, 'all_eras')}
        </button>
        <div className="tl-track">
          {eras.map((p, i) => {
            const disabled = isDisabled(p)
            const selected = p.id === activeId
            const isSecond = secondCorpus !== null && p.group === secondCorpus
            const prev = eras[i - 1]
            const boundary = prev && prev.group !== p.group && isSecond
            return (
              <Fragment key={p.id}>
                {boundary && <span className="tl-boundary" aria-hidden="true" />}
                <button type="button"
                  className={`tl-node${selected ? ' selected' : ''}${disabled ? ' dimmed' : ''}${isSecond ? ' nt' : ''}`}
                  aria-pressed={selected} disabled={disabled}
                  onClick={() => onSelect(p.id)}
                  title={disabled ? t(lang, 'era_disabled')
                    : `${periodRange(lang, p.id)}${periodAncla(lang, p.id) ? ' · ' + periodAncla(lang, p.id) : ''}`}>
                  <span className="tl-dot" aria-hidden="true" />
                  <span className="tl-node-name">{periodName(lang, p.id)}</span>
                  <span className="tl-node-range">{periodRange(lang, p.id)}</span>
                </button>
              </Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}
