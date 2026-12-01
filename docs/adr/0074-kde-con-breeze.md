# ADR 0074 · KDE Plasma con Breeze

**Fecha:** 2026-11-30 · **Estado:** aceptada

## Contexto

Es la última fase de nativizar la interfaz. Hasta hoy **Plasma veía el aspecto de
GNOME**: la hoja de Linux era una sola, con libadwaita dentro, así que en KDE
salían la cabecera centrada de GNOME, sus radios de 12, su letra de 11 pt y sus
botones planos. La [ADR 0020](0020-cada-sistema-su-forma.md) lo dejó dicho —«en
KDE se verá correcta aunque no de la casa»— y esto es lo que lo cierra.

La diferencia con las tres fases anteriores es que **KDE no es un sistema, es un
escritorio sobre Linux**: `data-escritorio="kde"` sobre `data-sistema="linux"`.
Eso decide casi todo lo demás.

## Decisión

**Una hoja propia, `sistema-kde.css`, que refina a la de GNOME y se importa
después.** Lo que no redeclare se queda con libadwaita, que es la reserva de
Linux —y la que ven Xfce, Cinnamon y COSMIC—.

**Las medidas y la anatomía son las de Breeze**, por la hoja de KDE de Apolo, que
es la misma especificación ya traducida y ya revisada por el cliente: Noto Sans
de 10 pt, radio 5, botones de 32 **con borde y una sombra de 1 abajo**, campos de
30, casilla de 16, interruptor con pista de 12 y pomo de 18 que sobresale,
deslizador con pista de 6, cabecera de 46 con el título **al principio**, barra
lateral **en blanco** con filas de 30 y la elegida **rellena del acento**, y los
ajustes como un `Kirigami.FormLayout` —la etiqueta a la derecha con sus dos
puntos, el control en la segunda columna—.

**Dos paletas nuevas**, `KdeClaro` y `KdeOscuro`, con los neutros de
`BreezeLight`/`BreezeDark`. El acento de Breeze es el azul `#3daee9` y **aquí es
el oro**, como en los otros tres (ADR 0021).

**Y el marco lo dibuja Esfinge, como en GNOME** ([ADR 0073](0073-el-marco-de-gnome.md)).
`app.MarcoDe` pasa a recibir **sistema y escritorio**, con claves compuestas,
porque en Linux el marco lo decide el escritorio y no el sistema.

> **Esto se decidió al revés y se corrigió el mismo día.** La primera versión de
> esta ficha decía que en KDE la dibujara KWin, con un argumento que parecía
> bueno: en Plasma lo normal es ver la barra del sistema **y** la de herramientas
> debajo, y eso es lo que hace cualquier aplicación de Kirigami. **La captura del
> cliente en Kubuntu lo desmintió**: con KWin dibujando la suya, Esfinge enseñaba
> **dos barras apiladas** —la de KWin con «Esfinge» centrado y la nuestra con
> «Cifrar»—, que es exactamente lo que la 0073 vino a arreglar en GNOME. Y Apolo,
> al lado y en la misma máquina, dibuja una sola.
>
> Lo que falló no fue el dato sino el método: **razoné sobre un escritorio que
> aquí no se puede ejecutar en vez de mirarlo**, y encima tenía la respuesta
> delante — la hoja de Apolo dice «con la barra propia en Wayland», y lo leí como
> una opción suya en vez de como lo que hace.

**Veintiún iconos de Breeze**, cuatro menos que en GNOME: los botones de ventana
no hacen falta porque ese glifo lo pone KWin.

## Alternativas descartadas

**Dejar KDE con la hoja de GNOME.** Es lo que había. Se descarta porque las dos
gramáticas son incompatibles en lo que más se reconoce: una lista en tarjeta
contra un formulario de dos columnas, una cabecera centrada contra un título al
principio, botones planos contra botones con borde.

**~~Marco propio también en KDE, por coherencia con GNOME.~~** Era la alternativa
descartada, y era la correcta: ver arriba.

**Empujar el encabezado de grupo a la columna del control**, como hace Apolo. Allí
es un título pelado; aquí lleva su icono y su descripción al lado, así que
moverlo dejaría el icono en mitad de la página.

