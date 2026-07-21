# Las cajas de los bonos

Una aplicación web —de una sola página, sin servidor— que enseña de forma visual cómo
se comporta una cartera de bonos: de dónde sale su rentabilidad, cómo se reparte entre
el cupón que se cobra y el precio que se acerca a la par, y qué ocurre cuando cambian
los tipos de interés.

Está pensada para alguien con buena base matemática y **cero** conocimientos de finanzas:
cada término técnico se explica con la matemática del valor presente y queda definido en
«Cómo leer esta página» o en el glosario.

## La idea: la caja

La rentabilidad anual de todo bono es `r` (lo que exige el mercado). Cada «caja» reparte
esa `r` en dos tramos que **siempre suman `r`**:

- **rentabilidad corriente** (`= 100 · cupón ÷ precio`): la parte que cobras en cupones,
  medida sobre el precio de mercado de hoy. En inglés, *current yield*.
- **arrastre a la par** (`= r − rentabilidad corriente`): la parte que no se cobra, el
  precio acercándose a 100 cada año; se acumula en el valor liquidativo (NAV). En inglés,
  *pull to par*.

Sobre esa base, la aplicación muestra la mezcla de la cartera, el dividendo, la rotación
de bonos y el efecto de los shocks de tipos, con escenarios didácticos ya preparados.

## Puesta en marcha

```bash
npm install
npm run dev      # servidor de desarrollo (Vite)
npm run build    # tsc -b && vite build
npm run test     # tests del motor (Vitest)
npm run lint     # oxlint
```

Requiere Node ≥ 20.19 (por Vite 8).

## Estructura

- `src/engine/` — la matemática pura (precio, caja, duración, simulación). Sin React;
  es la superficie cubierta por los tests.
- `src/state/` — el estado (un solo reducer), los presets didácticos y la serialización
  del escenario en la URL (para compartir enlaces).
- `src/components/` — la interfaz: las cajas, los gráficos (Recharts) y los controles.
- `src/copy/textos.ts` — todo el texto en español, centralizado.
- `plan-simulador-cajas-bonos.md` — la especificación pedagógica y de diseño.
- `CLAUDE.md` — guía de arquitectura para trabajar en el repositorio.

## Aviso

Modelo simplificado con fines educativos. **No es asesoramiento de inversión.**
