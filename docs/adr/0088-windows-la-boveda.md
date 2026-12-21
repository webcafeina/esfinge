# ADR 0088 · Windows, Tanda B: la bóveda, con la lista junto a la entrada

**Fecha:** 2026-12-21 · **Estado:** aceptada; publicada en la 2.95.0

## Contexto

Segunda tanda del rediseño de la ventana de Windows ([ADR 0086](0086-el-metodo-en-windows.md)). La
auditoría había dejado tres cosas de la bóveda sin decidir: «← Volver» como botón del contenido con una
flecha escrita, el antetítulo «BÓVEDA» en versalitas —que no es de Windows— y la ficha sin vestir. Y
macOS tenía desde su Tanda B la lista junto a la entrada abierta ([ADR 0078](0078-la-lista-junto-a-la-entrada.md)),
con el marcado ya puesto en los cuatro sistemas y apagado en tres.

La galería de la ronda 2 le puso delante seis piezas y **dos candidatas enteras** que las sumaban,
porque tres de las piezas contestaban a lo mismo y sueltas no se veía la pantalla: «Lista y ficha» y
«El camino» —migas en el título, sin lista al lado—.

## Decisión

Lo que eligió el 2026-12-21, mirando la galería:

| Pregunta | Eligió |
|---|---|
| ¿«Lista y ficha» o «El camino»? | **Lista y ficha** |
| ¿«Volver» en la barra de título? | **Sí** |
| ¿El nombre de la entrada más grande? | **Sí** |
| ¿Sin «BÓVEDA» encima del título? | **Sí, sin él** |
| ¿Filas sueltas, sin tarjeta? | **No: se quedan como están** (era la recomendación) |

**Uno: la lista se queda a la izquierda al abrir una entrada.** Es la `ListDetailsView` del Community
Toolkit —Correo, Configuración—. La lista ocupa un tercio con un suelo de 232, la fila se apila en dos
líneas —el nombre y la cuenta— y **la abierta va marcada como la fila elegida del panel**: el mismo
relleno de oro tenue y su indicador de 3×16 en tinta. Buscar, «Nueva» y las pestañas de clase siguen a
la vista, así que se sigue trabajando desde ahí; salir de una entrada es pulsar otra.

**Dos: a partir de 960 de ventana, no de 860.** A 860 el panel se abre y se lleva 240: a la ficha le
quedarían 300, y su fila de acciones pide 395 con cuenta. Entre 860 y 960 el panel está abierto y la
entrada ocupa la pantalla, que es lo que hace esa vista cuando no le caben las dos. **La ventana abre a
980**, así que de serie se ven las dos columnas.

**Tres: el botón de atrás va en la barra de título**, antes del de plegar, de 40 de ancho
(`TitleBarBackButtonWidth`). **Sale sólo cuando hay adónde volver**: con una entrada abierta y sin lista
al lado. El «← Volver» del contenido se esconde en Windows —dos botones para lo mismo es decirlo dos
veces— y sigue siendo la salida en GNOME y en KDE.

**Cuatro: el nombre de la entrada va a 20 y en seminegra** (`SubtitleTextBlockFontSize`), con su clase
—«Credencial»— pegada debajo y en pequeño. Iba a 14, como el rótulo de un campo.

**Cinco: en la bóveda personal el título va sin antetítulo.** El título ya dice «Personal» y la fila
elegida del panel, dónde se está. **Dentro de un proyecto el antetítulo «Proyecto» se queda**: es lo que
impide leer la bóveda de un cliente como la propia (decisión del 2026-10-02), y no se le preguntó.

**Seis: la fila de acciones de la ficha no se parte.** «Borrar» armado dice «Sí, a la papelera», 58 más
ancho, y a 980 caía a una segunda fila: **el botón que hay que confirmar se iba de debajo del puntero**.
Aquí la fila es de una línea y el que cede es el primero, «Llevar a otra bóveda», con puntos
suspensivos. Sólo pasa con cuenta, con «Borrar» armado y por debajo de unos 1040 de ventana.

### Cómo llega el botón de atrás a la barra de título

La barra la pinta `App.tsx` y quien sabe si hay adónde volver es la pantalla. Lo une `frontend/src/atras.ts`:
**cada sección ofrece su salida por su nombre** (`usaOfrecerAtras`) y la barra pregunta por la de la
sección que se ve (`usaAtras`). Por sección y no «la última que se ofreció», porque las secciones se
esconden y no se desmontan: con una entrada abierta en la bóveda y la persona en Ajustes, un botón
global cerraría algo que no se ve.

El botón va **en el marcado de los cuatro sistemas** y lo enseña sólo la hoja de Windows, como el icono
de ventana (ADR 0064).

## Alternativas descartadas

