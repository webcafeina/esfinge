# La ventana de Windows: auditoría, galería y rediseño

> El plan que el cliente aprobó el 2026-12-18 («Start the plan»), después de cerrar el rediseño de
> la ventana de macOS (ADR 0076 a 0085). Es **el mismo método, en Windows**. El método tiene su
> ficha en la [ADR 0086](adr/0086-el-metodo-en-windows.md); aquí está el plan y, al final, **por
> dónde va**. Lo que se vaya viendo mirando capturas y esté sin decidir se apunta también aquí.

## Lo decidido con el cliente (2026-12-18)

- **Mismo marcado en los cuatro sistemas.** Windows vuelve a decidir cómo se pinta, no dónde va cada cosa.
- **Se puede replantear todo lo visual de Windows**, también el acento: la galería enseña el oro frente al color que cada persona tenga en Windows.
- **Fija queda la letra del sistema** (ADR 0007).
- **Lo ve tres veces**: galería simulada, captura real en un Windows 11 de GitHub, y su Windows al cerrar cada tanda.
- **Una versión por tanda**, cada una con su sí. Orden de macOS.
- **Lo nativo, al final**: el menú de Snap y los materiales, cada uno en su versión.
- **Después, GNOME y KDE con este mismo método, y el inglés al final.**

## De dónde se parte

- Windows se nativizó en noviembre (ADR 0064 y 0066) y **nadie lo auditó después**: tres rondas de correcciones suyas y cerrado sin esperar.
- Las tandas de macOS le dieron el marcado nuevo, pero **no su pintura**: la lista junto a la entrada, el conmutador de «Cifrar o descifrar» y el formulario salen allí sin vestir.
- **Apolo no sirve de atajo esta vez**: su hoja de Windows es de octubre. Aquí Esfinge va delante.

## La referencia: el Windows de hoy, leído y no deducido

- El sistema vigente sigue siendo **Fluent 2 sobre WinUI 3** (Windows App SDK 2.7, diciembre de 2026). No hay lenguaje nuevo anunciado.
- **Los números salen del fuente de WinUI** (`microsoft-ui-xaml`, sus `*_themeresources.xaml`): altos, radios, rellenos, trazos, rampa de letra.
- Lo que el fuente no diga, de las guías de Microsoft y del **Windows UI kit** oficial de Figma.
- Novedades a mirar: la barra de título como control (32 o 48), `NavigationView` con la barra encima, Ajustes al estilo de Configuración, movimiento (167/250/333 ms).

## Entrega 0 · Antes de tocar un píxel

**Hecha el 2026-12-18.** Lo que salió está en la [ADR 0086](adr/0086-el-metodo-en-windows.md).

1. ~~**La tabla de medidas de Windows** en `internal/tema`, con su guarda, como la de macOS.~~ Cosechada del fuente de WinUI, con `TestLasMedidasDeWindowsSalenDeWinUI`.
2. ~~**El arnés para Windows**: catálogo de pantallas, «hoy» y candidatas por el mismo camino, a 980 y a 760, con texto largo.~~ `make candidatas-windows` y `make galeria-windows`, con una letra de las medidas de Segoe.
3. ~~**«Arranca · Windows» en Compilar**: abrir la aplicación en el Windows 11 de GitHub y guardar capturas.~~ **Se deja**: la abre, la recorre por accesibilidad y la retrata, en claro y en oscuro.
4. ~~**La auditoría**: cada pantalla medida contra la tabla, con lo que se aparta en rojo.~~ Abajo. **Impeccable no se ha pasado todavía**: va con la galería de la Tanda A, sobre la ventana ya pintada.
5. ~~Ficha del método (ADR) y deudas que salgan.~~

## La auditoría de partida (2026-12-18)

Dos fuentes, y dicen cosas distintas: **el medidor** compara cada pieza con las tablas de WinUI
(`make medir-windows`; el informe entero queda en `frontend/capturas/auditoria-windows.md`), y **las
capturas de la aplicación de verdad** en un Windows 11 de GitHub enseñan lo que una medida no dice.

### Lo que el medidor da por fuera: 18 medidas de 49

