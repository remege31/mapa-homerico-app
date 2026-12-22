import { useState, useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { MapView } from './map/MapView'
import { Timeline } from './ui/Timeline'
import { Panel } from './panels/Panel'
import { MenuNav } from './ui/MenuNav'
import { RoutePanel } from './panels/RoutePanel'
import { TerritoryPanel } from './panels/TerritoryPanel'
import { HamburgerIcon, BackArrow } from './panels/InfoCards'
import { StoryPanel } from './story/StoryPanel'
import { useIsMobile } from './ui/useIsMobile'
import { norm } from './utils/norm'
import type { GlossaryId } from './content/glossaryLinks'
import { useStory } from './story/useStory'
import type { StoryJourneyId } from './content/scenes'
import type { Place, SelectedRoute, SelectedTerritory } from './types/place'
import { routeColor } from './content/routeColors'
import { ROUTE_GROUPS } from './content/routeGroups'
import { getTerritoryCategory, getTerritoryColor, getTerritoryName, TERRITORY_SEARCH_LIST } from './content/territories'
import { PERIODS, DEFAULT_PERIOD, periodGroup } from './content/periods'
import { initLang, saveLang, t, setCurrentLang, type Lang } from './i18n'
import {
  APP, LANGS, DEFAULT_LANG, STORAGE_PREFIX, CORPORA, DEFAULT_CORPUS, LAYERS, STATUS, PLACE_TYPES, PIN_TYPES, dataBase,
} from './config'
import './App.css'

type SearchResult =
  | { kind: 'place'; data: Place }
  | { kind: 'route'; data: SelectedRoute }
  | { kind: 'territory'; nameLocal: string; nameEN: string }

const VIEW_KEY = `${STORAGE_PREFIX}:view:v1`
const WELCOME_KEY = `${STORAGE_PREFIX}:welcomeSeen:v1`
type SavedView = Partial<{
  corpus: string; periodId: string
  territoriesActive: boolean; routesActive: boolean; placesActive: boolean; natureActive: boolean
  statusActiveIds: string[]; typeActiveIds: string[]; routeGroupActiveIds: string[]
}>
function readSavedView(): SavedView {
  try { const raw = localStorage.getItem(VIEW_KEY); const o = raw ? JSON.parse(raw) : {}; return o && typeof o === 'object' ? o : {} }
  catch { return {} }
}

export default function App() {
  const corpusEnabled = CORPORA.length >= 2
  const periodsEnabled = PERIODS.length > 1          // eje temporal activo solo si hay >1 período
  const statusEnabled = STATUS.length > 0            // canal/filtro por estatus editorial
  const ALL_STATUS_IDS = STATUS.map(s => s.id)

  const [selected, setSelected] = useState<Place | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<SelectedRoute | null>(null)
  const [selectedTerritory, setSelectedTerritory] = useState<SelectedTerritory | null>(null)
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(0)
  const [corpus, setCorpus] = useState(() => readSavedView().corpus ?? DEFAULT_CORPUS)
  const [periodId, setPeriodId] = useState(() => readSavedView().periodId ?? DEFAULT_PERIOD)
  const [lang, setLang] = useState<Lang>(() => { const l = initLang(); return LANGS.includes(l) ? l : DEFAULT_LANG })  // idioma no habilitado → default (inglés dormido)
  const [drawerOpen, setDrawerOpen] = useState(() => { try { return !localStorage.getItem(WELCOME_KEY) } catch { return false } })
  const [panelCollapsed, setPanelCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [welcomeFromMenu, setWelcomeFromMenu] = useState(false)
  const [territoriesActive, setTerritoriesActive] = useState(() => readSavedView().territoriesActive ?? LAYERS.territories.defaultOn)
  const [routesActive, setRoutesActive] = useState(() => readSavedView().routesActive ?? LAYERS.routes.defaultOn)
  const [placesActive, setPlacesActive] = useState(() => readSavedView().placesActive ?? LAYERS.places.defaultOn)
  const [natureActive, setNatureActive] = useState(() => readSavedView().natureActive ?? LAYERS.nature.defaultOn)
  const [ctlOpen, setCtlOpen] = useState(false)
  const [ctlFlash, setCtlFlash] = useState(false)
  const [statusActiveIds, setStatusActiveIds] = useState<string[]>(() => {
    const saved = readSavedView().statusActiveIds
    return saved && saved.length ? saved.filter(id => ALL_STATUS_IDS.includes(id)) : ALL_STATUS_IDS
  })
  const statusActive = useMemo(
    () => (statusEnabled ? new Set(statusActiveIds) : null),
    [statusActiveIds, statusEnabled],
  )
  const toggleStatus = (id: string) => setStatusActiveIds(prev =>
    prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  const typesEnabled = PLACE_TYPES.length > 0
  const [typeActiveIds, setTypeActiveIds] = useState<string[]>(() => {
    const saved = readSavedView().typeActiveIds
    return saved && saved.length ? saved.filter(id => PLACE_TYPES.includes(id)) : PLACE_TYPES
  })
  const typeActive = useMemo(
    () => (typesEnabled ? new Set(typeActiveIds) : null),
    [typeActiveIds, typesEnabled],
  )
  const toggleType = (id: string) => setTypeActiveIds(prev =>
    prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  const routeGroupsEnabled = ROUTE_GROUPS.length > 0
  const ALL_ROUTE_GROUP_IDS = ROUTE_GROUPS.map(g => g.id)
  const [routeGroupActiveIds, setRouteGroupActiveIds] = useState<string[]>(() => {
    const saved = readSavedView().routeGroupActiveIds
    return saved && saved.length ? saved.filter(id => ALL_ROUTE_GROUP_IDS.includes(id)) : ALL_ROUTE_GROUP_IDS
  })
  const toggleRouteGroup = (id: string) => setRouteGroupActiveIds(prev =>
    prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  // Las 3 rutas están SIEMPRE listadas en el panel de capas. El control de obra
  // (pestaña Ilíada/Odisea) solo decide qué se DIBUJA en el mapa (useRoutes.ts);
  // aquí solo deshabilitamos visualmente la que no aplica a la obra activa.
  const [searchQuery, setSearchQuery] = useState('')
  const [activeOpt, setActiveOpt] = useState(0)
  const [loadError, setLoadError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [glossReq, setGlossReq] = useState<{ k: GlossaryId; n: number } | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [flyToTarget, setFlyToTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null)
  const story = useStory({ places, onFocus: (lat, lng, zoom) => setFlyToTarget({ lat, lng, zoom }) })
  const pauseStory = story.pause

  // Territorios requieren un período concreto SOLO si el eje temporal está activo.
  // Con eje temporal eliminado (mapa-hom), los territorios no dependen de época.
  useEffect(() => {
    // Lógica del motor (mapa-at) dormida en mapa-hom: con un solo período nunca se ejecuta.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (periodsEnabled && periodId === DEFAULT_PERIOD && territoriesActive) setTerritoriesActive(false)
  }, [periodId, territoriesActive, periodsEnabled])

  useEffect(() => {
    try { localStorage.setItem(VIEW_KEY, JSON.stringify({ corpus, periodId, territoriesActive, routesActive, placesActive, natureActive, statusActiveIds, typeActiveIds, routeGroupActiveIds })) }
    catch { /* ignore */ }
  }, [corpus, periodId, territoriesActive, routesActive, placesActive, natureActive, statusActiveIds, typeActiveIds, routeGroupActiveIds])

  useEffect(() => { saveLang(lang); setCurrentLang(lang) }, [lang])
  useEffect(() => { document.title = `${t(lang, APP.titleKey)} ${t(lang, APP.subtitleKey)}` }, [lang])
  useEffect(() => { try { localStorage.setItem(WELCOME_KEY, '1') } catch { /* ignore */ } }, [])

  useEffect(() => {
    let cancelled = false
    const base = dataBase(lang)
    fetch('/data/index.json').then(r => (r.ok ? r.json() : Promise.reject(new Error('index.json ' + r.status))))
      .then((ids: string[]) => Promise.all(ids.map(id =>
        fetch(`${base}/${id}.json`).then(r => r.ok ? r.json() : fetch(`/data/${id}.json`).then(r2 => r2.ok ? r2.json() : null)).catch(() => null))))
      .then(results => {
        if (cancelled) return
        const ok = results.filter(Boolean)
        setPlaces(ok)
        if (ok.length === 0) setLoadError(true)
      })
      .catch(e => { if (cancelled) return; console.error(e); setLoadError(true) })
    return () => { cancelled = true }
  }, [lang, reloadKey])

  /* Historial de navegación del panel: cada vez que se salta de una vista a otra
   * (menú, escena del relato, ficha, ruta, territorio, ayuda) se guarda la anterior
   * para que el botón ← de la cabecera pueda volver a ella. */
  type NavView =
    | { k: 'menu' } | { k: 'welcome' }
    | { k: 'story'; journey: StoryJourneyId; idx: number }
    | { k: 'place'; place: Place } | { k: 'route'; route: SelectedRoute; jIdx: number } | { k: 'territory'; territory: SelectedTerritory }
  const navStack = useRef<NavView[]>([])
  const [navDepth, setNavDepth] = useState(0)
  const snapRef = useRef<() => NavView | null>(() => null)
  useEffect(() => { snapRef.current = () => {
    if (menuOpen) return { k: 'menu' }
    if (!drawerOpen) return null
    if (story.state?.visible) return { k: 'story', journey: story.state.journey, idx: story.state.idx }
    if (selectedRoute) return { k: 'route', route: selectedRoute, jIdx: activeJourneyIdx }
    if (selectedTerritory) return { k: 'territory', territory: selectedTerritory }
    if (selected) return { k: 'place', place: selected }
    if (welcomeFromMenu) return { k: 'welcome' }
    return null
  } })
  const pushNav = useCallback(() => {
    const s = snapRef.current()
    if (!s) { navStack.current = [] } else {
      const top = navStack.current[navStack.current.length - 1]
      if (!(top && JSON.stringify(top) === JSON.stringify(s))) navStack.current = [...navStack.current, s].slice(-20)
    }
    setNavDepth(navStack.current.length)
  }, [])
  const clearNav = () => { navStack.current = []; setNavDepth(0) }
  const goBack = () => {
    const v = navStack.current[navStack.current.length - 1]
    if (!v) return
    navStack.current = navStack.current.slice(0, -1); setNavDepth(navStack.current.length)
    setWelcomeFromMenu(false)
    switch (v.k) {
      case 'menu': setDrawerOpen(false); setMenuOpen(true); break
      case 'welcome': setSelected(null); setSelectedRoute(null); setSelectedTerritory(null); setWelcomeFromMenu(true); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false); story.pause(); break
      case 'story': setSelected(null); setSelectedRoute(null); setSelectedTerritory(null); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false); story.start(v.journey, v.idx); break
      case 'place': if (v.place.lat && v.place.lng) setFlyToTarget({ lat: v.place.lat, lng: v.place.lng }); setSelected(v.place); setSelectedRoute(null); setSelectedTerritory(null); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false); story.pause(); break
      case 'route': setSelectedRoute(v.route); setActiveJourneyIdx(v.jIdx); setSelected(null); setSelectedTerritory(null); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false); story.pause(); break
      case 'territory': setSelectedTerritory(v.territory); setSelected(null); setSelectedRoute(null); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false); story.pause(); break
    }
  }
  const onBack = navDepth > 0 ? goBack : undefined

  const handleSelect = useCallback((l: Place) => {
    pushNav()
    if (l.lat && l.lng) setFlyToTarget({ lat: l.lat, lng: l.lng })
    setSelected(l); setSelectedRoute(null); setSelectedTerritory(null)
    setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
    pauseStory()
  }, [pauseStory, pushNav])

  const handleSelectRoute = useCallback((r: SelectedRoute) => {
    pushNav()
    setSelectedRoute(r); setActiveJourneyIdx(r.journeyIdx ?? 0)
    setSelected(null); setSelectedTerritory(null)
    setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
    pauseStory()
  }, [pauseStory, pushNav])

  const handleSelectTerritory = useCallback((tr: SelectedTerritory) => {
    pushNav()
    setSelectedTerritory(tr); setSelected(null); setSelectedRoute(null)
    setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
    pauseStory()
  }, [pauseStory, pushNav])

  const closeAll = () => {
    // Con el relato en pausa (ficha/ruta abierta desde una escena), cerrar vuelve al relato.
    if (story.state && !story.state.visible) { resumeStory(); return }
    clearNav(); story.exit(); setDrawerOpen(false); setMenuOpen(false); setSelectedRoute(null); setSelectedTerritory(null); setActiveJourneyIdx(0); setWelcomeFromMenu(false) }

  const resetView = () => {
    clearNav(); story.exit()
    setSelected(null); setSelectedRoute(null); setSelectedTerritory(null)
    setDrawerOpen(false); setMenuOpen(false); setActiveJourneyIdx(0); setWelcomeFromMenu(false)
    setCorpus(DEFAULT_CORPUS); setPeriodId(DEFAULT_PERIOD)
    setTerritoriesActive(LAYERS.territories.defaultOn); setRoutesActive(LAYERS.routes.defaultOn)
    setPlacesActive(LAYERS.places.defaultOn); setNatureActive(LAYERS.nature.defaultOn)
    setStatusActiveIds(ALL_STATUS_IDS); setTypeActiveIds(PLACE_TYPES)
    try { localStorage.removeItem(VIEW_KEY) } catch { /* ignore */ }
  }

  // Índice de rutas (personajes únicos con ruta o viajes)
  const routesIndex = useMemo<SelectedRoute[]>(() => {
    const seen = new Set<string>()
    const result: SelectedRoute[] = []
    places.forEach(place => {
      (place.characters ?? []).forEach(c => {
        const hasRoute = (c.route?.length ?? 0) > 0 || (c.journeys?.length ?? 0) > 0
        if (!hasRoute || seen.has(c.name)) return
        seen.add(c.name)
        const journeys = c.journeys?.length ? c.journeys : undefined
        result.push({
          name: c.name, role: c.role, period: c.period, description: c.description,
          references: journeys ? (journeys[0].references ?? c.references) : c.references,
          route: journeys ? journeys[0].route : c.route,
          color: routeColor(c.name), characterId: c.name, journeyIdx: 0,
          journeyName: journeys?.[0]?.name, journeys,
        })
      })
    })
    return result.sort((a, b) => a.name.localeCompare(b.name))
  }, [places])

  const q = norm(searchQuery.trim())
  const searchResults: SearchResult[] = q.length >= 2 ? [
    ...places.filter(l => norm(l.name).includes(q)).slice(0, 4).map(l => ({ kind: 'place' as const, data: l })),
    ...routesIndex.filter(r => norm(r.name).includes(q)).slice(0, 3).map(r => ({ kind: 'route' as const, data: r })),
    ...TERRITORY_SEARCH_LIST.filter(tr => norm(tr.nameLocal).includes(q) || norm(tr.nameEN).includes(q)).slice(0, 2).map(tr => ({ kind: 'territory' as const, nameLocal: tr.nameLocal, nameEN: tr.nameEN })),
  ].slice(0, 8) : []
  const chooseResult = (r: SearchResult) => {
    if (r.kind === 'place') handleSelect(r.data)
    else if (r.kind === 'route') handleSearchSelectRoute(r.data)
    else handleSearchSelectTerritory(r.nameEN, r.nameLocal)
    setSearchQuery('')
  }

  const handleSearchSelectRoute = useCallback((r: SelectedRoute) => {
    pushNav()
    setRoutesActive(true)
    if (r.period && r.period !== DEFAULT_PERIOD) setPeriodId(r.period)
    setSelectedRoute(r); setActiveJourneyIdx(r.journeyIdx ?? 0)
    setSelected(null); setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
    pauseStory()
  }, [pauseStory, pushNav])

  const firstNonAll = PERIODS.find(p => p.id !== DEFAULT_PERIOD)?.id ?? DEFAULT_PERIOD
  const handleSearchSelectTerritory = useCallback((nameEN: string, nameLocal: string) => {
    const period = periodId === DEFAULT_PERIOD ? firstNonAll : periodId
    setTerritoriesActive(true); setPeriodId(period)
    handleSelectTerritory({ nameEN, nameLocal, category: getTerritoryCategory(nameEN), color: getTerritoryColor(nameEN), period })
  }, [periodId, handleSelectTerritory, firstNonAll])

  // Modo relato: abre el panel de escena y deja visibles rutas y lugares.
  const openStory = (journey: StoryJourneyId, idx = 0) => {
    pushNav()
    setSelected(null); setSelectedRoute(null); setSelectedTerritory(null); setWelcomeFromMenu(false)
    setRoutesActive(true); setPlacesActive(true); setCorpus(DEFAULT_CORPUS)
    setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
    story.start(journey, idx)
  }
  const goStoryScene = (id: string) => { pushNav(); story.goToScene(id); setDrawerOpen(true); setPanelCollapsed(false) }
  const resumeStory = () => {
    setSelected(null); setSelectedRoute(null); setSelectedTerritory(null)
    setDrawerOpen(true); setPanelCollapsed(false); story.resume()
  }

  const openGlossary = (k: GlossaryId) => {
    pushNav(); setDrawerOpen(false); setMenuOpen(true)
    setGlossReq(r => ({ k, n: (r?.n ?? 0) + 1 }))
  }
  const openMenu = () => { clearNav(); setDrawerOpen(false); setMenuOpen(true) }
  const goToLastPlace = () => {
    pushNav(); story.pause()
    if (selected?.lat && selected?.lng) setFlyToTarget({ lat: selected.lat, lng: selected.lng })
    setMenuOpen(false); setDrawerOpen(true); setPanelCollapsed(false)
  }

  const isMobile = useIsMobile()

  const isPeriodDisabled = (p: typeof PERIODS[number]) => {
    if (!corpusEnabled || corpus === DEFAULT_CORPUS) return false
    const g = periodGroup(p.id)
    return g !== '' && g !== corpus
  }

  const showOverlay = menuOpen || (drawerOpen && isMobile)

  /* Teclado y foco: Esc cierra el panel/menú (o vacía antes la búsqueda); al abrir
   * un panel el foco pasa a su título, y al cerrarlo vuelve a quien lo abrió. */
  const panelOpen = menuOpen || drawerOpen
  const closeRef = useRef(closeAll)
  const escState = useRef({ panelOpen, hasQuery: searchQuery.length > 0 })
  useEffect(() => {
    closeRef.current = closeAll
    escState.current = { panelOpen, hasQuery: searchQuery.length > 0 }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (escState.current.hasQuery) { setSearchQuery(''); return }
      if (escState.current.panelOpen) closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  const openerRef = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    if (panelOpen && !wasOpen.current) {
      const a = document.activeElement
      openerRef.current = a instanceof HTMLElement && a !== document.body ? a : null
    } else if (!panelOpen && wasOpen.current) {
      const o = openerRef.current; openerRef.current = null
      const usable = (el: HTMLElement | null) => !!el && document.contains(el) && !el.closest('[inert]') && el.getClientRects().length > 0
      const target = usable(o) ? o : document.getElementById('topbar-menu-btn')
      if (target) target.focus({ preventScroll: true })
    }
    wasOpen.current = panelOpen
  }, [panelOpen])
  /* Diálogo modal: Tab y Mays+Tab no salen del menú (o del panel en móvil). */
  const trapId = menuOpen ? 'menu-drawer' : (isMobile && drawerOpen && !story.state?.visible && (selected || selectedRoute || selectedTerritory) ? 'panel' : null)
  useEffect(() => {
    if (!trapId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const box = document.getElementById(trapId)
      if (!box) return
      const items = [...box.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0], last = items[items.length - 1]
      const active = document.activeElement
      if (!box.contains(active)) { e.preventDefault(); first.focus(); return }
      if (e.shiftKey && (active === first || active === box.querySelector('.drawer-header-title'))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [trapId])
  useEffect(() => {
    if (!panelOpen || story.state?.visible) return   // el relato mueve el foco a su propio título
    const el = document.querySelector<HTMLElement>(menuOpen ? '#menu-drawer .drawer-header-title' : '#panel .drawer-header-title')
    if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }) }
  }, [panelOpen, menuOpen, selected?.id, selectedRoute, selectedTerritory, welcomeFromMenu, story.state?.visible])
  const drawerStyle = isMobile ? { top: 0 } : undefined
  const storySheet = isMobile && !!story.state?.visible
  /* «Cómo explorar» en móvil: hoja inferior no modal, con el mapa a la vista */
  const welcomeSheet = isMobile && !storySheet && !selectedRoute && !selectedTerritory && !selected
  const sheet = storySheet || welcomeSheet
  const panelStyle = isMobile ? (storySheet ? undefined : { top: 0 }) : undefined
  const statusFiltered = statusEnabled && statusActiveIds.length !== ALL_STATUS_IDS.length
  const typeFiltered = typesEnabled && typeActiveIds.length !== PLACE_TYPES.length
  const hasActiveFilters = periodId !== DEFAULT_PERIOD || corpus !== DEFAULT_CORPUS || territoriesActive || routesActive || !placesActive || !natureActive || statusFiltered || typeFiltered

  return (
    <main id="app" className={[(!isMobile && !panelCollapsed) ? 'panel-open' : '', !periodsEnabled ? 'no-timeline' : ''].filter(Boolean).join(' ')}>
      <div id="map-ctl-tl" className="map-ctl">
        <div id="map-title-card">
          <div id="map-title-line">
            <h1 id="map-title">{t(lang, APP.titleKey)}</h1>
            <span id="map-title-desc">{t(lang, APP.subtitleKey).replace(/^·\s*/, '')}</span>
          </div>
          <div id="map-title-tag">{t(lang, APP.tagKey)}</div>
        </div>
        {corpusEnabled && (
          <div id="corpus-ctl" role="group" aria-label={t(lang, 'corpus_filter')}>
            <div id="testament-toggle">
              <button className={`testament-btn${corpus === DEFAULT_CORPUS ? ' active-ambos' : ''}`} aria-pressed={corpus === DEFAULT_CORPUS} onClick={() => { setCorpus(DEFAULT_CORPUS); setPeriodId(DEFAULT_PERIOD) }}>{t(lang, 'corpus_all')}</button>
              {CORPORA.map((cdef, i) => (
                <button key={cdef.id} className={`testament-btn${corpus === cdef.id ? (i === 0 ? ' active-AT' : ' active-NT') : ''}`} aria-pressed={corpus === cdef.id} onClick={() => { setCorpus(cdef.id); setPeriodId(DEFAULT_PERIOD) }}>{t(lang, `corpus_${cdef.id}`)}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {loadError && (
        <div id="load-error" role="alert">
          <span>{t(lang, 'load_error')}</span>
          <button type="button" onClick={() => { setLoadError(false); setReloadKey(k => k + 1) }}>{t(lang, 'load_retry')}</button>
        </div>
      )}

      {/* apoyo al proyecto: siempre visible, centrado arriba en la zona libre del mapa */}
      <a id="support-link" href="https://buymeacoffee.com/proyectomapas" target="_blank" rel="noopener noreferrer"
        aria-label={`${t(lang, 'support')} (${t(lang, 'new_tab')})`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8 3v2.5M13 3v2.5" /></svg>
        {t(lang, 'support')}
      </a>

      <div id="map-ctl-tr" className="map-ctl">
        <div id="topbar-search-wrap">
          <input id="topbar-search-input" type="text" role="combobox" aria-autocomplete="list"
            aria-expanded={searchResults.length > 0} aria-controls="search-dropdown"
            aria-activedescendant={searchResults.length > 0 ? `search-opt-${Math.min(activeOpt, searchResults.length - 1)}` : undefined}
            placeholder={t(lang, 'search_ph')} value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setActiveOpt(0) }}
            onKeyDown={e => {
              if (searchResults.length === 0) return
              const last = searchResults.length - 1
              const cur = Math.min(activeOpt, last)
              if (e.key === 'ArrowDown') { e.preventDefault(); setActiveOpt(cur >= last ? 0 : cur + 1) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveOpt(cur <= 0 ? last : cur - 1) }
              else if (e.key === 'Enter') { e.preventDefault(); chooseResult(searchResults[cur]) }
            }}
            aria-label={t(lang, 'search_aria')} />
          <div className="sr-only" aria-live="polite">{q.length >= 2 ? (searchResults.length > 0 ? `${searchResults.length} ${t(lang, 'idx_results')}` : t(lang, 'search_empty')) : ''}</div>
          {searchResults.length > 0 && (
            <div id="search-dropdown" role="listbox" aria-label={t(lang, 'search_aria')}>
              {searchResults.map((r, i) => {
                const name = r.kind === 'territory' ? getTerritoryName(lang, r.nameEN) : r.data.name
                const tipo = r.kind === 'route' ? t(lang, 'route_word')
                  : r.kind === 'territory' ? t(lang, 'terr_hist')
                  : r.data.type === 'place' ? t(lang, 'tipo_ciudad')
                  : r.data.type === 'territory' ? t(lang, 'tipo_territorio')
                  : r.data.pinType === 'mar' ? t(lang, 'tipo_mar') : t(lang, 'tipo_natural')
                const key = r.kind === 'place' ? r.data.id : r.kind === 'route' ? 'route-' + r.data.name + i : 'ter-' + r.nameEN
                const active = i === Math.min(activeOpt, searchResults.length - 1)
                return (
                  <div key={key} id={`search-opt-${i}`} role="option" aria-selected={active}
                    className={`search-result${active ? ' active' : ''}`}
                    onMouseDown={e => e.preventDefault()} onClick={() => chooseResult(r)}>
                    <span className="search-result-name">{name}</span>
                    <span className="search-result-tipo">{tipo}</span>
                  </div>
                )
              })}
            </div>
          )}
          {q.length >= 2 && searchResults.length === 0 && (
            <div id="search-dropdown" className="search-empty">{t(lang, 'search_empty')}</div>
          )}
        </div>
        {LANGS.length > 1 && (
          <div id="topbar-lang" role="group" aria-label={t(lang, 'lang_aria')}>
            {LANGS.map(code => (
              <button key={code} className={`topbar-lang-btn${lang === code ? ' active' : ''}`} aria-pressed={lang === code} onClick={() => setLang(code)}>{code.toUpperCase()}</button>
            ))}
          </div>
        )}
        <button id="topbar-menu-btn" onClick={openMenu} aria-label={t(lang, 'menu')}><HamburgerIcon /></button>
      </div>

      <button id="map-ctl-toggle" className={[ctlOpen ? 'open' : '', (isMobile && (story.state?.visible || menuOpen || drawerOpen)) ? 'story-hide' : ''].filter(Boolean).join(' ')} aria-expanded={ctlOpen} aria-controls="map-ctl-bl" onClick={() => setCtlOpen(o => !o)}>
        <span aria-hidden="true">{'\u2691'}</span>
        <span>{lang === 'es' ? 'Capas y filtros' : 'Layers & filters'}</span>
        {hasActiveFilters && !ctlOpen && <span className="ctl-dot" aria-hidden="true" />}
        <svg className="ctl-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
        <span className="sr-only">{ctlOpen ? (lang === 'es' ? '(abierto; pulsa para cerrar)' : '(open; press to close)') : (lang === 'es' ? '(cerrado; pulsa para abrir)' : '(closed; press to open)')}</span>
      </button>
      <div id="map-ctl-bl" className={`map-ctl${ctlOpen ? ' ctl-open' : ''}`} inert={!ctlOpen}>
        {hasActiveFilters && (
          <button className="reset-chip" onClick={resetView} title={t(lang, 'reset_title')}>
            {t(lang, 'reset')} <span aria-hidden="true">×</span>
          </button>
        )}
        <div className={`layers-card${ctlFlash ? ' flash' : ''}`} role="group" aria-label={t(lang, 'layers_aria')}>
          <div className="layers-title">{t(lang, 'layers_title')}</div>
          {LAYERS.territories.enabled && (
            <button className={`layer-toggle${territoriesActive ? ' on' : ''}`} aria-pressed={territoriesActive} disabled={periodsEnabled && periodId === DEFAULT_PERIOD} onClick={() => setTerritoriesActive(a => !a)} title={periodsEnabled && periodId === DEFAULT_PERIOD ? t(lang, 'terr_title_off') : t(lang, 'terr_title_on')}>
              <span className="lt-name">{t(lang, 'territories')}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
            </button>
          )}
          {LAYERS.nature.enabled && (
            <button className={`layer-toggle${natureActive ? ' on' : ''}`} aria-pressed={natureActive} onClick={() => setNatureActive(a => !a)} title={t(lang, 'nature_title')}>
              <span className="lt-name">{t(lang, 'nature')}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
            </button>
          )}
          {LAYERS.places.enabled && (
            <button className={`layer-toggle${placesActive ? ' on' : ''}`} aria-pressed={placesActive} onClick={() => setPlacesActive(a => !a)} title={t(lang, 'places_title')}>
              <span className="lt-name">{t(lang, 'places')}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
            </button>
          )}
          {LAYERS.places.enabled && typesEnabled && PLACE_TYPES.map(tid => {
            const on = typeActiveIds.includes(tid)
            return (
              <button key={tid} className={`layer-toggle layer-sub${on ? ' on' : ''}`} aria-pressed={on} disabled={!placesActive} onClick={() => toggleType(tid)} title={t(lang, `tipo_${tid}`)}>
                <TypeGlyph shape={PIN_TYPES[tid]?.shape ?? 'circle'} />
                <span className="lt-name">{t(lang, `tipo_${tid}`)}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
              </button>
            )
          })}
          {LAYERS.routes.enabled && (
            <button className={`layer-toggle${routesActive ? ' on' : ''}`} aria-pressed={routesActive} onClick={() => setRoutesActive(a => !a)} title={t(lang, 'routes_title')}>
              <span className="lt-name">{t(lang, 'routes')}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
            </button>
          )}
          {LAYERS.routes.enabled && routeGroupsEnabled && ROUTE_GROUPS.map(g => {
            const on = routeGroupActiveIds.includes(g.id)
            const outOfCorpus = corpus !== DEFAULT_CORPUS && g.corpus !== corpus
            const title = outOfCorpus
              ? `${t(lang, `route_group_${g.id}`)} — ${t(lang, `corpus_${g.corpus}`)}`
              : t(lang, `route_group_${g.id}`)
            return (
              <button key={g.id} className={`layer-toggle layer-sub${on ? ' on' : ''}${outOfCorpus ? ' out-of-corpus' : ''}`} aria-pressed={on} disabled={!routesActive} onClick={() => toggleRouteGroup(g.id)} title={title}>
                <span className="route-swatch" aria-hidden="true" style={{ background: g.color }} />
                <span className="lt-name">{t(lang, `route_group_${g.id}`)}</span><span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
              </button>
            )
          })}
          {statusEnabled && (
            <div className="layers-section" role="group" aria-label={t(lang, 'status_filter')}>
              <div className="layers-title">{t(lang, 'status_filter')}</div>
              {STATUS.map(s => {
                const on = statusActiveIds.includes(s.id)
                return (
                  <button key={s.id} className={`layer-toggle status-toggle${on ? ' on' : ''}`} aria-pressed={on} onClick={() => toggleStatus(s.id)}>
                    <span className={`status-swatch fill-${s.fill}`} aria-hidden="true" style={{ background: s.color, ['--sw-bd']: s.colorSelected } as CSSProperties} />
                    <span className="lt-name">{t(lang, `status_${s.id}`)}</span>
                    <span className="lt-switch" aria-hidden="true"><span className="lt-knob" /></span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {periodsEnabled && (
        <Timeline activeId={periodId} onSelect={setPeriodId} isDisabled={isPeriodDisabled} lang={lang} />
      )}

      <div id="main">
        <div id="map-wrap">
          <MapView
            onSelectPlace={handleSelect}
            onSelectRoute={handleSelectRoute}
            onSelectTerritory={handleSelectTerritory}
            flyToTarget={flyToTarget}
            selectedId={(story.state?.visible && story.scene) ? story.scene.placeId : selected?.id}
            storyTrail={story.state?.visible ? { journey: story.state.journey, idx: story.state.idx } : null}
            periodId={periodId}
            corpus={corpus}
            statusActive={statusActive}
            typeActive={typeActive}
            territoriesActive={territoriesActive}
            routesActive={routesActive}
            routeGroupActiveIds={routeGroupActiveIds}
            selectedCharacter={selectedRoute?.characterId}
            selectedJourneyIdx={activeJourneyIdx}
            selectedTerritory={selectedTerritory}
            panelOffsetX={(!isMobile && drawerOpen && !panelCollapsed) ? 340 : 0}
            placesActive={placesActive}
            natureActive={natureActive}
            lang={lang}
          />
        </div>
        <div id="panel" className={[drawerOpen ? 'drawer-open' : '', storySheet ? 'story-sheet' : '', welcomeSheet ? 'welcome-sheet' : '', (!isMobile && panelCollapsed) ? 'panel-collapsed' : ''].filter(Boolean).join(' ')} style={panelStyle}
          role={isMobile && drawerOpen && !sheet ? 'dialog' : 'complementary'} aria-modal={isMobile && drawerOpen && !sheet ? true : undefined} aria-label={t(lang, 'panel_aria')}
          inert={isMobile ? !drawerOpen : panelCollapsed}>
          {story.state?.visible && story.scene ? (
            <StoryPanel scene={story.scene} idx={story.state.idx} total={story.total} journey={story.state.journey}
              place={places.find(p => p.id === story.scene!.placeId)}
              onPrev={() => story.step(-1)} onNext={() => story.step(1)} onClose={closeAll} onBack={onBack}
              onSeePlace={handleSelect} onParallel={goStoryScene} lang={lang} />
          ) : selectedRoute ? (
            <RoutePanel route={selectedRoute} places={places} onClose={closeAll} onBack={onBack} onSelectPlace={handleSelect} activeJourneyIdx={activeJourneyIdx} onNavigateJourney={setActiveJourneyIdx} lang={lang} />
          ) : selectedTerritory ? (
            <TerritoryPanel territory={selectedTerritory} onClose={closeAll} onBack={onBack} places={places} onSelectPlace={handleSelect} lang={lang} />
          ) : selected ? (
            <Panel key={selected.id} place={selected} onClose={closeAll} onBack={onBack} onGlossary={openGlossary} lang={lang} />
          ) : (
            <Welcome fromMenu={welcomeFromMenu} onClose={closeAll} onBack={() => { clearNav(); setWelcomeFromMenu(false); setDrawerOpen(false); setMenuOpen(true) }}
              onStory={() => { clearNav(); openStory('odiseo', 0) }}
              onOpenPlace={() => { const p = places.find(x => x.id === 'itaca'); if (p) { clearNav(); handleSelect(p) } }}
              onOpenLayers={() => {
                setCtlOpen(true)
                if (isMobile) { clearNav(); setWelcomeFromMenu(false); setDrawerOpen(false) }
                else { setCtlFlash(true); window.setTimeout(() => setCtlFlash(false), 2400) } /* en escritorio la ayuda sigue abierta y el panel de capas se destaca */
              }}
              lang={lang} />
          )}
        </div>
        {story.state && !story.state.visible && (
          <button id="story-resume" onClick={resumeStory}>↩ {t(lang, 'story_resume')}</button>
        )}
        <button id="panel-toggle" className={panelCollapsed ? 'collapsed' : ''} onClick={() => setPanelCollapsed(c => !c)} aria-label={panelCollapsed ? t(lang, 'panel_open') : t(lang, 'panel_close')} style={{ '--toggle-top': '72px' } as React.CSSProperties}>
          {panelCollapsed ? '◀' : '▶'}
        </button>
        <div id="menu-drawer" className={menuOpen ? 'drawer-open' : ''} style={drawerStyle}
          role="dialog" aria-modal={menuOpen ? true : undefined} aria-label={t(lang, 'menu')} inert={!menuOpen}>
          <MenuNav
            lastPlace={selected}
            onGoToPlace={goToLastPlace}
            onClose={closeAll}
            onShowWelcome={() => { pushNav(); story.pause(); setWelcomeFromMenu(true); setMenuOpen(false); setSelected(null); setSelectedRoute(null); setSelectedTerritory(null); setDrawerOpen(true); setPanelCollapsed(false) }}
            places={places}
            routes={routesIndex}
            territories={TERRITORY_SEARCH_LIST}
            onSelectPlace={handleSelect}
            onSelectRoute={handleSearchSelectRoute}
            onSelectTerritory={handleSearchSelectTerritory}
            onStartStory={openStory}
            onBack={onBack}
            glossReq={glossReq}
            lang={lang}
          />
        </div>
        {showOverlay && <div id="drawer-overlay" className={[!isMobile ? 'desktop-active' : '', sheet && !menuOpen ? 'story-sheet-overlay' : ''].filter(Boolean).join(' ')} onClick={closeAll} />}
      </div>
    </main>
  )
}

/* Glifo de forma para la leyenda/sub-filtro de tipos (color neutro; la forma
 * es el dato). Refleja las mismas formas que dibuja el motor en mapIcons. */
function TypeGlyph({ shape }: { shape: string }) {
  const clip: Record<string, string> = {
    diamond: 'polygon(50% 0%,100% 50%,50% 100%,0% 50%)',
    triangle: 'polygon(50% 0%,0% 100%,100% 100%)',
    hexagon: 'polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)',
  }
  let s: React.CSSProperties = { display: 'inline-block', flexShrink: 0, background: 'var(--ink-2)', width: 12, height: 12 }
  if (shape === 'circle') s = { ...s, borderRadius: '50%' }
  else if (shape === 'rect-v') s = { ...s, width: 8, height: 15, borderRadius: 2 }
  else if (shape === 'drop') s = { ...s, borderRadius: '50% 50% 50% 0', transform: 'rotate(45deg)' }
  else if (shape === 'arc') s = { ...s, borderRadius: '50% 50% 0 0' }
  else if (clip[shape]) s = { ...s, clipPath: clip[shape] }
  return <span className="type-glyph" style={s} aria-hidden="true" />
}

/* Panel de bienvenida (tarjetas de features). */
function Welcome({ fromMenu, onClose, onBack, onStory, onOpenPlace, onOpenLayers, lang }: {
  fromMenu: boolean; onClose: () => void; onBack: () => void
  onStory: () => void; onOpenPlace: () => void; onOpenLayers: () => void; lang: Lang
}) {
  const step = (n: number, _key: string, btn?: { label: string; onClick: () => void }, extra?: React.ReactNode) => (
    <div className="how-step">
      <div className="how-num" aria-hidden="true">{n}</div>
      <div className="how-body">
        <div className="how-title">{t(lang, `how_${n}_t`)}</div>
        <div className="how-desc">{t(lang, `how_${n}_d`)}</div>
        {extra}
        {btn && <button className="how-btn" onClick={btn.onClick}>{btn.label} →</button>}
      </div>
    </div>
  )
  return (
    <>
      <div className="drawer-header">
        {fromMenu && <button className="drawer-close-btn drawer-back-btn" onClick={onBack} aria-label={t(lang, 'volver')}><BackArrow /></button>}
        <button className="drawer-close-btn" onClick={onClose} aria-label={t(lang, 'cerrar')}>✕</button>
        <span className="drawer-header-title">{fromMenu ? t(lang, 'how_to') : t(lang, 'app_title')}</span>
      </div>
      <div id="panel-body" className="panel-body-scroll">
        <div style={{ padding: '16px 16px 20px' }}>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: 'var(--font)', fontSize: 15, color: 'var(--ink)', marginBottom: 4 }}>{t(lang, 'welcome_h')}</div>
            <div style={{ fontSize: 12, color: 'var(--gray)', lineHeight: 1.55 }}>{t(lang, 'welcome_sub')}</div>
          </div>
          {step(1, 'search')}
          {step(2, 'story', { label: t(lang, 'how_2_b'), onClick: onStory })}
          {step(3, 'touch', { label: t(lang, 'how_3_b'), onClick: onOpenPlace })}
          {step(4, 'layers', { label: t(lang, 'how_4_b'), onClick: onOpenLayers })}
          {step(5, 'pins', undefined, (
            <div className="how-legend">
              {STATUS.map(s => (
                <span className="item" key={s.id}>
                  <span className={`status-swatch fill-${s.fill}`} aria-hidden="true" style={{ background: s.color, ['--sw-bd']: s.colorSelected } as CSSProperties} />
                  {t(lang, `status_${s.id}`)}
                </span>
              ))}
              <div className="how-legend-label">{t(lang, 'how_5_shape')}</div>
              {PLACE_TYPES.map(tid => (
                <span className="item" key={tid}><TypeGlyph shape={PIN_TYPES[tid]?.shape ?? 'circle'} />{t(lang, `tipo_${tid}`)}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
