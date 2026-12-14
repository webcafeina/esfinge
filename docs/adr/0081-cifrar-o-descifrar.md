# 0081 · «Cifrar o descifrar», una sección, y la tarjeta que contiene la pantalla

2026-12-14 · Aceptada · Tanda C (plan del rediseño de la ventana)

## Contexto

Cifrar, descifrar y generar son por donde abre la aplicación para quien no usa la bóveda, y las
tres comparten tarjeta, botón y resultado. La auditoría, mirando las pantallas a densidad 2 y no el
CSS (`docs/rediseno-ventana.md`), encontró cinco cosas:

- **Dos filas de la barra lateral para lo que es el mismo gesto al revés.** «Cifrar» y «Descifrar»
  son el mismo componente con un parámetro.
- **La tarjeta no contenía casi nada de lo que la pantalla hace.** Fuera quedaban la frase de ayuda,
  el aviso de «si pierdes la clave…», **el botón de la acción** y el error. Dentro, sólo los campos.
- **El error vivía debajo del botón**, a cinco filas del campo que falló.
- **El medidor de fuerza salía al descifrar**, diciendo «Excelente» justo encima del error que dice
  que esa clave no es. Estaba en `deuda.md` desde el 2026-12-10.
- **Todo medía los 692 px del grupo**: un campo de clave de setenta caracteres para veinte, una
  píldora de «Texto» de 340, y en Generar «Letras y números» **partido en dos líneas y saliéndose de
  su píldora**.

Se le enseñaron cuatro candidatas en una galería (ronda 8), cada una contestando una pregunta, y
**eligió las cuatro** el 2026-12-14, con una corrección: la sección se llama **«Cifrar o
descifrar»**.

## Decisión

**Una sola sección, «Cifrar o descifrar», con un conmutador dentro.** La barra lateral pasa de ocho
filas a siete. El título dice lo mismo que la fila, que es la regla de la ADR 0077. El conmutador
—«Cifrar | Descifrar»— va **dentro de la tarjeta y arriba**, centrado.

**El conmutador es uno, y las dos mitades están montadas a la vez.** Son dos cosas que parecen
detalles de implementación y no lo son:

- **Uno solo**, compartido por las dos mitades, porque la selección de un control segmentado en
  macOS **se desliza** (ADR 0068) y eso sólo ocurre si el mismo elemento cambia de opción. Con uno
  por mitad se esconde un conmutador y aparece el otro ya puesto: un salto.
- **Dos mitades y no un formulario al que se le cambia la acción**, porque con uno solo React
  conserva el estado: lo escrito para cifrar —el secreto, en claro— aparecería dentro de «El texto
  cifrado», con su clave puesta. Cada mitad guarda lo suyo y sobrevive a ir a la otra y volver, que
  es la regla de la 2.9.0 —las secciones se esconden, no se desmontan— una planta más abajo.

**Las órdenes `ir:cifrar` e `ir:descifrar` siguen existiendo.** Las mandan el menú (⌘1 y ⌘2), el
doble clic en un `.esf` y «Usar como clave»; ahora llevan a la misma sección con una mitad u otra.
La tarea interna se sigue llamando `cifrar`, que es lo que conserva su icono en los cuatro juegos.

**La tarjeta contiene la pantalla.** La pinta el panel entero —marcado con `herramienta`— y el grupo
de dentro va aplanado: entran la entradilla, el aviso, el botón y lo que sale. **El botón de la
acción es el pie del formulario**: a la derecha, sobre un filete de medio punto, alineado con el
canto del campo grande. Generar lleva la misma tarjeta.

**El error va pegado al campo de la clave**, a cuatro píxeles y no a cinco filas. Lo pinta el propio
`CampoClave`, que lo recibe como propiedad: así el hueco es el del campo —el mismo de su nota— y el
campo **lo lleva como descripción** (`aria-describedby`), que es lo que oye quien no lo ve al volver
a él para corregir. **No se marca `aria-invalid`**: al cifrar, lo que falla nunca es la clave —vale
cualquiera—, y decir que es inválida sería acusar al campo equivocado.

