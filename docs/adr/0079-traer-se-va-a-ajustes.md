# 0079 · Traer de otro gestor se va a Ajustes, sin dejar nota

**Fecha:** 2026-12-11 · **Estado:** aceptada · **Tanda B del rediseño de la ventana**
([0076](0076-el-metodo-del-rediseno-de-la-ventana.md))

## Contexto

La ronda 6 de la Tanda B —la última de arquitectura, antes de pasar a pintura— llevó a la galería
dos preguntas que salieron de mirar la pantalla de la bóveda medida, no de leerla.

**La primera: el peso de «Traer de otro gestor».** Medido con una sonda sobre la aplicación de
verdad, el grupo ocupa **216 px** de los 644 del panel. Con una bóveda recién creada —dos
entradas, 40 px de lista— eso es **más de tres veces** lo que miden las propias entradas, en la
pantalla donde se vive, para algo que se hace **una vez en la vida**: el día que se llega desde
Dashlane. Y no es un bloque pequeño: dentro lleva el segmentado de los cinco gestores, dos notas,
dos botones, el de exportar las llaves de acceso y su explicación.

**La segunda: cómo se enseña el código de un solo uso.** Hoy son tres renglones —las cifras
grandes, la barra que se vacía y «Vale 12 s más»—, y es el único secreto que Esfinge enseña a la
vista sin que nadie lo pida.

Seis candidatas, dos pantallas, dos temas, retratadas por el mismo camino que «hoy» —que es una
variante vacía más— y publicadas como galería.

## Decisión

**«Traer de otro gestor» y exportar se van enteros a Ajustes → Bóveda, y en la bóveda no queda
nada.** Las dos mitades las eligió el cliente, y la segunda la dijo con todas las letras: *«sin
decir en la bóveda que está en ajustes, no hace falta»*.

Esa segunda mitad es la que no se puede volver a discutir, porque es la que parece un descuido y
no lo es: la candidata que se llevó a la galería **sí dejaba una nota** —«Traer de otro gestor y
exportar están en Ajustes → Bóveda»—, y él la quitó. Una nota diciendo dónde está algo es una
pieza más que leer **cada vez** que se abre la bóveda, para algo que se busca **una vez**; y quien
viene de otro gestor el primer día mira Ajustes, que es donde se mira todo lo que se configura una
sola vez.

**Pero con la bóveda vacía sí se ofrece traer**, y eso se decidió después, mirando la pantalla
resultante: al irse el bloque se fueron con él las dos frases que decían «o importa lo que ya
tengas» y «o impórtala», y quedaba una bóveda recién creada que manda a añadir a mano **sin
mencionar que se pueda traer un gestor entero** — que es exactamente lo que hace quien llega el
primer día. Así que el estado vacío lleva una frase y **el módulo entero**, el mismo que
el de Ajustes.

**El módulo y no un botón que lleve allí**, que fue la primera versión y la descartó el cliente
nada más verla: quien acaba de crear su bóveda no tiene **nada más** que hacer en esa pantalla, así
que mandarle a otra para lo único que puede hacer era ponerle un paso por delante. Con un botón,
además, había que resolver que el bloque queda 261 px por debajo del borde en Ajustes y bajar hasta
él — todo eso desaparece.

No contradice lo anterior, y conviene ver por qué: **aquello se leía en cada visita y esto
desaparece en cuanto hay una entrada**.

Y es **el mismo componente**, no una copia: duplicarlo significa que el día que cambie uno de los
dos el otro se queda como estaba, que es la familia de fallos que más veces ha costado aquí.

**Y el código de un solo uso se queda como está**, con sus cifras grandes, su barra y sus
segundos. No se tapa tras un «Ver» y no se aprieta en una fila.

## Alternativas descartadas

**Plegarlo en una línea discreta debajo del recuento** (`e1`), hermana de «Contraseña maestra y
clave de recuperación». Era la más conservadora —ahorraba los 216 px sin mover nada de sitio— y
deja en la bóveda una acción que no es de la bóveda.

