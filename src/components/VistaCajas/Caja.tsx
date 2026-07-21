import { etiquetas, tooltips } from '../../copy/textos'

const ALTURA_MIN_ETIQUETA_PX = 14

function formatoPP(v: number): string {
  return `${v.toFixed(2).replace('.', ',')}%`
}

interface Props {
  efectivo: number
  silenciosa: number
  alturaMaxPx: number
  escalaPxPorPunto: number
  anchoPx: number
  conTerminos?: boolean
}

export function Caja({ efectivo, silenciosa, alturaMaxPx, escalaPxPorPunto, anchoPx, conTerminos }: Props) {
  const efectivoPx = Math.max(0, efectivo * escalaPxPorPunto)

  return (
    <div
      className="flex flex-col-reverse overflow-visible"
      style={{ height: alturaMaxPx, width: anchoPx }}
      role="img"
      aria-label={`Rentabilidad corriente ${formatoPP(efectivo)}, arrastre a la par ${formatoPP(silenciosa)}`}
    >
      {silenciosa >= 0 ? (
        <>
          <div
            className="w-full bg-verde transition-[height] duration-300 ease-out"
            style={{ height: efectivoPx }}
            title={`${tooltips.efectivo} (${formatoPP(efectivo)})`}
          >
            {efectivoPx >= ALTURA_MIN_ETIQUETA_PX && (
              <span className="flex h-full items-center justify-center font-mono text-xs text-papel tabular">
                {conTerminos ? `corriente ${formatoPP(efectivo)}` : formatoPP(efectivo)}
              </span>
            )}
          </div>
          <div
            className="w-full bg-grafito transition-[height] duration-300 ease-out"
            style={{ height: Math.max(0, silenciosa * escalaPxPorPunto) }}
            title={`${tooltips.silenciosa} (${formatoPP(silenciosa)})`}
          >
            {silenciosa * escalaPxPorPunto >= ALTURA_MIN_ETIQUETA_PX && (
              <span className="flex h-full items-center justify-center font-mono text-xs text-papel tabular">
                {conTerminos ? `arrastre ${formatoPP(silenciosa)}` : formatoPP(silenciosa)}
              </span>
            )}
          </div>
        </>
      ) : (
        <div
          className="relative w-full bg-verde transition-[height] duration-300 ease-out"
          style={{ height: efectivoPx }}
          title={`${tooltips.efectivo} (${formatoPP(efectivo)})`}
        >
          {efectivoPx >= ALTURA_MIN_ETIQUETA_PX && (
            <span className="flex h-full items-center justify-center font-mono text-xs text-papel tabular">
              {formatoPP(efectivo)}
            </span>
          )}
          <div
            className="hatch-rojo absolute inset-x-0 top-0 border-b border-rojo"
            style={{ height: Math.abs(silenciosa) * escalaPxPorPunto }}
            title={`${tooltips.silenciosa} (${etiquetas.silenciosaNegativa(silenciosa)})`}
          >
            {Math.abs(silenciosa) * escalaPxPorPunto >= ALTURA_MIN_ETIQUETA_PX && (
              <span className="flex h-full items-center justify-center font-mono text-xs font-semibold text-tinta tabular">
                {etiquetas.silenciosaNegativa(silenciosa)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
