import { useDispatchApp, useEstadoApp } from '../../state/EstadoAppContext'
import { tooltips } from '../../copy/textos'

export function ControlesAvanzados() {
  const { config } = useEstadoApp()
  const dispatch = useDispatchApp()

  return (
    <details className="rounded-lg border border-tinta/15 bg-white/40 p-4">
      <summary className="cursor-pointer text-sm font-semibold">Avanzado</summary>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs text-tinta/60">
          <span className="flex items-center gap-1">
            umbral de rotación (0 = solo al vencer)
            <span className="cursor-help text-tinta/40" title={tooltips.umbralRotacion} aria-label={tooltips.umbralRotacion}>
              ⓘ
            </span>
          </span>
          <input
            type="number"
            min={0}
            max={30}
            value={config.umbralRotacion}
            onChange={(e) =>
              dispatch({ type: 'EDITAR_CONFIG', cambios: { umbralRotacion: Number(e.target.value) } })
            }
            className="rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-tinta/60">
          <span className="flex items-center gap-1">
            vencimiento de emisión
            <span className="cursor-help text-tinta/40" title={tooltips.vencimientoEmision} aria-label={tooltips.vencimientoEmision}>
              ⓘ
            </span>
          </span>
          <input
            type="number"
            min={1}
            max={40}
            value={config.vencimientoEmision}
            onChange={(e) =>
              dispatch({ type: 'EDITAR_CONFIG', cambios: { vencimientoEmision: Number(e.target.value) } })
            }
            className="rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-tinta/60">
          <span className="flex items-center gap-1">
            horizonte (años)
            <span className="cursor-help text-tinta/40" title={tooltips.horizonte} aria-label={tooltips.horizonte}>
              ⓘ
            </span>
          </span>
          <input
            type="number"
            min={1}
            max={80}
            value={config.horizonte}
            onChange={(e) =>
              dispatch({ type: 'EDITAR_CONFIG', cambios: { horizonte: Number(e.target.value) } })
            }
            className="rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-tinta/60">
          <span className="flex items-center gap-1">
            participaciones
            <span className="cursor-help text-tinta/40" title={tooltips.participaciones} aria-label={tooltips.participaciones}>
              ⓘ
            </span>
          </span>
          <input
            type="number"
            min={1}
            value={config.participaciones}
            onChange={(e) =>
              dispatch({ type: 'EDITAR_CONFIG', cambios: { participaciones: Number(e.target.value) } })
            }
            className="rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
          />
        </label>
      </div>
    </details>
  )
}
