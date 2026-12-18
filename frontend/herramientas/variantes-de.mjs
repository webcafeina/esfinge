/**
 * Dónde viven las candidatas de cada sistema, y cómo se llama su hoja.
 *
 * El rediseño de macOS dejó el arnés hablando de una sola carpeta, escrita en tres
 * sitios: el recorrido, la galería y el Makefile. Al repetir el método en Windows
 * (ADR 0086) eso son seis, así que la pregunta se hace aquí y los demás preguntan.
 *
 * **Un sistema que no esté en la tabla es un error, no macOS.** Con una reserva, pedir
 * las candidatas de GNOME retrataría las de macOS con el aspecto de GNOME y saldría
 * una galería entera, en verde, de algo que nadie propuso.
 */
const SISTEMAS = {
  darwin: { carpeta: "variantes-macos", hoja: "sistema-macos.css", nombre: "macOS" },
  windows: { carpeta: "variantes-windows", hoja: "sistema-windows.css", nombre: "Windows" },
};

export function variantesDe(sistema) {
  const suyo = SISTEMAS[sistema];
  if (!suyo) {
    throw new Error(
      `No hay candidatas para «${sistema}». Los sistemas con rediseño son: ${Object.keys(SISTEMAS).join(", ")}.`,
    );
  }
  return suyo;
}
