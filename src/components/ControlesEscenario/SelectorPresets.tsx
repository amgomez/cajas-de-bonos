import { useDispatchApp } from '../../state/EstadoAppContext'
import { presets } from '../../state/presets'
import { presetsCopy } from '../../copy/textos'

export function SelectorPresets() {
  const dispatch = useDispatchApp()

  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2 className="text-sm font-semibold">{presetsCopy.titulo}</h2>
        <p className="max-w-3xl text-xs text-tinta/60">{presetsCopy.subtitulo}</p>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => dispatch({ type: 'APLICAR_PRESET', preset })}
            className="flex flex-col rounded border border-tinta/20 bg-white/40 px-3 py-2 text-left transition-colors hover:border-tinta/40"
          >
            <p className="text-sm font-medium">{preset.nombre}</p>
            <p className="mt-0.5 text-xs leading-snug text-tinta/60">{preset.descripcion}</p>
            <p className="mt-1.5 text-xs leading-snug text-tinta/75">
              <span className="font-semibold text-tinta/60">{presetsCopy.queMirarLabel}</span>{' '}
              {preset.queMirar}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}
