# ADR 0090 · Windows, Tanda D: Ajustes, como la página de Configuración

**Fecha:** 2026-12-22 · **Estado:** aceptada; escrita en la rama `windows-d`, sin publicar

## Contexto

Cuarta tanda del rediseño de la ventana de Windows ([ADR 0086](0086-el-metodo-en-windows.md)). Ajustes ya
tenía la estructura de la página de Configuración de Windows 11 —pestañas arriba
([ADR 0082](0082-ajustes-por-filas.md)), una tarjeta por ajuste con el control a la derecha
([ADR 0066](0066-el-marco-en-windows.md))— y la auditoría no encontró nada que mover de
sitio. Lo que encontró fue **incoherencia**:

- **Tres anatomías de tarjeta.** La de un ajuste (nombre normal, descripción a 12), la del interruptor de
  una sección (icono, nombre en seminegra, descripción a 14) y «Tu servidor», que llevaba esa misma
  cabecera **sin tarjeta**, con el campo suelto sobre el fondo.
- **Dos anatomías de lista.** Los equipos de la cuenta y el registro eran una tarjeta de 76 por fila; las
  dos listas de Navegador, una caja sobre el fondo de la página con el nombre en negrita y la acción como
  texto pelado.
- **Una tarjeta que bailaba.** Con relleno de 12 y diez píxeles entre el nombre y su descripción, la de
  dos líneas medía 76 y la de una, 68. Era lo único de Ajustes que el medidor daba por fuera.
- **Párrafos del peso de una tarjeta.** Las explicaciones de entre las tarjetas iban a 14 y con aire.
- **La versión, en una tarjeta que se llamaba «Esfinge 2.0.3»**, y «Acerca de» aparte con las licencias.

La galería de la ronda 5 le puso delante siete piezas, que se podían elegir sueltas, y las cinco pestañas
con las seis primeras juntas. Las medidas son las de `SettingsCard` y `SettingsExpander` del Windows
Community Toolkit, cosechadas en `internal/tema/testdata/winui/ajustes.tsv`.

## Decisión

Lo que eligió el 2026-12-22, mirando la galería: **las siete**.

| Pregunta | Eligió |
|---|---|
| ¿La tarjeta toma las medidas de WinUI? | **Sí** |
| ¿La tarjeta del interruptor de sección se iguala a las demás? | **Sí** |
| ¿Las explicaciones sueltas bajan a letra pequeña? | **Sí** |
| ¿Las listas, una tarjeta con filas? | **Sí** |
| ¿«Tu servidor» en su tarjeta? | **Sí** |
| ¿«Acerca de» con el icono, la versión y las actualizaciones? | **Sí**, sabiendo que devuelve el icono a Ajustes |
| ¿Cada ajuste con su icono? | **Sí**, con la recomendación de dejarlo para más adelante delante |

**Uno: las medidas de la `SettingsCard`.** Del canto al texto, 16; el nombre y su descripción, **pegados**;
la descripción a 12/16, que es Caption. Una tarjeta mide **68 tenga o no descripción**. La cabecera de una
sección va a 30 de lo de arriba y a 6 de su lista (`SettingsSectionHeaderTextBlockStyle`).

**Dos: la tarjeta del interruptor de una sección es una tarjeta más.** «El navegador» y «Agentes de IA»
llevan el nombre en peso normal y la descripción en Caption, como «Bluetooth» en Configuración. Las
distingue que van las primeras.

**Tres: lo que va suelto entre tarjetas es texto secundario.** Caption, en el color apagado y pegado a lo
que explica; lo que la frase destaca sube a la tinta del cuerpo. **Se quedan enteras**: varias son frases
que una ficha obliga a decir en esa pantalla (0027, 0054, 0057), y bajarlas de tamaño no es quitarlas.

**Cuatro: una lista es una tarjeta con filas.** Los equipos, el registro y la ficha de «Acerca de» son los
renglones de un `SettingsExpander`: 52 de alto, una línea entre ellos, y el radio sólo en la primera y en la
última. Las dos listas de Navegador pasan a ser lo mismo: sobre tarjeta, el nombre en peso normal, su
rótulo como cabecera de sección y **«Retirar» y «Quitar» como botones de verdad**, igual que «Olvidar».

**Cinco: «Tu servidor» es un expansor abierto.** La cabecera con su icono dentro de la tarjeta, una línea,
y debajo lo que se rellena, sangrado hasta donde empieza el texto de la cabecera.

**Seis: «Acerca de» es la ficha de la aplicación.** El icono, «Esfinge» y «De Webcafeína» a un lado, la
versión al otro; debajo, en la misma lista, «Actualizaciones» con su botón y «Iconos» con las licencias.
**Matiza la [ADR 0082](0082-ajustes-por-filas.md)**, que quitó la marca de Ajustes: en Windows vuelve **el
icono de la aplicación**, que es el de la ventana de cualquier programa —el mismo argumento con el que
entró en la barra de título ([ADR 0087](0087-windows-el-marco-y-la-escala.md))—. Va a 28, no a 20: un icono
a color a 20 es una mancha.

