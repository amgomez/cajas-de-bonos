# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page, client-only React app that teaches bond portfolio mechanics visually (the "boxes" metaphor: cash yield vs. price pull-to-par, rate shocks, portfolio rotation). Full spec lives in `plan-simulador-cajas-bonos.md` at the repo root — read it before making changes to math, copy, or design direction; it defines the pedagogical invariants, exact Spanish copy, color/type system, and acceptance criteria this app is built against. All 4 phases in that document are implemented.

## Commands

```bash
npm run dev          # Vite dev server
npm run build         # tsc -b && vite build
npm run test           # vitest run (single run)
npm run test:watch     # vitest watch mode
npm run lint            # oxlint
```

Run a single test file: `npx vitest run src/engine/__tests__/simulacion.test.ts`. Test names/`describe` blocks can be filtered with `npx vitest run -t "nombre parcial"`.

There is no test runner config beyond `vite.config.ts`'s `test` block (jsdom environment, globals on, setup file at `src/test/setup.ts`).

## Architecture

### The engine (`src/engine/`) is pure math — no React, no framework imports

`precio.ts` → `caja.ts` → `duracion.ts` → `simulacion.ts` → `valorTotal.ts` is the dependency chain. `simular(config, bonos, escenario)` in `simulacion.ts` is the single entry point: it walks year-by-year and returns a precomputed `EstadoAnual[]` (one full array, not a generator) — the UI never recomputes on scrub/playback, it only indexes into this array. Every other engine function is a pure, independently-tested function of its inputs.

**Unit convention — easy to get backwards**: inside `precio.ts`/`caja.ts`/`duracion.ts`, `r` and rates are always decimal fractions (`0.04` = 4%), matching the textbook bond-math formulas. But in the *domain/state* types (`Escenario.rInicial`, `Shock.delta`, `EstadoAnual.r`, `Bono.cupon`, `CajaSnapshot.efectivo/silenciosa`) everything is in **percentage points** (`4` = 4%), because that's what the UI displays and what `simulacion.ts` accumulates (`rPP`). `simulacion.ts` is the boundary that converts `rPP / 100` before calling the math functions. When touching the engine, check which side of that boundary you're on.

