# El rediseño de la ventana, empezando por macOS

Lo que la galería tiene que enseñar, tanda por tanda. **Esto no es deuda** —no hay nada roto en la
mayoría— sino **lo que hay que decidir**, que es otra cosa: la deuda se arregla y esto se elige.
Lo que sí está roto va a [deuda.md](deuda.md) y aquí se nombra con un enlace.

El plan, las decisiones ya tomadas con el cliente y el porqué de cada tanda están en la ADR del
método. Aquí sólo se acumula **lo que se ha visto mirando capturas de verdad**, con la fecha, para
que llegue entero a la galería en vez de perderse en una conversación.

## Cómo se apunta

Cada hallazgo dice **qué se ve** y **qué hay que decidir**, en ese orden. Lo que se vea y no se
entienda se apunta igual: una pregunta sin respuesta es más útil que una respuesta inventada.

---

## Tanda A · El marco, la escala y la herencia

**La primera fila ya no es por donde abre la aplicación.** (2026-12-10, al implementar la ADR
[0077](adr/0077-la-barra-lateral-por-grupos.md).) La barra lateral pasa a tener «Bóvedas» arriba
—Personal, Proyectos— y «Herramientas» debajo, y el programa sigue abriendo en **Cifrar**, que
ahora está en el segundo grupo: al arrancar, lo marcado está en medio de la barra y lo primero que
se lee no es donde estás. No es incoherente —se abre en una herramienta y la bóveda se abre cuando
uno quiere— pero **nadie lo ha decidido**: el orden lo cambió el agrupamiento, no una elección
sobre por dónde entrar. **A decidir:** si al arrancar se va a la bóveda, si se queda en Cifrar, o
si se recuerda la última sección.

**Y el título sigue diciendo «Bóveda» mientras la fila dice «Personal».** (2026-12-10, de lo
mismo.) La barra de herramientas no se tocó porque la candidata que la tocaba es otra y no se
eligió, así que ahora mismo la izquierda y el centro de la ventana llaman a esa pantalla de dos
formas distintas. **A decidir** con el hallazgo de aquí abajo, que es el mismo asunto: qué dice el
`<h1>` de la bóveda y qué dice en una ficha.

**El título de la ventana dice la sección, nunca qué estás mirando.** (2026-12-10.) En la ficha de
una credencial el `<h1>` sigue diciendo «Bóveda» y el nombre de la entrada va **en el cuerpo**, en
negrita pequeña, debajo de la fila de acciones. Pasa igual en la ficha de un dato personal y en la
de una red, así que es sistemático y no un olvido. Es **el mismo problema que ya se resolvió para
los proyectos** el 2026-10-02 —«con un proyecto abierto, el nombre del proyecto es el título»— y que
no se aplicó a las entradas. **A decidir:** si al entrar en una ficha el título pasa a ser la
entrada, con «Bóveda» de antetítulo, que es lo que hace macOS 27.

## Tanda B · La bóveda

**Decidido el 2026-12-11: la lista no se va al abrir una entrada** ([ADR
0078](adr/0078-la-lista-junto-a-la-entrada.md)). Se queda estrecha a la izquierda con la abierta
marcada, como Contraseñas de macOS. Lo eligió sobre capturas, con su pega delante —a 760 px no caben
las dos—. Escrito y en la aplicación.

**Y la segunda ronda, del 2026-12-11**, decidida también sobre capturas: **el buscador encima de la
columna** y **«Borrar» a la vista pero aparte**, con el trato destructivo que las hojas ya tenían
escrito. Las dos en la aplicación.

**De ahí salió un fallo de la primera ronda que no vio ninguna prueba**: la ficha sustituía a la
pantalla entera, así que con una entrada abierta no quedaban «Nueva», ni las clases, ni «Cerrar la
bóveda», ni traer, ni exportar — **y ninguna salida**, porque en macOS «← Volver» va escondido.
Arreglado: la ficha ocupa el sitio de la lista y no el de la pantalla. Está contado en la ADR 0078,
con lo que deja: lo encontró **recorrer el camino a mano**, no las 316 pruebas.