**Colgarlo del recuento** (`e2`), «2 entradas en total · se cierra sola tras 15 minutos ·
**Traer o exportar…**». La más apretada de las tres, y por eso mismo la peor de leer: mete una
acción dentro de una línea que hasta hoy sólo informaba, en gris pequeño.

**Dejar la nota en la bóveda** (`e3` tal y como se retrató). Descartada por él. Y conviene saber
que, de haberse quedado, **habría habido que hacerla pulsable**: tal y como estaba en la galería
era texto plano, o sea mandar a alguien a buscar sin llevarlo.

**Tapar el código tras un «Ver»** (`f1`), como la contraseña de la fila de arriba. Coherente, y un
clic más cada vez que se entra en un sitio — que es justo el gesto que la bóveda existe para
ahorrar.

**El código en una sola fila** (`f2`), con los segundos en pequeño al lado. Ahorraba 52 px y hacía
caber la ficha entera sin desplazar; a cambio **se perdía la barra**, que es lo que dice la prisa.
Se lee el número y no cuánto le queda.

## Consecuencias

- **La bóveda recién creada deja de estar dominada por un bloque de importación.** Dos entradas y
  una línea de recuento, y nada más.
- **Traer entradas exige abrir la bóveda, y ahora eso hay que decirlo.** En la bóveda el bloque
  sólo se dibujaba estando dentro; en Ajustes se llega con la bóveda cerrada, así que el
  componente mira el estado y dice «Abre la bóveda para traer entradas de otro gestor o para
  exportarlas» en vez de ofrecer botones que no pueden funcionar. Es la lección de
  `ExportarLlaves`, una pantalla más arriba.
- **El componente deja de recibir nada de la lista.** Antes la lista le pasaba cuántas llaves de
  acceso hay y una retrollamada para refrescarse; ahora le pregunta a Go las dos cosas y se vuelve
  a mirar cuando cambia el estado de la bóveda o cuando alguien escribe en ella.
- **Y por eso `ImportarEnBoveda` avisa a la ventana** con `EventoBovedaCambiada`. La lista está en
  otro panel, montada y escondida —así funcionan las secciones aquí—, de modo que sin ese aviso
  traer sesenta entradas la dejaría enseñando las de antes hasta que alguien buscara algo. Es el
  mismo fallo que el cliente vio con la 2.56.0, por el otro lado.
- **Con ello, el comentario de `EventoBovedaCambiada` deja de decir «alguien de fuera».** Lo decía
  de cuando lo único que escribía sin pasar por la lista era el navegador. Lo que decide si hay que
  avisar no es de dónde viene la escritura: es **si la lista estaba delante**.
- **Y llevar a una pantalla no es llevar a una cosa.** El bloque es lo último del panel de Ajustes
  y queda **261 px por debajo del borde**, así que pulsar el botón aterrizaba en «Cerrar la bóveda
  sola». Se baja hasta él al llegar — y **ese salto vive dentro del propio componente**, no en quien
  abre la pestaña: escrito allí no movía nada, porque cuando ese efecto corre el bloque todavía es
  una línea esperando a que Go diga si la bóveda está abierta, y desplazarse hacia algo que no tiene
  caja no desplaza nada. Lo dijo **medirlo**, no leerlo: el mismo `scrollIntoView` llamado un
  instante después sí movía el contenedor. Quien sabe cuándo se ha pintado una cosa es la cosa.
- **El marcado cambia en los cuatro sistemas**, que es lo que exige la regla de la casa: esto no es
  CSS, es una pieza que se muda.

## Verificación

- **`make comprobar`, `cd navegador && pnpm run comprobar` y `make e2e`**, las tres en verde.
- **La guarda nueva, `TestImportarAvisaALaVentana`, mutada el mismo día**: quitada la línea del
  aviso se pone roja, repuesta vuelve a verde. Comprueba **antes** de importar que nadie había
  mandado ya ese evento — si crear la bóveda lo mandara, la prueba pasaría en verde con la línea
  quitada y no mediría nada.
