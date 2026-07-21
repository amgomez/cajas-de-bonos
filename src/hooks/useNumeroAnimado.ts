import { useEffect, useRef, useState } from 'react'

export type Direccion = 'up' | 'down' | null

export function useNumeroAnimado(valor: number, duracionMs = 400) {
  const [mostrado, setMostrado] = useState(valor)
  const [direccion, setDireccion] = useState<Direccion>(null)
  const previoRef = useRef(valor)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const desde = previoRef.current
    const hasta = valor
    if (desde === hasta) return

    setDireccion(hasta > desde ? 'up' : 'down')

    const reducido =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducido) {
      setMostrado(hasta)
      previoRef.current = hasta
      return
    }

    const inicio = performance.now()
    const tick = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / duracionMs)
      const easeado = 1 - Math.pow(1 - t, 3)
      setMostrado(desde + (hasta - desde) * easeado)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        previoRef.current = hasta
      }
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [valor, duracionMs])

  return { mostrado, direccion }
}
