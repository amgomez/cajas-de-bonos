import type { Bono, Config, Shock } from '../engine/tipos'

export const configPorDefecto: Config = {
  horizonte: 30,
  umbralRotacion: 20,
  vencimientoEmision: 30,
  participaciones: 100,
}

export interface Preset {
  id: string
  nombre: string
  descripcion: string
  queMirar: string
  rInicial: number
  bonos: Bono[]
  shocks?: Shock[]
  config?: Partial<Config>
}

export const dosEpocas: Preset = {
  id: 'dos-epocas',
  nombre: 'Dos épocas de tipos',
  descripcion:
    'Bono A: cupón 1,25%, emitido cuando los tipos estaban bajos — hoy cotiza muy bajo par. Bono B: cupón 4,75%, de una época de tipos altos — cotiza sobre par. r = 4%.',
  queMirar:
    'Las dos cajas miden lo mismo (r = 4%), pero lo reparten distinto: A, pese a su cupón mínimo, reparte casi a partes iguales — su precio hundido infla la rentabilidad corriente (= 100·C/P) —; B tiene arrastre a la par negativo (trama rayada). El cupón impreso no dice nada de la rentabilidad.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 1.25, vencimiento: 24, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 4.75, vencimiento: 29, nominal: 100 },
  ],
  config: { participaciones: 2 },
}

export const herenciaTiposAltos: Preset = {
  id: 'sobre-la-par',
  nombre: 'Herencia de tipos altos',
  descripcion:
    'Cartera entera comprada en una época de tipos altos: cupones del 6% y 7% con r = 3%. Todo cotiza muy sobre par.',
  queMirar:
    'Arrastre a la par negativo en todas las cajas: cobras cupones altos, pero el precio pierde cada año camino de 100. La rentabilidad real sigue siendo r = 3%, no el cupón.',
  rInicial: 3,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 6, vencimiento: 24, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 7, vencimiento: 28, nominal: 100 },
  ],
  config: { participaciones: 2 },
}

export const escaleraDeCupones: Preset = {
  id: 'escalera',
  nombre: 'Escalera de cupones',
  descripcion: '5 bonos con cupones del 1% al 5% y vencimientos de 21 a 29 años, todos con r = 4%.',
  queMirar:
    'Las cinco cajas miden lo mismo (rentabilidad corriente + arrastre a la par = 4% en todas; en E, sobre la par, la banda rayada resta), con repartos distintos; la mezcla las promedia. Reproduce y fíjate en cómo la rotación va subiendo el dividendo peldaño a peldaño.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 1, vencimiento: 21, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 2, vencimiento: 23, nominal: 100 },
    { id: 'c', nombre: 'Bono C', cupon: 3, vencimiento: 25, nominal: 100 },
    { id: 'd', nombre: 'Bono D', cupon: 4, vencimiento: 27, nominal: 100 },
    { id: 'e', nombre: 'Bono E', cupon: 5, vencimiento: 29, nominal: 100 },
  ],
  config: { participaciones: 5 },
}

export const cuponCero: Preset = {
  id: 'cupon-cero',
  nombre: 'Cupón cero',
  descripcion:
    'Dos bonos que no pagan ningún cupón: solo devuelven 100 al vencer (a 10 y a 20 años). r = 4%, sin rotación anticipada.',
  queMirar:
    'Rentabilidad corriente = 0: la caja entera es arrastre a la par y el dividendo es cero. Toda la rentabilidad es el precio subiendo hacia 100 — míralo en «El precio, camino del nominal». Al vencer cada bono entra una emisión con cupón, y aparece el dividendo.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 0, vencimiento: 10, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 0, vencimiento: 20, nominal: 100 },
  ],
  config: { umbralRotacion: 0, participaciones: 2 },
}

export const hastaElVencimiento: Preset = {
  id: 'hasta-vencimiento',
  nombre: 'Hasta el vencimiento',
  descripcion:
    'Sin rotación anticipada: cada bono se mantiene hasta que vence. Uno bajo par (cupón 3%) y otro sobre par (cupón 5%), con r = 4%.',
  queMirar:
    'En «El precio, camino del nominal», las dos líneas llegan a 100 exactamente el año del vencimiento, cada una desde un lado. Esa pendiente es el arrastre a la par, garantizado por contrato.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 3, vencimiento: 12, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 5, vencimiento: 22, nominal: 100 },
  ],
  config: { umbralRotacion: 0, participaciones: 2 },
}

