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
  // ---------------------------------------------------------------- ronda 8
  //
  // **La Tanda C**: cifrar, descifrar y generar. Van juntas porque comparten tarjeta,
  // botón y resultado, así que una decisión sobre la tarjeta vale para las tres.
  // Las cinco son independientes: se puede tomar una, varias o ninguna.
  {
    id: "j1-una-sola-seccion",
    // **No declara «descifrar-error» a propósito**: con esta candidata esa pantalla
    // no existe, porque la fila se ha ido. La galería deja ese hueco y lo dice.
    mirar: {
      cifrar: "Una fila menos en la barra lateral y un conmutador de dos encima de la tarjeta.",
    },
    ronda: 8,
    titulo: "Cifrar y descifrar, una sección",
    pregunta: "¿Dos secciones para lo que es el mismo gesto al revés?",
    porque:
      "Son el mismo componente parametrizado y la misma pantalla: cambia el rótulo del campo y el " +
      "del botón. Juntarlas deja una fila menos en la barra lateral y un conmutador arriba, como el " +
      "de Texto/Ficheros que ya está dentro.",
    pega:
      "Se pierde el atajo directo a cada una y que cada una se nombre en el menú. Y hay un " +
      "conmutador dentro de otro: «Cifrar/Descifrar» encima de «Texto/Ficheros».",
  },
  {
    id: "j2-la-tarjeta-lo-contiene",
    mirar: {
      cifrar: "La entradilla, el aviso y el botón entran en la tarjeta; el botón se va a la derecha con su filete.",
      "descifrar-error": "Y el error también, en vez de quedarse suelto debajo del botón.",
      resultado: "Y lo que sale, que hoy es una caja aparte debajo.",
    },
    ronda: 8,
    titulo: "La tarjeta contiene la pantalla",
    pregunta: "¿Qué hace la tarjeta, si lo que la pantalla hace está fuera de ella?",
    porque:
      "Hoy la tarjeta lleva sólo los campos. Fuera quedan la frase de ayuda, el aviso de «si pierdes " +
      "la clave…», **el botón de la acción** y, al descifrar, el error. Lo que agrupa visualmente no " +
      "es lo que la pantalla hace.",
    pega:
      "La tarjeta crece bastante, y el aviso de perder la clave pierde el aire que hoy lo destaca. " +
      "Con una tanda de ficheros, el resultado es largo y la tarjeta se hace muy alta.",
  },
  {
    id: "j3-el-error-pegado",
    mirar: {
      "descifrar-error": "El error justo debajo del campo de la clave — y sin el medidor felicitando a la clave que acaba de fallar.",
    },
    ronda: 8,
    titulo: "El error, pegado al campo",
    pregunta: "¿Dónde se lee que la clave no era?",
    porque:
      "Hoy sale debajo del botón, a cinco filas del campo que falló: quien lo lee tiene que subir la " +
      "vista para corregir. Y es la pantalla donde un mensaje impreciso ya costó una tarde (2.30.0).",
    pega:
      "**Lleva dentro un arreglo que no es de diseño**: quita el medidor de fuerza al descifrar, que " +
      "hoy dice «Excelente» justo encima del error. Eso es un fallo ya apuntado en `deuda.md` y se " +
      "arregla se elija esta candidata o no; va aquí para que la pantalla se vea sin él.",
  },
  {
    id: "j4-cada-control-lo-suyo",
    mirar: {
      cifrar: "El segmentado de dos mide lo que piden sus rótulos y la clave, 320 en vez de 692.",
      generar: "Lo mismo con el medidor.",
    },
    ronda: 8,
    titulo: "Cada control, su ancho",
    pregunta: "¿Todo mide los 692 de la tarjeta, o cada cosa lo que pide?",
    porque:
      "Medido: en Cifrar y Descifrar el segmentado, el `textarea`, la clave y el medidor miden los " +
      "692 px del grupo. En la bóveda, la pantalla de todos los días, el buscador mide 319 y su " +
      "segmentado 342 — o sea que la aplicación ya sabe hacerlo. Una clave son veinte caracteres, y " +
      "una píldora de «Texto» de 340 px no existe en macOS fuera de una barra de herramientas.",
    pega:
      "El `textarea` se queda entero a propósito: ahí sí entra una línea `ESF1` de doscientos " +
      "caracteres, y estrecharlo sería hacer scroll para leer lo que se acaba de pegar.",
  },
  // ---------------------------------------------------------------- ronda 9
  //
  // **La relectura de las Tandas A y B** (2026-12-16): las cinco opiniones, para
  // elegir antes de publicar. Casi todas son sólo una hoja.
  {
    id: "k1-el-dato-a-la-derecha",
    mirar: { ficha: "«Usuario» y su valor, en una línea. El código de un solo uso también." },
    ronda: 9,
    titulo: "1a · El dato a la derecha",
    pregunta: "¿Se distingue el rótulo del dato sin leerlos?",
    porque: "Como Contraseñas de macOS: rótulo a la izquierda en gris, dato a la derecha. La ficha ocupa menos alto.",
    pega: "Un dato largo, como el texto de una nota, seguiría yendo debajo: ahí la línea no vale.",
  },
  {
    id: "k2-el-rotulo-en-gris",
    mirar: { ficha: "La misma disposición de hoy, con el rótulo pequeño y en gris." },
    ronda: 9,
    titulo: "1b · El rótulo en gris",
    pregunta: "¿O basta con bajarle el peso?",
    porque: "La versión corta de la anterior: nada cambia de sitio. Vale para cualquier dato, corto o largo.",
    pega: "Se parece menos a macOS y la ficha sigue igual de alta. Es **una u otra**: 1a y 1b no se suman.",
  },
  {
    id: "k3-la-clase-de-subtitulo",
    mirar: { ficha: "«Credencial», justo debajo del nombre." },
    ronda: 9,
    titulo: "2 · La clase, de subtítulo",
    pregunta: "¿«Credencial» es un bloque aparte o el subtítulo del nombre?",
    porque: "Hoy hay 20 px entre los dos, lo mismo que entre dos bloques sin relación.",
  },
  {
    id: "k4-las-notas-con-aire",
    mirar: { formulario: "«AAAA-MM-DD» y «Si el envío no va a tu nombre»." },
    ronda: 9,
    titulo: "3 · Las notas, con aire",
    pregunta: "¿Cuánto se separa una nota de su campo?",
    porque: "Hoy van pegadas al borde. Aquí llevan 5 px y la letra de 11 que ya usan las filas de Ajustes.",
  },
  {
    id: "k5-la-maestra-a-ajustes",
    mirar: {
      lista: "El pie de la bóveda: se queda sólo el recuento.",
      "ajustes-boveda": "Y la fila nueva, «Contraseña maestra», debajo de «Cerrar la bóveda sola».",
    },
    ronda: 9,
    titulo: "4 · La maestra, a Ajustes",
    pregunta: "¿Cambiar la maestra es cosa de todos los días?",
    porque: "Es un enlace suelto y desalineado en la pantalla donde se trabaja. Traer y exportar ya se fueron a Ajustes → Bóveda por lo mismo.",
    pega: "Si prefieres que se quede, dilo y sólo se alinea.",
  },
  {
    id: "k6-borrar-al-otro-extremo",
    mirar: { estrecha: "«← Volver» solo a la izquierda; «Borrar», al final y separado." },
    ronda: 9,
    titulo: "5 · «Borrar», al final",
    pregunta: "Con la ventana estrecha, ¿de qué se aparta «Borrar»?",
    porque: "Hoy queda pegado a «← Volver», que es lo que más se pulsa ahí.",
    pega: "Vuelve a quedar en el lado de «Editar», aunque más separado. Con la ventana ancha no cambia nada.",
  },
  {
    id: "k7-las-cinco-juntas",
    juntas: [
      "k1-el-dato-a-la-derecha",
      "k3-la-clase-de-subtitulo",
      "k4-las-notas-con-aire",
      "k5-la-maestra-a-ajustes",
      "k6-borrar-al-otro-extremo",
    ],
    mirar: {
      ficha: "Con 1a y 2.",
      formulario: "Con 3.",
      lista: "Con 4.",
      estrecha: "Con 1a, 2 y 5.",
    },
    ronda: 9,
    titulo: "Las cinco juntas",
    pregunta: "¿Cómo queda si se toman todas?",
    porque: "Lleva 1a, 2, 3, 4 y 5. En la tanda anterior dos ajustes sólo se vieron al juntarlas.",
  },
  {
    id: "m1-lo-torcido",
    ronda: 10,
    titulo: "1 · Enderezar lo torcido",
    pregunta: "Ninguna: son fallos, y van salvo que digas lo contrario.",
    porque:
      "Las filas empiezan 4 px antes que los párrafos de su misma tarjeta; unas tarjetas llevan borde y " +
      "otras no; hay notas pegadas al campo y a la lista; «Cambiar…» no está centrado, y «Quitar» sale " +
      "junto al nombre del sitio y no a la derecha.",
    mirar: {
      "aj-boveda": "Los textos comparten margen izquierdo, las filas pierden el hueco de más y «Cambiar…» va centrado.",
      "aj-cuenta": "«Tu servidor» sin borde y con sus notas separadas del campo.",
      "aj-navegador": "«Quitar» a la derecha, como «Retirar».",
      "aj-agentes": "El registro, separado de las notas de arriba y de abajo.",
    },
  },
  {
    id: "m2-sin-repetir-la-pestana",
    ronda: 10,
    titulo: "2 · Sin repetir la pestaña",
    pregunta: "¿Hace falta «La bóveda» justo debajo de una pestaña que dice «Bóveda»?",
    porque:
      "Ocupa una fila y no dice nada nuevo. Se quita en Bóveda, Apariencia y Actualizaciones. En Navegador " +
      "y Agentes se queda, porque ahí lleva el interruptor.",
    mirar: { "aj-boveda": "La primera fila es ya un ajuste." },
  },
  {
    id: "m3-touch-id-en-su-fila",
    ronda: 10,
    titulo: "3 · Touch ID, dentro de su fila",
    pregunta: "¿Cinco líneas sueltas para un interruptor, o su nota dentro como los demás?",
    porque: "Es el ajuste que más sitio ocupa. El aviso de qué protege y qué no se queda, más corto.",
    pega:
      "Se va de la pantalla que Esfinge no está firmada y que la maestra sigue abriendo siempre. Lo primero " +
      "sigue en la documentación.",
    mirar: { "aj-boveda": "La fila de Touch ID." },
  },
  {
    id: "m4-la-boveda-en-tres",
    ronda: 10,
    titulo: "4 · La bóveda, en tres tarjetas",
    pregunta: "¿Los ajustes, traer y exportar, y borrarlo todo van en la misma tarjeta?",
    porque:
      "Hoy «Borrar la bóveda» está dentro de «Contraseña maestra», y traer y exportar son un bloque " +
      "distinto a todo lo demás. Así cada cosa es una fila con su botón, y borrar va solo al final.",
    pega: "Los cinco gestores pasan de pestañas con su icono a un desplegable.",
    mirar: { "aj-boveda": "Las tres tarjetas. Al pulsar un botón se despliega ahí mismo, como hoy." },
  },
  {
    id: "m5-general",
    ronda: 10,
    titulo: "5 · Una pestaña «General»",
    pregunta: "¿Seis pestañas, o cinco con las dos más vacías juntas?",
    porque:
      "Apariencia tiene un control y Actualizaciones dos. Se juntan en «General», la primera, con la " +
      "versión y los créditos, que hoy están repartidos entre Cuenta y Actualizaciones. Se van dos frases " +
      "sueltas: la del vidrio y «No hay que desinstalar nada».",
    pega: "Ajustes abriría en General y no en Cuenta.",
    mirar: {
      "aj-general": "A la izquierda, Actualizaciones. A la derecha, General, con el aspecto dentro.",
      "aj-cuenta": "La pestaña Cuenta empieza por tu cuenta, sin la ficha del programa.",
    },
  },
  {
    id: "m6-los-canales-sin-tripas",
    ronda: 10,
    titulo: "6 · Navegador y Agentes, sin las tripas",
    pregunta: "Una vez conectado, ¿qué hace falta tener a la vista?",
    porque:
      "Las instrucciones para conectar y la ruta del canal se leen una vez y ocupan media pantalla siempre. " +
      "Pasan detrás de un botón. El registro, que es lo que se vuelve a mirar, baja de tres líneas por " +
      "apunte a dos.",
    pega: "Conectar un programa nuevo cuesta un clic más.",
    mirar: {
      "aj-agentes": "El registro entero cabe en la ventana.",
      "aj-navegador": "Sin la ruta del canal. Sale detrás de «Detalles…».",
    },
  },
  {
    id: "m7-la-cuenta-en-filas",
    ronda: 10,
    titulo: "7 · La cuenta, en filas",
    pregunta: "¿La cuenta se lee como el resto de Ajustes?",
    porque:
      "Es la única pestaña donde los botones van debajo del texto y no a la derecha. Con filas, cada " +
      "acción queda al lado de lo que hace.",
    mirar: { "aj-cuenta": "Tres tarjetas en filas. «Tu servidor» no cambia." },
  },
  {
    id: "m8-las-siete",
    juntas: [
      "m1-lo-torcido",
      "m2-sin-repetir-la-pestana",
      "m3-touch-id-en-su-fila",
      "m4-la-boveda-en-tres",
      "m5-general",
      "m6-los-canales-sin-tripas",
      "m7-la-cuenta-en-filas",
    ],
    ronda: 10,
    titulo: "Las siete juntas",
    pregunta: "¿Cómo queda si se toman todas?",
    porque: "Es la que yo elegiría.",
    mirar: {
      "aj-general": "Con 1 y 5.",
      "aj-cuenta": "Con 1, 5 y 7.",
      "aj-boveda": "Con 1, 2, 3 y 4.",
      "aj-navegador": "Con 1 y 6.",
      "aj-agentes": "Con 1 y 6.",
    },
  },
  {
    id: "n1-lo-torcido",
    ronda: 11,
    titulo: "1 · Enderezar lo torcido",
    pregunta: "Ninguna: son fallos, y van salvo que digas lo contrario.",
    porque:
      "«La estás usando» se parte en dos líneas, el aviso de acceso retirado toca el borde, la huella se corta " +
      "a mitad de un grupo, en el buzón no se lee qué bóveda aceptas y «Borrarla para siempre» va en oro.",
    mirar: {
      "pr-lista": "Los estados van en una línea y el aviso de «Gestoría Campos» tiene su margen.",
      "pr-borrar": "El botón de borrar, en rojo.",
      "co-buzon": "El nombre y la huella, enteros.",
      "co-enviar": "La lista de «Esperando», como las demás.",
    },
  },
  {
    id: "n2-la-fila-en-dos-lineas",
    ronda: 11,
    titulo: "2 · Cada proyecto, en dos líneas",
    pregunta: "¿Las acciones a la vista en cada fila, o detrás de un botón?",
    porque:
      "Hoy los enlaces ocupan más que el nombre y lo cortan. Con el estado debajo y las acciones en «•••», " +
      "el nombre cabe entero y la lista se lee de un vistazo.",
    pega: "Cambiar el nombre y «Al acabar» cuestan un clic más.",
    mirar: { "pr-lista": "Los nombres enteros. La primera fila enseña el menú abierto." },
  },
  {
    id: "n3-el-acceso-en-su-pantalla",
    ronda: 11,
    titulo: "3 · Quién tiene acceso, en su pantalla",
    pregunta: "¿Desplegado dentro de la fila, o una pantalla aparte?",
    porque:
      "Hoy se abre en medio de la lista y empuja los demás proyectos. Aparte caben las personas, el servidor y " +
      "la clave, cada cosa en su tarjeta. El servidor deja de salir también en la lista de personas.",
    pega: "Se deja de ver la lista de proyectos mientras tanto.",
    mirar: {
      "pr-abierto": "Personas, servidor y clave, en tres tarjetas.",
      "pr-dar": "Al añadir a alguien, el formulario ocupa el sitio de la lista.",
    },
  },
  {
    id: "n4-al-acabar-en-filas",
    ronda: 11,
    titulo: "4 · Al acabar, tres filas explicadas",
    pregunta: "¿Tres botones juntos, o cada uno con lo que hace al lado?",
    porque: "Hoy sólo se explica archivar, y las tres tienen consecuencias.",
    mirar: { "pr-acabar": "Cada acción con su frase, y borrar en rojo." },
  },
  {
    id: "n5-el-proyecto-en-la-lateral",
    ronda: 11,
    titulo: "5 · El proyecto abierto, con su fila",
    pregunta: "Dentro de un proyecto, ¿qué se marca a la izquierda?",
    porque:
      "Hoy se marca «Personal» con el nombre del proyecto debajo, y parece que estás en la tuya. Así el proyecto " +
      "abierto sale bajo «Proyectos».",
    pega: "Pulsar «Personal» pasaría a salir del proyecto, con la misma confirmación que hoy.",
    mirar: { "pr-dentro": "La barra lateral." },
  },
  {
    id: "n6-una-sola-barra",
    ronda: 11,
    titulo: "6 · Buscar y crear, en una línea",
    pregunta: "¿Hace falta la explicación cada vez que entras?",
    porque:
      "Antes del primer proyecto hay hoy una frase, un botón y un buscador con su rótulo. Queda como en la bóveda, " +
      "y la frase sale sólo cuando aún no hay ninguno.",
    mirar: { "pr-lista": "La lista empieza arriba." },
  },
  {
    id: "n7-elegir-y-luego-mover",
    ronda: 11,
    titulo: "7 · Primero a dónde, y después mover",
    pregunta: "¿Dos botones por fila, o elegir y un solo par de botones?",
    porque: "Hoy hay un botón dorado por bóveda y un clic mueve. Así el botón dice a dónde va.",
    pega: "Son dos clics en vez de uno.",
    mirar: { "co-llevar": "La bóveda elegida y los dos botones de abajo." },
  },
  {
    id: "n8-la-huella-a-la-vista",
    ronda: 11,
    titulo: "8 · La huella, grande y en grupos",
    pregunta: "¿Se puede leer por teléfono sin perderse?",
    porque:
      "Es lo único que prueba a quién mandas algo, y hoy es la letra más pequeña de la pantalla. En el buzón, " +
      "además, cada envío pasa a su tarjeta.",
    pega: "El buzón ocupa más.",
    mirar: {
      "co-enviar": "La huella, en seis grupos.",
      "co-buzon": "Una tarjeta por envío.",
      "pr-dar": "La misma huella al dar acceso.",
    },
  },
  {
    id: "n9-las-ocho",
    juntas: [
      "n1-lo-torcido", "n2-la-fila-en-dos-lineas", "n3-el-acceso-en-su-pantalla", "n4-al-acabar-en-filas",
      "n5-el-proyecto-en-la-lateral", "n6-una-sola-barra", "n7-elegir-y-luego-mover", "n8-la-huella-a-la-vista",
    ],
    ronda: 11,
    titulo: "Las ocho juntas",
    pregunta: "Cómo quedaría si las eliges todas.",
    porque: "Para comprobar que no se estorban.",
    mirar: Object.fromEntries(
      ["pr-lista", "pr-dentro", "pr-abierto", "pr-dar", "pr-acabar", "pr-borrar", "co-llevar", "co-enviar", "co-buzon"].map(
        (id) => [id, "Todas a la vez."],
      ),
    ),
  },
  {
    id: "p1-lo-torcido",
    ronda: 12,
    titulo: "1 · Enderezar lo torcido",
    pregunta: "Ninguna: son fallos, y van salvo que digas lo contrario.",
    porque:
      "Las notas tocan el campo, la contraseña de la bóveda no tiene ojo ni el cursor puesto, vaciar el historial es un solo clic y el aviso de versión descargada no se puede cerrar.",
    mirar: {
      "pu-cerrada": "El ojo, y el campo listo para escribir.",
      "pu-crear-correo": "La nota, separada del campo.",
      "hi-lleno": "Vaciar pide un segundo clic.",
      "nv-lista": "«Luego», al lado de instalar.",
    },
  },
  {
    id: "p2-la-puerta-de-cada-dia",
    ronda: 12,
    titulo: "2 · La bóveda cerrada, como una puerta",
    pregunta: "¿Un formulario arriba, o sólo lo que hace falta para entrar?",
    porque:
      "Es la pantalla que más se ve. Queda centrada, sin la ruta del fichero ni los minutos. Con Touch ID, la huella sigue primero y la contraseña debajo.",
    pega: "La ruta de la bóveda habría que llevarla a Ajustes.",
    mirar: {
      "pu-cerrada": "Sin huella.",
      "pu-huella": "Con Touch ID puesto.",
      "pu-casilla": "Con la casilla para activarlo.",
      "pu-olvidada": "Después de pulsar «¿La has olvidado?».",
      "pu-sugerencia": "El ofrecimiento de Touch ID, en dos frases.",
    },
  },
  {
    id: "p3-la-cuenta-paso-a-paso",
    ronda: 12,
    titulo: "3 · La cuenta, paso a paso",
    pregunta: "¿Todo en una pantalla, o una cosa cada vez?",
    porque:
      "Hoy se pide el código, la contraseña y repetirla a la vez, y en Windows el botón puede quedar fuera de la ventana.",
    pega: "Es una pantalla más.",
    mirar: {
      "pu-crear-correo": "El primer paso.",
      "pu-crear-clave": "El último: sólo la contraseña.",
      "pu-crear-floja": "Con una contraseña que no llega.",
      "pu-recuperar": "Recuperar, con los mismos pasos.",
    },
  },
  {
    id: "p4-la-bienvenida-en-tabla",
    ronda: 12,
    titulo: "4 · La bienvenida, comparando",
    pregunta: "¿Dos listas, o las mismas preguntas contestadas en dos columnas?",
    porque:
      "Con ocho viñetas hay que buscar las diferencias. En filas se leen de una vez.",
    mirar: {
      "pu-bienvenida": "Cada fila, una pregunta.",
    },
  },
  {
    id: "p5-crear-la-boveda-en-dos-pasos",
    ronda: 12,
    titulo: "5 · Crear la bóveda, en dos pasos",
    pregunta: "¿Se entiende qué contraseña es cada una?",
    porque:
      "La clave de recuperación se enseña una sola vez, y hoy va en una línea pequeña. Queda grande, en grupos, y sólo hay un botón principal.",
    mirar: {
      "pu-estrenar": "Paso 1.",
      "pu-ceremonia": "Paso 2.",
    },
  },
  {
    id: "p6-el-historial-por-dias",
    ronda: 12,
    titulo: "6 · El historial, por días",
    pregunta: "¿Una lista seguida, o agrupada?",
    porque:
      "«Cifrado» se repite en cada fila y las fechas no dicen el año. Agrupado, lo primero que se lee es el nombre del fichero.",
    mirar: {
      "hi-lleno": "Hoy, ayer y los demás días.",
    },
  },
  {
    id: "p7-la-version-nueva",
    ronda: 12,
    titulo: "7 · El aviso de versión nueva",
    pregunta: "¿Se ve lo bastante?",
    porque:
      "Hoy va en la letra más pequeña de la ventana. Sube al tamaño normal, con un fondo suave y «Qué cambia».",
    pega: "Llama más la atención.",
    mirar: {
      "nv-hay": "Hay versión.",
      "nv-bajando": "Descargando.",
      "nv-lista": "Lista para instalar.",
    },
  },
  {
    id: "p8-las-siete",
    juntas: ["p1-lo-torcido", "p2-la-puerta-de-cada-dia", "p3-la-cuenta-paso-a-paso", "p4-la-bienvenida-en-tabla", "p5-crear-la-boveda-en-dos-pasos", "p6-el-historial-por-dias", "p7-la-version-nueva"],
    ronda: 12,
    titulo: "Las siete juntas",
    pregunta: "Cómo quedaría si las eliges todas.",
    porque: "Para comprobar que no se estorban.",
    mirar: Object.fromEntries(
      ["pu-cerrada", "pu-huella", "pu-casilla", "pu-olvidada", "pu-sugerencia", "pu-bienvenida", "pu-crear-correo", "pu-crear-clave", "pu-crear-floja", "pu-recuperar", "pu-estrenar", "pu-ceremonia", "hi-lleno", "nv-hay", "nv-bajando", "nv-lista"].map((id) => [id, "Todas a la vez."]),
    ),
  },
];

