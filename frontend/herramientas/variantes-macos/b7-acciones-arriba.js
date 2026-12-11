// **La misma pantalla de hoy, con las acciones donde macOS las pone**: en la barra
// de herramientas, volver como chevron a la izquierda del título, y lo destructivo
// fuera de la fila, en un menú «…».
//
// Es la candidata conservadora: no mueve dónde vive una entrada, sólo deja de darle
// a «Borrar» el mismo peso que a «Editar». Sirve para separar las dos preguntas —si
// gana ésta, la ficha se queda donde está y lo que cambia es su cabecera—.
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  const esFicha = globalThis.esLaFicha();
  const a = esFicha && globalThis.accionesDeLaFicha();
  const herramientas = document.querySelector(".herramientas");

  if (a && herramientas) {
    // Volver, como el chevron de macOS, pegado al título de la ventana.
    const atras = document.createElement("button");
    atras.className = "chevron-atras";
    atras.textContent = "‹";
    atras.setAttribute("aria-label", "Volver");
    herramientas.prepend(atras);
    a.volver?.remove();

    // Lo que no destruye nada se queda a la vista; borrar se va al menú.
    const grupo = document.createElement("div");
    grupo.className = "acciones-arriba";
    for (const b of [...a.barra.querySelectorAll("button")]) {
      if (b === a.borrar) continue;
      grupo.append(b);
    }
    const mas = document.createElement("button");
    mas.className = "mas-acciones";
    mas.textContent = "···";
    mas.setAttribute("aria-label", "Más");
    grupo.append(mas);
    herramientas.append(grupo);
    a.barra.remove();
  }
}
