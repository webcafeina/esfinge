# ADR 0075 · El buscador del panel, y lo que cuesta

**Fecha:** 2026-12-09 · **Estado:** aceptada

## Contexto

El panel de la extensión sólo enseña **las cuentas del sitio en el que estás**. Si
no hay ninguna, dice «No hay cuentas de este sitio» y ahí se acaba: no hay forma
de llegar al resto de la bóveda sin abrir la ventana de Esfinge. Y la pantalla de
ese estado **ya dibuja una lupa**, que no busca nada — un icono de búsqueda que no
busca promete algo que no está.

Se llegó aquí por el camino largo. El encargo del cliente (2026-12-04) era auditar
el aspecto del panel y estudiar uno más moderno, y la búsqueda entraba «en el mismo
trabajo». Se montó una galería con cuatro repintados de sistemas del catálogo y,
cuando él dijo con razón que eso no era un rediseño, con **tres anatomías** que sí
cambian el marcado: el panel como paleta de comandos, una cuenta en vez de una
lista, y el sitio como ficha. Mirándolas eligió **dejar el aspecto como está y
quedarse sólo con el buscador**, que es una decisión que la medición respalda:
ninguna anatomía compraba sitio de verdad —el panel de hoy ya corta los mismos dos
textos y mide lo mismo que la mejor— y la única ganancia clara era meter el
buscador sin crecer.

Lo que hace que esto necesite ficha no es el campo de texto. Es que **buscar en
toda la bóveda choca con la regla que gobierna el canal**, escrita en la cabecera
de `internal/navegador/protocolo.go`:

> los secretos salen de uno en uno, solo cuando se piden, y siempre con un origen
> que diga para qué sitio se piden

y rematada en `QueRellenar`: «una entrada de otro sitio no sale por aquí». Más
concreto todavía: el freno de sesenta preguntas por minuto existe, con esas
palabras, **para que nadie reconstruya la lista de sitios de la bóveda con un
diccionario de dominios**, que es justo lo que la [ADR 0024](0024-iconos-de-sitio.md)
decidió cifrar en el disco. Un buscador sobre toda la bóveda **entrega eso
directamente**: en vez de adivinar dominios, se pide «a», «b», «c».

## Decisión

**Hay buscador, busca en toda la bóveda, y lo que encuentre de otro sitio se puede
copiar pero no rellenar.** Las dos cosas las eligió el cliente con el coste
delante.

**Un verbo nuevo, `QueBuscar`, y sólo para el panel.** El trabajador ya sabe
distinguir quién habla —`sender.url` empezando por `chrome-extension://<lo
nuestro>/`, no el nombre del puerto, que lo elige quien lo abre—, así que la valla
es la que ya existe desde la revisión del 2026-09-23. A una página se le contesta
que no.

**Y no se toca ni una comprobación de origen en Go**, que era la parte peligrosa.
Para copiar la contraseña de un resultado de otro sitio, **el panel manda como
origen el sitio de la propia entrada**, que el buscador le ha dicho: entonces la
comprobación de siempre pasa por construcción y `copiar-secreto` se queda
exactamente como está. Una página no puede hacer lo mismo porque **el trabajador le
pisa el `origen`** con `sender.tab.url` — también una valla que ya estaba escrita y
probada. Así el único hueco nuevo del canal es `buscar`, y no dos.

**Copiar sí, rellenar no.** Copiar lo hace Esfinge y el secreto no cruza el canal,
y lo copiado se borra solo pasado el plazo de Ajustes. Escribir en el formulario de
la página donde estás la contraseña de **otro** sitio es lo que no se hace: es el
único camino por el que una página que imite a otra acabaría con una credencial de
un tercero dentro, y el emparejamiento origen-cuenta dejaría de ser una frontera
para ser una sugerencia.

**Lo que acota el daño de `buscar`**, y va junto porque por separado no vale:
freno propio y más estrecho que el de preguntar, largo mínimo de consulta, tope de
resultados, y **sin secretos**: devuelve lo mismo que `cuentas` —título, usuario,
sitio e identificador— pasado por `SinSecretos`.

## Alternativas descartadas

