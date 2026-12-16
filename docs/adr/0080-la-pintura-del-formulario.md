# 0080 · El formulario de una entrada: la dirección junta y los campos cortos en fila

2026-12-11 · Aceptada · Ronda 7 de la Tanda B (plan del rediseño de la ventana)

## Contexto

El formulario de una entrada era **lo único de la bóveda que seguía con la anatomía de la base**, y
se ve con el dato personal, que tiene catorce campos (ADR 0047). La auditoría de pintura, mirando
la pantalla y no el CSS, encontró cuatro cosas:

- **Rótulo encima y campo debajo, catorce veces**, con **el mismo hueco** entre un control y el
  rótulo siguiente que entre un rótulo y su control: nada agrupaba el dato con su nombre. Es lo que
  el cliente ya había señalado en Windows.
- **Nada separaba un campo del siguiente**: catorce cajas blancas sobre el mismo gris.
- **Todos los campos medían 690 px**, también «Piso», «Puerta» y el código postal, para meter «3»,
  «B» y cinco cifras.
- **La dirección se leía como ocho cosas sueltas** entre la fecha de nacimiento y el teléfono,
  cuando es **un dato en nueve trozos** (ADR 0047).

Se le enseñaron cinco candidatas en una galería, sobre el formulario **relleno** y con una
credencial de cinco campos al lado para ver que la solución no estorbara en el caso fácil.

## Decisión

**El rótulo se queda encima del campo.** La fila de Ajustes del Sistema —rótulo a la izquierda,
control a la derecha, que es lo que dice el kit de macOS 27 (ADR 0068)— se enseñó y **se
descartó**.

**El campo conserva su caja.** La candidata que se la quitaba —dejando que la fila encuadrara, como
una lista de ajustes— se descartó también. Conviene saber qué se evitó con eso: sin caja, **el
editor se leía casi igual que la ficha**, y son dos pantallas distintas.

**La dirección va en un bloque con su nombre.** Ocho campos dentro de un grupo rotulado
«Dirección», con el rótulo **dentro y arriba**, en versalitas pequeñas.

**Y los campos cortos comparten fila** cuando queda armónico: «Piso», «Puerta» y «Código postal» en
una, y «Ciudad», «Provincia» y «País» en otra. Ocho campos pasan a ser **cuatro filas**. «Calle» y
«Edificio o portal» se quedan enteras, que son las dos que de verdad usan el ancho.

**Las columnas de una fila compartida son iguales**, no proporcionales al dato: lo que se pidió es
que quede armónico, y tres anchos distintos en una fila se leen como tres cosas de tamaños sin
razón.

## Alternativas descartadas

- **Rótulo a la izquierda** (`g1`). Es el kit, y es sólo CSS. El cliente prefirió el rótulo encima.
- **El campo sin caja, encuadrado por la fila** (`g2`). Descartada por él; y mirándola con datos
  dentro, hacía que el editor se leyera como la ficha.
- **Un filete entre campo y campo** (la otra mitad de `g2`). **No se decidió**: él contestó a la
  parte del borde del campo y no a ésta, y no se da por elegida lo que no se eligió. Queda
  disponible: son dos líneas.
- **Campos estrechos pero cada uno en su fila** (`g3`). Es lo que se propuso, y lo que pidió es más:
  que compartan fila. Estrechar sin repartir deja la misma columna de ocho filas con huecos.
- **Un `fieldset` con su `legend`**, que es el elemento que el HTML tiene para esto. Da la misma
  agrupación a un lector de pantalla, y **su `legend` se dibuja encima del borde**: el aspecto de un
  formulario web y no el de macOS, donde el rótulo de un grupo va dentro. Sacarlo de ahí pide un
  `float` que en un contenedor flexible no se aplica. Se probó, se retrató y se cambió por un `div`
  con `role="group"` y `aria-labelledby`, que tiene el mismo nombre accesible.

## Consecuencias

- **El marcado cambia, así que cambia en los cuatro sistemas** (ADR 0064), y las reglas nuevas van
  en **la hoja base** y no en la de macOS: sin eso, los otros tres enseñarían un grupo sin pintar.
  Son clases nuevas —`.sub-grupo` y `.fila-campos`—, de modo que **no mueven nada de lo que ya
  estaba pintado**, que es lo que la fase tiene prohibido.
- **Una cadena nueva que traducir**: «Dirección» (ADR 0069).
- **La fila se parte sola cuando no cabe**: las columnas son `auto-fit` con un mínimo de 120, porque
  la columna de contenido se estrecha con la ventana y en `data-panel="compacto"` cabe menos.
  Escribiendo tres columnas fijas, «Código postal» se habría encogido hasta perder su rótulo.
- Lo que **no** cambia: el rótulo sigue encima, el campo sigue con su caja, y los demás campos del
  formulario —título, nombre, correo, teléfono, fecha— se quedan como estaban.

## Verificación

- **`la dirección va junta y los campos cortos comparten fila`**, que mide **la relación entre las
  cajas y no coordenadas**: los tres empiezan a la misma altura y en sitios distintos, los ocho
  trozos están dentro del grupo, y **se compara el ancho contra «Calle»** — sin eso, tres campos
  apilados a ancho completo pasarían igual de verdes. **Mutada** poniendo la fila a una columna:
  roja en los dos temas, con el mensaje diciendo cuál se cayó.
- **Las tres puertas en verde**: `make comprobar`, `pnpm run comprobar` y `make e2e`.
- **La captura, mirada**: ocho campos en cuatro filas, el rótulo del grupo dentro y arriba. La
  primera versión —con `fieldset`— se retrató también, y es lo que destapó el `legend` sobre el
  borde: **no se vio leyendo el CSS**.
- **Lo que no prueba nadie**: que la fila se parta bien a 760 px (`data-panel="compacto"`). La regla
  está escrita con `auto-fit` para que ocurra, y **no se ha retratado a ese ancho**. Está en
  `deuda.md`.
- **Y lo que no se ha visto en un Mac**: nada de esta ronda. Se verá al cerrar la tanda.

## Del arnés, que es lo que más salió de esta ronda

Tres agujeros, los tres en verde hasta hoy:

- **Las candidatas se enumeraban por su `.js`.** Hasta la sexta ronda toda candidata traía guion,
  porque las de arquitectura maquetan marcado; **una de pintura es una hoja y nada más**, y con ese
  filtro no existía para el arnés: ni corría, ni salía en la galería, ni ponía nada rojo. La ronda 7
  estrenó dos así.
- **La guarda de «ha cambiado algo» sólo miraba el DOM.** Una hoja no cambia el DOM, así que una
  candidata de pintura no podía demostrar que enganchó — que es exactamente el riesgo que esa guarda
  existe para cubrir. Ahora firma también **los estilos calculados**.
- **La galería se caía a las pantallas de la Tanda A** cuando una ronda no declaraba las suyas, **en
  silencio**: la primera versión de ésta se montó con marco, lista y ficha —las tres donde esta ronda
  no cambia nada— y salió diciendo «6 candidatas × 3 pantallas». Un recuento que cuadra no dice que
  sean las buenas. Ahora para.

Y una de método: **la escena retrataba el formulario vacío**, que es el mejor caso de la anatomía de
hoy y donde no se puede juzgar ni el ancho ni la agrupación. Ahora va relleno.

## Ampliación · 2026-12-16

**Las notas de un campo llevan su hueco**: 5 px y la letra de 11 de las notas de Ajustes, en vez de
ir pegadas al borde y con el cuerpo de lo escrito. Candidata `k4` de la ronda 9, sólo en macOS. La
prueba mide el hueco y compara las dos letras; mutada, roja.
