// Maqueta: los ocho campos de la dirección, en un grupo con su nombre.
//
// **Por `id` y no por posición**: los campos de una clase cambian de orden según lo
// que tenga la entrada, así que «del quinto al duodécimo» sería cierto hoy y falso
// con el siguiente campo que se añada.
const DIRECCION = ["calle", "edificio", "piso", "puerta", "codigo-postal", "ciudad", "provincia", "pais"];

const cajas = [];
for (const id of DIRECCION) {
  const campo = document.querySelector(`.contenido #boveda-${id}`);
  const caja = campo && campo.parentElement;
  if (caja && caja.querySelector(":scope > label")) cajas.push(caja);
}

if (cajas.length) {
  const grupo = document.createElement("div");
  grupo.className = "sub-grupo";
  const titulo = document.createElement("h3");
  titulo.textContent = "Dirección";
  grupo.append(titulo);
  cajas[0].before(grupo);
  for (const caja of cajas) grupo.append(caja);
}
