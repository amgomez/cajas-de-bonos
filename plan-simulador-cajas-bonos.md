# Simulador de Cajas de Bonos — Plan de construcción

> **Documento de especificación para Claude Code.**
> Objetivo: construir una web didáctica e interactiva que explique cómo se descompone la rentabilidad de una cartera de bonos (la metáfora de "las cajas"), qué pasa cuando los tipos de interés cambian, y cómo la rotación de la cartera transforma la rentabilidad con los años.

## Cómo usar este documento

1. Coloca este archivo como `PLAN.md` en la raíz de una carpeta vacía.
2. Pide a Claude Code: *"Lee PLAN.md, monta el proyecto y ejecuta la Fase 1. Empieza por el motor de simulación con sus tests."*
3. Avanza fase a fase (sección 10). No pases a la siguiente fase sin cumplir los criterios de aceptación (sección 11).
4. El motor matemático es funciones puras y testeables: constrúyelo y verifícalo **antes** de tocar la UI.

---

## 1. Objetivo y concepto

Aplicación web de una sola página, 100% cliente (sin backend), que enseña visualmente tres ideas:

1. **La caja**: la rentabilidad anual de todo bono se descompone en una parte de **efectivo** (cupones cobrados) y una parte **silenciosa** (el precio acercándose al nominal). La altura total de la caja es siempre lo que el mercado exige en ese momento.
2. **El shock de tipos**: los cupones están congelados por contrato; cuando el tipo exigido cambia, el único mecanismo de ajuste es el precio. Todas las cajas pasan a medir el nuevo tipo, y el golpe (o regalo) se lo lleva el NAV.
3. **La rotación**: con el paso de los años, los bonos que salen de la cartera se sustituyen por emisiones nuevas al tipo vigente. Eso no crea rentabilidad: convierte silenciosa en efectivo, y el dividendo cobrado converge lentamente hacia el tipo de mercado.

El caso de inspiración es un fondo de Treasuries 20+ años (tipo DTLE/TLT), pero el simulador es genérico: empieza con 2 bonos y escala hasta 8.

## 2. El modelo mental (lo que la app debe enseñar)

Estas son las reglas pedagógicas. Toda la UI debe reforzarlas, nunca contradecirlas:

- La **altura total** de cada caja = tipo de mercado vigente `r` ("lo que exige el mercado").
- **Efectivo** (verde) = cupón anual ÷ precio de mercado del bono.
- **Silenciosa** (grafito) = `r` − efectivo. Es la revalorización anual esperada del precio hacia el nominal (*pull to par*). Puede ser **negativa** si el bono cotiza sobre la par.
- El **cupón impreso** de cada bono nunca cambia. El **precio** es la palanca de ajuste.
- **La mezcla** no tiene vida propia: es siempre la media ponderada (por valor de mercado) de sus bonos.
- La **rotación** vende bonos que salen del universo y compra emisiones nuevas a la par con cupón = tipo vigente. Convierte gris en verde sin cambiar la altura total.
- El **dividendo** que cobra el partícipe son los euros de cupón del año, repartidos por participación. Un shock de tipos **no** los altera ese año.

Invariantes que la app debe cumplir (y los tests verificar):

- **I1**: para todo bono y para la mezcla, `efectivo + silenciosa = r` (±0,01 p.p.).
- **I2**: los euros de cupón por participación no cambian al aplicar un shock (mismo año, misma cartera).
- **I3**: la caja de la mezcla es exactamente la agregación por valor de mercado de las cajas de sus bonos.
- **I4**: con tipos constantes, el retorno total anual de cada bono (cupón + variación de precio) ≈ `r`.

## 3. Modelo matemático

Convenciones: nominal = 100 por bono; cupón anual `C` en unidades de nominal (p. ej. `C = 1,25`); años restantes `n` (entero ≥ 0); tipo de mercado `r` en tanto por uno (p. ej. `0,04`). Un solo pago de cupón al año (simplificación deliberada).

**Precio** (valor presente de cupones + nominal):

```
a(r, n) = (1 − (1 + r)^−n) / r        // factor de anualidad
P(C, n, r) = C · a(r, n) + 100 / (1 + r)^n

Caso borde r = 0:  P = C · n + 100
Caso borde n = 0:  P = 100  (el bono vence y devuelve el nominal)
```

**La caja de un bono** (en puntos porcentuales):

```
efectivo   = 100 · C / P
silenciosa = 100 · r − efectivo        // puede ser < 0 si P > 100
```

**Evolución un año con tipos constantes** (para la animación año a año):

