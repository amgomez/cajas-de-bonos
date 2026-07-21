export const tooltips = {
  efectivo:
    'rentabilidad corriente = 100 · cupón ÷ precio. Los cupones que cobras, medidos sobre el precio de mercado. Es tu dividendo.',
  silenciosa:
    'arrastre a la par = r − rentabilidad corriente. Lo que el precio se acerca al nominal (100) cada año. No se cobra: se acumula en el valor de la participación (el NAV). Si el bono cotiza sobre la par, es negativo.',
  sobreCoste:
    'rentabilidad sobre coste = 100 · cupón ÷ precio de compra. El mismo cupón que la rentabilidad corriente, pero medido sobre lo que pagaste, no sobre el valor de hoy. Por eso en el año 0 coincide con la rentabilidad corriente y luego se queda quieto: solo da un salto cuando el bono rota. En la mezcla, es el dividendo del año sobre tu inversión inicial. En inglés, yield on cost.',
  mercado:
    'La rentabilidad total que el mercado pide hoy a estos bonos: la TIR a la que descuenta sus flujos. Toda caja mide exactamente esto: rentabilidad corriente + arrastre a la par.',
  cuponMedio:
    'La media de los cupones impresos, sobre el nominal. Es la memoria de cuándo se emitieron los bonos: un shock no lo cambia ese año (los cupones están fijados por contrato); solo la rotación lo va ajustando, con años de retraso, al r de cada época.',
  precioMedio: 'Lo que cuesta la cartera por cada 100 de nominal. Es lo que se ajusta cuando cambian los tipos: si r sube, baja (los cupones y el nominal están fijados).',
  dividendo: 'Euros de cupón repartidos por participación este año. Un shock no los cambia; la rotación los mueve con los años.',
  duracion:
    'Sensibilidad del precio a los tipos: ΔP/P ≈ −D · Δr, así que un shock de +1 p.p. mueve el NAV ≈ −D%. Si los cupones se reinvierten al tipo nuevo, el shock queda compensado ≈ a la duración de Macaulay, D·(1+r) — muy cerca de D. Sin reinversión, puede no compensarse nunca.',
  rotacion:
    'Vender los bonos que salen del universo del fondo — cuando les quedan menos años que el umbral de rotación — y comprar emisiones nuevas al tipo de ese momento. No crea rentabilidad: convierte arrastre a la par en rentabilidad corriente.',
  nav: 'Valor liquidativo por participación: el valor de mercado de la cartera dividido entre participaciones. Lo que vale tu participación si se vendiera todo hoy.',
  valorBono: 'Valor de mercado de esta posición, en euros: nominal × precio / 100.',
  valorMezcla: 'Valor de mercado total de la cartera, en euros: la suma del valor de cada bono.',
  tipoInicial:
    'El r del año 0: la TIR que el mercado exige a estos bonos al arrancar la simulación. De él salen todos los precios iniciales (los cupones ya están impresos en cada bono).',
  programarShock:
    'Un shock mueve r de golpe en el año elegido, en puntos porcentuales: +1 p.p. lleva un 4% a un 5%. Los cupones no cambian (están fijados por contrato); los precios saltan ese mismo año.',
  umbralRotacion:
    'Un bono sale del universo del fondo cuando le quedan menos años que este umbral: ese año se vende y entra una emisión nueva. Con 0 no hay umbral: cada bono se mantiene hasta vencer, y al vencer se sustituye igualmente.',
  nominalBono:
    'Nominal (valor facial) del bono, en euros. No es su peso en la mezcla: la mezcla pondera por valor de mercado (nominal × precio ÷ 100), que cambia con los tipos.',
  vencimientoEmision:
    'Plazo, en años, de las emisiones nuevas que entran en cada rotación. Con umbral 20 y emisión a 30 años, la cartera imita un fondo «20+ años».',
  horizonte: 'Años que simula la línea temporal, empezando en el año 0.',
  participaciones:
    'Número de participaciones entre las que se divide el fondo. Solo escala el NAV y el dividendo (que son «por participación»); no cambia ningún porcentaje.',
} as const

