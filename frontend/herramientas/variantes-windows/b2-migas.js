// La maqueta de un título que dice el camino: «Personal › Brevo», como la
// `BreadcrumbBar` que lleva de cabecera cualquier página de Configuración. Al
// escribirlo de verdad esto es marcado en la barra de herramientas, en los cuatro
// sistemas; aquí se monta sobre lo pintado.
const visible = (e) => e && e.getBoundingClientRect().height > 0;
const nombre = [...document.querySelectorAll(".con-ficha > .panel > h2")].find(visible);
const titulo = document.querySelector(".herramientas .titulo");
const h1 = titulo?.querySelector("h1");
if (h1 && nombre && !h1.querySelector(".miga")) {
  const origen = h1.textContent.trim();
  h1.textContent = "";
  const atras = document.createElement("button");
  atras.type = "button";
  atras.className = "miga";
  atras.textContent = origen;
  // Pulsar la miga es volver: la misma acción que el botón que esta candidata esconde.
  atras.addEventListener("click", () => document.querySelector(".con-ficha .volver")?.click());
  const flecha = document.createElement("span");
  flecha.className = "miga-flecha";
  flecha.setAttribute("aria-hidden", "true");
  flecha.textContent = "›";
  const aqui = document.createElement("span");
  aqui.className = "miga-aqui";
  aqui.textContent = nombre.textContent.trim();
  h1.append(atras, flecha, aqui);
  titulo.dataset.migas = "si";
}
