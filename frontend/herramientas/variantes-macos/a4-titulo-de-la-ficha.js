// El título de la ventana dice qué tienes delante, no en qué sección estás. Es lo
// mismo que ya se decidió para los proyectos en octubre de 2026 y que no se aplicó
// a las entradas. Sólo hace algo cuando hay una ficha abierta; en las demás
// pantallas no toca nada, que es lo que hay que poder comprobar en la galería.
const h2 = document.querySelector(".contenido .ficha h2, .contenido h2");
const caja = document.querySelector(".herramientas .titulo");
if (h2 && caja && h2.textContent.trim()) {
  const antes = document.createElement("span");
  antes.className = "antetitulo";
  antes.textContent = caja.querySelector("h1").textContent.trim() || "Bóveda";
  caja.querySelector("h1").textContent = h2.textContent.trim();
  caja.insertBefore(antes, caja.firstChild);
  h2.remove();
}