**`status/16/dialog-password` para las credenciales**, que es el nombre obvio. Es
**un icono a color** —un rectángulo gris con un candado blanco—, y Esfinge los
tiñe con una sola tinta: salía un cuadrado negro macizo. Se vio en una captura.

## Consecuencias

**Lo que cuesta.** Hay una hoja más que mantener, y sobre todo **una regla nueva
que no existía en las otras tres fases**: una pieza que GNOME declara por su
nombre pesa más que una regla general de aquí, así que cada pieza que cambie en
Plasma hay que **redeclararla entera**. Está escrito en la cabecera de la hoja.

**Y lo que no se puede comprobar aquí**: que Plasma dibuje su barra donde se
espera, cómo queda el conjunto con el tema Breeze de verdad detrás, y si los
glifos tienen el peso que tienen en KDE. Aquí no hay entorno gráfico: lo único
que se puede ver es lo que pasa dentro del webview.

**Dos elecciones de icono se dejan abiertas a propósito**, porque Breeze no tiene
el glifo exacto y se comprobó nombre a nombre: **la tarjeta** —no hay ninguna
tarjeta de crédito ni inteligente en ningún tamaño, así que se usa la de memoria,
que al menos tiene forma de tarjeta— y **la apariencia** —no hay
`preferences-desktop-theme` en ningún tamaño, así que se usa la brocha—. Las dos
están marcadas en `breeze.py` y se deciden mirando la rejilla.

## Verificación

- **Las 70 parejas de color de las dos paletas**, medidas. Salió una por debajo
  del suelo —el cuadro de arena contra el lienzo de Breeze, 1,09:1 contra el 1,1
  que pide—, y **no se bajó el umbral**: los ocho tintes pasan ahora por
  `tintesContra`, que los deriva contra el lienzo de su propia paleta. Es una
  no-operación en los otros ocho temas, comprobado en el fichero generado.
- **26 pruebas de interfaz que miden** (`kde.spec.ts`), en los dos temas: la
  escala en puntos, los radios, el alto de los controles, la fila elegida contra
  el token del oro, la cabecera, el interruptor, el FormLayout, el segmentado,
  que **no hay barra de título propia**, que la regla general de botón no pisa a
  los compuestos, que las pestañas no dejan una fila coja y que los iconos son
  los de Breeze con su dibujo intacto.
- **El guardián del marco compara los cuatro aspectos**, no los tres sistemas:
  mutado por sus dos caminos —quitar la entrada de KDE y hacer que los dos lados
  discrepen—, rojo las dos veces.
- **La ventana, vista en Kubuntu por el cliente**, que es lo que destapó que el
  marco estaba decidido al revés. Lo demás sigue sin verse en Plasma.
- **Las capturas, miradas**, que es lo que encontró tres cosas que ninguna
  medición vio: el título centrado, el encabezado de grupo que apuntaba al
  elemento que no era, y el icono a color.
- **La prueba de licencia recorre los dos juegos** desde una sola tabla, y el
  cosechador de Yaru se volvió a ejecutar tras juntar la maquinaria común:
  **byte a byte idéntico**, que es lo que dice que el refactor no movió nada.

### Y la revisión que pidió el cliente: contra el fuente, no contra Apolo

Lo pidió con esas palabras —«asegúrate de que son los elementos nativos de Breeze
en el Plasma más nuevo, y revisa con Apolo, como GNOME»— y **encontró seis cosas
que la primera pasada no**.

**Dos medidas estaban mal, y las dos venían de dar la hoja de Apolo por buena.**
Leído en `kstyle/breezemetrics.h` y **comprobado en `breezestyle.cpp`**, no
deducido del nombre de la constante: la casilla es **20** —`CheckBox_Size` es lo
que el estilo devuelve para `PM_IndicatorWidth`— y el pomo del deslizador es
**20** —`handleRect(0, 0, Slider_ControlThickness, …)`—. Apolo dice 16 y 18.

**Y el interruptor sí era correcto**, que es lo que más se dudaba porque en la
captura parecía la píldora de libadwaita: `SwitchIndicator.qml` del Plasma de hoy
hace exactamente eso —contenedor de `gridUnit`, pista con margen de un sexto (12
de 18) y el pomo circular de 18 sobresaliendo—. **Lo dijo el fuente, no la
captura y no la medición.**

