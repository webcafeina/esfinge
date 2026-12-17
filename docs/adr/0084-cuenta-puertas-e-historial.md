# 0084 · La cuenta por pasos, la bóveda cerrada como puerta y el historial por días

2026-12-17 · Aceptada · Tanda F (plan del rediseño de la ventana)

## Contexto

La cuenta, las puertas, el historial y la banda de versión se auditaron con veintidós escenas de mentira
(`docs/rediseno-ventana.md`, Tanda F). Se le enseñaron siete propuestas en la galería de la ronda 12 y el
cliente contestó el 2026-12-17: **«me quedo con todo»**.

## Decisión

1. **Lo torcido, arreglado**: las notas despegadas de su campo; el campo de la bóveda cerrada, con ojo y con
   el cursor puesto al llegar; el botón ya no dice «Abriendo…» mientras se espera la huella; vaciar el
   historial pide dos clics; la versión ya descargada se puede dejar para «Luego»; e Intro sirve en todos los
   pasos de la cuenta.
2. **La bóveda cerrada es una puerta**: centrada, con la marca grande —o la huella, si la hay—, un campo y
   un botón. Los minutos y la ruta del fichero se quitan de ahí, y **la ruta pasa a Ajustes → Bóveda**.
3. **La cuenta, una cosa por pantalla**, con sus tres pasos arriba: correo, código y contraseña. Al
   recuperar: correo, clave y contraseña.
4. **La bienvenida compara en una tabla**: las dos opciones contestan a lo mismo en la misma línea.
5. **Crear la bóveda son dos pasos que se dicen**, y la clave de recuperación va en grande y por grupos.
6. **El historial, por días**, con el nombre en una línea y a la derecha qué y a qué hora.
7. **La banda de versión va teñida del oro** y dice qué cambia antes de bajarla. En Windows y en GNOME
   conserva el gris de los avisos de sus sistemas.

**Lo que se decidió al escribirlo, y puede cambiar:**

- **El código se comprueba al final**, en la misma llamada que crea la cuenta. Si estaba mal, se
  vuelve a su pantalla con el error puesto; igual con la clave al recuperar.
- **Una contraseña de la bóveda que no llega a «Buena»** abre un paso más para poner otra, sin cambiar de
  número: sigue siendo el paso de la contraseña.
- **La clave de recuperación va de cuatro en cuatro** y no de tres como en la galería: son siete grupos y de
  tres quedaba uno solo. Al seleccionarla con el ratón sale entera y en una línea.
- **«Abrir» se oye «Abrir la bóveda»**, para quien no ve lo que hay alrededor.

## Alternativas descartadas

- **Comprobar el código en cuanto se escribe**: haría falta una ruta nueva en el servidor de cuentas
  solo para eso.
- **La clave en rejilla**: era lo natural y, al seleccionarla, la copiaba partida en ocho líneas.
- **La banda en oro también en Windows y GNOME**: allí un aviso así es gris, y la ADR 0020 manda.

## Consecuencias

- Quien busque dónde está su bóveda tiene que ir a Ajustes.
- Las condiciones y la privacidad siguen a la vista en todos los pasos de crear la cuenta.
- Las maquetas de la ronda 12 se escribieron sobre la pantalla de antes y ya no se pueden rehacer tal cual.

## Verificación

**Comprobado** (2026-12-17): `make comprobar` en verde y `make e2e` con **467 en verde y ninguna roja**. Después
solo se cambió la frase del segundo paso de recuperar, y se repitieron las pruebas de la cuenta, la
recuperación y estas pantallas. La cuenta se ha creado, recuperado y vuelto a abrir contra el servidor de
cuentas de verdad, en local.

Las pruebas nuevas (`frontend/e2e/tanda-f.spec.ts`), **mutadas de dieciséis formas y rojas las dieciséis**. El
texto de la banda sobre el oro diluido está medido en `internal/tema`. Capturas miradas en los cuatro
sistemas, en claro y en oscuro.

**No comprobado**: la ventana de verdad, en ningún sistema. Que Touch ID y Windows Hello dejen el cursor en la
contraseña al cancelarlos se ha probado con un llavero de mentira.
