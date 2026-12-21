// La maqueta del botón de atrás del `TitleBar` de Windows 11: va en la barra de
// título, **antes** del de plegar, y sólo está cuando hay adónde volver. Al escribirlo
// de verdad es marcado en `BarraDeTitulo`, en los cuatro sistemas.
const visible = (e) => e && e.getBoundingClientRect().width > 0;
const volver = [...document.querySelectorAll(".con-ficha .volver")].find((e) => e.closest(".con-ficha").getBoundingClientRect().height > 0);
const plegar = document.querySelector(".barra-titulo .boton-menu:not(.boton-atras)");
const puesto = document.querySelector(".barra-titulo .boton-atras");
// **Con la lista al lado no hay adónde volver**: la lista está a la vista. Es lo que
// hace una `ListDetailsView`, que sólo enseña el botón de atrás cuando se queda en
// una columna. Sólo cuenta si la otra candidata está puesta y la ventana es ancha.
const alLado =
  document.documentElement.dataset.alLado === "si" && document.querySelector(".ventana")?.dataset.ventana === "ancha";
if (alLado) {
  puesto?.remove();
  delete document.documentElement.dataset.atras;
} else if (volver && plegar && !puesto) {
  const atras = document.createElement("button");
  atras.type = "button";
  // Las dos clases: el aspecto es el del botón de plegar, que es su vecino.
  atras.className = "boton-menu boton-atras";
  atras.setAttribute("aria-label", "Volver");
  atras.innerHTML =
    '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M14 8H2.5M7 3.5 2.5 8 7 12.5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  atras.addEventListener("click", () => volver.click());
  plegar.before(atras);
  document.documentElement.dataset.atras = "si";
} else if (!volver && puesto) {
  puesto.remove();
  delete document.documentElement.dataset.atras;
}
