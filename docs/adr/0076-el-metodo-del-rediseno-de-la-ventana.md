# ADR 0076 · El método del rediseño de la ventana

**Fecha:** 2026-12-10 · **Estado:** aceptada

## Contexto

La fase de nativización llevó los cuatro aspectos a sus sistemas (ADR 0064 a 0074) y macOS fue la
segunda, con la [0068](0068-macos-con-golden-gate.md). El cliente pidió el 2026-12-10 **mejorar la
interfaz de la ventana empezando por macOS**, revisándola pantalla por pantalla en una galería, con
Impeccable por encima y buenas prácticas, «sin prisas».

Auditarla antes de tocar nada dejó un dato que reencuadra el encargo: **macOS es Golden Gate en el
cromo y 2025 en el contenido.** `sistema-macos.css` redeclara **32 de las 131 clases** que viste la hoja
base, y hereda **99**. Lo que viste es la ventana, la barra lateral, la de herramientas, los controles y las filas de
ajuste; lo que **hereda** —o sea, lo que se sigue viendo con la anatomía de macOS 26, controles de 28
y radio 9— es **toda la bóveda**, **toda la cuenta y el onboarding**, el historial, los estados y el
desbloqueo con huella. Es medible, y la comparación duele: **GNOME redeclara 39 y macOS 32**,
con un 35 % más de hoja propia —1.395 líneas contra 1.034—, pese a que la base se escribió imitando
a macOS.

Y hay arquitectura que está **mal**, no sólo fea: la barra lateral y los atajos salen de **cuatro
listas distintas**, así que ⌘5 lleva a Historial teniendo Proyectos en el quinto sitio.

## Decisión

**Son dos trabajos y no se mezclan.** La **herencia** es un desfase mecánico y se cierra sin opinar;
el **rediseño** lo elige el cliente sobre una galería. Mezclarlos no es sólo desordenado: una galería
con dos anatomías a la vez le pide decidir sobre ruido, porque las filas y los controles no miden lo
que van a medir. Por eso la primera tanda confirma la escala y **cierra la herencia de una pasada**, y
desde la segunda todo lo que se mira es una decisión de verdad.

De ahí sale la guarda que vale más de todo esto: **cuántas clases quedan exentas es el avance del
rediseño, medido.** Empieza en 99 y cada tanda lo baja.

Lo demás, decidido con el cliente el 2026-12-10:

| | |
|---|---|
| ¿SwiftUI nativo? | **No.** Se queda en el webview |
| Alcance | **Cómo se ve y dónde está cada cosa**: la arquitectura de información entra |
| Las ADR visuales | **Se pueden replantear de cero**; él decide sobre la galería |
| La hoja base | **Primero macOS entero**; volverla neutra es un trabajo aparte, después |
| El vidrio real de WebKit | **Sí, en una entrega propia y al final**, con lo de hoy como reserva |
| Impeccable | **Una voz más, nunca puerta** |
| Entrega | **Por tandas, de lo más usado a lo menos** |

**Y dentro de cada tanda, primero dónde y después cómo.** Mover una pieza cambia qué hay que pintar,
así que toda medida de pintura tomada sobre la anatomía vieja se tira; al revés no pasa nunca. Además
la pintura es CSS y la arquitectura son ficheros de 2.855 y 2.909 líneas: **pintar dos veces es
barato, reordenar dos veces no.**

## Alternativas descartadas

**Reescribir la ventana en SwiftUI**, que es lo que el cliente pidió explorar. Se puede —Go se
compila como `c-archive` y Swift lo llama por una cabecera puente—, y aun así se descarta por una
razón que no es de gusto: **SwiftUI no se dibuja en Linux**, ni la de Apple, que es cerrada, ni con
las reimplementaciones de terceros. Desde este VPS no habría **ni una captura ni una prueba**, y la
galería pantalla por pantalla —que es el método de las cuatro fases anteriores y lo que el cliente ha
pedido— dejaría de existir. Encima Windows, GNOME y KDE se quedarían en la versión web: cada función
nueva, escrita dos veces, que es el coste que este proyecto ya paga una vez con el espejo del núcleo
en TypeScript.

