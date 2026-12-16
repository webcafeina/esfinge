# 0078 · La lista no se va al abrir una entrada

**Fecha:** 2026-12-11 · **Estado:** aceptada · **Tanda B del rediseño de la ventana**
([0076](0076-el-metodo-del-rediseno-de-la-ventana.md))

## Contexto

La bóveda es la pantalla donde se vive —2.909 líneas en `boveda.tsx`— y hasta hoy **abrir una
entrada era irse de la lista**: la ficha sustituía a la lista en el contenido, no quedaba nada de
dónde se estaba, y volver era un botón. Pasar de una entrada a otra eran tres gestos: volver,
buscarla con la vista, abrirla.

Al auditarla para la tanda salieron **cinco preguntas de arquitectura**, y ésta es la que decide a
las demás. Se llevaron tres candidatas a una galería de capturas de la aplicación de verdad, cada
una contestando a una pregunta distinta: lista y ficha a la vez, la ficha editable en el sitio, y
las acciones a la barra. El cliente eligió la primera el 2026-12-11.

## Decisión

**La lista se queda a la izquierda, estrecha, con la entrada abierta marcada**, y la ficha ocupa el
resto. Es lo que hacen Contraseñas, Mail y Contactos de macOS.

Lo que eso arrastra, y conviene no volver a discutir:

- **La columna mide 232 px**, lo mismo que la barra lateral menos su sangría: las tres columnas de
  la ventana miden lo mismo o se nota.
- **La fila se apila** —monograma a la izquierda, nombre encima del usuario— y pierde el glifo del
  tipo. De una línea el nombre se corta en «Bre…» y la fila deja de decir cuál es cuál, que es lo
  único que esa columna tiene que hacer. Se vio en la captura de la maqueta, no leyendo el CSS.
- **La fila abierta va rellena del oro al 18 %**, igual que la fila elegida de la barra lateral: es
  la misma pregunta —«¿dónde estoy?»— en otra columna, y contestarla de dos formas en la misma
  ventana se nota.
- **«← Volver» se esconde, no se quita.** Con la lista al lado no hace falta; en los otros tres
  sistemas sigue siendo la única salida, y a 760 px de ancho en macOS también.
- **A 760 px se vuelve a lo de siempre**: la barra lateral se pliega y quedan 740, así que con la
  columna la ficha se quedaría en 490 con el formulario de catorce campos de un dato personal
  dentro. Era la pega declarada de esta candidata y el cliente la aceptó al elegirla.
- **El marcado es el mismo en los cuatro sistemas y la columna la enciende cada hoja** —hoy sólo la
  de macOS—, así que Windows, GNOME y KDE siguen viéndose exactamente igual que antes hasta que les
  toque su fase. Lo vigila `TestElAspectoNoSeDecideEnElMarcado`.

## La segunda ronda, del 2026-12-11

De la primera salieron dos preguntas y las dos se decidieron sobre capturas de la aplicación ya
cambiada. **Y al implementarlas se destapó un fallo de la primera**, que es lo que más vale la pena
de esta ficha.

### El fallo: la ficha sustituía a la pantalla, no a la lista

Con una entrada abierta desaparecían **la barra entera y todo lo de debajo**: «Nueva», las ocho
pestañas de clase, el orden, «Cerrar la bóveda», traer de otro gestor y exportar. Y como en macOS
«← Volver» va escondido, **no quedaba ninguna salida**: tampoco pulsando la bóveda en la barra
lateral. Una vez abierta una entrada, la bóveda se quedaba ahí.

Tres cosas que deja:

- **No lo vio ninguna de las 316 pruebas, ni la galería.** Una maqueta enseña una pantalla, y lo que
  faltaba era poder salir de ella. Lo cazó **recorrer el camino a mano** —«¿y desde aquí cómo creo la
  segunda entrada para la prueba?»—, que es lo que en esta casa ya ha encontrado tres métodos del
  puente que no llamaba nadie.
- **La guarda que queda no mide aspecto**: pregunta si desde ahí se puede seguir trabajando. Las
  aserciones de geometría no contestan eso.
- **Y la ficha pasa a vivir dentro de la pantalla de la bóveda**, no en lugar de ella. Eso es marcado
  compartido, así que en los otros tres sistemas **lo esconde su hoja** —`.panel:has(> .con-ficha) >
  *:not(.con-ficha)`— y allí se sigue viendo exactamente lo de antes, con su «← Volver».

### Buscar, encima de la columna

Elegido entre eso y llevarlo a la barra de la ventana —que habría aparecido en los cuatro sistemas a
la vez, porque esa barra la dibuja `App.tsx`—. **Mide lo que la columna** (`--columna-lista`), que es
lo que lo hace su cabecera y no un control suelto: elástico medía 490 contra 232 y se leían como dos
cosas sin relación. Lo que **no** cabe ahí son las pestañas de clase ni el orden: piden 342 px,
medido, así que se quedan en la barra de arriba, que sigue a la vista.