```
P_siguiente = P(C, n − 1, r)
// Verificación (test): C/P + (P_siguiente − P)/P ≈ r
```

**La mezcla** (cartera de bonos i, con `nominal_i` como peso de emisión):

```
MV_i        = nominal_i · P_i / 100                  // valor de mercado
MV_total    = Σ MV_i
cupones€    = Σ nominal_i · C_i / 100                // euros cobrados al año
efectivo_mezcla   = 100 · cupones€ / MV_total
silenciosa_mezcla = 100 · r − efectivo_mezcla
cupón_medio = 100 · cupones€ / Σ nominal_i           // sobre NOMINAL (como en las fichas reales)
precio_medio = 100 · MV_total / Σ nominal_i
```

Nota didáctica importante: `cupón_medio` se mide sobre nominal y `efectivo_mezcla` sobre precio de mercado. Que la app muestre ambos es intencional: la diferencia entre ellos **es** la lección del descuento.

**NAV y dividendo** (fondo de reparto, sin reinversión de cupones):

```
participaciones = 100                   // constante, configurable
NAV = MV_total / participaciones
dividendo_del_año = cupones€ / participaciones
```

**Duración** (para marcar el punto de cruce en la Vista 3):

```
D_macaulay = [ Σ_t  t · CF_t / (1+r)^t ] / P     // CF_t = C, y C+100 en t = n
D_mod      = D_macaulay / (1 + r)
D_cartera  = Σ w_i · D_mod_i,  con w_i = MV_i / MV_total
```

## 4. Motor de simulación

Simulación anual determinista. Se **precomputa la línea temporal completa** (array de estados) al cambiar cualquier parámetro; la UI solo reproduce/escrobrea ese array (scrubbing instantáneo, sin recálculo en caliente).

Bucle para `t = 0 … T` (horizonte por defecto `T = 30`):

1. Aplicar shock de tipos si hay uno programado en el año `t` → nuevo `r`.
2. Reprecificar todos los bonos a `r` con su `n` actual.
3. Registrar el estado del año (snapshot completo: cajas por bono, mezcla, NAV, cupón medio, precio medio, duración).
4. Cobrar cupones → `dividendo_del_año`.
5. Envejecer: `n_i ← n_i − 1`.
6. **Rotación**: todo bono con `n_i < umbral_rotación` (por defecto 20; con 0 se mantiene a vencimiento) se vende a precio de mercado. Con lo recaudado se compra un bono nuevo **a la par**: `C = r · 100`, `n = vencimiento_emisión` (por defecto 30). El nominal del bono nuevo = recaudado (así el valor de mercado se conserva en la venta).
7. Un bono que llega a `n = 0` se amortiza a 100 y se reinvierte con la misma regla del punto 6.

Decisiones de diseño del motor:

- Todo funciones puras: `simular(config, bonos, escenario) → EstadoAnual[]`. Sin estado global, sin fechas reales, sin aleatoriedad.
- Los shocks son una lista `{año, delta}` ordenada; `r` es constante a trozos.
- Escenario contrafactual "tipos quietos": misma simulación con la lista de shocks vacía (se usa en la Vista 3 para el cruce).

## 5. Modelo de datos (TypeScript)

```ts
interface Bono {
  id: string;
  nombre: string;          // "Bono A", editable
  cupon: number;           // p.p. sobre nominal, ej. 1.25
  vencimiento: number;     // años restantes al inicio, ej. 24
  nominal: number;         // peso de emisión, ej. 100
}

interface Shock { anio: number; delta: number; }   // delta en p.p., ej. +1

interface Escenario { rInicial: number; shocks: Shock[]; }

interface Config {
  horizonte: number;           // 30
  umbralRotacion: number;      // 20  (0 = sin rotación)
  vencimientoEmision: number;  // 30
  participaciones: number;     // 100
}

interface CajaSnapshot {
  efectivo: number;        // p.p.
  silenciosa: number;      // p.p., puede ser negativa
}

interface BonoSnapshot extends CajaSnapshot {
  bonoId: string;
  precio: number;
  nRestante: number;
  valorMercado: number;
  esNuevo: boolean;        // true el año en que entra por rotación
}

interface EstadoAnual {
  anio: number;
  r: number;               // p.p.
  bonos: BonoSnapshot[];
  mezcla: CajaSnapshot;
  nav: number;
  dividendo: number;       // € por participación del año
  cuponMedio: number;      // sobre nominal
  precioMedio: number;
  duracionMod: number;
}
```

## 6. Interfaz: vistas y controles

