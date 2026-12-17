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

(pendiente)
