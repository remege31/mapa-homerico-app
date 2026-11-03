import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import type { Place, Journey } from '../../types/place'
import { WAYPOINTS } from '../../content/waypoints'
import { SEA_PATHS } from '../../content/seaPaths'
import { routeColor } from '../../content/routeColors'
import { routeGroupFor } from '../../content/routeGroups'
import { scenesOf, STORY_JOURNEY_BY_ROUTE, type StoryJourneyId } from '../../content/scenes'
import { shipIcon } from '../shipIcon'
import '../ship.css'

/* Estela animada del modo relato (Fase 3).
 *
 * Mientras el relato está visible dibuja, sobre el viaje activo, los tramos
 * (paradas consecutivas de su ruta) que el lector ya ha "vivido":
 *   - un tramo se considera vivido cuando AMBAS paradas ya han salido como
 *     escena (el orden de las escenas es el del poema y el de la ruta es el
 *     del relato de Odiseo; por eso se calcula por tramos y no por posición);
 *   - al avanzar UNA escena hacia delante, el tramo que termina en la nueva
 *     escena se traza poco a poco y una nave lo recorre, en sincronía con el
 *     vuelo de la cámara;
 *   - en cualquier otro caso (retroceder, saltar, volver al relato) la estela
 *     aparece completa, sin animar.
 * `prefers-reduced-motion`: sin animación ni nave; el tramo aparece completo.
 * Capa propia: no depende del interruptor "Rutas" ni de useRoutes (que
 * reconstruye todo al cambiar el zoom y reiniciaría la animación). */

export interface StoryTrail { journey: StoryJourneyId; idx: number }

const CAMERA_DELAY_MS = 350            // mismo retraso que el flyTo de MapView
const MEASURE_ZOOM = 6                 // zoom fijo solo para medir longitudes
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type LL = [number, number]

export function useStoryTrail(opts: {
  mapRef: RefObject<L.Map | null>
  places: Place[]
  trail: StoryTrail | null
}) {
  const { mapRef, places, trail } = opts
  const prevRef = useRef<StoryTrail | null>(null)

  useEffect(() => {
    const map = mapRef.current
    let raf = 0
    let timer = 0
    let group: L.LayerGroup | null = null
    const current = trail ? { journey: trail.journey, idx: trail.idx } : null

    const cleanup = () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      if (group && map) map.removeLayer(group)
      // Se guarda aquí (no al empezar) para que el avance +1 se detecte en la
      // siguiente ejecución del efecto y no se pierda con el doble montaje de React.
      prevRef.current = current
    }

    if (!map || !trail || !places.length) { prevRef.current = null; return cleanup }

    // 1) Viaje del relato → ruta y coordenadas.
    let route: string[] | undefined
    let color = '#1B4B5A'
    for (const p of places) {
      for (const c of p.characters ?? []) {
        for (const j of (c.journeys ?? []) as Journey[]) {
          if (route || !j.name || STORY_JOURNEY_BY_ROUTE[j.name] !== trail.journey) continue
          route = j.route
          color = routeGroupFor(j.name)?.color ?? routeColor(c.name)
        }
      }
    }
    if (!route || route.length < 2) { prevRef.current = null; return cleanup }
    const coord: Record<string, LL> = { ...WAYPOINTS }
    places.forEach(p => { coord[p.id] = [p.lat, p.lng] })

    // 2) Escena → posición en la ruta (si una parada se repite, p. ej. Ítaca en
    //    la Telemaquia, cada escena toma la siguiente aparición sin usar).
    const scenes = scenesOf(trail.journey)
    const used = new Set<number>()
    const sceneStop = scenes.map(sc => {
      for (let i = 0; i < route!.length; i++) {
        if (route![i] === sc.placeId && !used.has(i)) { used.add(i); return i }
      }
      return -1
    })
    const visited = new Set(sceneStop.slice(0, trail.idx + 1).filter(i => i >= 0))
    const here = sceneStop[trail.idx]

    // 3) Tramos vividos; el que termina en la escena actual se anima solo al avanzar +1.
    const prev = prevRef.current
    const stepForward = !!prev && prev.journey === trail.journey && trail.idx === prev.idx + 1
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const legs: number[] = []
    for (let i = 0; i < route.length - 1; i++) {
      if (visited.has(i) && visited.has(i + 1) && coord[route[i]] && coord[route[i + 1]]) legs.push(i)
    }
    const animLeg = (stepForward && !reduced && here > 0 && legs.includes(here - 1)) ? here - 1 : -1

    const legPath = (i: number): LL[] => [
      coord[route![i]], ...(SEA_PATHS[`${route![i]}>${route![i + 1]}`] ?? []), coord[route![i + 1]],
    ]

    // 4) Dibujo.
    const pane = (name: string, z: string) => {
      const p = map.getPane(name) ?? map.createPane(name)
      p.style.zIndex = z
      p.style.pointerEvents = 'none'
    }
    pane('storyTrail', '450')   // sobre territorios (400), bajo los pines (600)
    pane('storyShip', '650')    // la nave pasa por encima de los pines
    group = L.layerGroup().addTo(map)
    const g = group
    const halo = (pts: LL[]) => L.polyline(pts, { pane: 'storyTrail', color: '#fff', weight: 9, opacity: 0.85, interactive: false, lineCap: 'round', lineJoin: 'round' })
    const stroke = (pts: LL[]) => L.polyline(pts, { pane: 'storyTrail', color, weight: 4, opacity: 1, interactive: false, lineCap: 'round', lineJoin: 'round' })

    legs.forEach(i => {
      if (i === animLeg) return
      const pts = legPath(i)
      halo(pts).addTo(g); stroke(pts).addTo(g)
    })

    if (animLeg >= 0) {
      const pts = legPath(animLeg)
      const px = pts.map(p => map.project(p, MEASURE_ZOOM))
      const cum = [0]
      for (let k = 1; k < px.length; k++) cum.push(cum[k - 1] + px[k].distanceTo(px[k - 1]))
      const total = cum[cum.length - 1] || 1
      const duration = Math.min(3200, Math.max(1600, 900 + total * 6))

      const haloLine = halo([pts[0]]).addTo(g)
      const line = stroke([pts[0]]).addTo(g)
      const ship = L.marker(pts[0], { icon: shipIcon(color), pane: 'storyShip', interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(g)
      const flip = () => ship.getElement()?.querySelector('.ship-flip') as HTMLElement | null

      const at = (d: number): { ll: L.LatLng; seg: number } => {
        let k = 1
        while (k < cum.length - 1 && cum[k] < d) k++
        const t = (d - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1)
        const a = px[k - 1], b = px[k]
        return { ll: map.unproject(L.point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t), MEASURE_ZOOM), seg: k }
      }

      const t0 = performance.now() + CAMERA_DELAY_MS
      const frame = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - t0) / duration))
        const d = ease(t) * total
        const { ll, seg } = at(d)
        const drawn = [...pts.slice(0, seg), ll] as L.LatLngExpression[]
        line.setLatLngs(drawn); haloLine.setLatLngs(drawn)
        ship.setLatLng(ll)
        flip()?.classList.toggle('west', px[seg].x < px[seg - 1].x)
        if (t < 1) { raf = requestAnimationFrame(frame); return }
        line.setLatLngs(pts); haloLine.setLatLngs(pts)
        ship.getElement()?.classList.add('ship-arrived')
        timer = window.setTimeout(() => g.removeLayer(ship), 700)
      }
      raf = requestAnimationFrame(frame)
    }

    return cleanup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trail?.journey, trail?.idx, places])
}