**Siete: cada ajuste lleva su dibujo delante.** Veinte de caja, a 20 del texto
(`SettingsCardHeaderIconMaxSize` y su margen), con **el dibujo de 20 de Fluent**, no el de 16 agrandado.
Diecisiete iconos nuevos, cosechados del mismo commit fijado. Los renglones de una lista no llevan: son
filas, no ajustes. Con ellos, **el texto de todas las tarjetas empieza en la misma vertical**, a 58 del
canto, que es también la sangría de `SettingsExpanderItemPadding`.

Qué dibujo lleva cada uno:

| Ajuste | Fluent |
|---|---|
| Aspecto | `dark_theme` |
| Avisarme cuando haya una versión nueva | `alert` |
| Cerrar la bóveda sola | `timer` |
| Contraseña maestra | `password` |
| Abrir la bóveda con Touch ID o Windows Hello | `fingerprint` |
| Descargar el icono de cada sitio | `image` |
| Borrar del portapapeles lo que se copie | `clipboard` |
| Dónde se guarda | `folder_open` |
| Traer de otro gestor | `arrow_import` |
| Exportar la bóveda | `arrow_upload` |
| Exportar las llaves de acceso · Usar tus llaves en el navegador | `person_passkey` |
| Borrar la bóveda | `delete` |
| La cuenta, con su correo | `mail` |
| Dejar la cuenta en este equipo | `sign_out` |
| Exportar los datos de la cuenta | `arrow_download` |
| Borrar la cuenta | `person_delete` |
| Conexión con Esfinge | `plug_connected` |
| Conectar un programa | `apps_add_in` |
| Permiso de este equipo | `shield_checkmark` |

**No los eligió él uno a uno**: en la galería iban prestados, puestos al azar para ver el efecto. Se le
enseñan con la tanda y cambiar uno es una línea en `herramientas/iconos/fluent.py` y volver a cosechar.

### El marcado nuevo, y cómo toca a los otros tres

Cuatro cosas entran en el marcado de los cuatro sistemas ([ADR 0064](0064-windows-con-fluent.md)):

- **`TarjetaAjuste` gana `icono`**, que pinta un `span.icono-de-ajuste` delante del rótulo. **La hoja base
  lo esconde y la de Windows lo enciende**, como el pomo del interruptor. Fuera de Windows el nombre no está
  en ningún juego y el `<svg>` sale vacío; no se ve.
- **`Icono` gana `grande`**, que en Fluent pide el dibujo de 20.
- **El bloque de «Tu servidor» se llama `.bloque.de-una-pieza`**. Hacía falta un ancla, como con
  `.panel.ajustes`: sin ella la regla habría sido un `:has()` de tres niveles que describe la forma del
  marcado en vez de nombrarlo.
- **«Acerca de» cambia de contenido en los cuatro**, y es lo único de esta tanda que se ve fuera de
  Windows: la tarjeta «Esfinge 2.0.3 · Buscar ahora» baja a «Acerca de» como «Actualizaciones», y la ficha
  dice «Esfinge · De Webcafeína · Versión 2.0.3» donde decía «Esfinge, de Webcafeína». En macOS, GNOME y KDE
  **el icono sigue fuera** —la 0082 se queda como estaba allí— y lo demás se lee como tres filas de su
  lista. **No lo ha visto en esos tres**: se retrató aquí en los tres y se le enseña con la tanda.

## Alternativas descartadas

- **Dejar la tarjeta en 16 de relleno por los cuatro lados, tal cual el recurso.** Con el borde, una tarjeta
  de dos líneas mide 70 —20 + 16 de texto, 32 de relleno y 2 de borde— y vuelve a ser más alta que la de
  una, que es justo lo que se venía a quitar. Arriba y abajo el relleno es **15**, y del canto al texto hay
  los mismos 16. Lo cazó la prueba el día que se escribió, no la galería: allí la maqueta medía 70 y nadie
  lo vio.
- **Meter el dibujo en la rejilla de la tarjeta**, con una columna más. Obligaba a reescribir el
  `grid-area` de las tres piezas que ya lo tienen puesto, y de las reglas que las mueven en la sangrada y en
  la que va sola. Va fuera de la rejilla, centrado en el alto, y la tarjeta le hace sitio con relleno.
- **Decidir en el marcado si el dibujo se monta.** Es decidir el aspecto en el marcado, que es lo que
  `TestElAspectoNoSeDecideEnElMarcado` impide.
- **Conservar dos textos de «Acerca de»**, el de antes para tres sistemas y el nuevo para Windows,
  escondiendo uno. Es duplicar contenido para no enseñarle un cambio que se lee bien en los cuatro.