| Pieza | Mide | WinUI | De dónde sale | Tanda |
|---|---|---|---|---|
| Panel de navegación, ancho | 240 | 320 | `OpenPaneLength` | A |
| Icono de la fila de navegación | 18 y 14 | 16 | `NavigationViewItemOnLeftIconBoxHeight` | A |
| Botón, relleno a los lados | 12 | 11 | `ButtonPadding` | A |
| Campo de texto, alto | 30 | 32 | `TextControlThemePadding` más su línea | A |
| Campo de texto, relleno izquierdo | 12 | 10 | `TextControlThemePadding` | A |
| Desplegable de Ajustes, alto | 30 | 32 | `ComboBoxMinHeight` | A |
| Pestaña, relleno a los lados | 10 | 12 | `SelectorBarItemPadding` | A |
| Tarjeta de formulario (`.grupo`), radio | 8 | 4 | `ControlCornerRadius` | A |
| Deslizador, alto | 20 | 32 | `SliderHorizontalHeight` | C |
| Botones de la ficha: alto 24, sin borde ni relleno | — | 32, 1, 11 | `ButtonPadding` | B |
| Fila de la lista, radio | 0 | 4 | `ListViewItemCornerRadius` | B |
| Tarjeta de ajuste, relleno | 12 y 16 | 16 | `SettingsCardPadding` | D |
| Aviso, alto mínimo | 20 y 40 | 48 | `InfoBarMinHeight` | D |
| Aviso, radio | 0 | 4 | `ControlCornerRadius` | D |

**La casilla no se ha medido**: no sale en ninguna de las pantallas que el medidor recorre.

Lo que cuadra: la barra de título (48, la alta), el botón de plegar (40), la fila de navegación (36,
radio 4, letra 14), el indicador de la fila elegida (3 × 16, radio 2), el título de la página (28), el
interruptor (40 × 20, pomo de 12), la marca de la pestaña (3) y la tarjeta de ajuste (mínimo 68, radio
4, descripción a 12).

### Lo que enseñan las capturas reales, y una medida no

1. **La fila elegida va teñida de oro.** En WinUI es un gris muy leve (`SubtleFillColorSecondary`,
   negro al 3,5 %) y **lo único con color es el indicador**, que aquí va en tinta. Es la decisión del
   acento, entera.
2. **La pestaña elegida lleva relleno y marca**, las dos cosas. En la `SelectorBar` de WinUI sólo hay
   marca: es decir lo mismo dos veces.
3. **Las cabeceras de grupo van a 12 y en gris.** `NavigationViewItemHeader` es de 14 y seminegra.
4. **La barra de título no lleva el icono de la aplicación.** El control `TitleBar` lo pone, de 16,
   antes del nombre. Choca con la ADR 0065 —que quitó la marca de la barra lateral— sólo en apariencia:
   aquello era un lockup y esto es el icono de ventana que lleva cualquier aplicación de Windows.
5. **«← Volver» es un botón del contenido con una flecha escrita.** En Windows 11 el botón de atrás va
   en la barra de título, antes del de plegar.
6. **Los avisos no son un `InfoBar`.** Unos son texto suelto con un triángulo y otros una tarjeta con
   una barra de color a la izquierda; el de WinUI es una banda de 48 con fondo teñido según la gravedad,
   borde, radio 4 e icono, **y sin barra lateral**. La ADR 0064 daba esa barra por suya.
7. **La barra lateral se ve plana.** La ventana se pide translúcida y en la captura no hay material
   detrás. Puede que no lo haya o que la captura no lo retrate: es de la Tanda G.
8. **El antetítulo «BÓVEDA» en versalitas** no es de Windows; allí eso lo dice una ruta de migas.
9. **La ficha no se ha vestido**: las acciones de arriba son tres botones sueltos, y los de ver y
   copiar van sin marco. Es lo que macOS estrenó en la Tanda B y aquí sale tal cual.

Lo que va bien y conviene no romper: la capa del contenido con su esquina redondeada sobre el fondo de
la ventana, los tres botones de la ventana, el título a 28, el interruptor y la tarjeta de ajuste.

### Lo que la simulación no decía bien