**Buscar sólo entre las cuentas del sitio.** Es un filtro en el cliente, no toca el
protocolo, no gasta nada del freno y se escribe en una tarde. Se descartó porque
**no arregla lo que se vino a arreglar**: con una o dos cuentas no sirve de nada, y
en el estado vacío no hay nada que filtrar, así que el callejón sin salida y la
lupa que no busca se quedan igual.

**Rellenar también lo de otro sitio, con un aviso**, como hace Dashlane. Se
descartó por lo dicho arriba, y porque un aviso lo lee quien ya ha decidido pulsar.

**Enseñar el resultado sin ninguna acción**, mandando a la ventana. Es lo más
conservador y no toca nada, y contesta «sí, la tienes» mandándote a otro programa:
la mitad de lo que se le pide a un buscador.

**Rediseñar el panel.** Tres anatomías construidas y capturadas, y el cliente
eligió ninguna. Se quedan en `navegador/herramientas/variantes/` con la galería que
las compara, porque el trabajo de medirlas vale para la próxima vez que se hable de
esto.

## Consecuencias

**La lista de sitios de la bóveda deja de estar protegida por el desconocimiento.**
Quien tenga el testigo de emparejamiento y pueda hablar por el canal puede
enumerarla a trozos, despacio. Antes podía igual con un diccionario de dominios y
el freno de sesenta; ahora es más barato. Lo que queda es el freno propio, el largo
mínimo y el tope — y **la valla de que el verbo sea sólo del panel, que vive en
TypeScript y Go no puede comprobar**. Eso hay que decirlo en voz alta: es la
primera vez que un verbo del canal se protege desde el otro lado. Va en
`docs/seguridad.md` con estas palabras.

**El estado vacío deja de ser un callejón** y la lupa que ya estaba dibujada pasa a
hacer lo que parece que hace.

**El aspecto del panel no cambia**, así que no hay imágenes de tienda que rehacer
ni bloques de la ficha de Chrome que repegar. Si el marcador del buscador obliga a
tocar el aviso de datos, sube `VERSION_DEL_AVISO` y con él la política y lo
declarado en las dos tiendas (ADR 0033) — **no lo obliga**, porque no cambia qué
datos toca la extensión.

**Y hay un texto nuevo que traducir** cuando llegue el inglés (ADR 0069): el
marcador del campo, y los rótulos de los resultados de otro sitio.

## Verificación

**Lo que se comprobó al decidir**, y es lo que de verdad sostiene la ficha: se
midieron en un navegador de verdad las opciones de la galería, sobre el panel
compilado y en los dos temas. La tabla, que es lo que hay que conservar aunque el
arnés se quede sin correr:

| Opción | Qué es | Textos cortados | Alto | ¿Rompe una prueba? | Parejas nuevas |
|---|---|---|---|---|---|
| **Hoy** | — | **2** | **459 px** sin buscador | — | — |
| C · Tarjeta de sitio | Anatomía | 2 | 557 px | No | 0 |
| `warp` | Repintado | 2 | 459 px | Sí | 0 |
| `binance` | Repintado | 2 | 494 px | Sí | 0 |
| `raycast` | Repintado | 2 | 496 px | Sí | 0 |
| `vercel` | Repintado | **5** | **600 px** | No | 0 |

Y lo que dice: **ninguna compraba sitio**. El panel de hoy corta los mismos dos
textos que la mejor alternativa y es el más bajo de todos; el repintado que más
prometía sobre el papel —`vercel`, el único par claro/oscuro del catálogo con tres
tamaños de control— es **estrictamente peor**, con cinco textos cortados y 141 px
más. Ninguna estrenaba parejas de color, así que por ahí tampoco había nada que
decidir. La galería y las hojas de cada variante se quedan en
`navegador/herramientas/`, **y no las corre nada**: lo que vale de ellas es esta
tabla. Dos de esas mediciones nacieron
malas y se corrigieron: una contaba los textos cortados por nombre de clase y
favorecía justo a la variante que los renombraba, y otra daba por hecho que
`display:flex` implicaba fila cuando `panel.css` ya tenía esa caja en `column`.

**Lo que no se ha comprobado todavía**, porque esta ficha se escribe antes de
implementar: que el verbo sea de verdad inalcanzable desde una página —hace falta
una prueba con la extensión cargada, que es donde `sender.url` existe—, que el
freno nuevo no se coma el del refresco del icono, y que el buscador no cuente como
actividad de la persona, que es la regla de la casa para todo lo que se repite solo.
