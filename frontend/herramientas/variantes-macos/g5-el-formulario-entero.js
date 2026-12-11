// La combinación: filas con rótulo al lado, separadas, con su ancho y la dirección junta.
// **El ancho del campo dice qué se espera dentro**, y eso hoy no está en el marcado:
// la maqueta lo pone por el `id`, que es lo único estable —el rótulo vale para el
// idioma de hoy y se rompería al traducir (ADR 0069)—. En el marcado de verdad sería
// un parámetro de `Campo`, `ancho="corto"`, y entraría en los cuatro sistemas.
const CORTOS = ["piso", "puerta", "codigo-postal", "numero"];
const MEDIOS = ["ciudad", "provincia", "pais", "nacimiento", "edificio", "telefono"];

for (const campo of document.querySelectorAll(".contenido input[id^='boveda-']")) {
  const caja = campo.parentElement;
  if (!caja || !caja.querySelector(":scope > label")) continue;
  const id = campo.id.replace("boveda-", "");
  if (CORTOS.includes(id)) caja.dataset.ancho = "corto";
  else if (MEDIOS.includes(id)) caja.dataset.ancho = "medio";
}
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
