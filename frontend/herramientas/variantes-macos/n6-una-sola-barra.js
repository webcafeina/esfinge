// Buscar y crear, en la misma línea que en la bóveda, y sin la explicación de cada día.
const p = panelDeAjustes();
const buscar = p?.querySelector("#proyecto-buscar");
if (buscar && !p.querySelector(".acceso-aparte") && !p.querySelector("[data-n6]")) {
  const b = nodo("div", "boveda-barra");
  b.dataset.n6 = "si";
  const campo = Object.assign(nodo("input"), { type: "search", placeholder: "Buscar" });
  b.append(campo, nodo("span", "crece"), boton("Nuevo proyecto"));
  p.prepend(b);
  esconder(p.querySelector(".entradilla"), conTexto(p, "button", "Nueva bóveda de proyecto").parentElement, buscar.parentElement);
}