// Aproximación a DTLE (iShares $ Treasury Bond 20+yr): 8 bonos que resumen los 40 del fondo,
// agregando por tramo de vencimiento (par y cupón ponderados). Calibrado contra los holdings
// reales (17-jul-2026): a r = 5% reproduce precio medio ≈76, current yield≈4,3%, duración≈15,7.
// participaciones=2762 escala el NAV a 2,75 €/participación (como la ficha real de justETF);
// usa umbral 20 / emisión 30 (regla del índice «20+»).
export const fondoLargoReal: Preset = {
  id: 'fondo-largo',
  nombre: 'Un fondo largo de verdad',
  descripcion:
    'Aproximación a un fondo real de bonos del Tesoro de EE. UU. a más de 20 años, resumido en 8 bonos: vencimientos de 21 a 30 años, cupones del 1,8% al 4,9% y r = 5%. Duración ≈ 15 años, con casi todo cotizando muy bajo par (precio medio ~76 de 100).',
  queMirar:
    'Dos generaciones de bonos en la misma cartera: los cupones mínimos (1,8%) son deuda de la era de tipos cero (2020-21), que cotiza muy bajo par; los del 4,9%, emisiones recientes de tipos altos. Reproduce y observa cómo la rotación sustituye los cupones bajos por emisiones al tipo actual: sube el dividendo y, poco a poco, el NAV.',
  rInicial: 5,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 2.72, vencimiento: 21, nominal: 660 },
    { id: 'b', nombre: 'Bono B', cupon: 3.13, vencimiento: 22, nominal: 752 },
    { id: 'c', nombre: 'Bono C', cupon: 2.64, vencimiento: 23, nominal: 806 },
    { id: 'd', nombre: 'Bono D', cupon: 1.81, vencimiento: 25, nominal: 2471 },
    { id: 'e', nombre: 'Bono E', cupon: 3.54, vencimiento: 27, nominal: 2226 },
    { id: 'f', nombre: 'Bono F', cupon: 4.41, vencimiento: 28, nominal: 1278 },
    { id: 'g', nombre: 'Bono G', cupon: 4.69, vencimiento: 29, nominal: 1277 },
    { id: 'h', nombre: 'Bono H', cupon: 4.85, vencimiento: 30, nominal: 531 },
  ],
  config: { participaciones: 2762 },
}

export const shockDeSubida: Preset = {
  id: 'shock-subida',
  nombre: 'Shock de subida (+2 p.p.)',
  descripcion: 'Cartera a la par con r = 4% y una subida ya programada: +2 p.p. en el año 3.',
  queMirar:
    'En el año 3 el NAV cae ≈ −D·2% de golpe (algo menos en realidad: convexidad, ver glosario), pero las cajas crecen hasta el 6% y el dividendo no cambia. En «Los caminos», activa «comparar con tipos quietos» y la reinversión: el cruce llega ≈ a la duración.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 4, vencimiento: 25, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 4, vencimiento: 25, nominal: 100 },
  ],
  shocks: [{ anio: 3, delta: 2 }],
  config: { participaciones: 2 },
}

export const shockDeBajada: Preset = {
  id: 'shock-bajada',
  nombre: 'Shock de bajada (−2 p.p.)',
  descripcion: 'La misma cartera a la par, con una bajada programada: −2 p.p. en el año 3.',
  queMirar:
    'El espejo del anterior: el NAV salta hacia arriba en el año 3, pero las cajas encogen al 2% y la rotación va recortando el dividendo. Ganancia hoy = menos renta cada año siguiente.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 4, vencimiento: 25, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 4, vencimiento: 25, nominal: 100 },
  ],
  shocks: [{ anio: 3, delta: -2 }],
  config: { participaciones: 2 },
}

export const idaYVuelta: Preset = {
  id: 'ida-y-vuelta',
  nombre: 'Ida y vuelta (+2, luego −2)',
  descripcion:
    'Sube +2 p.p. en el año 3 y baja −2 p.p. en el año 12: r termina exactamente donde empezó.',
  queMirar:
    'r vuelve al 4%, pero la cartera no es la que era: las rotaciones de los años de tipos altos dejaron cupones del 6% que ahora cotizan sobre par (arrastre negativo, trama rayada). La cartera tiene memoria del camino de los tipos.',
  rInicial: 4,
  bonos: [
    { id: 'a', nombre: 'Bono A', cupon: 4, vencimiento: 25, nominal: 100 },
    { id: 'b', nombre: 'Bono B', cupon: 4, vencimiento: 25, nominal: 100 },
  ],
  shocks: [
    { anio: 3, delta: 2 },
    { anio: 12, delta: -2 },
  ],
  config: { participaciones: 2 },
}

export const presets: Preset[] = [
  dosEpocas,
  herenciaTiposAltos,
  escaleraDeCupones,
  cuponCero,
  hastaElVencimiento,
  fondoLargoReal,
  shockDeSubida,
  shockDeBajada,
  idaYVuelta,
]