**Comparar pieza a pieza con la hoja de GNOME** —mecánicamente: 103 piezas
vestidas allí contra 58 redeclaradas aquí— sacó cuatro huecos de una vez, y
ninguno lo habría visto una prueba: el hueco entre filas que GNOME quita a
propósito **y que un formulario necesita**, la lista de la bóveda y la de
proyectos pintadas como tarjeta con sombra en vez de como vista, la zona de
soltar con el radio y el trazo de libadwaita, y las filas del menú sin vestir.

**Lo que no se ha comprobado**: nada de esto en una máquina con Plasma. Está
pendiente de Kubuntu sobre su Ubuntu ARM y, después, de Fedora KDE.


## Y el marco propio **no se consigue con `Frameless`**, que es lo que falta (2026-11-30)

La corrección de arriba acertó en **qué** hay que ver —una sola barra— y falló en
**cómo**. Con `Frameless` en KDE, la captura del cliente con la 2.81.1 enseña
**dos ventanas**: la decoración de KWin por fuera y la nuestra por dentro, con el
margen transparente de la sombra **dejando ver el escritorio**. O sea peor que
antes.

**Por qué.** `Frameless` hace que Wails llame a `SetDecorated(false)`. Mutter lo
respeta y por eso en GNOME funciona; **KWin no**: GTK3 no habla el protocolo
`xdg-decoration`, así que KWin decora igualmente la ventana y lo único que se
consigue es quitar la barra de GTK y quedarse con la de KWin encima de la
nuestra.

**Cómo lo hace Apolo**, leído en `src-tauri/src/ventana_linux.rs`, que lo tiene
escrito en su cabecera: **no quita el marco, lo conserva y aplasta su barra**.
La ventana se crea sin decoraciones —en Wayland tao deja de barra de título un
`EventBox` vacío— y **se vuelve a decorar**, así que GTK dibuja su marco
alrededor de esa barra de 0 px. Y una hoja de estilos de GTK, puesta en el
`screen` por un `CssProvider`, hace el resto:

```css
window.csd { background-color: transparent; }
window.csd decoration { border-radius: 5px; box-shadow: …; }
window.csd > .titlebar:not(headerbar) { min-height: 0; padding: 0; border: 0; background: none; box-shadow: none; }
window.maximized decoration, window.fullscreen decoration { border-radius: 0; box-shadow: none; }
```

**Lo que eso arregla de golpe**, y por eso es la salida buena y no un parche:

- **Una sola barra en los dos escritorios**, con el mismo mecanismo. Hoy hay dos
  —`Frameless` en GNOME y nada en KDE— y uno de los dos no funciona.
- **La sombra y las esquinas las dibuja GTK**, que es quien sabe hacerlo y quien
  reserva su propio margen: se va nuestra sombra a mano, se va el margen de 60 px
  del `body` y se va la banda de agarre calculada, porque **vuelve el borde de
  redimensionado de verdad**.
- Y **el menú del botón derecho** de la barra, que con `Frameless` se pierde.

**Lo que cuesta**, y es lo que hay que mirar antes de empezar: el `CssProvider`
es **cgo contra GTK**, como `vidrio_darwin.go` lo es contra Cocoa, así que **no
se compila en este VPS** y se comprueba en la máquina de la publicación. Lo que
**no** hace falta es el puntero a la `GtkWindow`: el proveedor se instala en el
*screen* (`gtk_style_context_add_provider_for_screen`), que es global, y por eso
esto sí está al alcance de Wails aunque no exponga la ventana.

**El orden al retomarlo**: primero dejar que GTK decore y aplastar su barra —con
eso se ve una sola en los dos escritorios—, y sólo después quitar lo que sobra
(nuestra sombra, el margen y la banda). Hacerlo al revés deja la ventana sin
marco y sin nada que lo sustituya, que es el estado de hoy.


## El marco, hecho como Apolo (2026-12-01)

Lo de arriba decía **qué** hacer y la salida; esto es lo que se hizo, y las dos
piezas salen del fuente de GTK y no de razonar.

