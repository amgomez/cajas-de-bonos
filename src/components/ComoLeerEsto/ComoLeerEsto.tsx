import { glosario, intro, supuestos } from '../../copy/textos'

function Formula({ children }: { children: string }) {
  return (
    <code className="inline-block rounded bg-tinta/5 px-1.5 py-0.5 font-mono text-[11px] leading-relaxed text-tinta/80 tabular">
      {children}
    </code>
  )
}

export function ComoLeerEsto() {
  return (
    <section className="flex flex-col gap-3">
      <details open className="group rounded-lg border border-tinta/15 bg-white/40">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold marker:text-tinta/40">
          {intro.titulo}
          <span className="ml-2 font-normal text-tinta/55">{intro.subtitulo}</span>
        </summary>
        <ol className="flex flex-col gap-4 border-t border-tinta/10 px-4 py-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {intro.bloques.map((bloque, i) => (
            <li key={bloque.titulo} className="flex flex-col gap-1.5 text-sm leading-relaxed text-tinta/80">
              <span className="font-semibold text-tinta">
                <span className="mr-1.5 font-mono text-xs text-tinta/40 tabular">{i + 1}.</span>
                {bloque.titulo}
              </span>
              {bloque.formula && <Formula>{bloque.formula}</Formula>}
              <span className="text-[13px]">{bloque.texto}</span>
            </li>
          ))}
        </ol>
      </details>

      <details className="rounded-lg border border-tinta/15 bg-white/40">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold marker:text-tinta/40">
          {glosario.titulo}
        </summary>
        <dl className="grid grid-cols-1 gap-x-6 border-t border-tinta/10 px-4 py-4 sm:grid-cols-2">
          {glosario.entradas.map((entrada) => (
            <div
              key={entrada.termino}
              className="flex flex-col gap-0.5 border-b border-tinta/10 py-2.5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
            >
              <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-sm font-semibold">{entrada.termino}</span>
                {entrada.formula && <Formula>{entrada.formula}</Formula>}
              </dt>
              <dd className="m-0 text-[13px] leading-relaxed text-tinta/75">{entrada.definicion}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className="rounded-lg border border-tinta/15 bg-white/40">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold marker:text-tinta/40">
          {supuestos.titulo}
          <span className="ml-2 font-normal text-tinta/55">{supuestos.subtitulo}</span>
        </summary>
        <ul className="flex list-disc flex-col gap-2 border-t border-tinta/10 py-4 pl-9 pr-4 marker:text-tinta/35">
          {supuestos.items.map((item) => (
            <li key={item} className="text-[13px] leading-relaxed text-tinta/75">
              {item}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