- **La guarda de la mudanza, `con entradas dentro, traer de otro gestor sólo está en Ajustes`**,
  que mira **los dos lados** —si el bloque volviera a salir siempre debajo de la lista, la pantalla
  donde se vive recupera los 216 px y nadie se entera—. **Se fabrica su propio estado**: crea una
  entrada en vez de dar por hecho que la bóveda tiene algo, porque aquí sobrevive entre pruebas y
  entre temas y el caso que importa es justo ése. **Mutada**: puesto el módulo a salir siempre,
  roja en los dos temas.
- **Las capturas de las tres pantallas, miradas**: la bóveda vacía con el módulo, la bóveda con
  entradas sin él y Ajustes → Bóveda, en los dos temas.
- **Lo que no prueba nadie, y es a propósito**: el otro extremo, la bóveda **vacía** enseñando el
  módulo entero. Esa escena necesita una bóveda con **cero** entradas, y aquí no hay forma de
  dejarla así sin pisar lo que usan las demás — ni de suponerlo, porque sobrevive entre pruebas y
  entre temas. Se comprobó **a mano, en captura**. Está en `deuda.md`.
- **Lo que tampoco se ha comprobado**: que importar de verdad desde Ajustes refresque la lista **en
  la ventana ensamblada**. Aquí lo prueba Go —que el evento sale— y la lista ya tenía escuchado ese
  evento desde el canal del navegador, pero el camino entero, de pulsar en Ajustes a ver las
  entradas nuevas al volver, **no lo recorre ninguna prueba**: no hay ni una sola prueba de
  interfaz de importar o exportar, ni antes ni ahora. Queda en `deuda.md`.
- **Y lo que no se ha tocado**: una bóveda compartida de solo lectura sigue enseñando el bloque
  igual que antes de la mudanza. No es una regresión, es el mismo comportamiento en otro sitio.

## Ampliación · 2026-12-16 · la contraseña maestra, detrás

**«Contraseña maestra y clave de recuperación» también se va a Ajustes → Bóveda**, con borrar la
bóveda dentro, y al pie de la bóveda no queda nada. Lo eligió él sobre la galería de la ronda 9
(candidata `k5`). Es una fila más, «Contraseña maestra · Cambiar…», que se despliega allí mismo.

Dos cosas que arrastra la mudanza:

- **La clave de recuperación recién hecha tapa Ajustes entero**, no sólo su pestaña: se ve una sola
  vez, y dentro de la pestaña se perdería al pulsar la de al lado.
- **Son de la bóveda personal, y con un proyecto abierto no se ofrecen.** Al mirarlo apareció un
  fallo que llevaba publicado desde que hay proyectos (ADR 0050): los tres métodos trabajaban sobre
  **la bóveda que estuviera abierta**. Sin cuenta, cambiar la maestra desde un proyecto **se la
  ponía al proyecto** y decía «Contraseña maestra cambiada»; la clave de recuperación que se
  enseñaba para apuntarla **era la del proyecto**; y «Borrar la bóveda», mirando la de un cliente,
  **borraba la personal**. Ahora lo impide Go (`laPersonalPara`), y la ventana lo dice antes.

**Verificación.** `TestConUnProyectoAbiertoNoSeTocaLaLlaveDeLaPersonal` compara los dos ficheros byte
a byte y falló en los tres casos antes del arreglo. «la contraseña maestra se cambia en Ajustes, y no
con un proyecto abierto», mutada dos veces, roja las dos. **No comprobado**: qué contestaba el
servidor al cambiar la maestra desde un proyecto **con cuenta**. Por el código, la prueba de posesión
salía de la clave del proyecto, así que lo esperable es un rechazo; no se ha ejecutado.
