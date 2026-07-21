import { describe, expect, it } from 'vitest'
import { precio } from '../precio'
import { calcularCaja } from '../caja'

const TOL_PRECIO = 0.1
const TOL_CAJA = 0.02

describe('precio + caja — fixtures numéricos (sección 11)', () => {
  it('par exacta: C=4, n=25, r=4%', () => {
    const p = precio(4, 25, 0.04)
    expect(p).toBeCloseTo(100.0, 1)
    const { efectivo, silenciosa } = calcularCaja(4, p, 0.04)
    expect(efectivo).toBeCloseTo(4.0, 2)
    expect(silenciosa).toBeCloseTo(0.0, 2)
  })

  it('descuento profundo: C=1.25, n=24, r=4%', () => {
    const p = precio(1.25, 24, 0.04)
    expect(Math.abs(p - 58.1)).toBeLessThan(TOL_PRECIO)
    const { efectivo, silenciosa } = calcularCaja(1.25, p, 0.04)
    expect(Math.abs(efectivo - 2.15)).toBeLessThan(TOL_CAJA)
    expect(Math.abs(silenciosa - 1.85)).toBeLessThan(TOL_CAJA)
  })

  it('shock a 5% (a): C=4, n=25, r=5%', () => {
    const p = precio(4, 25, 0.05)
    expect(Math.abs(p - 85.9)).toBeLessThan(TOL_PRECIO)
    const { efectivo, silenciosa } = calcularCaja(4, p, 0.05)
    expect(Math.abs(efectivo - 4.66)).toBeLessThan(TOL_CAJA)
    expect(Math.abs(silenciosa - 0.34)).toBeLessThan(TOL_CAJA)
  })

  it('shock a 5% (b): C=1.25, n=24, r=5%', () => {
    const p = precio(1.25, 24, 0.05)
    expect(Math.abs(p - 48.3)).toBeLessThan(TOL_PRECIO)
    const { efectivo, silenciosa } = calcularCaja(1.25, p, 0.05)
    expect(Math.abs(efectivo - 2.59)).toBeLessThan(TOL_CAJA)
    expect(Math.abs(silenciosa - 2.41)).toBeLessThan(TOL_CAJA)
  })

  it('sobre la par: C=5, n=25, r=4%', () => {
    const p = precio(5, 25, 0.04)
    expect(p).toBeGreaterThan(100)
    const { silenciosa } = calcularCaja(5, p, 0.04)
    expect(silenciosa).toBeLessThan(0)
  })

  it('r=0: C=2, n=10, r=0% — sin división por cero', () => {
    const p = precio(2, 10, 0)
    expect(p).toBeCloseTo(120, 1)
    expect(Number.isFinite(p)).toBe(true)
  })

  it('n=0: el bono vence y devuelve el nominal', () => {
    expect(precio(4, 0, 0.04)).toBe(100)
    expect(precio(1.25, 0, 0)).toBe(100)
  })
})
