import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Place, SelectedRoute, SelectedTerritory } from '../types/place'
import { useTerritoryLayer } from './hooks/useTerritoryLayer'
import { useMarkers } from './hooks/useMarkers'
import { useRoutes } from './hooks/useRoutes'
import { useStoryTrail, type StoryTrail } from './hooks/useStoryTrail'
import { GEOJSON_NAME_PROP } from '../config'
import { MAP, DEFAULT_LANG, dataBase } from '../config'
import { t, type Lang } from '../i18n'

type TLayer = L.Path & { feature?: { properties?: Record<string, unknown> } }

interface MapViewProps {
  flyToTarget?: { lat: number; lng: number; zoom?: number } | null
  onSelectPlace: (p: Place) => void
  onSelectRoute?: (r: SelectedRoute) => void
  onSelectTerritory?: (t: SelectedTerritory) => void
  onMapReady?: (map: L.Map) => void
  selectedId?: string
  periodId: string
  corpus: string
  statusActive?: Set<string> | null
  typeActive?: Set<string> | null
  territoriesActive?: boolean
  routesActive?: boolean
  routeGroupActiveIds?: string[]
  selectedCharacter?: string
  selectedJourneyIdx?: number
  selectedTerritory?: SelectedTerritory | null
  panelOffsetX?: number
  placesActive?: boolean
  natureActive?: boolean
  lang?: Lang
  /** Escena activa del modo relato (null si el relato no está visible): dibuja la estela y la nave. */
  storyTrail?: StoryTrail | null
}