**Lo que sigue abierto de la Tanda B:**

**Las acciones de una entrada siguen en la cabecera de la ficha.** La maqueta de la primera ronda las
subía a la barra de la ventana, y eso **no es CSS**: esa barra la dibuja `App.tsx`, así que subirlas
exige un portal o levantar el estado y **las movería en los cuatro sistemas a la vez**. **A
decidir:** si se suben en los cuatro o si se queda así hasta que a cada sistema le toque su fase. La
mitad que corría prisa —que «Borrar» dejara de pesar lo mismo que «Editar»— ya está hecha.

**Las capturas se siguen sacando a 980 px y macOS abre a 1180.** (2026-12-11.) Desde la ADR 0078 el
tamaño de arranque es por sistema (`app.VentanaDe`) y el arnés de capturas tiene el ancho escrito a
mano en tres sitios, así que lo que se retrata **ya no es la ventana con la que ese sistema abre**:
la ficha sale en 444 px cuando de verdad mide 644. **A decidir:** si el recorrido pregunta el tamaño
en vez de escribirlo. Mientras tanto, cualquier galería de macOS enseña una ventana más estrecha que
la de verdad.

**«Traer de otro gestor» ocupa más pantalla que la bóveda.** (2026-12-10.) Con una entrada dentro,
la lista mide una fila de 40 px y debajo hay **doscientos** dedicados a una tarjeta de importación
—seis gestores, dos botones y tres párrafos— que se usa **una vez en la vida**. Es la pantalla
donde se vive, y lo que más ocupa es lo que menos se hace. **A decidir:** si eso se pliega en «Traer
de otro gestor…» una vez hay entradas, o si se va a Ajustes, o si sólo sale con la bóveda vacía.

**El código de un solo uso se enseña a la vista y la contraseña no.** (2026-12-10.) En la misma
tarjeta, «Contraseña» sale con puntos y un «Ver», y «Código de un solo uso» sale **en claro, sin
pedirlo**. Tiene defensa —todos los autenticadores lo hacen y el código caduca en 30 s— pero **no
hay ni una línea que lo diga**, y la ficha de la red wifi sí se tomó la molestia de escribir que
enseñar el QR «es la primera vez que Esfinge enseña un secreto sin que nadie lo pida», que mirando
esto no es verdad. **A decidir:** si se queda a la vista —y entonces se escribe por qué, como se
hizo con el QR— o si se tapa igual que la contraseña.

**Copiar está en unos campos y no en otros.** (2026-12-10.) En la ficha de una credencial, «Copiar»
sale en la contraseña y en el código, y **no** en el usuario ni en el sitio; en la de un dato
personal sale sólo en los campos ocultos, así que el correo y el teléfono **no se pueden copiar**.
Copiar el usuario es un gesto diario en un gestor de contraseñas. **A decidir:** si copiar es de
todos los campos o sólo de los secretos.

**Las tres acciones de la ficha pesan lo mismo, y una es borrar.** (2026-12-10; sigue abierto tras
la 0078, que sólo se llevó «Volver».) «Llevar a otra
bóveda», «Editar» y «Borrar» van en fila, con el mismo marco y el mismo tamaño, y «Volver» es otro
botón con marco al otro lado. En macOS 27 esto vive en la barra de herramientas, la destructiva se
separa o se mete en un menú, y volver es un chevron. **A decidir:** la anatomía entera de esa fila.

**La cuenta atrás del código lo dice dos veces.** (2026-12-10.) Una barra que ocupa media fila y,
debajo, «Vale 16 s más». **A decidir:** cuál de las dos se queda.

**La pestaña de clase activa no enseña su rótulo**, que sí es un fallo y está en
[deuda.md](deuda.md) con lo medido.

### Las capturas van a densidad 2 (2026-12-11)

**Este servidor pinta a densidad 1, y ahí se redondea a un píxel entero el filete de medio píxel**
con el que macOS dibuja un campo (ADR 0068). O sea que todas las capturas de esta fase han enseñado
cada línea **más gruesa de lo que es**, y sobre eso se estaba decidiendo el aspecto. Lo destapó una
pregunta del cliente —«el input debe ser el nativo de mac golden gate»— que se contestó **midiendo**:
24 de alto, radio 6 y letra de 13, el kit clavado, con el filete saliendo a 1 px.

