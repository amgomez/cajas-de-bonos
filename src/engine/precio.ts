const NOMINAL = 100

export function factorAnualidad(r: number, n: number): number {
  if (r === 0) return n
  return (1 - Math.pow(1 + r, -n)) / r
}

export function precio(cupon: number, n: number, r: number): number {
  if (n === 0) return NOMINAL
  if (r === 0) return cupon * n + NOMINAL
  return cupon * factorAnualidad(r, n) + NOMINAL / Math.pow(1 + r, n)
}
