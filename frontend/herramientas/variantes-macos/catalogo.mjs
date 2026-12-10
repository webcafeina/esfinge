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
    titulo: "Hoy",
    pregunta: "El punto de partida.",
    porque:
      "Sale por el mismo camino que las demás, con los mismos datos: capturado aparte, se estaría " +
      "comparando una pantalla con otra cosa.",
  },
  {
    id: "a1-boveda-primero",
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
    titulo: "Cifrar y descifrar, una fila",
    pregunta: "¿Dos secciones para lo que es el mismo gesto al revés?",
    porque:
      "Son el mismo componente parametrizado y la misma pantalla: cambia el rótulo del campo y el " +
      "del botón. Juntarlas deja siete filas y un conmutador arriba, como el de Texto/Ficheros que " +
      "ya está dentro. Lo que se pierde: el atajo directo y que cada una se nombre en el menú.",
  },
  {
    id: "a4-titulo-de-la-ficha",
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
];