No cambia ni una medida: `deviceScaleFactor` es cuántos píxeles de pantalla se pintan por cada píxel
de CSS, así que la disposición y las aserciones de geometría son las mismas. Lo que cuesta son
capturas de cuatro veces el peso.

**Y los primeros planos pasan de `scale: "css"` a `"device"`**: con `"css"` el recorte se vuelve a
bajar a 1x, o sea que el primer plano perdía el detalle **justo donde se mira el detalle**.

**Lo que sigue apartándose del kit, a propósito**: el color del filete. La paleta parte del gris de
Apple (`#8c8c8c`) y lo oscurece hasta cumplir 3:1 sobre su fondo, que es el suelo de la casa para una
línea; queda en `#777777`. **A decidir** si para esa línea se baja el umbral.

### La auditoría de pintura, mirando las pantallas (2026-12-11)

**El formulario de una entrada es lo único de la bóveda que sigue con la anatomía de la base**, y
se ve con el dato personal, que tiene catorce campos (ADR 0047). Cuatro cosas, en una captura:

- **Rótulo encima y campo debajo, catorce veces**, con **el mismo hueco** entre un control y el
  rótulo siguiente que entre un rótulo y su control: nada agrupa el dato con su nombre. Es
  literalmente lo que el cliente señaló en Windows —«los espaciados entre líneas de textos y
  elementos como inputs»— y el kit de macOS 27 contesta otra cosa (ADR 0068): rótulo a la
  izquierda, control a la derecha, fila de 42.
- **Nada separa un campo del siguiente.** El grupo existe —radio 10 y superficie gris— y dentro hay
  catorce cajas blancas seguidas.
- **Todos los campos miden lo mismo**: «Piso», «Puerta» y «Código postal» tienen 690 px para meter
  «3», «B» y cinco cifras. En macOS el ancho de un control es parte de lo que dice.
- **La dirección se lee como ocho cosas sueltas** entre la fecha de nacimiento y el teléfono,
  cuando es **un dato en nueve trozos**.

**Y la pista va debajo del campo**, así que queda más cerca del campo siguiente que del rótulo que
aclara. En el kit va debajo del rótulo, en 11.

**Y un defecto que salió al retratar la escena nueva**: en el editor, la pestaña **«Dato
personal» parte en dos líneas y se sale de la cápsula** del segmentado — la elegida mide más que
el carril y el texto desborda por abajo. Son seis clases en una fila de 470 px. Es el mismo
problema que en Windows costó la SelectorBar, y aquí no se ha mirado nunca. **A decidir** con la
ronda de pintura: si la fila se parte, si el rótulo se acorta o si ese control cambia de anatomía.

**Lo que está bien y no se toca**: la ficha. Es una tarjeta con filas y filetes, con las acciones
ya resueltas en la ADR 0078 de esta misma semana —`peligro` y el `order` de macOS—, así que
proponer ahí sería volver a discutir lo decidido.

**Lo que queda apuntado sin decidir**: en la lista, el usuario sale truncado («alvaro@w…») en la
columna estrecha de la ADR 0078. Puede ser correcto —es una lista maestra— o puede pedir dos
líneas. **A decidir** con la galería de la ronda 7 delante.

## Tanda C · Cifrar, Descifrar y Generar

**El medidor de fuerza sale también al descifrar**, felicitando a la clave equivocada. Es un fallo y
está en [deuda.md](deuda.md).

**El error va al final del formulario, lejos del campo que falló.** (2026-12-10.) En Descifrar con
la clave mal, el mensaje sale **debajo del botón**, a cuatro filas del campo de la clave y justo
debajo de las cinco barras verdes del medidor. **A decidir:** si el error se pega al campo, que es
lo que hace macOS.

**La frase de ayuda vive fuera de la tarjeta.** (2026-12-10.) «Hace falta la misma clave con la que
se cifró» flota sobre la tarjeta, sin fondo, entre el título y el formulario. **A decidir:** si eso
es antetítulo, pie de la tarjeta o no es nada.

