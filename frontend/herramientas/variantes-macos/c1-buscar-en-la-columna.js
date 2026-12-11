// **El buscador encima de la lista**, que es donde vive en Contraseñas de macOS y no
// se va nunca. Hoy desaparece al abrir una entrada: buscar obliga a cerrar lo que
// estás mirando.
if (globalThis.esLaFicha && globalThis.esLaFicha()) {
  const columna = globalThis.visible(".columna-lista");
  if (columna && !columna.querySelector(".buscar-columna")) {
    const campo = document.createElement("input");
    campo.type = "text";
    campo.className = "buscar-columna";
    campo.placeholder = "Buscar";
    campo.setAttribute("aria-label", "Buscar en la bóveda");
    columna.prepend(campo);
  }
}