**Por qué `Frameless` no podía funcionar.** `_gtk_window_request_csd` sale sin
hacer nada si la ventana no va decorada, así que **una ventana sin decorar no
usa decoraciones de cliente**: ni sombra, ni esquinas, ni borde de
redimensionado, y nada que decirle al compositor. Mutter se queda como está y
**KWin le pone la suya**. Eso explica a la vez la captura del cliente y que
Apolo, que va decorada, no tenga el problema.

**Y lo que permite arreglarlo sin rehacer la ventana** es un detalle de
`gtk_window_set_titlebar`: deshace la ventana **sólo** si pasa de no tener barra
a tener una, o al revés —`(!title_box && titlebar) || (title_box && !titlebar)`—.
Cambiar la que ya hay por otra no entra en esa condición, así que con la ventana
**ya abierta** se le puede poner un `EventBox` vacío sin llevarse el webview por
delante. Hace falta que sea después: Wails llama a `OnStartup` **en una
goroutine**, a la vez que muestra la ventana, así que no hay un momento anterior
del que fiarse.

Con eso, `marco_linux.go`: encolar en el bucle de GTK —`g_idle_add`, que es lo
único que admite tocar widgets desde otro hilo—, buscar la ventana entre los
toplevels, cambiarle la barra **sólo si GTK ya la decora** (la clase `csd`), y
darle a la pantalla la hoja de `app.HojaDeGTK`.

**Lo que se va con ello**, y es la mitad del valor: nuestra sombra a mano, el
margen transparente del `body` y la banda de agarre calculada. El borde de
redimensionado vuelve a ser el de GTK, y **el mecanismo pasa a ser uno solo**
para GNOME y para KDE.

**Y sólo en Wayland.** En X11 el marco lo dibuja el gestor de ventanas y GTK no
deja ninguna barra que cambiar: allí pedírselo **sí** desharía la ventana. Lo
decide `entorno.WaylandDeAqui()` antes de crear la ventana, y `marcoDeVerdad`
devuelve el marco del sistema — que es lo que también hace Apolo.

**Y el marco se copia de Apolo, no se vuelve a derivar.** Lo preguntó el cliente
—«¿esta versión llevará el mismo diseño de KDE que Apolo?»— y al mirarlo no era
del todo cierto: la anatomía de dentro sí salía de su hoja, pero la sombra y el
radio del marco los había derivado yo del fuente de Breeze **inventándome la
opacidad**, que es exactamente lo que costó la vuelta de la sombra de GNOME. Los
de Apolo están revisados por él, en su propia máquina, y escritos en el mismo
idioma —CSS de GTK—, así que se transfieren exactos: con su variante de segundo
plano, que no tenía, y su tratamiento del mosaico.

Con ello, **el radio de KDE baja de 10 a 5**. El fuente de la decoración dice
`Frame_FrameRadius * smallSpacing()`, que en Wayland serían 10; Apolo usa 5. Esto
no lo decide leer, lo decide verlo — y el cliente tiene las dos ventanas en la
misma pantalla.

### Verificación

- **`TestElRadioDelMarcoEsElMismoEnLasDosHojas`**, mutado: el marco de GTK **no
  recorta el webview**, así que el radio vive en dos idiomas —la hoja de GTK y la
  de la página— y tienen que ser el mismo número. Es la familia de «una regla en
  dos listas», la novena vez aquí.
- **`TestEsWaylandMiraLasDosVariables`**: `GDK_BACKEND` manda sobre
  `WAYLAND_DISPLAY`, porque lo que decide es qué va a usar GTK.
- Las tres puertas, y las de interfaz de los dos escritorios al día.

**Lo que no se ha comprobado, y es casi todo**: esto es cgo contra GTK y aquí no
hay ni cabeceras ni pantalla. **No se publica**: sale como artefacto de
`compilar.yml` para verlo en su Kubuntu, que es lo que no se hizo las dos veces
anteriores. Y lleva `ESFINGE_SIN_MARCO` para apagarlo sin recompilar.

## Por qué KDE costó tres intentos: lo decide GTK, no Esfinge (2026-12-01)

Las dos barras seguían ahí con la 2.82.0, y la causa **estaba escrita en el fuente
de GTK** (`gtk/gtkwindow.c`, rama 3.24, `gtk_window_should_use_csd`):

