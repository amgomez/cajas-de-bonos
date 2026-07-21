import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useEstadoApp } from '../../state/EstadoAppContext'
import { valorTotalReinvertido, valorTotalSimple } from '../../engine/valorTotal'
import { vistaCaminos } from '../../copy/textos'

const VERDE = '#1D9E75'
const GRIS = '#8E8A80'
const TINTA = '#21261F'

function primerCruce(actual: number[], contra: number[]): number | null {
  for (let t = 1; t < Math.min(actual.length, contra.length); t++) {
    const anterior = actual[t - 1] - contra[t - 1]
    const ahora = actual[t] - contra[t]
    if (anterior === 0) continue
    if ((anterior < 0 && ahora >= 0) || (anterior > 0 && ahora <= 0)) return t
  }
  return null
}

interface PuntoTooltip {
  active?: boolean
  label?: number
  payload?: Array<{ dataKey?: string | number; value: number }>
}

function TooltipCaminos({ active, label, payload }: PuntoTooltip) {
  if (!active || !payload?.length) return null
  const actual = payload.find((p) => p.dataKey === 'actual')
  const contra = payload.find((p) => p.dataKey === 'contra')
  return (
    <div className="rounded border border-tinta/25 bg-papel px-2.5 py-1.5 font-mono text-xs shadow-sm tabular">
      <p className="text-tinta/60">año {label}</p>
      {actual != null && (
        <p className="font-medium text-verde">
          {vistaCaminos.serieActual}: {actual.value.toFixed(2).replace('.', ',')}
        </p>
      )}
      {contra != null && (
        <p className="text-grafito">
          {vistaCaminos.serieContrafactual}: {contra.value.toFixed(2).replace('.', ',')}
        </p>
      )}
    </div>
  )
}

export function VistaCaminos() {
  const { timeline, timelineContrafactual, anioActual, config, escenario } = useEstadoApp()
  const [mostrarContrafactual, setMostrarContrafactual] = useState(true)
  const [reinvertir, setReinvertir] = useState(false)

  const { datos, anioCruce } = useMemo(() => {
    const funcion = reinvertir ? valorTotalReinvertido : valorTotalSimple
    const actual = funcion(timeline)
    const contra = funcion(timelineContrafactual)
    const cruce = mostrarContrafactual ? primerCruce(actual, contra) : null

    const datos = timeline.map((e, i) => ({
      anio: e.anio,
      actual: i <= anioActual ? actual[i] : null,
      contra: mostrarContrafactual && i <= anioActual ? contra[i] : null,
    }))

    return { datos, anioCruce: cruce }
  }, [timeline, timelineContrafactual, anioActual, mostrarContrafactual, reinvertir])

  const cruceVisible = anioCruce !== null && anioCruce <= anioActual

  // La nota «≈ Macaulay» solo cuando la teoría aplica de verdad: reinversión activa,
  // un único shock, y el cruce a ≤ 3 años de D_mac contados desde el año del shock.
  let notaCruce: string | null = null
  if (cruceVisible && anioCruce !== null && reinvertir && escenario.shocks.length === 1) {
    const shock = escenario.shocks[0]
    const estadoShock = timeline[shock.anio]
    if (estadoShock && anioCruce > shock.anio) {
      const dMac = estadoShock.duracionMod * (1 + estadoShock.r / 100)
      const trasShock = anioCruce - shock.anio
      if (Math.abs(trasShock - dMac) <= 3) {
        notaCruce = vistaCaminos.notaCruce(trasShock, shock.anio, dMac.toFixed(1).replace('.', ','))
      }
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{vistaCaminos.titulo}</h2>
          <p className="text-xs text-tinta/60">
            {reinvertir ? vistaCaminos.subtituloReinvertido : vistaCaminos.subtitulo}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs">
          <label className="flex cursor-help items-center gap-1.5" title={vistaCaminos.toggleContrafactualTooltip}>
            <input
              type="checkbox"
              checked={mostrarContrafactual}
              onChange={(e) => setMostrarContrafactual(e.target.checked)}
            />
            {vistaCaminos.toggleContrafactual}
          </label>
          <label className="flex cursor-help items-center gap-1.5" title={vistaCaminos.toggleReinvertirTooltip}>
            <input type="checkbox" checked={reinvertir} onChange={(e) => setReinvertir(e.target.checked)} />
            {vistaCaminos.toggleReinvertir}
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-tinta/70">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5">
            <svg width="20" height="4" aria-hidden="true">
              <line x1="0" y1="2" x2="20" y2="2" stroke={VERDE} strokeWidth="2.5" />
            </svg>
            {vistaCaminos.serieActual}
          </span>
          {mostrarContrafactual && (
            <span className="flex items-center gap-1.5">
              <svg width="20" height="4" aria-hidden="true">
                <line x1="0" y1="2" x2="20" y2="2" stroke={GRIS} strokeWidth="2" strokeDasharray="4 3" />
              </svg>
              {vistaCaminos.serieContrafactual}
            </span>
          )}
        </div>
        <span className="font-mono text-[10px] text-tinta/50">{vistaCaminos.unidadY}</span>
      </div>

      {anioActual === 0 && (
        <p className="text-xs text-tinta/50">Reproduce la simulación para trazar el camino del valor total.</p>
      )}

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
            tick={{ fontFamily: 'IBM Plex Mono', fontSize: 11, fill: TINTA }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => v.toFixed(2).replace('.', ',')}
            width={44}
          />
          <Tooltip content={<TooltipCaminos />} cursor={{ stroke: `${TINTA}40`, strokeDasharray: '3 3' }} isAnimationActive={false} />
          {mostrarContrafactual && (
            <Line
              type="monotone"
              dataKey="contra"
              stroke={GRIS}
              strokeWidth={2}
              strokeDasharray="4 3"
              dot={false}
              isAnimationActive={false}
              connectNulls
            />
          )}
          <Line
            type="monotone"
            dataKey="actual"
            stroke={VERDE}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
            connectNulls
          />
          {cruceVisible && anioCruce !== null && (
            <>
              <ReferenceLine
                x={anioCruce}
                stroke={TINTA}
                strokeDasharray="3 3"
                label={{
                  value: vistaCaminos.etiquetaCruce(anioCruce),
                  position: 'top',
                  fill: TINTA,
                  fontFamily: 'IBM Plex Mono',
                  fontSize: 10,
                }}
              />
              <ReferenceDot x={anioCruce} y={datos[anioCruce]?.actual ?? 0} r={4} fill={TINTA} stroke="none" />
            </>
          )}
        </LineChart>
      </ResponsiveContainer>

      {notaCruce && <p className="text-xs font-medium leading-relaxed text-tinta/75">{notaCruce}</p>}
      {mostrarContrafactual && <p className="text-xs leading-relaxed text-tinta/60">{vistaCaminos.lectura}</p>}
    </div>
  )
}
