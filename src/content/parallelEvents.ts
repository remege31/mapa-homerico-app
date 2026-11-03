/* Eventos paralelos: sucesos globales por época, mostrados en el panel de
 * territorio según el período activo. CONTENIDO — vacío por defecto. */
export interface ParallelEvent {
  id: string
  actor: string            // civilización / actor
  historicalPeriod: string // etiqueta de período histórico (texto libre)
  periods: string[]        // ids de config.PERIODS en los que aplica
  event: string
  description: string
}

export const PARALLEL_EVENTS: ParallelEvent[] = [
  // EJEMPLO → { id, actor, historicalPeriod, periods: ['periodo_1'], event, description }
]
