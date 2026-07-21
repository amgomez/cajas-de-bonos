import { lazy, Suspense, useState } from 'react'
import { EstadoAppProvider } from './state/EstadoAppContext'
import { useEstadoAnioActual } from './state/useEstadoAnioActual'
import { VistaCajas } from './components/VistaCajas/VistaCajas'
import { LineaTemporal } from './components/LineaTemporal/LineaTemporal'
import { ControlesEscenario } from './components/ControlesEscenario/ControlesEscenario'
import { SelectorPresets } from './components/ControlesEscenario/SelectorPresets'
import { ControlesAvanzados } from './components/ControlesEscenario/ControlesAvanzados'
import { EditorBonos } from './components/EditorBonos/EditorBonos'
import { ControlesDrawer } from './components/ControlesEscenario/ControlesDrawer'
import { PanelMetricas } from './components/PanelMetricas/PanelMetricas'
import { ComoLeerEsto } from './components/ComoLeerEsto/ComoLeerEsto'
import { pieDePagina } from './copy/textos'

const VistaDividendo = lazy(() =>
  import('./components/VistaDividendo/VistaDividendo').then((m) => ({ default: m.VistaDividendo })),
)
const VistaCaminos = lazy(() =>
  import('./components/VistaCaminos/VistaCaminos').then((m) => ({ default: m.VistaCaminos })),
)
const VistaPrecios = lazy(() =>
  import('./components/VistaPrecios/VistaPrecios').then((m) => ({ default: m.VistaPrecios })),
)

function CargandoGrafico() {
  return <div className="h-[240px] animate-pulse rounded-lg bg-tinta/5" aria-hidden="true" />
}

function BotonCompartir() {
  const [copiado, setCopiado] = useState(false)

  const compartir = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2000)
    } catch {
      // portapapeles no disponible: no hacemos nada más
    }
  }

  return (
    <button
      type="button"
      onClick={compartir}
      className="rounded border border-tinta/25 px-2 py-1 text-xs font-medium text-tinta/70 transition-colors hover:border-tinta/40 hover:text-tinta"
    >
      {copiado ? '¡copiado!' : 'compartir'}
    </button>
  )
}

function Cabecera() {
  const { r } = useEstadoAnioActual()
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-tinta/15 pb-4">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold sm:text-2xl">Las cajas de los bonos</h1>
          <BotonCompartir />
        </div>
        <p className="mt-1 text-sm text-tinta/60">
          Cómo se descompone la rentabilidad de una cartera de bonos, y qué pasa cuando cambian los tipos.
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs font-medium text-tinta/60">lo que exige el mercado</p>
        <p className="font-mono text-3xl font-semibold tabular sm:text-4xl">{r.toFixed(2).replace('.', ',')}%</p>
      </div>
    </header>
  )
}

function Contenido() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
      <Cabecera />
      <ComoLeerEsto />
      <ControlesDrawer>
        <SelectorPresets />
        <ControlesEscenario />
        <EditorBonos />
        <ControlesAvanzados />
      </ControlesDrawer>
      <VistaCajas />
      <LineaTemporal />
      <PanelMetricas />
      <Suspense fallback={<CargandoGrafico />}>
        <VistaPrecios />
      </Suspense>
      <Suspense fallback={<CargandoGrafico />}>
        <VistaDividendo />
      </Suspense>
      <Suspense fallback={<CargandoGrafico />}>
        <VistaCaminos />
      </Suspense>
      <footer className="border-t border-tinta/15 pt-4 text-xs text-tinta/50">{pieDePagina}</footer>
    </div>
  )
}

function App() {
  return (
    <EstadoAppProvider>
      <Contenido />
    </EstadoAppProvider>
  )
}

export default App
