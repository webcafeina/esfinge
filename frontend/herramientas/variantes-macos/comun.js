// Lo que comparten las maquetas: encontrar una fila de la barra lateral por su
// rótulo. **Por el rótulo y no por su posición**, porque media galería consiste
// precisamente en cambiar el orden.
globalThis.filaLateral = (texto) =>
  [...document.querySelectorAll(".lateral nav button")].find(
    (b) => (b.querySelector(".rotulo")?.textContent ?? "").trim() === texto,
  );