export interface BloqueIntro {
  titulo: string
  formula?: string
  texto: string
}

export const intro = {
  titulo: 'Cómo leer esta página',
  subtitulo: 'Qué es un bono y cómo se descompone su rentabilidad, de menos a más. Léelo en orden: cada apartado se apoya en el anterior.',
  bloques: [
    {
      titulo: 'El contrato',
      texto:
        'Un bono es un contrato de flujos fijos: pagas hoy el precio P y a cambio recibes C € al año (el «cupón») durante n años, más 100 € (el «nominal») al vencimiento. C y n quedan congelados el día de la emisión. Lo único que se mueve después es P.',
    },
    {
      titulo: 'r — lo que exige el mercado',
      formula: 'P = C · (1 − (1+r)⁻ⁿ) / r + 100 / (1+r)ⁿ',
      texto:
        'El mercado no negocia los flujos: negocia el precio. P es el valor presente de los flujos descontados al tipo r que el mercado exige hoy a estos bonos. Leída al revés, la misma ecuación define r como la TIR del bono a su precio actual. De aquí sale todo lo demás: si r sube, P baja, porque los mismos flujos descontados más fuerte valen menos.',
    },
    {
      titulo: 'La caja: rentabilidad corriente + arrastre a la par = r',
      formula: 'rent. corriente = 100·C/P ;  arrastre a la par = r − rent. corriente',
      texto:
        'La rentabilidad anual de todo bono es r, y cada caja la reparte en dos tramos. La rentabilidad corriente (verde) son los cupones que cobras, medidos sobre lo que vale el bono hoy. El arrastre a la par (gris) es lo que el precio se acerca a 100 cada año — al vencer, P = 100 exacto —: no se cobra, se acumula en el valor de la participación (el NAV, idea 5). Un bono comprado bajo la par (P < 100) tiene arrastre positivo; uno sobre la par (P > 100), negativo: la trama rayada roja. Bajo las cajas tienes este mismo desglose en euros, del bono que elijas.',
    },
    {
      titulo: 'El shock',
      formula: 'ΔP/P ≈ −D · Δr',
      texto:
        'Si r salta, C no puede ajustarse (está fijado por contrato), así que ajusta P, de golpe. La sensibilidad es la duración modificada D: con D = 15, un shock de +1 p.p. cuesta ≈ −15% de NAV. Pero desde ese día cada caja mide el r nuevo: pierdes valor hoy y rindes más cada año siguiente. Si reinviertes los cupones al tipo nuevo, ambas cosas se compensan ≈ a D·(1+r) años del shock — la duración de Macaulay, en la práctica casi D; es un resultado de primer orden, y sin reinversión el cruce puede no llegar (vista «Los caminos del valor total», con su interruptor de reinversión).',
    },
    {
      titulo: 'El fondo: la mezcla, NAV, dividendo, rotación',
      texto:
        'La mezcla es la cartera entera: su caja es la media de las cajas de sus bonos, ponderada por valor de mercado. El NAV es ese valor dividido entre participaciones, y el dividendo son los euros de cupón del año por participación. La rotación vende los bonos que salen del universo del fondo (cuando les quedan menos años que el umbral de rotación) y compra emisiones nuevas a la par con cupón = r de ese momento: no crea rentabilidad, convierte arrastre a la par en rentabilidad corriente — y por eso la rentabilidad corriente de la mezcla (dividendo ÷ NAV) converge despacio hacia r.',
    },
  ] satisfies BloqueIntro[],
} as const

export interface EntradaGlosario {
  termino: string
  formula?: string
  definicion: string
}