**Al descifrar no se mide la clave** (`medir={cifrando}`). Medir tiene sentido al elegir una; al
abrir algo que ya existe no se elige nada. De las dos salidas que la ficha de deuda dejaba abiertas
se tomó la primera: **es propiedad de quien usa el campo**, igual que `alGenerar`.

**Y cada control mide lo que pide su contenido.** La clave y su medidor, 320; los segmentados, lo
que midan sus rótulos, **sin partirlos** y con **los segmentos iguales, del ancho del rótulo más
largo** —que es como los reparte macOS—. El campo grande se queda entero a propósito: ahí sí entra
una línea `ESF1` de doscientos caracteres.

**Dónde vive cada cosa.** El marcado —una sección, el conmutador, el error dentro del campo, el
medidor fuera— es de los **cuatro sistemas**. La pintura —la tarjeta, el pie, los anchos— va en
`sistema-macos.css`. En la base entran sólo tres clases nuevas para marcado nuevo (`.mitad`,
`.error.pegado` y la entradilla de la mitad).

## Alternativas descartadas

- **Seguir con dos secciones.** Es lo que había.
- **Llamarla «Cifrar y descifrar»**, que es como salió en la galería. La corrigió él: no se hacen
  las dos cosas, se hace una.
- **Un conmutador dentro de cada mitad.** Fue la primera implementación y funcionaba: lo destapó
  releerla, no una prueba. No se desliza nunca, y además eran dos `tablist` con el mismo nombre en
  el documento.
- **Un solo formulario con la acción como parámetro.** Menos código, y el secreto en claro
  cambiando de campo al conmutar.
- **Un envoltorio propio para la tarjeta** en vez de marcar el `.panel`. Cada sistema topa el panel
  a su ancho —720 la base, 600 GNOME, 640 KDE—, así que un envoltorio habría obligado a repetir los
  tres números en un segundo sitio, que es la familia que aquí ya ha costado ocho veces.
- **Elegir la tarjeta con `.panel:has(> .grupo)`**, sin tocar el marcado. Alcanzaba la bóveda y
  Ajustes.
- **El error como párrafo dentro del grupo, después del campo.** Quedaba a veinte píxeles —el hueco
  del grupo— y sin atar al campo. Se vio comparando la captura con la candidata aprobada.
- **Repartir el carril a partes iguales**, que es la regla general del segmentado en la hoja
  (`flex: 1 1 0`). En un carril que mide lo que suman sus rótulos, eso le da a cada uno la media:
  «Letras y números» ya no se partía y **se salía cinco píxeles de su celda**. Va en rejilla, con
  cada columna del ancho de la más ancha.
- **Un borde en la tarjeta**, copiado de la base. En macOS un grupo no lleva borde (ADR 0068), y lo
  dijo la prueba que lo vigila.
- **Llevar la pintura a los otros tres sistemas.** No se pidió, y lo visual de cada sistema se toca
  en su fase.

## Consecuencias

- **La barra lateral tiene siete filas**, y `type Tarea` pierde `descifrar`.
- **Los atajos no se han tocado**, y con esto la deuda de «⌘5 lleva a Historial» cambia de forma:
  ⌘1 y ⌘2 llevan ahora a la misma fila. Sigue en `deuda.md`.
- **Windows, GNOME y KDE reciben el marcado y no la pintura.** Allí el conmutador sale con el
  segmentado de cada uno, el error va pegado al campo y el medidor no sale al descifrar; la tarjeta
  sigue conteniendo sólo los campos y **«Letras y números» se sigue partiendo**. Apuntado.
- **Dos cadenas nuevas que traducir**: «Cifrar o descifrar» y el nombre accesible del conmutador,
  «Qué hacer».