export function MapView({
  flyToTarget, onSelectPlace, onSelectRoute, onSelectTerritory, onMapReady,
  selectedId, periodId, corpus, statusActive = null, typeActive = null, territoriesActive = false, routesActive = false,
  routeGroupActiveIds = [], selectedCharacter, selectedJourneyIdx, selectedTerritory,
  panelOffsetX = 0, placesActive = true, natureActive = true, lang = DEFAULT_LANG, storyTrail = null,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef(new Map<string, L.Marker>())
  const territoriesLayerRef = useRef<L.GeoJSON | null>(null)
  const routesLayerRef = useRef<L.LayerGroup | null>(null)

  const onSelectRouteRef = useRef(onSelectRoute)
  const zoomTitles = useRef({ zoomInTitle: t(lang, 'zoom_in'), zoomOutTitle: t(lang, 'zoom_out') })
  useEffect(() => { onSelectRouteRef.current = onSelectRoute }, [onSelectRoute])
  const onMapReadyRef = useRef(onMapReady)
  useEffect(() => { onMapReadyRef.current = onMapReady }, [onMapReady])
  const onSelectTerritoryRef = useRef(onSelectTerritory)
  useEffect(() => { onSelectTerritoryRef.current = onSelectTerritory }, [onSelectTerritory])
  const selectedTerritoryRef = useRef(selectedTerritory)
  useEffect(() => { selectedTerritoryRef.current = selectedTerritory }, [selectedTerritory])

  // Restyle del territorio seleccionado (sin re-fetch)
  useEffect(() => {
    const layer = territoriesLayerRef.current
    if (!layer) return
    layer.eachLayer(l => {
      const fl = l as TLayer
      const name = String(fl.feature?.properties?.[GEOJSON_NAME_PROP] ?? '')
      const isSel = name === selectedTerritory?.nameEN
      if (!selectedTerritory) fl.setStyle({ fillOpacity: 0.18, weight: 2, opacity: 0.85 })
      else if (isSel) { fl.setStyle({ fillOpacity: 0.5, weight: 4.5, opacity: 1 }); fl.bringToFront() }
      else fl.setStyle({ fillOpacity: 0.05, weight: 1.5, opacity: 0.4 })
    })
  }, [selectedTerritory])

  const labelMarkersRef = useRef<L.Marker[]>([])
  const fadeOutTimeoutRef = useRef<number | null>(null)
  const fadeInTimeoutRef = useRef<number | null>(null)
  const pendingOldRef = useRef<{ layer: L.GeoJSON | null; labels: L.Marker[] } | null>(null)
  const requestIdRef = useRef(0)
  const cbRef = useRef(onSelectPlace)
  const [places, setPlaces] = useState<Place[]>([])
  const [zoom, setZoom] = useState(MAP.zoom)
  const [showHint, setShowHint] = useState(() => window.innerWidth < 769)
  useEffect(() => { cbRef.current = onSelectPlace }, [onSelectPlace])

  const panelOffsetRef = useRef(panelOffsetX)
  useEffect(() => { panelOffsetRef.current = panelOffsetX }, [panelOffsetX])

  useEffect(() => {
    if (!flyToTarget || !mapRef.current) return
    const map = mapRef.current
    const targetZoom = flyToTarget.zoom ?? Math.max(map.getZoom(), MAP.placeZoom)
    const timer = window.setTimeout(() => {
      map.invalidateSize({ animate: false })
      const offsetX = panelOffsetRef.current
      let center: [number, number] = [flyToTarget.lat, flyToTarget.lng]
      if (offsetX > 0) {
        const pt = map.project([flyToTarget.lat, flyToTarget.lng], targetZoom)
        const c = map.unproject(pt.add([offsetX / 2, 0]), targetZoom)
        center = [c.lat, c.lng]
      }
      // prefers-reduced-motion: salto directo en vez de vuelo (brandbook §12).
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) map.setView(center, targetZoom, { animate: false })
      else map.flyTo(center, targetZoom, { animate: true, duration: 1.2 })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [flyToTarget])

  // Carga de lugares: index.json → cada JSON (idioma activo con fallback a base)
  useEffect(() => {
    const base = dataBase(lang)
    fetch('/data/index.json')
      .then(r => r.json() as Promise<string[]>)
      .then(ids => Promise.all(ids.map(id =>
        fetch(`${base}/${id}.json`)
          .then(r => r.ok ? r.json() as Promise<Place> : fetch(`/data/${id}.json`).then(r2 => r2.ok ? r2.json() as Promise<Place> : null))
          .catch(() => null))))
      .then(results => setPlaces(results.filter((p): p is Place => p != null)))
      .catch(console.error)
  }, [lang])

  // Init del mapa
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const markers = markersRef.current
    const isMobile = window.innerWidth < 769
    const map = L.map(containerRef.current, {
      center: isMobile ? MAP.centerMobile : MAP.center,
      zoom: isMobile ? MAP.zoomMobile : MAP.zoom,
      minZoom: isMobile ? MAP.minZoomMobile : MAP.minZoom,
      maxZoom: MAP.maxZoom,
      zoomControl: false,
    })
    L.control.scale({ position: 'bottomright', imperial: false, maxWidth: 120 }).addTo(map)
    L.control.zoom({ position: 'bottomright', ...zoomTitles.current }).addTo(map)
    // Atribución mínima en el mapa (detalle completo en Menú → El mapa → Créditos).
    map.attributionControl.addAttribution(
      '<a href="https://pleiades.stoa.org/" target="_blank" rel="noopener noreferrer">Pleiades</a> (CC BY) · ' +
      '<a href="https://topostext.org/" target="_blank" rel="noopener noreferrer">ToposText</a> · ' +
      '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>')
    // Base vectorial de costa (pergamino) — al fondo, no interactiva.
    // Panel propio por debajo de los territorios (overlayPane, z 400): la costa es opaca y,
    // en el mismo panel, tapaba los polígonos de territorio.
    map.createPane('coast').style.zIndex = '250'
    fetch(MAP.coastUrl)
      .then(r => r.json())
      .then((geo: GeoJSON.GeoJsonObject) => {
        const coast = L.geoJSON(geo, {
          pane: 'coast',
          interactive: false,
          style: {
            fillColor: '#ECE1C6', fillOpacity: 1,
            color: '#B79B6E', weight: 0.8, opacity: 1,
          },
        }).addTo(map)
        coast.bringToBack()
      })
      .catch(console.error)

    map.on('zoomend', () => setZoom(map.getZoom()))
    setZoom(map.getZoom())
    mapRef.current = map
    onMapReadyRef.current?.(map)

    const ro = new ResizeObserver(() => mapRef.current?.invalidateSize({ animate: false }))
    ro.observe(map.getContainer())
    return () => {
      ro.disconnect(); map.remove(); mapRef.current = null
      markers.clear(); territoriesLayerRef.current = null
    }
  }, [])

  useTerritoryLayer({
    mapRef, requestIdRef, fadeOutTimeoutRef, fadeInTimeoutRef, pendingOldRef,
    territoriesLayerRef, labelMarkersRef, onSelectRef: onSelectTerritoryRef, selectedRef: selectedTerritoryRef,
    territoriesActive, periodId, zoom, lang,
  })
  useMarkers({
    mapRef, markersRef, cbRef, setShowHint,
    places, placesActive, natureActive, territoriesActive, corpus, statusActive, typeActive, selectedId, showHint, periodId, zoom,
  })
  useRoutes({
    mapRef, routesLayerRef, onSelectRef: onSelectRouteRef,
    routesActive, places, periodId, corpus, routeGroupActiveIds, zoom, selectedCharacter, selectedJourneyIdx,
  })
  useStoryTrail({ mapRef, places, trail: storyTrail })

  return <div ref={containerRef} style={{ width: '100%', height: '100%', background: 'var(--bg-map)' }} />
}
