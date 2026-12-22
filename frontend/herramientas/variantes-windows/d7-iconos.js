// La maqueta de los iconos. **Los dibujos son prestados** de los que ya hay en la
// ventana —las pestañas y el panel—, sólo para ver el efecto: al escribirlo de verdad
// cada ajuste lleva el suyo, cosechado de Fluent System Icons como los demás, y es
// marcado en los cuatro sistemas.
const panel = document.querySelector(".contenido .panel.ajustes:not([hidden])");
const prestados = [
  ...document.querySelectorAll(".lateral nav button svg.icono"),
  ...(panel ? panel.querySelectorAll(".segmentado button svg.icono") : []),
];
if (panel && prestados.length) {
  let i = 0;
  for (const tarjeta of panel.querySelectorAll(".ajuste:not(.elemento):not(.con-icono-delante):not(.acerca-de):not(.de-acerca)")) {
    const dibujo = prestados[i++ % prestados.length].cloneNode(true);
    dibujo.setAttribute("class", "icono icono-delante");
    tarjeta.classList.add("con-icono-delante");
    tarjeta.prepend(dibujo);
  }
}
