import { useState } from 'react'
import { useEstadoApp } from '../../state/EstadoAppContext'
import { useEstadoAnioActual } from '../../state/useEstadoAnioActual'
import { Caja } from './Caja'
import { FichaBono } from './FichaBono'
import { AnatomiaCaja } from './AnatomiaCaja'
import { etiquetas, leyendaCajas, mensajeShock, vistaCajasCopy } from '../../copy/textos'

const ALTURA_MAX_PX = 320
const ANCHO_BONO_PX = 96
const ANCHO_MEZCLA_PX = 128
const ANCHO_EJE_PX = 40
const ESPACIO_ETIQUETA_PX = 32

function cuponActual(efectivo: number, precio: number): number {
  return (efectivo * precio) / 100
}

function ChipLeyenda({ tipo }: { tipo: (typeof leyendaCajas)[number]['tipo'] }) {
  if (tipo === 'linea') {
    return <span className="inline-block w-4 border-t-2 border-dashed border-tinta/70 align-middle" aria-hidden="true" />
  }
  const fondo = tipo === 'verde' ? 'bg-verde' : tipo === 'grafito' ? 'bg-grafito' : 'hatch-rojo border border-rojo/50'
  return <span className={`inline-block h-3 w-3 rounded-[2px] align-middle ${fondo}`} aria-hidden="true" />
}