Layout general: cabecera con título y el **indicador grande del tipo vigente**; barra de controles; zona principal con la Vista Cajas; debajo (o en pestañas), las vistas secundarias; panel lateral plegable de métricas.

### Vista 1 — Las cajas (protagonista)

- Una columna por bono + una columna destacada y algo más ancha para **La mezcla** (separada por una divisoria sutil).
- Cada caja: segmento verde (efectivo) desde la base y segmento grafito (silenciosa) encima. Etiquetas de valor dentro de cada segmento (ocultar la etiqueta si el segmento mide < 14 px; el tooltip la recupera).
- **Línea de mercado**: regla horizontal discontinua a la altura de `r`, atravesando toda la vista, rotulada "lo que exige el mercado: X,X%". Es el elemento firma (ver sección 8): al aplicar un shock, la línea salta a la nueva altura y todas las cajas se estiran o encogen para alcanzarla mientras los precios giran abajo.
- **Silenciosa negativa** (bono sobre la par): el verde sobrepasa la línea de mercado y el tramo que excede se pinta con trama rayada roja y etiqueta "silenciosa −X,X%". Regla de render: `alturaVerde = efectivo`, siempre desde la base; si `silenciosa < 0`, el tramo entre `r` y `efectivo` lleva la trama.
- Bajo cada caja, ficha del bono: nombre · badge fijo "cupón X%" (no cambia nunca: refuerzo visual del invariante) · precio con animación de conteo y flecha ▲▼ al variar · "quedan n años".
- Al rotar un bono: la columna saliente se desvanece con etiqueta "vendido a P"; la entrante se desliza con badge "nuevo: cupón = tipo vigente".
- **Controles de tiempo**: botón reproducir/pausa, velocidad (0,5× / 1× / 2×), paso año a año, y scrubber de línea temporal con marcas en los años de shock. Año en curso siempre visible en grande.

### Vista 2 — La escalera del dividendo

- Gráfico de barras: `dividendo` (€ por participación) por año, en verde.
- Línea vertical discontinua roja en cada shock, con doble rótulo: "tipos +Δ" y "NAV −X%" (o azul y "NAV +X%" si baja). El contraste barras-planas-junto-a-NAV-desplomado es el mensaje.
- Anotación fija: "El pago no se entera del shock: sube después, peldaño a peldaño, con la rotación."

### Vista 3 — Los caminos del valor total

- Línea de `valor total = NAV + dividendos acumulados` del escenario actual.
- Toggle "comparar con tipos quietos": superpone en gris el contrafactual sin shocks. Marcar con un punto el cruce y una vertical discontinua rotulada "≈ duración (X años)".
- Prohibido el doble eje Y. Si hace falta otra magnitud, minigráfico aparte.

### Vista 4 — Panel de métricas

Tarjetas con: tipo vigente `r` · cupón medio (sobre nominal) · efectivo de la mezcla · silenciosa de la mezcla · precio medio · NAV · dividendo del último año · duración modificada. Cada tarjeta con icono ⓘ y su tooltip (textos exactos en la sección 7).

### Controles de escenario

- **Tipos**: campo/slider de tipo inicial (0–8%, paso 0,25). Botón "Aplicar shock" con selector de Δ (−3 a +3 p.p., paso 0,25) y año de aplicación ("ahora" durante la reproducción, o un año concreto). Lista editable de shocks programados.
- **Bonos**: editor en lista, de 2 a 8 bonos. Por bono: nombre, cupón (0–8, paso 0,05), vencimiento (1–30), nominal/peso. Botones añadir/duplicar/eliminar (mínimo 2, no se puede bajar de ahí).
- **Presets** (un clic, con descripción de una línea):
  - *Caso DTLE*: Bono A cupón 1,25 / 24 años · Bono B cupón 4,75 / 29 años · r = 4%.
  - *Gemelos*: dos bonos idénticos cupón 4 / 25 años · r = 4% (para ver que sin descuento no hay historia).
  - *Escalera de cupones*: 5 bonos, cupones 1 / 2 / 3 / 4 / 5, vencimientos 21–29 · r = 4%.
- **Avanzado** (plegado por defecto): umbral de rotación, vencimiento de emisión, horizonte, participaciones.

## 7. Copy exacto (español)

Usar este vocabulario de forma **totalmente consistente**: "efectivo", "silenciosa", "la mezcla", "lo que exige el mercado", "rotación", "shock". Ni sinónimos ni variaciones: la cohesión del vocabulario es parte de la didáctica.

Tooltips:

