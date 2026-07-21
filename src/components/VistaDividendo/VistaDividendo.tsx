import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useEstadoApp } from '../../state/EstadoAppContext'
import { precio } from '../../engine/precio'
import type { EstadoAnual, Shock } from '../../engine/tipos'
import { vistaDividendo } from '../../copy/textos'

const VERDE = '#1D9E75'
const ROJO = '#D64541'
const AZUL = '#3B7BC4'
const TINTA = '#21261F'

function formatoDelta(delta: number): string {
  return `${delta > 0 ? '+' : ''}${delta.toFixed(2).replace('.', ',')}`
}

function formatoPct(pct: number): string {
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(1).replace('.', ',')}%`
}

// Salto puro del shock: los mismos bonos del año s, revalorados al r sin los shocks
// de ese año. Aísla el efecto del shock de la deriva silenciosa y las rotaciones.
function saltoPuroNav(estado: EstadoAnual, shocks: Shock[]): number | null {
  const deltaAnio = shocks.filter((s) => s.anio === estado.anio).reduce((suma, s) => suma + s.delta, 0)
  if (deltaAnio === 0) return null
  const rSinShock = (estado.r - deltaAnio) / 100
  let mvPre = 0
  let mvPost = 0
  for (const b of estado.bonos) {
    const cupon = (b.efectivo * b.precio) / 100
    const nominal = (b.valorMercado * 100) / b.precio
    mvPre += (nominal * precio(cupon, b.nRestante, rSinShock)) / 100
    mvPost += b.valorMercado
  }
  return mvPre > 0 ? ((mvPost - mvPre) / mvPre) * 100 : null
}

interface PuntoTooltip {
  active?: boolean
  label?: number
  payload?: Array<{ value: number }>
}

function TooltipDividendo({ active, label, payload }: PuntoTooltip) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded border border-tinta/25 bg-papel px-2.5 py-1.5 font-mono text-xs shadow-sm tabular">
      <p className="text-tinta/60">año {label}</p>
      <p className="font-medium">
        {payload[0].value.toFixed(3).replace('.', ',')} {vistaDividendo.unidadY}
      </p>
    </div>
  )
}

export function VistaDividendo() {
  const { timeline, escenario, anioActual } = useEstadoApp()

  const datos = timeline.map((e) => ({ anio: e.anio, dividendo: e.dividendo }))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-sm font-semibold">{vistaDividendo.titulo}</h2>
          <p className="text-xs text-tinta/60">{vistaDividendo.subtitulo}</p>
        </div>
        <span className="font-mono text-[10px] text-tinta/50">{vistaDividendo.unidadY}</span>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={datos} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={`${TINTA}1a`} vertical={false} />
          <XAxis
            dataKey="anio"
            tick={{ fontFamily: 'IBM Plex Mono', fontSize: 11, fill: TINTA }}
            axisLine={{ stroke: `${TINTA}40` }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontFamily: 'IBM Plex Mono', fontSize: 11, fill: TINTA }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => v.toFixed(2).replace('.', ',')}
            width={44}
          />
          <Tooltip content={<TooltipDividendo />} cursor={{ fill: `${TINTA}0d` }} isAnimationActive={false} />
          <Bar dataKey="dividendo" fill={VERDE} radius={[2, 2, 0, 0]} isAnimationActive={false} />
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
          {escenario.shocks.map((s, i) => {
            const estadoShock = timeline[s.anio]
            const pctNav = estadoShock ? saltoPuroNav(estadoShock, escenario.shocks) : null
            const color = s.delta > 0 ? ROJO : AZUL

            return (
              <ReferenceLine
                key={i}
                x={s.anio}
                stroke={color}
                strokeDasharray="4 4"
                label={{
                  value: `tipos ${formatoDelta(s.delta)}${pctNav !== null ? ` · NAV ${formatoPct(pctNav)} de golpe` : ''}`,
                  position: 'top',
                  fill: color,
                  fontFamily: 'IBM Plex Mono',
                  fontSize: 10,
                }}
              />
            )
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
