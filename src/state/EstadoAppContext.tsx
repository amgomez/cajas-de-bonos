import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'
import { reducer, estadoInicialDesdeDatos, estadoInicialDesdePreset, type Accion, type EstadoApp } from './reducer'
import { dosEpocas } from './presets'
import { escribirEstadoEnUrl, leerEstadoDeUrl } from './serializacion'

function estadoInicial(): EstadoApp {
  const desdeUrl = leerEstadoDeUrl()
  if (desdeUrl) {
    return estadoInicialDesdeDatos(desdeUrl.bonosIniciales, desdeUrl.config, desdeUrl.escenario)
  }
  return estadoInicialDesdePreset(dosEpocas)
}

const INTERVALO_BASE_MS = 700

const EstadoAppContext = createContext<EstadoApp | null>(null)
const DispatchContext = createContext<Dispatch<Accion> | null>(null)

export function EstadoAppProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(reducer, undefined, estadoInicial)

  useEffect(() => {
    if (!estado.reproduciendo) return
    const id = window.setInterval(() => dispatch({ type: 'TICK' }), INTERVALO_BASE_MS / estado.velocidad)
    return () => window.clearInterval(id)
  }, [estado.reproduciendo, estado.velocidad])

  useEffect(() => {
    escribirEstadoEnUrl({
      bonosIniciales: estado.bonosIniciales,
      config: estado.config,
      escenario: estado.escenario,
    })
  }, [estado.bonosIniciales, estado.config, estado.escenario])

  return (
    <EstadoAppContext.Provider value={estado}>
      <DispatchContext.Provider value={dispatch}>{children}</DispatchContext.Provider>
    </EstadoAppContext.Provider>
  )
}

export function useEstadoApp(): EstadoApp {
  const estado = useContext(EstadoAppContext)
  if (!estado) throw new Error('useEstadoApp debe usarse dentro de EstadoAppProvider')
  return estado
}

export function useDispatchApp(): Dispatch<Accion> {
  const dispatch = useContext(DispatchContext)
  if (!dispatch) throw new Error('useDispatchApp debe usarse dentro de EstadoAppProvider')
  return dispatch
}
