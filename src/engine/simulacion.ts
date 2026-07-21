import { precio } from './precio'
import { calcularCaja, calcularMezcla } from './caja'
import { duracionCartera } from './duracion'
import type { Bono, Config, Escenario, EstadoAnual, BonoSnapshot } from './tipos'

interface EstadoBonoInterno {
  id: string
  nombre: string
  cupon: number
  n: number
  nominal: number
  precioCompra: number
}

export function simular(config: Config, bonos: Bono[], escenario: Escenario): EstadoAnual[] {
  const estados: EstadoAnual[] = []

  let rPP = escenario.rInicial
  const estadoBonos: EstadoBonoInterno[] = bonos.map((b) => ({
    id: b.id,
    nombre: b.nombre,
    cupon: b.cupon,
    n: b.vencimiento,
    nominal: b.nominal,
    precioCompra: 0,
  }))
  let idsRotadosPrevio = new Set<string>()
  // Coste de tu inversión inicial (valor de mercado en el año 0), fijo todo el horizonte:
  // es el denominador de la rentabilidad sobre coste de la mezcla.
  let costeBaseInicial = 0

  for (let t = 0; t <= config.horizonte; t++) {
    for (const s of escenario.shocks) {
      if (s.anio === t) rPP += s.delta
    }
    const r = rPP / 100

    const precios = estadoBonos.map((b) => precio(b.cupon, b.n, r))
    const cajas = estadoBonos.map((b, i) => calcularCaja(b.cupon, precios[i], r))
    const mv = estadoBonos.map((b, i) => (b.nominal * precios[i]) / 100)

    // El año 0 es el momento de compra: fijamos el precio de compra de cada bono
    // (y el coste total de la mezcla) que sirven de ancla a la rentabilidad sobre coste.
    if (t === 0) {
      estadoBonos.forEach((b, i) => {
        b.precioCompra = precios[i]
      })
      costeBaseInicial = mv.reduce((s, v) => s + v, 0)
    }

    const nSiguiente = estadoBonos.map((b) => b.n - 1)
    const rotaEsteAnio = nSiguiente.map(
      (n) => n === 0 || (config.umbralRotacion > 0 && n < config.umbralRotacion),
    )
    const precioVenta = estadoBonos.map((b, i) =>
      rotaEsteAnio[i] ? precio(b.cupon, nSiguiente[i], r) : null,
    )

    const mezcla = calcularMezcla(
      estadoBonos.map((b, i) => ({ nominal: b.nominal, cupon: b.cupon, precio: precios[i] })),
      r,
    )
    const cuponesEuros = estadoBonos.reduce((s, b) => s + (b.nominal * b.cupon) / 100, 0)
    // rentabilidad sobre coste = cupón fijo ÷ lo que pagaste (precioCompra), congelada hasta rotar.
    const sobreCoste = estadoBonos.map((b) => (100 * b.cupon) / b.precioCompra)
    const sobreCosteMezcla = (100 * cuponesEuros) / costeBaseInicial
    const duracionMod = duracionCartera(
      estadoBonos.map((b, i) => ({ cupon: b.cupon, n: b.n, peso: mv[i] })),
      r,
    )

    const bonosSnapshot: BonoSnapshot[] = estadoBonos.map((b, i) => ({
      bonoId: b.id,
      precio: precios[i],
      nRestante: b.n,
      valorMercado: mv[i],
      esNuevo: idsRotadosPrevio.has(b.id),
      rotaEsteAnio: rotaEsteAnio[i],
      precioVenta: precioVenta[i],
      efectivo: cajas[i].efectivo,
      silenciosa: cajas[i].silenciosa,
      sobreCoste: sobreCoste[i],
    }))

    estados.push({
      anio: t,
      r: rPP,
      bonos: bonosSnapshot,
      mezcla: { efectivo: mezcla.efectivo, silenciosa: mezcla.silenciosa },
      nav: mezcla.mvTotal / config.participaciones,
      dividendo: cuponesEuros / config.participaciones,
      cuponMedio: mezcla.cuponMedio,
      precioMedio: mezcla.precioMedio,
      duracionMod,
      sobreCosteMezcla,
    })

    idsRotadosPrevio = new Set()

    for (let i = 0; i < estadoBonos.length; i++) {
      const b = estadoBonos[i]
      b.n = nSiguiente[i]
      if (!rotaEsteAnio[i]) continue

      const recaudado = (b.nominal * (precioVenta[i] as number)) / 100
      b.cupon = rPP
      b.n = config.vencimientoEmision
      b.nominal = recaudado
      // La emisión nueva entra a la par: su precio de compra es 100.
      b.precioCompra = 100
      idsRotadosPrevio.add(b.id)
    }
  }

  return estados
}