export const glosario = {
  titulo: 'Glosario y fórmulas',
  entradas: [
    {
      termino: 'Nominal',
      formula: '100',
      definicion:
        'Lo que el bono devuelve al vencer. Precio y cupón se expresan por cada 100 de nominal. También se le llama valor facial o principal.',
    },
    {
      termino: 'Cupón (C)',
      formula: 'fijo de por vida',
      definicion:
        'Euros que paga el bono cada año por cada 100 de nominal. Se fija al emitir y no cambia jamás: es la memoria del tipo que existía entonces.',
    },
    {
      termino: 'Precio (P)',
      formula: 'P = C·(1−(1+r)⁻ⁿ)/r + 100/(1+r)ⁿ',
      definicion:
        'Lo que cuesta hoy el bono: el valor presente de sus flujos al tipo r. Es la única variable libre — absorbe todos los cambios de tipos.',
    },
    {
      termino: 'A la par · bajo par · sobre par',
      formula: 'P = 100,  P < 100,  P > 100',
      definicion:
        'A la par, el arrastre es cero (cobras exactamente r). Bajo la par, positivo. Sobre la par, negativo.',
    },
    {
      termino: 'Lo que exige el mercado (r)',
      formula: 'la TIR',
      definicion:
        'La rentabilidad total anual que el mercado pide hoy a estos bonos: el tipo que iguala el valor presente de los flujos al precio. Toda caja mide exactamente r. Nombre de libro: TIR (tasa interna de retorno) o rendimiento a vencimiento — en inglés, yield to maturity (YTM).',
    },
    {
      termino: 'Rentabilidad corriente',
      formula: '100·C/P',
      definicion:
        'La parte de r que cobras en cupones, medida sobre el precio de mercado. Es tu dividendo. En inglés, current yield.',
    },
    {
      termino: 'Arrastre a la par',
      formula: 'r − rent. corriente',
      definicion:
        'La parte de r que no se cobra: el precio acercándose a 100 cada año. Se acumula en el NAV. Es la ganancia (o pérdida) de capital anual con tipos quietos. En inglés, pull to par.',
    },
    {
      termino: 'Rentabilidad sobre coste',
      formula: '100·C / precio de compra',
      definicion:
        'La rentabilidad corriente del día que compraste, congelada: el mismo cupón medido sobre lo que pagaste, no sobre el valor de mercado de hoy. Por eso arranca igual que la rentabilidad corriente en el año 0 y luego se separa — se queda quieto entre rotaciones y solo salta cuando el bono rota. En la mezcla, el dividendo del año sobre tu inversión inicial. Frente a la rentabilidad corriente (sobre el precio de hoy), aísla lo que rinde tu desembolso. En inglés, yield on cost.',
    },
    {
      termino: 'NAV',
      formula: 'valor de la cartera ÷ participaciones',
      definicion:
        'Valor liquidativo (del inglés net asset value): lo que vale una participación a precios de mercado de hoy.',
    },
    {
      termino: 'Dividendo',
      formula: 'cupones € del año ÷ participaciones',
      definicion:
        'Lo que cobra el partícipe cada año. Depende de los cupones en cartera, no de r: un shock no lo mueve ese año.',
    },
    {
      termino: 'Duración modificada (D)',
      formula: 'D = −(1/P) · ∂P/∂r',
      definicion:
        'Sensibilidad del precio al tipo: ΔP/P ≈ −D·Δr. Es una derivada, así que la fórmula es una aproximación de primer orden — ver convexidad.',
    },
    {
      termino: 'Duración de Macaulay',
      formula: 'D_mac = D · (1+r)',
      definicion:
        'El plazo medio de los flujos del bono, ponderado por su valor presente. Es el horizonte de inmunización: si los cupones se reinvierten al tipo nuevo, a ese plazo del shock lo perdido en NAV queda compensado por el interés extra. Es un resultado de primer orden — la convexidad adelanta un poco el cruce — y sin reinversión puede no cumplirse. Con r = 4% es solo un 4% mayor que la modificada; por eso decimos «≈ D».',
    },
    {
      termino: 'Convexidad',
      definicion:
        'ΔP/P ≈ −D·Δr es la recta tangente a la curva precio–tipo, que en realidad es convexa: ante shocks grandes, la pérdida real es menor que −D·Δr y la ganancia mayor. En esta página no hay que corregir nada: el motor recalcula el precio con la fórmula exacta, así que cajas, precios y NAV ya incluyen la convexidad. La fórmula con D es solo el atajo mental.',
    },
    {
      termino: 'Shock',
      formula: 'Δr de golpe',
      definicion:
        'Un salto instantáneo del tipo r, del mismo tamaño para todos los plazos (paralelo). No toca los cupones, que están fijados por contrato: solo mueve los precios, y desde ese año cada caja mide el r nuevo. Nombre de libro: interest rate shock.',
    },
    {
      termino: 'Rotación',
      definicion:
        'Vender los bonos que salen del universo del fondo — cuando su vencimiento restante cae por debajo del umbral de rotación (control «Avanzado») — y comprar emisiones nuevas a la par con cupón = r de ese momento. No crea rentabilidad: convierte arrastre a la par en rentabilidad corriente.',
    },
    {
      termino: 'La mezcla',
      formula: 'media ponderada por valor de mercado',
      definicion: 'La cartera entera. Su caja no es independiente: es la media, ponderada por valor de mercado, de las cajas de sus bonos.',
    },
  ] satisfies EntradaGlosario[],
} as const

