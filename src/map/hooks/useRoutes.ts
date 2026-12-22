import { useEffect } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import { textoLegible, FONDOS_MAPA } from '../../utils/contraste'
import type { Place, Character, Journey, SelectedRoute } from '../../types/place'
import { WAYPOINTS } from '../../content/waypoints'
import { routeColor } from '../../content/routeColors'
import { routeGroupFor } from '../../content/routeGroups'
import { periodToEra } from '../../content/periods'
import { DEFAULT_PERIOD, DEFAULT_CORPUS } from '../../config'

/* Capa de rutas: polilíneas punteadas por personaje, con hover (tooltip +
 * engrosado) y clic (selecciona la ruta). Soporta rutas simples y viajes
 * múltiples. Filtra por época activa via periodToEra(character.period).
 * Cada journey se colorea y filtra por su grupo (routeGroups.ts): oculto si
 * el grupo no aplica al corpus activo (control de obra) o está desactivado
 * en los sub-toggles de la capa "Rutas". Un journey sin grupo conocido usa
 * el color por-personaje de siempre y no se filtra (compatibilidad). */
export function useRoutes(opts: {
  mapRef: RefObject<L.Map | null>
  routesLayerRef: RefObject<L.LayerGroup | null>
  onSelectRef: RefObject<((r: SelectedRoute) => void) | undefined>
  routesActive: boolean
  places: Place[]
  periodId: string
  corpus: string
  routeGroupActiveIds: string[]
  zoom: number
  selectedCharacter: string | undefined
  selectedJourneyIdx: number | undefined
}) {
  const {
    mapRef, routesLayerRef, onSelectRef,
    routesActive, places, periodId, corpus, routeGroupActiveIds, zoom, selectedCharacter, selectedJourneyIdx,
  } = opts

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (routesLayerRef.current) { map.removeLayer(routesLayerRef.current); routesLayerRef.current = null }
    if (!routesActive || !places.length) return

    const coordMap: Record<string, [number, number]> = { ...WAYPOINTS }
    places.forEach(p => { coordMap[p.id] = [p.lat, p.lng] })

    const midpoint = (pts: [number, number][]): [number, number] => {
      let total = 0
      for (let j = 1; j < pts.length; j++) {
        const dlat = pts[j][0] - pts[j - 1][0], dlng = pts[j][1] - pts[j - 1][1]
        total += Math.sqrt(dlat * dlat + dlng * dlng)
      }
      let remaining = total / 2
      let mid: [number, number] = pts[0]
      for (let j = 1; j < pts.length; j++) {
        const dlat = pts[j][0] - pts[j - 1][0], dlng = pts[j][1] - pts[j - 1][1]
        const seg = Math.sqrt(dlat * dlat + dlng * dlng)
        if (remaining <= seg) { const t = remaining / seg; mid = [pts[j - 1][0] + t * dlat, pts[j - 1][1] + t * dlng]; break }
        remaining -= seg
      }
      return mid
    }
    const labelIcon = (text: string, color: string) => L.divIcon({
      className: '', iconSize: [100, 20], iconAnchor: [50, 10],
      html: `<div style="font-family:var(--font);font-size:12px;font-weight:600;color:${textoLegible(color, FONDOS_MAPA)};
        background:rgba(245,240,232,0.9);border:1px solid ${color};border-radius:4px;padding:2px 8px;
        white-space:nowrap;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,0.15);cursor:pointer;">${text}</div>`,
    })

    const group = L.layerGroup()
    type CData = { c: Character }
    const byName = new Map<string, CData>()
    places.forEach(place => {
      (place.characters ?? []).forEach(c => {
        if (!c.route && !c.journeys) return
        if (periodId !== DEFAULT_PERIOD && periodToEra(c.period ?? '') !== periodId) return
        const existing = byName.get(c.name)
        const hasJourneys = !!c.journeys && c.journeys.length > 0
        if (!existing || (hasJourneys && !existing.c.journeys)) byName.set(c.name, { c })
      })
    })

    const hasSelection = !!selectedCharacter
    const corpusFilterOn = corpus !== DEFAULT_CORPUS

    byName.forEach(({ c }, name) => {
      const isSame = hasSelection && selectedCharacter === name
      const journeys: Journey[] | undefined = c.journeys
      const hasJourneys = journeys && journeys.length > 0

      if (hasJourneys) {
        journeys.forEach((journey, jIdx) => {
          const group0 = routeGroupFor(journey.name)
          if (group0) {
            if (corpusFilterOn && group0.corpus !== corpus) return
            if (!routeGroupActiveIds.includes(group0.id)) return
          }
          const color = group0 ? group0.color : routeColor(c.name)
          const pts = journey.route.filter(id => coordMap[id]).map(id => coordMap[id])
          if (pts.length < 2) return
          const isActive = isSame && selectedJourneyIdx === jIdx
          const opacity = hasSelection ? (isActive ? 0.9 : isSame ? 0.5 : 0.2) : 0.8
          const payload: SelectedRoute = {
            name: c.name, role: c.role ?? '', period: c.period ?? '', description: c.description ?? '',
            references: journey.references ?? c.references ?? [], route: journey.route, color,
            characterId: name, journeyIdx: jIdx, journeyName: journey.name, journeys,
          }
          const baseWeight = isActive ? 5 : 2
          if (isActive) L.polyline(pts, { color: '#fff', weight: baseWeight + 6, opacity: 0.85, interactive: false }).addTo(group)
          const visLine = L.polyline(pts, { color, weight: baseWeight, opacity: isActive ? 1 : opacity, dashArray: isActive ? undefined : '6 4', interactive: false })
          visLine.addTo(group)
          const tip = journey.name ? `${c.name} — ${journey.name}` : c.name
          L.polyline(pts, { color, weight: 20, opacity: 0 })
            .bindTooltip(tip, { sticky: true, direction: 'top', className: 'ruta-tooltip', opacity: 1 })
            .on('mouseover', () => visLine.setStyle({ weight: 4, opacity: Math.max(opacity, 0.85) }))
            .on('mouseout', () => visLine.setStyle({ weight: baseWeight, opacity }))
            .on('click', () => onSelectRef.current?.(payload))
            .addTo(group)
        })
        if (isSame && zoom >= 7) {
          const firstJourneyIdx = journeys.findIndex(v => v.route.filter(id => coordMap[id]).length >= 2)
          const firstJourney = firstJourneyIdx >= 0 ? journeys[firstJourneyIdx] : undefined
          const firstGroup = firstJourney ? routeGroupFor(firstJourney.name) : undefined
          const firstPts = firstJourney ? firstJourney.route.filter(id => coordMap[id]).map(id => coordMap[id]) : undefined
          if (firstJourney && firstPts && c.name.trim()) {
            const color = firstGroup ? firstGroup.color : routeColor(c.name)
            const mid = midpoint(firstPts)
            const payload0: SelectedRoute = {
              name: c.name, role: c.role ?? '', period: c.period ?? '', description: c.description ?? '',
              references: firstJourney.references ?? c.references ?? [], route: firstJourney.route, color,
              characterId: name, journeyIdx: firstJourneyIdx, journeyName: firstJourney.name, journeys,
            }
            L.marker(mid, { icon: labelIcon(`${c.name} · ${journeys.length}`, color), interactive: true, zIndexOffset: 500 })
              .on('click', () => onSelectRef.current?.(payload0)).addTo(group)
          }
        }
      } else {
        const color = routeColor(c.name)
        const pts = (c.route ?? []).filter(id => coordMap[id]).map(id => coordMap[id])
        if (pts.length < 2) return
        const opacity = hasSelection ? (isSame ? 0.9 : 0.2) : 0.8
        const payload: SelectedRoute = {
          name: c.name, role: c.role ?? '', period: c.period ?? '', description: c.description ?? '',
          references: c.references ?? [], route: c.route ?? [], color,
          characterId: name, journeyIdx: 0, journeys: undefined,
        }
        const baseWeight = isSame ? 5 : 2
        if (isSame) L.polyline(pts, { color: '#fff', weight: baseWeight + 6, opacity: 0.85, interactive: false }).addTo(group)
        const visLine = L.polyline(pts, { color, weight: baseWeight, opacity: isSame ? 1 : opacity, dashArray: isSame ? undefined : '6 4', interactive: false })
        visLine.addTo(group)
        L.polyline(pts, { color, weight: 20, opacity: 0 })
          .bindTooltip(c.name, { sticky: true, direction: 'top', className: 'ruta-tooltip', opacity: 1 })
          .on('mouseover', () => visLine.setStyle({ weight: 4, opacity: Math.max(opacity, 0.85) }))
          .on('mouseout', () => visLine.setStyle({ weight: baseWeight, opacity }))
          .on('click', () => onSelectRef.current?.(payload))
          .addTo(group)
        if (isSame && zoom >= 7 && c.name.trim()) {
          const mid = midpoint(pts)
          L.marker(mid, { icon: labelIcon(c.name, color), interactive: true, zIndexOffset: 500 })
            .on('click', () => onSelectRef.current?.(payload)).addTo(group)
        }
      }
    })

    group.addTo(map)
    routesLayerRef.current = group
  // eslint-disable-next-line react-hooks/exhaustive-deps -- los refs son estables; el efecto solo debe repetirse cuando cambian las dependencias listadas
  }, [routesActive, places, periodId, corpus, routeGroupActiveIds, zoom, selectedCharacter, selectedJourneyIdx])
}