Los textos. Con la letra de esta máquina salían hasta un 28 % más anchos que en Windows; con Selawik,
un 5 %. Todo lo que se decidió en noviembre sobre qué cabía se decidió con el primer error.

## Las tandas

Cada una: auditar → galería → elige → escribir → puertas → publicar → su Windows → su ficha.

- ~~**A · El marco, la escala y el acento.** Barra de título, `NavigationView`, plegado, y **oro frente a acento del sistema**. Decide todo lo demás.~~ **Elegida el 2026-12-18** ([ADR 0087](adr/0087-windows-el-marco-y-la-escala.md)): **el oro se queda**, el panel sigue en 240, entran las medidas de WinUI, las cabeceras y la fila elegida como en WinUI y el icono en la barra de título; la pestaña conserva su relleno. De lo que vieron las capturas quedan fuera de esta tanda, **sin decidir**: «← Volver» en la barra de título (5) y el antetítulo en versalitas (8), que van con la bóveda.
- ~~**B · La bóveda.** Lista, ficha, editor, y la lista junto a la entrada que macOS ya tiene.~~ **Elegida el 2026-12-21** ([ADR 0088](adr/0088-windows-la-boveda.md)): **la lista junto a la entrada**, desde 960 de ventana; el botón de atrás en la barra de título cuando no hay lista al lado; el nombre de la entrada a 20; la personal sin antetítulo; las filas se quedan en su tarjeta. Cierra los puntos 5 y 8 de las capturas. **Sin decidir**: el antetítulo «Proyecto» dentro de un proyecto, y los demás «← Volver» del contenido —papelera, llevar, compartir, buzón—, que van con la Tanda E.
- **C · Cifrar o descifrar y Generar.** ~~El conmutador, la tarjeta y el resultado.~~ **Escrita el 2026-12-21** ([ADR 0089](adr/0089-windows-cifrar-y-generar.md)), en la rama `windows-c` y a falta de publicarla. Eligió las siete de la galería de la ronda 3 —y en la segunda, el carril frente a los botones de opción—: **la tarjeta contiene la pantalla**, con «Cifrar | Descifrar» fuera como pestañas de la página; **las opciones de dentro en un carril** (`Segmented`); el deslizador a 32 y los rótulos en peso normal **en todos los formularios**; **los avisos en su barra**, con tres colores nuevos en Go; los ficheros con su dibujo y su aspa; **«Copiar» dentro del resultado**; y la clave a 320. **Una cosa no estaba en la galería**: el botón de copiar contesta con una marca de «hecho» y en Windows se esconde la frase «Copiado al portapapeles», que al cifrar repetía a la de arriba —la galería no lo enseñaba porque su navegador no tiene portapapeles—. ~~**Queda sin decidir**: los otros dos segmentados de dentro de un grupo y los avisos de Ajustes.~~ **Hechos el mismo día**, a su «Haz lo que está sin tocar»: el carril viste ya a todo segmentado que viva en un grupo —«Qué es» al crear una entrada, «Juntarlas | Solo la de la cuenta» y, de rebote y sin que lo eligiera, el programa de «Conectar un programa»—, y en Ajustes un aviso es una barra, menos el que describe una tarjeta de ajuste (el de Touch ID). Mutadas el 2026-12-22, siete veces y rojas las siete; el medidor baja de 14 a 10 medidas fuera. **La tarjeta que pide algo** (aprobar a un agente, un navegador, los iconos) la eligió el 2026-12-22 en una galería propia, la ronda 4: **entera como una barra**, con la banda de arriba sin fondo y en la columna de la página; de paso se arregló que en esa banda la tarjeta no tenía relleno vertical. El medidor queda en 8 medidas fuera de 53. `variantes.spec.ts` ganó las escenas `soltar` y `ficheros` y acepta `GALERIA_ESCENAS`.
  - **La tarjeta no contiene la pantalla**: fuera quedan el aviso, el botón de la acción y lo que sale. Es lo que macOS cambió en la 0081 y aquí sale sin vestir. Candidata `c1-tarjeta`, con una diferencia que es de Windows: **el conmutador «Cifrar | Descifrar» se queda fuera**, porque una `SelectorBar` es de la página.
  - **Dos barras de pestañas iguales, una debajo de otra**: «Texto | Ficheros» y «Qué caracteres» se pintan como «Cifrar | Descifrar». Dos respuestas: `c2-segmentado` (carril, la que recomiendo) y `c2-radio`.
  - **Medidas**: el deslizador a 20 de alto y pulgar de 20, contra 32 y 18; y **los rótulos de campo en negrita**, cuando el `HeaderContentPresenter` de un `TextBox` lleva `FontWeight="Normal"` (`c3-medidas`). Lo segundo vale para todos los formularios de Windows.
  - **El aviso es texto ámbar suelto**: 20 de alto y sin radio, contra los 48 y 4 de un `InfoBar` (`c4-avisos`). Los fondos de la maqueta son los de WinUI escritos a mano; **al escribirlo son tres colores nuevos en `internal/tema`, con sus parejas medidas**. Ajustes tiene los mismos avisos y se decide en la D.
  - **La zona de soltar lleva un carácter (⇱) y la lista dice «Quitar» subrayado** (`c5-ficheros`): dos dibujos, que son marcado en los cuatro sistemas.
  - **Dos botones de oro a la vista después de cifrar** —«Cifrar» y «Copiar»—. `c6-resultado` mete copiar dentro del campo, como pidió para la ficha de la bóveda; también es marcado.
  - **La clave mide los 630 de la tarjeta** (`c7-anchos`, a 320 como en macOS).
  - De paso: `variantes.spec.ts` ganó las escenas `soltar` y `ficheros`, que no retrataba ninguna ronda, y la de generar **espera al resultado** en vez de a un plazo.
