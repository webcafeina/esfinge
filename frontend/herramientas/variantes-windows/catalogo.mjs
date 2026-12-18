/**
 * Las candidatas del rediseño de la ventana de Windows (ADR 0086).
 *
 * Es el mismo arnés que el de macOS (`variantes-macos`), con su misma regla: **cada
 * candidata contesta una pregunta distinta** y **ninguna toca `sistema-windows.css`**
 * hasta que alguien elija. La hoja de cada una se inyecta después de cargar y su
 * guion, si lo trae, corre sobre el DOM ya pintado.
 *
 * Aquí el guion pinta menos que allí: en Windows **el marcado no se mueve** —lo
 * decidió el cliente el 2026-12-18—, así que casi todas las candidatas son una hoja y
 * nada más. Un `.js` solo hace falta para lo que una hoja no puede fingir, como el
 * color de acento que cada persona tenga puesto en su Windows.
 */
export const VARIANTES = [
  {
    id: "hoy",
    ronda: 0,
    titulo: "Hoy",
    pregunta: "El punto de partida.",
    porque:
      "Sale por el mismo camino que las demás, con los mismos datos: capturado aparte, se estaría " +
      "comparando una pantalla con otra cosa.",
  },
];

/** Cada ronda declara su título, su entradilla y las pantallas que enseña. */
export const RONDAS = {};

/**
 * Lo que vale mientras una ronda no declare lo suyo. La galería **no** monta con
 * esto —para sin pantallas declaradas—; el recorrido sí lo usa para el «hoy».
 */
export const RESERVA = {
  titulo: "La ventana de Windows: las candidatas",
  entradilla:
    "El «hoy» —marcado en oro— contra las propuestas, en los dos temas. " +
    "<strong>Cada una contesta una pregunta distinta</strong>, no son variaciones del mismo gesto.",
  pantallas: [
    ["marco", "Al arrancar", "Lo primero que se ve al abrir Esfinge. Aquí se mira el marco entero."],
    ["lista", "La bóveda", "Con una entrada dentro, que es la pantalla de todos los días."],
    ["ficha", "Una ficha", "Dentro de una credencial."],
  ],
};