```c
if (GDK_IS_WAYLAND_DISPLAY (...))
  return !gdk_wayland_display_prefers_ssd (gdk_display);
```

En Wayland, **GTK le pregunta al compositor si prefiere decorar él**. Mutter no
ofrece `org_kde_kwin_server_decoration` y KWin sí, así que en GNOME GTK dibuja el
marco y **en KDE le pide la barra a KWin a propósito**: al realizar la ventana,
`gtk_window_realize` llama a `announce_ssd` si la ventana no es de decoración de
cliente, y ahí es donde KWin se entera de que le toca.

Eso explica las tres cosas a la vez: que `Frameless` no sirviera —una ventana sin
decorar no usa decoraciones de cliente y no anuncia nada—, que GNOME saliera bien
a la primera, y que **el arreglo del 2026-12-01 por la mañana no hiciera nada en
KDE**: cambiaba la barra de GTK por una vacía, y en KDE **GTK no crea ninguna**.
La guarda que exigía la clase `csd` describía el caso que ya funcionaba.

Lo único que lo cambia es `gtk_window_set_titlebar`, que llama a
`gtk_window_enable_csd` y pone `client_decorated`: con eso GTK anuncia
`announce_csd`, **KWin deja de decorar** y GTK dibuja su sombra, sus esquinas y su
borde de redimensionado. Es lo que consigue Apolo, donde la barra vacía la pone
tao al crear la ventana.

Así que son **dos casos y antes sólo se trataba uno**: en GNOME se le cambia la
barra que ya hay —y eso no deshace la ventana—; en KDE hay que ponerle una, y eso
**sí** la deshace: GTK avisa, la vuelve a realizar y la vuelve a mapear él. Es el
precio de llegar con el webview ya dentro, y no hay momento anterior donde
ponerse — Wails llama a `OnStartup` en una goroutine, a la vez que muestra la
ventana, y el bucle de GTK no arranca hasta después.

**Y el icono genérico era otra cosa**, vista en la misma captura: a Wails no se le
pasaba `ProgramName` ni `Icon`, así que el `app_id` era el nombre del ejecutable
—`esfinge-gui`— y no casaba con ningún `.desktop`. En Wayland eso es lo único por
lo que el escritorio empareja una ventana con su icono. Ahora va `esfinge`, que
casa con `esfinge.desktop` y de paso arregla el `WM_CLASS` de X11, que ese fichero
ya declaraba como `Esfinge`.

**Deja dicho lo que hace.** Nada de esto se puede ejecutar aquí, así que el
programa escribe una línea en `~/.config/esfinge/marco.log` con la pantalla, la
barra que había, si estaba la clase `csd` y si la hoja se leyó. Si vuelve a salir
mal, esa línea lo dice en vez de haber que deducirlo de una captura.

### La regla general, que ya es la quinta vez

**Cuando el sistema no se puede ejecutar aquí, lo que decide es su fuente o una
captura suya.** Y con ella, una nueva: **una guarda escrita mirando el caso que
funciona describe ese caso y no el que falla.** La clase `csd` estaba puesta en
GNOME justamente porque allí GTK iba a decorar; exigirla era pedir que el fallo
no ocurriera.

## Lo que faltaba de KDE, visto en su máquina (2026-12-01, tarde)

Con el marco ya resuelto, el cliente señaló cuatro cosas. Tres se arreglaron
midiendo aquí; la cuarta sigue abierta porque no se puede mirar desde este VPS.

**La cabecera de la barra lateral no era una banda.** En Preferencias del Sistema
de Plasma esa franja va en el color de cabecera, de lado a lado y con su filete
debajo, y la barra blanca empieza por debajo; en libadwaita no, así que
heredándolo de GNOME salía blanca hasta arriba. Se le da el tratamiento de Apolo
(`.cabeza-lateral`) y **el nombre va al principio**, no centrado.

Y con ello, lo que él vio en la galería: **la banda no llegaba a los cantos**. No
era de la banda — la hoja base le pone a `.lateral` 10 px de relleno a los lados y
eso le llegaba también. Una banda de cabecera es de lado a lado por definición y
lo que va sangrado son las filas, así que la sangría pasa a las listas, con el
número dicho una vez (`--sangria-lateral`). Es como está en Apolo.