- **Un dibujo también en los renglones de las listas.** Un equipo o un apunte del registro no tienen un
  icono que diga algo; uno igual en cada fila es ruido.
- **Cambiar a botón normal «Retirar» y «Quitar» en el marcado.** Cambiaría los otros tres sistemas, donde
  el discreto está bien. Lo viste la hoja de Windows.

## Consecuencias

- **Todas las tarjetas de ajuste de Windows cambian de medida**, también las de fuera de Ajustes: las de
  una bóveda de proyecto —entregar, archivar, dar acceso— toman el relleno y la descripción pegada. **No
  llevan dibujo**: son de la Tanda E.
- **Las pestañas son más cortas**: cada tarjeta con descripción pierde 8 de alto y cada renglón de lista,
  24. El registro con cinco apuntes pasa de 396 a 256.
- **El medidor deja de medir los renglones de lista como tarjetas** y compara de la tarjeta sólo el relleno
  derecho: el vertical es 15 por el borde y el izquierdo 58 por el dibujo. Queda en **7 medidas fuera de
  52**, todas decisiones de tandas anteriores (el panel a 240, la fila de la bóveda, los botones de dibujo
  de la ficha).
- **`ajustes.spec.ts` tomaba el primer hijo que no fuera texto por «el control» de la fila**, y pasó a
  encontrar el dibujo. Se le dice que no lo es.
- **Diecisiete iconos más en `iconos-fluent.ts`**, treinta y ocho en total. La atribución no cambia: es el
  mismo juego y la misma licencia.
- **Ninguna pareja de color nueva**: el apagado sobre el lienzo y sobre la tarjeta ya estaban medidos.
- **El éxito de «Buscar ahora» sale debajo de la ficha**, tras las licencias, y no pegado a su botón: en
  medio partiría la lista en dos tarjetas. Si molesta, la salida es que lo diga la propia fila.

## Verificación

**Comprobado:**

- **Siete pruebas nuevas en `windows.spec.ts`**, en los dos temas, que miden una pieza contra otra: la
  tarjeta con descripción contra la que no la lleva, la cabecera de sección contra una tarjeta de debajo,
  las filas de una lista entre sí, el campo de «Tu servidor» contra el texto de su cabecera, el icono de la
  aplicación contra el carril de los dibujos. La de los dibujos recorre **las cinco pestañas** y exige el
  trazado de 20 de Fluent, uno distinto por pestaña, y que haya mirado al menos dieciocho tarjetas.
- **Dieciséis mutaciones, las dieciséis rojas** y cada una con el mensaje de lo que rompía: el relleno, el
  interlineado de la descripción, la cabecera de sección, el peso del nombre, el tamaño de lo suelto, el
  hueco entre filas, el alto de fila, el borde del botón, el fondo y la sangría de «Tu servidor», el dibujo
  apagado, el dibujo de 16, dos ajustes con el mismo dibujo, la base enseñando el dibujo, la sangría de la
  ficha y el carril del icono.
- **Que el dibujo está en el marcado de los cuatro y sólo se ve en Windows**: una prueba recorre macOS,
  GNOME, KDE y la base, afirma que está y que no se ve.
- **Las cinco pestañas retratadas con lo escrito de verdad** y miradas, en claro; General también en oscuro.
  Y General en macOS, GNOME y KDE, por la ficha de «Acerca de».
- `make medir-windows`: 7 fuera de 52.
- **Las tres puertas enteras** (2026-12-22, tarde): `make comprobar`, la extensión (218) y `make e2e`,
  572 pruebas con 541 pasadas, 31 saltadas y ninguna caída.
- **Las otras cuatro pestañas en oscuro y una bóveda de proyecto**, retratadas después del relleno a 15 y
  miradas de cerca: el acceso en los dos temas, dar acceso y la fila desplegada de la lista de proyectos.

- **La aplicación de verdad en un Windows 11 ARM de GitHub** (2026-12-22, pasadas 51127749895 y, con
  `sonda_de`, 51135330240): las cinco pestañas en claro y en oscuro, con Segoe de verdad. Las tarjetas
  con su dibujo, la ficha de «Acerca de» con el icono de la aplicación y «Tu servidor» en su tarjeta se
  ven como en la simulación. El icono de «Acerca de» sale de `/favicon.png` y **se ve** dentro de la
  ventana de Wails.

**Sin comprobar:**

- **Su Windows.** Y de la aplicación de verdad, **las listas**: equipos, navegadores permitidos, sitios y
  el registro de lo que ha salido. El Windows de GitHub no tiene cuenta ni nada conectado, así que ahí no
  salen; sólo están vistas en la simulación.
- **Los diecisiete dibujos, uno a uno, en la aplicación de verdad.** El cliente los aceptó el
  2026-12-22 sobre la tabla de arriba y la galería, y aceptó también que «Acerca de» cambie en los
  cuatro sistemas; verlos puestos en su Windows sigue pendiente.
