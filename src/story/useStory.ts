import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Place } from '../types/place'
import { SCENES, scenesOf, sceneById, DEFAULT_SCENE_ZOOM, type Scene, type StoryJourneyId } from '../content/scenes'

/* Estado del modo relato. `visible=false` = el lector salió a explorar el mapa
 * libremente sin perder su posición (botón "Volver al relato"). */
interface StoryState { journey: StoryJourneyId; idx: number; visible: boolean }

export function useStory(opts: {
  places: Place[]
  onFocus: (lat: number, lng: number, zoom: number) => void
}) {
  const { places, onFocus } = opts
  const [state, setState] = useState<StoryState | null>(null)

  const journey = state?.journey
  const list = useMemo(() => (journey ? scenesOf(journey) : []), [journey])
  const scene: Scene | undefined = state ? list[state.idx] : undefined

  // Cámara: se desplaza a la escena activa (y se reencuadra al volver al relato).
  useEffect(() => {
    if (!state?.visible || !scene) return
    const p = places.find(pl => pl.id === scene.placeId)
    if (p) onFocus(p.lat, p.lng, scene.zoom ?? DEFAULT_SCENE_ZOOM)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene?.id, state?.visible, places.length])

  const start = useCallback((journey: StoryJourneyId, idx = 0) => setState({ journey, idx, visible: true }), [])
  const step = useCallback((delta: number) => setState(s => {
    if (!s) return s
    const n = scenesOf(s.journey).length
    return { ...s, idx: Math.min(n - 1, Math.max(0, s.idx + delta)) }
  }), [])
  const goToScene = useCallback((id: string) => {
    const target = sceneById(id)
    if (!target) return
    setState({ journey: target.journey, idx: scenesOf(target.journey).findIndex(s => s.id === id), visible: true })
  }, [])
  const pause = useCallback(() => setState(s => (s && s.visible ? { ...s, visible: false } : s)), [])
  const resume = useCallback(() => setState(s => (s ? { ...s, visible: true } : s)), [])
  const exit = useCallback(() => setState(null), [])

  return { state, scene, list, total: list.length, start, step, goToScene, pause, resume, exit, all: SCENES }
}
