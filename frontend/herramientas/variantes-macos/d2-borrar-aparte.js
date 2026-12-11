// **«Borrar» a la vista pero aparte**: al otro extremo de la fila y con el trato de
// botón destructivo **que la hoja de macOS ya tiene** —relleno gris y la palabra en
// rojo, que es el peligro en macOS—. Hoy ese botón es uno normal: la clase `.peligro`
// existe en la hoja y en la ficha de una entrada no la usa nadie.
//
// Esta candidata no inventa ningún estilo, y eso es a propósito: la primera versión
// se escribió un fondo transparente y un rojo propios **sin mirar si ya había uno**,
// que es como se estrenan dos formas de decir lo mismo en la misma ventana.
if (globalThis.esLaFicha && globalThis.esLaFicha()) {
  const a = globalThis.accionesDeLaFicha();
  if (a?.borrar && !a.borrar.classList.contains("peligro")) {
    a.borrar.classList.add("peligro");
    // Delante del hueco elástico, o sea al principio de la fila: es lo que lo separa
    // de las dos que sí se hacen a diario.
    const hueco = a.barra.querySelector(".crece");
    if (hueco) a.barra.insertBefore(a.borrar, hueco);
  }
}
