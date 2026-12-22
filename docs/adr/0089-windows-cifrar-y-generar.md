# ADR 0089 · Windows, Tanda C: cifrar o descifrar, y generar

**Fecha:** 2026-12-21 · **Estado:** aceptada; escrita en la rama `windows-c`, sin publicar

## Contexto

Tercera tanda del rediseño de la ventana de Windows ([ADR 0086](0086-el-metodo-en-windows.md)): las dos
pantallas por donde entra quien no usa la bóveda. El marcado ya era el que se eligió en macOS
([ADR 0081](0081-cifrar-o-descifrar.md)) —una sección con su conmutador, el error junto a
la clave— y en Windows salía **sin vestir**: la tarjeta llevaba los campos y dejaba fuera el aviso, el
botón y lo que sale; «Texto | Ficheros» se pintaba igual que «Cifrar | Descifrar», dos barras de pestañas
una debajo de otra; y el medidor daba por fuera el deslizador y los avisos.

La galería de la ronda 3 le puso delante ocho piezas —dos de ellas, el carril y los botones de opción,
contestaban a lo mismo— y **la pantalla entera** con las siete recomendadas.

## Decisión

Lo que eligió el 2026-12-21, mirando la galería:

| Pregunta | Eligió |
|---|---|
| ¿La tarjeta contiene la pantalla? | **Sí**, con «Cifrar \| Descifrar» fuera, como pestañas de la página |
| ¿Las opciones de dentro: carril, botones de opción, o como están? | **En un carril** |
| ¿Las medidas de WinUI? | **Sí** |
| ¿Los avisos en su barra? | **Sí** |
| ¿Los ficheros con su dibujo y su aspa? | **Sí** |
| ¿«Copiar» dentro del resultado? | **Sí**, como dibujo |
| ¿La clave a 320? | **Sí** |

**Uno: la tarjeta es la pantalla.** La frase, los campos, el aviso, el botón y lo que sale van dentro, y
el botón de la acción es **el pie de la tarjeta, a la derecha y sobre su filete**. Se hace sin mover un
nodo, pasando el aspecto de tarjeta del grupo a quien lo contiene, igual que en macOS. Lo que es de
Windows: **el conmutador se queda fuera y arriba**, porque una `SelectorBar` cambia la página y no es un
control del formulario. La tarjeta es cada mitad; en «Generar», que no tiene conmutador, es el panel.

**Dos: lo que se elige dentro de un formulario va en un carril.** «Texto | Ficheros» y «Qué caracteres»
son un `Segmented` del Community Toolkit —el de los Ajustes de PowerToys—: carril gris con su borde, un
píxel entre opciones, la elegida en el color de un control y **las dos en peso normal**. Medidas de su
fuente, cosechadas a `internal/tema/testdata/winui/ajustes.tsv` de la misma revisión fijada.

**Tres: las medidas de WinUI que faltaban.** El deslizador mide 32 con el pulgar de 18
(`SliderHorizontalHeight`, `SliderHorizontalThumbWidth`), y el aire que se le daba con un margen puesto
a mano es ahora el del propio control. **Y los rótulos de los campos van en peso normal en todos los
formularios de Windows** —también el editor de la bóveda y las tarjetas de Ajustes—: en la plantilla del
`TextBox` el encabezado lleva `FontWeight="Normal"`, y la negrita es de los títulos.

**Cuatro: un aviso es un `InfoBar`.** Barra de 48 de alto mínimo, con su fondo, su borde y su radio, el
icono en el color del estado y **el mensaje en la tinta del tema**. Los tres fondos son los de WinUI
(`SystemFillColor…Background`) y **vienen de Go**: `FondoAviso`, `FondoExito` y `FondoError` en
`internal/tema`, con seis parejas medidas por tema. **El error pegado a un campo sigue siendo texto**:
eso es validación. Sólo en estas dos pantallas; los avisos de Ajustes se deciden en su tanda.

**Cinco: los ficheros.** La zona de soltar lleva el icono de «lo que llega» de Fluent en vez del carácter
de flecha, que cada letra dibuja a su manera, y cada fichero es una fila de 40 con **un aspa** en vez de
la palabra «Quitar» subrayada. El aspa se llama «Quitar *nombre del fichero*».

