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
];
