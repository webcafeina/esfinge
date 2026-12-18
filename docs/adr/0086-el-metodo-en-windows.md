# ADR 0086 · El método del rediseño, en Windows

**Fecha:** 2026-12-18 · **Estado:** aceptada

## Contexto

El rediseño de la ventana de macOS se cerró el 2026-12-18 con la Tanda G publicada (ADR 0076 a 0085):
siete tandas, cada una con su auditoría, su galería, la elección del cliente, su versión y su ficha. Ese
mismo día pidió **repetirlo en Windows antes del inglés**: no sólo llevar allí lo que macOS estrenó, sino
«volver a auditar Windows para ver las convenciones más modernas del sistema de diseño más moderno que
tenga».

Windows se nativizó en noviembre (ADR 0064 y 0066) y **nadie lo auditó después**: costó tres rondas de
correcciones suyas y se cerró. Desde entonces las tandas de macOS le dieron marcado nuevo —la lista junto
a la entrada, el conmutador de «Cifrar o descifrar», el formulario— que allí sale **sin vestir**. Y esta
vez **Apolo no sirve de atajo**: su hoja de Windows es de octubre. Aquí Esfinge va delante.

## Decisión

**El mismo método, con tres cosas que en Windows cambian.**

Lo que decidió el cliente el 2026-12-18, con ocho preguntas delante:

| | |
|---|---|
| Alcance | **El mismo marcado en los cuatro sistemas.** Windows vuelve a decidir cómo se pinta, no dónde va cada cosa |
| Qué se puede replantear | **Todo lo visual de Windows**, ADR 0064 y 0066 incluidas, **y también el acento**: la galería enseña el oro frente al color que cada persona tenga puesto en su Windows |
| Qué no | **La letra del sistema** (ADR 0007) |
| Cómo lo ve | **Tres veces**: galería simulada, la aplicación de verdad en un Windows 11 de GitHub, y su Windows al cerrar cada tanda |
| Entrega | **Una versión por tanda**, cada una con su sí. El orden de macOS |
| Lo nativo | **Al final**, cada cosa en su versión: los materiales y el menú de Snap, que sale antes en un artefacto con rastro |
| Después | **GNOME y KDE con este mismo método, y el inglés (ADR 0069) al final** |

**Uno: los números salen de un fichero, no de una ficha.** En macOS la fuente era un kit de Figma y la
tabla vive escrita en la ADR 0068. En Windows la fuente es código: `microsoft/microsoft-ui-xaml`, cuyos
`*_themeresources.xaml` son los recursos con los que WinUI pinta cada control. `herramientas/medidas-winui`
los cosecha a `internal/tema/testdata/winui/medidas.tsv` —y las tarjetas de ajustes, que no están en WinUI
sino en el Windows Community Toolkit, a `ajustes.tsv`—, **con la revisión en la primera línea**. Y
`TestLasMedidasDeWindowsSalenDeWinUI` ata cada token de la hoja **al recurso del que sale**: la hoja contra
la tabla y la tabla contra lo cosechado. Un token nuevo sin recurso —o sin decir por qué no lo tiene— la
pone roja.

La referencia es **Fluent 2 sobre WinUI 3** (Windows App SDK 2.7, diciembre de 2026): no hay lenguaje
nuevo anunciado. Lo que el fuente no diga sale de las guías de Microsoft y del Windows UI kit de Figma.

**Dos: la aplicación de verdad se recorre sola, y se retrata.** «Arranca · Windows», en «Compilar», abre
Esfinge en las dos máquinas de GitHub, comprueba que vive y que la ventana cargó —eso es lo que decide— y
después **la recorre por UI Automation**, como un lector de pantalla: cada fila de la barra lateral, cada
pestaña de Ajustes, crear la bóveda, guardar una entrada y abrir su ficha, en claro y en oscuro. La foto
se le pide **a la ventana** (`PrintWindow`), no a la pantalla. Con `sonda_de` y el número de una pasada ya
compilada **no se compila nada**: se bajan sus aplicaciones y se abren, en dos minutos.

**Tres: la simulación se dibuja con una letra de las medidas de Segoe.** En esta máquina no hay Segoe UI
y el navegador caía en DejaVu Sans, **entre un 15 y un 28 % más ancha** que la real. Las capturas y las
medidas de Windows se hacen ahora con Selawik, la letra abierta de Microsoft con las medidas de Segoe UI,
puesta **sólo en la página de la prueba** (`frontend/e2e/letra-de-windows.ts`). Y el navegador se lanza
**sin ajuste de las letras a la rejilla de píxeles**, sólo cuando se retrata Windows: con él, esa letra
abría huecos dentro de las palabras —«Esf inge», «Herramient as»— que en Windows no existen.

Lo demás es lo de la ADR 0076: auditar → galería → elige → escribir → puertas → publicar → su Windows →
ficha; el «hoy» sale por el mismo camino que las candidatas; las candidatas viven en ficheros
(`frontend/herramientas/variantes-windows`) y nada experimental entra en `sistema-windows.css` hasta que
elija. El arnés es el mismo: `variantes-de.mjs` dice de qué carpeta sale cada sistema.