- ~~**D · Ajustes.** Contra el patrón de Configuración: tarjetas, expansores, cabeceras, «Acerca de».~~ **Elegida el 2026-12-22** ([ADR 0090](adr/0090-windows-ajustes.md)): las siete piezas de la galería de la ronda 5 —medidas de `SettingsCard`, la tarjeta del interruptor como las demás, lo suelto en Caption, las listas como una tarjeta con filas, «Tu servidor» en su tarjeta, «Acerca de» como ficha de la aplicación y un dibujo de Fluent en cada ajuste—. **Publicada en la 2.97.0** el mismo día, vista antes en un Windows 11 de GitHub; aceptó los diecisiete dibujos y que «Acerca de» cambie en los cuatro sistemas. **Falta** su Windows, y allí las listas, que el de GitHub no enseña.
- **E · Proyectos y compartir.** **Visto el 2026-12-21, al mirar la ficha dentro de un proyecto**: a 980 la cabecera de un proyecto no cabe —el nombre se corta en «Cliente de la so…» y «Quién tiene acceso…» se parte en dos líneas—. No lo trajo la Tanda B: ya estaba, y se arregla aquí, en la E.
- **F · Cuenta, puertas e historial.**
- **G · Los materiales.** Mica de verdad bajo la ventana y lo que WebView2 deje. **Por pieza no se puede**: comprobado en la documentación de WebView2.
- **H · El menú de Snap.** Primero en un artefacto con rastro; nunca a ciegas.

## Lo que no se toca

- La letra. El marcado único. Los otros tres sistemas y el panel de la extensión.
- El color se genera en Go y **cada pareja nueva se mide**, también las del acento del sistema.
- Wails v2 se queda: cambiar de versión se pregunta aparte.

## Verificación

- Las tres puertas en cada tanda, y `make contraste` al tocar color.
- Cada guarda nueva, mutada el mismo día.
- Capturas reales de GitHub **antes** de pedirle que mire.
- En su Windows al cerrar cada tanda; si ve algo que aquí no sale, se le pide la captura antes de suponer.

## Lo que no sé todavía

- ~~Si GitHub deja capturar la ventana en su Windows 11.~~ Sí, y recorrerla también (2026-12-18).
- Si el acento del sistema cumple contraste con cualquier color que alguien elija: habrá que poner un suelo.
- Si el menú de Snap sale con Wails v2. WebView2 trae una vía nueva que hay que probar.
- Cuánto tardará: no tengo base para decirlo hasta acabar la Entrega 0.
