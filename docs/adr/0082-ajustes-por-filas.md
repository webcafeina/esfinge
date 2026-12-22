# 0082 · Ajustes, por filas: General, la bóveda en tres tarjetas y los canales sin tripas

2026-12-16 · Aceptada · Tanda D (plan del rediseño de la ventana)

## Contexto

Ajustes se auditó con datos dentro por primera vez (`docs/rediseno-ventana.md`, Tanda D): siete cosas
torcidas y seis preguntas. Se le enseñaron en la galería de la ronda 10, una candidata por pregunta, y
el cliente contestó el 2026-12-16: **«me quedaría con todas»**.

## Decisión

1. **Lo torcido, derecho.** En macOS las filas llevan 14 de relleno, el de la prosa de su tarjeta, y el
   bloque va sin borde. «Quitar» va a la derecha en los cuatro sistemas.
2. **El nombre de la pestaña no se repite** como título debajo. Navegador y Agentes lo conservan
   porque ahí vive su interruptor.
3. **Touch ID cuenta lo suyo dentro de su fila**, en una frase. Lo que obliga la ADR 0044 —protege de
   quien se sienta delante, no de un programa— **se aprieta y no se quita**.
4. **La bóveda son tres tarjetas**: lo que se ajusta, lo que se hace una vez («Traer y exportar») y
   borrarla, que sale de dentro de «Contraseña maestra».
5. **«General» sustituye a Apariencia y Actualizaciones**, es la primera y es donde abre. Lleva también
   «Acerca de», con la atribución de los iconos (ADR 0070). **Se van de Ajustes la marca y la firma**,
   que estaban en Cuenta: matiza la ADR 0021, que las ponía aquí.
   **Matizado el 2026-12-22** ([ADR 0090](0090-windows-ajustes.md)): en Windows «Acerca de» lleva **el
   icono de la aplicación**, que es el de la ventana de cualquier programa de allí; en macOS, GNOME y KDE
   sigue fuera. Y la versión y «Buscar ahora» pasan a esa ficha en los cuatro.
6. **En Navegador y Agentes, lo que se lee una vez va detrás de un botón**: cómo se conecta un programa
   y por dónde escucha el canal. **Lo que está yendo mal, no**: que ningún navegador lo sepa o que la
   ruta no sea fija sigue a la vista. El registro va en su tarjeta, en dos renglones por apunte.
7. **La cuenta, en filas** como todo lo demás.

Todo es `TarjetaAjuste`, que ahora admite nota **y** aviso, un control compuesto (`.mandos`) y `elemento`,
para una cosa de una lista. El marcado es de los cuatro sistemas.

**Lo que se decidió al escribirlo, y puede cambiar:**

- **El porqué de un apunte que no aprobó nadie sale al dejar el puntero encima.** La fila dice sólo «No
  la aprobó nadie», como en la maqueta; la ADR 0058 lo quería escrito.
- **En KDE, los equipos y el registro son una lista y no un formulario**, sin dos puntos tras el nombre.
- **Touch ID no se deja pulsar con la bóveda cerrada** y dice por qué, en lugar de fallar al pulsarlo.

## Alternativas descartadas

- **Dejar Apariencia y Actualizaciones sueltas**: dos pestañas para un desplegable, un interruptor y un
  botón.
- **Esconder también los avisos de los canales** detrás de «Detalles…»: son estado, no configuración.

## Consecuencias

- Las maquetas de la ronda 10 se escribieron sobre la pantalla de antes y ya no se pueden rehacer tal cual.
- El texto que avisa de la contraseña del Mac es uno solo (`avisoDelSistemaAlGuardar`), así que también
  se acortó en la bóveda y al abrirla.

## Verificación

**Comprobado** (2026-12-17): `make comprobar` y `make e2e`, en verde. Capturas con datos miradas en los
cuatro sistemas, en claro y en oscuro, y macOS también a 760. `e2e/ajustes.spec.ts` mide los controles en
los cuatro, con **seis mutaciones y las seis rojas**. El rojo de «Borrar…» sobre el fondo de un botón era
una pareja sin medir: cumple en los cuatro sistemas, con 4,59 como peor caso. En la base no cumpliría, y
la prueba lo dice.

**Vista en su Mac** el 2026-12-17 con la 2.90.0: «todo parece perfecto».
