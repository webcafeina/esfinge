// **El error, pegado al campo que falló.**
//
// Hoy sale debajo del botón, a cinco filas del campo de la clave: quien lee «la
// clave no es correcta» tiene que subir la vista para corregirla. Y es la pantalla
// donde un mensaje impreciso ya costó una tarde (2.30.0).
//
// **Y el medidor de fuerza no sale al descifrar**: aquí la clave no se está
// eligiendo, se está recordando, así que felicitarla con «Excelente» justo encima
// del error que dice que no es ésa es decir dos cosas contrarias. Eso **ya está
// apuntado como fallo** en `deuda.md`; la maqueta lo quita para que se vea la
// pantalla sin él.
const panel = globalThis.elPanel();
const error = panel?.querySelector(".error");
const clave = panel?.querySelector("input[type=password]");
if (panel && error && clave) {
  // **El medidor son dos piezas, no una**: las cinco barras (`.medidor`) y la nota
  // con la palabra —«Excelente»—, que es un `<p class="nota">` hermano. Quitando sólo
  // las barras quedaba la palabra suelta debajo del error, que es peor que dejarlo
  // entero. Lo dijo mirar la captura.
  const medidor = panel.querySelector(".medidor");
  if (medidor) {
    const nota = medidor.nextElementSibling;
    if (nota && nota.classList.contains("nota")) nota.remove();
    medidor.remove();
  }
  const caja = clave.closest("div");
  (caja ?? clave).after(error);
  error.classList.add("pegado");
}