- **Las pruebas no dependen del nombre de la sección**: va en una constante (`LA_SECCION`) y a la
  mitad de descifrar se llega con un ayudante. Renombrarla costó 52 pruebas rojas la primera vez.
- **Se cierra la ficha del medidor** en `deuda.md`.
- **Las candidatas `j1` a `j4` se quedan** en `frontend/herramientas/variantes-macos/`, como
  registro de la ronda 8.

## Verificación

- **Cinco pruebas nuevas o ampliadas, y nueve mutaciones, las nueve rojas**, cada una con su motivo:

  | Lo que se rompe a propósito | La prueba que se cae | Lo que dice |
  |---|---|---|
  | Se vuelve a medir la clave al descifrar | `con la clave equivocada lo dice…` | hay un medidor |
  | El error vuelve debajo del botón | la misma | «el error se ha despegado del campo» |
  | El conmutador se rehace al conmutar | `el conmutador… es uno solo, y su selección se desliza` | se pierde la marca puesta antes de pulsar |
  | Una sola mitad con la acción cambiada | `cifrar y descifrar comparten sección…` | el secreto aparece en el otro campo |
  | El rótulo puede partirse | `al generar, ningún rótulo… se parte` | «Letras y números» en 2 líneas |
  | Los segmentos vuelven a repartirse a partes iguales | la misma | «Letras y números» se sale por la derecha |
  | La clave sin tope de ancho | `al cifrar, la tarjeta contiene la pantalla…` | «la clave vuelve a medir lo que el campo grande» |
  | El panel deja de pintar la tarjeta | la misma | «el panel no pinta la tarjeta» |
  | El botón vuelve a la izquierda | la misma | «el botón no va al canto derecho» |

  Las de marcado viven en `esfinge.spec.ts` y valen en los cuatro sistemas; las de pintura, en
  `macos.spec.ts`. **Miden relaciones entre piezas** —el error contra el campo y contra el botón, el
  botón contra el canto del campo grande— y no coordenadas, y la del rótulo **cuenta las líneas del
  texto** y no el alto del botón: el rótulo se salía de su píldora, así que el botón medía lo mismo.
- **Que la selección se desliza** se comprueba marcando el elemento **antes** de pulsar y exigiendo
  que la marca siga ahí después, además de que el fondo siga a la opción.
- **Las puertas, sobre el árbol final, y no las tres en verde**: `make comprobar` **verde**;
  `pnpm run comprobar` de la extensión **verde** (218 pruebas; se pasó antes del último retoque de
  la hoja de macOS, que la extensión no importa); y `make e2e` con **333 verdes y 1 roja**. La roja
  **no es de esta tanda**: es el intermitente de la banda de actualización de Linux, que ya estaba
  en `deuda.md`. En la pasada anterior esa prueba salió verde y las rojas fueron dos, las dos por un
  literal «Cifrar» que quedaba en `windows.spec.ts` —corregido—.
- **Las capturas, miradas**: las cuatro decisiones juntas en macOS, en los dos temas —que es la
  combinación que **la galería no retrató nunca**, porque cada candidata iba sola—, y una pantalla
  de cada uno de los otros tres sistemas para ver que el marcado nuevo no rompe nada allí.
- **Y una captura corrigió a una prueba en verde.** La del rótulo contaba líneas, y con una sola
  línea pasaba; en la captura de Generar el rótulo largo se salía de su segmento. La prueba compara
  ahora **el texto con la caja de su botón**, con aire a los dos lados.
- **Lo que se vio y no es del producto**: en GNOME el título centrado se pisa con el rótulo «Modo
  desarrollo», que sólo existe fuera de Wails.
- **Lo que no prueba nadie**: la sección a 760 px (`data-panel="compacto"`), y la mitad de ficheros
  dentro de la tarjeta nueva más allá de las pruebas que ya había.
- **Y lo que no se ha visto en un Mac**: nada de esta tanda. Sobre todo, **el deslizamiento del
  conmutador**, que aquí se mide y no se ve moverse.
