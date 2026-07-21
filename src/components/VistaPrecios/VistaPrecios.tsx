import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useEstadoApp } from '../../state/EstadoAppContext'
import { vistaPrecios } from '../../copy/textos'

const GRIS = '#8E8A80'
const TINTA = '#21261F'
const ROJO = '#D64541'
const AZUL = '#3B7BC4'

function formatoDelta(delta: number): string {
  return `${delta > 0 ? '+' : ''}${delta.toFixed(2).replace('.', ',')}`
}

interface PuntoTooltip {
  active?: boolean
  label?: number
  payload?: Array<{ dataKey?: string | number; value: number }>
}

function crearTooltip(nombres: string[]) {
  return function TooltipPrecios({ active, label, payload }: PuntoTooltip) {
    if (!active || !payload?.length) return null
    const media = payload.find((p) => p.dataKey === 'precioMedio')
    return (
      <div className="rounded border border-tinta/25 bg-papel px-2.5 py-1.5 font-mono text-xs shadow-sm tabular">
        <p className="text-tinta/60">año {label}</p>
        {payload
          .filter((p) => p.dataKey !== 'precioMedio')
          .map((p) => {
            const i = Number(String(p.dataKey).slice(1))
            return (
              <p key={String(p.dataKey)} className="text-tinta/80">
                {nombres[i] ?? `bono ${i + 1}`}: {p.value.toFixed(1).replace('.', ',')}
              </p>
            )
          })}
        {media != null && <p className="font-medium">precio medio: {media.value.toFixed(1).replace('.', ',')}</p>}
      </div>
    )
  }
}

export function VistaPrecios() {
  const { timeline, escenario, anioActual, config, bonosIniciales } = useEstadoApp()

  const datos = timeline.map((e) => {
    const fila: Record<string, number> = { anio: e.anio, precioMedio: e.precioMedio }
    e.bonos.forEach((b, i) => {
      fila[`b${i}`] = b.precio
    })
    return fila
  })
  const nombres = bonosIniciales.map((b) => b.nombre)
  const TooltipPrecios = crearTooltip(nombres)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-sm font-semibold">{vistaPrecios.titulo}</h2>
          <p className="max-w-3xl text-xs text-tinta/60">{vistaPrecios.subtitulo}</p>
        </div>
        <span className="font-mono text-[10px] text-tinta/50">{vistaPrecios.unidadY}</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tinta/70">
        <span className="flex items-center gap-1.5">
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke={GRIS} strokeWidth="1.5" />
          </svg>
          {vistaPrecios.serieBonos}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke={TINTA} strokeWidth="2.5" />
          </svg>
          {vistaPrecios.serieMedia}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke={TINTA} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
          </svg>
          {vistaPrecios.refNominal}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={datos} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={`${TINTA}1a`} vertical={false} />
          <XAxis
            dataKey="anio"
            type="number"
            domain={[0, config.horizonte]}
            tick={{ fontFamily: 'IBM Plex Mono', fontSize: 11, fill: TINTA }}
            axisLine={{ stroke: `${TINTA}40` }}
            tickLine={false}
          />
          <YAxis
            domain={[(dataMin: number) => Math.max(0, Math.floor((dataMin - 5) / 10) * 10), (dataMax: number) => Math.max(105, Math.ceil((dataMax + 2) / 5) * 5)]}
            tick={{ fontFamily: 'IBM Plex Mono', fontSize: 11, fill: TINTA }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => v.toFixed(0)}
            width={44}
          />
          <Tooltip content={<TooltipPrecios />} cursor={{ stroke: `${TINTA}40`, strokeDasharray: '3 3' }} isAnimationActive={false} />
          <ReferenceLine y={100} stroke={TINTA} strokeOpacity={0.5} strokeDasharray="4 3" />
          {bonosIniciales.map((_, i) => (
            <Line
              key={i}
              type="linear"
              dataKey={`b${i}`}
              stroke={GRIS}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          ))}
          <Line
            type="linear"
            dataKey="precioMedio"
            stroke={TINTA}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
          {anioActual > 0 && (
            <ReferenceLine
              x={anioActual}
              stroke={TINTA}
              strokeOpacity={0.35}
              label={{
                value: `año ${anioActual}`,
                position: anioActual > timeline.length / 2 ? 'insideBottomRight' : 'insideBottomLeft',
                fill: `${TINTA}99`,
                fontFamily: 'IBM Plex Mono',
                fontSize: 10,
              }}
            />
          )}
          {escenario.shocks.map((s, i) => (
            <ReferenceLine
              key={`s${i}`}
              x={s.anio}
              stroke={s.delta > 0 ? ROJO : AZUL}
              strokeDasharray="4 4"
              label={{
                value: `tipos ${formatoDelta(s.delta)}`,
                position: 'top',
                fill: s.delta > 0 ? ROJO : AZUL,
                fontFamily: 'IBM Plex Mono',
                fontSize: 10,
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <p className="text-xs leading-relaxed text-tinta/60">{vistaPrecios.lectura}</p>
    </div>
  )
}
