import { useDispatchApp, useEstadoApp } from '../../state/EstadoAppContext'
import type { Velocidad } from '../../state/reducer'

const VELOCIDADES: Velocidad[] = [0.5, 1, 2]

export function LineaTemporal() {
  const { timeline, anioActual, reproduciendo, velocidad, escenario } = useEstadoApp()
  const dispatch = useDispatchApp()

  const anioMax = timeline.length - 1

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-tinta/15 bg-white/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch({ type: reproduciendo ? 'PAUSE' : 'PLAY' })}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-tinta text-papel transition-colors hover:bg-tinta/85"
            aria-label={reproduciendo ? 'Pausar' : 'Reproducir'}
          >
            {reproduciendo ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'PASO', direccion: -1 })}
            disabled={anioActual === 0}
            className="rounded border border-tinta/25 px-2 py-1 text-sm disabled:opacity-30"
            aria-label="Año anterior"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'PASO', direccion: 1 })}
            disabled={anioActual === anioMax}
            className="rounded border border-tinta/25 px-2 py-1 text-sm disabled:opacity-30"
            aria-label="Año siguiente"
          >
            ▶
          </button>

          <div className="flex items-center gap-1 pl-2" role="group" aria-label="Velocidad de reproducción">
            {VELOCIDADES.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => dispatch({ type: 'SET_VELOCIDAD', velocidad: v })}
                aria-pressed={velocidad === v}
                className={`rounded px-2 py-1 font-mono text-xs tabular ${
                  velocidad === v ? 'bg-tinta text-papel' : 'border border-tinta/25 text-tinta/70'
                }`}
              >
                {v}×
              </button>
            ))}
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-tinta/60">año</p>
          <p className="font-mono text-3xl font-semibold tabular">{anioActual}</p>
        </div>
      </div>

      <div className="relative pt-3">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2.5">
          {escenario.shocks.map((s, i) => (
            <span
              key={i}
              className={`absolute top-0 h-2.5 w-0.5 ${s.delta > 0 ? 'bg-rojo' : 'bg-azul'}`}
              style={{ left: `${(s.anio / anioMax) * 100}%` }}
              title={`shock ${s.delta > 0 ? '+' : ''}${String(s.delta).replace('.', ',')} p.p. en el año ${s.anio}`}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={anioMax}
          step={1}
          value={anioActual}
          onChange={(e) => dispatch({ type: 'SET_ANIO', anio: Number(e.target.value) })}
          className="w-full accent-[#1D9E75]"
          aria-label="Año de la simulación"
        />
      </div>
    </div>
  )
}