**Seis: «Copiar» va dentro del resultado**, arriba a la derecha, con el mismo botón de dibujo que los
datos de la ficha de la bóveda. Lo que sale se pinta como un campo de sólo lectura. Queda **un solo
botón de oro** a la vista, el de la acción.

**Siete: la clave y su medidor miden 320**, el ancho de un campo en los Ajustes de Windows 11. El campo
grande y el deslizador se quedan enteros.

### Lo que no estaba en la galería y salió al escribirlo

**El botón de copiar contesta él.** Con el portapapeles funcionando, cifrar ya dice «Copiado al
portapapeles · ya lo puedes pegar…» —se copia solo—, y pulsar «Copiar» añadía debajo otro «Copiado al
portapapeles». Como líneas de texto eran dos verdes seguidas; como barras eran dos de 48, la segunda
apareciendo y yéndose a los dos segundos y medio con un salto de lo que hay debajo. **La galería no lo
enseñaba**: sus capturas salen de un navegador sin permiso de portapapeles, donde no sale ninguna de las
dos. Lo destapó la prueba, que sí lo concede.

Ahora el botón de dentro enseña **un momento la marca de «hecho», en verde**, y se llama «Copiado»
mientras dura; en Windows la segunda frase se esconde. En los otros tres sistemas no cambia nada: allí
no hay botón de dentro y la frase sigue siendo quien contesta. **No lo eligió él**: se le enseña con la
tanda y es una regla de CSS y media línea de marcado si prefiere las dos barras.

### El marcado nuevo, y cómo no toca a los otros tres

Tres piezas entran en el marcado de los cuatro sistemas (ADR 0064) y **la hoja base las esconde**: el
dibujo de la zona de soltar (`.soltar > .dibujo`), el aspa (`.quitar-aspa`) y el botón de copiar de
dentro (`.copiar-dentro`). Cada una dobla a otra que hace lo mismo —el carácter, el verbo, el botón de
abajo—, así que **quien enseñe una esconde a su pareja**. Es el patrón de los dos botones de plegar la
barra lateral. El botón de copiar va **detrás del resultado y sin envoltorio**, colocado por CSS, para
no mover el marcado que macOS, GNOME y KDE ya tienen vestido.

## Alternativas descartadas

- **Los botones de opción** (`RadioButtons`) para lo que se elige dentro. Encajan en «Qué caracteres»,
  pero «Texto | Ficheros» no elige un valor: cambia lo que hay debajo. Estaban en la galería.
- **Dejar las opciones de dentro como pestañas.** Es lo que había: dos barras iguales, una debajo de
  otra, sin saber cuál manda.
- **El conmutador dentro de la tarjeta**, como en macOS. Allí es un control segmentado del formulario;
  en Windows es la `SelectorBar` de la página.
- **Los fondos de los avisos escritos en la hoja**, como en la maqueta. El color se genera en Go y se
  mide: en la hoja habrían sido seis literales sin pareja.
- **Derivar esos fondos tiñendo la tarjeta también en Windows.** Se probó en la maqueta con el 13 % del
  ámbar y salía un beige apagado; los de WinUI son los que hacen que se lea como un `InfoBar`. En los
  demás temas sí se derivan, porque un campo de color a cero sería un negro publicado como variable.
- **Un solo botón con el verbo y el dibujo dentro**, eligiendo con CSS cuál se ve. Obligaba a deshacer en
  Windows todo lo que viste a un botón de texto; dos botones y una regla que esconde uno es menos.
- **Envolver el resultado y su botón** en un contenedor nuevo. Cambia el marcado de los otros tres por
  algo que sólo usa uno.
- **El carril en todos los segmentados que viven en un grupo.** Hay otros dos —ver Consecuencias—, y
  no se han mirado.
- **Quitar del marcado la frase «Copiado al portapapeles»**. En los otros tres sistemas es lo único que
  contesta al clic.

## Consecuencias

- **Tres tokens nuevos**, `--fondo-aviso`, `--fondo-exito` y `--fondo-error`, en los cinco juegos y en
  el fichero de la extensión, que recibe la base. Hoy sólo los pinta Windows.
- **`tema.Mezclar`** es nueva: la cuenta de un color translúcido, hecha en Go para que el resultado se
  pueda medir.
- **El medidor distingue dos controles con el mismo marcado**: «pestaña» es el segmentado que no está en
  un grupo, y «opción del carril» el que sí. Y la «tarjeta» de una herramienta es su mitad o su panel.
