import type { EstadoAnual } from '../engine/tipos'
import { useEstadoApp } from './EstadoAppContext'

export function useEstadoAnioActual(): EstadoAnual {
  const { timeline, anioActual } = useEstadoApp()
  return timeline[anioActual]
}
