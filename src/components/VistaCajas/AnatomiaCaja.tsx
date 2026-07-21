import { anatomia } from '../../copy/textos'

function fmt(n: number, dec = 2): string {
  return n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}

function fmtSigno(n: number, dec = 2): string {
  return `${n >= 0 ? '+' : '−'}${fmt(Math.abs(n), dec)}`
}

interface Props {
  nombre: string
  anio: number
  r: number
  efectivo: number
  silenciosa: number
  sobreCoste: number
  valorBase: number
  esMezcla: boolean
  nRestante?: number
  dividendo?: number
  participaciones?: number
  rotaEsteAnio?: boolean
  precioVenta?: number | null
}

interface Fila {
  chip: 'verde' | 'grafito' | 'hatch' | 'linea' | null
  etiqueta: string
  valor: string
  detalle?: string
}

function Chip({ tipo }: { tipo: Fila['chip'] }) {
  if (tipo === null) return <span className="h-3 w-3" aria-hidden="true" />
  if (tipo === 'linea') {
    return <span className="inline-block w-3 border-t-2 border-dashed border-tinta/70" aria-hidden="true" />
  }
  const fondo = tipo === 'verde' ? 'bg-verde' : tipo === 'grafito' ? 'bg-grafito' : 'hatch-rojo border border-rojo/50'
  return <span className={`inline-block h-3 w-3 rounded-[2px] ${fondo}`} aria-hidden="true" />
}

export function AnatomiaCaja({
  nombre,
  anio,
  r,
  efectivo,
  silenciosa,
  sobreCoste,
  valorBase,
  esMezcla,
  nRestante,
  dividendo,
  participaciones,
  rotaEsteAnio,
  precioVenta,
}: Props) {
  // Identidad exacta del motor: P(n)·(1+r) = C + P(n−1) ⇒ ΔP = r·P − C = silenciosa·P.
  const cupones = (efectivo * valorBase) / 100
  const deriva = (silenciosa * valorBase) / 100
  const valorSiguiente = valorBase + deriva
  // Mismos cupones, sobre lo que pagaste: valorCompra = cupones / (sobreCoste/100).
  // Coincide con valorBase en el año 0; sin cupón (sobreCoste=0) no hay fracción.
  const valorCompra = sobreCoste !== 0 ? (100 * cupones) / sobreCoste : valorBase

  const filas: Fila[] = [
    {
      chip: null,
      etiqueta: esMezcla ? anatomia.precioHoyMezcla : anatomia.precioHoy,
      valor: `${fmt(valorBase)} €`,
      detalle: esMezcla ? anatomia.precioHoyDetalleMezcla : anatomia.precioHoyDetalle(nRestante ?? 0),
    },
    {
      chip: 'verde',
      etiqueta: anatomia.efectivoLabel,
      valor: `${fmt(cupones)} € ÷ ${fmt(valorBase)} € = ${fmt(efectivo)} %`,
      detalle:
        esMezcla && dividendo != null && participaciones != null
          ? anatomia.efectivoDetalleMezcla(participaciones, fmt(dividendo, 3))
          : undefined,
    },
    {
      chip: null,
      etiqueta: anatomia.sobreCosteLabel,
      valor:
        sobreCoste === 0
          ? `${fmt(sobreCoste)} %`
          : `${fmt(cupones)} € ÷ ${fmt(valorCompra)} € = ${fmt(sobreCoste)} %`,
      detalle: esMezcla ? anatomia.sobreCosteDetalleMezcla : anatomia.sobreCosteDetalle,
    },
    {
      chip: silenciosa < 0 ? 'hatch' : 'grafito',
      etiqueta: anatomia.silenciosaLabel,
      valor: `${fmt(valorBase)} € → ${fmt(valorSiguiente)} € (${fmtSigno(deriva)} €) = ${fmtSigno(silenciosa)} %`,
      detalle:
        silenciosa < 0
          ? anatomia.silenciosaNegativaNota
          : rotaEsteAnio
            ? anatomia.silenciosaDetalleRota
            : anatomia.silenciosaDetalle,
    },
    {
      chip: 'linea',
      etiqueta: anatomia.sumaLabel,
      valor: `${fmt(efectivo)} % ${silenciosa >= 0 ? '+' : '−'} ${fmt(Math.abs(silenciosa))} % = ${fmt(r)} % = r`,
    },
  ]

  return (
    <div className="rounded-lg border border-tinta/15 bg-white/40 p-4">
      <h3 className="text-sm font-semibold">{anatomia.titulo(nombre, anio)}</h3>
      <dl className="mt-3 flex flex-col gap-3">
        {filas.map((fila) => (
          <div key={fila.etiqueta} className="grid grid-cols-[12px_1fr] items-baseline gap-x-2.5 gap-y-0.5">
            <Chip tipo={fila.chip} />
            <dt className="text-xs font-medium text-tinta/70">{fila.etiqueta}</dt>
            <dd className="col-start-2 m-0 font-mono text-sm tabular">{fila.valor}</dd>
            {fila.detalle && <dd className="col-start-2 m-0 text-xs leading-snug text-tinta/55">{fila.detalle}</dd>}
          </div>
        ))}
      </dl>
      {rotaEsteAnio && precioVenta != null && (
        <p className="mt-3 border-t border-tinta/10 pt-2.5 text-xs leading-snug text-tinta/60">
          {anatomia.rotacionNota(`${fmt(precioVenta, 1)} €`)}
        </p>
      )}
    </div>
  )
}