### La auditoría de la Tanda C, mirando las pantallas a densidad 2 (2026-12-11)

**Todo mide 692 en Cifrar y en Descifrar**: el segmentado de dos opciones, el `textarea`, el campo de
la clave y el medidor de fuerza. Medido —no es que la columna no se tope, que se topa en 720 en las
cuatro pantallas—: es que **dentro de la tarjeta nada mide lo que pide su contenido**. Un campo de
clave de 692 px para veinte caracteres, y una píldora de «Texto» de 340 px. Al lado, en la bóveda, el
buscador mide 319 y su segmentado 342.

**La tarjeta no contiene casi nada de lo que la pantalla hace.** Fuera de ella quedan: la frase de
ayuda (arriba, flotando), el aviso de «si pierdes la clave…», **el botón de la acción** y, al
descifrar, **el error**. Dentro sólo están los campos.

**El error vive debajo del botón**, a cinco filas del campo que falló.

**Y el medidor de fuerza sale al descifrar**, diciendo «Excelente» justo encima del error que dice
que esa clave no es correcta. Ya estaba apuntado como fallo en `deuda.md`; verlo a densidad 2 lo
empeora: **felicita a la clave equivocada**.

**En Generar, «Letras y números» parte en dos líneas y se sale de su píldora.** Es el tercer sitio
donde el control segmentado rompe el rótulo —ya pasó con las clases de la bóveda—, y es el mismo
problema que en Windows costó cambiar la píldora por la SelectorBar de Fluent.

**Y los cuatro botones del resultado pesan lo mismo** salvo el primero: copiar, guardar, usar como
clave y generar otra, los cuatro seguidos y del mismo tamaño.

### La Tanda C, elegida y escrita (2026-12-14)

**Eligió las cuatro candidatas de la ronda 8**, y corrigió el nombre: «Cifrar **o** descifrar».
Está entero en la [ADR 0081](adr/0081-cifrar-o-descifrar.md). De lo que la auditoría de arriba dejó
apuntado, **queda cerrado**: los anchos, lo que la tarjeta contiene, el sitio del error, el medidor
al descifrar y el rótulo partido de Generar —este último **sólo en macOS**—.

**Queda abierto, sin decidir:**

- **Los cuatro botones del resultado pesan lo mismo.** Copiar, guardar, usar como clave y generar
  otra, seguidos y del mismo tamaño. No entró en ninguna candidata y nadie lo ha elegido.
- **El título de la pantalla.** Dice «Cifrar o descifrar» en las dos mitades, y el conmutador de
  debajo dice cuál es. Se lee bien en las capturas; si en el Mac se echa de menos saber dónde se
  está desde la barra, la alternativa es que el título diga la mitad activa.
- **El conmutador dentro o encima de la tarjeta.** En la galería iba encima; escrito, va dentro y
  arriba, porque la tarjeta pasó a contener la pantalla el mismo día.

**Lo que enseñó la combinación, que la galería no podía enseñar.** Cada candidata se retrató sola,
así que **las cuatro juntas no se habían visto nunca** hasta escribirlas. Dos cosas salieron de
ahí y de ningún otro sitio: que con la tarjeta conteniéndolo todo el conmutador de encima se
quedaba huérfano, y que el error «pegado» de una candidata hecha con CSS no es el mismo que el de
un párrafo dentro de un grupo con hueco. **Para la Tanda D: cuando elija más de una candidata, se
retrata la combinación antes de escribirla**, con sus `.css` y `.js` cargados a la vez.

## ~~La relectura de las Tandas A y B (2026-12-16)~~ — elegida y escrita el mismo día

**Eligió 1b, 2, 3, 4 y 5** sobre la galería de la ronda 9, y pidió que «Ver» y «Copiar» fueran
iconos. Está en las ampliaciones de las ADR 0078, 0079 y 0080. Lo de abajo es cómo se planteó.

Lo que no había quedado como se aprobó está arreglado (ADR 0078). Esto es lo otro: **gusto, y lo
decide él**.