export const RESERVA = {
  titulo: "Tanda A · el marco: las candidatas",
  entradilla:
    "El «hoy» —marcado en oro— contra las propuestas, en tres pantallas y los dos temas. " +
    "<strong>Cada una contesta una pregunta distinta</strong>, no son variaciones del mismo gesto.",
  pantallas: [
    // **La primera ya no es «Cifrar».** Desde el 2026-12-10 la aplicación abre en la
    // bóveda, así que esta captura enseña lo que de verdad se ve al arrancar: con
    // bóveda creada, la pantalla que pide la contraseña maestra.
    ["marco", "Al arrancar", "Lo primero que se ve al abrir Esfinge. Aquí se mira la barra lateral entera."],
    ["lista", "La bóveda", "Con una entrada dentro, que es la pantalla de todos los días."],
    ["ficha", "Una ficha", "Dentro de una credencial: es donde se mira qué dice el título de la ventana."],
    // **El editor sólo se enseña en la tanda de la bóveda.** En las del marco no
    // aportaba nada —ninguna candidata lo tocaba— y una columna que repite la de al
    // lado se deja de mirar.
  ],
};

export const RONDAS = {
  2: {
    titulo: "Tanda A · cómo se llama el primer grupo",
    entradilla:
      "La anatomía ya está elegida —la barra lateral con cabeceras de grupo—, así que aquí sólo se " +
      "decide <strong>cómo se llama el primero</strong>. Y de paso va corregido un error de la " +
      "primera maqueta que se vio en su captura: <strong>Historial estaba en el grupo que no era</strong>. " +
      "Esa pantalla registra lo que hacen Cifrar y Descifrar, y la bóveda no escribe en ella nunca, " +
      "así que va con las herramientas. El grupo de arriba se queda con las dos bóvedas: la tuya y " +
      "las de proyecto.",
  },
  3: {
    titulo: "Tanda A · qué dice el título de la ventana",
    entradilla:
      "La barra lateral dice «Personal» y el título de la ventana sigue diciendo «Bóveda»: la " +
      "izquierda y el centro llaman a la misma pantalla de dos formas. Y hay un hallazgo anterior " +
      "del mismo asunto —<strong>el título dice en qué sección estás, nunca qué estás " +
      "mirando</strong>—, así que las dos cosas se deciden aquí, juntas. Las tres candidatas usan " +
      "<strong>la anatomía que ya está aprobada</strong> para un proyecto abierto: antetítulo " +
      "pequeño encima, nombre en el título. Lo que se elige es hasta dónde llega.",
  },
  4: {
    titulo: "Tanda B · dónde vive una entrada",
    entradilla:
      "La bóveda es la pantalla donde se vive, y hoy <strong>ver una entrada y cambiarla son dos " +
      "pantallas con el mismo contenido</strong>: cambiar una letra son cuatro pasos. En la cabecera " +
      "de la ficha, <strong>«Borrar» pesa lo mismo que «Editar»</strong>, los dos con marco y en la " +
      "misma fila. Las tres candidatas contestan a preguntas distintas y <strong>no se excluyen del " +
      "todo</strong>: la de las acciones se puede quedar encima de cualquiera de las otras dos. La " +
      "columna del editor enseña la segunda pantalla de hoy; donde una candidata la quita, sale la " +
      "ficha otra vez, que es la respuesta.",
    pantallas: [
      ["ficha", "Una entrada", "Lo que se ve al abrir una credencial. Es la pantalla de esta ronda."],
      ["editor", "Y al editarla", "La segunda pantalla de una entrada. Donde una candidata la quita, aquí sale la ficha otra vez: eso es que no hay editor."],
    ],
  },
  5: {
    titulo: "Tanda B · buscar, y qué hacer con «Borrar»",
    entradilla:
      "La lista ya se queda al lado al abrir una entrada (<strong>ADR 0078</strong>, escrito y en la " +
      "aplicación), y eso dejó dos cosas abiertas. <strong>Son dos preguntas independientes</strong>: " +
      "las dos primeras candidatas discuten dónde se busca y las dos últimas qué se hace con «Borrar», " +
      "así que se puede elegir una de cada, o ninguna. El «hoy» de esta ronda <strong>ya lleva las dos " +
      "columnas</strong>: lo que se compara es sobre lo que hay ahora.",
    pantallas: [["ficha", "Una entrada abierta", "Las cuatro se ven aquí: es la única pantalla que tocan."]],
  },
  6: {
    titulo: "Tanda B · lo que no es la bóveda, y el código de un solo uso",
    entradilla:
      "<strong>Son dos preguntas independientes</strong> y se puede elegir una de cada, o ninguna. La " +
      "primera sale de medir: con una entrada dentro, la pantalla de la bóveda mide 644 px y el bloque " +
      "de <strong>traer de otro gestor y exportar se lleva 216</strong> —cinco filas y media de " +
      "lista— siempre desplegado, en la pantalla donde se vive. Al lado, «Seguridad» hace lo mismo en " +
      "24, porque es una fila que abre lo suyo. La segunda es la asimetría de la ficha: la contraseña " +
      "va tapada y <strong>el código de un solo uso sale a la vista</strong>, con el tiempo dicho tres " +
      "veces.",
    pantallas: [
      ["lista", "La bóveda", "Donde se ven las tres primeras: lo que hay debajo del recuento de entradas."],
      ["ficha", "Una entrada", "Donde se ven las dos últimas: el bloque del código, con su semilla sembrada."],
    ],
  },
  7: {
    titulo: "Tanda B · la pintura del formulario de una entrada",
    entradilla:
      "Es lo único de la bóveda que sigue con la anatomía de la base, y se ve con el <strong>dato " +
      "personal y sus catorce campos</strong> (ADR 0047): rótulo encima y campo debajo catorce " +
      "veces, con <strong>el mismo hueco entre un control y el rótulo siguiente que entre un rótulo " +
      "y su control</strong>, nada que separe un dato del otro, todos los campos midiendo 690 px " +
      "—también «Piso», «Puerta» y el código postal— y <strong>la dirección leyéndose como ocho " +
      "cosas sueltas</strong> cuando es un dato en nueve trozos. El kit de macOS 27 contesta otra " +
      "cosa: rótulo a la izquierda, control a la derecha, fila de 42. " +
      "<strong>Estas cinco no son excluyentes</strong>, al revés que las de las rondas anteriores: " +
      "se pueden tomar dos, o las cuatro, y por eso la quinta es la combinación.",
    pantallas: [
      ["formulario", "El dato personal", "Los catorce campos, rellenos. Es la pantalla de esta ronda y donde se ve todo."],
      ["editor", "Y una credencial", "Cinco campos: donde el problema casi no existe. Sirve para ver que la solución no estorba en el caso fácil."],
    ],
  },
  8: {
    titulo: "Tanda C · cifrar, descifrar y generar",
    entradilla:
      "Van juntas porque <strong>comparten tarjeta, botón y resultado</strong>: una decisión sobre " +
      "la tarjeta vale para las tres. De la auditoría, medido y no mirado: dentro de la tarjeta " +
      "<strong>nada mide lo que pide su contenido</strong> —el segmentado de dos, la clave y el " +
      "medidor ocupan los 692 px enteros, cuando en la bóveda el buscador mide 319—; <strong>la " +
      "tarjeta no contiene casi nada de lo que la pantalla hace</strong> —fuera quedan la ayuda, el " +
      "aviso, el botón y el error—; y el error vive <strong>debajo del botón</strong>, a cinco filas " +
      "del campo que falló. <strong>Las cinco son independientes</strong>: una, varias o ninguna.",
    pantallas: [
      ["cifrar", "Cifrar un texto", "Con algo escrito y su clave. Es por donde se entra a las tres."],
      ["descifrar-error", "Y con la clave mal", "El estado que más se ve y el que nadie ha mirado: aquí vive el error."],
      ["resultado", "Lo que sale", "Después de cifrar, con sus cuatro botones."],
      ["generar", "Generar una", "Donde «Letras y números» se sale de su píldora."],
    ],
  },
  9: {
    titulo: "Relectura de la bóveda · cinco cosas por decidir",
    entradilla:
      "Son <strong>cinco preguntas sueltas</strong>: puedes elegir una, varias o ninguna. La única que " +
      "es una cosa u otra es la primera, que trae dos versiones. El «hoy» es la aplicación con los " +
      "arreglos del 16 de diciembre ya puestos.",
    // **Se recorta a lo que cambia.** Aquí se discuten huecos de ocho y veinte píxeles,
    // y en una ventana entera a media columna no se ven. Se corta al retratar.
    recortes: {
      ficha: ".con-ficha > .panel",
      formulario: ".contenido .panel",
      lista: ".contenido",
      "ajustes-boveda": ".contenido .panel",
      estrecha: ".contenido",
    },
    pantallas: [
      ["ficha", "Una entrada abierta", "Puntos 1 y 2. Sólo la ficha, sin la lista de al lado."],
      ["formulario", "El formulario", "Punto 3. El dato personal, que es el que tiene notas."],
      ["lista", "El pie de la bóveda", "Punto 4: de dónde se va."],
      ["ajustes-boveda", "Ajustes → Bóveda", "Punto 4: adónde llega."],
      ["estrecha", "Con la ventana estrecha", "Punto 5. A 760 px la lista no cabe al lado y la entrada ocupa la ventana."],
    ],
  },
  10: {
    titulo: "Tanda D · Ajustes: siete propuestas",
    entradilla:
      "La primera son fallos. Las otras seis son <strong>preguntas sueltas</strong>: puedes elegir una, " +
      "varias o ninguna, y al final de cada pestaña van todas juntas. La cuenta, los equipos y el registro que " +
      "se ven son <strong>datos de ejemplo</strong>.",
    recortes: {
      "aj-general": ".contenido .panel",
      "aj-cuenta": ".contenido .panel",
      "aj-boveda": ".contenido .panel",
      "aj-navegador": ".contenido .panel",
      "aj-agentes": ".contenido .panel",
    },
    pantallas: [
      ["aj-boveda", "Bóveda", "La pestaña con más cosas. Propuestas 1 a 4."],
      ["aj-cuenta", "Cuenta", "Con la cuenta abierta. Propuestas 1, 5 y 7."],
      ["aj-agentes", "Agentes", "Con el canal encendido y un programa conectado. Propuestas 1 y 6."],
      ["aj-navegador", "Navegador", "Con el canal encendido. Propuestas 1 y 6."],
      ["aj-general", "Actualizaciones y Apariencia", "Las dos pestañas más vacías. Propuesta 5."],
    ],
  },
  11: {
    titulo: "Tanda E · Proyectos y compartir: ocho propuestas",
    entradilla:
      "La primera son fallos. Las otras siete son <strong>preguntas sueltas</strong>: puedes elegir una, varias o " +
      "ninguna, y al final de cada pantalla van todas juntas. Los proyectos, las personas y las huellas son " +
      "<strong>datos de ejemplo</strong>.",
    recortes: {
      "pr-lista": ".contenido .panel",
      "pr-abierto": ".contenido .panel",
      "pr-dar": ".contenido .panel",
      "pr-acabar": ".contenido .panel",
      "pr-borrar": ".contenido .panel",
      "co-llevar": ".contenido .panel",
      "co-enviar": ".contenido .panel",
      "co-buzon": ".contenido .panel",
    },
    pantallas: [
      ["pr-lista", "Proyectos", "La lista, con lo tuyo y lo que te han compartido. Propuestas 1, 2 y 6."],
      ["pr-dentro", "Dentro de un proyecto", "La ventana entera. Propuesta 5."],
      ["pr-abierto", "Quién tiene acceso", "Con dos personas y un servidor. Propuesta 3."],
      ["pr-dar", "Dar acceso a alguien", "Después de pulsar «Ver su huella». Propuestas 3 y 8."],
      ["pr-acabar", "Al acabar un proyecto", "Propuesta 4."],
      ["pr-borrar", "Borrar un proyecto", "Propuesta 1."],
      ["co-llevar", "Llevar una contraseña a otra bóveda", "Propuesta 7."],
      ["co-enviar", "Mandar una copia a otra persona", "Propuestas 1 y 8."],
      ["co-buzon", "Te han mandado", "Una copia, un acceso y un envío que no se abre. Propuestas 1 y 8."],
    ],
  },
  12: {
    enteras: true,
    titulo: "Tanda F · Entrar, la cuenta y el historial: siete propuestas",
    entradilla:
      "La primera son fallos. Las otras seis son <strong>preguntas sueltas</strong>: puedes elegir una, varias o ninguna, y al final de cada pantalla van todas juntas. Las cuentas y los ficheros son <strong>datos de ejemplo</strong>.",
    pantallas: [
      ["pu-cerrada", "La bóveda cerrada", "La pantalla de cada día. Propuestas 1 y 2."],
      ["pu-huella", "Cerrada, con Touch ID", "Propuesta 2."],
      ["pu-casilla", "Cerrada, con Touch ID sin activar", "Propuesta 2."],
      ["pu-olvidada", "«¿La has olvidado?»", "Propuesta 2."],
      ["pu-sugerencia", "El ofrecimiento de Touch ID", "Propuesta 2."],
      ["pu-bienvenida", "La bienvenida", "Propuesta 4."],
      ["pu-crear-correo", "Crear la cuenta: el correo", "Propuestas 1 y 3."],
      ["pu-crear-clave", "Crear la cuenta: la contraseña", "Propuesta 3."],
      ["pu-crear-floja", "Crear la cuenta con una contraseña floja", "Propuesta 3."],
      ["pu-recuperar", "Recuperar la cuenta", "Propuesta 3."],
      ["pu-estrenar", "Crear la bóveda en este ordenador", "Propuesta 5."],
      ["pu-ceremonia", "La clave de recuperación", "Propuesta 5."],
      ["hi-lleno", "El historial", "Propuestas 1 y 6."],
      ["nv-hay", "Hay una versión nueva", "Propuesta 7."],
      ["nv-bajando", "Descargándola", "Propuesta 7."],
      ["nv-lista", "Lista para instalar", "Propuestas 1 y 7."],
    ],
  },
};
