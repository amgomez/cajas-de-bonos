import { useEstadoAnioActual } from '../../state/useEstadoAnioActual'
import { tooltips } from '../../copy/textos'

interface Tarjeta {
  etiqueta: string
  valor: string
  tooltip: string
}

export function PanelMetricas() {
  const estado = useEstadoAnioActual()

  const num = (v: number, dec: number) => v.toFixed(dec).replace('.', ',')

  const tarjetas: Tarjeta[] = [
    { etiqueta: 'Lo que exige el mercado (r)', valor: `${num(estado.r, 2)}%`, tooltip: tooltips.mercado },
    { etiqueta: 'Cupón medio', valor: `${num(estado.cuponMedio, 2)}%`, tooltip: tooltips.cuponMedio },
    { etiqueta: 'Rentabilidad corriente (mezcla)', valor: `${num(estado.mezcla.efectivo, 2)}%`, tooltip: tooltips.efectivo },
    { etiqueta: 'Arrastre a la par (mezcla)', valor: `${num(estado.mezcla.silenciosa, 2)}%`, tooltip: tooltips.silenciosa },
    { etiqueta: 'Sobre coste (mezcla)', valor: `${num(estado.sobreCosteMezcla, 2)}%`, tooltip: tooltips.sobreCoste },
    { etiqueta: 'Precio medio', valor: `${num(estado.precioMedio, 1)} €`, tooltip: tooltips.precioMedio },
    { etiqueta: 'NAV', valor: `${num(estado.nav, 2)} €`, tooltip: tooltips.nav },
    { etiqueta: 'Dividendo (año)', valor: `${num(estado.dividendo, 3)} €`, tooltip: tooltips.dividendo },
    { etiqueta: 'Duración modificada', valor: `${num(estado.duracionMod, 1)} años`, tooltip: tooltips.duracion },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tarjetas.map((t) => (
        <div key={t.etiqueta} className="rounded-lg border border-tinta/15 bg-white/40 p-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-tinta/60">{t.etiqueta}</span>
            <span
              className="cursor-help text-xs text-tinta/40"
              title={t.tooltip}
              aria-label={t.tooltip}
            >
              ⓘ
            </span>
          </div>
          <p className="mt-1 font-mono text-lg tabular">{t.valor}</p>
        </div>
      ))}
    </div>
  )
}