1. **En la ficha, el rótulo y el dato pesan lo mismo.** «Usuario» y «alvaro@…» van en la misma letra
   y el mismo color, uno encima del otro, y hay que leer para saber cuál es cuál. Contraseñas de
   macOS pone el rótulo a la izquierda y el dato a la derecha, en una línea.
2. **El nombre de la entrada y su clase van demasiado separados.** «Credencial» está a 20 px del
   título, lo mismo que cualquier bloque de otro, y es su subtítulo.
3. **En el formulario, las notas van pegadas al campo** («AAAA-MM-DD», «Si el envío no va a tu
   nombre»), sin hueco.
4. **«Contraseña maestra y clave de recuperación» va 8 px más adentro** que todo lo demás de la
   pantalla, y es un enlace suelto al pie de donde se trabaja: como exportar y traer, podría ir a
   Ajustes → Bóveda.
5. **A 760 px, «Borrar» queda al lado de «← Volver».** Se apartó de «Editar» para que no hubiera
   nada pegado, y en estrecho le toca otro vecino.

## Tanda D · Ajustes

**Eligió las siete el 2026-12-16** y están escritas (ADR 0082). Lo de abajo es cómo
se planteó.

**«Apariencia» es la pestaña más vacía de las seis.** (2026-12-10.) Una tarjeta entera, con su
título, para un solo control segmentado de tres opciones; y encima de ella, ocupando más sitio, el
aviso de los iconos. **A decidir:** si esa pestaña existe o si el tema vuelve a otra.

### La auditoría (2026-12-16)

Se fotografiaron las seis pestañas **con datos dentro** —cuenta, equipos, permisos, registro—, que es
como no se habían mirado nunca: recién estrenada, media pantalla no existe.

**Fallos, que se arreglan sin preguntar** (candidata 1 de la ronda 10):

1. Las filas empiezan 4 px antes que los párrafos de su misma tarjeta, por la izquierda y por la derecha.
2. `.bloque` lleva borde y `.grupo` no, y en Cuenta salen juntos.
3. «Traer de otro gestor» y lo que despliega «Contraseña maestra» van 15 px más adentro que su tarjeta.
4. Entre el rótulo y la nota de una fila sobra hueco, y «Cambiar…» no está centrado en la suya.
5. En «Sitios en los que no se ofrece guardar», «Quitar» sale pegado al nombre y no a la derecha.
6. Notas pegadas: en «Tu servidor», al campo; en Agentes, al registro por arriba y por abajo.
7. 64 px antes de «Tus datos en el servidor», frente a los 20 de las demás.

**Lo que se pregunta** (candidatas 2 a 7): el título que repite la pestaña; los cinco renglones de Touch ID;
Bóveda mezclando ajustes, trámites y borrarlo todo; seis pestañas con dos casi vacías; las instrucciones y
la ruta del canal siempre a la vista en Navegador y Agentes; y la cuenta, la única con los botones debajo.

**Visto y sin candidata:**

- El aviso de los iconos (140 px) sale encima de las seis pestañas hasta contestarlo, y repite el ajuste de
  Bóveda. Es estado y no configuración, así que arriba está bien; lo que sobra es el tamaño.
- Tres nombres para lo mismo: «MCP» en la barra lateral, «Agentes» en la pestaña y «Agentes de IA» en la
  tarjeta. La fila «MCP» la pidió él.
- Con el canal del navegador apagado se sigue ofreciendo «Usar tus llaves de acceso».

## Tanda E · Proyectos y compartir

### La auditoría (2026-12-17)

Diez pantallas con datos dentro, que es como no se habían visto: proyectos de nombre largo, uno dormido y
uno archivado, dos personas y un servidor con acceso, una bóveda retirada y tres envíos en el buzón. Las
escenas están en `frontend/e2e/escenas-de-proyectos.ts`.

**Lo que no era de aspecto, arreglado ya:** archivar podía borrar la única copia, y lo archivado no se podía
recuperar desde la ventana (`deuda.md`, ADR 0051). Y el globo de «Salir del proyecto» decía que había que
teclear la maestra, que dejó de ser verdad el 2026-10-05.

