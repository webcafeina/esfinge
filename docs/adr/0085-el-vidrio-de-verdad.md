# 0085 · El vidrio de verdad en los controles de macOS

2026-12-17 · Aceptada · Tanda G (plan del rediseño de la ventana)

## Contexto

La hoja de macOS imita el vidrio: relleno casi opaco, desenfoque, un filo claro y una sombra. Le falta la
refracción, que con CSS no se puede hacer. WebKit trae una propiedad suya,
`-apple-visual-effect: -apple-system-glass-material`, que pinta debajo de un elemento **el material del
sistema**. Viene apagada, detrás de una preferencia privada de `WKPreferences`. Apolo la usa desde su
v0.14.1 y el cliente la vio bien en su Mac.

`vidrio_darwin.go` ya dejó a Esfinge sin arrancar una vez (2.9.1) y aquí no se puede ejecutar. El encargo
era ése: que lo peor que pueda pasar sea que no haya vidrio.

## Decisión

1. **Go enciende la preferencia** (`vidrio_controles_darwin.go`) si existe `NSGlassEffectView` —macOS 26 o
   posterior— y si WebKit contesta que la tiene. Lo primero de `OnStartup`, en el hilo de la ventana y dentro
   de un `@try`.
2. **La interfaz pregunta antes de pintar** y Go espera esa respuesta medio segundo como mucho. Lo que no
   contesta es un no.
3. **Con un sí, se añade `vidrio-macos.css`.** Va aparte porque WebKit descarta la propiedad si lee la hoja
   antes de que la preferencia esté encendida.
4. **El vidrio sustituye a la imitación y a nada más**: la cápsula de plegar, «Salir del proyecto» y las
   burbujas del interruptor y del deslizador mientras se pulsan.
5. **La imitación se queda entera como reserva.** La hoja va dentro de un `@supports`: si un macOS retira la
   propiedad, no se aplica nada.
6. **Con un tema distinto del que tiene el Mac, la imitación.** El material sale del tema del equipo y se
   pintaría del otro color: el mismo trato que la barra lateral (ADR 0068).

## Alternativas descartadas

- **`NSGlassEffectView` nativas colocadas detrás de la página**: habría que moverlas con cada cambio de
  tamaño y cada animación. Apolo lo probó para la ventana entera y lo retiró.
- **Que la ventana siga al tema elegido** (`NSWindow.appearance`), que arreglaría también la barra lateral: es
  más código que aquí no se puede ejecutar, y toca algo que ya funciona.
- **Ponerle vidrio a más piezas**: en macOS 27 el vidrio es de los controles que flotan, no del contenido.

## Consecuencias

- Es API privada. Vale porque Esfinge no va a la Mac App Store, y puede dejar de existir en cualquier versión.
- **Encender la preferencia cambia más que el vidrio**: con el Mac en oscuro, lo que WebKit pinta por su
  cuenta —selección, barras de desplazamiento, menús de los desplegables— pasa a ser oscuro.
- `ESFINGE_SIN_VIDRIO` apaga también esto.

## Verificación

**Comprobado** (2026-12-17): compila en macOS, Windows y Linux. **En macOS 15 arranca**, contesta que no hay
vidrio y se ve la imitación: lo mira «Arranca · macOS 15», un trabajo nuevo de `compilar.yml` que abre la
aplicación de verdad, comprueba que sigue viva y guarda una captura (`herramientas/arranca-en-mac.sh`).

Las dos hojas se comparan pieza a pieza (`internal/tema/vidrio_test.go`) y lo construido lleva la propiedad con
su `@supports` (`vidrio-aparte.mjs`, dentro de `pnpm run build`). Quince mutaciones, las quince rojas. Con
WebKit pintando lo suyo en oscuro sobre el tema claro, en once pantallas no cambió ningún texto ni fondo
—simulado en Chromium con `color-scheme`, solo en claro y sin abrir una entrada—.

**Y en macOS 26 se enciende** (2026-12-18, pasada 50148801094 de «Compilar»): «Arranca · macOS 26» en verde,
el rastro dice `vidrio de los controles = 1` y `Plataforma()` contesta `"vidrioControles":true`. **Y se ve**: en
la captura, la cápsula de plegar es translúcida, con su canto de luz y la sombra amplia que pone el sistema; en
la de macOS 15, al lado, es la imitación —blanca maciza con la sombra dibujada—. Las dos capturas se compararon
ampliando el mismo recorte, no a ojo sobre la ventana entera.

**Y la salida de emergencia abre** (pasada 50253534218): con `ESFINGE_SIN_VIDRIO=1`, en macOS 26 la aplicación
arranca, pinta y contesta `0` —nadie ha pedido el vidrio—, con la barra lateral opaca y la cápsula de imitación.
Hasta ese día no se había abierto nunca así en macOS 26, y es lo que se le diría a alguien si el vidrio diera
guerra. Lo mira ya «Compilar» en cada pasada.

**Y no arranca más lento.** La primera pasada dejó la duda: de `OnStartup` a `OnDomReady`, 3,9 s en macOS 26
contra 2,1 s en macOS 15, con una sola muestra de cada y las dos en frío. Abriéndola tres veces seguidas en la
misma máquina de macOS 26: **4,4 s** la primera, con vidrio y en frío; **2,9 s** sin vidrio; **2,2 s** otra vez
con vidrio. O sea que lo que costaba era el primer arranque de una máquina recién creada, no el material. Es una
muestra de cada, no una medición fina: dice que no hay una diferencia que se note, no cuánta hay.

**Las puertas enteras sobre la rama** (2026-12-18): `make comprobar` en verde y `make e2e` con 477 pasadas, 29
saltadas y ninguna roja. La primera pasada de `make comprobar` cayó en `servidor/`, que esta tanda no toca, por
dos causas distintas: una prueba del freno por IP que dependía del segundo en que arrancaba —arreglada— y plazos
vencidos con la máquina cargada —en `deuda.md`—.

**Publicada en la 2.93.0** (2026-12-18).

**Y visto en su Mac** (2026-12-18, con la 2.93.0 ya actualizada, con sus palabras: «Creo que se ve bien»). Es un
visto bueno de conjunto: **no dijo qué miró**, así que las burbujas al pulsar —el interruptor y el deslizador—
y el tema oscuro siguen sin constar por su nombre.
