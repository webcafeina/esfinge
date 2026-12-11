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
