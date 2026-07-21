import type { EstadoAnual } from './tipos'

export function valorTotalSimple(estados: EstadoAnual[]): number[] {
  let acumulado = 0
  return estados.map((e) => {
    acumulado += e.dividendo
    return e.nav + acumulado
  })
}

export function valorTotalReinvertido(estados: EstadoAnual[]): number[] {
  let acumulado = 0
  return estados.map((e) => {
    acumulado = acumulado * (1 + e.r / 100) + e.dividendo
    return e.nav + acumulado
  })
}