Las tandas: **A** el marco, la escala y el acento · **B** la bóveda · **C** cifrar o descifrar y generar ·
**D** Ajustes · **E** proyectos y compartir · **F** cuenta, puertas e historial · **G** los materiales ·
**H** el menú de Snap. El plan entero está en [`docs/rediseno-windows.md`](../rediseno-windows.md).

## Alternativas descartadas

- **Llevar la aplicación de verdad con Playwright, por el puerto de depuración del webview.** Era lo
  cómodo y **no se puede**: el cargador de WebView2 de Wails vacía a propósito
  `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` y con eso anula también la política del registro
  (`preventEnvAndRegistryOverrides`). Se probó por los dos caminos y el webview arrancó sin el argumento.
  **Y no se va a forzar**: abrirle un puerto de depuración a un gestor de contraseñas para sacarle fotos
  sería el arreglo equivocado, aunque sólo fuera en una compilación de pruebas.
- **Instalar la letra en la máquina**, con un alias de fontconfig. Arreglaría también las pruebas de
  interfaz, pero este servidor es de más proyectos y cambiaría lo que retratan los demás.
- **Bajar la letra al sacar las capturas**, con su suma. Es la regla de la casa para lo que se baja, pero
  aquí son 44 KB con licencia abierta y una galería que depende de la red es una galería que un día no
  sale. Va guardada como material de pruebas, con su licencia y la suma de su origen, como los iconos de
  Yaru.
- **Releer las medidas a mano de las guías.** Es como la casilla de KDE acabó midiendo 16 cuando Breeze
  dice 20.
- **Copiar la tabla de WinUI entera a tokens.** Son 3.700 filas; la hoja usa doce. La tabla es la fuente
  y el instrumento de medida pregunta por lo que necesita.

## Consecuencias

- **Las galerías de Windows anteriores a hoy se dibujaron con una letra hasta un 28 % más ancha.** Lo que
  se decidió sobre ellas en noviembre —qué cabe, dónde parte una línea— se decidió con ese error.
- **Las pruebas de interfaz de Windows (`windows.spec.ts`) siguen midiendo con DejaVu.** No se ha tocado
  la puerta a propósito: cambiarle la letra mueve doce pruebas y se hace en la Tanda A, al reescribir sus
  aserciones. Está en `deuda.md`.
- **Selawik es un 5 % más ancha que Segoe UI Variable**: lo que cabe en la galería cabe en Windows, y lo
  que no cabe por poco puede caber. Para lo dudoso manda la captura real.
- **La máquina de `windows-latest` es un Windows Server 2025**, no un Windows 11, y allí UI Automation no
  contesta: abre y se retrata, pero no se recorre. El Windows 11 de verdad es la de ARM.
- **El recorrido por accesibilidad deja el foco puesto** en lo último que pulsó, así que en las capturas
  reales sale un anillo de foco que una persona con ratón no ve.
- **Una tabla cosechada envejece**: es de una revisión. Volver a cosechar es una orden, y la guarda dice
  qué ha cambiado.

## Verificación

**Comprobado:**

- **Las tablas**: 3.752 recursos de `microsoft-ui-xaml @ ae64dfc` y 59 del Community Toolkit `@ 4df8700`,
  las dos con licencia MIT leída de su repositorio.
- **La guarda, mutada el mismo día por tres sitios** y roja en los tres: la hoja apartándose de la tabla
  (32 → 30), WinUI cambiando la medida (32 → 34) y un token nuevo sin fuente.
- **Los doce tokens de la hoja de Windows coinciden con WinUI**, salvo el ancho del panel abierto, que no
  es un recurso sino una propiedad (`OpenPaneLength`, 320 de serie) y vale 240 desde la ADR 0064.
- **«Arranca · Windows» abre la aplicación en las dos máquinas** y exige `OnDomReady`. En el Windows 11
  de ARM la recorre entera en los dos temas.
- **React se entera de un valor puesto por accesibilidad**: el botón de seguir se activa.
- **La letra**: cinco textos medidos en la captura real contra Selawik, DejaVu e Inter.
- **El medidor** (`make medir-windows`): **18 medidas fuera de las tablas, de 49 comparadas**. Están en
  `docs/rediseno-windows.md`, y son el punto de partida de las galerías.

**No comprobado:**

- **Nada de esto lo ha visto el cliente todavía**: ni las capturas reales ni la auditoría.
- **Que el recorrido aguante un cambio de marcado**: busca las piezas por su nombre accesible, así que un
  rótulo que cambie lo deja a medias —avisa y sigue, no falla—.
- **Mica en las capturas**: la ventana se pide translúcida y en la captura real la barra lateral sale
  plana. Si es que no hay material o que `PrintWindow` no lo retrata, no se sabe; es de la Tanda G.
- **El suelo de contraste para el acento del sistema**, que es de la Tanda A.
- **Si el menú de Snap sale con Wails v2**, que es de la Tanda H.