`BonoSnapshot` also carries `rotaEsteAnio`/`precioVenta` — these are computed one step ahead (before that year's aging/rotation actually happens) so the UI can show "sold at P" the instant the *next* year's snapshot marks that slot `esNuevo`.

### Two "valor total" modes exist on purpose

`valorTotal.ts` exports `valorTotalSimple` (no reinvestment — faithful to the "fondo de reparto sin reinversión" model) and `valorTotalReinvertido` (compounds distributed dividends at the prevailing rate each year). Only the reinvested version reproduces the classical duration-immunization crossing point near the portfolio's modified duration; the simple-sum version, under the default 30-year horizon, generally does not cross within the horizon at all. Vista 3 (`VistaCaminos.tsx`) exposes both via a toggle, defaulting to the simple (no-reinvestment) mode. Don't "fix" the simple mode to cross sooner — that's the intended, honest behavior, and it's what the toggle is for.

### State layer (`src/state/`): single reducer, timeline is derived+cached, not recomputed per render

`reducer.ts` holds `{ bonosIniciales, config, escenario, timeline, timelineContrafactual, anioActual, reproduciendo, velocidad }`. Every action that touches `bonosIniciales`/`config`/`escenario` runs through `conTimelinesActualizadas`, which re-calls `simular()` twice (once with the real `escenario.shocks`, once with `shocks: []` for the Vista 3 counterfactual) and clamps `anioActual` into range. Playback (`PLAY`/`TICK`) and scrubbing (`SET_ANIO`/`PASO`) never touch the engine — they only move the `anioActual` index. `EstadoAppContext.tsx` drives the `TICK` interval and is also where URL hydration/persistence lives (see below).

Components read the current year via `useEstadoAnioActual()` (indexes `timeline[anioActual]`), not by recomputing anything. `useEstadoApp()` gives the full state (needed by Vista 3 for the counterfactual timeline, by `LineaTemporal` for shock-year scrubber marks, etc).

### Presets (`src/state/presets.ts`)

Nine didactic scenarios, each a `Preset` with `descripcion` + `queMirar` (what the case teaches — rendered on the selector cards) and optionally `shocks` and a `config` partial. `APLICAR_PRESET` (and `estadoInicialDesdePreset`, which now takes the whole `Preset`) resets config to `configPorDefecto` merged with the preset's overrides, so no config leaks between presets. The default on first load is `dosEpocas` (formerly "Caso DTLE" — renamed; never reintroduce ETF tickers in user-facing copy). `cuponCero` and `hastaElVencimiento` rely on `umbralRotacion: 0` (rotation only at maturity); the shock presets rely on preloaded `shocks`.

`fondoLargoReal` ("Un fondo largo de verdad") approximates a real 20+yr US Treasury fund (DTLE) with the max **8 bonds** that aggregate the fund's 40 real holdings by maturity bucket (par-weighted coupon per bucket). It's calibrated so that at `rInicial: 5` (`umbralRotacion: 20`/`vencimientoEmision: 30` left at default, the index's "20+" rule) the engine reproduces the real per-100 aggregates: MV-weighted price ≈76, current yield≈4.3%, modified duration≈15.7. `config.participaciones` is overridden to **2762** so NAV/share reads **2,75 €** like the real ficha (justETF, 17-jul-2026) instead of the ~76 you'd get with the default 100 — a pure scaling choice (`participaciones` touches no bond math: all %/duration/price are scale-invariant); the per-share dividend rescales in tandem to ≈0,12 € (real ~0,13 €). Side effect of `participaciones ≠ 100`: NAV/share no longer coincides with the per-100 price (that coincidence needed nominal/share≈100, i.e. nominals summing to ~10001 ÷ 100), and `AnatomiaCaja`'s whole-position euro figures (~thousands of €) no longer share a scale with NAV/share — intended, like a real fund. The odd per-bond `nominal` values (660…2471) **encode market-value weights** — don't "round"/normalize them. The model's flat `r` can't also match real per-bond prices (real bonds sit on a sloped curve), so duration overshoots real (~15.7 vs 15.17) by design. Recalibrating needs `DTLE_holdings.csv` (repo root, hand-downloaded) + the flat-r fit in scratch; the ticker stays out of `nombre`/`descripcion`/`queMirar`.

### URL state (`src/state/serializacion.ts`)

`{bonosIniciales, config, escenario}` round-trips through a base64url-encoded `?e=` query param, written via `history.replaceState` on every change (see the `useEffect` in `EstadoAppContext.tsx`) and read once on mount. `MIN_BONOS`/`MAX_BONOS` (2/8) live in `reducer.ts` and are enforced there, not in the URL layer.

### Copy is centralized (`src/copy/textos.ts`)

All user-facing Spanish strings — tooltips, status messages (`mensajeShock`, `mensajeRotacion`), labels, the intro/glossary content (`intro`, `glosario`), chart copy (`vistaDividendo`, `vistaCaminos`), and the boxes legend (`leyendaCajas`) — live here per the plan's mandate for vocabulary consistency ("la mezcla", "lo que exige el mercado", "rotación", "shock" — no synonyms). Add new copy here, not inline in components.

**Display terms vs. code identifiers (do not confuse).** The user asked for textbook Spanish, no invented labels, so the two box components are shown as **"rentabilidad corriente"** (current yield) and **"arrastre a la par"** (pull to par) everywhere the user reads them (tooltips, intro, glossary headings, `leyendaCajas`, `PanelMetricas` cards, `AnatomiaCaja` labels, preset copy). The **code identifiers stay `efectivo` / `silenciosa`** — engine fields (`CajaSnapshot.efectivo/silenciosa`, `EstadoAnual`, `BonoSnapshot`), tooltip keys (`tooltips.efectivo`), props (`Caja`), state — because renaming them buys nothing and would churn the whole engine + tests. So `tooltips.efectivo` is the *key* but its *string* now starts "rentabilidad corriente = …". Watch the grammar when editing: "la rentabilidad corriente" is feminine but "el arrastre a la par" is masculine (the old "la silenciosa" was feminine) — agreement flips. Tight spots only (the 128px mezcla box `conTerminos` labels): the single-word heads "corriente" / "arrastre" with the % (full term is in the legend right below). The identity is still `rentabilidad corriente + arrastre a la par = r`.

The copy has deliberately diverged from the plan's §7 exact texts: tooltips now lead with the formula (`efectivo = 100 · cupón ÷ precio`, `ΔP/P ≈ −D · Δr`, …) and `ComoLeerEsto.tsx` (below the header) adds a five-block primer, a glossary, and a "Supuestos del modelo" list (`supuestos` — flat curve, parallel shocks, annual coupons, no credit risk/costs, distribution fund, neutral rotation), all `<details>`. Target reader: strong math, zero finance — explain terms via present-value math, never assume finance vocabulary. Keep formulas unambiguous (don't use `·` as a list separator; it means multiplication).

Term-accuracy rules (economics-professor review + adversarial pass, do not regress): the horizon at which a shock is compensated is the **Macaulay** duration `D·(1+r)`, not the modified duration, it **requires reinvestment**, and it holds only to first order — copy states all three wherever the claim appears (tooltip, intro block 4, glossary, Vista 3 lectura). `ΔP/P ≈ −D·Δr` is always presented as a first-order approximation (glossary entry "Convexidad" explains the engine reprices exactly, so no correction is ever needed in the app itself). Glossary entries carry the textbook names in Spanish and English (TIR/yield to maturity, rentabilidad corriente/current yield, arrastre a la par/pull to par, net asset value) so the app's private vocabulary maps to any book. "Universo" is always qualified ("universo del fondo — cuando les quedan menos años que el umbral de rotación"); the dividend/r unit mismatch is avoided (what converges to r is `dividendo ÷ NAV`, the mezcla's efectivo, never "el dividendo"); the dividend timing convention (year-t bar = coupon collected during year t, hence a bar at year 0) is stated in `supuestos` and the escalera subtitle. The EditorBonos field for `nominal` is labeled "nominal", never "peso" — mezcla weights are by market value, not nominal.