- ~~**Quedan dos segmentados dentro de un grupo vestidos de pestaña**: la clase de una entrada nueva, en
  el editor de la bóveda, y «Juntarlas | Solo la de la cuenta» al entrar en una cuenta.~~ **Hechos el
  mismo día** (2026-12-21): se le señalaron como pendientes y contestó «Haz lo que está sin tocar». La
  regla del carril cuelga ahora de `.grupo .segmentado` a secas —ya no de las dos herramientas—, y con
  ella vino **un quinto que no estaba en la lista**: el programa de «Conectar un programa», en Ajustes →
  Agentes, que vive también en un grupo. No lo eligió él: hay que enseñárselo.
- ~~**Los avisos de Ajustes siguen siendo texto ámbar** hasta la Tanda D.~~ **Hechos el mismo día**, con
  el mismo encargo: en Ajustes todo aviso, éxito o error es una barra, **menos el que va dentro de una
  tarjeta de ajuste** —el de Touch ID, que es la descripción de esa tarjeta dicha en ámbar; una barra
  ahí sería una caja dentro de otra— y lo de dentro de una tarjeta `.peligro`, que ya es ella la barra.
  **No es una regla global**: la ficha de la bóveda contesta «Copiado» bajo cada dato con un `p.exito`
  de dos segundos. Proyectos, compartir y la cuenta se deciden en su tanda.
- ~~**Quedan dos aspectos de aviso en Windows, y el segundo es la tarjeta `.peligro`**.~~ **Decidido
  el 2026-12-22, en una galería que pidió él** (ronda 4 del arnés): la tarjeta que pide algo —aprobar a
  un agente, un navegador que pide permiso, el permiso que no caduca, los iconos— es **una `InfoBar`
  entera**: fondo de aviso, **un solo icono** arriba a la izquierda, el título en seminegra, el mensaje
  en la tinta y el botón debajo. La eligió frente a la tarjeta blanca con la barra dentro —una caja
  dentro de otra— y frente a cambiar sólo el color de la frase. Con ella, Windows tiene un solo aspecto
  de aviso.
- **La banda donde salen esas tarjetas (`.espera`) deja de ser una banda en Windows**: sin fondo ni
  raya, y en la columna de la página. Una barra teñida dentro de una franja gris serían dos
  contenedores para una cosa.
- **«Hoy» tenía un defecto que nadie había visto, y lo enseñó retratarlo para la galería**: en la banda,
  la tarjeta de Windows no tenía relleno vertical —el título tocaba el borde de arriba y los botones el
  de abajo— y empezaba 12 más a la izquierda que lo de debajo. La hoja de Windows sólo redeclaraba el
  relleno de un lado y el resto lo ponía a cero una regla de la base. No tenía ninguna captura: el
  recorrido de capturas no pide nada en nombre de un agente.
- **Una pareja de color más**, el cuerpo sobre el fondo de aviso, para la nota de dentro de la tarjeta.
  Y el botón de oro sobre el crema se separa del fondo algo menos que sobre blanco (1,53 contra 1,68):
  lo que lo distingue es su borde, igual que antes.
- **El panel de Ajustes se llama `.panel.ajustes`**: clase nueva en el marcado de los cuatro sistemas,
  que hoy sólo lee la hoja de Windows. Hacía falta un ancla y no había ninguna.
- **Los rótulos van en peso normal también fuera de un `.panel`**: los asistentes de la cuenta no viven
  en uno y el suyo se quedaba en negrita al lado del carril. El título de una tarjeta `.peligro` no:
  es el título de un `InfoBar`.
- **Un aviso que cuelga de un `div` a secas lleva su aire escrito**: como línea de texto iba pegado a
  la de encima, y como caja se montaba sobre ella y sobre el botón de debajo. Lo cazó la prueba.
- **El dibujo de la zona de soltar es el icono `descargar`** de cada juego: el día que GNOME o KDE lo
  quieran, es enseñarlo en su hoja.
- **`variantes.spec.ts` acepta `GALERIA_ESCENAS`**, para retratar el «hoy» de pantallas de otra tanda.
  Es como se miró qué le hacía el peso normal de los rótulos al editor y a Ajustes.
