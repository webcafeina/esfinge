// **«Borrar» se va a un menú «···»** y la fila se queda con lo que no destruye nada.
// Es lo que hace macOS cuando una acción no se puede deshacer de un clic.
if (globalThis.esLaFicha && globalThis.esLaFicha()) {
  const a = globalThis.accionesDeLaFicha();
  if (a?.borrar && !a.barra.querySelector(".mas-acciones")) {
    a.borrar.remove();
    const mas = document.createElement("button");
    mas.className = "mas-acciones";
    mas.textContent = "···";
    mas.setAttribute("aria-label", "Más acciones");
    a.barra.append(mas);
  }
}