**Fallos, que se arreglan sin preguntar** (candidata 1 de la ronda 11):

1. «La estás usando» y «Abierta hace 19 días» se parten en dos líneas.
2. El aviso de una bóveda retirada toca el borde de la tarjeta.
3. Las listas del buzón y de «Esperando» van en blanco con borde; las demás, en gris sin él.
4. En el buzón no se lee **qué bóveda se está aceptando** («Acceso a «Acad…»), y la huella se corta a mitad
   de un grupo.
5. «Borrarla para siempre» va en oro, como una acción cualquiera.
6. El título «Esperando» es mayor que el de la pantalla, y una frase empieza en minúscula.

**Lo que se pregunta** (candidatas 2 a 8): los enlaces que cortan el nombre en cada fila; el acceso
desplegado en medio de la lista, con el servidor dos veces; tres acciones de las que sólo se explica una;
«Personal» marcada estando dentro de un proyecto; tres bloques antes de la lista; un botón dorado por fila al
mover; y la huella, que es lo que hay que comparar y es la letra más pequeña.

**Visto y sin candidata:**

- El botón de confirmar la salida dice «Sí, salir y cerrar» y lo que hace es volver a la personal abierta.
- «Cerrar todo» y «Salir del proyecto» conviven dentro de un proyecto, uno en cada barra.
- La huella propia, en Ajustes → Cuenta, sigue en pequeño: en grande va donde hay que comparar la de otro.

### Lo que eligió (2026-12-17)

**Las ocho** («me quedo con todas»). Escritas en la [ADR 0083](adr/0083-proyectos-y-compartir.md).

## Tanda F · Cuenta, puertas e historial

Auditada el 2026-12-17 con las veintidós escenas de `frontend/e2e/escenas-de-puertas.ts`, en los cuatro
sistemas y los dos temas.

**Un fallo de verdad, ya arreglado aparte**: donde el marco lo dibuja Esfinge, la bienvenida y los asistentes
salían **sin botones de ventana**, y en Windows tampoco se podía mover. Y los enlaces legales iban en el azul
del navegador, que en oscuro no se lee.

**Eligió las siete propuestas y están escritas** ([ADR 0084](adr/0084-cuenta-puertas-e-historial.md)), con lo
torcido arreglado. Lo que sigue es cómo estaba.

**Lo que está torcido y no hace falta elegir:**

1. **Las notas tocan el campo** en los tres asistentes (0 px medidos), y el nivel de la contraseña, su barra.
2. **Con la bóveda cerrada, el cursor no está en el campo**: hay que pulsarlo antes de teclear la maestra. Es
   la pantalla que se ve cada día.
3. Ese campo es **el único de contraseña sin ojo** para destaparla.
4. **«Vaciar historial» borra todo con un clic**, sin segundo paso. Es lo único de la ventana que lo hace.
5. Bajada la versión nueva, **la banda no se puede cerrar**: solo queda «Instalar y reiniciar».
6. Mientras espera la huella, el botón de la contraseña dice «Abriendo…».

**Lo que se elige**, en la galería de la ronda 12 ([enseñada el 2026-12-17](https://claude.ai/artifact/5UTqnEUvWKkkMeWpW8sJzH),
`GALERIA_RONDA=12 make candidatas-macos`; una candidata por pregunta, ficheros `p1`…`p7`):

- La puerta de cada día va arriba a la izquierda, con tres notas que no son de ese momento.
- Crear la cuenta pide el código, la contraseña y repetirla a la vez; con una contraseña floja, el botón se sale
  de la ventana (790 px de 680 en Windows).
- La bienvenida tiene dos botones principales iguales y ocho viñetas.
- Crear la bóveda y apuntar la clave de recuperación son un formulario más, sin decir en qué paso se está.
- La clave de recuperación sale en una línea pequeña, y hay dos botones principales seguidos.
- El historial repite «Cifrado ·» en cada fila, con fechas sin agrupar y sin año.
- La banda de versión nueva va en la letra más pequeña de la ventana.