**El icono de plegar era un glifo de macOS escrito a mano** dentro de `App.tsx`,
igual en los cuatro sistemas. Ahora sale del juego del escritorio: Breeze en KDE
con sus dos estados, Yaru en GNOME con uno —**el cosechador se negó** al de
esconder, que trae un `stop-color` y un `shape-margin` que no sabe tratar, y
negarse es lo correcto: lo mismo hace Apolo—.

**Las pestañas de Ajustes se salían y no se repartían**, y las dos cosas son el
mismo fallo: GNOME declara ese botón con `height: auto` para apilar glifo y
rótulo, y la hoja de KDE le ponía `28px` encima **sin redeclarar el resto**. El
contenido pedía 33 en una caja de 28. Es la trampa escrita en CLAUDE.md —«cada
pieza que GNOME declare por su nombre hay que redeclararla entera»—. Se probó a
ponerlas en fila, que es lo que haría una `TabBar` de Kirigami, y **no caben**:
el glifo al lado pide 21 px por pestaña y por seis son 126, así que la fila se
partía en 5 + 1.

**Y el doble clic no maximizaba**, porque el manejador decía
`esGnome() ? … : undefined`: se escribió cuando sólo GNOME dibujaba su marco y se
quedó con la condición de entonces. No lo cazó ninguna prueba **porque no había
ninguna**, ni siquiera para GNOME.

### La regla que deja, y es de diseño y no de CSS

**La pregunta no era «¿es KDE?».** Al arreglarlo, `TestElAspectoNoSeDecideEnElMarcado`
se puso rojo —la vista no pregunta por el escritorio— y tenía razón de fondo: lo
que hay que preguntarse al colocar ese manejador es **qué hace esa pieza**, no en
qué escritorio estamos. Ahora es `cabeceraEsBarraDeTitulo()`, en `plataforma.ts`,
y vale para los dos escritorios sin nombrar ninguno; el glifo se fue a
`componentes.tsx`, que es donde viven los juegos de iconos. Preguntando por el
escritorio es exactamente como se escribió el fallo que se estaba arreglando.

### Verificación

- Dos pruebas nuevas en `kde.spec.ts`, **mutadas**: el doble clic se mide en los
  dos escritorios y se pone roja sólo en KDE al devolver la condición vieja; las
  pestañas se miden —desborde, filas y ancho sobrante— y se pone roja al devolver
  la altura fija.
- Las tres puertas, y la galería mirada por el cliente antes de publicar.

### Lo que queda abierto

**«Al maximizar no llena la pantalla».** Wails llama a `gtk_window_maximize` y la
hoja de GTK ya le quita a la decoración el radio y la sombra al maximizar, así que
desde aquí no se ve la causa. Pedida una captura con la ventana maximizada: es la
regla de «preguntar qué estás viendo» antes de la segunda hipótesis.

## La comparación pieza a pieza con Apolo, y las tres decisiones que salieron (2026-12-01)

Lo pidió el cliente con esas palabras —«revisa cada elemento y composición de la
interfaz de Esfinge en KDE y Apolo en KDE … quiero que sea idéntico»—, y se hizo
**mecánicamente**: las dos hojas partidas en reglas, los selectores normalizados
quitándoles su prefijo de sistema, y comparadas por pieza. 118 contra 116. Lo que
el volcado no resolvía solo —tamaños heredados, la flecha del desplegable— se
**midió en el navegador** en vez de deducirlo.

**Lo que se aplicó sin preguntar**, porque no hay nada que decidir: el hueco de las
filas de la barra lateral y su sangría pasan de 2 y 12 a **6 y 6**, que es lo que
mide una lista de Plasma; la cabecera arranca a **12** del canto y no a 8; el
desplegable lleva la flecha **de 10 a 8 del borde** con su sitio reservado —y no
es que no tuviera flecha, que fue lo primero que dije: la pone la hoja base y lo
que estaba mal era su tamaño y su sitio—; y la tarjeta de grupo y la banda de
versión nueva pierden los rellenos anchos de macOS.

**Y tres que decidió él sobre capturas**, en una galería con las dos opciones al
lado:

