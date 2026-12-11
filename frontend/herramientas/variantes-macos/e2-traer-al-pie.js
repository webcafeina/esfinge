// **Traer y exportar, al pie de la lista y en la misma línea del recuento.**
//
// La idea es que eso no es una sección: es lo que se hace **una vez, el primer día**,
// y el día que se hace se va a buscar. Colgándolo del recuento —que es el pie natural
// de la lista— la pantalla se queda con la bóveda y nada más, y sigue habiendo una
// puerta a la vista para quien la necesite.
//
// Es el trato que macOS le da a lo de este rango en una ventana con lista: un enlace
// pequeño al pie, no un formulario desplegado.
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  const grupo = globalThis.grupoDeTraer();
  const nota = globalThis.notaDelTotal();
  if (grupo && nota) {
    const sep = document.createElement("span");
    sep.textContent = " · ";
    const enlace = document.createElement("button");
    enlace.className = "discreto";
    enlace.textContent = "Traer o exportar…";
    nota.appendChild(sep);
    nota.appendChild(enlace);
    grupo.remove();
  }
}
