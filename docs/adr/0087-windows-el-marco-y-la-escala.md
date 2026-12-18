# ADR 0087 · Windows, Tanda A: el marco y la escala, con el oro

**Fecha:** 2026-12-18 · **Estado:** aceptada; publicada en la 2.94.0

## Contexto

Primera tanda del rediseño de la ventana de Windows ([ADR 0086](0086-el-metodo-en-windows.md)). La
auditoría de partida dio 18 medidas fuera de WinUI de 49, y las capturas de la aplicación de verdad
enseñaron lo que una medida no dice: la fila elegida teñida, la pestaña dicha dos veces, las cabeceras
de grupo en pequeño y la barra de título sin el icono de la aplicación.

El cliente había abierto la puerta a replantearlo todo, **también el acento**. La galería de la primera
ronda le puso delante diez candidatas y seis preguntas.

## Decisión

Lo que eligió el 2026-12-18, mirando la galería:

| Pregunta | Eligió |
|---|---|
| El color: ¿el oro, o el de cada Windows? | **El oro se queda** |
| El panel: ¿240, 280 o 320? | **240, como está** |
| ¿Las medidas de WinUI? | **Sí** |
| ¿Las cabeceras de grupo y la fila elegida como en WinUI? | **Sí** |
| ¿La pestaña elegida sin relleno? | **No: se queda con relleno y marca** |
| ¿El icono de Esfinge en la barra de título? | **Sí** |

**Uno: el oro se queda, y con él la gramática de hoy.** La fila elegida sigue teñida de oro con su
indicador en tinta, y la pestaña elegida con su relleno. No es una rareza: es lo que el oro obliga. Como
línea sobre el fondo claro da **1,6:1** —no se ve—, así que no puede hacer de indicador como el acento
de WinUI, y sin tinte la barra lateral se quedaba sin una gota de marca (ADR 0064). La ADR 0021 sigue
entera en Windows.

**Dos: las medidas que se apartaban de WinUI, corregidas.** Cada una con su recurso:

| Pieza | Antes | Ahora | Recurso |
|---|---|---|---|
| Botón, relleno a los lados | 12 | 11 | `ButtonPadding` |
| Campo de texto, alto | 30 | 32 | `TextControlThemePadding` más su línea |
| Campo de texto, relleno izquierdo | 12 | 10 | `TextControlThemePadding` |
| Desplegable, alto | 30 | 32 | `ComboBoxMinHeight` |
| Pestaña, relleno a los lados | 10 | 12 | `SelectorBarItemPadding` |
| Icono de la fila de navegación | 18 | 16 | `NavigationViewItemOnLeftIconBoxHeight` |
| Tarjeta de formulario, radio | 8 | 4 | `ControlCornerRadius` |

El radio es lo único que se nota: la tarjeta de un formulario es un control y lleva el suyo; el 8
(`OverlayCornerRadius`) es de lo que flota. **El candado del final de «Personal» se queda en 14**: es
nuestro, no un icono de fila.

**Tres: el panel se dibuja como un `NavigationView`.** Las cabeceras de grupo van a 14 y en seminegra
(`NavigationViewItemHeaderTextStyle`), en el gris del texto secundario, y **la fila elegida deja de ir
en negrita**: en WinUI no cambia de peso, la señalan el fondo y el indicador.

**Cuatro: la barra de título lleva el icono de la aplicación**, de 16 y con 16 de aire detrás
(`TitleBarIconMaxHeight`, `TitleBarIconMargin`), entre el botón de plegar y el nombre. **No deroga la
ADR 0065**: aquello era el lockup de la barra lateral, y esto es el icono de ventana que lleva cualquier
programa de Windows. Va en el marcado de los cuatro sistemas y lo enseña sólo la hoja de Windows.

## Alternativas descartadas

- **El color de acento de cada Windows**, con un suelo de contraste. Era la recomendación de aquí y la
  que más acercaba la ventana al sistema; el cliente prefirió que Esfinge se reconozca por el oro
  también en Windows. Queda medido por si vuelve: con el azul de fábrica el indicador da 5,4:1 y el
  botón de acción 5,7:1 con letra blanca; el caso malo es el amarillo de la paleta de Windows —2,3:1
  con blanco—, que pide escribir en piedra y dejar las líneas en tinta, o sea lo que el oro ya hace.
- **El panel a 280 o a 320.** El 320 es `OpenPaneLength`, pero a 980 de ancho —como abre Esfinge— WinUI
  ya habría plegado el panel, que lo abre a partir de 1008.
- **La pestaña sin relleno**, como la `SelectorBar`. Con el oro la marca va en tinta, así que sin
  relleno lo elegido pierde su único color.

## Consecuencias

- **La ADR 0064 decía «las tarjetas de Fluent: radio 8»**: desde hoy la tarjeta de formulario lleva 4.
- **El icono de ventana es marcado nuevo** en `BarraDeTitulo`; GNOME y KDE lo tienen en el DOM y no lo
  enseñan.
- **Las candidatas del acento se quedan en `frontend/herramientas/variantes-windows`**, sin usar: son
  el punto de partida si la pregunta se reabre.
- Queda para sus tandas lo que la auditoría vio y no es del marco: la ficha y la lista (B), el
  deslizador (C), los avisos y las tarjetas de ajuste (D).

## Verificación

**Comprobado:**

- **El medidor**, contra las tablas cosechadas de WinUI (`make medir-windows`): de 18 medidas fuera a
  **11**, de 47. Las que quedan son el panel a 240 —elegido—, el candado a 14 —nuestro— y las de las
  tandas B, C y D.
- **`windows.spec.ts`**, 28 pruebas en los dos temas, **ya con la letra de las medidas de Segoe** y
  afirmando que está cargada (cierra una ficha de `deuda.md`). Dos pruebas nuevas —las cabeceras y el
  icono de fila; el icono de ventana en el marcado de todos y a la vista sólo en Windows— y tres
  ampliadas.
- **Ocho mutaciones, rojas las ocho y cada una en su prueba**: el radio de la tarjeta, el alto del campo,
  la negrita de la fila, el peso de la cabecera, la columna del icono, el icono enseñado en todos, el
  aire tras el icono y el relleno del botón.
- **Las dos puertas**, enteras: `make comprobar` en verde y `make e2e` con 481 pasadas y ninguna roja.
- **A ojo**, sobre capturas nuevas de la simulación en los dos temas: lista y cifrar.
- De paso: **el icono de fila hace columna exacta con la hamburguesa** de la barra de título. Con el de
  18 quedaba un píxel a la derecha, y la primera versión de su prueba esperaba un 24 que nadie había
  medido.

- **La aplicación de verdad, compilada de la rama y abierta en un Windows 11 de GitHub** («Compilar»,
  pasada 50291863450, commit `4445364`): recorrida por accesibilidad y retratada en claro y en oscuro.
  Se ven el icono en la barra de título —lo sirve Wails desde lo embebido—, las cabeceras, la fila sin
  negrita, la tarjeta a radio 4 y el campo del alto del botón. Las once comprobaciones de esa pasada, en
  verde, también las de macOS 15 y 26.

**No comprobado:**

- **Su Windows.** Es la tercera vez que lo ve, y la que cierra la tanda.
- **Impeccable** no se ha pasado sobre estas pantallas.
- **Los tonos del morado y del amarillo** de la galería eran aproximados; no importa ya, pero si la
  pregunta del acento vuelve hay que leerlos de un Windows.
