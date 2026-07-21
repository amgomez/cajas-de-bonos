export interface Bono {
  id: string
  nombre: string
  cupon: number
  vencimiento: number
  nominal: number
}

export interface Shock {
  anio: number
  delta: number
}

export interface Escenario {
  rInicial: number
  shocks: Shock[]
}

export interface Config {
  horizonte: number
  umbralRotacion: number
  vencimientoEmision: number
  participaciones: number
}

export interface CajaSnapshot {
  efectivo: number
  silenciosa: number
}

export interface BonoSnapshot extends CajaSnapshot {
  bonoId: string
  precio: number
  nRestante: number
  valorMercado: number
  esNuevo: boolean
  rotaEsteAnio: boolean
  precioVenta: number | null
  // rentabilidad sobre coste (yield on cost): 100·cupón ÷ precio de compra.
  // El efectivo del día de compra, congelado hasta que el bono rota.
  sobreCoste: number
}

export interface EstadoAnual {
  anio: number
  r: number
  bonos: BonoSnapshot[]
  mezcla: CajaSnapshot
  nav: number
  dividendo: number
  cuponMedio: number
  precioMedio: number
  duracionMod: number
  // rentabilidad sobre coste de la mezcla: dividendo del año ÷ inversión inicial (año 0).
  sobreCosteMezcla: number
}