- **Efectivo** — "Los cupones que cobras, medidos sobre el precio de mercado. Es tu dividendo."
- **Silenciosa** — "Lo que el precio se acerca al nominal cada año. No se cobra: se acumula en el NAV. Si el bono cotiza sobre la par, es negativa."
- **Lo que exige el mercado** — "La rentabilidad total que el mercado pide hoy a estos bonos. Toda caja mide exactamente esto: efectivo + silenciosa."
- **Cupón medio** — "La media de los cupones impresos, sobre el nominal. Es la memoria de cuándo se emitieron los bonos: no cambia con los tipos."
- **Precio medio** — "Lo que cuesta la cartera por cada 100 de nominal. Es la palanca de ajuste: cae si los tipos suben."
- **Dividendo** — "Euros de cupón repartidos por participación este año. Un shock no los cambia; la rotación los mueve con los años."
- **Duración** — "El punto de equilibrio: a este plazo, lo que pierdes (o ganas) en NAV con un shock se compensa con el cambio del interés."
- **Rotación** — "Vender los bonos que salen del universo y comprar emisiones nuevas al tipo vigente. No crea rentabilidad: convierte silenciosa en efectivo."

Mensajes de estado:

- Al aplicar shock de subida: "Tipos +Δ: todas las cajas crecen hasta X%. Los cupones no se tocan: el precio cae hasta que cada caja mide lo que exige el mercado."
- Al aplicar shock de bajada: "Tipos −Δ: las cajas encogen hasta X%. El NAV sube hoy; el interés futuro será menor."
- Al rotar un bono: "Bono vendido a P. Entra emisión nueva a la par con cupón X%: gris convertido en verde."
- Estado vacío de la Vista 3: "Reproduce la simulación para trazar el camino del valor total."

## 8. Dirección de diseño

Evitar los tres clichés de diseño generado por IA: (1) crema + serif de alto contraste + acento terracota, (2) fondo casi negro + un acento ácido, (3) maquetación de periódico con filetes finos. La dirección debe salir del propio tema: certificados de bonos, tablas de cotización, tinta sobre papel de registro.

- **Paleta** (5 valores con nombre): `papel #F7F6F2` (fondo), `tinta #21261F` (texto), `verde cupón #1D9E75` (efectivo — el color ES significado), `grafito #8E8A80` (silenciosa), `rojo shock #D64541` (subidas de tipos y caídas de NAV) con `azul #3B7BC4` reservado para bajadas de tipos. No introducir más colores decorativos: aquí el color codifica semántica y nada más.
- **Tipografía**: los números son los protagonistas. Display y cifras en **IBM Plex Mono** (o Space Grotesk para display si se prefiere contraste), cuerpo en **IBM Plex Sans**. `font-variant-numeric: tabular-nums` obligatorio en precios, porcentajes y el año: nada debe "bailar" al animarse las cifras.
- **Elemento firma**: la **línea de lo que exige el mercado**. Una sola regla discontinua que gobierna toda la escena; cuando el usuario aplica un shock, la línea salta y todo lo demás obedece: cajas estirándose, precios contando hacia abajo, NAV parpadeando en rojo. Concentrar ahí todo el presupuesto de animación; el resto de la interfaz, quieta y disciplinada.
- **Movimiento**: transiciones de altura 300–500 ms con easing suave; entrada/salida de bonos por deslizamiento y fundido; respetar `prefers-reduced-motion` (sin animación: cambios instantáneos). Nada de animaciones ambientales ni parallax.
- **Suelo de calidad**: responsive hasta móvil (en pantallas estrechas las cajas hacen scroll horizontal con la mezcla fijada a la derecha, y los controles pasan a un cajón inferior), foco de teclado visible, contraste AA, etiquetas ARIA en los controles de tiempo.

## 9. Stack técnico

- **Vite + React + TypeScript**. Estado con `useReducer` + contexto; sin librerías de estado externas.
- **Cajas en SVG o divs puros** con transiciones CSS (control total de la animación de alturas; no usar una librería de charts para la vista principal).
- Vistas 2 y 3 con **Recharts** si acelera, o SVG propio si queda más limpio; en cualquier caso un solo eje Y por gráfico.
- Estilos: **Tailwind** con los tokens de la sección 8 definidos como variables CSS en `:root`.
- **Vitest** para el motor (sección 11). El motor vive en `src/engine/` sin ninguna importación de React.
- Sin backend, sin cookies, sin analytics. Deploy estático (GitHub Pages / Netlify / Vercel).
- Estructura sugerida:

