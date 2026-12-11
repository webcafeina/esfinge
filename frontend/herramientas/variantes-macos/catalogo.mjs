/**
 * Las candidatas de la Tanda A, el marco.
 *
 * **Cada una contesta una pregunta distinta**, a propósito: una galería de cuatro
 * variaciones del mismo gesto no enseña el espacio de lo posible, enseña cuatro
 * veces la misma idea. Y **ninguna toca `sistema-macos.css`**: viven aquí hasta que
 * alguien elija, que es la regla del plan.
 *
 * El `.js` corre sobre el DOM ya pintado y es **la maqueta del marcado** que luego
 * se escribiría en `componentes.tsx`. Con hojas solas todas las candidatas saldrían
 * con la anatomía de hoy y se parecerían a hoy por construcción, que es lo que dijo
 * el cliente mirando la primera galería de la extensión.
 */
export const VARIANTES = [
  {
    id: "hoy",
    ronda: 0,
    titulo: "Hoy",
    pregunta: "El punto de partida.",
    porque:
      "Sale por el mismo camino que las demás, con los mismos datos: capturado aparte, se estaría " +
      "comparando una pantalla con otra cosa.",
  },
  {
    id: "a1-boveda-primero",
    ronda: 1,
    titulo: "La bóveda primero",
    pregunta: "¿Qué va arriba, lo que más se usa o lo que da nombre al programa?",
    porque:
      "Hoy la primera fila es Cifrar y la aplicación abre ahí, pero lo que se usa a diario es la " +
      "bóveda: la extensión, los agentes y el llavero giran alrededor de ella. Cifrar y descifrar " +
      "un fichero suelto es lo que era Esfinge en la 1.x. Esta pone Bóveda y Proyectos arriba, las " +
      "tres herramientas debajo, y baja Historial al pie, con MCP y Ajustes.",
    pega:
      "Cambiar el orden no cambia por dónde abre la aplicación, que sigue siendo Cifrar: o se mueve " +
      "también eso, o la primera fila y la primera pantalla dejan de ser la misma.",
  },
  {
    id: "a2-grupos",
    ronda: 1,
    titulo: "Con cabeceras",
    pregunta: "¿Ocho filas seguidas, o dos grupos con su nombre?",
    porque:
      "Es lo que hacen Finder, Mail y Ajustes de macOS en cuanto una barra lateral pasa de media " +
      "docena de filas: agruparlas y poner el rótulo del grupo en gris pequeño. Cuesta dos filas " +
      "de alto y a cambio dice en qué parte del programa estás.",
    pega:
      "El grupo se llama «Bóveda» y dentro hay una fila que también se llama «Bóveda». Se ve en la " +
      "captura y no se arregla con CSS: o el grupo se llama de otra forma, o la fila.",
  },
  {
    id: "a3-cifrar-unido",
    ronda: 1,
    titulo: "Cifrar y descifrar, una fila",
    pregunta: "¿Dos secciones para lo que es el mismo gesto al revés?",
    porque:
      "Son el mismo componente parametrizado y la misma pantalla: cambia el rótulo del campo y el " +
      "del botón. Juntarlas deja siete filas y un conmutador arriba, como el de Texto/Ficheros que " +
      "ya está dentro. Lo que se pierde: el atajo directo y que cada una se nombre en el menú.",
  },
  {
    id: "a4-titulo-de-la-ficha",
    ronda: 1,
    titulo: "El título dice qué miras",
    pregunta: "¿La barra de herramientas dice la sección o lo que tienes delante?",
    porque:
      "Dentro de una ficha el título sigue diciendo «Bóveda» y el nombre de la entrada va en el " +
      "cuerpo, en negrita pequeña. Es lo mismo que ya se arregló para los proyectos en octubre " +
      "—«con un proyecto abierto, el nombre del proyecto es el título»— y que no se aplicó a las " +
      "entradas. Esta lo lleva a la barra, con «Bóveda» de antetítulo.",
    pega:
      "El antetítulo sale **debajo** del nombre y en los proyectos sale encima, así que hoy habría " +
      "dos tratamientos para la misma pieza. Y la clase —«Credencial»— se queda huérfana en el " +
      "cuerpo, debajo de la fila de acciones.",
  },
  {
    id: "b1-bovedas",
    ronda: 2,
    titulo: "Bóvedas",
    pregunta: "¿Y si el grupo se llama en plural y la fila dice cuál es?",
    porque:
      "Es la única que quita la repetición del todo: el grupo son **las bóvedas** y dentro están la " +
      "tuya y las de proyecto, que es exactamente como funciona el producto desde la ADR 0050.",
    pega:
      "Renombra la fila a «Personal», y el nombre accesible de ese botón es **«Bóveda»** en una " +
      "pila de pruebas de interfaz y en la regla escrita de la barra lateral. Son un rato de " +
      "cambios mecánicos, pero hay que decidirlo sabiéndolo.",
  },
  {
    id: "b2-tus-bovedas",
    ronda: 2,
    titulo: "Tus bóvedas",
    pregunta: "¿Basta con el plural y el posesivo para que no se lea repetido?",
    porque:
      "No toca ninguna fila: el cambio es de una palabra. En plural y con posesivo, el grupo y la " +
      "fila se leen como cosas distintas.",
    pega: "La palabra sigue saliendo dos veces, una encima de la otra.",
  },
  {
    id: "b3-lo-guardado",
    ronda: 2,
    titulo: "Lo guardado",
    pregunta: "¿Y si el grupo no nombra la bóveda en absoluto?",
    porque:
      "Es la familia del rótulo que ya elegiste para el registro —«Lo que ha salido de la bóveda»—: " +
      "describe sin nombrar, y por eso sigue valiendo el día que cuelgue de ahí algo que no sea una " +
      "bóveda.",
    pega: "Es el más vago de los cuatro: «lo guardado» no dice que esté cifrado ni de quién es.",
  },
  {
    id: "b4-tus-datos",
    ronda: 2,
    titulo: "Tus datos",
    pregunta: "¿El nombre llano, sin vocabulario del producto?",
    porque:
      "Es exacto desde la ADR 0047: ahí dentro hay contraseñas, pero también el nombre, el teléfono " +
      "y la dirección de una persona. **«Tus secretos» no está entre las candidatas** por eso " +
      "mismo: era la que mejor sonaba y dejó de ser verdad el 2026-09-29.",
    pega:
      "«Datos» es la palabra más gastada que hay, y no distingue esto de cualquier otra pantalla " +
      "del programa.",
  },
  {
    id: "t1-el-nombre-de-la-boveda",
    ronda: 3,
    titulo: "El nombre de la bóveda",
    pregunta: "¿El título dice en qué bóveda estás, en vez de en qué sección?",
    porque:
      "Es **el tratamiento que ya aprobaste** el 2026-10-02 para un proyecto abierto —antetítulo " +
      "«Proyecto», nombre en el título—, aplicado a la personal. Y arregla que la izquierda diga " +
      "«Personal» y el centro «Bóveda».",
    pega:
      "No toca la ficha de una entrada: su nombre sigue en el cuerpo, en negrita pequeña debajo de " +
      "la fila de acciones, que es el hallazgo del que salió todo esto.",
  },
  {
    id: "t2-la-ficha-dice-la-entrada",
    ronda: 3,
    titulo: "La ficha dice la entrada",
    pregunta: "¿Y al entrar en una entrada, el título pasa a ser ella?",
    porque:
      "Lo que más se lee dice **qué estás mirando** y no en qué sección estás, que es lo que hace " +
      "macOS 27 y lo que ya se decidió para los proyectos. El antetítulo sigue diciendo de qué " +
      "bóveda es.",
    pega:
      "El título de la ventana cambia al entrar y al salir de cada entrada, así que la barra deja " +
      "de ser un sitio quieto.",
  },
  {
    id: "t3-la-ficha-dice-la-clase",
    ronda: 3,
    titulo: "La ficha dice la clase",
    pregunta: "¿Y si el antetítulo es la clase en vez de la bóveda?",
    porque:
      "Gana algo que las otras dos no: **la clase deja de estar huérfana en el cuerpo**. Hoy " +
      "«Credencial» sale suelto debajo de la fila de acciones y se lee como un rótulo perdido.",
    pega:
      "Se pierde de vista en qué bóveda estás justo cuando estás mirando un secreto, que es el " +
      "momento en que más importa. La barra lateral lo sigue diciendo.",
  },
  {
    id: "b5-al-lado",
    mirar: {
      ficha: "La lista **sigue a la vista** a la izquierda, con la entrada abierta marcada. Ya no hay «Volver»: las acciones se han ido arriba, a la barra.",
      editor: "Lo mismo al editar: la lista no se va, así que nunca se pierde de vista dónde estás.",
    },
    ronda: 4,
    titulo: "La lista y la ficha, al lado",
    pregunta: "¿Una entrada es una pantalla, o es un panel junto a la lista?",
    porque:
      "Es lo que hace Contraseñas de macOS, y Mail, y Contactos: la lista se queda a la vista y la " +
      "ficha ocupa el resto. Mirar una entrada deja de ser irse de la lista, así que pasar de una a " +
      "otra es un clic en vez de tres, y desaparece el botón «Volver». Las acciones suben a la barra " +
      "de herramientas, que es donde van cuando la ficha es un panel y no una pantalla.",
    pega:
      "La columna cuesta 232 px de los 740 que quedan tras la barra lateral, así que la ficha se " +
      "queda en 500 y el formulario de catorce campos de un dato personal entra más apretado. Y a " +
      "760 de ancho, donde ya se pliega la barra lateral, no caben las dos: hace falta decidir qué " +
      "pasa ahí.",
  },
  {
    id: "b6-editable-en-el-sitio",
    mirar: {
      ficha: "Los valores **son campos**, y «Editar» ha desaparecido de la fila de acciones.",
      editor: "**Es la misma ficha**: esta candidata no tiene segunda pantalla. Compárala con la de al lado, que es el formulario de hoy.",
    },
    ronda: 4,
    titulo: "La ficha se edita en el sitio",
    pregunta: "¿Hacen falta dos pantallas para ver y para cambiar?",
    porque:
      "Hoy la ficha y el editor enseñan lo mismo con dos anatomías distintas, y cambiar una letra " +
      "son cuatro pasos: Editar, cambiar, Guardar, Volver. Aquí los valores son campos desde el " +
      "primer momento y lo escrito se guarda al salir del campo, como en Contactos. Se va una " +
      "pantalla entera del producto y con ella «Editar».",
    pega:
      "**En un gestor de contraseñas tocar sin querer cambia un secreto**, y el historial de " +
      "contraseñas anteriores existe justamente porque eso pasa. Y sin «Guardar» no hay un momento " +
      "en el que se decida: lo que se escribe, está escrito.",
  },
  {
    id: "b7-acciones-arriba",
    mirar: {
      ficha: "Arriba a la izquierda, **el chevron** pegado al título en vez del botón «Volver»; arriba a la derecha, las acciones, y **«Borrar» ya no está**: se ha ido al «···».",
    },
    ronda: 4,
    titulo: "Las acciones, en la barra",
    pregunta: "¿Y si lo que sobra no es la pantalla, sino su cabecera?",
    porque:
      "La conservadora: una entrada sigue siendo una pantalla y lo que cambia es dónde están sus " +
      "acciones. Volver pasa a ser el chevron de macOS pegado al título, lo que no destruye nada se " +
      "queda a la vista en la barra de herramientas, y **«Borrar» se va a un menú «···»** en vez de " +
      "pesar lo mismo que «Editar». Sirve para separar las dos preguntas: si gana ésta, la ficha se " +
      "queda donde está.",
    pega:
      "No arregla lo que de verdad cuesta —que ver y cambiar sigan siendo dos pantallas con el mismo " +
      "contenido— y mete un menú, que es un sitio donde esconder cosas y la puerta por la que luego " +
      "entran otras tres.",
  },
  {
    id: "c1-buscar-en-la-columna",
    ronda: 5,
    titulo: "Buscar, encima de la lista",
    pregunta: "¿Dónde se busca mientras hay una entrada abierta?",
    mirar: {
      ficha: "El campo de buscar, **encima de la columna**, con su mismo ancho. Hoy ahí no hay nada: el buscador se fue con la lista ancha.",
    },
    porque:
      "Es donde vive en Contraseñas de macOS, y no se va nunca. Desde que la lista se queda al lado, " +
      "buscar es lo único que sigue obligando a cerrar lo que estás mirando: hoy el campo y las ocho " +
      "pestañas de clase desaparecen al abrir una entrada.",
    pega:
      "Esa columna mide 232 px, así que el campo es estrecho y **las pestañas de clase no caben ahí**: " +
      "o se quedan fuera mientras hay algo abierto, o hay que decidir qué pasa con ellas.",
  },
  {
    id: "c2-buscar-en-la-barra",
    ronda: 5,
    titulo: "Buscar, en la barra de la ventana",
    pregunta: "¿Y si buscar no es cosa de la lista, sino de la ventana?",
    mirar: {
      ficha: "El campo arriba del todo, **en la barra de herramientas**, a la derecha del título.",
    },
    porque:
      "El otro sitio donde macOS lo pone en una ventana unificada. Buscar deja de depender de qué " +
      "columna se esté mirando y está siempre en el mismo sitio, abierta una entrada o no.",
    pega:
      "**No es CSS.** Esa barra la dibuja `App.tsx`, así que llevarlo ahí exige un portal o levantar el " +
      "estado, y entonces aparece **en los cuatro sistemas a la vez** — Windows, GNOME y KDE estrenarían " +
      "un buscador en su barra sin haberlo visto. Es la misma cuenta que dejó las acciones donde están.",
  },
  {
    id: "d1-borrar-en-un-menu",
    ronda: 5,
    titulo: "Borrar, en un menú «···»",
    pregunta: "¿Cómo deja «Borrar» de pesar lo mismo que «Editar»?",
    mirar: {
      ficha: "La fila se queda con **«Llevar» y «Editar»**, y aparece un tirador «···» al final. «Borrar» ya no está a la vista.",
    },
    porque:
      "Lo que hace macOS cuando una acción no se puede deshacer de un clic: sale de la fila y se mete " +
      "donde hay que ir a buscarla. Las dos que quedan son las que se hacen a diario.",
    pega:
      "Un menú es **un sitio donde esconder cosas**, y la puerta por la que luego entran otras tres. Y " +
      "aquí borrar sí se deshace —va a la papelera treinta días (ADR 0026)—, así que esconderlo puede " +
      "estar protegiendo de algo que no es tan grave como parece.",
  },
  {
    id: "d2-borrar-aparte",
    ronda: 5,
    titulo: "Borrar, a la vista pero aparte",
    pregunta: "¿Y si lo que sobra no es el botón, sino que esté en el mismo grupo?",
    mirar: {
      ficha: "«Borrar» se va **al otro extremo de la fila**, sin marco y en rojo; «Llevar» y «Editar» se quedan juntas a la derecha.",
    },
    porque:
      "Sigue donde se encuentra —no hay que descubrir ningún menú— y deja de leerse como la tercera " +
      "opción de una lista de tres. **No estrena ningún estilo**: usa el botón destructivo que la hoja " +
      "de macOS ya tiene —relleno gris y la palabra en rojo, que es el peligro en macOS— y que en la " +
      "ficha de una entrada no usaba nadie.",
    pega:
      "Deja **una fila con dos centros**: uno a cada extremo. Y «Borrar» sigue siendo un botón con " +
      "relleno, así que pesa menos que hoy pero no poco.",
  },
  {
    id: "e1-traer-como-seguridad",
    ronda: 6,
    titulo: "Traer y exportar, plegado",
    pregunta: "¿Qué hace la pantalla de la bóveda con los 216 px que no son la bóveda?",
    mirar: {
      lista: "Debajo del recuento ya no hay formulario: **una sola fila** que dice «Traer de otro gestor, o exportar…».",
    },
    porque:
      "Medido con una sonda: con una entrada dentro la pantalla mide 644 px y ese bloque se lleva " +
      "**216**, el equivalente a cinco filas y media de lista, siempre desplegado. Y la respuesta ya " +
      "está en la propia pantalla: «Seguridad» es igual de peligrosa y se usa igual de poco, y ocupa " +
      "**24** porque es una fila que abre lo suyo. Esta candidata no estrena ningún patrón: usa el que " +
      "aquí ya se usa dos veces.",
    pega:
      "Traer de otro gestor es **lo primero que hace quien estrena Esfinge**, y plegado hay que saber " +
      "que está. La nota de que algunos gestores exportan varios ficheros —que se escribió porque " +
      "alguien se dejó media bóveda fuera sin que nada se lo dijera— se va dentro del pliegue.",
  },
  {
    id: "e2-traer-al-pie",
    ronda: 6,
    titulo: "Traer y exportar, al pie",
    pregunta: "¿Y si eso no es una sección, sino el pie de la lista?",
    mirar: {
      lista: "El recuento de entradas termina en **«· Traer o exportar…»**, con la letra pequeña. Debajo, nada.",
    },
    porque:
      "Se hace una vez, el primer día, y el día que se hace se va a buscar. Colgado del recuento —que " +
      "es el pie natural de la lista— la pantalla se queda con la bóveda y nada más, y sigue habiendo " +
      "una puerta a la vista. Es el trato que macOS da a lo de este rango en una ventana con lista.",
    pega:
      "Deja **dos cosas distintas en una línea**: cuántas entradas hay y una acción. Y con la letra " +
      "pequeña es lo menos visible de la pantalla, que para lo primero que hace alguien nuevo puede " +
      "ser demasiado poco.",
  },
  {
    id: "e3-traer-a-ajustes",
    ronda: 6,
    titulo: "Traer y exportar, a Ajustes",
    pregunta: "¿Esto es parte de la bóveda, o administración que está aquí por costumbre?",
    mirar: {
      lista: "Debajo del recuento, **una línea que dice dónde está**: «están en Ajustes → Bóveda». Ni formulario ni botón.",
    },
    porque:
      "Lo que vive en esta pantalla se usa a diario; traer de otro gestor se hace una vez en la vida " +
      "del programa. Y hay precedente dentro de la casa: la contraseña maestra, la clave de " +
      "recuperación, el borrado de la bóveda y el permiso de los agentes **ya están en Ajustes** y " +
      "nadie los echa de menos aquí. Deja el rastro a propósito: quitarlo callando sería «la pantalla " +
      "existe y está donde no se mira».",
    pega:
      "**No es CSS.** Mover eso de verdad es sacar `Traer` de `boveda.tsx` y montarlo en la pestaña " +
      "Bóveda de Ajustes, con su estado y su aviso, en los cuatro sistemas. Y manda a alguien nuevo " +
      "a Ajustes el primer día, que es justo donde no sabe que tiene que entrar.",
  },
  {
    id: "f1-codigo-tapado",
    ronda: 6,
    titulo: "El código, tapado como el resto",
    pregunta: "¿Por qué el segundo factor se ve y la contraseña no?",
    mirar: {
      ficha: "Donde estaban las cifras hay **puntos**, y en la fila del rótulo aparece **«Ver»** delante de «Copiar».",
    },
    porque:
      "En esta ficha la contraseña, el número de una tarjeta y el de un documento van bajo puntos " +
      "suspensivos, y el segundo factor sale a la vista **sin que nadie lo pida**: quien pase por " +
      "detrás lo lee. Taparlo deja una sola regla en la pantalla —aquí nada se enseña hasta que se " +
      "pide— en vez de dos parecidas.",
    pega:
      "**Entra con un argumento escrito en contra, y está en el fuente de ese componente**: se enseña " +
      "destapado a propósito porque caduca en treinta segundos y hay que poder teclearlo mirando la " +
      "pantalla, que es lo que hace cualquier autenticador. Tapado, cada uso son dos gestos y el " +
      "plazo corre mientras se pulsa. Y lo que de verdad es el segundo factor —la semilla— no está " +
      "aquí: vive en el editor y no se enseña nunca.",
  },
  {
    id: "f2-codigo-compacto",
    ronda: 6,
    titulo: "El código, en una fila",
    pregunta: "¿Cuántas veces hace falta decir el tiempo que queda?",
    mirar: {
      ficha: "El bloque pasa de **cuatro líneas a una**: rótulo, las cifras grandes, «23 s» y «Copiar». Se van la barra de progreso y la frase «Vale 23 s más».",
    },
    porque:
      "Hoy ese bloque dice el tiempo **tres veces** —la barra, la frase y las cifras cambiando— para " +
      "un dato que se teclea en dos segundos, en una ficha donde cada dato ocupa dos líneas. No " +
      "cambia nada de lo decidido sobre enseñarlo destapado: cambia cuánto sitio ocupa decirlo.",
    pega:
      "La barra es lo único que se ve **de un vistazo y sin leer**, que es justo lo que hace falta " +
      "para decidir si da tiempo a teclearlo o conviene esperar al siguiente. Cambiarla por un número " +
      "obliga a leer. Y los segundos en texto **no se mueven solos** en una captura: hay que mirarlo " +
      "en la ventana para saber si se lee bien contando.",
  },
  // ---------------------------------------------------------------- ronda 7
  //
  // **La pintura de la bóveda**, y las cinco van a la misma pantalla: el formulario
  // de una entrada, con el dato personal y sus catorce campos (ADR 0047). Es donde
  // el cliente dijo que se ve peor —«los espaciados entre líneas de textos y
  // elementos como inputs»— y lo único de la Tanda B que sigue con la anatomía de
  // la base: rótulo encima, campo debajo, catorce veces y sin nada que agrupe.
  //
  // **No son excluyentes**, al revés que las de las rondas anteriores: g1 y g2 se
  // pueden tomar juntas, y g5 es exactamente eso con g3 y g4 encima. Por eso la
  // combinación va como candidata y no como suma mental.
  {
    id: "g1-formulario-en-filas",
    mirar: {
      formulario: "El rótulo **al lado** del campo y no encima, como una fila de Ajustes del Sistema. La pista sube debajo del rótulo.",
      editor: "Lo mismo con cinco campos, que es donde no se nota el problema.",
    },
    ronda: 7,
    titulo: "Rótulo al lado",
    pregunta: "¿El rótulo va encima del campo o a su izquierda?",
    porque:
      "Es la anatomía que el kit de macOS 27 da a un formulario y la que ya usan las filas de " +
      "Ajustes: 42 de alto, rótulo a la izquierda con su nota debajo en 11, control a la derecha. " +
      "Hoy el hueco entre un control y el rótulo siguiente es el mismo que entre un rótulo y su " +
      "control, así que nada agrupa el dato con su nombre — que es lo que él ya señaló en Windows.",
    pega:
      "Gasta 150 px de ancho en rótulos. Con la columna topada en 560 el campo se queda en 400, " +
      "que es de sobra para un código postal y justo para una nota larga.",
  },
  {
    id: "g2-filas-separadas",
    mirar: {
      formulario: "Un filete entre campo y campo, y el campo **pierde su caja**: la fila ya lo encuadra. Al enfocar vuelve.",
    },
    ronda: 7,
    titulo: "Filas separadas",
    pregunta: "¿Catorce cajas blancas, o catorce filas de una lista?",
    porque:
      "El grupo ya existe —radio 10 y superficie gris— y dentro no hay nada que diga dónde acaba " +
      "un dato y empieza el siguiente. Con el filete sangrado se lee como cualquier lista de " +
      "Ajustes del Sistema; y quitarle la caja al campo evita la tarjeta dentro de la tarjeta.",
    pega:
      "Un campo sin borde se parece a un texto que no se puede tocar. Lo que lo sostiene es que " +
      "el borde vuelve al enfocar, y eso en una captura no se ve.",
  },
  {
    id: "g3-ancho-del-dato",
    mirar: {
      formulario: "«Piso», «Puerta» y «Código postal» dejan de medir 690 px para meter un carácter.",
    },
    ronda: 7,
    titulo: "El ancho dice el dato",
    pregunta: "¿Todos los campos miden lo mismo aunque no quepa lo mismo?",
    porque:
      "En macOS el tamaño de un control es parte de lo que comunica: un campo largo pide una frase " +
      "y uno corto pide un dato. Hoy «3» y «B» tienen la misma caja que «Calle Mayor 1».",
    pega:
      "**Cuál es corto no está en el marcado**: la maqueta lo pone por el `id` y de verdad sería " +
      "una propiedad de `Campo`, que entra en los cuatro sistemas. No es CSS solo.",
  },
  {
    id: "g4-la-direccion-junta",
    mirar: {
      formulario: "Los ocho campos de la dirección, en su propio grupo con su nombre, separados de la fecha y el teléfono.",
    },
    ronda: 7,
    titulo: "La dirección, un dato",
    pregunta: "¿La dirección son ocho campos sueltos o uno con ocho partes?",
    porque:
      "Son los trozos del quinto fichero de Dashlane (ADR 0047) y en la pantalla se leen como ocho " +
      "cosas sin relación entre la fecha de nacimiento y el teléfono. Agrupada, el formulario pasa " +
      "a tener tres bloques en vez de catorce filas.",
    pega:
      "También necesita marcado: hoy no hay dónde colgar un grupo dentro del grupo. Y hay que " +
      "decidir si la cabecera se traduce (ADR 0069), que es una cadena más.",
  },
  {
    id: "g5-el-formulario-entero",
    mirar: {
      formulario: "Las cuatro juntas, que es lo que de verdad se decide: filas con el rótulo al lado, separadas, con su ancho y la dirección agrupada.",
    },
    ronda: 7,
    titulo: "Las cuatro juntas",
    pregunta: "¿Cómo queda el formulario si se toman todas?",
    porque:
      "Las cuatro anteriores no son excluyentes y mirarlas de una en una no dice cómo quedan " +
      "juntas. Ésta es la pantalla entera con el lenguaje de macOS 27 aplicado.",
    pega:
      "Es la más cara: dos de las cuatro piden marcado nuevo en los cuatro sistemas. Y es la que " +
      "más se aleja de lo que hay hoy, así que conviene mirarla con el dato personal **y** con una " +
      "credencial de cinco campos, donde el problema no existía.",
  },
];
