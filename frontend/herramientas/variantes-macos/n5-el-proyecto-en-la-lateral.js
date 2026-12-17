// El proyecto abierto tiene su propia fila, debajo de «Proyectos».
const lateral = document.querySelector(".lateral nav");
const personal = lateral?.querySelector("button.con-proyecto");
if (personal && !lateral.querySelector(".proyecto-abierto")) {
  const proyectos = [...lateral.querySelectorAll("button")].find((b) => b.textContent.trim() === "Proyectos");
  const nombre = personal.querySelector(".proyecto-activo").textContent;
  const fila = proyectos.cloneNode(true);
  fila.classList.add("proyecto-abierto");
  fila.removeAttribute("aria-current");
  fila.querySelector(".rotulo").textContent = nombre;
  fila.append(personal.querySelector(".estado-boveda").cloneNode(true));
  proyectos.after(fila);
  if (personal.getAttribute("aria-current")) {
    personal.removeAttribute("aria-current");
    fila.setAttribute("aria-current", "page");
  }
  esconder(personal.querySelector(".proyecto-activo"), personal.querySelector(".estado-boveda"));
}
