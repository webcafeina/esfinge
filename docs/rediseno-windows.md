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

1. **La tabla de medidas de Windows** en `internal/tema`, con su guarda, como la de macOS.
2. **El arnés para Windows**: catálogo de pantallas, «hoy» y candidatas por el mismo camino, a 980 y a 760, con texto largo.
3. **«Arranca · Windows» en Compilar**: abrir la aplicación en el Windows 11 de GitHub y guardar capturas. Hay que probar si se deja; si no, se le dice y queda su máquina.
4. **La auditoría**: cada pantalla medida contra la tabla, con lo que se aparta en rojo. Impeccable como una voz más, con sus vetos.
5. Ficha del método (ADR) y deudas que salgan.

## Las tandas

Cada una: auditar → galería → elige → escribir → puertas → publicar → su Windows → su ficha.

- **A · El marco, la escala y el acento.** Barra de título, `NavigationView`, plegado, y **oro frente a acento del sistema**. Decide todo lo demás.
- **B · La bóveda.** Lista, ficha, editor, y la lista junto a la entrada que macOS ya tiene.
- **C · Cifrar o descifrar y Generar.** El conmutador, la tarjeta y el resultado.
- **D · Ajustes.** Contra el patrón de Configuración: tarjetas, expansores, cabeceras, «Acerca de».
- **E · Proyectos y compartir.**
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

- Si GitHub deja capturar la ventana en su Windows 11.
- Si el acento del sistema cumple contraste con cualquier color que alguien elija: habrá que poner un suelo.
- Si el menú de Snap sale con Wails v2. WebView2 trae una vía nueva que hay que probar.
- Cuánto tardará: no tengo base para decirlo hasta acabar la Entrega 0.
