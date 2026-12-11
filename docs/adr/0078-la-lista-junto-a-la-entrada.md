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
- **El buscador y las clases desaparecen mientras hay una entrada abierta**, porque la columna lleva
  sólo la lista. Es lo que enseñaba la maqueta que se eligió, y está **sin decidir** si el buscador
  sube a la columna, como en Contraseñas.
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

**Lo que no.** Nada de esto se ha visto en un Mac: lo que hay aquí es el aspecto simulado con
`?sistema=darwin`. Y **no se ha probado con una bóveda grande**: la columna lleva la lista entera sin
desplazamiento propio, así que con ochenta entradas está por ver si la ficha se queda arriba o se va
con el desplazamiento de la página.
