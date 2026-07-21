import { simular } from '../engine/simulacion'
import type { Bono, Config, EstadoAnual, Escenario, Shock } from '../engine/tipos'
import { configPorDefecto, type Preset } from './presets'

export type Velocidad = 0.5 | 1 | 2

export const MIN_BONOS = 2
export const MAX_BONOS = 8

export interface EstadoApp {
  bonosIniciales: Bono[]
  config: Config
  escenario: Escenario
  timeline: EstadoAnual[]
  timelineContrafactual: EstadoAnual[]
  anioActual: number
  reproduciendo: boolean
  velocidad: Velocidad
}

export type Accion =
  | { type: 'SET_R_INICIAL'; r: number }
  | { type: 'AGREGAR_SHOCK'; shock: Shock }
  | { type: 'ELIMINAR_SHOCK'; indice: number }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'SET_VELOCIDAD'; velocidad: Velocidad }
  | { type: 'SET_ANIO'; anio: number }
  | { type: 'PASO'; direccion: 1 | -1 }
  | { type: 'TICK' }
  | { type: 'APLICAR_PRESET'; preset: Preset }
  | { type: 'AGREGAR_BONO' }
  | { type: 'DUPLICAR_BONO'; id: string }
  | { type: 'ELIMINAR_BONO'; id: string }
  | { type: 'EDITAR_BONO'; id: string; cambios: Partial<Omit<Bono, 'id'>> }
  | { type: 'EDITAR_CONFIG'; cambios: Partial<Config> }

function nuevoId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `bono-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function siguienteNombre(bonos: Bono[]): string {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  return `Bono ${letras[bonos.length] ?? bonos.length + 1}`
}

function conTimelinesActualizadas(estado: EstadoApp): EstadoApp {
  const timeline = simular(estado.config, estado.bonosIniciales, estado.escenario)
  const timelineContrafactual = simular(estado.config, estado.bonosIniciales, {
    rInicial: estado.escenario.rInicial,
    shocks: [],
  })
  const anioActual = Math.max(0, Math.min(estado.anioActual, timeline.length - 1))
  return { ...estado, timeline, timelineContrafactual, anioActual }
}

export function reducer(estado: EstadoApp, accion: Accion): EstadoApp {
  switch (accion.type) {
    case 'SET_R_INICIAL':
      return conTimelinesActualizadas({
        ...estado,
        escenario: { ...estado.escenario, rInicial: accion.r },
        anioActual: 0,
        reproduciendo: false,
      })

    case 'AGREGAR_SHOCK': {
      const shocks = [...estado.escenario.shocks, accion.shock].sort((a, b) => a.anio - b.anio)
      return conTimelinesActualizadas({ ...estado, escenario: { ...estado.escenario, shocks } })
    }

    case 'ELIMINAR_SHOCK': {
      const shocks = estado.escenario.shocks.filter((_, i) => i !== accion.indice)
      return conTimelinesActualizadas({ ...estado, escenario: { ...estado.escenario, shocks } })
    }

    case 'PLAY':
      return {
        ...estado,
        reproduciendo: true,
        anioActual: estado.anioActual >= estado.timeline.length - 1 ? 0 : estado.anioActual,
      }

    case 'PAUSE':
      return { ...estado, reproduciendo: false }

    case 'SET_VELOCIDAD':
      return { ...estado, velocidad: accion.velocidad }

    case 'SET_ANIO':
      return {
        ...estado,
        reproduciendo: false,
        anioActual: Math.max(0, Math.min(accion.anio, estado.timeline.length - 1)),
      }

    case 'PASO':
      return {
        ...estado,
        reproduciendo: false,
        anioActual: Math.max(0, Math.min(estado.anioActual + accion.direccion, estado.timeline.length - 1)),
      }

    case 'TICK': {
      if (!estado.reproduciendo) return estado
      const siguiente = estado.anioActual + 1
      if (siguiente > estado.timeline.length - 1) {
        return { ...estado, reproduciendo: false }
      }
      return { ...estado, anioActual: siguiente }
    }

    case 'APLICAR_PRESET':
      return conTimelinesActualizadas({
        ...estado,
        bonosIniciales: accion.preset.bonos,
        config: { ...configPorDefecto, ...accion.preset.config },
        escenario: { rInicial: accion.preset.rInicial, shocks: accion.preset.shocks ?? [] },
        anioActual: 0,
        reproduciendo: false,
      })

    case 'AGREGAR_BONO': {
      if (estado.bonosIniciales.length >= MAX_BONOS) return estado
      const nuevo: Bono = {
        id: nuevoId(),
        nombre: siguienteNombre(estado.bonosIniciales),
        cupon: estado.escenario.rInicial,
        vencimiento: 25,
        nominal: 100,
      }
      return conTimelinesActualizadas({ ...estado, bonosIniciales: [...estado.bonosIniciales, nuevo] })
    }

    case 'DUPLICAR_BONO': {
      if (estado.bonosIniciales.length >= MAX_BONOS) return estado
      const indice = estado.bonosIniciales.findIndex((b) => b.id === accion.id)
      if (indice === -1) return estado
      const original = estado.bonosIniciales[indice]
      const copia: Bono = { ...original, id: nuevoId(), nombre: siguienteNombre(estado.bonosIniciales) }
      const bonosIniciales = [...estado.bonosIniciales]
      bonosIniciales.splice(indice + 1, 0, copia)
      return conTimelinesActualizadas({ ...estado, bonosIniciales })
    }

    case 'ELIMINAR_BONO': {
      if (estado.bonosIniciales.length <= MIN_BONOS) return estado
      return conTimelinesActualizadas({
        ...estado,
        bonosIniciales: estado.bonosIniciales.filter((b) => b.id !== accion.id),
      })
    }

    case 'EDITAR_BONO': {
      const bonosIniciales = estado.bonosIniciales.map((b) =>
        b.id === accion.id ? { ...b, ...accion.cambios } : b,
      )
      return conTimelinesActualizadas({ ...estado, bonosIniciales })
    }

    case 'EDITAR_CONFIG':
      return conTimelinesActualizadas({ ...estado, config: { ...estado.config, ...accion.cambios } })

    default:
      return estado
  }
}

export function estadoInicialDesdeDatos(bonos: Bono[], config: Config, escenario: Escenario): EstadoApp {
  return conTimelinesActualizadas({
    bonosIniciales: bonos,
    config,
    escenario,
    timeline: [],
    timelineContrafactual: [],
    anioActual: 0,
    reproduciendo: false,
    velocidad: 1,
  })
}

export function estadoInicialDesdePreset(preset: Preset): EstadoApp {
  const escenario: Escenario = { rInicial: preset.rInicial, shocks: preset.shocks ?? [] }
  return conTimelinesActualizadas({
    bonosIniciales: preset.bonos,
    config: { ...configPorDefecto, ...preset.config },
    escenario,
    timeline: [],
    timelineContrafactual: [],
    anioActual: 0,
    reproduciendo: false,
    velocidad: 1,
  })
}