**La casilla a 16 y el pomo a 18**, los de Apolo, **sabiendo que el fuente de
Breeze dice 20 para las dos** (`CheckBox_Size`, `Slider_ControlThickness`,
comprobados en `breezestyle.cpp` y no deducidos del nombre). No puede ser idéntico
a Apolo y a Plasma a la vez. El número de Breeze queda escrito al lado del que se
usa, para el día que se quiera volver.

**El encabezado de grupo, a la columna del control**, como en un `FormLayout` de
Kirigami. La hoja decía lo contrario con un argumento que **sigue siendo cierto**
—aquí ese título lleva icono y descripción, así que se mueven con él— y lo que
cambió es que lo vio y eligió. Está escrito para que nadie lo deshaga creyendo que
fue un descuido.

**Y las notas y los avisos del bloque, a esa misma columna.** Esto **no salió en
la comparación**: las piezas se llaman distinto en cada proyecto
—`.tarjeta-descripcion` allí, `.nota` y `.aviso` aquí—, así que el emparejamiento
por nombre no las vio. Salió **de mirar la captura** con el título ya empujado, y
se confirmó midiendo que son **hermanas de la fila y no hijas**: cuelgan del
bloque, así que la rejilla del formulario nunca las colocó. Van con `margin-left`
y no con `padding-left`, porque el aviso usa el relleno para su sangría francesa.

### Las dos reglas que deja

**Una comparación mecánica empareja por nombre, así que no ve lo que cada proyecto
llama distinto.** Encontró ocho diferencias de valor y se le escapó una de
composición que estaba a la vista en la primera captura. El método vale para
barrer; lo que cierra es mirar el dibujo.

**Y cuando Apolo y el fuente del sistema no coinciden, eso no se decide aquí.** Se
enseña en capturas con las dos opciones y lo elige quien encarga, que es lo que se
hizo con la casilla y el pomo.


## Dos cosas que sólo se vieron lanzándola desde un terminal (2026-12-01)

**El color de fondo de la ventana no se pone en un sistema en español, y nadie se
entera.** Wails lo compone en C con `printf("… rgba(%d, %d, %d, %1.1f);}")`
(`internal/frontend/desktop/linux/window.c:205`) y, para que el número no salga
con coma, **cambia antes el idioma a `en_US.UTF-8`**. Esa llamada **falla sin
decir nada si ese idioma no está generado** —lo normal en un Kubuntu en
español—, así que escribe `rgba(0, 0, 0, 1,0)` y GTK contesta «Theme parsing
error: <data>:1:47: Expected ')' in color definition». El aviso va al terminal,
y una aplicación con ventana no tiene terminal: **lo vio el cliente porque se le
pidió lanzarla a mano**.

Se arregla por nuestro lado poniendo **sólo la parte numérica** del idioma
—`LC_NUMERIC=C`, en `main.go`, antes de `wails.Run`—, que no toca `LC_MESSAGES`
y deja todo lo que se lee en español. **La regla que deja**: una dependencia
puede protegerse de algo **suponiendo que existe lo que necesita**, y esa
suposición falla callada en la máquina de otro.

**Y la ventana maximizada no llenaba la pantalla.** Se acotó con el interruptor:
con `ESFINGE_SIN_MARCO=1` llena y sin él no, así que era del marco y no de la
sesión. Con decoración de cliente, GTK **reserva un margen invisible para su
sombra**, y al maximizar hay que soltarlo; nuestra hoja le quitaba a la
decoración maximizada el radio y la sombra **pero no el margen**. Encaja con lo
que se vio —la ventana pegada a la esquina de arriba a la izquierda y corta por
la derecha y por abajo, más por la derecha, que es la proporción entre los
márgenes laterales y los verticales—.

**Y lo que hizo que esto no fuera otra hipótesis**: el registro del marco.
`hoja=puesta` dice que nuestra hoja de GTK **sí se lee**, así que el error de
parseo era el de Wails y no el nuestro, y tocar esa regla sirve de algo. Las
otras tres cosas que dice confirman el diagnóstico entero: `GdkWaylandDisplay`,
`barra que había=ninguna` y `clase csd antes=no` — o sea, la rama de KDE, donde
GTK no crea barra porque ha decidido que decora KWin.