- **El recorrido de la ronda 3 ya no se puede repetir tal cual**: afirma que cada candidata cambia algo
  respecto a «hoy», y «hoy» ya las lleva escritas. Pasa igual con las rondas 1 y 2.

## Verificación

**Comprobado:**

- **`windows.spec.ts`**, siete pruebas nuevas: la tarjeta con todo dentro y las pestañas fuera, el carril
  frente a las pestañas, el deslizador y el peso de los rótulos, las barras de aviso con el error de un
  campo como texto, la clave a 320, los ficheros y copiar. Cada una nombra la relación que vigila —una
  caja dentro de otra, ésta más ancha que aquélla— y compara los colores con su token.
- **Las de ficheros y copiar recorren los cinco aspectos** —la base, macOS, GNOME, KDE y Windows— y
  exigen que de cada pareja se vea **una y sólo una**. Y que, donde el botón no contesta él, siga
  contestando la frase.
- **Ocho mutaciones, rojas las ocho y cada una en su prueba**: el botón de la acción a la izquierda, el
  carril sin fondo, el deslizador a 30, el mensaje del aviso en ámbar, la clave a 400, el dibujo sin
  esconder en la base, los dos «Copiar» a la vez y la segunda barra verde.
- **Una prueba cayó por algo que era verdad**: el deslizador conservaba 2 px de margen —los de fábrica
  del navegador— al quitar el que estaba puesto a mano, y la maqueta que se eligió lo ponía a cero.
- **Las parejas de color**, en los diez temas: la tinta sobre cada fondo de estado, el color de cada
  estado sobre su fondo —con el suelo del texto, 4,5— y la marca de «hecho» sobre el campo. La peor es
  el icono de error del tema base en oscuro, 4,60.
- **La tabla del Community Toolkit, cosechada otra vez** de la revisión fijada con los dos XAML del
  `Segmented`: lo que ya estaba —`SettingsCard` y `SettingsExpander`— sale **byte a byte igual**.
- **`make medir-windows`**: el deslizador, el aviso de «Cifrar», la tarjeta, el carril y sus opciones,
  dentro de las tablas. Lo que sigue fuera es de otras tandas o está decidido así.
- **A ojo**, sobre capturas de lo escrito y no de la maqueta: las seis pantallas de la tanda en los dos
  temas; el resultado con el portapapeles funcionando y con un texto de novecientos caracteres; y el
  editor de la bóveda, el formulario, la ficha y dos pestañas de Ajustes con los rótulos en peso normal.

- **Lo del segundo encargo** («Haz lo que está sin tocar»), en `windows.spec.ts`: dos pruebas nuevas.
  Una mide el carril en «Qué es» —**también a la ventana mínima de 760**, porque son seis opciones con
  rótulo y un `Segmented` no se parte— y en «Juntarlas», con el peso de su rótulo. La otra, las barras
  de Ajustes: la suelta de Agentes, las dos anidadas de «Tu servidor», la de dentro de «Conectar un
  programa» con su carril, un éxito y un error de usar y tirar, y **el de Touch ID como texto**. Mide
  también que la barra **no se monte sobre lo de al lado**, y por ahí cayó dos veces por algo verdadero.
- **A ojo**, lo de ese encargo: la entrada nueva, la pantalla de las dos bóvedas, las cinco pestañas de
  Ajustes en los dos temas, «Tu servidor» con la huella sin comparar y «Conectar un programa» abierto.
- **Siete mutaciones más sobre esas dos pruebas, rojas las siete y cada una en su aserción**
  (2026-12-22): el carril otra vez sólo en las dos herramientas —caen «Qué es» y «Conectar un
  programa»—, el peso del rótulo otra vez sólo dentro de un panel, las opciones tan anchas que el
  carril se sale, el panel de Ajustes sin su nombre, la barra también dentro de una tarjeta de ajuste,
  los avisos anidados sin su aire y el mensaje de la barra en el color del estado.
- **`make medir-windows` otra vez**: de 14 medidas fuera a **10**. El carril del editor entra; los
  avisos sueltos de Ajustes, también. Al medidor se le enseñó que «aviso» no es la descripción en
  ámbar de una tarjeta de ajuste. **Lo que sigue fuera como aviso es uno y es verdad**: el mensaje de
  la tarjeta `.peligro` —la de los iconos, la de aprobar a un agente—, que no se ha tocado.

