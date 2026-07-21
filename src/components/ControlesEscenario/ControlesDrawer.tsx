import { useState, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export function ControlesDrawer({ children }: Props) {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        className="relative z-50 flex items-center justify-between rounded-lg border border-tinta/15 bg-papel px-4 py-2.5 text-sm font-semibold lg:hidden"
        aria-expanded={abierto}
        aria-controls="cajon-controles"
      >
        Controles
        <span aria-hidden="true">{abierto ? '▾' : '▸'}</span>
      </button>

      {abierto && (
        <div
          className="fixed inset-0 z-30 bg-tinta/20 lg:hidden"
          onClick={() => setAbierto(false)}
          aria-hidden="true"
        />
      )}

      <div
        id="cajon-controles"
        className={`fixed inset-x-0 bottom-0 z-40 flex max-h-[75vh] flex-col gap-4 overflow-y-auto rounded-t-xl border-t border-tinta/15 bg-papel p-4 shadow-lg transition-transform duration-300 ease-out ${
          abierto ? 'translate-y-0' : 'translate-y-full'
        } lg:static lg:z-auto lg:max-h-none lg:translate-y-0 lg:flex-col lg:overflow-visible lg:rounded-none lg:border-t-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
      >
        {children}
      </div>
    </>
  )
}