### «Borrar», a la vista pero aparte

Al otro extremo de la fila y con el trato destructivo **que las hojas de macOS, GNOME y KDE ya tenían
escrito y no usaba ningún botón** —relleno gris y la palabra en rojo—. El sitio lo decide `order` en
la hoja de macOS y **no el marcado**, para no moverlo en los cuatro. Al estrenar la clase, en GNOME y
KDE ese botón pasa también a verse destructivo, porque lo dicen sus propias hojas; en Windows no
cambia nada.

Se descartó meterlo en un menú «···»: aquí **borrar sí se deshace** —papelera, treinta días
(ADR 0026)—, así que esconderlo protegería de algo que no es tan grave, y un menú es la puerta por la
que luego entran otras tres cosas.

### El ancho de la ventana, y el tope que mandaba sobre ella

Lo autorizó el cliente —«el ancho no está escrito en piedra»— y hacía falta, pero no por donde
parecía. **macOS abre ahora a 1180** y los otros tres siguen en 980 (`app.VentanaDe`). Y sobre todo:
**`.panel` topa en 720 px**, así que con la lista al lado la ficha medía **472 midiera lo que midiera
la ventana** — ensancharla sola no arreglaba nada. Levantado el tope sólo donde hay dos columnas, la
ficha pasa de **444 a 644**, que es casi lo que tenía ocupando la pantalla entera (692).

Los tres números —ventana, columna y relleno— viven en ficheros distintos, así que los compara una
prueba de Go: `TestLaVentanaDeMacOSDaSitioALaFicha`.

### Y dos clases que no vestían a nadie

Al ir a usar `button.peligro` se vio que estaba en tres hojas **sin que ningún botón la llevara**, y
buscando si había más apareció `.zona-soltar`, que tampoco existe: la del marcado es `.soltar`, así
que la zona de soltar ficheros llevaba meses sin el radio de su sistema en macOS, GNOME y KDE. Las
dos venían del inventario contra la hoja de Apolo, donde sí se llaman así. **CSS que no casa con nada
no da error**, y en una captura no se ve lo que falta: lo vigila ahora
`TestLasHojasNoVistenClasesQueNadieEscribe`.

## Alternativas descartadas

**La ficha se edita en el sitio** —sin segunda pantalla, los valores son campos y se guarda al salir
del campo—. Se va una pantalla entera del producto, que es lo que más pesa de esta tanda. **Y es lo
más peligroso que se podía hacer aquí**: en un gestor de contraseñas tocar sin querer el campo
equivocado cambia un secreto, y el historial de contraseñas anteriores (ADR 0026) existe justamente
porque eso pasa. Sin «Guardar» no hay un momento en el que alguien decida. **No queda descartada para
siempre**: con la lista al lado, una ficha editable en el sitio sigue siendo posible, y entonces la
pregunta es sólo cómo se dice «esto se puede cambiar».

**Las acciones a la barra de la ventana**, con «Borrar» en un menú «···». No arreglaba lo que de
verdad cuesta —que ver y cambiar sigan siendo dos pantallas— y metía un menú, que es un sitio donde
esconder cosas. **Lo que sí vale de ella sigue en pie y está sin decidir**: hoy «Borrar» pesa lo
mismo que «Editar», los dos con marco y en la misma fila.

## Consecuencias

- **La fila de acciones se queda en la cabecera de la ficha**, no sube a la barra de la ventana. La
  barra la dibuja `App.tsx`, así que subirla exige un portal o levantar el estado, y eso **las
  movería en los cuatro sistemas a la vez** —no es CSS—. Se deja dicho y se decide con el cliente.
- ~~**El buscador y las clases desaparecen mientras hay una entrada abierta.**~~ **Resuelto el
  2026-12-11**, y resultó ser más grave de lo que decía esta línea: no desaparecían sólo esos dos,
  desaparecía **todo** y no quedaba salida. Ver «La segunda ronda», arriba. Las clases y el orden
  siguen en la barra de arriba, que no se va; el buscador está encima de la columna.
- Las filas de la lista se arman **una vez** y se pintan en dos sitios. Escritas dos veces se
  desalinearían solas, que es la regla que aquí ya ha costado ocho veces.
- `aria-current` entra en la fila abierta: es lo único que dice cuál se mira cuando se ven las dos
  cosas a la vez, y es lo que lee la hoja para pintarla.

## Verificación

**Lo que se comprobó.** La galería salió de la aplicación de verdad, con su Go detrás, en los dos
temas; el cliente eligió sobre ella. Escrito el marcado, se volvieron a sacar las capturas y **se
miraron**: la columna aparece, la fila abierta va en oro, el nombre ya no se corta. Las tres puertas,
en verde.