- **«El camino»**: migas en el título («Personal › Brevo») y la entrada a pantalla entera. Con la lista a
  la vista, el camino repite lo que la fila marcada ya dice; sin ella, se pierde la lista. Era la
  recomendación de la semana anterior y dejó de serlo al ver las capturas.
- **Las filas sueltas de un `ListView`**, sin tarjeta. La lista se queda en su tarjeta.
- **Las dos columnas desde 860**, que es donde la ventana pasa a «ancha». Era lo primero que se
  escribió; lo tumbó la prueba del ancho más justo.
- **Dejar que la fila de acciones se parta**, que es lo que hace la base. En una columna de 400 parte
  siempre por el mismo sitio, y es el del botón de confirmar.
- **Un botón de atrás global**, que cerrara «lo último abierto». Ver arriba.
- **El botón de atrás también con la lista al lado.** No hay adónde volver: la lista está delante.

## Consecuencias

- **`BarraDeTitulo` gana marcado**: el botón de atrás, que GNOME, KDE y macOS tienen en el DOM cuando
  hay una entrada abierta y no enseñan.
- **Hay un umbral nuevo, 960, y está en dos media queries** de `sistema-windows.css` que tienen que
  casar: en cada ancho hay lista al lado o botón de atrás, nunca los dos ni ninguno. Una media query no
  lee variables; lo vigila una prueba que recorre los anchos.
- **La ADR 0078 decía que la lista al lado era sólo de macOS**: desde hoy también de Windows, con su
  propio umbral y su propia fila.
- **Los demás «← Volver» siguen en el contenido** en Windows: papelera, llevar, compartir, buzón y el
  «← Dejarlo» del editor. Llevarlos a la barra de título es una línea cada uno con `atras.ts`, y es de
  la Tanda E o de preguntárselo.
- **El antetítulo dentro de un proyecto** queda sin decidir.

## Verificación

**Comprobado:**

- **`windows.spec.ts`**, siete pruebas nuevas en los dos temas: la lista al lado con su fila marcada, la
  fila de acciones con los datos del caso malo, una salida y sólo una en cada ancho, la ventana estrecha
  con su botón de atrás, el botón sólo mientras la ficha es lo que se ve, el nombre de la entrada y el
  título sin antetítulo. Y `macos.spec.ts` comprueba que GNOME y KDE tienen el botón en el marcado y no
  lo enseñan.
- **Doce mutaciones, rojas las doce y cada una en su prueba**: la columna apagada, la fila sin tinte, sin
  indicador, el umbral desalineado, la fila de acciones partida, el botón de atrás sin sección, la ficha
  debajo del editor, el nombre pequeño, el antetítulo puesto, el botón enseñado en todos, «← Volver»
  repetido y la barra de la lista a la vista en estrecha.
- **La prueba del ancho más justo cazó dos fallos que la galería no enseñaba**, porque se retrató a 980,
  sin cuenta y sin armar «Borrar»: a 860 la fila de acciones se partía, y a 980 el botón armado cambiaba
  de fila. Medido con cuatro botones, que es lo que hay con cuenta.
- **Las dos puertas**, enteras: `make comprobar` en verde y `make e2e` con 497 pasadas y ninguna roja.
- **A ojo**, sobre capturas nuevas de la simulación: lista y ficha en claro y en oscuro, la ventana
  estrecha con su botón de atrás, y «Borrar» armado a 980.

- **Dentro de un proyecto**, mirado en una captura a 980 y a 900: la lista al lado, la fila marcada, el
  antetítulo «Proyecto» en su sitio y el botón de atrás en estrecha. De paso se vio que **la cabecera de
  un proyecto no cabe a 980** —el nombre se corta y «Quién tiene acceso…» se parte—; es de antes y va a
  la Tanda E.

- **La aplicación de verdad, compilada de la rama y abierta en un Windows 11 de GitHub** («Compilar»,
  pasada 50773774359, commit `d17d2b9`): recorrida por accesibilidad y retratada en claro y en oscuro.
  Se ven la lista junto a la ficha con la abierta marcada, el nombre a 20 con «Credencial» debajo, el
  título sin antetítulo y la fila de acciones en una línea. Las once comprobaciones de esa pasada, en
  verde, también las de macOS 15 y 26.

**No comprobado:**

- **Su Windows**, ya con la 2.95.0 publicada: es lo que cierra la tanda.
- **El botón de atrás en un Windows de verdad**: el recorrido de GitHub no estrecha la ventana, así que
  esa mitad sólo está vista en la simulación.
- **«Compartir» de verdad en la fila de acciones**: la prueba pone un botón de usar y tirar con su
  rótulo, porque sólo sale con cuenta.
- **Impeccable** no se ha pasado sobre estas pantallas.
