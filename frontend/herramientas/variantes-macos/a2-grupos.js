// Dos grupos con su nombre, como Finder y Mail en cuanto una barra lateral pasa
// de media docena de filas. El rótulo del grupo va en gris pequeño y en
// versalitas, que es la anatomía de macOS; la hoja de al lado le pone las medidas.
const arriba = document.querySelector('.lateral nav[aria-label="Secciones"]');
const cabecera = (texto) => {
  const p = document.createElement("p");
  p.className = "grupo-lateral";
  p.textContent = texto;
  return p;
};
const orden = [
  ["Bóveda", ["Bóveda", "Proyectos", "Historial"]],
  ["Herramientas", ["Cifrar", "Descifrar", "Generar"]],
];
for (const [nombre, filas] of orden) {
  arriba.appendChild(cabecera(nombre));
  for (const f of filas) {
    const b = globalThis.filaLateral(f);
    if (b) arriba.appendChild(b);
  }
}
