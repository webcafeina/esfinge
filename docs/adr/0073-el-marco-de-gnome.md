# ADR 0073 · En GNOME el marco lo dibuja Esfinge

**Fecha**: 2026-11-27
**Estado**: aceptada
**Reabre** la [ADR 0020](0020-cada-sistema-su-forma.md) en su parte de Linux, y extiende la
[ADR 0066](0066-la-barra-de-titulo-de-windows.md) a un segundo sistema.

## Contexto

El cliente instaló la 2.79.1 de cero en su Ubuntu 26.10 ARM y mandó capturas. Entre lo que señaló:
«mira si la barra es como está planteada o aún no».

**Estaba como se planteó, y lo planteado estaba mal.** Con el marco del sistema, Esfinge enseñaba
**dos barras apiladas**: la de GTK, con «Esfinge» y los botones de ventana, y debajo la nuestra, con
el título de la sección. Ninguna aplicación de GNOME tiene dos. Él lo vio comparando con **Apolo**,
que dibuja una sola: el nombre sobre la barra lateral, el título de la sección sobre el contenido y
los botones de ventana al final.

La ADR 0020 había decidido lo contrario para Linux con esta razón escrita: «GTK3 sin decoraciones no
dibuja marco —ni sombra, ni esquinas, ni borde de redimensionado— y Wails no expone con qué volver a
decorarla». **Se midió en el fuente de Wails 2.15.0 y dos tercios de eso son falsos**:

- **El redimensionado lo trae Wails hecho.** `internal/frontend/desktop/linux/frontend.go` enciende
  `window.wails.flags.enableResize` cuando la ventana es `Frameless`, y su runtime hace los cuatro
  cantos y las cuatro esquinas con un borde de 6 px y sus cursores.
- **Las esquinas y la sombra puede dibujarlas el CSS**, porque Wails expone
  `linux.Options.WindowIsTranslucent`, que pone la ventana transparente.

Lo único cierto era que GTK, sin decorar, no pone sombra ni esquinas **por su cuenta**.

## Decisión

**En GNOME la barra de título la dibuja Esfinge**, y es **una sola** que ocupa la fila de arriba:

1. **El nombre de la aplicación sobre la barra lateral**, centrado y en negrita, con el botón de
   plegar al extremo de esa mitad —donde ya estaba—.
2. **El título de la sección sobre el contenido**, centrado, que es lo que ya hacía.
3. **Los tres botones de ventana al final**, como **círculos de Yaru del mismo tamaño**: lo que los
   distingue es su glifo. El rojo de cerrar es de Windows y aquí no se pone.

### Lo que no se cambia sin preguntar

- **Quién dibuja el marco se decide en un solo sitio**, `app.MarcoDe`, que lee `main.go` para pasarle
  `Frameless` a Wails y la interfaz por `Plataforma`. Escrito dos veces, una ventana acaba con dos
  barras o con ninguna — que es literalmente lo que esta ficha viene a arreglar.
- **La barra de título no es una banda más: es una capa transparente** sobre la fila que ya existe,
  con `pointer-events: none` y sólo los botones recuperándolo. Montarla como una fila de la rejilla
  volvería a dar dos barras; sin el `pointer-events` taparía la cabeza de la barra lateral entera,
  incluido el botón de plegar.
- **El marcado sigue siendo el mismo en los cuatro sistemas** (ADR 0064) y lo único que cambia es
  dónde cae cada pieza.

## Alternativas descartadas

**Dejarlo con dos barras.** Es lo que había. Se descartó al verlo al lado de Apolo: son unos 45 px de
cromo de más y el nombre de la ventana repetido.

**Quitar la nuestra y quedarnos con la de GTK.** Una sola barra sin tocar el marco, pero el título de
la sección tendría que bajar al contenido y eso cambia la cabeza de todas las pantallas de todos los
sistemas, no sólo de GNOME.

**Esquinas redondeadas y sombra, ahora.** Exigen poner la ventana transparente
(`WindowIsTranslucent`) y que el CSS pinte **todo** el fondo. Se deja fuera a propósito: aquí no hay
forma de ver una ventana, y equivocarse ahí no es un detalle cosmético, es una ventana negra o en
blanco. Con la ventana opaca el marco funciona entero y lo que falta son las esquinas y la sombra.
Está en `deuda.md` con lo que haría falta medir.

**Cosechar los iconos de ventana de Yaru.** Los tres botones ya llevan su SVG dentro del componente,
así que vestirlos de GNOME no pide ni un icono nuevo ni tocar el marcado. Si al verlos en una máquina
los glifos no convencen, cambiarlos es un paso aparte.

## Consecuencias

- **La ventana de GNOME pierde la sombra y las esquinas del sistema** hasta que se haga lo de arriba:
  GTK no las dibuja en una ventana sin decorar.
- **El doble clic para maximizar deja de funcionar.** Lo traía la barra de GTK; la nuestra tiene el
  manejador, pero vive en la capa que no recibe clics. Está en `deuda.md`.
- **Maximizada, la ventana no cuadra sus esquinas**, porque hoy no hay ninguna redondeada. Cuando las
  haya, habrá que quitarlas al maximizar.
- **Catorce reglas de la hoja de Windows hubo que acotar antes**: colgaban de `[data-barra="propia"]`
  sin nombrar su sistema, que era cierto mientras Windows fuera el único con barra propia. A GNOME se
  le habrían aplicado la banda de Windows y sus botones cuadrados.

## Verificación

**Lo que se comprobó, y con qué.**

- **El fuente de Wails 2.15.0**, no la memoria: `SetDecorated(!Frameless)` en `linux/window.go`, el
  `enableResize` de `linux/frontend.go` y el redimensionado por cantos y esquinas de su runtime
  (`runtime/desktop/main.js`), y `WindowIsTranslucent` en `pkg/options/linux`.
