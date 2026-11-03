import { useEffect } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import type { SelectedTerritory } from '../../types/place'
import type { Lang } from '../../i18n'
import {
  getTerritoryColor, getTerritoryCategory, getTerritoryName,
} from '../../content/territories'
import { GEOJSON_BY_PERIOD, geojsonCache, isInRegion, getPolygonCenter } from '../mapGeo'
import { GEOJSON_NAME_PROP, LAYERS } from '../../config'

type TLayer = L.Path & { feature?: { properties?: Record<string, unknown> } }

/* Estatus editorial de la REGIÓN → estilo de BORDE (no de relleno), espejando
 * la codificación de los pines pero movida al contorno para no competir con el
 * color de estatus de los pines (doble canal, ver docs/REGIONES_territorios.md).
 *   historico → sólido · semi-legendario → discontinuo · mitico → punteado. */
const REGION_STROKE: Record<string, { color: string; weight: number; dashArray?: string }> = {
  historico:          { color: '#5E3116', weight: 1.5 },
  'semi-legendario':  { color: '#7A5320', weight: 1.5, dashArray: '6 4' },
  mitico:             { color: '#3B4759', weight: 1.5, dashArray: '2 4' },
  default:            { color: '#8B7355', weight: 1.5 },
}

/* Capa GeoJSON de territorios con fade in/out entre períodos y etiquetas.
 * `interactive` sale de config.LAYERS.territories.interactive:
 *   true  → polígonos clicables (abren el panel de territorio).
 *   false → clics atraviesan al mapa; solo las etiquetas son clicables. */
