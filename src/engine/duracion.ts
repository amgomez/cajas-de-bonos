import { precio } from './precio'

export function duracionMacaulay(cupon: number, n: number, r: number): number {
  if (n === 0) return 0

  const p = precio(cupon, n, r)
  let sumaPonderada = 0
  for (let t = 1; t <= n; t++) {
    const flujo = t === n ? cupon + 100 : cupon
    sumaPonderada += (t * flujo) / Math.pow(1 + r, t)
  }
  return sumaPonderada / p
}

export function duracionModificada(cupon: number, n: number, r: number): number {
  return duracionMacaulay(cupon, n, r) / (1 + r)
}

export interface ItemDuracion {
  cupon: number
  n: number
  peso: number
}

export function duracionCartera(items: ItemDuracion[], r: number): number {
  const pesoTotal = items.reduce((s, i) => s + i.peso, 0)
  return items.reduce((s, i) => s + (i.peso / pesoTotal) * duracionModificada(i.cupon, i.n, r), 0)
}
