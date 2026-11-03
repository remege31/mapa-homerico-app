import { useEffect } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import type { Place } from '../../types/place'
import { makeIcon } from '../mapIcons'
import { inCorpus, inStatus, inType } from '../mapFilters'
import { PIN_TYPES, DEFAULT_PIN_TYPE, DEFAULT_PERIOD, FEATURED, PLACE_TYPES, IMPORTANCE, DEFAULT_IMPORTANCE } from '../../config'

const PLACE_TYPE_SET = new Set(PLACE_TYPES)

/* Render + actualización de los pines. Aplica: capa por tipo, filtro de corpus,
 * jerarquía por zoom (PIN_TYPES.minZoom), atenuado por período (activePeriods)
 * y anti-colisión de etiquetas por distancia en píxeles. */
export function useMarkers(opts: {
  mapRef: RefObject<L.Map | null>
  markersRef: RefObject<Map<string, L.Marker>>
  cbRef: RefObject<(place: Place) => void>
  setShowHint: (v: boolean) => void
  places: Place[]
  placesActive: boolean
  natureActive: boolean
  territoriesActive: boolean
  corpus: string
  statusActive: Set<string> | null
  typeActive: Set<string> | null
  selectedId: string | undefined
  showHint: boolean
  periodId: string
  zoom: number
}) {
  const {
    mapRef, markersRef, cbRef, setShowHint,
    places, placesActive, natureActive, territoriesActive, corpus, statusActive, typeActive, selectedId, showHint, periodId, zoom,
  } = opts

  useEffect(() => {
    const map = mapRef.current
    if (!map || !places.length) return

    if (!placesActive && !natureActive && !territoriesActive) {
      markersRef.current.forEach(m => map.removeLayer(m))
      markersRef.current.clear()
      return
    }

    const filtered = places.filter(p => {
      const layerOn = p.type === 'nature' ? natureActive
        : p.type === 'territory' ? territoriesActive
        : placesActive
      return layerOn && inCorpus(p, corpus) && inStatus(p, statusActive) && inType(p, typeActive, PLACE_TYPE_SET)
    })

    markersRef.current.forEach((marker, id) => {
      if (!filtered.find(p => p.id === id)) { map.removeLayer(marker); markersRef.current.delete(id) }
    })

    // Orden de dibujo: destacado y seleccionado anclan primero; luego por
    // IMPORTANCIA (los más importantes anclan el clúster y conservan etiqueta);
    // a igualdad, por radio. Espeja el anti-colisión T5 de mapa-at.
    const anchorRank = (id: string) => (id === FEATURED.id ? 0 : id === selectedId ? 1 : 2)
    const radiusOf = (p: Place) => (PIN_TYPES[p.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]).radius
    const impRank = (p: Place) => (IMPORTANCE[p.importance ?? DEFAULT_IMPORTANCE] ?? IMPORTANCE[DEFAULT_IMPORTANCE]).rank
    const sorted = [...filtered].sort((a, b) => {
      const ra = anchorRank(a.id), rb = anchorRank(b.id)
      if (ra !== rb) return ra - rb
      const ia = impRank(a), ib = impRank(b)
      if (ia !== ib) return ia - ib
      return radiusOf(b) - radiusOf(a)
    })

    const placedPins: Array<{ x: number; y: number }> = []
    const MIN_DIST = 64

    sorted.forEach(place => {
      const isFeatured = place.id === FEATURED.id
      const showPulse = isFeatured && showHint
      const showTooltip = isFeatured && showHint

      const active: string[] = place.activePeriods ?? []
      const dimmed = periodId !== DEFAULT_PERIOD && !active.includes(periodId)

      const pin = PIN_TYPES[place.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]
      // Revelado progresivo: el pin aparece a partir del zoom más exigente entre
      // su tipo y su importancia editorial (adelgaza el amontonamiento al alejar).
      const imp = IMPORTANCE[place.importance ?? DEFAULT_IMPORTANCE] ?? IMPORTANCE[DEFAULT_IMPORTANCE]
      const minZoom = Math.max(pin.minZoom, imp.minZoom)
      if (zoom < minZoom) {
        const existing = markersRef.current.get(place.id)
        if (existing) { map.removeLayer(existing); markersRef.current.delete(place.id) }
        return
      }

      const pt = map.latLngToContainerPoint([place.lat, place.lng])
      const isAnchor = isFeatured || place.id === selectedId
      const collides = !dimmed && !isAnchor && placedPins.some(p => {
        const dx = pt.x - p.x, dy = pt.y - p.y
        return Math.sqrt(dx * dx + dy * dy) < MIN_DIST
      })
      if (!dimmed) placedPins.push({ x: pt.x, y: pt.y })

      const icon = makeIcon(place, place.id === selectedId, zoom, showPulse, showTooltip, dimmed, collides)

      const existing = markersRef.current.get(place.id)
      if (existing) { map.removeLayer(existing); markersRef.current.delete(place.id) }

      const isSelected = place.id === selectedId
      const marker = L.marker([place.lat, place.lng], {
        icon,
        keyboard: false,   // el pin ya trae su propio botón interior (tabindex, aria-label, Enter/espacio): sin doble parada de Tab
        zIndexOffset: isSelected ? 2000 : radiusOf(place) >= 5 ? 1000 : radiusOf(place) >= 4 ? 500 : 100,
      })

      if (!dimmed) {
        marker.on('click', () => {
          if (isFeatured && showHint) setShowHint(false)
          cbRef.current(place)
        })
        marker.bindTooltip(place.name, { direction: 'top', offset: [0, -12], className: 'pin-tooltip' })
      }
      marker.addTo(map)
      markersRef.current.set(place.id, marker)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- los refs son estables; el efecto solo debe repetirse cuando cambian las dependencias listadas
  }, [places, selectedId, zoom, showHint, periodId, corpus, statusActive, typeActive, placesActive, natureActive, territoriesActive])
}
