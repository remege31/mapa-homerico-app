/* Helpers para las capas GeoJSON de territorio: recorte a la región,
 * caché en memoria y centroide para etiquetas. Parámetros desde config. */
import { REGION_BOUNDS, GEOJSON_BY_PERIOD } from '../config'

export { GEOJSON_BY_PERIOD }

/* Caché url → promesa del GeoJSON (evita re-fetch al cambiar el zoom). */
export const geojsonCache = new Map<string, Promise<GeoJSON.FeatureCollection>>()

export function isInRegion(feature: GeoJSON.Feature): boolean {
  const { minLat, maxLat, minLng, maxLng } = REGION_BOUNDS
  const inside = ([lng, lat]: number[]) =>
    lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng
  try {
    const geom = feature.geometry
    if (geom.type === 'Polygon') return geom.coordinates[0].some(inside)
    if (geom.type === 'MultiPolygon') return geom.coordinates.some(poly => poly[0].some(inside))
  } catch { /* ignore */ }
  return false
}

export function getPolygonCenter(feature: GeoJSON.Feature): [number, number] | null {
  try {
    const geom = feature.geometry
    let coords: number[][] = []
    if (geom.type === 'Polygon') coords = geom.coordinates[0]
    else if (geom.type === 'MultiPolygon') {
      let maxLen = 0
      for (const poly of geom.coordinates) {
        if (poly[0].length > maxLen) { maxLen = poly[0].length; coords = poly[0] }
      }
    }
    if (!coords.length) return null
    const lngSum = coords.reduce((s, c) => s + c[0], 0)
    const latSum = coords.reduce((s, c) => s + c[1], 0)
    return [latSum / coords.length, lngSum / coords.length]
  } catch { return null }
}