export function VistaCajas() {
  const { bonosIniciales, timeline, anioActual, escenario, config } = useEstadoApp()
  const estadoAnio = useEstadoAnioActual()
  const [seleccion, setSeleccion] = useState<number | 'mezcla'>(0)
  const estadoAnterior = anioActual > 0 ? timeline[anioActual - 1] : null
  const shockEsteAnio = escenario.shocks.find((s) => s.anio === anioActual)
  const valorMezcla = estadoAnio.bonos.reduce((suma, b) => suma + b.valorMercado, 0)

  const idxSeleccion = seleccion === 'mezcla' ? 'mezcla' : Math.min(seleccion, estadoAnio.bonos.length - 1)
  const bonoSeleccionado = idxSeleccion === 'mezcla' ? null : estadoAnio.bonos[idxSeleccion]

  const techos = [
    estadoAnio.r,
    ...estadoAnio.bonos.map((b) => b.efectivo),
    estadoAnio.mezcla.efectivo,
  ]
  const escalaMax = Math.max(6, Math.max(...techos) * 1.25)
  const escalaPxPorPunto = ALTURA_MAX_PX / escalaMax
  const lineaTopPx = ESPACIO_ETIQUETA_PX + (ALTURA_MAX_PX - estadoAnio.r * escalaPxPorPunto)

  const pasoEje = escalaMax > 8 ? 2 : 1
  const ticksEje: number[] = []
  for (let v = 0; v <= Math.floor(escalaMax); v += pasoEje) ticksEje.push(v)

  const claseColumna = (activa: boolean) =>
    `flex cursor-pointer flex-col items-center gap-3 rounded-lg transition-shadow ${
      activa ? 'ring-2 ring-tinta/30 ring-offset-4 ring-offset-papel' : 'hover:ring-1 hover:ring-tinta/15 hover:ring-offset-4 hover:ring-offset-papel'
    }`

  return (
    <div className="flex flex-col gap-2">
      <div>
        <h2 className="text-sm font-semibold">{vistaCajasCopy.titulo}</h2>
        <p className="max-w-3xl text-xs text-tinta/60">{vistaCajasCopy.subtitulo}</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tinta/70">
        {leyendaCajas.map((item) => (
          <span key={item.texto} className="flex cursor-help items-center gap-1.5" title={item.tooltip}>
            <ChipLeyenda tipo={item.tipo} />
            {item.texto}
          </span>
        ))}
      </div>

      {shockEsteAnio && (
        <p className="rounded bg-tinta/5 px-3 py-1.5 text-xs leading-snug text-tinta/75" role="status">
          {mensajeShock(shockEsteAnio.delta, estadoAnio.r)}
        </p>
      )}

      <div className="relative overflow-x-auto pb-2">
        <div className="relative inline-flex min-w-full">
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-tinta/70 transition-[top] duration-300 ease-out"
            style={{ top: lineaTopPx }}
          >
            <span className="absolute -top-6 left-12 whitespace-nowrap rounded bg-papel/95 px-1 font-mono text-xs font-medium tabular">
              {etiquetas.lineaMercado(estadoAnio.r)}
            </span>
          </div>

          <div className="flex items-start gap-8 px-2" style={{ paddingTop: ESPACIO_ETIQUETA_PX }}>
            <div
              className="sticky left-0 z-[5] flex flex-col bg-papel/95"
              style={{ width: ANCHO_EJE_PX }}
              aria-hidden="true"
            >
              <div className="relative" style={{ height: ALTURA_MAX_PX }}>
                {ticksEje.map((v) => (
                  <span
                    key={v}
                    className="absolute right-0 flex items-center gap-1 font-mono text-[10px] text-tinta/40 tabular"
                    style={{ bottom: v * escalaPxPorPunto - 7 }}
                  >
                    {v}
                    <span className="h-px w-1.5 bg-tinta/30" />
                  </span>
                ))}
              </div>
              <span className="mt-2 text-right font-mono text-[10px] leading-tight text-tinta/40">
                {vistaCajasCopy.ejeY}
              </span>
            </div>

            {estadoAnio.bonos.map((bono, i) => (
              <button
                key={bono.bonoId}
                type="button"
                onClick={() => setSeleccion(i)}
                aria-pressed={idxSeleccion === i}
                className={claseColumna(idxSeleccion === i)}
              >
                <Caja
                  efectivo={bono.efectivo}
                  silenciosa={bono.silenciosa}
                  alturaMaxPx={ALTURA_MAX_PX}
                  escalaPxPorPunto={escalaPxPorPunto}
                  anchoPx={ANCHO_BONO_PX}
                />
                <FichaBono
                  nombre={bonosIniciales[i].nombre}
                  cupon={cuponActual(bono.efectivo, bono.precio)}
                  vencimiento={bono.nRestante}
                  precio={bono.precio}
                  valor={bono.valorMercado}
                  esNuevo={bono.esNuevo}
                  precioVentaAnterior={estadoAnterior?.bonos[i].precioVenta ?? null}
                />
              </button>
            ))}

            <div className="mx-2 self-stretch border-l border-dashed border-tinta/20" aria-hidden="true" />

            <div className="sticky right-0 z-[5] bg-papel/95 pl-1">
              <button
                type="button"
                onClick={() => setSeleccion('mezcla')}
                aria-pressed={idxSeleccion === 'mezcla'}
                className={claseColumna(idxSeleccion === 'mezcla')}
              >
                <Caja
                  efectivo={estadoAnio.mezcla.efectivo}
                  silenciosa={estadoAnio.mezcla.silenciosa}
                  alturaMaxPx={ALTURA_MAX_PX}
                  escalaPxPorPunto={escalaPxPorPunto}
                  anchoPx={ANCHO_MEZCLA_PX}
                  conTerminos
                />
                <FichaBono
                  nombre={etiquetas.mezcla}
                  cupon={estadoAnio.cuponMedio}
                  vencimiento={0}
                  precio={estadoAnio.precioMedio}
                  valor={valorMezcla}
                  esMezcla
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {idxSeleccion === 'mezcla' ? (
        <AnatomiaCaja
          nombre={etiquetas.mezcla}
          anio={estadoAnio.anio}
          r={estadoAnio.r}
          efectivo={estadoAnio.mezcla.efectivo}
          silenciosa={estadoAnio.mezcla.silenciosa}
          sobreCoste={estadoAnio.sobreCosteMezcla}
          valorBase={valorMezcla}
          esMezcla
          dividendo={estadoAnio.dividendo}
          participaciones={config.participaciones}
        />
      ) : (
        bonoSeleccionado && (
          <AnatomiaCaja
            nombre={bonosIniciales[idxSeleccion].nombre}
            anio={estadoAnio.anio}
            r={estadoAnio.r}
            efectivo={bonoSeleccionado.efectivo}
            silenciosa={bonoSeleccionado.silenciosa}
            sobreCoste={bonoSeleccionado.sobreCoste}
            valorBase={bonoSeleccionado.precio}
            esMezcla={false}
            nRestante={bonoSeleccionado.nRestante}
            rotaEsteAnio={bonoSeleccionado.rotaEsteAnio}
            precioVenta={bonoSeleccionado.precioVenta}
          />
        )
      )}
    </div>
  )
}