export const supuestos = {
  titulo: 'Supuestos del modelo',
  subtitulo: 'Lo que el modelo simplifica a propósito. Dentro de esos límites, todos los números son exactos.',
  items: [
    'Curva de tipos plana: existe un único r para todos los plazos a la vez. En la realidad cada plazo tiene su propio tipo (eso es «la curva de tipos»); aquí un bono a 5 años y uno a 30 descuentan al mismo r.',
    'Shocks paralelos e instantáneos: un shock mueve ese único r de golpe, el mismo salto para todos los bonos. No hay movimientos graduales ni cambios de forma de la curva.',
    'Cupones anuales: cada bono paga su cupón una vez al año. El dividendo del año t es el cupón que se cobra durante ese año — por eso la escalera muestra barra ya en el año 0. No hay cupón corrido ni fracciones de año.',
    'Sin riesgo de impago: los flujos prometidos se cobran siempre (piensa en deuda pública de máxima calidad). Todo el riesgo del modelo es riesgo de tipo de interés.',
    'Sin costes, comisiones ni impuestos: comprar, vender y rotar es gratis.',
    'Fondo de reparto: los cupones se distribuyen como dividendo y no se reinvierten — salvo que actives el interruptor de reinversión en «Los caminos del valor total».',
    'Rotación mecánica y neutral: se vende a precio de mercado y se compra emisión nueva a la par por el mismo importe. Por eso la rotación nunca crea ni destruye valor, solo cambia la forma de cobrarlo.',
    'r puede ser negativo: los shocks pueden empujarlo por debajo de cero (pasó en la eurozona entre 2015 y 2021) y el modelo lo soporta — los precios salen de la misma fórmula, con los bonos cotizando muy sobre par y el arrastre a la par negativo.',
  ],
} as const

export const presetsCopy = {
  titulo: 'Escenarios preparados',
  subtitulo:
    'Cada botón carga una cartera y un tipo inicial; algunos traen además shocks ya programados. Cada uno enseña un caso distinto. Elige uno, pulsa reproducir y observa lo que señala «Qué mirar».',
  queMirarLabel: 'Qué mirar:',
} as const

export const vistaCajasCopy = {
  titulo: 'Las cajas: la rentabilidad de este año, descompuesta',
  subtitulo:
    'Cada caja mide, en % anual, lo que rinde ese bono este año. Son dos tramos que siempre suman r: la rentabilidad corriente, que cobras en cupones, y el arrastre a la par, que no se cobra — es el precio acercándose a 100. Pulsa una caja para ver sus números en euros.',
  ejeY: '% anual',
} as const