```
src/
  engine/        precio.ts, caja.ts, simulacion.ts, duracion.ts, tipos.ts
  engine/__tests__/
  state/         reducer.ts, presets.ts, serializacion.ts
  components/    VistaCajas/, VistaDividendo/, VistaCaminos/, PanelMetricas/,
                 ControlesEscenario/, EditorBonos/, LineaTemporal/
  copy/          textos.ts        // todo el copy de la sección 7 centralizado
```

## 10. Fases de implementación

**Fase 1 — Motor + escena estática (MVP).**
Motor completo con tests en verde. Vista Cajas con el preset *Caso DTLE* (2 bonos fijos), slider de tipo inicial y botón de shock inmediato: al moverlo, cajas, precios y línea de mercado se recolocan animadamente. Sin eje temporal todavía. Panel de métricas básico.

**Fase 2 — El tiempo.**
Línea temporal precomputada, reproducir/pausa/velocidad/paso/scrubber. Rotación funcionando y visible (salida/entrada de bonos). Vista 2 (escalera del dividendo) con marcadores de shock.

**Fase 3 — Escenarios ricos.**
Editor de bonos (2→8), presets, shocks programados en años futuros, Vista 3 con contrafactual "tipos quietos" y marca de duración. Silenciosa negativa renderizada y testeada.

**Fase 4 — Pulido.**
Tooltips y mensajes (sección 7 completa), responsive y accesibilidad, `prefers-reduced-motion`, estado compartible por URL (serializar config + bonos + escenario en querystring), revisión visual contra la sección 8.

## 11. Criterios de aceptación y tests del motor

Fixtures numéricos (tolerancia ±0,1 en precios, ±0,02 p.p. en cajas):

| Caso | Entrada | Esperado |
|---|---|---|
| Par exacta | C=4, n=25, r=4% | P=100,0 · efectivo 4,00 · silenciosa 0,00 |
| Descuento profundo | C=1,25, n=24, r=4% | P≈58,1 · efectivo≈2,15 · silenciosa≈1,85 |
| Shock a 5% (a) | C=4, n=25, r=5% | P≈85,9 · efectivo≈4,66 · silenciosa≈0,34 |
| Shock a 5% (b) | C=1,25, n=24, r=5% | P≈48,3 · efectivo≈2,59 · silenciosa≈2,41 |
| Sobre la par | C=5, n=25, r=4% | P>100 · silenciosa<0 · render con trama |
| r=0 | C=2, n=10, r=0% | P=120 · sin división por cero |

Tests de propiedades (sobre simulaciones completas con presets):

- **I1**: `efectivo + silenciosa = r` para todo bono y la mezcla, en todos los años.
- **I2**: aplicar un shock en el año t no cambia `dividendo` del año t.
- **I3**: la caja de la mezcla coincide con la agregación por valor de mercado de las cajas individuales.
- **I4**: con shocks = [], el retorno total anual de cada bono ≈ r.
- **Rotación**: el bono entrante tiene `precio = 100`, `cupon = r·100` y conserva el valor de mercado del saliente en el momento del canje.
- **Convergencia**: con shocks = [] y rotación activa, `efectivo_mezcla → r` de forma monótona no decreciente (partiendo de cartera con descuento).
- **Cruce**: con un shock de +1 p.p. en el año 1, el camino del valor total cruza al contrafactual en una ventana de ±3 años alrededor de la duración modificada inicial (es una zona, no un punto quirúrgico).

Criterios de UI (revisión manual):

- El badge de cupón de cada bono no cambia jamás durante un shock.
- Tras cualquier shock, todas las cajas terminan alineadas con la línea de mercado.
- El scrubber es instantáneo (timeline precomputada, sin recálculo perceptible).
- Con `prefers-reduced-motion`, cero animaciones y toda la información sigue disponible.

## 12. Backlog de extensiones (no construir ahora)

- Peaje de cobertura de divisa: un coste anual configurable que se resta del NAV (no del dividendo), con su explicación.
- Modo "clase de acumulación": reinversión automática de cupones en la mezcla.
- Trayectorias de tipos no constantes: rampa, ida y vuelta, o serie histórica cargada de un CSV.
- Modo historia: recorrido guiado paso a paso que reproduce la narrativa pedagógica (caja → shock → escalera → cruce) con los textos de la sección 7.
- Exportar la escena actual como PNG.

---

*Nota de alcance: este es un juguete pedagógico con matemática simplificada (cupón anual, tipos planos, sin convexidad explícita ni fiscalidad ni coste de cobertura). Debe decirlo en un pie de página: "Modelo simplificado con fines educativos. No es asesoramiento de inversión."*
