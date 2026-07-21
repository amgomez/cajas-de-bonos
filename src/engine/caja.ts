import type { CajaSnapshot } from './tipos'

export function calcularCaja(cupon: number, precioBono: number, r: number): CajaSnapshot {
  const efectivo = (100 * cupon) / precioBono
  const silenciosa = 100 * r - efectivo
  return { efectivo, silenciosa }
}

export interface ItemMezcla {
  nominal: number
  cupon: number
  precio: number
}

export interface Mezcla extends CajaSnapshot {
  cuponMedio: number
  precioMedio: number
  mvTotal: number
  mv: number[]
}

export function calcularMezcla(items: ItemMezcla[], r: number): Mezcla {
  const nominalTotal = items.reduce((s, b) => s + b.nominal, 0)
  const mv = items.map((b) => (b.nominal * b.precio) / 100)
  const mvTotal = mv.reduce((s, v) => s + v, 0)
  const cuponesEuros = items.reduce((s, b) => s + (b.nominal * b.cupon) / 100, 0)

  const efectivo = (100 * cuponesEuros) / mvTotal
  const silenciosa = 100 * r - efectivo
  const cuponMedio = (100 * cuponesEuros) / nominalTotal
  const precioMedio = (100 * mvTotal) / nominalTotal

  return { efectivo, silenciosa, cuponMedio, precioMedio, mvTotal, mv }
}
