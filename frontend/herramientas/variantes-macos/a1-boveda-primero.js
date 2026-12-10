// La bóveda primero: lo que se usa a diario arriba, las herramientas debajo y el
// historial al pie, con MCP y Ajustes. No se quita ninguna fila ni se renombra
// nada: lo único que cambia es el orden, que es justo lo que hay que poder mirar
// sin leer código.
const arriba = document.querySelector('.lateral nav[aria-label="Secciones"]');
const abajo = document.querySelector('.lateral nav.abajo');
for (const nombre of ["Bóveda", "Proyectos", "Cifrar", "Descifrar", "Generar"]) {
  const b = globalThis.filaLateral(nombre);
  if (b) arriba.appendChild(b);
}
const historial = globalThis.filaLateral("Historial");
if (historial) abajo.insertBefore(historial, abajo.firstChild);
