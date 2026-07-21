import { describe, expect, it } from 'vitest'
import { simular } from '../simulacion'
import { precio } from '../precio'
import { valorTotalReinvertido } from '../valorTotal'
import type { Bono, Config, Escenario } from '../tipos'

const configBase: Config = {
  horizonte: 30,
  umbralRotacion: 20,
  vencimientoEmision: 30,
  participaciones: 100,
}

const bonosDTLE: Bono[] = [
  { id: 'a', nombre: 'Bono A', cupon: 1.25, vencimiento: 24, nominal: 100 },
  { id: 'b', nombre: 'Bono B', cupon: 4.75, vencimiento: 29, nominal: 100 },
]

describe('simular — invariantes (sección 11)', () => {
  it('I1: efectivo + silenciosa = r para todo bono y la mezcla, en todos los años', () => {
    const escenario: Escenario = { rInicial: 4, shocks: [{ anio: 5, delta: 1 }, { anio: 12, delta: -2 }] }
    const estados = simular(configBase, bonosDTLE, escenario)

    for (const estado of estados) {
      for (const bono of estado.bonos) {
        expect(bono.efectivo + bono.silenciosa).toBeCloseTo(estado.r, 2)
      }
      expect(estado.mezcla.efectivo + estado.mezcla.silenciosa).toBeCloseTo(estado.r, 2)
    }
  })

  it('I2: aplicar un shock en el año t no cambia el dividendo del año t', () => {
    const sinShock: Escenario = { rInicial: 4, shocks: [] }
    const conShock: Escenario = { rInicial: 4, shocks: [{ anio: 3, delta: 3 }] }

    const estadosA = simular(configBase, bonosDTLE, sinShock)
    const estadosB = simular(configBase, bonosDTLE, conShock)

    expect(estadosB[3].dividendo).toBeCloseTo(estadosA[3].dividendo, 6)
  })

  it('I3: la caja de la mezcla coincide con la agregación por valor de mercado de las cajas individuales', () => {
    const escenario: Escenario = { rInicial: 4, shocks: [{ anio: 5, delta: 1 }] }
    const estados = simular(configBase, bonosDTLE, escenario)

    for (const estado of estados) {
      const mvTotal = estado.bonos.reduce((s, b) => s + b.valorMercado, 0)
      const efectivoPonderado =
        estado.bonos.reduce((s, b) => s + b.efectivo * b.valorMercado, 0) / mvTotal
      const silenciosaPonderada =
        estado.bonos.reduce((s, b) => s + b.silenciosa * b.valorMercado, 0) / mvTotal

      expect(efectivoPonderado).toBeCloseTo(estado.mezcla.efectivo, 2)
      expect(silenciosaPonderada).toBeCloseTo(estado.mezcla.silenciosa, 2)
    }
  })

  it('I4: con shocks=[], el retorno total anual de cada bono ≈ r', () => {
    const escenario: Escenario = { rInicial: 4, shocks: [] }
    const estados = simular(configBase, bonosDTLE, escenario)

    for (let t = 0; t < estados.length - 1; t++) {
      const actual = estados[t]
      const siguiente = estados[t + 1]
      const r = actual.r / 100

      for (let i = 0; i < actual.bonos.length; i++) {
        const b = actual.bonos[i]
        const bNext = siguiente.bonos[i]
        const cuponEuros = (b.efectivo / 100) * b.valorMercado
        const retorno = (cuponEuros + (bNext.valorMercado - b.valorMercado)) / b.valorMercado
        expect(retorno).toBeCloseTo(r, 3)
      }
    }
  })

  it('rotación: el bono entrante tiene precio=100, cupón=r·100 y conserva el valor de mercado del saliente', () => {
    const config: Config = { ...configBase, umbralRotacion: 20, vencimientoEmision: 30, horizonte: 2 }
    const bonos: Bono[] = [{ id: 'a', nombre: 'Bono A', cupon: 1.25, vencimiento: 21, nominal: 100 }]
    const escenario: Escenario = { rInicial: 4, shocks: [] }

    const estados = simular(config, bonos, escenario)

    // año 0: n=21 -> envejece a 20 (no rota, 20 no es < 20)
    expect(estados[0].bonos[0].esNuevo).toBe(false)
    expect(estados[0].bonos[0].rotaEsteAnio).toBe(false)
    expect(estados[0].bonos[0].precioVenta).toBeNull()
    // año 1: reprecifica con n=20, envejece a 19 -> rota (19 < 20)
    expect(estados[1].bonos[0].esNuevo).toBe(false)
    expect(estados[1].bonos[0].rotaEsteAnio).toBe(true)

    const precioVenta = precio(1.25, 19, 0.04)
    expect(estados[1].bonos[0].precioVenta).toBeCloseTo(precioVenta, 1)
    const recaudadoEsperado = (100 * precioVenta) / 100

    const entrante = estados[2].bonos[0]
    expect(entrante.esNuevo).toBe(true)
    expect(entrante.precio).toBeCloseTo(100, 1)
    expect(entrante.nRestante).toBe(30)
    expect(entrante.efectivo).toBeCloseTo(4, 1)
    expect(entrante.valorMercado).toBeCloseTo(recaudadoEsperado, 1)
  })

  it('sobreCoste: en el año 0 coincide con el efectivo (compra = valor de hoy), por bono y en la mezcla', () => {
    const escenario: Escenario = { rInicial: 4, shocks: [] }
    const estados = simular(configBase, bonosDTLE, escenario)

    for (const bono of estados[0].bonos) {
      expect(bono.sobreCoste).toBeCloseTo(bono.efectivo, 6)
    }
    expect(estados[0].sobreCosteMezcla).toBeCloseTo(estados[0].mezcla.efectivo, 6)
  })

  it('sobreCoste: plano entre compras (denominador y cupones fijos), escalona al rotar', () => {
    const escenario: Escenario = { rInicial: 4, shocks: [] }
    const estados = simular(configBase, bonosDTLE, escenario)

    // Bono A (n=24, umbral 20) rota tras el año 4: hasta entonces cupones e inversión inicial no se mueven.
    for (let t = 1; t <= 4; t++) {
      expect(estados[t].sobreCosteMezcla).toBeCloseTo(estados[0].sobreCosteMezcla, 6)
      // El bono B, que no rota en esta ventana, también mantiene su sobreCoste congelado.
      expect(estados[t].bonos[1].sobreCoste).toBeCloseTo(estados[0].bonos[1].sobreCoste, 6)
    }
    // Al entrar la emisión nueva (año 5), el dividendo cambia y el sobreCoste de la mezcla escalona.
    expect(estados[5].bonos[0].esNuevo).toBe(true)
    expect(Math.abs(estados[5].sobreCosteMezcla - estados[0].sobreCosteMezcla)).toBeGreaterThan(0.1)
  })

  it('sobreCoste: el bono entrante en la rotación se emite a la par, así que su sobreCoste = r·100 = su efectivo', () => {
    const config: Config = { ...configBase, umbralRotacion: 20, vencimientoEmision: 30, horizonte: 2 }
    const bonos: Bono[] = [{ id: 'a', nombre: 'Bono A', cupon: 1.25, vencimiento: 21, nominal: 100 }]
    const escenario: Escenario = { rInicial: 4, shocks: [] }

    const estados = simular(config, bonos, escenario)
    const entrante = estados[2].bonos[0]
    expect(entrante.esNuevo).toBe(true)
    expect(entrante.sobreCoste).toBeCloseTo(4, 4)
    expect(entrante.sobreCoste).toBeCloseTo(entrante.efectivo, 4)
  })

  it('convergencia: con shocks=[] y rotación activa, efectivo_mezcla → r sin retroceder por debajo de su máximo acumulado (cartera con descuento)', () => {
    // Entre rotaciones, un bono de descuento envejece y su precio se acerca a la par:
    // el cupón fijo entre un precio creciente hace que el efectivo baje puntualmente
    // (silenciosa absorbe la diferencia). La rotación es la que empuja el efectivo hacia
    // arriba. Por eso el invariante se comprueba contra el máximo acumulado, tolerando
    // ese vaivén de envejecimiento, en vez de exigir monotonía estricta año a año.
    const bonosDescuento: Bono[] = [
      { id: 'a', nombre: 'Bono A', cupon: 1.25, vencimiento: 24, nominal: 100 },
      { id: 'b', nombre: 'Bono B', cupon: 2, vencimiento: 20, nominal: 100 },
    ]
    const escenario: Escenario = { rInicial: 4, shocks: [] }
    const estados = simular(configBase, bonosDescuento, escenario)

    const TOLERANCIA_RETROCESO = 0.15
    let maximoAcumulado = estados[0].mezcla.efectivo
    for (let t = 1; t < estados.length; t++) {
      const actual = estados[t].mezcla.efectivo
      expect(actual).toBeGreaterThanOrEqual(maximoAcumulado - TOLERANCIA_RETROCESO)
      maximoAcumulado = Math.max(maximoAcumulado, actual)
    }
    expect(Math.abs(estados[estados.length - 1].mezcla.efectivo - 4)).toBeLessThan(0.5)
  })

  it('cruce: con shock +1pp en año 1 y dividendos reinvertidos al tipo vigente, el valor total cruza al contrafactual cerca de la duración inicial', () => {
    const contra: Escenario = { rInicial: 4, shocks: [] }
    const conShock: Escenario = { rInicial: 4, shocks: [{ anio: 1, delta: 1 }] }

    const estadosContra = simular(configBase, bonosDTLE, contra)
    const estadosShock = simular(configBase, bonosDTLE, conShock)

    const vContra = valorTotalReinvertido(estadosContra)
    const vShock = valorTotalReinvertido(estadosShock)

    let anioCruce = -1
    for (let t = 1; t < vContra.length; t++) {
      const diffPrev = vShock[t - 1] - vContra[t - 1]
      const diffAhora = vShock[t] - vContra[t]
      if (diffPrev < 0 && diffAhora >= 0) {
        anioCruce = t
        break
      }
    }

    const duracionInicial = estadosContra[0].duracionMod
    expect(anioCruce).toBeGreaterThan(0)
    expect(Math.abs(anioCruce - duracionInicial)).toBeLessThanOrEqual(3)
  })
})