- **La tarjeta que pide algo**: una prueba en `windows.spec.ts` con las tres clases de tarjeta a la vez
  —la del navegador, la del agente y la de la válvula, que lleva nota y no aviso— a 980 y a 760, y la
  de los iconos en Ajustes. Mide el fondo, que no quede filete, **un solo icono**, el relleno contra
  los cantos, que caiga **donde empieza la columna de debajo**, que dos tarjetas no se toquen y que la
  banda no lleve fondo. **Ocho mutaciones; siete rojas y una que corrigió a quien la escribió**: se
  había dado por hecho que hacía falta nombrar la banda en el selector para ganarle a la regla de la
  base, y quitarlo no ponía nada rojo —la regla ya pesaba más—. El relleno faltaba porque no estaba
  declarado, no por pesos; el prefijo se quitó y se mutó la línea que de verdad lo da.
- **`make medir-windows`, tercera pasada**: **8 medidas fuera de 53**, y todos los avisos dentro. Al
  medidor se le dijo que en esa tarjeta la barra es la tarjeta y no la frase.
- **A ojo, sobre lo escrito y no sobre la maqueta**: las tres pantallas en los dos temas. De ahí salió
  que el título de la tarjeta de los iconos iba más suelto que en las de la banda —otra regla de
  rótulos le devolvía su margen dentro de un panel—; igualado, en la prueba y mutado.
- **Las tres puertas, el 2026-12-22**: `make comprobar` en verde, la de la extensión en verde, y
  `make e2e` con **525 pruebas en verde, 31 saltadas y ninguna caída**.
- **Y otra vez las tres, después de escribir la tarjeta que pide algo**: en verde, con `make e2e` en
  **527 pruebas y ninguna caída**.
- **Y aun así «Compilar» cayó en la puerta de GitHub, en dos de las pruebas nuevas** (2026-12-22): las
  dos cambian el ancho de la ventana a 760 y medían en la misma vuelta, antes de que React oyera la
  media query y plegara el panel. Lo delató un número: la tarjeta estaba a **192** de su columna, que
  son los 240 del panel abierto menos los 48 del plegado. En esta máquina no pasó en tres pasadas de la
  puerta. `conLaVentanaA` espera a `data-ventana` —que es como ya lo hacía una prueba de la Tanda B,
  doscientas líneas más arriba en el mismo fichero—. **Comprobado forzando la carrera**: con el oyente
  de la media query retrasado 400 ms, sin la espera el carril de «Qué es» cae con el mismo mensaje que
  en GitHub y con ella pasan las dos. **Lo que no se reprodujo** es el fallo exacto de la tarjeta: con
  ese retraso mide todo en el estado viejo y pasa, que es peor —verde midiendo una ventana que no
  existe—; su causa se da por la misma por el 192, no por haberla visto caer aquí.
- **La primera pasada de `make e2e` trajo dos pruebas en rojo, y ninguna era la ventana.** «La flecha
  va centrada» —de la Tanda B— medía el carácter de la zona de soltar, que en Windows ya no se ve:
  mide ahora **la pieza que se ve** y exige que sea una. Y la prueba de los ficheros daba por hecho
  que el diálogo de desarrollo devuelve dos, cuando devuelve lo que haya en su carpeta: **suelta
  pasaba y en la tanda entera se encontraba seis**. Tres mutaciones sobre las dos, rojas las tres —la
  primera de ellas no mutaba nada: el margen que se añadía lo pisaba la línea siguiente de la misma
  regla, y hubo que repetirla—.

**No comprobado:**

- **La aplicación de verdad en un Windows 11 de GitHub**, que es la segunda de las tres veces que lo ve.
- **Su Windows**, que es lo que cierra la tanda.
- **Cómo se lee la marca de «hecho»** en una pantalla de verdad: dura dos segundos y medio y aquí sólo
  se ha visto en una captura.
- **La zona de soltar al arrastrar de verdad** un fichero desde el Explorador: el resaltado no cambia,
  pero el dibujo es nuevo.
- **Los otros tres sistemas a ojo.** Lo que se afirma de ellos es lo que mide la prueba —qué pieza de
  cada pareja se ve— y que su tanda entera de interfaz pasa.
- **Impeccable** no se ha pasado sobre estas pantallas.
