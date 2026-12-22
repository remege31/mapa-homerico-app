import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import type { Place } from '../../types/place'
import { hitSize, hitTarget, nearestPin, syncTabbable } from '../pinHit'
import { LabelLayout, textWidth, type LabelPos } from '../labelLayout'
import { makeIcon, pinMetrics, seaMetrics, LABEL_FONT, SEA_SPACING } from '../mapIcons'
import { inCorpus, inStatus, inType } from '../mapFilters'
import { PIN_TYPES, DEFAULT_PIN_TYPE, DEFAULT_PERIOD, FEATURED, PLACE_TYPES, IMPORTANCE, DEFAULT_IMPORTANCE, SEA_ORDER } from '../../config'

/* Un mar es una zona, no un punto: si su nombre pisa un pin, puede moverse un poco,
 * sin salir de sus aguas. El margen (px a zoom 6) crece con el zoom. */
const SEA_REACH = { big: 70, small: 44 }
const SEA_OFFSETS: [number, number][] = [
  [0, 0], [0, -22], [0, 22], [-40, 0], [40, 0], [0, -44], [0, 44], [-40, -22], [40, -22], [-40, 22], [40, 22],
  [40, -44], [0, -66], [60, -66], [0, 66],
]
const FAR_GAP = 14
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

  /* el hueco de cada nombre se mide con su letra: se recoloca cuando esa letra ha cargado */
  const [letraLista, setLetraLista] = useState(false)
  useEffect(() => {
    let vivo = true
    document.fonts.load(`500 14px ${LABEL_FONT}`).then(() => { if (vivo) setLetraLista(true) }, () => {})
    return () => { vivo = false }
  }, [])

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
    // a igualdad, las ciudades (Troya antes que la llanura de Troya) y luego por radio.
    const anchorRank = (id: string) => (id === FEATURED.id ? 0 : id === selectedId ? 1 : 2)
    const radiusOf = (p: Place) => (PIN_TYPES[p.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]).radius
    const impRank = (p: Place) => (IMPORTANCE[p.importance ?? DEFAULT_IMPORTANCE] ?? IMPORTANCE[DEFAULT_IMPORTANCE]).rank
    const isSettlement = (p: Place) => (p.pinType ?? DEFAULT_PIN_TYPE) === 'asentamiento'
    const isSea = (p: Place) => (PIN_TYPES[p.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]).shape === 'label'
    const seaRank = (p: Place) => { const i = SEA_ORDER.indexOf(p.id); return i < 0 ? SEA_ORDER.length : i }
    const sorted = [...filtered].sort((a, b) => {
      const ra = anchorRank(a.id), rb = anchorRank(b.id)
      if (ra !== rb) return ra - rb
      // los rótulos de mar se colocan al final: ceden el sitio a los lugares
      const sa = isSea(a) ? 1 + seaRank(a) : 0, sb = isSea(b) ? 1 + seaRank(b) : 0
      if (sa !== sb) return sa - sb
      const ia = impRank(a), ib = impRank(b)
      if (ia !== ib) return ia - ib
      const ta = isSettlement(a) ? 0 : 1, tb = isSettlement(b) ? 0 : 1
      if (ta !== tb) return ta - tb
      return radiusOf(b) - radiusOf(a)
    })


    const pinOf = (p: Place) => PIN_TYPES[p.pinType ?? DEFAULT_PIN_TYPE] ?? PIN_TYPES[DEFAULT_PIN_TYPE]
    const isDimmed = (p: Place) => periodId !== DEFAULT_PERIOD && !(p.activePeriods ?? []).includes(periodId)
    // Revelado progresivo: el pin aparece a partir del zoom más exigente entre
    // su tipo y su importancia editorial (adelgaza el amontonamiento al alejar).
    const isHiddenByZoom = (p: Place) => {
      const imp = IMPORTANCE[p.importance ?? DEFAULT_IMPORTANCE] ?? IMPORTANCE[DEFAULT_IMPORTANCE]
      return zoom < Math.max(pinOf(p).minZoom, imp.minZoom)
    }
    // Pines que se pueden pulsar ahora mismo (los rótulos de mar no son pines):
    // de sus distancias sale la zona de clic de cada uno.
    const clickable = sorted.filter(p => !isHiddenByZoom(p) && !isDimmed(p) && pinOf(p).shape !== 'label')
    const points = clickable.map(p => {
      const c = map.latLngToContainerPoint([p.lat, p.lng])
      return { id: p.id, x: c.x, y: c.y }
    })
    const target = hitTarget()
    const layout = new LabelLayout(clickable.map((p, i) => ({ ...points[i], r: pinMetrics(p, zoom, p.id === selectedId).sh / 2 })))

    sorted.forEach(place => {
      const isFeatured = place.id === FEATURED.id
      const showPulse = isFeatured && showHint
      const showTooltip = isFeatured && showHint

      const dimmed = isDimmed(place)
      const isLabelOnly = pinOf(place).shape === 'label'

      if (isHiddenByZoom(place)) {
        const existing = markersRef.current.get(place.id)
        if (existing) { map.removeLayer(existing); markersRef.current.delete(place.id) }
        return
      }

      const pt = map.latLngToContainerPoint([place.lat, place.lng])
      const isAnchor = isFeatured || place.id === selectedId
      let labelPos: LabelPos | null = null
      let extraGap = 0
      let seaOffset: [number, number] = [0, 0]
      if (isLabelOnly) {
        const m = seaMetrics(place, zoom)
        const width = textWidth(m.label.toUpperCase(), `italic 500 ${m.fontSize}px ${LABEL_FONT}`, m.fontSize * SEA_SPACING)
        const reach = (seaRank(place) < 6 ? SEA_REACH.big : SEA_REACH.small) * 2 ** (zoom - 6)
        const offsets = SEA_OFFSETS.filter(([dx, dy]) => Math.hypot(dx, dy) <= reach)
        const spot = layout.placeArea(pt.x, pt.y, width, m.fontSize * 1.35, offsets, place.id === selectedId)
        if (!spot) {
          const old = markersRef.current.get(place.id)
          if (old) { map.removeLayer(old); markersRef.current.delete(place.id) }
          return
        }
        seaOffset = spot
      } else if (!dimmed) {
        const m = pinMetrics(place, zoom, place.id === selectedId)
        const box = { id: place.id, x: pt.x, y: pt.y, r: m.sh / 2 }
        const width = textWidth(m.label, `500 ${m.labelSize}px ${LABEL_FONT}`)
        labelPos = layout.place(box, width, m.labelSize * 1.2, m.gap, m.gapX, isAnchor)
        // Un primario rodeado de pines (Troya) prueba un paso más lejos antes de perder el nombre.
        if (!labelPos && impRank(place) === 0) {
          labelPos = layout.place(box, width, m.labelSize * 1.2, m.gap + FAR_GAP, m.gapX + FAR_GAP, false)
          if (labelPos) extraGap = FAR_GAP
        }
      }

      const icon = makeIcon(place, place.id === selectedId, zoom, showPulse, showTooltip, dimmed, labelPos,
        hitSize({ id: place.id, x: pt.x, y: pt.y }, points, target), seaOffset, extraGap)

      const existing = markersRef.current.get(place.id)
      if (existing) { map.removeLayer(existing); markersRef.current.delete(place.id) }

      const isSelected = place.id === selectedId
      const marker = L.marker([place.lat, place.lng], {
        icon,
        keyboard: false,   // el pin ya trae su propio botón interior (tabindex, aria-label, Enter/espacio): sin doble parada de Tab
        zIndexOffset: isSelected ? 2000 : radiusOf(place) >= 5 ? 1000 : radiusOf(place) >= 4 ? 500 : 100,
      })

      if (!dimmed) {
        marker.on('click', e => {
          const id = isLabelOnly ? place.id : nearestPin(map, e.originalEvent, place.id, clickable)
          const chosen = clickable.find(p => p.id === id) ?? place
          if (chosen.id === FEATURED.id && showHint) setShowHint(false)
          cbRef.current(chosen)
        })
        marker.bindTooltip(place.name, { direction: 'top', offset: [0, -12], className: 'pin-tooltip' })
      }
      marker.addTo(map)
      markersRef.current.set(place.id, marker)
    })

    const sync = () => syncTabbable(map)
    sync()
    map.on('moveend', sync)
    return () => { map.off('moveend', sync) }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- los refs son estables; el efecto solo debe repetirse cuando cambian las dependencias listadas
  }, [places, selectedId, zoom, showHint, periodId, corpus, statusActive, typeActive, placesActive, natureActive, territoriesActive, letraLista])
}