**Impeccable como puerta.** Se descarta **con una medición y no con un argumento**: pasado sobre
`frontend/src` saca seis hallazgos y **los seis son los sistemas operativos teniendo razón**. Cinco
son `bounce-easing` en `sistema-macos.css` —las curvas con rebasamiento de macOS 27, que salen del
kit de Apple— y el sexto es `side-tab` en `sistema-windows.css`, que es la barra de acento del
`InfoBar` de WinUI (ADR 0064). Ese último es `warning`, así que **como puerta habría parado la
publicación por parecerse demasiado a Windows**. Sus hallazgos van a la galería **en su propia
columna**, y los descartados con su razón escrita.

**Arreglar la herencia pantalla por pantalla, dentro de cada tanda.** Es lo que parece natural y deja
la galería de la tanda B enseñando una bóveda con controles de dos épocas.

**Tocar la hoja base ahora.** Mover la base mueve los cuatro aspectos y el panel de la extensión, que
se aprobó hace seis días.

## Consecuencias

- **Esto va antes del inglés** (ADR 0069). Un rediseño que toca rótulos y mueve pantallas después de
  traducir significa traducir dos veces; por eso la galería cuenta **cuántas cadenas añade** cada
  opción.
- **Las aserciones visuales van a cambiar a propósito.** Son 144 pruebas de interfaz, once de ellas
  en `macos.spec.ts`. Cada una que caiga se reescribe **nombrando la relación que vigila** —este
  elemento contra aquél— y no una coordenada; y lo primero que se pregunta es si medía lo que creía.
  No se relajan.
- **Aparece un catálogo de pantallas** (`frontend/e2e/catalogo-de-pantallas.ts`) del que preguntan el
  recorrido, la galería y una prueba de Go. Antes los nombres vivían dentro del `.spec`, y por eso
  nadie sabía que **Descifrar no se retrataba ni una vez** y que Ajustes recorría cinco pestañas de
  seis.
- **Y un sitio donde cae lo que hay que decidir** (`docs/rediseno-ventana.md`), que no es deuda: la
  deuda se arregla y esto se elige. Lo que esté roto sigue yendo a `deuda.md`.
- Lo que no se toca: **la tipografía** (ADR 0007), **el oro rellena y la piedra escribe** (0021),
  **el marcado es el mismo en los cuatro sistemas** (0064) y **el color se genera en Go**.

## Verificación

**Lo comprobado.** Que Impeccable corre aquí y qué dice: no arranca su escaneo de URL en este VPS
—Chromium muere sin arenero— y **sí funciona enganchado por `--cdp`** a una página que abre
Playwright; probado contra una página con cuatro defectos puestos a mano, cazó los cuatro, incluidos
**los dos que sólo existen al pintar** —gris sobre color y 2,2:1 con los colores ya calculados—. Que
el reparto de la hoja de macOS es el que se dice, contando clases. Que el catálogo y el recorrido
coinciden, con una prueba de Go **mutada cuatro veces y roja las cuatro**.

**Lo que no.** Nada de esto se ha visto en un Mac: lo que la galería enseña es el aspecto **simulado
desde Linux** con `?sistema=darwin`, que es lo único que hay aquí. El vidrio del sistema, el material
de la barra lateral y cualquier cosa del Objective-C de `vidrio_darwin.go` **siguen sin poderse
comprobar**, y por eso el vidrio va en su propia entrega, al final y envuelto: ese fichero ya dejó la
aplicación sin arrancar una vez (la 2.9.1, revertida). Y **no se ha medido cuánto baja de verdad el
número de clases exentas en una tanda**: hoy son 99 y lo demás es plan.