- **Una prueba de interfaz que mide la barra**: que el nombre cae centrado **sobre la barra lateral**
  y no sobre el contenido, que los tres botones miden lo mismo, que **ninguno se queda sin su
  círculo** y que van en orden pegados al canto, y que la capa no recibe clics.
- **Las 24 pruebas de Windows en verde** tras acotar sus catorce reglas, que es lo que dice que no se
  ha roto el sistema que ya funcionaba.
- **Dos guardianes nuevos en Go**: que toda variable que lee una hoja la escriba alguien —cazó un
  `--sutil` inventado **en esta misma hoja**, a los pocos minutos de escribirlo— y que cada regla de
  una hoja nombre su sistema, que es lo que impide que vuelvan las catorce.
- **Capturas de las dos temas**, miradas.

**Lo que no se ha comprobado, y sólo se ve en una máquina.** Que GTK esconda la barra de verdad; que
el arrastre y el redimensionado de Wails funcionen en GTK3; cómo queda la ventana sin sombra ni
esquinas; y si los glifos de los tres botones tienen el peso de los de Yaru. Aquí no hay entorno
gráfico: lo único que se puede ver es lo que pasa dentro del webview.

## Visto en su Ubuntu (2026-11-30, con la 2.80.2)

La ventana **abre, se mueve y se redimensiona**, el marco de GTK no se ve, los botones son los de
Yaru y el plegado ya no da el salto. O sea que lo que no se podía comprobar aquí funciona.

Lo que devolvió: **la sombra se veía «muy definida alrededor de la ventana»**. Y tenía dos causas, no
una. La primera, que **me la inventé**: filete al 12 %, desenfoque de 28 al 28 % y desplazada hacia
abajo, que es una sombra de tarjeta y no de ventana. La segunda, y la que de verdad la volvía dura:
**estaba recortada**. La de libadwaita se extiende **19 px** —desenfoque 14 más extensión 5— y el
margen del `body` era de 12, así que lo que se cortaba era **justo la parte difusa** y quedaba el
filete a la vista.

Ahora salen de su fuente (`src/stylesheet/widgets/_window.scss` de libadwaita), leída y no deducida:

```css
box-shadow: 0 0 14px 5px rgb(0 0 0 / 0.15),
            0 0 5px 2px rgb(0 0 0 / 0.1),
            0 0 0 1px rgb(0 0 0 / 0.05);
outline: 1px solid rgb(255 255 255 / 0.07);
outline-offset: -1px;
border-radius: 15px;
```

Con el margen a **20**. Y de paso confirmó dos cosas que ya hacíamos: que maximizada va sin radio,
sin sombra **y sin contorno** —libadwaita lo apaga igual en `.maximized`—, y que el filete exterior
es parte de la sombra y no un borde aparte.

**Lo vigila `TestElMargenDaParaLaSombraDeLaVentana`**, que compara los dos números entre sí: el
margen del `body` contra el alcance de la sombra de `.ventana`. Es la familia de «una regla en dos
listas», que aquí ya ha costado ocho veces, y lo que la cierra no es acordarse.

### Y subir el margen mueve la banda de agarre, que es lo que no se ve venir

Pasar el margen de 12 a 20 tiene una consecuencia que no es cosmética: **el canto de la ventana
deja de ser el canto que se ve**. Wails decide el redimensionado en su runtime JS midiendo desde el
borde del viewport con `borderThickness`, que **de serie son 6 px** —leído en
`internal/frontend/runtime/runtime_prod_desktop.js`, no supuesto—, así que la banda caería **entera
dentro del margen transparente** y a 16 px del borde visible: la ventana se agarraría por el aire y
no por donde se ve. Con el margen a 12 ya pasaba, más cerca, y el cliente no lo notó.

Lo pone al día `ventana.ajustarBandaDeRedimensionado()`, que **lee el margen de verdad**
(`getComputedStyle(document.body).paddingLeft`) en vez de repetir el número: son dos cosas que
tienen que concordar y esa familia ya ha costado ocho veces aquí. Suma cuatro para poder agarrar
también justo por dentro del canto, como hace GTK con la suya, y maximizada vuelve sola a los 6
—porque ahí el margen es cero y una banda de 24 se comería una franja del contenido pegada al borde
de la pantalla—. Va **en la misma función** que apunta `data-maximizada`, porque el margen decide las
dos cosas y lo que se escribe por separado se olvida por separado.

Lo vigila «la banda de agarre llega al canto que se ve, no al del aire», que finge **sólo la perilla
de Wails** —`enWails()` mira `window.go`, que no se toca— y afirma **la relación**: que la banda pase
del margen. Comparar contra un 24 se caería solo en cuanto cambiara la sombra. Mutada quitando la
llamada: roja, esperando más de 20 y recibiendo 6.

### Y el marco queda cerrado: visto en su Ubuntu (2026-11-30, con la 2.80.3)

Lo que esta ficha decía que no se podía comprobar aquí **está comprobado**, y era todo lo que le
quedaba: GTK **no dibuja ninguna barra** —la ventana abre con una sola, la nuestra—, **el arrastre y
el redimensionado de Wails funcionan en GTK3**, las esquinas y la sombra se ven como las de
cualquier ventana de GNOME, y los glifos de los tres botones son los de Yaru. Sus palabras: «ahora
está perfecto».

Lo único que hizo falta corregir sobre la 2.80.2 fue la sombra, y está arriba. **No se agarra «en el
aire»**, que era el riesgo que esta ficha dejó apuntado al subir el margen.