Y **dos fallos de la maqueta que se cazaron mirando, no corriendo**, con su guarda detrás: la primera
versión montó la lista dentro de un contenedor con `display: none` —las secciones se esconden y no se
desmontan, así que cogió el panel de otra pantalla— y la galería daba eso por bueno porque *algo*
había cambiado. Ahora el recorrido exige que **lo que una candidata pinta mida algo**, leyendo las
clases de su propia hoja; mutado con ese fallo exacto, rojo. El segundo: el recorrido preguntaba «¿ya
existe esta entrada?» **contando**, y `count()` no espera, así que creaba una copia de lo que ya
había y la lista salía con cuatro filas, dos de cada.

**Y la segunda ronda** (2026-12-11). Las cinco guardas nuevas, mutadas una a una y rojas por su
motivo: la ficha devuelta a pantalla completa —««Nueva» desaparece al abrir una entrada»—, el campo
de buscar elástico, el campo sin `onChange`, «Borrar» sin su `order`, y la clase que no viste a
nadie. La de la ventana, dos veces: la columna ensanchada sin subir la ventana, y la ventana devuelta
a 980 —que imprimió **444**, exactamente lo que había medido Playwright por su cuenta—.

El agujero de la salida **lo encontró recorrer el camino a mano**, no una prueba; y el de las clases
huérfanas salió de ir a usar una que llevaba meses muerta. De las 316 pruebas no se cayó ninguna por
ninguno de los dos.

**Lo que no.** Nada de esto se ha visto en un Mac: lo que hay aquí es el aspecto simulado con
`?sistema=darwin`. ~~Y **no se ha probado con una bóveda grande**~~ — se probó el 2026-12-16, y fallaba.

**La relectura del 2026-12-16**, con todas las pruebas en verde y la 2.88.0 ya publicada:

- **Con ochenta entradas, la ficha se abría fuera de la vista.** La lista iba entera en la página.
  Ahora **cada columna se desplaza por su lado** y al abrir una entrada su fila se trae a la vista.
- **Lo armado en una entrada pasaba a la siguiente**: el borrado a medio confirmar y la contraseña
  destapada. Es consecuencia directa de que la ficha ya no se desmonte al cambiar (`deuda.md`).
- **El usuario salía cortado en la columna** con sitio de sobra: heredaba el tope del 45 % de la fila
  ancha. Salía igual en la galería, y no lo vimos ninguno.
- **Plegar el menú escondía la lista**, justo cuando más sitio hay: la regla colgaba de que el menú
  estuviera compacto y no de que la ventana fuera estrecha. Son dos preguntas y hay ahora un
  atributo para cada una (`data-panel` y `data-ventana`).
- **A 760 px, «← Volver» salía detrás de «Borrar»** y con el rótulo cuatro píxeles más alto. Nadie
  había retratado ese ancho.

Dos pruebas nuevas, mutadas cinco veces y las cinco rojas. Una salió verde a la primera
**porque la mutación había caído en otra regla con la misma línea**; repetida en la buena, roja.

## Ampliación · 2026-12-16 · la ronda 9

Elegido por él sobre la galería, antes de publicar:

- **El rótulo, pequeño y en gris** (`k2`): 11 px frente a los 13 del dato, y todo sigue apilado. La
  otra candidata, rótulo a la izquierda y dato a la derecha como en Contraseñas, quedó descartada.
- **«Credencial», de subtítulo**: a 2 px de su nombre y no a los 20 de cualquier bloque.
- **En la estrecha, «Borrar» va al final**, separado de «Editar», y armado se queda en su sitio.
- **«Ver» y «Copiar» son iconos dentro de la línea del dato.** Esto lo pidió al elegir y no estaba en
  la galería. Es marcado, así que va en los cuatro sistemas. El nombre accesible sigue siendo el
  verbo y cuelga del rótulo del dato, que en una tarjeta hay varios «Copiar».

Las tres primeras sólo en la hoja de macOS.

**Verificación.** Una prueba por punto, comparando cada pieza con su vecina, y la de los iconos en
los cuatro sistemas y la base. Diez mutaciones: nueve rojas a la primera; la décima salió verde
porque la prueba no miraba la separación con el botón armado, y se le añadió. **Visto en capturas, no
en un Mac.**

## Ampliación · 2026-12-16 · un tercio y dos tercios

Con la 2.89.0 en su Mac, el cliente pidió **más sitio para la lista**: «algo similar a 1/3-2/3». La
columna deja de medir 232 fijos y es **un tercio**, con 232 de mínimo, y buscar la sigue. La ficha
pierde el tope de 720, que es de las pantallas de una columna: con él, en una ventana grande crecía la
lista, la ficha no, y sobraba un hueco. El formulario de editar conserva el suyo.

«Borrar» armado se queda como está: se le planteó y dio la pantalla por buena sin tocarlo.

**Verificación.** La prueba mide el reparto a 1180 y a 1600, y la de Go comprueba que a la ficha le
quedan los 560 de siempre y que el hueco es el mismo en la rejilla y en la cuenta. Tres mutaciones,
rojas. Visto en capturas a 1180, 1600 y 1920; **no en un Mac**.