**Y dos números de esta ficha nacieron mal, lo que es su propia lección.** La auditoría decía «39 de
~160», y 39 es lo que redeclara **GNOME**. Contados sobre los **selectores** —y no sobre el fichero
entero, donde el `w3.org` de un comentario cuenta como dos clases—, macOS redeclara **32 de 131**.
Se corrigió el mismo día, con un guion en vez de con la memoria: un número que mide el avance no
puede venir de lo que alguien recordaba.

## Y la premisa central era falsa (2026-12-10, al ir a ejecutarla)

Esta ficha dice que son **dos trabajos** y que el primero —«la herencia»— es un desfase mecánico
que se cierra sin opinar: 99 clases que macOS no redeclara, midiendo lo de macOS 26, y ese número
bajando tanda a tanda como medida del avance. **Al ir a hacer ese barrido no había nada que
barrer**, y conviene que quede escrito con lo que se midió, porque la tentación era inventarse el
trabajo para que el plan cuadrara.

Se preguntó por tres caminos distintos:

1. **Los números a pelo de la base.** Once radios, veintiocho altos y tres tamaños de letra escritos
   sin variable. De ellos, **catorce** no los toca macOS — y son un separador de 1 px, un QR de 180,
   una barra de progreso de 4 y cosas así: medidas de producto, no de sistema.
2. **Cada pieza de la ventana contra la tabla del kit**, recorriendo ocho pantallas y una ficha.
   El titular fue «114 fuera de la tabla» y al deduplicar son **cinco piezas, las cinco a
   propósito**: las filas de la barra, la cápsula de plegar, los botones pastilla, el deslizador y
   la píldora del segmentado.
3. **Qué se dibuja exactamente igual que en la base**, con las dos ventanas una al lado de otra,
   propiedad a propiedad. **La sombra la decide macOS entera (0 de 37)**, y el alto, el color y el
   fondo casi enteros. Lo que coincide es el relleno (55 %) y el radio (38 %) — y al mirar las
   piezas por su nombre, **la mayoría coinciden porque la hoja de macOS declara el mismo número a
   propósito**: `button` pone `padding: 0 16px` en las dos, que es lo que dice Apolo.

**Por qué el recuento engañaba.** Las reglas de la base están escritas **con los tokens**
—`var(--radio)`, `var(--alto-control)`, `var(--texto)`—, y macOS los redefine en su bloque. Así que
una clase «no redeclarada» **no mide lo de macOS 26: mide lo de macOS 27 por la vía de la
variable**. Contar clases redeclaradas mide **cuánto CSS hay escrito**, no cuánto desfase se ve. Las
únicas cuatro piezas sin ninguna regla propia —`textarea`, `.resultado`, `.rotulo`, `.version`—
salen bien por eso mismo.

**Lo que se queda de la Entrega 0, entonces**: la escala de la 0068 **queda confirmada midiendo** y
no por acuerdo, y la guarda que faltaba no es la del recuento sino
`TestLasMedidasDeMacOSSalenDeLaTabla`, que ata los doce tokens de la hoja a la tabla de la ficha
—hoy repartidos además a mano en nueve pruebas de `macos.spec.ts`—. **Mutada dos veces, roja las
dos.** Y `TestCadaClaseDeLaBaseLaDecideMacOS` **no se escribe**: pondría en rojo un fichero por no
repetir lo que la variable ya resuelve, que es ruido con forma de guarda.

**Y la lección de método, que es la que vale para las cinco tandas que quedan**: un recuento sobre
ficheros no es una medida de lo que se ve. Las tres mediciones de arriba tardaron menos que el
barrido que se iban a ahorrar, y **las tres primeras versiones de la tercera contestaban a otra
pregunta** —comparar la huella entera daba «1 de 456», y contar propiedades sin filtrar los `div`
vacíos daba un 98 % de «borde heredado»—. Un instrumento también se comprueba antes de creerle.
