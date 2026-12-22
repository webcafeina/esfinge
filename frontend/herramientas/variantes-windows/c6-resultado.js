// La maqueta de «Copiar» dentro del campo. Al escribirlo de verdad es marcado en
// `PanelResultado`, en los cuatro sistemas: el botón pasa a ir dentro, con su nombre
// accesible, y el CSS de cada uno decide si enseña el dibujo o la palabra.
for (const bloque of document.querySelectorAll(".bloque-resultado")) {
  const fuera = [...bloque.querySelectorAll(":scope > .botones > button")].find((b) => b.textContent.trim() === "Copiar");
  if (!fuera || bloque.querySelector(":scope > .copiar-dentro")) continue;
  fuera.classList.add("copiar-fuera");
  const dentro = document.createElement("button");
  dentro.type = "button";
  dentro.className = "copiar-dentro";
  dentro.setAttribute("aria-label", "Copiar");
  dentro.title = "Copiar";
  dentro.innerHTML =
    '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round">' +
    '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>';
  dentro.addEventListener("click", () => fuera.click());
  bloque.querySelector(":scope > .resultado").after(dentro);
}
