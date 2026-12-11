// **El buscador en la barra de herramientas**, a la derecha, que es el otro sitio
// donde macOS lo pone en una ventana unificada. Buscar deja de ser cosa de la lista
// y pasa a ser cosa de la ventana.
if (globalThis.esLaFicha && globalThis.esLaFicha()) {
  const herramientas = document.querySelector(".herramientas");
  if (herramientas && !herramientas.querySelector(".buscar-barra")) {
    const campo = document.createElement("input");
    campo.type = "text";
    campo.className = "buscar-barra";
    campo.placeholder = "Buscar";
    campo.setAttribute("aria-label", "Buscar en la bóveda");
    herramientas.append(campo);
  }
}
