// La maqueta de dos dibujos. Al escribirlo de verdad son marcado en `ZonaFicheros`,
// en los cuatro sistemas: el dibujo de la zona sustituye al carácter y el aspa lleva
// «Quitar» como nombre accesible.
for (const icono of document.querySelectorAll(".soltar .icono:not([data-dibujado])")) {
  icono.dataset.dibujado = "si";
  icono.innerHTML =
    '<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M14 4v13M8.5 11.5 14 17l5.5-5.5"/><path d="M5 19.5v2A2.5 2.5 0 0 0 7.5 24h13a2.5 2.5 0 0 0 2.5-2.5v-2"/></svg>';
}
for (const quitar of document.querySelectorAll(".lista-ficheros button.discreto:not(.quitar-con-aspa)")) {
  quitar.classList.add("quitar-con-aspa");
  quitar.setAttribute("aria-label", "Quitar");
  quitar.title = "Quitar";
  quitar.innerHTML =
    '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
}