export function useTerritoryLayer(opts: {
  mapRef: RefObject<L.Map | null>
  requestIdRef: RefObject<number>
  fadeOutTimeoutRef: RefObject<number | null>
  fadeInTimeoutRef: RefObject<number | null>
  pendingOldRef: RefObject<{ layer: L.GeoJSON | null; labels: L.Marker[] } | null>
  territoriesLayerRef: RefObject<L.GeoJSON | null>
  labelMarkersRef: RefObject<L.Marker[]>
  onSelectRef: RefObject<((t: SelectedTerritory) => void) | undefined>
  selectedRef: RefObject<SelectedTerritory | null | undefined>
  territoriesActive: boolean
  periodId: string
  zoom: number
  lang: Lang
}) {
  const {
    mapRef, requestIdRef, fadeOutTimeoutRef, fadeInTimeoutRef, pendingOldRef,
    territoriesLayerRef, labelMarkersRef, onSelectRef, selectedRef,
    territoriesActive, periodId, zoom, lang,
  } = opts

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const myRequestId = ++requestIdRef.current

    if (fadeOutTimeoutRef.current) {
      clearTimeout(fadeOutTimeoutRef.current)
      fadeOutTimeoutRef.current = null
      if (pendingOldRef.current) {
        const { layer, labels } = pendingOldRef.current
        if (layer) map.removeLayer(layer)
        labels.forEach(m => map.removeLayer(m))
        pendingOldRef.current = null
      }
    }
    if (fadeInTimeoutRef.current) { clearTimeout(fadeInTimeoutRef.current); fadeInTimeoutRef.current = null }

    const oldLayer = territoriesLayerRef.current
    const oldLabels = labelMarkersRef.current
    territoriesLayerRef.current = null
    labelMarkersRef.current = []

    if (oldLayer || oldLabels.length) {
      oldLayer?.setStyle({ fillOpacity: 0, opacity: 0 })
      oldLabels.forEach(m => { const el = m.getElement(); if (el) el.style.opacity = '0' })
      pendingOldRef.current = { layer: oldLayer, labels: oldLabels }
      fadeOutTimeoutRef.current = window.setTimeout(() => {
        if (mapRef.current) {
          if (oldLayer) mapRef.current.removeLayer(oldLayer)
          oldLabels.forEach(m => mapRef.current!.removeLayer(m))
        }
        pendingOldRef.current = null
        fadeOutTimeoutRef.current = null
      }, 300)
    }

    if (!territoriesActive) return
    const url = GEOJSON_BY_PERIOD[periodId]
    if (!url) return

    let cached = geojsonCache.get(url)
    if (!cached) {
      cached = fetch(url).then(r => { if (!r.ok) throw new Error(`GeoJSON ${r.status}`); return r.json() as Promise<GeoJSON.FeatureCollection> })
      cached.catch(() => geojsonCache.delete(url))
      geojsonCache.set(url, cached)
    }

    const clickable = LAYERS.territories.interactive
    const nameOf = (f?: { properties?: Record<string, unknown> }) => String(f?.properties?.[GEOJSON_NAME_PROP] ?? '')

    cached.then((data: GeoJSON.FeatureCollection) => {
      if (!mapRef.current || myRequestId !== requestIdRef.current) return
      const filtered = { ...data, features: data.features.filter(isInRegion) }

      const layer = L.geoJSON(filtered, {
        interactive: clickable,
        style: (feature) => {
          // Relleno NEUTRO y tenue (fondo); el estatus vive en el BORDE.
          const fillColor = getTerritoryColor(nameOf(feature))
          const status = String((feature as { properties?: Record<string, unknown> })?.properties?.status ?? '')
          const st = REGION_STROKE[status] ?? REGION_STROKE.default
          return { className: 'territorio-shape', fillColor, fillOpacity: 0, color: st.color, weight: st.weight, dashArray: st.dashArray, opacity: 0 }
        },
        onEachFeature: (feature, featureLayer) => {
          const name = nameOf(feature)
          if (!name) return
          const payload = (): SelectedTerritory => ({
            nameEN: name,
            nameLocal: getTerritoryName(lang, name),
            category: getTerritoryCategory(name),
            color: getTerritoryColor(name),
            period: periodId,
          })
          if (clickable) featureLayer.on('click', () => onSelectRef.current?.(payload()))

          const center = getPolygonCenter(feature)
          if (!center) return
          const color = getTerritoryColor(name)
          const labelFontSize = zoom >= 7 ? 11 : zoom === 6 ? 9 : 7
          const showCat = zoom >= 6
          const catFontSize = Math.max(7, labelFontSize - 2)
          const cat = getTerritoryCategory(name)

          const labelIcon = L.divIcon({
            className: '', iconSize: [120, 32], iconAnchor: [60, 16],
            html: `<div style="text-align:center;pointer-events:none;user-select:none;">
              <div style="font-family:var(--font);font-size:${labelFontSize}px;font-weight:600;color:${color};
                text-transform:uppercase;letter-spacing:0.06em;line-height:1.3;
                text-shadow:0 0 4px var(--label-halo),0 0 8px var(--label-halo);">${getTerritoryName(lang, name)}</div>
              ${cat && showCat ? `<div style="font-family:var(--font);font-size:${catFontSize}px;color:#6B6054;
                text-shadow:0 0 3px var(--label-halo),0 0 6px var(--label-halo);margin-top:1px;">${cat}</div>` : ''}
            </div>`,
          })
          const labelMarker = L.marker(center, { icon: labelIcon, interactive: true, zIndexOffset: 200 })
          labelMarker.on('click', () => onSelectRef.current?.(payload()))
          labelMarker.addTo(mapRef.current!)
          const el = labelMarker.getElement()
          if (el) { el.style.transition = 'opacity 300ms ease'; el.style.opacity = '0' }
          labelMarkersRef.current.push(labelMarker)
        },
      })

      layer.addTo(mapRef.current)
      layer.bringToBack()
      territoriesLayerRef.current = layer

      fadeInTimeoutRef.current = window.setTimeout(() => {
        layer.setStyle({ fillOpacity: 0.12, opacity: 0.85 })
        const sel = selectedRef.current
        if (sel) layer.eachLayer(l => {
          const fl = l as TLayer
          if (nameOf(fl.feature) === sel.nameEN) fl.setStyle({ fillOpacity: 0.5, weight: 4.5, opacity: 1 })
          else fl.setStyle({ fillOpacity: 0.05, weight: 1.5, opacity: 0.4 })
        })
        labelMarkersRef.current.forEach(m => { const el = m.getElement(); if (el) el.style.opacity = '1' })
        fadeInTimeoutRef.current = null
      }, 30)
    }).catch(console.error)

    return () => {
      if (fadeOutTimeoutRef.current) clearTimeout(fadeOutTimeoutRef.current)
      if (fadeInTimeoutRef.current) clearTimeout(fadeInTimeoutRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- los refs son estables; el efecto solo debe repetirse cuando cambian las dependencias listadas
  }, [territoriesActive, periodId, zoom, lang])
}
