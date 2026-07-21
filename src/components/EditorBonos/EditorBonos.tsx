import { useDispatchApp, useEstadoApp } from '../../state/EstadoAppContext'
import { MAX_BONOS, MIN_BONOS } from '../../state/reducer'
import { tooltips } from '../../copy/textos'

export function EditorBonos() {
  const { bonosIniciales } = useEstadoApp()
  const dispatch = useDispatchApp()

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Bonos</h2>
        <button
          type="button"
          onClick={() => dispatch({ type: 'AGREGAR_BONO' })}
          disabled={bonosIniciales.length >= MAX_BONOS}
          className="rounded border border-tinta/25 px-2 py-1 text-xs font-medium disabled:opacity-30"
        >
          + añadir bono
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        {bonosIniciales.map((bono) => (
          <div
            key={bono.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded border border-tinta/15 bg-white/40 px-3 py-2"
          >
            <input
              type="text"
              value={bono.nombre}
              onChange={(e) =>
                dispatch({ type: 'EDITAR_BONO', id: bono.id, cambios: { nombre: e.target.value } })
              }
              className="w-24 rounded border border-tinta/20 bg-papel px-1.5 py-1 text-sm"
              aria-label={`Nombre del ${bono.nombre}`}
            />

            <label className="flex items-center gap-1 text-xs text-tinta/60">
              cupón
              <input
                type="number"
                min={0}
                max={8}
                step={0.05}
                value={bono.cupon}
                onChange={(e) =>
                  dispatch({ type: 'EDITAR_BONO', id: bono.id, cambios: { cupon: Number(e.target.value) } })
                }
                className="w-16 rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
                aria-label={`Cupón del ${bono.nombre}`}
              />
              %
            </label>

            <label className="flex items-center gap-1 text-xs text-tinta/60">
              vencimiento
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                value={bono.vencimiento}
                onChange={(e) =>
                  dispatch({
                    type: 'EDITAR_BONO',
                    id: bono.id,
                    cambios: { vencimiento: Number(e.target.value) },
                  })
                }
                className="w-14 rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
                aria-label={`Vencimiento del ${bono.nombre}`}
              />
              años
            </label>

            <label className="flex items-center gap-1 text-xs text-tinta/60" title={tooltips.nominalBono}>
              nominal
              <input
                type="number"
                min={1}
                step={10}
                value={bono.nominal}
                onChange={(e) =>
                  dispatch({ type: 'EDITAR_BONO', id: bono.id, cambios: { nominal: Number(e.target.value) } })
                }
                className="w-16 rounded border border-tinta/20 bg-papel px-1.5 py-1 font-mono text-xs tabular"
                aria-label={`Nominal del ${bono.nombre}`}
              />
            </label>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => dispatch({ type: 'DUPLICAR_BONO', id: bono.id })}
                disabled={bonosIniciales.length >= MAX_BONOS}
                className="rounded border border-tinta/25 px-2 py-1 text-xs disabled:opacity-30"
              >
                duplicar
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'ELIMINAR_BONO', id: bono.id })}
                disabled={bonosIniciales.length <= MIN_BONOS}
                className="rounded border border-tinta/25 px-2 py-1 text-xs text-rojo disabled:opacity-30 disabled:text-tinta"
              >
                eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
