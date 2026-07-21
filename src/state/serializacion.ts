import type { Bono, Config, Escenario } from '../engine/tipos'

export interface DatosCompartibles {
  bonosIniciales: Bono[]
  config: Config
  escenario: Escenario
}

const PARAM = 'e'

function base64UrlEncode(json: string): string {
  const base64 = btoa(unescape(encodeURIComponent(json)))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(valor: string): string {
  const base64 = valor.replace(/-/g, '+').replace(/_/g, '/')
  const relleno = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  return decodeURIComponent(escape(atob(relleno)))
}

export function codificarEstado(datos: DatosCompartibles): string {
  return base64UrlEncode(JSON.stringify(datos))
}

export function decodificarEstado(valor: string): DatosCompartibles | null {
  try {
    const datos = JSON.parse(base64UrlDecode(valor))
    if (!Array.isArray(datos.bonosIniciales) || !datos.config || !datos.escenario) return null
    return datos as DatosCompartibles
  } catch {
    return null
  }
}

export function leerEstadoDeUrl(): DatosCompartibles | null {
  if (typeof window === 'undefined') return null
  const valor = new URLSearchParams(window.location.search).get(PARAM)
  return valor ? decodificarEstado(valor) : null
}

export function escribirEstadoEnUrl(datos: DatosCompartibles): void {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  url.searchParams.set(PARAM, codificarEstado(datos))
  window.history.replaceState(null, '', url)
}