export const anatomia = {
  titulo: (nombre: string, anio: number) => `${nombre} — año ${anio}: la caja desglosada en euros`,
  precioHoy: 'precio de mercado hoy',
  precioHoyMezcla: 'valor de mercado hoy',
  precioHoyDetalle: (n: number) =>
    `El precio al que cotiza el bono en el mercado, expresado por cada 100 € de nominal. Le quedan ${n} años hasta el vencimiento.`,
  precioHoyDetalleMezcla:
    'El valor de mercado de toda la cartera hoy: la suma de lo que valdría cada bono si se vendiera (nominal × precio ÷ 100).',
  efectivoLabel: 'rentabilidad corriente — el cupón anual sobre el valor de mercado de hoy',
  efectivoDetalleMezcla: (participaciones: number, dividendo: string) =>
    `Esos cupones, repartidos entre las ${participaciones} participaciones del fondo, son el dividendo de ${dividendo} € que cobra cada una este año (la altura de la barra en «La escalera del dividendo»).`,
  sobreCosteLabel: 'rentabilidad sobre coste — el cupón anual sobre lo que pagaste al comprar',
  sobreCosteDetalle:
    'Es el mismo cupón anual, pero dividido entre el precio que pagaste el día que compraste el bono, en lugar de entre su precio de mercado de hoy. Por eso en el año 0 coincide con la rentabilidad corriente —el precio de compra y el de mercado son entonces el mismo— y a partir de ahí se mantiene constante: el cupón está fijado por contrato y el precio de compra ya no cambia, de modo que este porcentaje solo se altera el año en que el bono rota y se sustituye por otro comprado a un precio nuevo.',
  sobreCosteDetalleMezcla:
    'Es el dividendo de este año dividido entre lo que costó la cartera en el año 0 (tu inversión inicial), en lugar de entre su valor de mercado de hoy. Se mantiene constante mientras no haya rotaciones y solo cambia, a saltos, el año en que una rotación reemplaza bonos por otros comprados a un precio nuevo.',
  silenciosaLabel: 'arrastre a la par — cuánto cambia el valor de un año al siguiente si los tipos no se mueven',
  silenciosaDetalle:
    'Este cambio de valor no se cobra en efectivo: se acumula en el precio del bono y, por tanto, en el NAV del fondo. Si los tipos no se mueven durante el año, el precio que verás el año que viene es exactamente el de la derecha.',
  silenciosaDetalleRota:
    'Este cambio de valor no se cobra: se acumula en el precio y en el NAV. Con los tipos quietos el precio llegaría al de la derecha, pero este año el bono rota (lo explica la nota de abajo), de modo que el año que viene no verás este precio, sino el de la emisión nueva que entra en su lugar.',
  silenciosaNegativaNota:
    'El bono cotiza sobre la par (precio superior a 100): con los tipos quietos, su precio baja cada año camino de 100 hasta el vencimiento. Esa pérdida de valor anual se resta de los cupones que cobras, de modo que la rentabilidad total se queda en r, por debajo del cupón.',
  sumaLabel: 'suma — la rentabilidad total del año: r, lo que exige el mercado',
  rotacionNota: (precioVenta: string) =>
    `Además, este año el bono rota: sale del universo del fondo, se vende a su precio de mercado (${precioVenta}) y, con lo obtenido, entra una emisión nueva comprada a la par —a precio 100— con un cupón igual a r. Si el año que viene no hay ningún shock, la verás a precio 100 y con arrastre a la par 0.`,
} as const

export const vistaPrecios = {
  titulo: 'El precio, camino del nominal',
  subtitulo:
    'El precio de cada bono, en € por 100 de nominal: el arrastre a la par visto en valores absolutos. Con tipos quietos, cada precio se acerca a 100 conforme llega su vencimiento — la pendiente de la línea es el arrastre a la par.',
  unidadY: '€ por 100 de nominal',
  serieBonos: 'cada bono',
  serieMedia: 'precio medio de la cartera',
  refNominal: 'nominal = 100 (la par)',
  lectura:
    'Un shock no toca ni cupones ni nominal: desplaza todos los precios de golpe — esa es la caída (o subida) del NAV, en euros — y cambia la pendiente del resto del camino. Cuando un bono rota, su línea salta a 100: entra una emisión nueva a la par, con toda su rentabilidad en el cupón (rentabilidad corriente) y nada de arrastre a la par.',
} as const

export const leyendaCajas = [
  { tipo: 'verde', texto: 'rentabilidad corriente: 100·cupón ÷ precio', tooltip: tooltips.efectivo },
  { tipo: 'grafito', texto: 'arrastre a la par: camino hacia 100', tooltip: tooltips.silenciosa },
  { tipo: 'hatch', texto: 'arrastre negativo: sobre la par', tooltip: tooltips.silenciosa },
  { tipo: 'linea', texto: 'lo que exige el mercado (r)', tooltip: tooltips.mercado },
] as const

