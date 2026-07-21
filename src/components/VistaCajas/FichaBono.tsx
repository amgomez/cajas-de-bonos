import { useNumeroAnimado } from '../../hooks/useNumeroAnimado'
import { etiquetas, mensajeRotacion, tooltips } from '../../copy/textos'

function formatoValor(v: number): string {
  return v.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

interface Props {
  nombre: string
  cupon: number
  vencimiento: number
  precio: number
  valor: number
  esMezcla?: boolean
  esNuevo?: boolean
  precioVentaAnterior?: number | null
}

export function FichaBono({
  nombre,
  cupon,
  vencimiento,
  precio,
  valor,
  esMezcla,
  esNuevo,
  precioVentaAnterior,
}: Props) {
  const { mostrado, direccion } = useNumeroAnimado(precio)
  const { mostrado: valorMostrado } = useNumeroAnimado(valor)

  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <span className={esMezcla ? 'text-sm font-semibold' : 'text-sm font-medium'}>{nombre}</span>
      <span className="rounded-full border border-tinta/25 px-2 py-0.5 font-mono text-xs tabular">
        {etiquetas.cupon(cupon)}
      </span>
      <span className="flex items-baseline gap-1 font-mono text-base tabular">
        <span className="font-sans text-[10px] text-tinta/50">precio</span>
        {mostrado.toFixed(1).replace('.', ',')}
        {direccion && (
          <span
            aria-hidden="true"
            className={direccion === 'up' ? 'text-verde' : 'text-rojo'}
          >
            {direccion === 'up' ? '▲' : '▼'}
          </span>
        )}
      </span>
      <span
        className="flex items-baseline gap-1 font-mono text-xs text-tinta/60 tabular"
        title={esMezcla ? tooltips.valorMezcla : tooltips.valorBono}
      >
        <span className="font-sans text-[10px] text-tinta/50">valor</span>
        {formatoValor(valorMostrado)} €
      </span>
      {!esMezcla && <span className="text-xs text-tinta/60">{etiquetas.aniosRestantes(vencimiento)}</span>}
      {esNuevo && (
        <span
          className="badge-rotacion rounded border border-verde/40 bg-verde/10 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-verde"
          role="status"
          title={precioVentaAnterior != null ? mensajeRotacion(precioVentaAnterior, cupon) : undefined}
        >
          {precioVentaAnterior != null
            ? `vendido a ${precioVentaAnterior.toFixed(1).replace('.', ',')} € · nuevo`
            : 'nuevo'}
        </span>
      )}
    </div>
  )
}
