# ADR 0077 · La barra lateral va por grupos, y la bóveda personal se llama «Personal»

**Fecha:** 2026-12-10 · **Estado:** aceptada

## Contexto

Primera decisión de producto de la Tanda A del rediseño (ADR [0076](0076-el-metodo-del-rediseno-de-la-ventana.md)),
y la que condiciona al resto: la barra lateral sale en el 100 % de las capturas, así que ninguna
otra pantalla se puede juzgar hasta que ella esté quieta.

Lo que había eran **seis filas seguidas** —Cifrar, Descifrar, Generar, Bóveda, Proyectos,
Historial— más MCP y Ajustes al pie. Ocho destinos en una lista plana, sin decir en ninguna parte
qué parte del programa es cada cosa: la que guarda secretos y la que cifra un fichero suelto se
leen igual.

Se le enseñaron **cuatro candidatas** en una galería, cada una contestando una pregunta distinta y
cada una con su pega escrita al lado: la bóveda primero, cabeceras de grupo, Cifrar y Descifrar en
una sola fila, y el título de la barra de herramientas diciendo qué miras. Eligió **las cabeceras**.

La pega de esa candidata estaba en la propia captura y él la señaló antes de que se le ofreciera
nada: **el grupo se llamaba «Bóveda» y justo debajo había una fila que también se llamaba
«Bóveda»**. Se le enseñaron cuatro nombres —Bóvedas (con la fila renombrada), Tus bóvedas, Lo
guardado, Tus datos— y eligió el primero.

Y mirando esa misma captura salió **un error de la maqueta que no era de diseño**: el Historial
estaba en el grupo de las bóvedas. Esa pantalla registra lo que hacen Cifrar y Descifrar, y **la
bóveda no escribe en ella nunca** —regla absoluta del proyecto: `credenciales-dashlane.csv` ahí
sería una señal de tráfico apuntando a lo que alguien acaba de exportar en claro—.

## Decisión

**Dos grupos con cabecera**, en este orden:

- **Bóvedas** — Personal, Proyectos.
- **Herramientas** — Cifrar, Descifrar, Generar, Historial.

Y al pie, como estaban, MCP y Ajustes, que no son secciones sino configuración.

**La fila de la bóveda personal se llama «Personal»**, no «Bóveda». El grupo es el que dice que
esto son bóvedas, y dentro están la tuya y las de proyecto: es exactamente como funciona el
producto desde la ADR [0050](0050-varias-bovedas.md), y **es la única de las cuatro
opciones que quita la repetición del todo** en vez de disimularla.

Con ello, **el nombre accesible de ese botón pasa a ser «Personal»**, que es el coste que se aceptó
sabiéndolo: una pila de pruebas de interfaz localizaba la sección por «Bóveda». Son veintinueve
sitios, mecánicos.

Las cabeceras son **párrafos y no encabezados**: la barra lateral va antes que la barra de
herramientas en el marcado, así que un `h2` aquí quedaría por delante del `h1` del título y el
documento se leería al revés. **Sin mayúsculas forzadas**: macOS 27 las dejó, y en español una
versalita pierde la tilde según la letra.

Y van **en el marcado de los cuatro sistemas**, con su hoja en la base, porque el marcado es el
mismo en los cuatro (ADR 0064) y una hoja que no las vistiera dejaría un párrafo con la letra del
cuerpo en medio de la barra. Los números de la base son el suelo; cada sistema los afina en su
fase. En Windows, que es el único que pliega la barra a iconos, **la cabecera se esconde con el
rótulo**.

## Alternativas descartadas

- **Dejar la lista plana.** Es lo que había, y lo que hace que la pantalla donde viven las
  contraseñas de la empresa pese lo mismo que el generador.
- **«Tus bóvedas».** No tocaba ninguna fila, que era su gracia, y la palabra seguía saliendo dos
  veces, una encima de la otra.
- **«Lo guardado».** Describe sin nombrar, que es la familia del rótulo que él mismo eligió para el
  registro —«Lo que ha salido de la bóveda»—, y por eso seguiría valiendo el día que cuelgue de ahí
  algo que no sea una bóveda. Se descartó por vaga: no dice que esté cifrado ni de quién es.
- **«Tus datos».** Exacta —desde la ADR [0047](0047-los-datos-personales.md) ahí dentro
  hay cosas que no son secretos— y la palabra más gastada que hay.
- **«Tus secretos».** **No llegó a la galería**, y conviene que quede escrito por qué: era la que
  mejor sonaba y **dejó de ser verdad el 2026-09-29**, con la 0047. Ahí dentro hay contraseñas,
  pero también el nombre, el teléfono y la dirección de una persona.
- **Renombrar el grupo en vez de la fila** —«Almacén», «Contenido»— para no tocar el nombre
  accesible. Es ahorrarse veintinueve sustituciones mecánicas a cambio de un rótulo peor para
  siempre.

## Consecuencias

- **La primera fila ya no es por donde abre la aplicación.** El programa sigue abriendo en Cifrar,
  que ahora está en el segundo grupo. No es incoherente —se abre en una herramienta y la bóveda se
  abre cuando se quiere—, pero es una decisión que **nadie ha tomado todavía**, y está apuntada en
  `rediseno-ventana.md`.
- **El título de la barra de herramientas sigue diciendo «Bóveda»** mientras la fila dice
  «Personal». También está apuntado: la candidata que tocaba el título es otra, y no se eligió.
- **Dos filas de alto menos** para el contenido de la barra. Con ocho destinos sobra sitio; el día
  que haya que plegar algo, esto ya dice por dónde cortar.
- **El nombre accesible cambia**, así que cualquier prueba o guion que busque la sección por
  «Bóveda» deja de encontrarla. Es un cambio ruidoso y de una vez: se rompe entero o no se rompe.

## Verificación

- **Las cuatro candidatas se retrataron contra el hoy**, en tres pantallas y los dos temas, con la
  aplicación de verdad y su Go detrás: la hoja se inyecta después de cargar y el guion corre sobre
  el DOM ya pintado, así que nada experimental entró en `sistema-macos.css` antes de que él
  eligiera. Las galerías están publicadas.
- **El recorrido afirma que cada candidata cambia el DOM**, comparando antes y después de
  aplicarla, porque una que no enganche daría una captura idéntica a la de hoy y se estaría
  decidiendo sobre algo que no está.
- La tanda de interfaz entera, los cuatro sistemas, en los dos temas.
- **Y hasta el 2026-12-16 no lo vigilaba ninguna prueba**: ni los grupos, ni qué fila va en cada uno,
  ni que la aplicación abra en Personal, ni el título. Lo hace «la barra lateral va por grupos y se
  abre en Personal», mutada tres veces —Historial con las bóvedas, abrir en otra sección, otro
  antetítulo— y roja las tres.
- **Lo que no se ha comprobado**: cómo se lee esto en un Mac de verdad, que es de la lista de
  siempre; y **cómo suenan las dos cabeceras en un lector de pantalla**, que aquí no hay ninguno.
