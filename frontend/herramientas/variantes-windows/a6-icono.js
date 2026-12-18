// La maqueta de un marcado que iría en `BarraDeTitulo`, en los cuatro sistemas, y que
// escondería la hoja de quien no lo use. El dibujo es el icono de la aplicación, el
// mismo que ya sirve la interfaz para la pestaña del navegador.
const titulo = document.querySelector(".barra-titulo .titulo-ventana");
if (titulo && !document.querySelector(".icono-de-ventana")) {
  const icono = document.createElement("img");
  icono.className = "icono-de-ventana";
  icono.alt = "";
  icono.src = document.querySelector('link[rel~="icon"]')?.href ?? "/favicon.png";
  titulo.before(icono);
}
