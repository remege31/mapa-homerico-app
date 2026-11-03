/* ============================================================================
 * content/seaPaths.ts — Puntos intermedios en el mar para las rutas animadas.
 * ----------------------------------------------------------------------------
 * Por defecto la nave del modo relato sigue la línea recta entre dos paradas.
 * Si un tramo cruza tierra (una isla, un cabo), se añaden aquí puntos
 * intermedios por los que la nave navega rodeándola. NO hace falta tocar
 * código: basta con añadir una entrada.
 *
 * Clave:  'origen>destino'  (ids de lugar, en el sentido del viaje)
 * Valor:  lista ORDENADA de [lat, lng] por los que pasa el tramo, sin incluir
 *         el origen ni el destino (esos salen de las fichas de lugar).
 *
 * Ejemplo (inventado, solo para ilustrar el formato):
 *   'citera>lotofagos': [[35.9, 22.8], [34.6, 21.5]],
 *
 * PLANTILLA: vacío. Los puntos deben revisarlos /investigador y /datos
 * (ver investigacion_mar_homerico.md); aquí solo se guardan las coordenadas.
 * ==========================================================================*/
export const SEA_PATHS: Record<string, [number, number][]> = {}