export const vistaDividendo = {
  titulo: 'La escalera del dividendo',
  subtitulo:
    'Euros de cupón repartidos por participación cada año (la barra del año t es el cupón cobrado durante ese año; por eso hay barra ya en el año 0). El dividendo no se mueve el año del shock: sube después, peldaño a peldaño, con la rotación.',
  unidadY: '€ por participación',
  anioActual: 'año en el que está la simulación',
} as const

export const vistaCaminos = {
  titulo: 'Los caminos del valor total',
  subtitulo: 'Valor total por participación: NAV + dividendos cobrados hasta ese año, en €.',
  subtituloReinvertido:
    'Valor total por participación: NAV + dividendos cobrados, capitalizados al r de cada año, en €.',
  unidadY: '€ por participación',
  serieActual: 'escenario actual',
  serieContrafactual: 'tipos quietos (sin shocks)',
  toggleContrafactual: 'comparar con tipos quietos',
  toggleContrafactualTooltip:
    'Dibuja encima la misma cartera, sin ningún shock: mismo punto de partida, r constante todo el horizonte.',
  toggleReinvertir: 'reinvertir dividendos al tipo de cada año',
  toggleReinvertirTooltip:
    'En vez de guardar los dividendos cobrados como euros quietos, los capitaliza cada año al r de ese momento. Solo así el cruce con los tipos quietos aparece cerca de la duración.',
  lectura:
    'Tras una subida de tipos, el camino del escenario arranca por debajo (el NAV cae de golpe) pero sube con más pendiente (cada año rinde el r nuevo). Donde cruza al gris, el shock ha quedado compensado: con reinversión, eso ocurre ≈ a la duración de Macaulay, D·(1+r) — casi la D de las métricas; sin reinversión los euros ya cobrados no rinden, y el cruce puede no llegar dentro del horizonte.',
  etiquetaCruce: (anio: number) => `cruce: año ${anio}`,
  notaCruce: (aniosTrasShock: number, anioShock: number, dMac: string) =>
    `El cruce llega ${aniosTrasShock} años después del shock (año ${anioShock}) — la duración de Macaulay de la cartera al aplicarlo era ${dMac} años. Se cumple lo prometido: compensación ≈ D·(1+r), con la convexidad adelantándolo un poco.`,
} as const

export function mensajeShock(delta: number, rNuevo: number): string {
  const rTexto = rNuevo.toFixed(2).replace('.', ',')
  if (delta > 0) {
    return `Tipos +${delta.toFixed(2).replace('.', ',')}: todas las cajas crecen hasta ${rTexto}%. Los cupones no se tocan: el precio cae hasta que cada caja mide lo que exige el mercado.`
  }
  if (delta < 0) {
    return `Tipos ${delta.toFixed(2).replace('.', ',')}: las cajas encogen hasta ${rTexto}%. El NAV sube hoy; el interés futuro será menor.`
  }
  return `Tipos sin cambios: ${rTexto}%.`
}

export function mensajeRotacion(precioVenta: number, cuponNuevo: number): string {
  const p = precioVenta.toFixed(1).replace('.', ',')
  const c = cuponNuevo.toFixed(2).replace('.', ',')
  return `Bono vendido a ${p} €. Entra emisión nueva, emitida a la par con cupón ${c}%: arrastre a la par convertido en rentabilidad corriente.`
}

export const etiquetas = {
  lineaMercado: (r: number) => `lo que exige el mercado: ${r.toFixed(2).replace('.', ',')}%`,
  cupon: (c: number) => `cupón ${c.toFixed(2).replace('.', ',')}%`,
  aniosRestantes: (n: number) => `quedan ${n} años`,
  mezcla: 'La mezcla',
  silenciosaNegativa: (v: number) => `arrastre ${v.toFixed(2).replace('.', ',')}%`,
} as const

export const pieDePagina =
  'Modelo simplificado con fines educativos. No es asesoramiento de inversión.'