Vista 3 crossing label: `VistaCaminos` labels the first crossing neutrally (`cruce: año N`) and shows the Macaulay note (`vistaCaminos.notaCruce`) **only** when reinvestment is on, there is exactly one shock, and `|N − añoShock − D_mac| ≤ 3` with `D_mac = duracionMod·(1+r)` taken at the shock year. Never label an arbitrary crossing "≈ duración" — with no reinvestment or multiple shocks the first crossing has nothing to do with duration (verified counterexamples: bajada sin reinversión cruza en el año 28; ida-y-vuelta cruza en el año del segundo shock). Vista 3's subtitle is dynamic: `subtituloReinvertido` when the reinvest toggle is on (the plain subtitle's "NAV + dividendos cobrados" would be false there).

Shock label in `VistaDividendo`: the `NAV ±X% de golpe` figure is the **pure shock jump** — `saltoPuroNav` revalues the same year's bonds at `r − Δ` using `precio()` (cupon and nominal are recovered from the snapshot: `cupon = efectivo·precio/100`, `nominal = valorMercado·100/precio`) — never the year-over-year NAV change, which mixes in silenciosa drift and rotations.

Number formatting: all user-visible numbers use es-ES decimal comma (`.replace('.', ',')` or `toLocaleString('es-ES')`) and carry their unit (`%`, `€`, `años`) — including chart axis ticks. `FichaBono` labels its two look-alike figures ("precio" per 100 nominal vs "valor" in €).

### Vista Cajas: selección + anatomía en euros

