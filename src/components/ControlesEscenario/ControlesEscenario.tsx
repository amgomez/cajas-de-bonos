import { useState } from 'react'
import { useDispatchApp, useEstadoApp } from '../../state/EstadoAppContext'
import { tooltips } from '../../copy/textos'

const fmtDelta = (d: number) => `${d > 0 ? '+' : ''}${String(d).replace('.', ',')}`

export function ControlesEscenario() {
  const { escenario, timeline, anioActual } = useEstadoApp()
  const dispatch = useDispatchApp()

  const [deltaSeleccionado, setDeltaSeleccionado] = useState(1)
  const [modoAnio, setModoAnio] = useState<'ahora' | 'concreto'>('ahora')
  const [anioConcreto, setAnioConcreto] = useState(anioActual)

  const anioMax = timeline.length - 1

  const aplicarShock = () => {
    if (deltaSeleccionado === 0) return
    const anio = modoAnio === 'ahora' ? anioActual : Math.max(0, Math.min(anioConcreto, anioMax))
    dispatch({ type: 'AGREGAR_SHOCK', shock: { anio, delta: deltaSeleccionado } })
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-tinta/15 bg-white/40 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tipo-inicial" className="flex items-center gap-1 text-xs font-medium text-tinta/70">
            Tipo inicial (lo que exige el mercado)
            <span className="cursor-help text-tinta/40" title={tooltips.tipoInicial} aria-label={tooltips.tipoInicial}>
              ⓘ
            </span>
          </label>
          <div className="flex items-center gap-3">
            <input
              id="tipo-inicial"
              type="range"
              min={0}
              max={8}
              step={0.25}
              value={escenario.rInicial}
              onChange={(e) => dispatch({ type: 'SET_R_INICIAL', r: Number(e.target.value) })}
              className="w-56 accent-[#1D9E75]"
            />
            <span className="w-16 font-mono text-sm tabular">{escenario.rInicial.toFixed(2).replace('.', ',')}%</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-1 text-xs font-medium text-tinta/70">
            Programar shock (Δ en puntos porcentuales)
            <span className="cursor-help text-tinta/40" title={tooltips.programarShock} aria-label={tooltips.programarShock}>
              ⓘ
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={-3}
                max={3}
                step={0.25}
                value={deltaSeleccionado}
                onChange={(e) => setDeltaSeleccionado(Number(e.target.value))}
                className="w-20 rounded border border-tinta/25 bg-papel px-2 py-1.5 font-mono text-sm tabular"
                aria-label="Magnitud del shock en puntos porcentuales"
              />
              <span className="text-xs text-tinta/60">p.p.</span>
            </div>

            <select
              value={modoAnio}
              onChange={(e) => setModoAnio(e.target.value as 'ahora' | 'concreto')}
              className="rounded border border-tinta/25 bg-papel px-2 py-1.5 text-sm"
              aria-label="Cuándo aplicar el shock"
            >
              <option value="ahora">ahora (año {anioActual})</option>
              <option value="concreto">en un año concreto</option>
            </select>

            {modoAnio === 'concreto' && (
              <input
                type="number"
                min={0}
                max={anioMax}
                value={anioConcreto}
                onChange={(e) => setAnioConcreto(Number(e.target.value))}
                className="w-16 rounded border border-tinta/25 bg-papel px-2 py-1.5 font-mono text-sm tabular"
                aria-label="Año del shock"
              />
            )}

            <button
              type="button"
              onClick={aplicarShock}
              className="rounded bg-tinta px-3 py-1.5 text-sm font-medium text-papel transition-colors hover:bg-tinta/85"
            >
              Programar shock
            </button>
          </div>
        </div>
      </div>

      {escenario.shocks.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {escenario.shocks.map((s, i) => (
            <li
              key={`${s.anio}-${s.delta}-${i}`}
              className="flex items-center gap-2 rounded-full border border-tinta/20 py-1 pl-3 pr-1.5 font-mono text-xs tabular"
            >
              año {s.anio}: {fmtDelta(s.delta)} p.p.
              <button
                type="button"
                onClick={() => dispatch({ type: 'ELIMINAR_SHOCK', indice: i })}
                className="flex h-4 w-4 items-center justify-center rounded-full text-tinta/50 hover:bg-rojo/15 hover:text-rojo"
                aria-label={`Eliminar shock del año ${s.anio}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