`VistaCajas` has local selection state (click a column, or the mezcla) feeding `AnatomiaCaja`, a live worked example in euros of the selected box. It relies on an exact engine identity — from `P(n)·(1+r) = C + P(n−1)` it follows `ΔP = r·P − C = silenciosa·P` — so the panel computes `ΔP = silenciosa/100 × precio` directly from the snapshot, with no engine import and zero approximation (also valid in aggregate for the mezcla). The boxes view also has a sticky-left `% anual` axis, an h2+subtitle, a color legend, and term words inside the (wider) mezcla segments (`Caja`'s `conTerminos` prop).

**Rentabilidad sobre coste (yield on cost)** is a deliberate companion to `efectivo`, not a replacement — `efectivo` (current yield) must stay measured on today's price so the `efectivo + silenciosa = r` identity holds. `sobreCoste` = `100·cupón ÷ precio de compra`: the same fixed coupon over what you *paid*, so it **coincides with `efectivo` at year 0** (price = cost) and then stays **frozen until the bond rotates** — it does not drift with pull-to-par. The engine tracks `precioCompra` per bond in `EstadoBonoInterno` (captured at t=0, reset to `100` on rotation since new issues are at par), emitting `BonoSnapshot.sobreCoste` and `EstadoAnual.sobreCosteMezcla`. The mezcla's is anchored to the **initial investment** (`costeBaseInicial = mvTotal` at t=0, fixed for the whole horizon) = `dividendo ÷ inversión del año 0`, so it steps only at each rotation. Do not "fix" the fact that it sits above `efectivo` after rotations into discount ladders — that's the honest "yield on original cost" (rolling discount into more par principal). Shown in `AnatomiaCaja` (row after efectivo, `chip: null`, derives `valorCompra` from `sobreCoste`) and as a mezcla card in `PanelMetricas`. Term is fixed: **"rentabilidad sobre coste"** (no synonyms), textbook name yield on cost in the glossary.

### Charts (Vistas 2, 3 y precios)

`VistaPrecios` (lazy, like the other Recharts views; placed after PanelMetricas) plots each slot's `precio` per year plus `precioMedio` — the absolute-value companion to the boxes: pull-to-par slope = silenciosa, shock = vertical drop, rotation = jump to 100. Bond lines are deliberately undifferentiated grafito (tooltip names them); precioMedio is tinta. Uses `type="linear"`, not `monotone` — rotation and shocks are discrete jumps and must not be smoothed into curves.

Both Recharts views carry: hover tooltip (custom, papel/tinta/mono styling), unit note (`€ por participación`) top-right, and — Vista 3 — an HTML legend for the two series (identity is solid-vs-dashed stroke, not color alone: verde/grafito are near-identical under deuteranopia) plus a fixed reading caption (`vistaCaminos.lectura`). Vista 2 shows a thin tinta cursor at `anioActual` tied to the scrubber; its label flips anchor side at mid-chart to avoid edge clipping.

### Design tokens

Palette/fonts are defined as CSS custom properties in `src/index.css` under an `@theme` block (Tailwind v4 style — no `tailwind.config.js`), which auto-generates utilities like `bg-verde`, `text-rojo`, `font-mono`. The five colors (`papel`, `tinta`, `verde`, `grafito`, `rojo`, `azul`) are semantic, not decorative — don't introduce new ones. `.tabular` (tabular-nums) is required on any animated/ticking number. `.hatch-rojo` is the diagonal-stripe pattern for the "silenciosa negativa" (bond trading over par) case in `Caja.tsx`.

### Fonts

Only `latin`/`latin-ext` subsets of IBM Plex Sans/Mono are imported in `index.css` (not the full `400.css` aggregate, which pulls in cyrillic/greek/vietnamese subsets and bloats the build ~3x). Keep it that way when adding weights.

### Charts are lazy-loaded

`VistaDividendo` and `VistaCaminos` (the two Recharts-based views) are dynamically imported in `App.tsx` behind `React.lazy`/`Suspense` — Recharts is the single biggest dependency and most users scroll past those views. Don't static-import Recharts elsewhere without considering bundle impact.

### Mobile drawer gotcha

`ControlesDrawer.tsx` renders the mobile "Controles" toggle button at `z-50`, above its own backdrop (`z-30`). If you touch this component: a full-viewport backdrop at a higher z-index than the toggle button makes the button unclickable once the drawer is open — this exact bug shipped once and was caught by Playwright click-timeout, not by visual inspection. Also: `position: fixed` elements in this drawer render in unexpected places under Playwright's `fullPage: true` screenshots — take viewport-only screenshots when verifying drawer states.

## Testing conventions

The engine's test suite (`src/engine/__tests__/`) is the acceptance-test surface described in the plan's §11: numeric fixtures with explicit tolerances (±0.1 price, ±0.02pp for cajas), and property tests (I1–I4 invariants, rotation value-conservation, convergence, the duration crossing). There are no component/UI tests — UI correctness is verified manually via a dev server + Playwright screenshots per change, not via an automated UI test suite.
